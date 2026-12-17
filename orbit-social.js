(()=>{
'use strict';
const $=s=>document.querySelector(s), S='http://www.w3.org/2000/svg';
const field=$('#social-metric'), panel=$('#orbit-social'), map=$('#social-map-pins');
const plot=$('#social-plot'), chart=$('#social-chart'), tip=$('#social-tip'), date=$('#social-date');
const status=$('#social-status'), result=$('#social-result'), modes=[...panel.querySelectorAll('[data-social-chart]')];
const lockBadge=document.createElement('button');lockBadge.type='button';lockBadge.className='social-country-lock';lockBadge.hidden=true;
$('#social-place').insertAdjacentElement('afterend',lockBadge);
lockBadge.addEventListener('click',()=>{lockedCountry=null;if(active&&data)showCountry();});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&active&&lockedCountry){lockedCountry=null;if(data)showCountry();}});
let data=null,loading=null,active=false,country='IRN',metricId='inflation',chartType='line',previous=null;
let pins=new Map(),epoch=null,geography=null,hover=null,focusIndex=-1,lockedCountry=null;
const lang=()=>window.atlasLanguage.current;
const tr=(fa,en)=>lang()==='fa'?fa:en;
const valueFmt=n=>new Intl.NumberFormat(tr('fa-IR','en'),{maximumFractionDigits:2}).format(n);
const yearFmt=n=>new Intl.NumberFormat(tr('fa-IR','en'),{useGrouping:false}).format(n);
const name=code=>data.countries[code]?.[lang()]||data.countries[code]?.en||code;
const metric=()=>data.metrics.find(m=>m.id===metricId)||data.metrics[0];
const series=(m,code)=>m.series[code]||[];
const last=(m,code)=>series(m,code).at(-1);
const unit=m=>m[lang()==='fa'?'unitFa':'unitEn']||'';
const format=(n,m)=>valueFmt(n)+(unit(m)?' '+unit(m):'');
function mark(tag,attrs,txt){
 const e=document.createElementNS(S,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);
 if(txt!==undefined)e.textContent=txt;chart.append(e);return e;
}
function read(point,m){
 $('#social-value').textContent=point?format(point[1],m):tr('بدون داده','No data');
 date.textContent=point?tr('سال مشاهده: ','Observation year: ')+yearFmt(point[0]):'';
}
function draw(history,m){
 chart.replaceChildren();tip.hidden=true;hover=null;focusIndex=-1;
 plot.hidden=!history.length;
 $('.social-chart-tabs').hidden=!history.length;
 $('#social-no-data')?.remove();
 if(!history.length){
  const el=document.createElement('p');el.id='social-no-data';
  el.textContent=tr('برای این کشور در این شاخص داده‌ای ثبت نشده.','No source observations for this country.');
  plot.after(el);return;
 }
 const context=tr('روند '+m.fa+' در '+name(country),m.en+' over time in '+name(country));
 chart.setAttribute('aria-label',context);
 plot.setAttribute('aria-label',context+tr('؛ از کلیدهای چپ و راست برای مرور سال‌ها استفاده کن.','; use the left and right arrows to explore years.'));
 plot.tabIndex=0;
 mark('title',{},context);
 const minYear=history[0][0],maxYear=history.at(-1)[0], values=history.map(p=>p[1]);
 const low=Math.min(0,...values),high=Math.max(0,...values),span=high-low||1;
 const top=high===low?high+1:high,bottom=low;
 const x0=58,x1=338,y0=26,y1=188;
 const px=y=>minYear===maxYear?(x0+x1)/2:x0+(y-minYear)*(x1-x0)/(maxYear-minYear);
 const py=v=>y1-(v-bottom)*(y1-y0)/(top-bottom);
 for(const v of [...new Set([low,low+span/2,high,...(low<0&&high>0?[0]:[])])].sort((a,b)=>a-b).filter(v=>v<=top)){
  const yp=py(v);
  mark('line',{x1:47,x2:349,y1:yp,y2:yp,class:v===0?'social-zero':'social-gridline'});
  mark('text',{x:42,y:yp+4,'text-anchor':'end'},valueFmt(v));
 }
 const labels=minYear===maxYear?[minYear]:[minYear,...(maxYear-minYear>4?[Math.round((minYear+maxYear)/2)]:[]),maxYear];
 for(const y of labels)mark('text',{x:px(y),y:211,'text-anchor':'middle'},yearFmt(y));
 if(chartType==='line'){
  for(let i=1;i<history.length;i++){
   const a=history[i-1],b=history[i];
   mark('line',{x1:px(a[0]),y1:py(a[1]),x2:px(b[0]),y2:py(b[1]),class:b[0]-a[0]>1?'social-trace social-gap':'social-trace'});
  }
 }
 const bars=Math.max(3,Math.min(17,((x1-x0)/Math.max(1,maxYear-minYear))*.64));
 const points=history.map(([y,v],i)=>{
  const x=px(y),z=py(v),latest=i===history.length-1;
  if(chartType==='bar')mark('rect',{x:x-bars/2,y:Math.min(z,py(0)),width:bars,height:Math.max(1,Math.abs(z-py(0))),rx:1.6,class:latest?'social-column social-latest':'social-column'});
  else mark('circle',{cx:x,cy:z,r:latest?3.4:2.4,class:latest?'social-dot social-latest':'social-dot'});
  return {x,z,y,v};
 });
 const guide=mark('line',{class:'social-guide',y1:y0,y2:y1,visibility:'hidden'});
 const dot=mark('circle',{class:'social-hover-dot',r:4,visibility:'hidden'});
 hover={points,guide,dot,m,x0:47,x1:350,y0:12,y1:214};
}
function showPoint(i){
 if(!hover)return;
 const {points,guide,dot,m}=hover,p=points[i];
 if(!p)return;
 focusIndex=i;
 guide.setAttribute('x1',p.x);guide.setAttribute('x2',p.x);guide.setAttribute('visibility','visible');
 dot.setAttribute('cx',p.x);dot.setAttribute('cy',p.z);dot.setAttribute('visibility','visible');
 tip.textContent=yearFmt(p.y)+' · '+format(p.v,m);tip.hidden=false;
 const r=chart.getBoundingClientRect();
 tip.style.left=Math.max(tip.offsetWidth/2,Math.min(r.width-tip.offsetWidth/2,r.width*p.x/360))+'px';
 tip.style.top=Math.max(4,r.height*p.z/228-tip.offsetHeight-11)+'px';
 read([p.y,p.v],m);
}
function clearPoint(){
 if(hover){
  hover.guide.setAttribute('visibility','hidden');hover.dot.setAttribute('visibility','hidden');
  read(last(hover.m,country),hover.m);
 }
 tip.hidden=true;focusIndex=-1;
}
plot.addEventListener('pointermove',e=>{
 if(!hover)return;
 const r=chart.getBoundingClientRect(),x=(e.clientX-r.left)*360/r.width,y=(e.clientY-r.top)*228/r.height;
 if(x<hover.x0||x>hover.x1||y<hover.y0||y>hover.y1){clearPoint();return}
 let nearest=0;
 for(let i=1;i<hover.points.length;i++)if(Math.abs(x-hover.points[i].x)<Math.abs(x-hover.points[nearest].x))nearest=i;
 showPoint(nearest);
});
plot.addEventListener('pointerleave',clearPoint);
plot.addEventListener('blur',clearPoint);
plot.addEventListener('keydown',e=>{
 if(!hover)return;
 const n=hover.points.length;
 if(e.key==='Escape'){clearPoint();return}
 if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
 e.preventDefault();
 showPoint(e.key==='Home'?0:e.key==='End'?n-1:Math.max(0,Math.min(n-1,(focusIndex<0?n-1:focusIndex)+(e.key==='ArrowLeft'?-1:1))));
});
function buttonFor(code){
 const b=document.createElement('button');b.type='button';b.className='social-pin';b.dataset.iso3=code;
 const t=document.createElement('span');t.setAttribute('aria-hidden','true');b.append(t);b.hidden=true;
 b.setAttribute('aria-pressed','false');
 for(const event of ['pointerenter','focus'])b.addEventListener(event,()=>{if(active&&lockedCountry===null&&country!==code){country=code;showCountry()}});
 b.addEventListener('click',e=>{if(!active)return;e.stopPropagation();
  if(lockedCountry===code){lockedCountry=null;}else{lockedCountry=code;country=code;}
  showCountry();
 });
 map.append(b);pins.set(code,{b,t,p:data.countries[code]});
}
function position(){
 if(!active||!data||!geography)return;
 const {longitude,tilt}=geography,ct=Math.cos(tilt),st=Math.sin(tilt),rad=Math.PI/180;
 for(const {b,p} of pins.values()){
  if(p.lat==null||p.lon==null){b.hidden=true;continue;}
  const a=p.lat*rad,d=p.lon*rad-longitude;
  const east=Math.cos(a)*Math.sin(d),north=Math.sin(a),depth=Math.cos(a)*Math.cos(d);
  b.hidden=depth<.05;
  if(!b.hidden){
   b.style.left=(50+50*(east*ct+north*st)).toFixed(3)+'%';
   b.style.top=(50+50*(east*st-north*ct)).toFixed(3)+'%';
  }
 }
}
function showCountry(){
 const m=metric();
 for(const [code,{b}] of pins){
  const pinned=code===lockedCountry;
  b.classList.toggle('is-previewed',code===country);
  b.classList.toggle('is-locked',pinned);
  b.setAttribute('aria-pressed',String(pinned));
 }
 lockBadge.hidden=lockedCountry===null;
 lockBadge.textContent=tr('سنجاق شد ×','Pinned ×');
 lockBadge.setAttribute('aria-label',tr('برداشتن سنجاق کشور','Unpin country'));
 result.hidden=false;
 $('#social-place').textContent=name(country);
 read(last(m,country),m);
 draw(series(m,country),m);
}
function redraw(){
 if(!data||!active)return;
 const m=metric();
 const vals=Object.values(m.series).map(rows=>rows.at(-1)?.[1]).filter(Number.isFinite).sort((a,b)=>a-b);
 const q=p=>vals[Math.round((vals.length-1)*p)]??0;
 const lo=q(.05),hi=q(.95);
 for(const [code,{b,t}] of pins){
  const row=last(m,code),portion=row?Math.max(0,Math.min(1,(row[1]-lo)/(hi-lo||1))):0;
  b.classList.toggle('is-missing',!row);
  b.style.setProperty('--pin',row?'hsl('+Math.round(193-30*portion)+' '+(32+38*portion)+'% '+(45+25*portion)+'%)':'#66757b');
  const label=name(code)+' · '+(row?format(row[1],m)+' · '+yearFmt(row[0]):tr('بدون داده','No data'));
  b.setAttribute('aria-label',label);t.textContent=label;t.dir=tr('rtl','ltr');
 }
 $('#social-scale-low').textContent=vals.length?valueFmt(lo):'—';
 $('#social-scale-high').textContent=vals.length?valueFmt(hi):'—';
 $('.social-legend').title=tr('رنگ نسبی، بین صدک ۵ و ۹۵ مقادیر روی نقشه','Relative map color, clipped at the 5th and 95th percentiles');
 const extra=m[lang()==='fa'?'noteFa':'noteEn'];
 $('#social-note').textContent=tr('نقشه آخرین دادهٔ موجود هر کشور را نشان می‌دهد.','Map colors show each country’s latest observation.')+(extra?' '+extra:'');
 showCountry();position();
}
function sync(){
 panel.dir=tr('rtl','ltr');
 if(!data){status.textContent=tr('در حال دریافت داده‌ها…','Loading data…');return}
 status.textContent='';
 field.replaceChildren(...data.metrics.map(m=>new Option(m[lang()],m.id)));
 field.value=metricId;
 redraw();
}
function centerCountry(){
 const p=data.countries[country];
 if(p&&Number.isFinite(+p.lon)&&p.lon!==null)window.aimAtlasGlobe(+p.lon*Math.PI/180);
}
async function load(){
 if(!loading)loading=fetch('./orbit-social-data.json?v=12').then(r=>{if(!r.ok)throw Error('dataset');return r.json()}).then(d=>{
  if(!d.metrics?.length||!d.countries)throw Error('schema');
  data=d;metricId=metric().id;
  if(!data.countries[country])country=Object.keys(data.countries)[0];
  for(const code of Object.keys(data.countries))buttonFor(code);
 }).catch(e=>{loading=null;throw e});
 const request=epoch;
 try{await loading;if(active&&request===epoch){sync();centerCountry()}}
 catch{if(active&&request===epoch)status.textContent=tr('داده‌ها باز نشدند. شیت ۱۰ را ببند و دوباره باز کن.','Data did not load. Close and reopen sheet 10 to retry.');}
}
field.addEventListener('change',()=>{metricId=field.value;redraw()});
for(const b of modes)b.addEventListener('click',()=>{
 chartType=b.dataset.socialChart;
 for(const tab of modes)tab.setAttribute('aria-pressed',String(tab===b));
 if(data&&active)showCountry();
});
window.addEventListener('atlas:language',()=>{if(active)sync()});
window.addEventListener('atlas:globe-view',e=>{geography=e.detail;position()});
window.addEventListener('atlas:social',e=>{
 active=!!e.detail;
 if(active){
  epoch=Symbol();geography=window.readAtlasGlobeView();previous=geography.longitude;
  if(data){sync();centerCountry()}else{sync();load()}
 }else if(previous!==null){window.aimAtlasGlobe(previous);previous=null;}
});
window.addEventListener('DOMContentLoaded',()=>{
 if(new URL(location.href).searchParams.get('view')==='10')$('#orbit-social-toggle').click()
});
})();
