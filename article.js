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
 // Retain recognised video content before removing arbitrary embed markup.
 const videos=[];
 doc.querySelectorAll('iframe[src]').forEach(frame=>{
  try{const source=new URL(frame.getAttribute('src'));const match=source.pathname.match(/^\/embed\/([A-Za-z0-9_-]{11})$/);
   if(['www.youtube.com','youtube.com','www.youtube-nocookie.com'].includes(source.hostname)&&match){
    const slot=doc.createElement('div');slot.className='article-video';frame.replaceWith(slot);videos.push({slot,id:match[1]});
   }
  }catch{}
 });
 doc.querySelectorAll('script,style,iframe,object,embed,form,input,button,link,meta').forEach(el=>el.remove());
 const byLink=new Map(posts.map(p=>[new URL(p.link).pathname.replace(/\/$/,''),p]));
 doc.querySelectorAll('*').forEach(el=>{
  for(const a of [...el.attributes])if(a.name.startsWith('on')||a.name==='style'||a.name==='srcdoc')el.removeAttribute(a.name);
  for(const key of ['href','src'])if(/^\s*(javascript|data|vbscript):/i.test(el.getAttribute(key)||''))el.removeAttribute(key);
 });
 videos.forEach(({slot,id})=>{
  const frame=doc.createElement('iframe');frame.src=`https://www.youtube-nocookie.com/embed/${id}`;frame.title='Publican Enemy video';frame.loading='lazy';frame.allow='fullscreen; picture-in-picture';frame.setAttribute('allowfullscreen','');slot.append(frame);
  const link=doc.createElement('a');link.href=`https://www.youtube.com/watch?v=${id}`;link.textContent='Watch on YouTube ↗';slot.append(link);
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
 // WordPress can give a cropped featured image a different attachment ID.
 // Match the underlying upload filename as well as the attachment ID.
 const imageKey=value=>{
  if(!value)return '';
  try{return decodeURIComponent(new URL(value,'https://publicanenemy.com').pathname.split('/').pop()).replace(/^cropped-/,'').replace(/-(?:\d+x\d+|scaled|rotated)(?=\.[^.]+$)/g,'').toLowerCase();}catch{return '';}
 };
 const featured=media[post.featured_media];
 const featuredKeys=new Set([featured?.source,featured?.original,featured?.local].map(imageKey).filter(Boolean));
 const opening=doc.body.firstElementChild;
 const openingImage=opening?.matches('figure,p')&&opening.querySelectorAll('img').length===1?opening.querySelector('img'):null;
 if(featured?.local&&openingImage){
  const id=openingImage.getAttribute('data-attachment-id')||openingImage.className.match(/wp-image-(\d+)/)?.[1];
  const variants=[openingImage.getAttribute('src'),openingImage.getAttribute('data-orig-file'),media[id]?.source,media[id]?.original];
  if(String(id)===String(post.featured_media)||variants.some(value=>featuredKeys.has(imageKey(value)))){
   if(opening.matches('p')){const link=openingImage.closest('a');if(link&&link.textContent.trim()==='')link.remove();else openingImage.remove();}
   else {
   const caption=opening.querySelector('figcaption');
   if(caption?.textContent.trim()){const p=doc.createElement('p');p.className='article-photo-credit';p.append(...caption.childNodes);opening.replaceWith(p);}else opening.remove();
   }
  }
 }
 // Flatten legacy WordPress gallery wrappers while retaining photo order and captions.
 doc.querySelectorAll('.wp-block-jetpack-tiled-gallery,.wp-block-gallery').forEach(gallery=>{
  const tiles=[...gallery.querySelectorAll('img')].map(img=>{
   const figure=doc.createElement('figure');
   const original=img.closest('figure');
   const caption=original?.querySelector('figcaption');
   const link=img.closest('a');figure.append(link&&gallery.contains(link)?link:img);
   if(caption)figure.append(caption);
   return figure;
  });
  if(tiles.length){gallery.replaceChildren(...tiles);gallery.className='article-photo-grid';}
 });
 // Only group adjacent images, never move images across a paragraph or pub anchor.
 const isPhoto=el=>el?.matches('figure.wp-block-image')&&el.querySelectorAll('img').length===1;
 for(const node of [...doc.body.children]){
  if(!isPhoto(node)||node.parentElement!==doc.body)continue;
  const group=[node];let next=node.nextElementSibling;
  while(isPhoto(next)){group.push(next);next=next.nextElementSibling;}
  if(group.length>1){const grid=doc.createElement('div');grid.className='article-photo-grid';node.before(grid);group.forEach(figure=>grid.append(figure));}
 }
 const {pubs}=await fetch('map/pubs.json').then(r=>r.json());
 anchorMentions(doc,post,pubs);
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
