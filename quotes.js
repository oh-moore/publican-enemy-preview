const quotes=[
 {text:'It’s not just a good pint. Its molecular structure is superior to all others.',slug:'irish-pub-of-the-week-no609-the-floirin-holloway',label:'The Floirín, Holloway'},
 {text:'Krakow is a wonderful city of history, art, science, learning and 3 Irish pubs, so it should do nicely to get those numbers up.',slug:'king-krak-irish-pub-no-56-58-krakow-polska',label:'King Krak · Kraków'},
 {text:'Much as King Midas turned everything he touched to gold, Publican Enemy turns shite pints into actual ok ones!',slug:'cyprus-chill-50th-irish-pub-spectacular',label:'Cyprus Chill'},
 {text:'It would be akin to trying to describe the face of God to a greyhound.',slug:'its-the-2023-p-e-e-y-p-as-the-publican-enemy-end-of-year-pub-awards-category-2-best-pub-snack',label:'On explaining zapiekanka · Best Pub Snack'}
];
export function setupQuotes({posts,media,mode}){
 const current=new URLSearchParams(location.search).get('post');
 const available=quotes.filter(q=>q.slug!==current&&posts.some(p=>p.slug===q.slug));
 for(let i=available.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[available[i],available[j]]=[available[j],available[i]];}
 document.querySelectorAll('[data-colm-quote]').forEach((block,i)=>{
  const q=available[i%available.length];if(!q)return;
  const post=posts.find(p=>p.slug===q.slug);
  const href=`?concept=${mode}&post=${encodeURIComponent(q.slug)}`;
  const image=media[post.featured_media]?.local;
  block.replaceChildren();
  if(image){const link=document.createElement('a');link.className='quote-photo';link.href=href;link.setAttribute('aria-label',q.label);const img=document.createElement('img');img.src=image;img.alt='';img.loading='lazy';link.append(img);block.append(link);}
  const copy=document.createElement('div');copy.className='quote-copy';
  const quote=document.createElement('blockquote'),p=document.createElement('p');p.textContent=`“${q.text}”`;quote.append(p);
  const source=document.createElement('a');source.href=href;source.textContent=q.label+' ↗';copy.append(quote,source);block.append(copy);
 });
}
