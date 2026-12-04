import {logoVariants} from './brand/logo-variants.js?v=2';
export function setupLogoPicker(){
 const anchor=document.querySelector('.wordmark');
 if(!anchor)return;
 const container=document.createElement('div');container.className='brand-review';anchor.before(container);container.append(anchor);
 const established=document.createElement('span');established.className='brand-established';established.textContent='EST. 2017';container.append(established);
 function alignEstablished(){
  const svg=anchor.querySelector('svg'),lettering=anchor.querySelector('path');if(!lettering)return;
  svg.style.transform='';
  const inset=lettering.getBoundingClientRect().left-anchor.getBoundingClientRect().left;
  svg.style.transform=`translateX(${-inset}px)`;
  established.style.paddingLeft='0';
 }
 new ResizeObserver(alignEstablished).observe(anchor);
 function render(value){anchor.dataset.logo=value;anchor.setAttribute('aria-label','Publican Enemy home');anchor.innerHTML=logoVariants[value];anchor.querySelector('svg').setAttribute('aria-hidden','true');alignEstablished();}
 render('freehouse');
}
