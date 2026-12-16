(()=>{
 'use strict';
 const $=select=>document.querySelector(select);
 const scene=$('.scene'), curve=$('.construction .spiral'), runner=$('#idle-runner');
 const telemetry=$('#idle-telemetry'), lines=$('#idle-distance-lines');
 const pins=['female','male'].map(sample=>({
  button:$('#orbit-samples [data-sample="'+sample+'"]'),
  line:$('.idle-distance-'+sample), value:$('#idle-length-'+sample), x:0,y:0
 }));
 pins.push({button:$('#atlas-vit-pose'),line:$('.idle-distance-pose'),value:$('#idle-length-pose'),x:0,y:0});
 const total=curve.getTotalLength();
 // The first arcs are the sides of the 21-, 13-, and 8-unit squares.
 const thirdStart=(21+13)*Math.PI/2, thirdEnd=(21+13+8)*Math.PI/2;
 const approach=5000, scan=4600, exit=2500, hold=850, lap=approach+scan+exit+hold;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let active=document.body.classList.contains('orbit-idle'), frame=0;
 let time=0,last=null,globeLag=0,lastNumbers=-1e6;
 const format=new Intl.NumberFormat('en',{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:false});
 function registerPins(){
  const bounds=scene.getBoundingClientRect();
  if(!bounds.width||!bounds.height)return;
  for(const p of pins){
   const b=p.button.getBoundingClientRect();
   const ct=matchMedia('(max-width:720px)').matches&&curve.getScreenCTM()?.inverse();
   const pt=ct?new DOMPoint(b.x+b.width/2,b.y+b.height/2).matrixTransform(ct):null;
   p.x=pt?.x??(b.x+b.width/2-bounds.x)*34/bounds.width;
   p.y=pt?.y??(b.y+b.height/2-bounds.y)*21/bounds.height;
   p.line.setAttribute('x2',p.x.toFixed(3));p.line.setAttribute('y2',p.y.toFixed(3));
  }
 }
 function display(t, staticFrame=false){
  let len, measuring=false, opacity=1;
  if(staticFrame){len=thirdStart+.48*(thirdEnd-thirdStart);measuring=true;}
  else if(t<approach){len=thirdStart*t/approach;}
  else if(t<approach+scan){len=thirdStart+(thirdEnd-thirdStart)*(t-approach)/scan;measuring=true;}
  else if(t<approach+scan+exit){len=thirdEnd+(total-thirdEnd)*(t-approach-scan)/exit;}
  else{len=total;opacity=Math.max(0,1-(t-approach-scan-exit)/hold);}
  const p=curve.getPointAtLength(len);
  runner.setAttribute('transform','translate('+p.x.toFixed(4)+' '+p.y.toFixed(4)+')');
  runner.setAttribute('opacity',opacity.toFixed(3));
  const wasHidden=telemetry.hidden;
  if(measuring===wasHidden){telemetry.hidden=!measuring;lines.classList.toggle('is-measuring',measuring);}
  if(!measuring)return;
  const update=staticFrame||wasHidden||t<lastNumbers||t-lastNumbers>=85;
  for(const pin of pins){
   pin.line.setAttribute('x1',p.x.toFixed(3));pin.line.setAttribute('y1',p.y.toFixed(3));
   if(update)pin.value.textContent=format.format(Math.hypot(p.x-pin.x,p.y-pin.y));
  }
  if(update)lastNumbers=t;
 }
 function tick(ts){
  frame=0;if(!active||document.hidden||reduced.matches){last=null;return}
  const delta=last===null?0:Math.min(100,Math.max(0,ts-last));last=ts;
  time=(time+delta)%lap;
  display(time);globeLag+=delta;
  if(globeLag>=1000/25){window.stepAtlasIdleGlobe(globeLag*.000145);globeLag=0;}
  frame=requestAnimationFrame(tick);
 }
 function resume(){
  if(frame)cancelAnimationFrame(frame);frame=0;last=null;globeLag=0;
  if(!active||document.hidden)return;
  registerPins();display(time,reduced.matches);
  if(!reduced.matches)frame=requestAnimationFrame(tick);
 }
 window.addEventListener('atlas:idle',e=>{
  active=e.detail;time=0;lastNumbers=-1e6;
  telemetry.hidden=true;lines.classList.remove('is-measuring');
  resume();
 });
 window.addEventListener('atlas:vit-heart-position',()=>{
  registerPins();if(active&&reduced.matches)display(time,true);
 });
 document.addEventListener('visibilitychange',resume);
 reduced.addEventListener('change',resume);
 new ResizeObserver(()=>{registerPins();if(active&&reduced.matches)display(time,true);}).observe(scene);
 resume();
})();
