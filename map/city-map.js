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
export async function createCityMap({element,posts,media,mode,onSelect,onZoom}){
 const L=await loadLeaflet();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const map=L.map(element,{zoomControl:false,minZoom:3,maxZoom:19,scrollWheelZoom:true,zoomAnimation:!reduced,fadeAnimation:!reduced});
 map.attributionControl.setPrefix(false);
 const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
  maxZoom:19,keepBuffer:1,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>'
 }).addTo(map);
 const message=document.createElement('div');message.className='street-map-status';message.hidden=false;message.textContent='Loading street detail…';message.setAttribute('role','status');element.append(message);
 tiles.on('tileerror',()=>{message.textContent='Street detail couldn’t load. Pub previews and the list still work.';message.hidden=false;});
 tiles.on('tileload',()=>{message.hidden=true;});
 const connectors=L.layerGroup().addTo(map);
 const markers=new Map();let cityKey=null,cityPubs=[],activeId=null,currentCity=null;
 function preview(pub){
  const linked=pub.posts.map(id=>posts.find(p=>p.id===id)).filter(Boolean);
  const post=linked.find(p=>p.id===pub.image?.post)||linked[0];if(!post)return `<strong>${escape(pub.name)}</strong>`;
  const url=p=>`?concept=${mode}&post=${encodeURIComponent(p.slug)}`;
  const photo=pub.image?.local||media[post.featured_media]?.local;
  return `<article class="pub-popup">${photo?`<a class="pub-popup-image" href="${url(post)}" aria-label="Read ${escape(post.displayTitle)}"><img src="${escape(photo)}" alt="From Colm’s article about ${escape(pub.name)}" width="280" height="158"></a>`:''}<div class="pub-popup-copy"><h3>${escape(pub.name)}</h3><p class="pub-popup-source">From Colm’s article</p><a class="pub-popup-title" href="${url(post)}">${escape(post.displayTitle)}</a><div class="pub-popup-actions"><a href="${url(post)}">Read article →</a><button type="button" data-street-detail="${escape(pub.id)}">Street detail +</button></div>${linked.length>1?`<details><summary>More stories featuring this pub</summary>${linked.filter(p=>p!==post).map(p=>`<a href="${url(p)}">${escape(p.displayTitle)}</a>`).join('')}</details>`:''}</div></article>`;
 }
 function layoutPins(){
  if(!map.getZoom())return;
  const placed=[];connectors.clearLayers();
  cityPubs.forEach(pub=>{
   const marker=markers.get(pub.id);if(!marker)return;
   const actual=L.latLng(pub.lat,pub.lon),point=map.latLngToContainerPoint(actual);
   let target=point.clone();
   const free=p=>placed.every(q=>Math.abs(p.x-q.x)>=34||Math.abs(p.y-q.y)>=34);
   for(let radius=12;!free(target)&&radius<240;radius+=12){
    for(let a=0;a<Math.PI*2;a+=Math.PI/8){const p=L.point(point.x+Math.cos(a)*radius,point.y+Math.sin(a)*radius);if(free(p)){target=p;break;}}
   }
   placed.push(target);const position=map.containerPointToLatLng(target);
   if(!marker.getLatLng().equals(position,1e-8))marker.setLatLng(position);
   if(point.distanceTo(target)>1)L.polyline([actual,position],{color:'#173f33',weight:1,opacity:.65,interactive:false}).addTo(connectors);
  });
 }
 map.on('zoomend moveend',layoutPins);
 function fit(){
  map.invalidateSize({pan:false});
  if(cityPubs.length)map.fitBounds(cityPubs.map(p=>[p.lat,p.lon]),{padding:[40,45],maxZoom:16,animate:false});
 }
 function show(pubId){
  const marker=markers.get(pubId);if(!marker)return;
  activeId=pubId;marker.openPopup();onSelect(pubId);
  markers.forEach((m,id)=>m.getElement()?.classList.toggle('is-selected',id===pubId));
 }
 map.on('popupopen',e=>{
  const pubId=e.popup.options.pubId;
  if(pubId){activeId=pubId;onSelect(pubId);markers.forEach((m,id)=>m.getElement()?.classList.toggle('is-selected',id===pubId));}
  e.popup.getElement()?.querySelector('[data-street-detail]')?.addEventListener('click',event=>{
   event.preventDefault();event.stopPropagation();
   const marker=markers.get(pubId);if(marker){const pub=cityPubs.find(p=>p.id===pubId);map.once('moveend',()=>{marker.openPopup();marker.getPopup()?.update();});map.setView([pub.lat,pub.lon],Math.max(map.getZoom(),18),{animate:!reduced});}
  });
 });
 map.on('zoomend',()=>{element.classList.toggle('street-close',map.getZoom()>=16);onZoom(map.getZoom(),3,19);});
 return {
  update({city,pubs,selectedId}){
   currentCity=city;element.hidden=false;map.invalidateSize({pan:false});
   const key=`${city.country}/${city.name}`;
   if(key!==cityKey){
    cityKey=key;cityPubs=pubs;activeId=null;markers.forEach(m=>m.remove());markers.clear();
    pubs.forEach((pub,i)=>{
     const icon=L.divIcon({className:'street-pub-marker',html:`<span class="street-pin-number">${i+1}</span><span class="street-pin-name">${escape(pub.name)}</span>`,iconSize:[28,28],iconAnchor:[14,14],popupAnchor:[0,-16]});
     const marker=L.marker([pub.lat,pub.lon],{icon,pubId:pub.id,title:pub.name,alt:pub.name,keyboard:true,riseOnHover:true}).addTo(map);
     marker.bindPopup(preview(pub),{pubId:pub.id,className:'pub-street-popup',maxWidth:280,minWidth:220,autoPanPadding:[18,18],maxHeight:330});
     markers.set(pub.id,marker);
    });
    if(pubs.length)fit();else map.setView([city.lat,city.lon],12,{animate:false});
   }
   if(selectedId&&markers.has(selectedId))show(selectedId);else{map.closePopup();activeId=null;markers.forEach(m=>m.getElement()?.classList.remove('is-selected'));}
   onZoom(map.getZoom(),3,19);
  },
  zoom(direction){map.zoomIn(direction);},
  reset(){map.closePopup();activeId=null;if(cityPubs.length)fit();else if(currentCity)map.setView([currentCity.lat,currentCity.lon],12);},
  resize(){map.invalidateSize({pan:false});},
  hide(){element.hidden=true;cityKey=null;activeId=null;map.closePopup();},
  show
 };
}
