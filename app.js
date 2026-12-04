import {mentions,articleUrl,contextualUrl} from './article-links.js';
const app = document.querySelector('#app');
const mode = ['journal','pub','field','atlas'].includes(new URLSearchParams(location.search).get('concept')) ? new URLSearchParams(location.search).get('concept') : 'pub';
document.body.dataset.theme = mode;
document.querySelector(`[data-concept="${mode}"]`).setAttribute('aria-current','page');
const decode = value => { const el=document.createElement('textarea'); el.innerHTML=value; return el.value; };
const escape = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const buy='https://geni.us/StoutOfThisWorld';
const about=`?concept=${mode}&page=about`;
const book=()=>`<div class="book-cover"><img src="images/book.png" alt="Stout of this World by Colm Dalton: illustrated Irish pub book cover" width="1080" height="1350"></div>`;
const cta=()=>`<a class="button" href="${buy}" target="_blank" rel="noopener">Pre-order the book <span aria-hidden="true">↗</span></a>`;
const eyebrow=text=>`<p class="eyebrow">${text}</p>`;
const headerSocials=()=>`<div class="header-socials" aria-label="Follow Colm"><a href="https://www.instagram.com/publicanenemy/" target="_blank" rel="noopener" aria-label="Publican Enemy on Instagram" title="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none"/></svg></a><a href="https://www.facebook.com/colm.dalton.3" target="_blank" rel="noopener" aria-label="Colm Dalton on Facebook" title="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M14 22v-9h3l.5-4H14V7c0-1.2.4-2 2-2h2V1.4C17.3 1.2 16.2 1 15 1c-3 0-5 1.8-5 5v3H7v4h3v9z"/></svg></a></div>`;
const nav=()=>`<header class="site-header"><a class="wordmark" href="?concept=${mode}"><img src="brand/publican-enemy.svg" alt="Publican Enemy" width="960" height="370"></a><nav aria-label="Main navigation"><a href="#book">The book</a><div class="destination-menu"><button id="destination-toggle" aria-expanded="false" aria-controls="destination-dropdown">Destinations <span aria-hidden="true">⌄</span></button><div id="destination-dropdown" hidden></div></div><div class="guides-menu"><button id="guides-toggle" aria-expanded="false" aria-controls="guides-dropdown">Highlights <span aria-hidden="true">⌄</span></button><div id="guides-dropdown" hidden></div></div><a href="${about}">About Colm</a><button class="search-icon" data-search="" aria-label="Search stories"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></svg></button>${headerSocials()}</nav></header>`;
const destinations=['London','Ireland','Japan','Norway','Portugal','Italy'];
const destinationLinks=()=>destinations.map((name,i)=>`<button data-search="${name}"><span class="dest-number">0${i+1}</span>${name}<span aria-hidden="true">↗</span></button>`).join('');
const pint=`<svg class="pint-drawing" viewBox="0 0 120 140" aria-hidden="true"><path d="M25 22 Q59 12 95 22 L83 119 Q60 130 37 119Z" fill="#f6edce" stroke="currentColor" stroke-width="3"/><path d="M29 43 Q61 49 91 43L80 115Q60 125 40 115Z" fill="currentColor"/><path d="M25 22 Q40 3 54 16Q72 1 85 17Q103 12 95 32Q58 42 25 32Z" fill="#f6edce" stroke="currentColor" stroke-width="3"/><path d="M48 57L53 103" stroke="#f6edce" stroke-width="3"/><path d="M9 9L2 2M108 10L118 2M7 44H0" fill="none" stroke="currentColor" stroke-width="3"/></svg>`;
let posts,media,places,pubCatalog;
try {
 const responses=await Promise.all(['data/posts.json','data/media.json','map/places.json','map/pubs.json'].map(url=>fetch(url)));
 if(responses.some(r=>!r.ok)) throw Error('Content unavailable');
 [posts,media,places,pubCatalog]=await Promise.all(responses.map(r=>r.json()));
 posts=posts.filter(p=>p.status==='publish');
 const aliases={'every-irish-pub-in-london-2026':'Every Irish Pub in London — 2026','50greatestirishpubs':'The 50 greatest Irish pubs','the-33-greatest-irish-pubs-in-the-world':'The 33 greatest Irish pubs in the world'};
 posts.forEach(p=>p.displayTitle=decode(p.title.rendered)||aliases[p.slug]||p.slug.replaceAll('-',' '));
 const photo=id=>media[id]?.local||'images/8518.jpg';
 const aboutSection=`<section class="about-section" id="about"><div class="about-emblem">${pint}<span>PSYCHO-GEOGRAPHY.<br>ANTHROPOLOGY. PINTS.</span></div><div><h2>A Kerryman walks<br>into a pub. <em>Again.</em></h2><p>I’m Colm Dalton. I’m attempting to visit every Irish pub on earth. Along the way, I write about the people, places and peculiarities that make them what they are.</p><a class="text-link" href="${about}">Meet Publican Enemy <span>↗</span></a></div></section>`;
 const footer='';
 const journal=`${nav()}<main id="main"><section id="book" class="journal-hero"><div class="journal-copy"><h1>The world looks<br>better from<br><em>an Irish pub.</em></h1><p>From the familiar to the gloriously far-flung.<br>Join Colm Dalton on a global search for the greatest Irish pubs.</p><div class="actions">${cta()}<a href="#destinations" class="text-link">Take a look around ↓</a></div><p class="release">STOUT OF THIS WORLD <span>·</span> MARCH 2027</p></div><div class="journal-art"><img class="hero-location" src="${photo(8518)}" alt="O’Connor’s Irish pub among the colourful waterfront buildings in Bergen"><div class="book-on-photo">${book()}</div></div></section><section class="journal-destinations" id="destinations"><div class="section-heading"><div>${eyebrow('FOLLOW YOUR CURIOSITY')}<h2>There’s an Irish pub <em>everywhere.</em></h2></div><button class="text-link" data-search="">Explore the archive ↗</button></div><div class="destination-links">${destinationLinks()}</div></section>${aboutSection}</main>${footer}`;
 const pub=`${nav()}<main id="main"><section class="pub-hero" id="book"><div class="pub-side"><h1>“If Anthony Bourdain<br>walked into<br><em>an Irish Pub”</em></h1><p>A love letter to the Irish pub, and the extraordinary world you find inside it.</p>${cta()}<p class="release">MARCH 2027</p></div><div class="pub-book">${book()}</div></section><section class="pub-map-section" id="explore-map" aria-labelledby="pub-map-title"><header class="pub-map-heading"><h2 id="pub-map-title">Around the world, <em>around the world</em></h2></header><div id="pub-map"></div></section><aside class="pub-quote" data-colm-quote aria-label="From Colm’s stories"></aside><section class="pub-destinations" id="destinations"><div class="section-heading"><h2>Find a decent <em>Irish Pub</em></h2></div><div id="pub-discovery"></div></section>${aboutSection}</main>${footer}`;
 const field=`${nav()}<main id="main"><section class="field-hero" id="book"><div class="field-title"><h1>Have pint.<br><em>Will travel.</em></h1><p>One Kerryman. Irish pubs everywhere.<br>A few good stories to bring home.</p><button class="button" data-search="">Find your next detour ↗</button></div><div class="scrapbook"><div class="postcard"><img src="${photo(8518)}" alt="O’Connor’s Irish pub in Bergen"><span>Wish you were beer. <small>Bergen, Norway</small></span></div><div class="field-book">${book()}</div><div class="pint-sticker">${pint}</div></div></section><section class="field-book-strip"><div><h2>Stout of this World</h2><p>Coming March 2027.</p></div>${cta()}</section><section class="field-destinations" id="destinations"><div class="section-heading"><div>${eyebrow('NO PASSPORT REQUIRED')}<h2>Where are we <em>off to?</em></h2></div><button class="text-link" data-search="">Browse every story ↗</button></div><div class="destination-tickets">${destinations.map((name,i)=>`<button data-search="${name}"><strong>${name}</strong><small>EXPLORE THE STORIES <b>↗</b></small><i aria-hidden="true">${['LON','IRL','JPN','NOR','PRT','ITA'][i]}</i></button>`).join('')}</div></section>${aboutSection}</main>${footer}`;
 const slug=new URLSearchParams(location.search).get('post');
 if(new URLSearchParams(location.search).get('page')==='about'){const {mountAbout}=await import('./about.js');await mountAbout({app,nav,footer,book,cta,mode});}
 else if(slug){const {mountArticle}=await import('./article.js?v=15');await mountArticle({app,posts,media,places,nav,footer,book,cta,mode,slug});}
 else if(mode==='atlas'){const {mountAtlas}=await import('./map/atlas.js?v=39');await mountAtlas({app,posts,media,nav,book,cta,footer});}else app.innerHTML={journal,pub,field}[mode];
 if(mode==='pub'&&!slug&&new URLSearchParams(location.search).get('page')!=='about'){const {mountAtlas}=await import('./map/atlas.js?v=39');await mountAtlas({app:document.querySelector('#pub-map'),posts,media,nav,book,cta,footer,embedded:true,mode});}
 setupExplorer();
 await setupGuides();
 if(document.querySelector("#pub-discovery")){const {mountDiscovery}=await import("./discovery.js");await mountDiscovery({posts,media,places:places.places,mode});}
 const {setupQuotes}=await import("./quotes.js");setupQuotes({posts,media,mode});
 setupJourney();
 const {setupLogoPicker}=await import('./logo-picker.js?v=5');setupLogoPicker();
} catch(error){app.innerHTML='<div class="loading"><h1>The archive couldn’t load.</h1><p>Please start the local server and reload this page.</p><button onclick="location.reload()">Try again</button></div>';console.error(error);}
function setupExplorer(){
 const dialog=document.querySelector('#explorer'),input=document.querySelector('#search'),results=document.querySelector('#results');
 const aliases={Ireland:'ireland|irish pub of the week special|annascaul|galway|bray|kerry|cork',Norway:'norway|bergen',Portugal:'portugal|lisbon|azores',Italy:'italy|rome|sicily|milan|bologna|trieste',Japan:'japan|tokyo|osaka'};
 let bestOnly=false, selectedIds=null, selectedCountry='';
 const title=document.querySelector("#explorer-title");
 function saveExplorer(push=false){
  const explorer={country:selectedCountry,query:input.value,bestOnly,title:title.textContent,scroll:dialog.scrollTop};
  const state={...history.state,explorer};
  if(push)history.pushState(state,'');else history.replaceState(state,'');
 }
 function restoreExplorer(){
  const saved=history.state?.explorer;
  if(!saved){dialog.close();return;}
  selectedCountry=saved.country;selectedIds=selectedCountry?new Set(places.places.filter(p=>p.country===selectedCountry).flatMap(p=>p.posts)):null;
  bestOnly=saved.bestOnly;input.value=saved.query;title.textContent=saved.title;render();
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=saved.scroll||0;
 }
 function closeExplorer(){if(history.state?.explorer)history.back();else dialog.close();}
 dialog.addEventListener('scroll',()=>{if(dialog.open)saveExplorer();},{passive:true});
 window.addEventListener('popstate',restoreExplorer);
 window.addEventListener('pageshow',restoreExplorer);
 results.addEventListener('click',()=>{if(dialog.open)saveExplorer();});

 const openCountry=(country,ids)=>{selectedIds=ids;selectedCountry=country;bestOnly=false;input.value="";title.textContent=country;render();dialog.showModal();input.focus();saveExplorer(true);};
 setupDestinations(openCountry);
 document.addEventListener("discovery-country",e=>openCountry(e.detail,new Set(places.places.filter(p=>p.country===e.detail).flatMap(p=>p.posts))));
 function render(){
  const q=input.value.trim().toLowerCase();
  const terms=Object.keys(aliases).find(k=>k.toLowerCase()===q);
  const matches=posts.filter(p=>{
   if(selectedIds&&!selectedIds.has(p.id)) return false;
   const text=(p.displayTitle+' '+decode(p.excerpt.rendered).replace(/<[^>]*>/g,'')+' '+mentions(p,pubCatalog.pubs,q).map(v=>[v.name,v.city,v.country].join(' ')).join(' ')).toLowerCase();
   return bestOnly ? /greatest|best|top 10|of the year|awards/i.test(p.displayTitle) : terms ? new RegExp(aliases[terms],'i').test(text) : text.includes(q);
  });
  document.querySelector('#result-count').textContent=`${matches.length} ${matches.length===1?'story':'stories'}${q?' matching “'+input.value+'”':''}`;
  results.innerHTML=matches.length?matches.map(p=>{
   const pubs=mentions(p,pubCatalog.pubs,q||selectedCountry);
   return `<div class="destination-result"><a class="result" href="${contextualUrl(p,mode,pubCatalog.pubs,q||selectedCountry)}">${media[p.featured_media]?`<img src="${escape(media[p.featured_media].local)}" alt="" loading="lazy">`:'<span class="result-placeholder" aria-hidden="true">PE.</span>'}<span><small>${new Intl.DateTimeFormat('en-GB',{year:'numeric',month:'short'}).format(new Date(p.date))}</small><strong>${escape(p.displayTitle)}</strong></span><span aria-hidden="true">↗</span></a>${pubs.length?`<div class="result-mentions">${pubs.map(pub=>`<a href="${articleUrl(p,mode,pub)}">${escape(pub.name)} · ${escape(pub.city)} ↗</a>`).join('')}</div>`:''}</div>`;
  }).join(''):'<p class="empty">No stories found. Try a city, country or pub name.</p>';
 }
 document.querySelectorAll('[data-search]').forEach(button=>button.addEventListener('click',()=>{selectedIds=null;selectedCountry='';title.textContent=button.dataset.kind==='best'?'Best of Publican Enemy':'Where shall we go?';input.value=button.dataset.search;bestOnly=button.dataset.kind==='best';render();dialog.showModal();input.focus();}));
 dialog.addEventListener('cancel',e=>{e.preventDefault();closeExplorer();});
 input.addEventListener('input',()=>{bestOnly=false;render();saveExplorer();});
 document.querySelector('.close').addEventListener('click',closeExplorer);
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeExplorer();}});
 restoreExplorer();
}

