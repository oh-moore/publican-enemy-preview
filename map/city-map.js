// Street detail is loaded only after entering a city; the world stays illustrated.
let leafletPromise;
function loadLeaflet(){
 if(window.L)return Promise.resolve(window.L);
 if(!leafletPromise)leafletPromise=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src=new URL('../vendor/leaflet/leaflet.js',import.meta.url).href;
  script.onload=()=>resolve(window.L);script.onerror=()=>{leafletPromise=null;script.remove();reject(Error('Street map could not load'));};document.head.append(script);
 });return leafletPromise;
}
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export async function createCityMap({element,posts,media,mode,pubs:allPubs,destinations,onSelect,onDestination,onCountry,onRegion,onExplore,onZoom}){
 const L=await loadLeaflet();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const map=L.map(element,{zoomControl:false,minZoom:0,maxZoom:19,scrollWheelZoom:true,wheelPxPerZoomLevel:90,worldCopyJump:true,zoomAnimation:!reduced,fadeAnimation:!reduced});
 map.attributionControl.setPrefix(false);
 const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,keepBuffer:1,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>'}).addTo(map);
 const message=document.createElement('div');message.className='street-map-status';message.textContent='Loading street detail…';message.setAttribute('role','status');element.append(message);
 tiles.on('tileerror',()=>{message.textContent='Street detail couldn’t load. Pub previews and the list still work.';message.hidden=false;});
 tiles.on('tileload',()=>{message.hidden=true;});
 const connectors=L.layerGroup().addTo(map),markers=new Map();
 let targetKey=null,currentTarget=null,activeId=null,band=null,displayed=[],contentLayer='stories';
 const countries=[...new Set(destinations.map(d=>d.country))].map(country=>{
  const places=destinations.filter(d=>d.country===country);
  return {id:country,name:country,region:places[0].region,country,lat:places.reduce((n,p)=>n+p.lat,0)/places.length,lon:places.reduce((n,p)=>n+p.lon,0)/places.length,posts:[...new Set(places.flatMap(p=>p.posts))],type:'country'};
 });
 const continents=[...new Set(destinations.map(d=>d.region))].map(region=>{
  const places=destinations.filter(d=>d.region===region);
  return {id:region,name:region,region,lat:places.reduce((n,p)=>n+p.lat,0)/places.length,lon:places.reduce((n,p)=>n+p.lon,0)/places.length,posts:[...new Set(places.flatMap(p=>p.posts))],type:'continent'};
 });
 function preview(pub){
  const linked=pub.posts.map(id=>posts.find(p=>p.id===id)).filter(Boolean);
  const post=linked.find(p=>p.id===pub.image?.post)||linked[0];if(!post)return `<strong>${escape(pub.name)}</strong>`;
  const url=p=>`?concept=${mode}&post=${encodeURIComponent(p.slug)}`;
  const photo=pub.image?.local||media[post.featured_media]?.local;
  return `<article class="pub-popup">${photo?`<a class="pub-popup-image" href="${url(post)}" aria-label="Read ${escape(post.displayTitle)}"><img src="${escape(photo)}" alt="From Colm’s article about ${escape(pub.name)}" width="280" height="158"></a>`:''}<div class="pub-popup-copy"><h3>${escape(pub.name)}</h3><p class="pub-popup-source">From Colm’s article</p><a class="pub-popup-title" href="${url(post)}">${escape(post.displayTitle)}</a><div class="pub-popup-actions"><a href="${url(post)}">Read article →</a><button type="button" data-street-detail="${escape(pub.id)}">Street detail +</button></div>${linked.length>1?`<details><summary>More stories featuring this pub</summary>${linked.filter(p=>p!==post).map(p=>`<a href="${url(p)}">${escape(p.displayTitle)}</a>`).join('')}</details>`:''}</div></article>`;
 }
 function layoutPins(){
  if(!Number.isFinite(map.getZoom()))return;
  const placed=[];connectors.clearLayers();
  displayed.forEach(item=>{
   const marker=markers.get(item.key);if(!marker)return;
   const actual=L.latLng(item.lat,item.lon),point=map.latLngToContainerPoint(actual);let target=point.clone();
   const size=map.getSize();
   if(point.x>=-30&&point.x<=size.x+30&&point.y>=-30&&point.y<=size.y+30){
    const wide=item.type==='continent';
    const free=p=>placed.every(q=>Math.abs(p.x-q.x)>=(wide?105:34)||Math.abs(p.y-q.y)>=(wide?65:34));
    for(let radius=12;!free(target)&&radius<240;radius+=12){for(let a=0;a<Math.PI*2;a+=Math.PI/8){const p=L.point(point.x+Math.cos(a)*radius,point.y+Math.sin(a)*radius);if(free(p)){target=p;break;}}}
    placed.push(target);
   }
   const position=map.containerPointToLatLng(target);
   if(!marker.getLatLng().equals(position,1e-8))marker.setLatLng(position);
   if(point.distanceTo(target)>1)L.polyline([actual,position],{color:'#173f33',weight:1,opacity:.65,interactive:false}).addTo(connectors);
  });
 }
 function renderMarkers(){
  const next=map.getZoom()<=1?'continents':map.getZoom()<=4?'countries':map.getZoom()<9?'destinations':'pubs';
  const key=`${next}:${contentLayer}`;
  if(key===band){layoutPins();return;}
  band=key;markers.forEach(m=>m.remove());markers.clear();connectors.clearLayers();
  const destinationsWithoutPubs=destinations.filter(d=>!allPubs.some(p=>p.city===d.name&&p.country===d.country));
  const items=next==='continents'?continents:next==='countries'?countries:next==='destinations'?destinations.map(d=>({...d,type:'destination'})):[...allPubs.map(p=>({...p,type:'pub'})),...destinationsWithoutPubs.map(d=>({...d,type:'destination'}))];
  displayed=items.filter(item=>contentLayer!=='pubs'||item.type==='pub'||allPubs.some(p=>item.type==='continent'?p.region===item.region:item.type==='country'?p.country===item.country:p.city===item.name&&p.country===item.country)).map(item=>({...item,key:`${item.type}:${item.id}`}));
  displayed.forEach(item=>{
   const isPub=item.type==='pub';
   const count=isPub?allPubs.filter(p=>p.city===item.city&&p.country===item.country).findIndex(p=>p.id===item.id)+1:item.posts.length;
   const icon=L.divIcon({className:isPub?'street-pub-marker':'street-pub-marker street-destination-marker',html:`<span class="street-pin-number">${count}</span><span class="street-pin-name">${escape(item.name)}</span>`,iconSize:[28,28],iconAnchor:[14,14],popupAnchor:[0,-16]});
   const marker=L.marker([item.lat,item.lon],{icon,pubId:isPub?item.id:null,title:item.name,alt:item.name,keyboard:true,riseOnHover:true}).addTo(map);
   if(isPub)marker.bindPopup(preview(item),{pubId:item.id,className:'pub-street-popup',maxWidth:280,minWidth:220,autoPanPadding:[18,18],maxHeight:330});
   else marker.on('click',()=>item.type==='continent'?onRegion(item.region):item.type==='country'?onCountry(item):onDestination(item.id));
   markers.set(item.key,marker);
  });
  layoutPins();
  element.dataset.mapLevel=next;
 }
 function fitTarget(target){
  map.closePopup();activeId=null;map.invalidateSize({pan:false});
  if(target.city){
   const cityPubs=allPubs.filter(p=>p.city===target.city.name&&p.country===target.city.country);
   if(cityPubs.length)map.fitBounds(cityPubs.map(p=>[p.lat,p.lon]),{padding:[40,45],maxZoom:16,animate:false});
   else map.setView([target.city.lat,target.city.lon],12,{animate:false});
  }else if(target.country||target.region){
   const points=destinations.filter(p=>(!target.country||p.country===target.country)&&(!target.region||p.region===target.region));
   if(points.length)map.fitBounds(points.map(p=>[p.lat,p.lon]),{padding:[45,45],maxZoom:target.country?7:4,animate:false});
   else map.fitWorld({padding:[16,16],animate:false});
  }else map.fitWorld({padding:[16,16],animate:false});
  renderMarkers();
 }
 function show(pubId){
  const pub=allPubs.find(p=>p.id===pubId);if(!pub)return;
  if(map.getZoom()<9)map.setView([pub.lat,pub.lon],12,{animate:false});
  renderMarkers();const marker=markers.get(`pub:${pubId}`);if(!marker)return;
  activeId=pubId;marker.openPopup();
 }
 // Closing the popup before a wheel zoom prevents its auto-pan fighting the camera.
 map.on('zoomstart',()=>map.closePopup());
 map.on('zoomend',()=>{
  if(map.getZoom()<9)contentLayer=onExplore(map.getZoom())||contentLayer;
  renderMarkers();element.classList.toggle('street-close',map.getZoom()>=16);
  element.dataset.zoom=String(map.getZoom());onZoom(map.getZoom(),0,19);
 });
 map.on('moveend',layoutPins);
 map.on('popupopen',e=>{
  const pubId=e.popup.options.pubId;
  if(pubId){activeId=pubId;onSelect(pubId);markers.forEach((m,key)=>m.getElement()?.classList.toggle('is-selected',key===`pub:${pubId}`));}
  e.popup.getElement()?.querySelector('[data-street-detail]')?.addEventListener('click',event=>{
   event.preventDefault();event.stopPropagation();
   const pub=allPubs.find(p=>p.id===pubId);if(!pub)return;
   if(map.getZoom()>=18){map.panTo([pub.lat,pub.lon]);return;}
   map.once('moveend',()=>{show(pubId);markers.get(`pub:${pubId}`)?.getPopup()?.update();});
   map.setView([pub.lat,pub.lon],18,{animate:!reduced});
  });
 });
 return {
  update(target){
   currentTarget=target;contentLayer=target.layer||'stories';element.hidden=false;map.invalidateSize({pan:false});
   const key=target.city?`city:${target.city.country}/${target.city.name}`:target.country?`country:${target.country}`:target.region?`region:${target.region}`:'world';
   if(key!==targetKey){targetKey=key;fitTarget(target);}else renderMarkers();
   if(target.selectedId)show(target.selectedId);
   else{map.closePopup();activeId=null;markers.forEach(m=>m.getElement()?.classList.remove('is-selected'));}
   onZoom(map.getZoom(),0,19);
  },
  zoom(direction){map.setZoom(map.getZoom()+direction);},
  reset(){if(currentTarget)fitTarget(currentTarget);},
  resize(){map.invalidateSize({pan:false});layoutPins();},
  hide(){element.hidden=true;targetKey=null;activeId=null;map.closePopup();},
  show
 };
}
