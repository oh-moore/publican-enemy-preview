const quotes=[
 {text:'It’s not just a good pint. Its molecular structure is superior to all others.',slug:'irish-pub-of-the-week-no609-the-floirin-holloway',label:'The Floirín, Holloway'},
 {text:'Krakow is a wonderful city of history, art, science, learning and 3 Irish pubs, so it should do nicely to get those numbers up.',slug:'king-krak-irish-pub-no-56-58-krakow-polska',label:'King Krak · Kraków'},
 {text:'Much as King Midas turned everything he touched to gold, Publican Enemy turns shite pints into actual ok ones!',slug:'cyprus-chill-50th-irish-pub-spectacular',label:'Cyprus Chill'},
 {text:'It would be akin to trying to describe the face of God to a greyhound.',slug:'its-the-2023-p-e-e-y-p-as-the-publican-enemy-end-of-year-pub-awards-category-2-best-pub-snack',label:'On explaining zapiekanka · Best Pub Snack'},
 {"text": "A culture of respect and dignity of zen-like restraint alongside all-you-can-drink, 9% whiskey highball nights.", "slug": "publican-enemy-in-japan-part-i-much-edo-about-nothing-the-best-irish-pubs-tokyo", "label": "Much Edo About Nothing · Tokyo"},
 {"text": "The Marquis is a hectagon of pub beauty, never seen a pub in such a shape, but by god it works.", "slug": "london-irish-the-pubs-of-the-summer-2025-part-ii", "label": "The Marquis · Pubs of the Summer"},
 {"text": "Or the god awful tuk-tuks and little comedy clown cars that cost you both 20€ a go and a significant chunk of your dignity.", "slug": "irish-pubs-80-84-lisbon-portugal-fado-fado-in-lisbon-or-portuguese-man-o-woah", "label": "On sightseeing · Lisbon"},
 {"text": "This venture would appear to be the most successful Father-Son Collab since Christianity’s Jesus H Christ and his Dad.", "slug": "irish-pub-of-the-week-777-return-of-the-mac", "label": "Return of the Mac"},
 {"text": "I know people are quite invested in Pint-chat, and I don’t really know the science of it all to be fair.", "slug": "irish-pub-of-the-week-no609-the-floirin-holloway", "label": "The Floirín, Holloway"},
 {"text": "For someone only a generation off from those who gleefully received oranges for Christmas, it’s a novelty to see them in all their exoticism.", "slug": "granada-dry-age-of-empires", "label": "On Granada’s orange trees · Dry Age of Empires"},
 {"text": "Finally, shout out to Papa Dalton, who taught me to talk shite", "slug": "2018-a-very-good-year", "label": "2018 · A Very Good Year"},
 {"text": "A Lord of the Rings pub makes total sense, cleverly blending one of the most successful film franchises of all time with the world’s most favorite brand of hostelry.", "slug": "70-greatest-irish-pubs-in-the-world", "label": "70 greatest Irish pubs"},
 {"text": "Rhodes town was initially built in 407 BC by the legendary Hippodamus, disappointingly not a hippo that could tell the future, but a noted architect of the time.", "slug": "country-rhodes", "label": "Country Rhodes"},
 {"text": "I don’t know a lot about Tesla, apparently he worked with AC/DC on their early albums or something, and he also claimed to have invented a death ray to stop all wars, so nice one.", "slug": "publican-enemy-2-part-special-millennial-balkans-serbs-up-everybody-herz", "label": "Millennial Balkans"},
 {"text": "There are gift shops and cafes, the only thing sadly lacking is they don’t have delicious cheesy corn snacks called “Titos”, a tragically overlooked marketing opportunity.", "slug": "publican-enemy-2-part-special-millennial-balkans-serbs-up-everybody-herz", "label": "On visiting Tito’s museum · Millennial Balkans"},
 {"text": "Let it not be said that Irish pubs are an irrelevance in the face of global democracy, cross-cultural cooperation and general brotherhood of man.", "slug": "bestirishpubestonia", "label": "The Tallinn-ted Mr Publicanenemy"},
 {"text": "But spare a thought for my favourite lesser-known emblem- the Disappointing Stone!", "slug": "publican-enemy-in-japan-best-irish-pubs-in-osaka-osak-it-to-me", "label": "On Osaka’s landmarks · ‘Osak’ It to Me!"},
 {"text": "It is, primarily a cocktail bar, (i’d recommed The Wogan) but just for the craic they’ve decided to add a Guinness tap and serve up one of the best pints your likely to get.", "slug": "irish-pub-bar-of-the-week-no-893-homeboy", "label": "Homeboy · Pub of the Week"},
 {"text": "A ridiculous sausage dog trots across the barroom floor his nails clacking as he proceeds to behind the bar.", "slug": "irish-pubs-of-autumn-winter-25", "label": "Irish pubs of Autumn/Winter ’25"},
 {"text": "It grew wealthy, and what do you do when you’re that wealthy but build a massive vanity project, in this case a statue in honor of the Sun God Helios, for the craic.", "slug": "country-rhodes", "label": "On the Colossus · Country Rhodes"}
];
export function setupQuotes({posts,media,mode}){
 const current=new URLSearchParams(location.search).get('post');
 let seen=[];try{seen=JSON.parse(sessionStorage.getItem('pe-seen-quotes')||'[]');}catch{}
 const available=quotes.filter(q=>q.slug!==current&&posts.some(p=>p.slug===q.slug));
 for(let i=available.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[available[i],available[j]]=[available[j],available[i]];}
 document.querySelectorAll('[data-colm-quote]').forEach((block,i)=>{
  let q=available.find(q=>!seen.includes(q.text));
  if(!q){seen=[];q=available[0];}if(!q)return;
  seen.push(q.text);try{sessionStorage.setItem('pe-seen-quotes',JSON.stringify(seen));}catch{}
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