function setupDestinations(openCountry){
 const wrapper=document.querySelector('.destination-menu'),toggle=document.querySelector('#destination-toggle'),panel=document.querySelector('#destination-dropdown');
 const regions=['Europe','Asia','Africa','North America','South America','Oceania'];
 panel.innerHTML='<p class="destination-intro">Find a decent Irish Pub</p>'+regions.map(region=>{
  const countries=[...new Set(places.places.filter(p=>p.region===region).map(p=>p.country))].sort();
  return `<details class="continent-group"><summary>${escape(region)}<span aria-hidden="true">+</span></summary><div class="country-list">${countries.length?countries.map(country=>{const ids=new Set(places.places.filter(p=>p.country===country&&p.region===region).flatMap(p=>p.posts));return `<button data-country="${escape(country)}" data-region="${escape(region)}">${escape(country)}<small>${ids.size}</small></button>`;}).join(''):'<p>Stories still to come.</p>'}</div></details>`;
 }).join('')+'<a class="atlas-menu-link" href="?concept=atlas">Explore the illustrated map ↗</a>';
 function close(restore=false){panel.hidden=true;toggle.setAttribute('aria-expanded','false');if(restore)toggle.focus();}
 toggle.addEventListener('click',()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));});
 panel.querySelectorAll('details').forEach(group=>group.addEventListener('toggle',()=>{if(group.open)panel.querySelectorAll('details').forEach(other=>{if(other!==group)other.open=false;});}));
 panel.querySelectorAll('[data-country]').forEach(button=>button.addEventListener('click',()=>{close(true);openCountry(button.dataset.country,new Set(places.places.filter(p=>p.country===button.dataset.country&&p.region===button.dataset.region).flatMap(p=>p.posts)));}));
 document.addEventListener('click',e=>{if(!wrapper.contains(e.target))close();});
 wrapper.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close(true);}});
 wrapper.addEventListener('focusout',e=>{if(!wrapper.contains(e.relatedTarget))close();});
}

