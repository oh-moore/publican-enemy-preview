// Shared matching keeps archive links, map links and article anchors in agreement.
const normalize = value => String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'');
const cache = new Map();
export function mentionTarget(doc, pub, post) {
 const evidence=(pub.articleEvidence||[]).filter(e=>e.post===post.id&&e.excerpt).map(e=>e.excerpt);
 const names=[pub.name,pub.authorMapName,...evidence].filter(Boolean).map(normalize).filter(s=>s.length>3);
 const blocks=[...doc.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,figcaption')];
 // Prefer a section heading over incidental prose or a table of contents link.
 return blocks.filter(el=>/^H/.test(el.tagName)).find(el=>names.some(n=>normalize(el.textContent).includes(n)))
  || blocks.find(el=>names.some(n=>normalize(el.textContent).includes(n)));
}
export function mentions(post,pubs,context='') {
 const key=post.id+':'+pubs.filter(p=>p.posts.includes(post.id)).map(p=>p.id).join(',');
 if(!cache.has(key)) {
  const doc=new DOMParser().parseFromString(post.content.rendered,'text/html');
  cache.set(key,pubs.filter(p=>p.posts.includes(post.id)&&mentionTarget(doc,p,post)));
 }
 const q=normalize(context);
 return q?cache.get(key).filter(p=>[p.name,p.city,p.country,p.region].some(v=>normalize(v||'').includes(q))):[];
}
export function contextualUrl(post,mode,pubs,context='') {
 const pub=mentions(post,pubs,context)[0];
 if(pub)return articleUrl(post,mode,pub);
 const q=normalize(context);
 if(q.length<3)return articleUrl(post,mode);
 const doc=new DOMParser().parseFromString(post.content.rendered,'text/html');
 return articleUrl(post,mode)+(placeTarget(doc,context)?'#place-'+encodeURIComponent(context):'');
}
function placeTarget(doc,name) {
 const q=normalize(name);
 return [...doc.querySelectorAll('h1,h2,h3,h4,p,li')].find(el=>normalize(el.textContent).includes(q));
}
export function articleUrl(post,mode,pub) {
 return `?concept=${mode}&post=${encodeURIComponent(post.slug)}${pub?'#pub-'+encodeURIComponent(pub.id):''}`;
}
export function anchorMentions(doc,post,pubs) {
 for(const pub of pubs.filter(p=>p.posts.includes(post.id))) {
  const target=mentionTarget(doc,pub,post);if(!target)continue;
  const anchor=doc.createElement('span');anchor.id='pub-'+pub.id;anchor.className='article-mention-anchor';
  target.before(anchor);
 }
}
export function scrollToMention() {
 const jump=()=>{
  let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
  let target=document.getElementById(id);
  if(!target&&id.startsWith('place-')){target=placeTarget(document.querySelector('.article-body'),id.slice(6));if(target){target.id=id;target.style.scrollMarginTop='32px';}}
  if(!target)return;
  target.scrollIntoView({block:'start',behavior:'instant'});
 };
 document.fonts.ready.then(()=>requestAnimationFrame(()=>requestAnimationFrame(jump)));
 window.addEventListener('hashchange',jump);
}
