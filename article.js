import {anchorMentions,scrollToMention} from './article-links.js';
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export async function mountArticle({app,posts,media,places,nav,footer,book,cta,mode,slug}){
 const post=posts.find(p=>p.slug===slug);
 const home=`?concept=${mode}`;
 const url=p=>`${home}&post=${encodeURIComponent(p.slug)}`;
 if(!post){app.innerHTML=`${nav()}<main id="main" class="article-missing"><h1>Story not found.</h1><a href="${home}">Back to Publican Enemy</a></main>${footer}`;return;}
 document.title=`${post.displayTitle} — Publican Enemy`;
 const locations=places.places.filter(p=>p.posts.includes(post.id));
 const label=[...new Set(locations.map(p=>p.country))].join(' / ')||'From the journal';
 const doc=new DOMParser().parseFromString(post.content.rendered,'text/html');
 doc.querySelectorAll('script,style,iframe,object,embed,form,input,button,link,meta').forEach(el=>el.remove());
 const byLink=new Map(posts.map(p=>[new URL(p.link).pathname.replace(/\/$/,''),p]));
 doc.querySelectorAll('*').forEach(el=>{
  for(const a of [...el.attributes])if(a.name.startsWith('on')||a.name==='style'||a.name==='srcdoc')el.removeAttribute(a.name);
  for(const key of ['href','src'])if(/^\s*(javascript|data|vbscript):/i.test(el.getAttribute(key)||''))el.removeAttribute(key);
 });
 doc.querySelectorAll('h1').forEach(el=>{const h=doc.createElement('h2');h.innerHTML=el.innerHTML;el.replaceWith(h);});
 doc.querySelectorAll('img').forEach(img=>{
  const id=img.getAttribute('data-attachment-id')||img.className.match(/wp-image-(\d+)/)?.[1];
  if(media[id]?.local){img.src=media[id].local;img.removeAttribute('srcset');}
  img.removeAttribute('sizes');img.loading='lazy';img.decoding='async';
 });
 doc.querySelectorAll('a[href]').forEach(a=>{
  try{const dest=new URL(a.getAttribute('href'),post.link);const local=dest.hostname==='publicanenemy.com'&&byLink.get(dest.pathname.replace(/\/$/,''));
   if(local){a.href=url(local)+dest.hash;a.removeAttribute('target');}else {a.href=dest.href;a.target='_blank';a.rel='noopener';}
  }catch{a.removeAttribute('href');}
 });
 const {pubs}=await fetch('map/pubs.json').then(r=>r.json());
 anchorMentions(doc,post,pubs);
 // The featured photograph is already presented in the article header.
 const first=doc.querySelector('figure');
 if(first?.querySelector(`.wp-image-${post.featured_media}`))first.remove();
 const related=posts.filter(p=>p.id!==post.id&&locations.some(l=>l.posts.includes(p.id))).slice(0,3);
 const picks=related.length?related:posts.filter(p=>p.id!==post.id).slice(0,3);
 const photo=media[post.featured_media]?.local;
 const date=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric'}).format(new Date(post.date));
 const editorialTitles={
  'publican-enemy-in-japan-best-irish-pubs-in-osaka-osak-it-to-me':{title:'‘Osak’ It to Me!',deck:'The best Irish pubs in Osaka',series:'Publican Enemy in Japan'},
  'publican-enemy-in-japan-part-i-much-edo-about-nothing-the-best-irish-pubs-tokyo':{title:'Much Edo About Nothing',deck:'The best Irish pubs in Tokyo',series:'Publican Enemy in Japan · Part I'}
 };
 const editorial=editorialTitles[post.slug];
 app.innerHTML=`${nav()}<main id="main" class="article-page"><article><div class="article-opening ${photo?'':'without-photo'}"><header class="article-heading"><a class="article-back" href="${home}">← Publican Enemy</a><h1>${escape(editorial?.title||post.displayTitle)}</h1>${editorial?`<p class="article-deck">${escape(editorial.deck)}</p>`:''}<p class="article-meta">Colm Dalton <span>·</span> <time datetime="${escape(post.date)}">${date}</time></p></header>${photo?`<figure class="article-cover"><img src="${escape(photo)}" alt="" fetchpriority="high"></figure>`:''}</div><div class="article-body">${doc.body.innerHTML}</div></article><section class="article-book" id="book"><div>${book()}</div><div><h2>Stout of this World</h2><p>Coming March 2027.</p>${cta()}</div></section><aside class="pub-quote" data-colm-quote aria-label="From Colm’s stories"></aside><section class="article-related"><h2>Keep exploring.</h2><div>${picks.map(p=>`<a href="${url(p)}">${media[p.featured_media]?.local?`<img src="${escape(media[p.featured_media].local)}" alt="" loading="lazy">`:''}<h3>${escape(p.displayTitle)}</h3><span>Read story →</span></a>`).join('')}</div></section></main>${footer}`;
 scrollToMention();

}
