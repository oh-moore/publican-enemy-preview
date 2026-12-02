const choices=[['signwriter','01 Signwriter'],['rebel','02 Rebel'],['local','03 Local'],['heritage','04 Original, bolder'],['open','05 Original, open']];
export function setupLogoPicker(){
 const anchor=document.querySelector('.wordmark');
 if(!anchor)return;
 let selected='signwriter';try{selected=localStorage.getItem('pe-logo')||selected;}catch{}
 if(!choices.some(([id])=>id===selected))selected='signwriter';
 const container=document.createElement('div');container.className='brand-review';anchor.before(container);container.append(anchor);
 const label=document.createElement('label');label.className='logo-choice';label.innerHTML=`<span>Try a logo</span><select aria-label="Preview logo design">${choices.map(([id,name])=>`<option value="${id}">${name}</option>`).join('')}</select>`;container.append(label);
 const select=label.querySelector('select');
 function render(value){anchor.dataset.logo=value;anchor.setAttribute('aria-label','Publican Enemy home');anchor.innerHTML=['heritage','open'].includes(value)?`<img src="brand/logo-${value}.svg" alt="Publican Enemy" width="960" height="370">`:'<span class="logo-art" aria-hidden="true"><img src="brand/logo-concepts.png" alt=""></span>';select.value=value;}
 render(selected);
 select.addEventListener('change',()=>{render(select.value);try{localStorage.setItem('pe-logo',select.value);}catch{}});
}
