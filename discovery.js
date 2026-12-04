export async function mountDiscovery({posts,media,places,mode}){
 const root=document.querySelector('#pub-discovery');
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const collection=await fetch('data/collections.json').then(r=>{if(!r.ok)throw Error('Collections unavailable');return r.json();});
 const listIds=new Set(collection.articles.map(r=>r.postId));
 const preferred={Ireland:5911,Norway:8518,Japan:9964};
 const countries=[...new Set(places.map(p=>p.country))].sort((a,b)=>a.localeCompare(b)).map(country=>{
  const ids=new Set(places.filter(p=>p.country===country).flatMap(p=>p.posts));
  const candidates=posts.filter(p=>ids.has(p.id)&&media[p.featured_media]?.local);
  const post=candidates.find(p=>!listIds.has(p.id))||candidates[0];
  return {name:country,country,image:media[preferred[country]]?.local||media[post?.featured_media]?.local};
 });
 const lists=collection.articles.filter(r=>['rankings','directories','annual-awards'].includes(r.type)).flatMap(r=>{
  const post=posts.find(p=>p.id===r.postId);return post?[{name:r.menuLabel+(r.type==='annual-awards'?' · '+r.year:''),href:`?concept=${mode}&post=${encodeURIComponent(post.slug)}`,image:media[post.featured_media]?.local}]:[];
 });
 const shuffle=items=>{const result=[...items];for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result;};
 const mixed=[];const shuffledLists=shuffle(lists);shuffle(countries).forEach((country,i)=>{mixed.push(country);if(i%2===1&&shuffledLists.length)mixed.push(shuffledLists.shift());});mixed.push(...shuffledLists);
 root.innerHTML=`<div class="discovery-tools"><div class="discovery-modes" aria-label="Browse options"><button data-order="mixed" aria-pressed="true">A bit of everything</button><button data-order="az" aria-pressed="false">Countries A–Z</button></div><div class="discovery-arrows"><button aria-label="Previous spots" aria-controls="discovery-track">←</button><button aria-label="Next spots" aria-controls="discovery-track">→</button></div></div><div id="discovery-track" class="discovery-track" role="region" aria-label="Countries and highlights" tabindex="0"></div>`;
 const track=root.querySelector('.discovery-track'),[prev,next]=root.querySelectorAll('.discovery-arrows button');
 function update(){prev.disabled=track.scrollLeft<2;next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-2;}
 function render(order){track.innerHTML=(order==='az'?countries:mixed).map(item=>{
  const body=`${item.image?`<img src="${esc(item.image)}" alt="" loading="lazy">`:'<div class="discovery-placeholder" aria-hidden="true">PE.</div>'}<span>${item.href?'<small>Highlights</small>':''}<strong>${esc(item.name)} ↗</strong></span>`;
  return item.country?`<button class="place-photo" data-discovery-country="${esc(item.country)}">${body}</button>`:`<a class="place-photo discovery-list" href="${esc(item.href)}">${body}</a>`;
 }).join('');track.scrollLeft=0;requestAnimationFrame(update);}
 root.querySelectorAll('[data-order]').forEach(button=>button.addEventListener('click',()=>{root.querySelectorAll('[data-order]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));render(button.dataset.order);}));
 track.addEventListener('click',e=>{const button=e.target.closest('[data-discovery-country]');if(button)document.dispatchEvent(new CustomEvent('discovery-country',{detail:button.dataset.discoveryCountry}));});
 const step=direction=>track.scrollBy({left:direction*(track.firstElementChild.getBoundingClientRect().width+24),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 prev.addEventListener('click',()=>step(-1));next.addEventListener('click',()=>step(1));
 track.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1);}});
 track.addEventListener('scroll',update,{passive:true});new ResizeObserver(update).observe(track);render('mixed');
}