async function setupGuides(){
 const wrapper=document.querySelector('.guides-menu'),toggle=document.querySelector('#guides-toggle'),panel=document.querySelector('#guides-dropdown');
 const response=await fetch('data/collections.json');
 if(!response.ok)throw Error('Collections unavailable');
 const collection=await response.json();
 const records=collection.articles.filter(record=>record.collection==='lists');
 const items=rows=>rows.map(record=>[record.postId,record.menuLabel]);
 const groups=[
  {title:'The big lists',items:items(records.filter(r=>['rankings','directories'].includes(r.type)))},
  {title:'The P.E.E.Y.P.A.s',description:'Publican Enemy End of Year Pub Awards',years:[...new Set(records.filter(r=>r.type==='annual-awards').map(r=>r.year))].sort((a,b)=>b-a).map(year=>({title:String(year),items:items(records.filter(r=>r.type==='annual-awards'&&r.year===year))}))},
  ...[['annual-reviews','The annual reviews'],['seasonal-picks','Seasonal picks'],['playlists','The playlists']].map(([type,title])=>({title,items:items(records.filter(r=>r.type===type))}))
 ];
 const links=items=>items.map(([id,label])=>{const post=posts.find(p=>p.id===id);return post?`<a href="?concept=${mode}&post=${encodeURIComponent(post.slug)}">${escape(label)}<span aria-hidden="true">→</span></a>`:'';}).join('');
 panel.innerHTML=groups.map(group=>`<details class="guide-category"><summary><span>${escape(group.title)}${group.description?`<small>${escape(group.description)}</small>`:''}</span></summary><div class="guide-category-links">${group.years?group.years.map(year=>`<details class="guide-year"><summary>${year.title}</summary><div>${links(year.items)}</div></details>`).join(''):links(group.items)}</div></details>`).join('');
 panel.querySelectorAll('.guide-category').forEach(group=>group.addEventListener('toggle',()=>{if(group.open)panel.querySelectorAll('.guide-category').forEach(other=>{if(other!==group)other.open=false;});}));
 function close(restore=false){panel.hidden=true;toggle.setAttribute('aria-expanded','false');if(restore)toggle.focus();}
 toggle.addEventListener('click',()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));});
 document.addEventListener('click',e=>{if(!wrapper.contains(e.target))close();});
 wrapper.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close(true);}});
 wrapper.addEventListener('focusout',e=>{if(!wrapper.contains(e.relatedTarget))close();});
}


function setupJourney(){
 // Store provenance on the destination history entry, rather than a global last page.
 let pending;
 try{pending=JSON.parse(sessionStorage.getItem('pe-navigation')||'null');sessionStorage.removeItem('pe-navigation');}catch{}
 if(pending?.to===location.href)history.replaceState({...history.state,journey:pending},'');
 const back=document.querySelector('.article-back');
 const journey=history.state?.journey;
 if(back&&journey){
  back.textContent=`← ${journey.label}`;back.href=journey.from;
  back.addEventListener('click',e=>{if(e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&history.length>1){e.preventDefault();history.back();}});
 }
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==='_blank')return;
  const to=new URL(a.href,location.href);if(to.origin!==location.origin||!to.searchParams.has('post'))return;
  const explorer=history.state?.explorer;
  const label=explorer?explorer.country?`${explorer.country} stories`:'Search results':new URLSearchParams(location.search).has('post')?'Previous article':'Explore pubs';
  try{sessionStorage.setItem('pe-navigation',JSON.stringify({to:to.href,from:location.href,label}));}catch{}
 });
}
