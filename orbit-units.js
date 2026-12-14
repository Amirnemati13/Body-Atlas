(()=>{
 'use strict';
 const picker=document.querySelector('#orbit-unit-picker');
 const toggle=document.querySelector('#orbit-unit-trigger');
 const current=document.querySelector('#orbit-unit-current');
 const list=document.querySelector('#orbit-unit-list');
 const options=[...list.querySelectorAll('[data-unit]')];
 const valid=new Set(options.map(b=>b.dataset.unit));
 const key='orbit-atlas-unit';
 let unit='mm';
 try{const stored=sessionStorage.getItem(key);if(valid.has(stored))unit=stored}catch{}
 function showSelection(){
  current.textContent=unit;
  options.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.unit===unit)));
 }
 function open(next){
  toggle.setAttribute('aria-expanded',String(next));
  picker.classList.toggle('is-open',next);
  list.inert=!next;
 }
 toggle.addEventListener('click',()=>open(toggle.getAttribute('aria-expanded')!=='true'));
 for(const b of options)b.addEventListener('click',()=>{
  const next=b.dataset.unit;
  if(valid.has(next)&&next!==unit){
   unit=next;showSelection();
   try{sessionStorage.setItem(key,unit)}catch{}
   window.dispatchEvent(new Event('atlas:unit'));
  }
  open(false);toggle.focus({preventScroll:true});
 });
 const isOpen=()=>toggle.getAttribute('aria-expanded')==='true';
 document.addEventListener('pointerdown',e=>{if(isOpen()&&!picker.contains(e.target))open(false)});
 document.addEventListener('focusin',e=>{if(isOpen()&&!picker.contains(e.target))open(false)});
 // Capture Escape before the main Atlas shortcut. Only the open picker receives it.
 document.addEventListener('keydown',e=>{
  if(!isOpen())return;
  if(e.key==='Escape'){e.preventDefault();open(false);toggle.focus({preventScroll:true});return;}
  if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key)||!picker.contains(e.target))return;
  e.preventDefault();
  const at=options.indexOf(document.activeElement);
  const i=e.key==='Home'?0:e.key==='End'?options.length-1:at<0?(e.key==='ArrowDown'?0:options.length-1):(at+(e.key==='ArrowDown'?1:options.length-1))%options.length;
  options[i].focus();
 },true);
 window.orbitUnits={
  format(mm){return (unit==='cm'?(mm/10).toFixed(1):unit==='in'?(mm/25.4).toFixed(2):String(mm))+' '+unit;}
 };
 showSelection();
})();
