import {artDefinitions} from './art.js';
let rendererPromise;
function loadRenderer(){
 if(window.maplibregl)return Promise.resolve(window.maplibregl);
 if(!rendererPromise)rendererPromise=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=new URL('../vendor/maplibre/maplibre-gl.js',import.meta.url).href;script.onload=()=>resolve(window.maplibregl);script.onerror=()=>{rendererPromise=null;script.remove();reject(Error('The map renderer could not load'));};document.head.append(script);});
 return rendererPromise;
}
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export async function createCityMap({element,posts,media,mode,pubs:allPubs,destinations,onSelect,onDestination,onCountry,onRegion,onExplore,onZoom}){
 const M=await loadRenderer();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const map=new M.Map({container:element,style:new URL('./public-house-style.json?v=27',import.meta.url).href,center:[10,20],zoom:1,minZoom:0,maxZoom:19,renderWorldCopies:false,attributionControl:false,dragRotate:false,pitchWithRotate:false});
 map.touchZoomRotate.disableRotation();
 map.addControl(new M.AttributionControl({compact:false}));
 const message=document.createElement('div');message.className='street-map-status';message.textContent='Loading the map…';message.setAttribute('role','status');element.append(message);
 let resourceError=false;
 map.on('error',event=>{console.error(event.error);resourceError=true;message.hidden=false;message.textContent='Some map detail couldn’t load. The pub list remains available.';});
 map.on('idle',()=>{if(!resourceError)message.hidden=true;});
 map.on('sourcedata',event=>{if(event.sourceId==='openmaptiles'&&event.isSourceLoaded){resourceError=false;message.hidden=true;}});
 await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>{map.remove();reject(Error('Map loading timed out'));},20000);map.once('load',()=>{clearTimeout(timeout);resolve();});});
 map.addSource('pin-connectors',{type:'geojson',data:{type:'FeatureCollection',features:[]}});
 map.addLayer({id:'pin-connectors',type:'line',source:'pin-connectors',paint:{'line-color':'#8f9f83','line-width':1,'line-opacity':.8}});
 const markers=new Map();let popup=null,targetKey=null,currentTarget=null,band=null,displayed=[],contentLayer='stories';
 const countries=[...new Set(destinations.map(d=>d.country))].map(country=>{const places=destinations.filter(d=>d.country===country);return {id:country,name:country,region:places[0].region,country,lat:places.reduce((n,p)=>n+p.lat,0)/places.length,lon:places.reduce((n,p)=>n+p.lon,0)/places.length,posts:[...new Set(places.flatMap(p=>p.posts))],type:'country'};});
 const continentCenters={'Europe':[19,52],'Asia':[95,35],'Africa':[20,0],'North America':[-100,35],'South America':[-60,-20]};
 const continents=[...new Set(destinations.map(d=>d.region))].map(region=>{const places=destinations.filter(d=>d.region===region),center=continentCenters[region]||[135,-25];return {id:region,name:region,region,lon:center[0],lat:center[1],posts:[...new Set(places.flatMap(p=>p.posts))],type:'continent'};});
 const decoration=[];
 const definitions=artDefinitions.replaceAll('#283349','#173f33').replaceAll('#ce7851','#bfa467').replaceAll('#ffefb5','#f6edce');
 for(const [symbol,position,size,rotation] of [['plane',[-50,42],68,-12],['pint',[-131,8],68,-10],['pub',[-23,59],76,-8],['pint',[158,8],64,12],['boat',[-30,-34],68,0],['palm',[85,-28],68,8],['compass',[-155,-45],65,0]]){
  const el=document.createElement('div');el.className='map-world-art';el.setAttribute('aria-hidden','true');el.innerHTML=`<svg width="${size}" height="${size}" viewBox="0 0 150 150" style="rotate:${rotation}deg">${definitions}<use href="#atlas-${symbol}" width="150" height="150"/></svg>`;
  decoration.push(new M.Marker({element:el}).setLngLat(position).addTo(map));
 }
 function updateDecoration(){const opacity=Math.max(0,Math.min(1,(3-map.getZoom())/1.2));decoration.forEach(m=>{m.getElement().style.opacity=opacity;m.getElement().style.visibility=opacity?'visible':'hidden';});}
 function preview(pub){
  const linked=pub.posts.map(id=>posts.find(p=>p.id===id)).filter(Boolean);
  const post=linked.find(p=>p.id===pub.image?.post)||linked[0];if(!post)return `<strong>${escape(pub.name)}</strong>`;
  const url=p=>`?concept=${mode}&post=${encodeURIComponent(p.slug)}`;
  const photo=pub.image?.local||media[post.featured_media]?.local;const relationship=pub.articleRelationships?.find(r=>r.post===post.id)?.relationship||pub.relationship;
  return `<article class="pub-popup">${photo?`<a class="pub-popup-image" href="${url(post)}" aria-label="Read ${escape(post.displayTitle)}"><img src="${escape(photo)}" alt="From Colm’s article about ${escape(pub.name)}" width="280" height="158"></a>`:''}<div class="pub-popup-copy"><h3>${escape(pub.name)}</h3>${pub.statusNote?`<p class="pub-popup-status">${escape(pub.statusNote)}</p>`:''}<p class="pub-popup-source">${relationship==='reader-suggestion'?'Reader suggestion':relationship==='featured-non-irish'?'Other bar in the article':relationship==='recommended-non-irish'?'Recommended in the article':'From Colm’s article'}</p><a class="pub-popup-title" href="${url(post)}">${escape(post.displayTitle)}</a><div class="pub-popup-actions"><a href="${url(post)}">Read article →</a><button type="button" data-street-detail="${escape(pub.id)}">Street detail +</button></div>${linked.length>1?`<details><summary>More stories featuring this pub</summary>${linked.filter(p=>p!==post).map(p=>`<a href="${url(p)}">${escape(p.displayTitle)}</a>`).join('')}</details>`:''}</div></article>`;
 }
 function closePopup(){popup?.remove();popup=null;}
 function layoutPins(){
  const placed=[],features=[];const size={x:element.clientWidth,y:element.clientHeight};
  displayed.forEach(item=>{
   const marker=markers.get(item.key);if(!marker)return;
   const point=map.project([item.lon,item.lat]);let target={x:point.x,y:point.y};
   const el=marker.getElement(),w=el.offsetWidth||28,h=el.offsetHeight||28;
   const visible=point.x>=-w&&point.x<=size.x+w&&point.y>=-h&&point.y<=size.y+h;el.tabIndex=visible?0:-1;el.setAttribute('aria-hidden',String(!visible));
   if(visible){
    const free=p=>placed.every(q=>Math.abs(p.x-q.x)>=(q.w+w)/2+6||Math.abs(p.y-q.y)>=(q.h+h)/2+6);
    for(let radius=14;!free(target)&&radius<300;radius+=14){for(let a=0;a<Math.PI*2;a+=Math.PI/8){const p={x:point.x+Math.cos(a)*radius,y:point.y+Math.sin(a)*radius};if(free(p)){target=p;break;}}}
    placed.push({...target,w,h});
   }
   const position=map.unproject([target.x,target.y]);marker.setLngLat(position);
   if(Math.hypot(point.x-target.x,point.y-target.y)>1)features.push({type:'Feature',properties:{},geometry:{type:'LineString',coordinates:[[item.lon,item.lat],[position.lng,position.lat]]}});
  });
  map.getSource('pin-connectors')?.setData({type:'FeatureCollection',features});
 }
 function renderMarkers(){
  const z=map.getZoom()+Math.log2(Math.max(1,700/element.clientWidth)),next=z<=2?'continents':z<=4?'countries':z<9?'destinations':'pubs';
  const key=`${next}:${contentLayer}:${element.clientWidth<=480?'small':'large'}`;
  if(key===band){layoutPins();return;}
  band=key;closePopup();markers.forEach(m=>m.remove());markers.clear();
  const withoutPubs=destinations.filter(d=>!allPubs.some(p=>p.city===d.name&&p.country===d.country));
  const items=next==='continents'?continents:next==='countries'?countries:next==='destinations'?destinations.map(d=>({...d,type:'destination'})):[...allPubs.map(p=>({...p,type:'pub'})),...withoutPubs.map(d=>({...d,type:'destination'}))];
  displayed=items.filter(item=>contentLayer!=='pubs'||item.type==='pub'||allPubs.some(p=>item.type==='continent'?p.region===item.region:item.type==='country'?p.country===item.country:p.city===item.name&&p.country===item.country)).map(item=>({...item,key:`${item.type}:${item.id}`}));
  displayed.forEach(item=>{
   const isPub=item.type==='pub';
   const count=isPub?allPubs.filter(p=>p.city===item.city&&p.country===item.country).findIndex(p=>p.id===item.id)+1:item.posts.length;
   const el=document.createElement('button');el.type='button';el.className=`unified-map-sign ${isPub?'unified-pub-sign':'unified-destination-sign'}`;el.dataset.place=item.id;el.setAttribute('aria-label',item.name);const pubCount=allPubs.filter(p=>item.type==='continent'?p.region===item.region:item.type==='country'?p.country===item.country:p.city===item.name&&p.country===item.country).length;el.title=isPub?item.name:`${item.name}: ${item.posts.length} ${item.posts.length===1?'article':'articles'}, ${pubCount} mapped ${pubCount===1?'pub':'pubs'}`;el.innerHTML=`<span class="unified-sign-number">${count}</span><span class="unified-sign-name">${escape(item.name)}</span>`;
   el.addEventListener('click',event=>{event.stopPropagation();if(isPub)show(item.id);else if(item.type==='continent')onRegion(item.region);else if(item.type==='country')onCountry(item);else onDestination(item.id);});
   markers.set(item.key,new M.Marker({element:el}).setLngLat([item.lon,item.lat]).addTo(map));
  });
  element.dataset.mapLevel=next;layoutPins();
 }
 function fit(points,maxZoom){const bounds=new M.LngLatBounds();points.forEach(p=>bounds.extend([p.lon,p.lat]));map.fitBounds(bounds,{padding:45,maxZoom,duration:reduced?0:400});}
 function fitTarget(target){
  closePopup();map.resize();
  if(target.city){const points=allPubs.filter(p=>p.city===target.city.name&&p.country===target.city.country);if(points.length)fit(points,15);else map.easeTo({center:[target.city.lon,target.city.lat],zoom:12,duration:reduced?0:400});}
  else if(target.country||target.region){const points=destinations.filter(p=>(!target.country||p.country===target.country)&&(!target.region||p.region===target.region));if(points.length)fit(points,target.country?7:4);else world();}
  else world();
 }
 function world(){map.fitBounds([[-170,-55],[175,75]],{padding:25,duration:reduced?0:400});}
 function show(pubId){
  const pub=allPubs.find(p=>p.id===pubId);if(!pub)return;
  if(map.getZoom()<9){map.jumpTo({center:[pub.lon,pub.lat],zoom:12});renderMarkers();}
  closePopup();const marker=markers.get(`pub:${pubId}`);if(!marker)return;
  popup=new M.Popup({className:'pub-street-popup',offset:22,anchor:'bottom',maxWidth:'270px',focusAfterOpen:false}).setLngLat(marker.getLngLat()).setHTML(preview(pub)).addTo(map);
  onSelect(pubId);markers.forEach((m,key)=>m.getElement().classList.toggle('is-selected',key===`pub:${pubId}`));
  const card=popup.getElement();
  card.querySelector('[data-street-detail]')?.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();map.jumpTo({center:[pub.lon,pub.lat],zoom:18});show(pubId);});
  // Keep the full image card inside the map without changing its zoom level.
  requestAnimationFrame(()=>{if(!popup)return;const point=map.project(marker.getLngLat()),height=card.offsetHeight+35,half=card.offsetWidth/2+18;const dx=point.x<half?point.x-half:point.x>element.clientWidth-half?point.x-(element.clientWidth-half):0;const dy=point.y<height?point.y-height:0;if(dx||dy)map.panBy([dx,dy],{duration:reduced?0:200});});
 }
 map.on('zoomstart',closePopup);
 map.on('zoom',updateDecoration);
 map.on('zoomend',()=>{const z=map.getZoom();const tierZoom=z+Math.log2(Math.max(1,700/element.clientWidth));if(tierZoom<9)contentLayer=onExplore(tierZoom)||contentLayer;renderMarkers();element.dataset.zoom=String(z);onZoom(z,0,19);});
 map.on('moveend',layoutPins);
 updateDecoration();
 return {
  update(target){currentTarget=target;contentLayer=target.layer||'stories';element.hidden=false;map.resize();const key=target.city?`city:${target.city.country}/${target.city.name}`:target.country?`country:${target.country}`:target.region?`region:${target.region}`:'world';if(key!==targetKey){targetKey=key;fitTarget(target);}else renderMarkers();if(target.selectedId){if(map.isMoving())map.once('moveend',()=>{if(targetKey===key)show(target.selectedId);});else show(target.selectedId);}onZoom(map.getZoom(),0,19);},
  zoom(direction){map.zoomTo(Math.max(0,Math.min(19,map.getZoom()+direction)),{duration:reduced?0:250});},
  reset(){if(currentTarget)fitTarget(currentTarget);},
  resize(){map.resize();renderMarkers();},
  hide(){element.hidden=true;targetKey=null;closePopup();},
  show
 };
}
