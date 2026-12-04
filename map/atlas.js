import {articleUrl,mentions,contextualUrl} from '../article-links.js';
import {createCityMap} from './city-map.js?v=37';
const regions=['Europe','Asia','Africa','North America','South America','Oceania'];
const uniquePosts=places=>new Set(places.flatMap(p=>p.posts));
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plain=html=>{const d=document.createElement('textarea');d.innerHTML=html.replace(/<[^>]*>/g,' ');return d.value;};
export async function mountAtlas({app,posts,media,nav,book,cta,footer,embedded=false,mode='atlas'}){
 const responses=await Promise.all(['map/places.json?v=35','map/pubs.json?v=35','map/article-locations.json?v=35','data/collections.json'].map(url=>fetch(url)));
 if(responses.some(r=>!r.ok))throw Error('Map data could not load');
 const [catalog,pubCatalog,locationIndex,collections]=await Promise.all(responses.map(r=>r.json()));
 let places=catalog.places;
 const pubs=pubCatalog.pubs;
 const listPostIds=new Set(collections.articles.map(record=>record.postId));
 const london={lat:51.5074,lon:-0.1278};
 function distance(p){const rad=x=>x*Math.PI/180;const a=Math.sin(rad(p.lat-london.lat)/2)**2+Math.cos(rad(london.lat))*Math.cos(rad(p.lat))*Math.sin(rad(p.lon-london.lon)/2)**2;return Math.round(6371*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a)));}
 const distanceLabel=p=>`${distance(p).toLocaleString('en-GB')} km`;
 const state={layer:'stories',city:null,region:null,country:null,place:null,collection:'all',query:'',};
 const postPlaces=new Map(posts.map(p=>[p.id,places.filter(loc=>loc.posts.includes(p.id))]));
 const londonPostIds=new Set(catalog.places.filter(place=>place.id==='london').flatMap(place=>place.posts));
 const articleLocations=new Map(locationIndex.articles.map(a=>[a.id,a]));
 const searchText=new Map(posts.map(p=>[p.id,[p.displayTitle,plain(p.content.rendered),...(articleLocations.get(p.id)?.countries||[]),...postPlaces.get(p.id).flatMap(l=>[l.name,l.country,l.region])].join(' ').toLowerCase()]));
 const readerPosts=new Set([2662,2631,2587,2572,2506]);
 const markup=`${embedded?'':nav()}<main id="main" class="atlas-main">
 <section class="atlas-intro"><div><p class="eyebrow">PSYCHO-GEOGRAPHY. ANTHROPOLOGY. PINTS.</p><h1>The world’s <em>a local.</em></h1></div><p>An Irish pub around every corner of the earth.<br>Pick a continent. Follow a story. Pull up a chair.</p></section>
 <section class="atlas" aria-label="Interactive world story map"><div class="atlas-layout"><div class="map-column"><div class="map-controls-bar" role="group" aria-label="Map controls"><div class="atlas-controls"><button id="zoom-out" aria-label="Zoom out">−</button><button id="zoom-in" aria-label="Zoom in">+</button><button id="reset-view" aria-label="Return to world map" title="Return to world map">↺</button></div></div><div class="map-stage has-street-map" id="map-stage"><div id="street-map" aria-label="Publican Enemy world map"></div></div>
 </div>

 <aside class="atlas-panel" aria-label="Stories in this area"><div id="map-trail" class="panel-map-trail" aria-label="Map location"></div><div class="panel-heading" hidden><p class="eyebrow" id="panel-kicker">POSTCARDS FROM EVERYWHERE</p><h2 id="panel-title" aria-live="polite" tabindex="-1">Pick your first stop.</h2><p id="panel-description">The places, the people, and the occasional questionable pint.</p></div><label class="atlas-search"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></svg><input id="atlas-query" type="search" placeholder="Search places, pubs & stories" aria-label="Search places, pubs and stories"></label><div class="archive-tabs" aria-label="Story collection"><button data-collection="all" aria-pressed="true">All stories</button><button data-collection="countries" aria-pressed="false">Countries only</button><button data-collection="london" aria-pressed="false">London</button></div><div id="location-options"></div><p id="atlas-count" role="status"></p><div id="atlas-results"></div><div class="panel-footnote">Pins show story locations, not individual pub addresses.</div></aside></div>
 </section><section class="atlas-book" id="book"><div class="atlas-book-cover">${book()}</div><div><p class="eyebrow">THE ADVENTURE, NOW IN PRINT</p><h2>One for the <em>bookshelf.</em></h2><p><strong>Stout of this World</strong> — Colm Dalton’s global search for the greatest Irish pubs. Coming March 2027.</p></div>${cta()}</section><section class="atlas-about" id="about"><span class="atlas-signature">Sláinte, Colm.</span><p>A Kerryman attempting to visit every Irish pub on earth.<br>Somewhere between a travel journal and a very long pub crawl.</p><a href="?concept=atlas&page=about" class="text-link">Meet Publican Enemy ↗</a></section></main>${footer}`;
 if(embedded){const template=document.createElement('template');template.innerHTML=markup;app.replaceChildren(template.content.querySelector('.atlas'));}else app.innerHTML=markup;
 const stage=document.querySelector('#map-stage'),results=document.querySelector('#atlas-results');
 let cityMap=null,cityLoading=null,cityRequest=0;
 let savedMap=history.state?.atlasView;
 if(savedMap){Object.assign(state,savedMap.state);setLayer(state.layer);}
 // Save on the originating history entry, so separate visits retain separate views.
 document.addEventListener('click',event=>{
  const link=event.target.closest('a[href]');
  if(!link||!link.closest('.atlas')||!cityMap)return;
  const url=new URL(link.href,location.href);
  if(url.origin!==location.origin||!url.searchParams.has('post'))return;
  history.replaceState({...history.state,atlasView:{state:{...state},view:cityMap.snapshot(),scrollY:window.scrollY,panelScroll:document.querySelector('.atlas-panel').scrollTop,resultsScroll:results.scrollTop}},'');
 },{capture:true});
 const streetElement=document.querySelector('#street-map');
 async function syncCityMap(){
  const request=++cityRequest;
  const selectedPub=state.layer==='pubs'?pubs.find(p=>p.id===state.place):null;
  const city=state.city||(state.layer==='stories'?catalog.places.find(p=>p.id===state.place):null)||(selectedPub?{...selectedPub,name:selectedPub.city}:null);
  try{
   if(!cityLoading)cityLoading=createCityMap({element:streetElement,posts,media,mode,pubs,destinations:catalog.places,
    onSelect:id=>{const pub=pubs.find(p=>p.id===id);if(!pub)return;if(state.layer!=='pubs')setLayer('pubs');state.city=catalog.places.find(p=>p.name===pub.city&&p.country===pub.country)||{...pub,name:pub.city};state.region=pub.region;state.country=pub.country;state.place=id;renderTrail();renderPanel();},
    onDestination:id=>selectCity(id),onRegion:region=>selectRegion(region),
    onCountry:country=>{setLayer('stories');state.city=null;state.place=null;state.region=country.region;state.country=country.name;state.collection='all';refresh();},
    onExplore:z=>{if(!state.city&&!state.place&&!(z<=4&&state.country)&&!(z<=1&&state.region))return state.layer;setLayer('stories');Object.assign(state,{city:null,place:null,region:null,country:null,collection:'all'});renderTrail();renderPanel();return state.layer;},
    onZoom:(z,min,max)=>{document.querySelector('#zoom-out').disabled=z<=min;document.querySelector('#zoom-in').disabled=z>=max;}});
   cityMap=await cityLoading;
   if(request!==cityRequest)return;
   if(savedMap){
    const saved=savedMap;savedMap=null;
    state.query=saved.state.query;document.querySelector('#atlas-query').value=state.query;renderResults();
    cityMap.restore(saved.view,selectedPub?.id);
    requestAnimationFrame(()=>{document.querySelector('.atlas-panel').scrollTop=saved.panelScroll;results.scrollTop=saved.resultsScroll;window.scrollTo({top:saved.scrollY,behavior:'instant'});});
   }else cityMap.update({city,layer:state.layer,region:state.region,country:state.country,selectedId:selectedPub?.id});
  }catch(error){cityLoading=null;streetElement.innerHTML='<p class="map-unavailable">The map couldn’t load. You can still browse the stories alongside it.</p>';console.error(error);}
 }
 function activePlaces(){return places.filter(p=>(!state.region||p.region===state.region)&&(!state.country||p.country===state.country)&&(!state.city||p.city===state.city.name)&&(!state.place||state.city||p.id===state.place));}
 function renderResults(){
  if(state.collection==='soon'&&state.layer==='stories'){
   document.querySelector('#atlas-count').textContent='Saved for the book launch';
   results.innerHTML=`<article class="coming-soon-card"><span class="sealed-story" aria-hidden="true">?</span><h3>A few locals are still under wraps.</h3><p>New places. New stories. All will be revealed with <em>Stout of this World</em>.</p><a class="text-link" href="https://geni.us/StoutOfThisWorld" target="_blank" rel="noopener">Explore the book ↗</a></article>`;return;
  }

  if(state.layer==='pubs'){
   const q=state.query.trim().toLowerCase();const found=activePlaces().filter(p=>`${p.name} ${p.city} ${p.country} ${p.address}`.toLowerCase().includes(q));
   document.querySelector('#atlas-count').textContent=`${found.length} mapped pubs · more being checked`;
   results.innerHTML=found.length?found.map(p=>{const post=posts.find(x=>x.id===p.posts[0]);return `<article class="pub-map-result"><button data-pub-focus="${p.id}"><strong><span class="pub-pin-number">${activePlaces().findIndex(x=>x.id===p.id)+1}. </span>${escape(p.name)}</strong><span>${distanceLabel(p)} from London</span></button><p>${escape(p.address)}</p>${p.statusNote?`<p class="pub-popup-status">${escape(p.statusNote)}</p>`:''}${p.relationship==='reader-suggestion'?'<p>Reader suggestion</p>':''}<div><a href="${articleUrl(post,mode,mentions(post,pubs,p.name)[0])}">Read story →</a><a href="https://www.google.com/maps/search/?api=1&query=${p.lat}%2C${p.lon}" target="_blank" rel="noopener">${p.coordinatePrecision==='inferred-city'?'Approximate area ↗':p.coordinatePrecision==='historical-location'?'Old location ↗':'Open map ↗'}</a></div><details><summary>Location sources</summary><a href="${escape(p.source)}" target="_blank" rel="noopener">Address source ↗</a><a href="${escape(p.coordinateSource)}" target="_blank" rel="noopener">Map reference ↗</a></details></article>`;}).join(''):'<p class="atlas-empty">No verified pub pins here yet. Switch to Destinations for the full story archive.</p>';
   results.querySelectorAll('[data-pub-focus]').forEach(b=>b.addEventListener('click',()=>{const p=pubs.find(p=>p.id===b.dataset.pubFocus);state.region=p.region;state.country=p.country;state.place=p.id;refresh();}));return;
  }

  const q=state.query.trim().toLowerCase();let allowed=state.region?uniquePosts(activePlaces()):new Set(posts.map(p=>p.id));
  let found=posts.filter(p=>allowed.has(p.id));
  if(q){found=posts.filter(p=>searchText.get(p.id).includes(q));}
  if(state.collection==='countries')found=found.filter(p=>!londonPostIds.has(p.id)&&!listPostIds.has(p.id)&&!readerPosts.has(p.id)&&postPlaces.get(p.id).some(place=>place.kind==='story'));
  if(state.collection==='london')found=found.filter(p=>londonPostIds.has(p.id));
  document.querySelector('#atlas-count').textContent=`${found.length} ${found.length===1?'story':'stories'}${q?' matching “'+state.query+'”':''}`;
  results.innerHTML=found.length?found.map(p=>{const locs=postPlaces.get(p.id),image=media[p.featured_media]?.local;const countryLabel=[...new Set(locs.map(l=>l.country===l.name?l.country:`${l.country} – ${l.name}`))].join(' · ');const label=state.collection==='countries'?countryLabel:readerPosts.has(p.id)?'READER SUGGESTIONS':locs.some(l=>l.kind==='culture')?'CULTURE & GUINNESS':locs.length?locs.length>1?'MULTIPLE DESTINATIONS':locs[0].name.toUpperCase():'AROUND THE WORLD';return `<a class="atlas-story" href="${contextualUrl(p,mode,pubs,q||(state.collection==='london'?'London':null)||state.city?.name||state.country||state.region)}">${image?`<img src="${escape(image)}" alt="" loading="lazy">`:'<span class="story-monogram" aria-hidden="true">PE.</span>'}<span><small class="story-location">${escape(label)}</small><h3>${escape(p.displayTitle)}</h3><span class="read-story">Read the story ↗</span></span></a>`;}).join(''):`<div class="atlas-empty"><span>Still on the list.</span><p>${q?'No matching stories. Try a country, a pub or a different spelling.':'No mapped public stories here yet. There’s plenty to explore elsewhere.'}</p><button id="empty-reset">Explore all 88 stories ↗</button></div>`;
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
  document.querySelectorAll('[data-location]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.locationType==='place'&&state.layer==='stories')selectCity(b.dataset.location);else{state[b.dataset.locationType]=b.dataset.location;refresh();}document.querySelector('#atlas-query').focus({preventScroll:true});}));
  document.querySelectorAll('[data-collection]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.collection===state.collection));
  if(state.collection==='soon'&&state.layer==='stories'){document.querySelector('#panel-title').textContent='Coming soon.';document.querySelector('#panel-description').textContent='Some adventures are being kept for the book.';}
  document.querySelector('.atlas-search').hidden=state.collection==='soon'&&state.layer==='stories';
  if(state.layer==='pubs'){document.querySelector('#panel-kicker').textContent='PUB LOCATIONS';document.querySelector('#panel-description').textContent=state.city?'Pubs featured in the public stories. Select a sign for photos and articles.':`${pubs.length} sourced pub locations from the public articles.`;}
  if(state.layer==='stories'&&place&&!cityPubs(place).length)document.querySelector('#panel-description').textContent=place.locationNote||'Exact pub locations are unverified. Read the stories below.';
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
  state.query='';document.querySelector('#atlas-query').value='';
  renderTrail();
  stage.classList.toggle('is-zoomed',!!state.region||state.layer==='pubs');
  document.querySelectorAll('[data-region-select]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.regionSelect===state.region));
  document.querySelector('.panel-footnote').hidden=state.layer!=='pubs';
  document.querySelector('.panel-footnote').innerHTML=state.layer==='pubs'?'Location sources checked 3 Dec 2026. Historical articles do not confirm a pub is still open. OpenStreetMap coordinates © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>.':'';
  renderPanel();syncCityMap();
 }
 function cityPubs(city){return pubs.filter(p=>p.city===city.name&&p.country===city.country);}
 function setLayer(layer){state.layer=layer;places=layer==='pubs'?pubs:catalog.places;document.querySelector('.archive-tabs').hidden=layer==='pubs';document.querySelectorAll('[data-region-select]').forEach(b=>{b.querySelector('span').textContent=layer==='pubs'?pubs.filter(p=>p.region===b.dataset.regionSelect).length:uniquePosts(catalog.places.filter(p=>p.region===b.dataset.regionSelect)).size;});}
 function selectCity(id){const city=catalog.places.find(p=>p.id===id);if(!city)return;state.collection='all';state.region=city.region;state.country=city.country;if(cityPubs(city).length){setLayer('pubs');state.city=city;state.place=null;}else{setLayer('stories');state.city=null;state.place=id;}refresh();}
 function selectRegion(region){if(state.city)setLayer('stories');state.city=null;state.region=region;state.country=null;state.place=null;state.collection='all';refresh();}
 function reset(){if(state.city)setLayer('stories');Object.assign(state,{city:null,region:null,country:null,place:null,collection:'all',query:''});refresh();}
 function zoom(direction){cityMap?.zoom(direction);}
 document.querySelectorAll('[data-region-select]').forEach(b=>b.addEventListener('click',()=>selectRegion(b.dataset.regionSelect)));
 document.querySelectorAll('[data-collection]').forEach(b=>b.addEventListener('click',()=>{state.collection=b.dataset.collection;state.region=null;state.country=null;state.place=null;refresh();}));
 document.querySelector('#reset-view').addEventListener('click',reset);
 document.querySelector('#zoom-in').addEventListener('click',()=>zoom(1));document.querySelector('#zoom-out').addEventListener('click',()=>zoom(-1));
 if(!embedded){const searchNav=document.querySelector('.site-header .search-icon');searchNav.removeAttribute('data-search');searchNav.addEventListener('click',()=>document.querySelector('#atlas-query').focus());}
 document.querySelector('#atlas-query').addEventListener('input',e=>{state.query=e.target.value;renderResults();});
 new ResizeObserver(()=>cityMap?.resize()).observe(stage);
 refresh(false);
}
