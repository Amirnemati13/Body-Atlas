(()=>{
 'use strict';
 const $=s=>document.querySelector(s), svg='http://www.w3.org/2000/svg';
 const ticks=$('#orbit-measure-ticks'), overlay=$('#orbit-measure-active'), stars=$('#orbit-measure-stars');
 const focus=$('#orbit-measure-focus'), focusName=focus.querySelector('span'), focusValue=focus.querySelector('strong');
 const rulerX=21,rulerY=21;
 function line(parent,kind,x1,y1,x2,y2){
  const e=document.createElementNS(svg,'line');
  for(const [k,v] of Object.entries({class:kind,x1,y1,x2,y2}))e.setAttribute(k,typeof v==='number'?v.toFixed(3):v);
  parent.append(e);
 }
 line(ticks,'measure-rail',0,rulerY,rulerX,rulerY);
 line(ticks,'measure-rail',rulerX,0,rulerX,rulerY);
 for(let i=1;i<84;i++){
  const q=i/4,length=i%4===0?.25:i%2===0?.17:.09;
  line(ticks,'measure-tick',q,rulerY,q,rulerY-length);
  line(ticks,'measure-tick',rulerX,q,rulerX-length,q);
 }
 // Schematic landmark pairs in the ink bounds of each existing illustration.
 // These guides locate a measurement; values are always from the selected dataset.
 const V=(x,a,b,shift=.10)=>['v',x,a,x,b,shift];
 const H=(a,b,y,shift=.10)=>['h',a,y,b,y,shift];
 const hipV=V(.52,.48,.997,.19), shoulderV=V(.53,.172,.997,.31), standElbow=V(.22,.393,.997,.25);
 const sitThigh=V(.77,.555,.656,.18);
 const anchors={
  1:{
   'Standing Stature':V(.51,.005,.995,-.16),'Standing Eye Height':V(.52,.068,.995,.28),
   'Shoulder Height':shoulderV,'Standing Shoulder Height':shoulderV,'Axilla Height':V(.82,.258,.995,.19),
   'Standing Elbow Height':standElbow,'Neck Height':V(.51,.14,.995,.33),'Waist Height':V(.53,.365,.995,-.26),
   'Standing Hip Height':hipV,'Suprasternale Height From Floor':V(.52,.154,.995,-.22),
   'Standing Hip Breadth':H(.18,.82,.465,.08),'Biacromial Breadth':H(.16,.84,.166,-.08)
  },
  2:{'Chest Depth':H(.18,.72,.275,-.10),'Thorax Depth':H(.18,.72,.275,-.10)},
  4:{
   'Sitting Height':V(.64,.008,.656,-.09),'Erect Sitting Height':V(.64,.008,.656,-.09),
   'Seated Elbow Height':V(.64,.485,.656,.09),'Seated Hip Breadth':H(.03,.294,.581,.09),
   'Thigh Clearance Above Seat':sitThigh,'Thigh Height Above Seat':sitThigh,'Seated Thigh Thickness':sitThigh,
   'Buttock–Popliteal Length':H(.604,.892,.652,.085),'Popliteal Height':V(.892,.668,.991,.11)
  },
  5:{
   'Knee Height':V(.48,.563,.99,.11),'Seated Knee Height':V(.48,.563,.99,.11),'Popliteal Height':V(.428,.652,.99,.12),
   'Buttock–Knee Length':H(.07,.512,.596,.10),'Foot Length':H(.414,.636,.985,.05),
   'Thigh Clearance Above Seat':V(.32,.521,.651,.15),'Thigh Height Above Seat':V(.32,.521,.651,.15),'Seated Thigh Thickness':V(.32,.521,.651,.15)
  },
  10:{'Foot Length':H(.54,.945,.86,.09),'Hand Breadth':H(.168,.302,.722,.13)},
  12:{'Head Breadth':H(.16,.402,.245,-.08),'Bizygomatic Breadth':H(.196,.383,.439,.07),
   'Total Head Height':V(.293,.006,.575,-.14),'Head Length':H(.695,.963,.263,-.10),
   'Interpupillary Distance':H(.231,.342,.344,-.075),'Ear Length':V(.846,.326,.498,.074),
   'Head Circumference':['loop',.178,.284,.399,.284,0]},
  13:{'Hand Breadth':H(.125,.52,.544,.075),'Hand Length':V(.309,.008,.839,-.13),
   'Hand Length From Wrist Crease':V(.309,.008,.823,-.13),'Palm Length':V(.309,.416,.823,.18),
   'Foot Breadth':H(.683,.951,.306,.045),'Horizontal Foot Breadth':H(.683,.951,.306,.045),
   'Heel Breadth':H(.736,.895,.882,.07),'Foot Length':V(.822,.008,.993,.21)},
  14:{'Standing Stature':V(.085,.007,.994,-.15),'Shoulder Height':V(.062,.207,.994,-.16),
   'Standing Shoulder Height':V(.062,.207,.994,-.16),'Standing Elbow Height':V(.061,.425,.994,-.13),
   'Standing Fingertip Height':V(.600,.623,.994,.12),'Standing Wrist Height':V(.593,.565,.994,.12),
   'Standing Knuckle Height':V(.593,.586,.994,.12),'Standing Fist Height':V(.593,.589,.994,.12),
   'Upper Arm Length':V(.632,.234,.436,-.08),'Forward Grip Reach':H(.618,.936,.414,-.10),'Thumb-Tip Reach':H(.618,.936,.414,-.10)
  },
  15:{'Erect Sitting Height':V(.092,.015,.678,-.10),'Sitting Height':V(.092,.015,.678,-.10),'Seated Elbow Height':V(.125,.467,.678,.12),
   'Seated Eye Height':V(.134,.137,.678,-.16),'Seated Shoulder Height':V(.089,.266,.678,-.13),
   'Buttock–Knee Length':H(.083,.392,.641,.10),'Seated Thigh Thickness':V(.259,.571,.671,.16),
   'Thigh Clearance Above Seat':V(.259,.571,.671,.16),'Thigh Height Above Seat':V(.259,.571,.671,.16)
  },
  16:{'Outer Shoulder Breadth':V(.56,.258,.719,.09),'Bideltoid Breadth':V(.56,.258,.719,.09)},
  18:{'Standing Stature':V(.229,.076,.993,-.07),'Standing Hip Height':V(.229,.537,.993,.14),
   'Bideltoid Breadth':H(.15,.315,.259,-.06),'Outer Shoulder Breadth':H(.15,.315,.259,-.06)},
  20:{'Arm Span':H(.012,.988,.225,-.075)},
  21:{'Seated Overhead Reach':V(.28,.004,.69,-.105)},
  22:{'Thumb-Tip Reach':H(.245,.99,.266,-.07)},
  23:{'Forward Grip Reach':H(.228,.975,.278,-.10)},
  24:{'Forearm-to-Grip Length':H(.21,.923,.700,.09)},
  25:{'Elbow-to-Fingertip Length':H(.19,.985,.701,.09)},
  26:{'Shoulder-to-Elbow Length':V(.300,.399,.744,-.125),'Upper Arm Length':V(.300,.399,.744,-.125)},
  27:{'Upper Arm Length':V(.40,.223,.452,-.09)}
 };
 let sheet=null,pose=null,basePose=null,buttons=new Map(),keySig='',hover=null,pinned=null;
 let preview=0,activeGraphic='',previousSheet='';
 const values=$('#orbit-values');
 const bridge={
  '01A':{'Arm Span':20},
  '05A':{'Thumb-Tip Reach':22,'Forearm-to-Grip Length':24,'Shoulder-to-Elbow Length':26,'Horizontal Foot Breadth':13,'Elbow-to-Fingertip Length':25},
  '05B':{'Seated Eye Height':15,'Sitting Height':15,'Interpupillary Distance':12,'Suprasternale Height':1},
  '07B':{'Seated Overhead Reach':21},
  '08A':{'Standing Hip Breadth':1,'Chest Depth':2,'Thorax Depth':2,'Arm Span':20,'Seated Hip Breadth':4,'Standing Stature':1,'Upper Arm Length':26},
  '09A':{'Chest Depth':2,'Thorax Depth':2,'Seated Knee Height':5}
 };
 // The height of the suprasternal notch is measured from the floor.
 anchors[1]['Suprasternale Height']=anchors[1]['Suprasternale Height From Floor'];
 function specs(m,location=pose,allowPreview=true){
  if(!location||!sheet||location.code!==sheet.code)return;
  for(const a of location.placement){
   let rule=anchors[a.id]?.[m.key];
   if(a.id===3&&m.key.startsWith('Growth P')){
    const i=Math.max(0,Math.min(4,sheet.ageIndex??2));
    const x=[.09,.266,.436,.633,.822][i],top=[.566,.435,.336,.257,.18][i];
    rule=V(x,top,.991,.065);
   }
   if(rule){
    const [axis,x1,y1,x2,y2,offset]=rule;
    return {axis:axis==='loop'?'h':axis,loop:axis==='loop'?a.h*.078:0,x1:a.x+a.w*x1,y1:a.y+a.h*y1,x2:a.x+a.w*x2,y2:a.y+a.h*y2,offset};
   }
  }
  if(!allowPreview)return;
  // Use the same source art and percentile; only preview another illustration
  // when the current image does not show the two landmarks.
  const alt=bridge[sheet.code]?.[m.key]??fallback[sheet.code]?.[m.key];
  if(alt){
   const a=location.placement[0], axis=anchors[alt]?.[m.key]?.[0];
   if(!a||!axis)return;
   return {axis:axis==='loop'?'h':axis,x1:a.x+a.w*.6,y1:a.y+a.h*.40,via:alt};
  }
 }
 const fallback={
  '01A':Object.fromEntries(Object.entries(anchors[1]).map(([k])=>[k,1])),
  '07B':Object.fromEntries(Object.entries(anchors[15]).map(([k])=>[k,15]))
 };
 function setPreview(id){
  if(preview===id)return;
  preview=id;window.dispatchEvent(new CustomEvent('atlas:measure-pose',{detail:id}));
 }
 function fragment(kind,attrs,parent=overlay){
  const e=document.createElementNS(svg,kind);
  for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);
  parent.append(e);return e;
 }
 function targetStar(x,y,sx,sy,index){
  const tx=sx-x,ty=sy-y,dist=Math.hypot(tx,ty)||1;
  const group=fragment('g',{class:'measure-meteor',transform:'translate('+x+' '+y+')'});
  group.style.setProperty('--flight-x',tx+'px');group.style.setProperty('--flight-y',ty+'px');
  group.style.setProperty('--flight-delay',index*45+'ms');
  const flying=fragment('g',{class:'measure-meteor-flight'},group);
  const tail=fragment('line',{class:'measure-meteor-tail',x1:0,y1:0,x2:tx/dist*1.7,y2:ty/dist*1.7},flying);
  tail.style.setProperty('--flight-delay',index*45+'ms');
  fragment('path',{class:'measure-target-star',d:'M0 -.135 .035 -.035 .135 0 .035 .035 0 .135 -.035 .035 -.135 0 -.035 -.035Z'},flying);
 }
 function drawGuide(g,chosen){
  const {x1,y1,x2,y2,axis,loop}=g;
  const mx=(x1+x2)/2,my=(y1+y2)/2,vert=axis==='v';
  const x=vert?Math.max(.6,Math.min(20.4,mx+g.offset*5.5)):mx;
  const y=vert?my:Math.max(.6,Math.min(20.4,my+g.offset*5.5));
  // A quiet CAD crosshair stays aligned to the active dimension.
  line(overlay,'measure-cad-lock',0,y,21,y);
  line(overlay,'measure-cad-lock',x,0,x,21);
  const sx=chosen.g.axis==='v'?rulerX-.11:chosen.coord;
  const sy=chosen.g.axis==='v'?chosen.coord:rulerY-.11;
  if(loop){
   fragment('ellipse',{class:'measure-dim measure-circumference',cx:mx,cy:my,rx:Math.abs(x2-x1)/2,ry:loop});
  }else if(vert){
   line(overlay,'measure-extension',x1,y1,x,y1);line(overlay,'measure-extension',x2,y2,x,y2);
   line(overlay,'measure-dim',x,y1,x,y2);
   for(const end of [y1,y2])line(overlay,'measure-dim',x-.13,end,x+.13,end);
  }else{
   line(overlay,'measure-extension',x1,y1,x1,y);line(overlay,'measure-extension',x2,y2,x2,y);
   line(overlay,'measure-dim',x1,y,x2,y);
   for(const end of [x1,x2])line(overlay,'measure-dim',end,y-.13,end,y+.13);
  }
  // The two copies originate at this very ruler star and retain its silhouette.
  targetStar(x1,y1,sx,sy,0);targetStar(x2,y2,sx,sy,1);
 }
 function roundNodes(list,axis){
  const lo=1.12,hi=axis==='v'?18.64:19.27, gap=.72;
  list.sort((a,b)=>a.target-b.target);
  for(let i=0;i<list.length;i++)list[i].coord=Math.max(lo+i*gap,Math.min(hi-(list.length-1-i)*gap,list[i].target));
  for(let i=1;i<list.length;i++)list[i].coord=Math.max(list[i].coord,list[i-1].coord+gap);
 }
 function tidy(){
  overlay.replaceChildren();activeGraphic='';focus.hidden=true;hover=null;pinned=null;
  document.body.classList.remove('orbit-dimension-lock');
  for(const row of values.querySelectorAll('[data-measure-active]'))row.removeAttribute('data-measure-active');
 }
 function pick(){
  const key=hover??pinned,chosen=buttons.get(key);
  for(const [k,{b}] of buttons){
   b.setAttribute('aria-pressed',String(k===pinned));
   b.toggleAttribute('data-in-flight',k===key&&!!chosen);
  }
  for(const row of values.querySelectorAll('li')){
   const active=!!chosen&&row.dataset.measureKey===key;
   row.toggleAttribute('data-measure-active',active);
   row.querySelector('button')?.setAttribute('aria-pressed',String(row.dataset.measureKey===pinned));
  }
  if(!chosen){
   if(activeGraphic)overlay.replaceChildren();
   activeGraphic='';focus.hidden=true;document.body.classList.remove('orbit-dimension-lock');
   setPreview(0);return;
  }
  focus.hidden=false;focusName.textContent=chosen.m.name;focusValue.textContent=chosen.m.value;
  document.body.classList.add('orbit-dimension-lock');
  setPreview(chosen.g.via??0);
  const g=specs(chosen.m,pose,false);
  if(!g||!!pose?.preview!==!!chosen.g.via|| (chosen.g.via&&pose.preview!==chosen.g.via)){
   if(activeGraphic)overlay.replaceChildren();
   activeGraphic='';return;
  }
  const graphic=JSON.stringify([key,g,chosen.coord]);
  if(graphic!==activeGraphic){
   overlay.replaceChildren();drawGuide(g,chosen);activeGraphic=graphic;
  }
 }
 function bindRows(){
  for(const row of values.querySelectorAll('li')){
   const k=row.dataset.measureKey,label=row.firstElementChild;
   if(!buttons.has(k)||label?.tagName==='BUTTON')continue;
   const control=document.createElement('button');
   control.type='button';control.className='orbit-measure-row';
   control.append(...label.childNodes);label.replaceWith(control);
   row.addEventListener('pointerenter',()=>{hover=k;pick();});
   row.addEventListener('pointerleave',()=>{if(hover===k&&!(control===document.activeElement&&control.matches(':focus-visible')))hover=null;pick();});
   control.addEventListener('focus',()=>{hover=k;pick();});
   control.addEventListener('blur',()=>{if(hover===k&&!row.matches(':hover'))hover=null;pick();});
   control.addEventListener('click',()=>{pinned=pinned===k?null:k;pick();});
  }
 }
 function show(){
  if(!sheet||!basePose||sheet.code!==basePose.code){
   keySig='';stars.replaceChildren();buttons.clear();tidy();return;
  }
  const list=sheet.measurements.map(m=>({m,g:specs(m,basePose)})).filter(x=>x.g);
  for(const x of list)x.target=x.g.axis==='v'?Math.min(x.g.y1,x.g.y2??x.g.y1):Math.max(x.g.x1,x.g.x2??x.g.x1);
  const sig=sheet.code+'|'+basePose.placement.map(x=>x.id)+'|'+sheet.ageIndex+'|'+list.map(x=>x.m.key+':'+x.g.axis);
  if(sig!==keySig){
   keySig=sig;const priorPinned=pinned;tidy();stars.replaceChildren();buttons.clear();
   const vert=list.filter(x=>x.g.axis==='v'),horiz=list.filter(x=>x.g.axis==='h');
   roundNodes(vert,'v');roundNodes(horiz,'h');
   for(const {m,g,coord} of [...vert,...horiz]){
    const b=document.createElement('button');b.type='button';b.className='orbit-measure-star';
    b.dataset.axis=g.axis;b.style.left=((g.axis==='v'?rulerX:coord)*100/21)+'%';b.style.top=((g.axis==='v'?coord:rulerY)*100/21)+'%';
    b.addEventListener('pointerenter',()=>{hover=m.key;pick();});
    b.addEventListener('pointerleave',()=>{if(hover===m.key&&document.activeElement!==b)hover=null;pick();});
    b.addEventListener('focus',()=>{hover=m.key;pick();});
    b.addEventListener('blur',()=>{if(hover===m.key)hover=null;pick();});
    b.addEventListener('click',()=>{
     pinned=pinned===m.key?null:m.key;pick();
    });
    stars.append(b);buttons.set(m.key,{b,m,g,coord});
   }
   if(buttons.has(priorPinned))pinned=priorPinned;
  }
  for(const obj of list){
   const item=buttons.get(obj.m.key);if(!item)continue;
   item.m=obj.m;item.g=obj.g;
   item.b.setAttribute('aria-label',obj.m.name+' · '+obj.m.value);
  }
  bindRows();
  const underPointer=values.querySelector('li:hover');
  if(underPointer&&buttons.has(underPointer.dataset.measureKey))hover=underPointer.dataset.measureKey;
  pick();
 }
 window.addEventListener('atlas:sheet',e=>{
  if(previousSheet!==e.detail.code){previousSheet=e.detail.code;preview=0;basePose=null;pose=null;}
  sheet=e.detail;show();
 });
 window.addEventListener('atlas:pose-placement',e=>{
  pose=e.detail;
  if(pose&&!pose.preview){basePose=pose;show();}else pick();
 });
 window.addEventListener('atlas:idle',e=>{
  if(!e.detail)return;sheet=null;pose=null;basePose=null;preview=0;previousSheet='';show();
 });
 window.addEventListener('blur',()=>{hover=null;pick()});
})();
