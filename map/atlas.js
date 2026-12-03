import {createCityMap} from './city-map.js?v=25';
import {artDefinitions,worldArt} from './art.js';
const regions=['Europe','Asia','Africa','North America','South America','Oceania'];
const regionPositions={'Europe':[19,54],'Asia':[91,42],'Africa':[18,7],'North America':[-108,42],'South America':[-61,-16],'Oceania':[137,-27]};
const regionBounds={'Europe':[-25,29,48,72],'Asia':[40,-13,151,65],'Africa':[-24,-37,55,38],'North America':[-169,5,-48,75],'South America':[-85,-57,-32,14],'Oceania':[104,-49,179,4]};
const worldView={x:0,y:20,w:1200,h:530};
const project=(lon,lat)=>({x:(lon+180)*1200/360,y:(90-lat)*600/180});
const uniquePosts=places=>new Set(places.flatMap(p=>p.posts));
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plain=html=>{const d=document.createElement('textarea');d.innerHTML=html.replace(/<[^>]*>/g,' ');return d.value;};
export async function mountAtlas({app,posts,media,nav,book,cta,footer,embedded=false,mode='atlas'}){
 const responses=await Promise.all(['land','places','pubs','article-locations'].map(name=>fetch(`map/${name}.json?v=25`)));
 if(responses.some(r=>!r.ok))throw Error('Map data could not load');
 const [land,catalog,pubCatalog,locationIndex]=await Promise.all(responses.map(r=>r.json()));
 let places=catalog.places;
 const pubs=pubCatalog.pubs;
 const london={lat:51.5074,lon:-0.1278};
 function distance(p){const rad=x=>x*Math.PI/180;const a=Math.sin(rad(p.lat-london.lat)/2)**2+Math.cos(rad(london.lat))*Math.cos(rad(p.lat))*Math.sin(rad(p.lon-london.lon)/2)**2;return Math.round(6371*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a)));}
 const distanceLabel=p=>`${distance(p).toLocaleString('en-GB')} km`;
 const state={layer:'stories',streetMode:false,city:null,region:null,country:null,place:null,collection:'all',query:'',view:{...worldView},zoom:1};
 const postPlaces=new Map(posts.map(p=>[p.id,places.filter(loc=>loc.posts.includes(p.id))]));
 const articleLocations=new Map(locationIndex.articles.map(a=>[a.id,a]));
 const searchText=new Map(posts.map(p=>[p.id,[p.displayTitle,plain(p.content.rendered),...(articleLocations.get(p.id)?.countries||[]),...postPlaces.get(p.id).flatMap(l=>[l.name,l.country,l.region])].join(' ').toLowerCase()]));
 const readerPosts=new Set([2662,2631,2587,2572,2506]);
 const markup=`${embedded?'':nav()}<main id="main" class="atlas-main">
 <section class="atlas-intro"><div><p class="eyebrow">PSYCHO-GEOGRAPHY. ANTHROPOLOGY. PINTS.</p><h1>The world’s <em>a local.</em></h1></div><p>An Irish pub around every corner of the earth.<br>Pick a continent. Follow a story. Pull up a chair.</p></section>
 <section class="atlas" aria-label="Interactive world story map"><div class="atlas-toolbar"><div class="atlas-breadcrumb"><button id="world-reset" aria-label="Show the whole world">◎ <span>The whole world</span></button><span id="map-trail"></span></div><div class="atlas-controls"><button id="zoom-out" aria-label="Zoom out">−</button><button id="zoom-in" aria-label="Zoom in">+</button><button id="reset-view" aria-label="Reset map view">↺</button></div></div>
 <div class="map-settings"><div class="map-layer-switch" aria-label="Map content"><button data-layer="stories" aria-pressed="true">Destinations</button><button data-layer="pubs" aria-pressed="false">Pub locations</button></div><label class="map-style-label">Map style <select id="map-style" aria-label="Map style"><option value="illustrated">Illustrated atlas</option><option value="street">Street map</option></select></label></div><div class="atlas-layout"><div class="map-column"><div class="map-stage" id="map-stage"><div id="street-map" hidden aria-label="City streets and pub locations"></div><svg id="world-map" viewBox="0 20 1200 530" preserveAspectRatio="xMidYMid meet" aria-label="Illustrated world map"><title>Publican Enemy’s world of Irish pub stories</title>${artDefinitions.replaceAll('#283349','#173f33').replaceAll('#ce7851','#bfa467')}<rect x="-2000" y="-2000" width="6000" height="5000" fill="url(#sea-grain)"/><g class="land">${land.map(p=>`<path d="${p.d}" data-region="${p.region}"/>`).join('')}</g>${worldArt}<g id="marker-lines"></g></svg><svg class="pin-connectors" aria-hidden="true"></svg><div id="map-markers" aria-label="Map destinations"></div><div class="map-hint" id="map-hint">↗ Choose a continent to get closer</div><div class="atlas-scale">A WORLD OF STORIES <span>✳</span> ILLUSTRATED MAP</div></div>
 </div>

 <aside class="atlas-panel" aria-label="Stories in this area"><div class="panel-heading"><p class="eyebrow" id="panel-kicker">POSTCARDS FROM EVERYWHERE</p><h2 id="panel-title" aria-live="polite" tabindex="-1">Pick your first stop.</h2><p id="panel-description">The places, the people, and the occasional questionable pint.</p></div><label class="atlas-search"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></svg><input id="atlas-query" type="search" placeholder="Find a place or a story…" aria-label="Search all stories"></label><div class="archive-tabs" aria-label="Story collection"><button data-collection="all" aria-pressed="true">All stories</button><button data-collection="global" aria-pressed="false">Around the world</button><button data-collection="soon" aria-pressed="false">Coming soon</button></div><div id="location-options"></div><p id="atlas-count" role="status"></p><div id="atlas-results"></div><div class="panel-footnote">Pins show story locations, not individual pub addresses.</div></aside></div>
 </section><section class="atlas-book" id="book"><div class="atlas-book-cover">${book()}</div><div><p class="eyebrow">THE ADVENTURE, NOW IN PRINT</p><h2>One for the <em>bookshelf.</em></h2><p><strong>Stout of this World</strong> — Colm Dalton’s global search for the greatest Irish pubs. Coming March 2027.</p></div>${cta()}</section><section class="atlas-about" id="about"><span class="atlas-signature">Sláinte, Colm.</span><p>A Kerryman attempting to visit every Irish pub on earth.<br>Somewhere between a travel journal and a very long pub crawl.</p><a href="?concept=atlas&page=about" class="text-link">Meet Publican Enemy ↗</a></section></main>${footer}`;
 if(embedded){const template=document.createElement('template');template.innerHTML=markup;app.replaceChildren(template.content.querySelector('.atlas'));}else app.innerHTML=markup;
 const stage=document.querySelector('#map-stage'),svg=document.querySelector('#world-map'),markerLayer=document.querySelector('#map-markers'),results=document.querySelector('#atlas-results');
 let cityActive=false,cityMap=null,cityLoading=null,cityRequest=0,streetCity=null;
 const streetElement=document.querySelector('#street-map');
 async function syncCityMap(){
  const request=++cityRequest;
  const selectedPub=state.layer==='pubs'?pubs.find(p=>p.id===state.place):null;
  const city=state.city||(state.layer==='stories'?catalog.places.find(p=>p.id===state.place):null)||(selectedPub?{...selectedPub,name:selectedPub.city}:null);
  if(city)state.streetMode=true;streetCity=city;cityActive=state.streetMode;document.querySelector('#map-style').value=cityActive?'street':'illustrated';stage.classList.toggle('has-street-map',cityActive);stage.tabIndex=cityActive?-1:0;streetElement.hidden=!cityActive;
  if(!cityActive){cityMap?.hide();return;}
  cancelAnimationFrame(animation);cancelAnimationFrame(paintFrame);paintFrame=null;clearTimeout(settleTimer);
  try{
   if(!cityLoading)cityLoading=createCityMap({element:streetElement,posts,media,mode,pubs,destinations:catalog.places,
    onSelect:id=>{const pub=pubs.find(p=>p.id===id);if(!pub)return;if(state.layer!=='pubs')setLayer('pubs');state.city=catalog.places.find(p=>p.name===pub.city&&p.country===pub.country)||{...pub,name:pub.city};state.region=pub.region;state.country=pub.country;state.place=id;renderTrail();renderPanel();},
    onDestination:id=>selectCity(id),onRegion:region=>selectRegion(region),
    onCountry:country=>{setLayer('stories');state.city=null;state.place=null;state.region=country.region;state.country=country.name;state.collection='all';refresh();},
    onExplore:z=>{if(!state.city&&!state.place&&!(z<=4&&state.country)&&!(z<=1&&state.region))return state.layer;setLayer('stories');Object.assign(state,{city:null,place:null,region:null,country:null,collection:'all'});renderTrail();renderPanel();return state.layer;},
    onZoom:(z,min,max)=>{if(!cityActive)return;document.querySelector('#zoom-out').disabled=z<=min;document.querySelector('#zoom-in').disabled=z>=max;}});
   cityMap=await cityLoading;
   if(request!==cityRequest||!cityActive)return;
   cityMap.update({city,layer:state.layer,region:state.region,country:state.country,selectedId:selectedPub?.id});
  }catch(error){cityLoading=null;cityActive=false;stage.classList.remove('has-street-map');streetElement.hidden=true;setView(computeView(),false);document.querySelector('#map-hint').textContent='Street map unavailable · pub stories remain in the list';console.error(error);}
 }
 function activePlaces(){return places.filter(p=>(!state.region||p.region===state.region)&&(!state.country||p.country===state.country)&&(!state.city||p.city===state.city.name)&&(!state.place||state.city||p.id===state.place));}
 function computeView(){
  if(state.layer==='pubs'){const pts=activePlaces();if(!pts.length)return {...worldView};const pad=state.city?.002:state.place?.025:1.5;const nw=project(Math.min(...pts.map(p=>p.lon))-pad,Math.max(...pts.map(p=>p.lat))+pad);const se=project(Math.max(...pts.map(p=>p.lon))+pad,Math.min(...pts.map(p=>p.lat))-pad);let w=se.x-nw.x,h=se.y-nw.y;const ratio=stage.clientWidth/stage.clientHeight;if(w/h>ratio)h=w/ratio;else w=h*ratio;return {x:(nw.x+se.x-w)/2,y:(nw.y+se.y-h)/2,w,h};}
  if(!state.region)return {...worldView};
  let bounds=regionBounds[state.region];
  if(state.country){const pts=activePlaces();const lons=pts.map(p=>p.lon),lats=pts.map(p=>p.lat);bounds=[Math.min(...lons)-4,Math.min(...lats)-3,Math.max(...lons)+4,Math.max(...lats)+3];}
  if(state.place){const p=places.find(p=>p.id===state.place);bounds=[p.lon-3,p.lat-2,p.lon+3,p.lat+2];}
  const nw=project(bounds[0],bounds[3]),se=project(bounds[2],bounds[1]);
  let w=se.x-nw.x,h=se.y-nw.y;const aspect=stage.clientWidth/stage.clientHeight;
  if(w/h>aspect)h=w/aspect;else w=h*aspect;
  const cx=(nw.x+se.x)/2,cy=(nw.y+se.y)/2;return {x:cx-w/2,y:cy-h/2,w,h};
 }
 let animation, paintFrame, settleTimer;
 let stageWidth=stage.clientWidth,stageHeight=stage.clientHeight;
 function paint(settle=false){
  svg.setAttribute('viewBox',`${state.view.x} ${state.view.y} ${state.view.w} ${state.view.h}`);
  positionMarkers(settle);
 }
 function setView(view,animate=true){
  cancelAnimationFrame(animation);cancelAnimationFrame(paintFrame);paintFrame=null;clearTimeout(settleTimer);
  const from={...state.view},start=performance.now();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Lay labels out once at the destination, then move their anchors without reflow.
  state.view={...view};positionMarkers(true);state.view=from;
  function frame(now){
   const t=animate&&!reduced?Math.max(0,Math.min((now-start)/260,1)):1,ease=1-(1-t)**3;
   const w=from.w*Math.pow(view.w/from.w,ease),h=from.h*Math.pow(view.h/from.h,ease);
   state.view={x:from.x+from.w/2+(view.x+view.w/2-from.x-from.w/2)*ease-w/2,y:from.y+from.h/2+(view.y+view.h/2-from.y-from.h/2)*ease-h/2,w,h};
   paint();if(t<1)animation=requestAnimationFrame(frame);
  }
  frame(start);
 }
 function moveView(view){
  cancelAnimationFrame(animation);state.view=view;
  if(!paintFrame)paintFrame=requestAnimationFrame(()=>{paintFrame=null;paint();});
  clearTimeout(settleTimer);settleTimer=setTimeout(()=>paint(true),140);
 }
 function screenPoint(lon,lat){const p=project(lon,lat),v=state.view,scale=Math.min(stageWidth/v.w,stageHeight/v.h);return {x:(p.x-v.x)*scale+(stageWidth-v.w*scale)/2,y:(p.y-v.y)*scale+(stageHeight-v.h*scale)/2};}
 function markerData(){
  if(state.layer==='pubs')return activePlaces().map(p=>({...p,count:p.posts.length,type:'pub',key:p.id}));
  if(!state.region)return regions.map(region=>({name:region,lon:regionPositions[region][0],lat:regionPositions[region][1],count:uniquePosts(places.filter(p=>p.region===region)).size,type:'region',key:region}));
  if(!state.country){const grouped=new Map();for(const p of activePlaces()){if(!grouped.has(p.country))grouped.set(p.country,[]);grouped.get(p.country).push(p);}return [...grouped].map(([name,group])=>({name,lon:group.reduce((a,p)=>a+p.lon,0)/group.length,lat:group.reduce((a,p)=>a+p.lat,0)/group.length,count:uniquePosts(group).size,type:'country',key:name}));}
  return activePlaces().map(p=>({name:p.name,lon:p.lon,lat:p.lat,count:p.posts.length,type:'place',key:p.id}));
 }
 let markers=[],markerNodes=[],markerSizes=[],labelOffsets=[];
 function drawMarkers(){markers=markerData();markerLayer.innerHTML=markers.map((m,i)=>`<button class="atlas-marker ${m.type}-sign ${m.type==='region'?'region-marker':'pin-marker'} ${m.count?'':'no-stories'}" data-marker="${i}" aria-label="${escape(m.name)}${['place','pub'].includes(m.type)?`, ${distanceLabel(m)} from London`: ""}, ${m.count} ${m.count===1?'story':'stories'}${m.type==='region'?', zoom into continent':', show stories'}">${m.type==='pub'?`<span class="pub-pin-number" aria-hidden="true">${i+1}</span>`:''}<span class="marker-name">${escape(m.name)}${m.type!=='region'?`<small class="sign-distance">${m.type==='country'?`${m.count} ${m.count===1?'story':'stories'}`:distanceLabel(m)}</small>`:''}</span>${m.type==='region'?`<span class="marker-count">${m.count}</span>`:''}</button>`).join('');markerLayer.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{const m=markers[+button.dataset.marker];if(m.type==='region')selectRegion(m.key);else if(m.type==='country'){state.country=m.key;state.place=null;refresh();}else if(m.type==='place'){selectCity(m.key);}else{state.place=m.key;if(m.type==='pub'){state.region=m.region;state.country=m.country;}refresh();}document.querySelector('#panel-title').focus({preventScroll:true});}));markerNodes=[...markerLayer.children];markerSizes=markerNodes.map(n=>({w:n.offsetWidth,h:n.offsetHeight}));labelOffsets=markers.map(()=>({x:0,y:0}));positionMarkers(true);}
 function positionMarkers(settle=false){
  const nodes=markerNodes;const rects=[];const lines=[];
  nodes.forEach((node,i)=>{const m=markers[i],p=screenPoint(m.lon,m.lat);let x=p.x,y=p.y;const {w,h}=markerSizes[i];node.hidden=p.x<0||p.x>stageWidth||p.y<0||p.y>stageHeight;if(node.hidden)return;
   // Fan nearby destinations out, with connector lines back to geographic anchors.
   if(settle&&(state.region||state.layer==='pubs')){
    const clamp=(x,y)=>({x:Math.max(w/2+10,Math.min(stageWidth-w/2-10,x)),y:Math.max(h/2+48,Math.min(stageHeight-h/2-35,y))});
    const free=c=>!rects.some(r=>Math.abs(r.x-c.x)<(r.w+w)/2+6&&Math.abs(r.y-c.y)<(r.h+h)/2+6);
    let candidate=clamp(p.x,p.y),found=free(candidate);
    for(let radius=16;radius<650&&!found;radius+=12){
     for(let angle=0;angle<Math.PI*2;angle+=Math.PI/8){const c=clamp(p.x+Math.cos(angle)*radius,p.y+Math.sin(angle)*radius);if(free(c)){candidate=c;found=true;break;}}
    }
    x=candidate.x;y=candidate.y;labelOffsets[i]={x:x-p.x,y:y-p.y};
   }else{x+=labelOffsets[i]?.x||0;y+=labelOffsets[i]?.y||0;}
   if(state.region||state.layer==='pubs')lines.push(`<line x1="${p.x}" y1="${p.y}" x2="${x}" y2="${y}"/><circle cx="${p.x}" cy="${p.y}" r="3"/>`);
   rects.push({x,y,w,h});node.style.left='0';node.style.top='0';node.style.transform=`translate(${x-w/2}px,${y-h/2}px)`;node.style.setProperty('--pin-x',(p.x-x)+'px');node.style.setProperty('--pin-y',(p.y-y)+'px');
  });
  document.querySelector('.pin-connectors').innerHTML=lines.join('');
 }
 function renderResults(){
  if(state.collection==='soon'&&state.layer==='stories'){
   document.querySelector('#atlas-count').textContent='Saved for the book launch';
   results.innerHTML=`<article class="coming-soon-card"><span class="sealed-story" aria-hidden="true">?</span><h3>A few locals are still under wraps.</h3><p>New places. New stories. All will be revealed with <em>Stout of this World</em>.</p><a class="text-link" href="https://geni.us/StoutOfThisWorld" target="_blank" rel="noopener">Explore the book ↗</a></article>`;return;
  }

  if(state.layer==='pubs'){
   const q=state.query.trim().toLowerCase();const found=activePlaces().filter(p=>`${p.name} ${p.city} ${p.country} ${p.address}`.toLowerCase().includes(q));
   document.querySelector('#atlas-count').textContent=`${found.length} mapped pubs · more being checked`;
   results.innerHTML=found.length?found.map(p=>{const post=posts.find(x=>x.id===p.posts[0]);return `<article class="pub-map-result"><button data-pub-focus="${p.id}"><strong><span class="pub-pin-number">${activePlaces().findIndex(x=>x.id===p.id)+1}. </span>${escape(p.name)}</strong><span>${distanceLabel(p)} from London</span></button><p>${escape(p.address)}</p><div><a href="?concept=${mode}&post=${encodeURIComponent(post.slug)}">Read story →</a><a href="https://www.google.com/maps/search/?api=1&query=${p.lat}%2C${p.lon}" target="_blank" rel="noopener">Open map ↗</a></div><details><summary>Location sources</summary><a href="${escape(p.source)}" target="_blank" rel="noopener">Address source ↗</a><a href="${escape(p.coordinateSource)}" target="_blank" rel="noopener">Map reference ↗</a></details></article>`;}).join(''):'<p class="atlas-empty">No verified pub pins here yet. Switch to Destinations for the full story archive.</p>';
   results.querySelectorAll('[data-pub-focus]').forEach(b=>b.addEventListener('click',()=>{const p=pubs.find(p=>p.id===b.dataset.pubFocus);state.region=p.region;state.country=p.country;state.place=p.id;refresh();}));return;
  }

  const q=state.query.trim().toLowerCase();let allowed=state.collection==='global'?new Set(catalog.globalPosts):state.region?uniquePosts(activePlaces()):new Set(posts.map(p=>p.id));
  let found=posts.filter(p=>allowed.has(p.id));
  if(q){found=posts.filter(p=>searchText.get(p.id).includes(q));}
  document.querySelector('#atlas-count').textContent=`${found.length} ${found.length===1?'story':'stories'}${q?' matching “'+state.query+'”':''}`;
  results.innerHTML=found.length?found.map(p=>{const locs=postPlaces.get(p.id),image=media[p.featured_media]?.local;const label=readerPosts.has(p.id)?'READER SUGGESTIONS':locs.some(l=>l.kind==='culture')?'CULTURE & GUINNESS':locs.length?locs.length>1?'MULTIPLE DESTINATIONS':locs[0].name.toUpperCase():'AROUND THE WORLD';return `<a class="atlas-story" href="?concept=${mode}&post=${encodeURIComponent(p.slug)}">${image?`<img src="${escape(image)}" alt="" loading="lazy">`:'<span class="story-monogram" aria-hidden="true">PE.</span>'}<span><small>${escape(label)}</small><h3>${escape(p.displayTitle)}</h3><span class="read-story">Read the story ↗</span></span></a>`;}).join(''):`<div class="atlas-empty"><span>Still on the list.</span><p>${q?'No matching stories. Try a country, a pub or a different spelling.':'No mapped public stories here yet. There’s plenty to explore elsewhere.'}</p><button id="empty-reset">Explore all 88 stories ↗</button></div>`;
  document.querySelector('#empty-reset')?.addEventListener('click',reset);
 }
 function renderPanel(){
  const locs=activePlaces(),place=places.find(p=>p.id===state.place);
  const title=state.layer==='pubs'?(place?place.name:state.city?state.city.name:'Find the pub.'):state.collection==='global'?'Beyond the map.':place?place.name:state.country||state.region||'Pick your first stop.';
  document.querySelector('#panel-title').textContent=title;
  document.querySelector('#panel-kicker').textContent=state.collection==='global'?'ROUNDUPS, RAMBLINGS & OTHER DETOURS':state.region?'FOLLOWING THE PINTS':'POSTCARDS FROM EVERYWHERE';
  document.querySelector('#panel-description').textContent=state.collection==='global'?'Awards, playlists, book news and stories that belong to more than one place.':place?(place.kind==='reader'?'A reader-submitted pub suggestion, featured in a roundup.':place.kind==='culture'?'A cultural detour from the Homebrew series.':`Stories from ${place.name}, ${place.country}.`):state.country?'Choose a destination below, or read your way through the country.':state.region?'Zoom into a country to find the stories within.':'The places, the people, and the occasional questionable pint.';
  const options=state.region&&!state.place?(state.country?locs.map(p=>({label:p.name,key:p.id,type:'place'})):[...new Set(locs.map(p=>p.country))].sort().map(country=>({label:country,key:country,type:'country'}))):[];
  document.querySelector('#location-options').innerHTML=options.map(o=>`<button data-location-type="${o.type}" data-location="${escape(o.key)}">${escape(o.label)} ↗</button>`).join('');
  document.querySelectorAll('[data-location]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.locationType==='place'&&state.layer==='stories')selectCity(b.dataset.location);else{state[b.dataset.locationType]=b.dataset.location;refresh();}document.querySelector('#panel-title').focus({preventScroll:true});}));
  document.querySelectorAll('[data-collection]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.collection===state.collection));
  if(state.collection==='soon'&&state.layer==='stories'){document.querySelector('#panel-title').textContent='Coming soon.';document.querySelector('#panel-description').textContent='Some adventures are being kept for the book.';}
  document.querySelector('.atlas-search').hidden=state.collection==='soon'&&state.layer==='stories';
  if(state.layer==='pubs'){document.querySelector('#panel-kicker').textContent='PUB LOCATIONS';document.querySelector('#panel-description').textContent=state.city?'Mapped pubs from the public stories. More locations are being checked.':`An initial set of ${pubs.length} checked addresses. More locations to follow.`;}
  if(state.layer==='stories'&&place&&!cityPubs(place).length)document.querySelector('#panel-description').textContent='Pub locations are still being checked. Read the stories below.';
  renderResults();
  if(state.city){const button=document.createElement('button');button.className='text-link';button.textContent=`All ${state.city.name} stories →`;button.addEventListener('click',()=>{const city=state.city;setLayer('stories');state.city=null;state.place=city.id;refresh();});document.querySelector('#location-options').replaceChildren(button);}
  results.scrollTop=0;
 }
 function renderTrail(){
  document.querySelector('#map-trail').innerHTML=state.region?`<span>/</span><button id="region-back">${escape(state.region)}</button>${state.country?`<span>/</span><button id="country-back">${escape(state.country)}</button>`:''}`:'';
  if(state.city)document.querySelector('#map-trail').innerHTML+=`<span>/</span><button id="city-back">${escape(state.city.name)}</button>`;
  document.querySelector('#city-back')?.addEventListener('click',()=>{state.place=null;refresh();cityMap?.reset();});
  document.querySelector('#region-back')?.addEventListener('click',()=>selectRegion(state.region));
  document.querySelector('#country-back')?.addEventListener('click',()=>{if(state.city)setLayer('stories');state.city=null;state.place=null;refresh();});
 }
 function refresh(animate=true){
  state.zoom=1;state.query='';document.querySelector('#atlas-query').value='';
  renderTrail();
  stage.classList.toggle('is-zoomed',!!state.region||state.layer==='pubs');
  svg.querySelectorAll('.land path').forEach(p=>p.classList.toggle('outside',!!state.region&&p.dataset.region!==state.region));
  document.querySelectorAll('[data-region-select]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.regionSelect===state.region));
  document.querySelector('#map-hint').textContent=state.place?'City-level location · read the stories →':state.country?'Choose a destination to see its stories':state.region?'Choose a country · or browse the list →':'↗ Choose a continent to get closer';
  if(state.layer==='pubs')document.querySelector('#map-hint').textContent='Drag to move · scroll to zoom · choose a pub';
  document.querySelector('.panel-footnote').innerHTML=state.layer==='pubs'?'Addresses checked 3 Dec 2026. Pub locations are sourced; street detail loads from OpenStreetMap. OpenStreetMap coordinates © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>.':'Distances from central London to approximate story locations, as the crow flies. Distance appears on town and pub signs.';
  drawMarkers();setView(computeView(),animate);renderPanel();updateZoomButtons();syncCityMap();
 }
 function cityPubs(city){return pubs.filter(p=>p.city===city.name&&p.country===city.country);}
 function setLayer(layer){state.layer=layer;places=layer==='pubs'?pubs:catalog.places;document.querySelectorAll('[data-layer]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.layer===layer)));document.querySelector('.archive-tabs').hidden=layer==='pubs';document.querySelectorAll('[data-region-select]').forEach(b=>{b.querySelector('span').textContent=layer==='pubs'?pubs.filter(p=>p.region===b.dataset.regionSelect).length:uniquePosts(catalog.places.filter(p=>p.region===b.dataset.regionSelect)).size;});}
 function selectCity(id){const city=catalog.places.find(p=>p.id===id);if(!city)return;state.collection='all';state.region=city.region;state.country=city.country;if(cityPubs(city).length){setLayer('pubs');state.city=city;state.place=null;}else{setLayer('stories');state.city=null;state.place=id;}refresh();}
 function selectRegion(region){if(state.city)setLayer('stories');state.city=null;state.region=region;state.country=null;state.place=null;state.collection='all';refresh();}
 function reset(){if(state.city)setLayer('stories');Object.assign(state,{city:null,region:null,country:null,place:null,collection:'all',query:''});refresh();}
 function updateZoomButtons(){if(cityActive)return;document.querySelector('#zoom-out').disabled=state.view.w>=worldView.w;document.querySelector('#zoom-in').disabled=state.view.w<=.005;}
 function zoomAt(factor,px=stageWidth/2,py=stageHeight/2){
  if(factor>1&&state.view.w>=computeView().w*1.03&&(state.region||state.country||state.place)){
   if(state.place){state.place=null;state.city=null;}else if(state.country)state.country=null;else state.region=null;
   refresh();return;
  }
  const v=state.view,scale=Math.min(stageWidth/v.w,stageHeight/v.h);
  const ax=v.x+(px-(stageWidth-v.w*scale)/2)/scale,ay=v.y+(py-(stageHeight-v.h*scale)/2)/scale;
  const w=Math.max(.005,Math.min(worldView.w,v.w*factor)),ratio=w/v.w;
  moveView({x:ax+(v.x-ax)*ratio,y:ay+(v.y-ay)*ratio,w,h:v.h*ratio});updateZoomButtons();
 }
 function zoom(direction){if(cityActive&&cityMap){cityMap.zoom(direction);return;}zoomAt(direction>0?1/1.4:1.4);}
 let drag=null,suppressClick=false;
 stage.tabIndex=0;stage.setAttribute('aria-label','Interactive map. Drag to pan, scroll to zoom. Arrow keys pan; plus and minus zoom.');
 stage.addEventListener('wheel',e=>{if(cityActive)return;e.preventDefault();const r=stage.getBoundingClientRect();zoomAt(Math.exp(Math.max(-150,Math.min(150,(e.deltaY||e.deltaX)*(e.deltaMode===1?16:e.deltaMode===2?stageHeight:1)))*.002),e.clientX-r.left,e.clientY-r.top);},{passive:false});
 stage.addEventListener('pointerdown',e=>{if(cityActive||e.button!==0||e.pointerType==='touch')return;cancelAnimationFrame(animation);drag={id:e.pointerId,x:e.clientX,y:e.clientY,view:{...state.view},moved:false};});
 stage.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<4)return;drag.moved=true;stage.setPointerCapture(e.pointerId);stage.classList.add('is-dragging');const scale=Math.min(stageWidth/drag.view.w,stageHeight/drag.view.h);moveView({...drag.view,x:drag.view.x-dx/scale,y:drag.view.y-dy/scale});});
 function endDrag(){if(!drag)return;suppressClick=drag.moved;drag=null;stage.classList.remove('is-dragging');setTimeout(()=>suppressClick=false,0);}
 stage.addEventListener('pointerup',endDrag);stage.addEventListener('pointercancel',endDrag);stage.addEventListener('lostpointercapture',endDrag);
 stage.addEventListener('click',e=>{if(suppressClick){e.preventDefault();e.stopImmediatePropagation();}},true);
 stage.addEventListener('keydown',e=>{if(cityActive||e.target!==stage)return;if(['+','=','-'].includes(e.key)){e.preventDefault();zoom(e.key==='-'?-1:1);}const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(delta){e.preventDefault();moveView({...state.view,x:state.view.x+delta[0]*state.view.w*.12,y:state.view.y+delta[1]*state.view.h*.12});}});
 document.querySelectorAll('[data-region-select]').forEach(b=>b.addEventListener('click',()=>selectRegion(b.dataset.regionSelect)));
 document.querySelectorAll('[data-collection]').forEach(b=>b.addEventListener('click',()=>{state.collection=b.dataset.collection;state.region=null;state.country=null;state.place=null;refresh();}));
 document.querySelectorAll('[data-layer]').forEach(b=>b.addEventListener('click',()=>{state.city=null;setLayer(b.dataset.layer);reset();}));
 document.querySelector('#map-style').addEventListener('change',e=>{state.streetMode=e.target.value==='street';if(!state.streetMode){stage.classList.remove('has-street-map');streetElement.hidden=true;cityActive=false;state.city=null;state.place=null;setLayer('stories');}refresh();});
 document.querySelector('#world-reset').addEventListener('click',reset);
 document.querySelector('#reset-view').addEventListener('click',()=>{if(cityActive&&cityMap){state.place=null;cityMap.reset();renderPanel();}else refresh();});
 document.querySelector('#zoom-in').addEventListener('click',()=>zoom(1));document.querySelector('#zoom-out').addEventListener('click',()=>zoom(-1));
 if(!embedded){const searchNav=document.querySelector('.site-header .search-icon');searchNav.removeAttribute('data-search');searchNav.addEventListener('click',()=>document.querySelector('#atlas-query').focus());}
 document.querySelector('#atlas-query').addEventListener('input',e=>{state.query=e.target.value;renderResults();});
 new ResizeObserver(()=>{const w=stage.clientWidth,h=stage.clientHeight;if(w===stageWidth&&h===stageHeight)return;stageWidth=w;stageHeight=h;if(cityActive){cityMap?.resize();return;}markerSizes=markerNodes.map(n=>({w:n.offsetWidth,h:n.offsetHeight}));setView(computeView(),false);updateZoomButtons();}).observe(stage);
 refresh(false);
}
