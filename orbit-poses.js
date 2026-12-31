(()=>{
 'use strict';
 const asset=window.ORBIT_POSE_ASSETS;
 const get=id=>document.getElementById(id), frame=get('orbit-poses'), art=get('orbit-pose-art');
 const tools=get('orbit-pose-tools'), alt=get('orbit-pose-alt');
 const ns='http://www.w3.org/2000/svg', phi=(1+Math.sqrt(5))/2;
 const side=21, goldSpan=side*(2-2/phi), pairGap=side*(1/phi-.5);
 // Orthographic adult views use an illustrated head height and ground contact,
 // not the PNG frame or furniture as the size reference. Coordinates are
 // source-image pixels; these are layout anchors, not biometric readings.
 const adultHead=2.15, adultFloor=17.55;
 const adult={
  // id: [crown-to-chin length, floor] from the visible full-body figure.
  1:[60,457],2:[61,459],
  4:[51,317],5:[52,329],
  6:[53,328],7:[44,282],8:[31,244],
  14:[41,317],15:[48,313],18:[45,341],19:[53,374],
  20:[56,410],21:[58,448],22:[66,431],23:[67,432],27:[59,454]
 };
 function fitAdult(id){
  const [, , ,l,t,r,b]=asset[id];
  const ref=adult[id];if(!ref)return;
  const [head,floor]=ref;
  // Respect the gold frame for unusually wide boards with props or inset views,
  // and keep the whole figure (including overhead reach) inside the square.
  const scale=Math.min(adultHead/head,goldSpan/(r-l),(adultFloor-1.27)/Math.max(1,floor-t),(19.18-adultFloor)/Math.max(1,b-floor));
  return {scale,w:(r-l)*scale,top:adultFloor-(floor-t)*scale};
 }

 const base={
  '01A':[1,2],'01B':[3],'02A':[4],'02B':[5],'03A':[6],'03B':[7],
  '04A':[8],'04B':[9],'05A':[10],'05B':[11],'06A':[12],'06B':[13],
  '07A':[14],'07B':[15],'08A':[16],'08B':[17],'09A':[18],'09B':[19]
 };
 for(const [code,p] of Object.entries(window.PANERO_SHEETS||{}))base[code]=[p.poses[0]]; const extras={'01A':[2,20,27],'07B':[21,22,23,24,25,26]};
 const descriptions={
  2:['ایستاده، نمای پهلو','Standing side view'],
  20:['گسترهٔ دو دست','Arm span'],21:['دسترسی بالای سر','Overhead reach'],22:['دسترسی نوک شست','Thumb-tip reach'],
  23:['دسترسی گرفتن','Grip reach'],24:['ساعد تا مرکز گرفتن','Forearm to grip'],25:['آرنج تا نوک انگشت','Elbow to fingertip'],
  26:['شانه تا آرنج','Shoulder to elbow'],27:['اندام فوقانی','Upper limb'],
  28:['خطر تماس با سطح داغ','Heat hazard'],29:['خطر برق','Electrical hazard']
 };
 let sheet=null,detail=0,preview=0,displayKey='',toolbarKey='',stamp=0;
 const path=id=>'./'+asset[id][0];
 const isEn=()=>window.atlasLanguage.current==='en';
 const label=id=>descriptions[id]?.[isEn()?1:0]??(isEn()?'Main view':'نمای اصلی');
 const srcs=()=>{
  if(window.PANERO_SHEETS?.[sheet.code]){const p=window.PANERO_SHEETS[sheet.code].poses;return [p[Math.min(sheet.guide??0,p.length-1)]]}; if(preview)return [preview];
  if(detail)return [detail];
  if(sheet.code==='04B'&&sheet.guide===1)return [28];
  if(sheet.code==='04B'&&sheet.guide===2)return [29];
  return base[sheet.code];
 };
 function image(id,x,y,scale){
  const [,w,h,l,t]=asset[id],im=document.createElementNS(ns,'image');
  for(const [key,value] of Object.entries({href:path(id),x:(x-l*scale).toFixed(5),y:(y-t*scale).toFixed(5),width:(w*scale).toFixed(5),height:(h*scale).toFixed(5),'data-pose':id}))im.setAttribute(key,value);
  return im;
 }
 function draw(ids){
  const group=document.createElementNS(ns,'g');group.setAttribute('class','orbit-pose-enter');
  const placement=[];
  const place=(id,x,y,scale)=>{const [,,,l,t,r,b]=asset[id];placement.push({id,x,y,w:(r-l)*scale,h:(b-t)*scale});group.append(image(id,x,y,scale));};
  const centerY=extras[sheet.code]?side*.48:side*.5;
  if(ids.length===2){
   const cells=ids.map(id=>({id,...fitAdult(id)}));
   let x=(side-cells.reduce((sum,o)=>sum+o.w,0)-pairGap)/2;
   for(const o of cells){place(o.id,x,o.top,o.scale);x+=o.w+pairGap;}
  }else{
   const id=ids[0],calibrated=fitAdult(id);
   if(calibrated){
    const {w,top,scale}=calibrated;
    place(id,(side-w)/2,top,scale);
   }else{
    const [,,,l,t,r,b]=asset[id],w=r-l,h=b-t,scale=goldSpan/Math.max(w,h);
    place(id,(side-w*scale)/2,centerY-h*scale/2,scale);
   }
  }
  art.replaceChildren(group);
  window.dispatchEvent(new CustomEvent('atlas:pose-placement',{detail:{code:sheet.code,placement,preview}}));
 }
 function activeDraw(){
  if(!sheet||!base[sheet.code])return;
  const ids=srcs(),key=sheet.code+':'+ids.join(',')+':'+!!preview+':'+(window.PANERO_SHEETS?.[sheet.code]?.mode==='layout'?sheet.guide:'');
  const name=descriptions[ids[0]]?label(ids[0]):sheet.name;
  alt.textContent=(isEn()?'Illustration: ':'تصویر: ')+name+(ids.length===2?(isEn()?' (front and side)':' (روبه‌رو و نیم‌رخ)'):'');
  if(key===displayKey)return;
  displayKey=key;
  const request=++stamp;
  art.replaceChildren();
  window.dispatchEvent(new CustomEvent('atlas:pose-placement',{detail:null}));
  frame.hidden=false;
  // Start 3D immediately while the existing artwork/measurement templates are resolving.
  window.dispatchEvent(new CustomEvent('atlas:pose-selection',{detail:{code:sheet.code,ids,preview}}));
  Promise.all(ids.map(id=>{
   const preload=new Image();preload.src=path(id);return preload.decode();
  })).then(()=>{if(stamp===request)draw(ids);}).catch(()=>{
   if(stamp===request)alt.textContent=isEn()?'Illustration could not load.':'تصویر بارگیری نشد.';
  });
 }
 function toolbar(){
  const views=extras[sheet.code]??[],key=sheet.code+':'+isEn();
  tools.hidden=!views.length;
  if(key!==toolbarKey){
   toolbarKey=key;tools.replaceChildren();
   if(views.length)for(const id of [0,...views]){
    const b=document.createElement('button');b.type='button';b.className='atlas-star-control atlas-detail-star';b.setAttribute('aria-label',label(id));b.dataset.poseOption=id;const dot=document.createElement('span');dot.className='atlas-star-glyph';dot.setAttribute('aria-hidden','true');b.append(dot);
    b.addEventListener('click',()=>{if(detail===id&&!preview)return;preview=0;detail=id;toolbar();activeDraw();});
    tools.append(b);
   }
  }
  for(const b of tools.children)b.setAttribute('aria-pressed',String(Number(b.dataset.poseOption)===detail));
 }
 window.addEventListener('atlas:sheet',e=>{
  if(e.detail.code==='09B'){++stamp;displayKey='';sheet=null;detail=0;preview=0;tools.hidden=true;art.replaceChildren();frame.hidden=false;window.dispatchEvent(new CustomEvent('atlas:pose-placement',{detail:null}));return;}
  if(sheet?.code!==e.detail.code){detail=0;preview=0;}
  sheet=e.detail;toolbar();activeDraw();
 });
 window.addEventListener('atlas:measure-pose',e=>{
  if(!sheet||preview===e.detail|| (e.detail&&!asset[e.detail]))return;
  preview=e.detail;activeDraw();
 });
 window.addEventListener('atlas:idle',e=>{
  if(!e.detail)return;
  ++stamp;displayKey='';sheet=null;detail=0;preview=0;
  frame.hidden=true;art.replaceChildren();
 });
})();
