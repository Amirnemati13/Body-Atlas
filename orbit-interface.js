(()=>{
'use strict';
const atlas=window.ORBIT_ATLAS_DATA;
if(!atlas || atlas.cards.length!==9)return;
const isEn=()=>window.atlasLanguage.current==='en';
const tr=(fa,en)=>isEn()?en:fa;
const translated=text=>isEn()?(window.ATLAS_EN[text]??text):text;
const get=id=>document.getElementById(id), menu=get('atlas-menu'), pane=get('orbit-readout');
const ring=get('orbit-dial'), hit=get('dial-capture'), dialNotches=get('dial-notches'), mark=get('dial-marker');
const samples=[...get('orbit-samples').querySelectorAll('button')], age=get('orbit-dutch-age');
let sample='female';
const key=get('dial-pin'), countryKey=get('orbit-country-key'), countryList=get('orbit-country-list');
const stop=get('orbit-stop'), vals=get('orbit-values'), guide=get('orbit-guide');
const leavesHost=get('orbit-leaves'), caption=get('orbit-caption');
const fa=new Intl.NumberFormat('fa-IR',{maximumFractionDigits:1});
const en=new Intl.NumberFormat('en',{maximumFractionDigits:1,useGrouping:false});
let idle=true,social=false,n=0, ab=0, src='ansur', idx=2, drag=null, displayedCode=null;
const leaf=()=>atlas.cards[n].leaves[ab];
const data=()=>leaf().sources?.[src];
const isIran=k=>k==='iran'||k==='iran2015';
let iranPreference='iran', irAnchor=null, irLeave=0;
const stops=()=>leaf().kind==='quant'?data().p:leaf().kind==='age'?leaf().ages:(leaf().code==='09B'?[1,2,3]:leaf().guides.map((_,i)=>i+1));
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
function safeText(target,t){target.textContent=t}
function xy(r,a){return [120+Math.sin(a)*r,120-Math.cos(a)*r]}
function stroke(r1,r2,a){const p=xy(r1,a),q=xy(r2,a);return 'M'+p.map(x=>x.toFixed(3)).join(' ')+'L'+q.map(x=>x.toFixed(3)).join(' ')}
const sweep=1.5*Math.PI, startAngle=-sweep/2, finishAngle=sweep/2;
const stopAngle=(i,k)=>k<=1?0:startAngle+i*sweep/(k-1);
const stepSize=k=>sweep/Math.max(1,k-1);
function arc(r,a,b){
 const point=t=>xy(r,t).map(x=>x.toFixed(3)).join(' ');
 return 'M'+point(a)+' A'+r+' '+r+' 0 '+(b-a>Math.PI?1:0)+' 1 '+point(b);
}
const fullCircle=r=>arc(r,0,Math.PI)+arc(r,Math.PI,2*Math.PI);
hit.setAttribute('d',fullCircle(116));
get('dial-ticks').setAttribute('d',Array.from({length:180},(_,i)=>stroke(i%5===0?110.8:114.7,117.9,i*2*Math.PI/180)).join(' '));
get('dial-quarter').setAttribute('d',fullCircle(120));
function buttons(){
 atlas.cards.forEach((c,i)=>{
  const li=document.createElement('div'), b=document.createElement('button'), reveal=document.createElement('span'), name=document.createElement('span');
  li.className='menu-entry';b.className='menu-slot';b.type='button';b.style.setProperty('--tone',c.color);
  b.textContent=String(i+1).padStart(2,'0');b.setAttribute('aria-label',(i+1)+' · '+c.name);b.setAttribute('aria-pressed',String(!idle&&i===n));b.setAttribute('aria-controls','orbit-readout');
  reveal.className='menu-reveal';reveal.setAttribute('aria-hidden','true');safeText(name,c.name);reveal.append(name);
  b.addEventListener('click',()=>{if(!social&&!idle&&n===i){setAtlasIdle(true);return}
   setSocial(false);n=i;ab=0;setAtlasIdle(false);configure();});
  li.append(reveal,b);menu.append(li);
 });
}
function setAtlasIdle(next){
 if(idle===next)return;
 idle=next;
 document.body.classList.toggle("orbit-idle",next);
 pane.hidden=next;countryKey.hidden=next||social;
 ring.setAttribute('aria-hidden',String(next));
 ring.tabIndex=next?-1:0;
 if(next)closeIrSources();
 if(next)menu.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));
 window.dispatchEvent(new CustomEvent('atlas:idle',{detail:next}));
}
const socialToggle=get('orbit-social-toggle'), socialPane=get('orbit-social'), socialPins=get('social-map-pins');
function setSocial(next){
 if(next===social)return;
 social=next;
 if(next){closeIrSources();setAtlasIdle(false);}
 document.body.classList.toggle('orbit-social-mode',next);
 socialPane.hidden=!next;socialPins.hidden=!next;
 pane.hidden=next||idle;pane.inert=next;countryKey.hidden=next||idle;
 ring.setAttribute('aria-hidden',String(next||idle));ring.tabIndex=next||idle?-1:0;
 socialToggle.setAttribute('aria-pressed',String(next));
 if(next)menu.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));
 window.dispatchEvent(new CustomEvent('atlas:social',{detail:next}));
}
socialToggle.addEventListener('click',()=>{
 if(social){setSocial(false);setAtlasIdle(true);}
 else setSocial(true);
});
get('orbit-reset').addEventListener('click',()=>{
 setSocial(false);
 if(idle)window.dispatchEvent(new CustomEvent('atlas:idle',{detail:true}));
 else setAtlasIdle(true);
});
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.key!=='Escape'||idle)return;
 if(irAnchor){e.preventDefault();closeIrSources(true);return;}
 const selected=social?socialToggle:menu.querySelector('[aria-pressed=true]');
 setSocial(false);setAtlasIdle(true);selected?.focus({preventScroll:true});
});
function translateView(){
 pane.dir=tr('rtl','ltr');
 get('status').dir=pane.dir;
 if(get('status').dataset.mapError)safeText(get('status'),tr('نقشهٔ زمین بارگیری نشد.','The Earth map could not load.'));
 for(const [i,li] of [...menu.children].entries()){
  const name=translated(atlas.cards[i].name);
  li.querySelector('.menu-reveal span').textContent=name;
  li.querySelector('button').setAttribute('aria-label',(i+1)+' · '+name);
 }
 if(!social)configure(true);
}
window.addEventListener('atlas:language',translateView);
function configure(keep=false){
 if(leaf().kind==='quant'&&!leaf().sources[src])src=isIran(src)?(leaf().sources[iranPreference]?iranPreference:leaf().sources.iran?'iran':leaf().sources.iran2015?'iran2015':'ansur'):'ansur';
 if(displayedCode!==leaf().code){pane.scrollTop=0;displayedCode=leaf().code;}
 pane.style.setProperty('--reading-tone',atlas.cards[n].color);
 safeText(get('orbit-title'),translated(leaf().name));
 [...menu.querySelectorAll('button')].forEach((b,i)=>b.setAttribute('aria-pressed',String(!idle&&i===n)));
 leavesHost.replaceChildren();
 atlas.cards[n].leaves.forEach((l,i)=>{
  const b=document.createElement('button');b.type='button';b.textContent=translated(l.name);b.setAttribute('aria-pressed',String(i===ab));
  b.onclick=()=>{if(ab!==i){ab=i;configure();leavesHost.children[i].focus()}};leavesHost.append(b);
 });
 const kind=leaf().kind;
 get('orbit-controls').hidden=kind!=='quant'||src!=='dined';
 refreshSamples();
 refreshCountries();
 closeIrSources();
 const k=stops().length;
 if(!keep)idx=kind==='guide'?0:kind==='age'?Math.floor(k/2):Math.max(0,stops().indexOf(50));
 else idx=Math.min(idx,k-1);
 dialNotches.setAttribute('d',Array.from({length:k},(_,i)=>stroke(102.8,120,stopAngle(i,k))).join(' '));
 render(true);
}
function refreshSamples(){
 const kind=leaf().kind;
 for(const button of samples){
  const female=button.dataset.sample==='female';
  const label=kind==='age'?(female?tr('دختر','Girl'):tr('پسر','Boy')):(female?tr('زن','Women'):tr('مرد','Men'));
  button.dataset.label=label;
  button.setAttribute('aria-label',kind==='age'?(female?tr('نمونهٔ دختران','Girls’ sample'):tr('نمونهٔ پسران','Boys’ sample')):(female?tr('نمونهٔ زنان','Women’s sample'):tr('نمونهٔ مردان','Men’s sample')));
  button.disabled=kind==='guide';
  button.setAttribute('aria-pressed',String(kind!=='guide'&&button.dataset.sample===sample));
 }
}
function addMetric(name,v,metricKey){
 const li=document.createElement('li'), a=document.createElement('span'), b=document.createElement('strong');
 a.textContent=name;b.textContent=v==null?'—':window.orbitUnits.format(v);li.dataset.measureKey=metricKey;li.append(a,b);vals.append(li);return {key:metricKey,name,value:b.textContent};
}
window.addEventListener('atlas:unit',()=>render());
function render(full=false){
 const l=leaf(), s=stops(), k=s.length; const label=l.code==='09B'?[tr('نور روز','Daylight'),tr('LED گرم','Warm LED'),tr('LED خنثی','Neutral LED')][idx]:l.kind==='quant'?tr('صدک P','Percentile P')+s[idx]:l.kind==='age'?tr('سن '+fa.format(s[idx])+' سال','Age '+s[idx]+' years'):translated(l.guides[idx][0]);
 ring.setAttribute('aria-valuemax',String(k));ring.setAttribute('aria-valuenow',String(idx+1));ring.setAttribute('aria-valuetext',label);
 paintPin(stopAngle(idx,k),l.kind==='quant'?'P'+s[idx]:l.kind==='age'?s[idx]+'Y':String(idx+1).padStart(2,'0'));
 stop.replaceChildren();const b=document.createElement('bdi');b.textContent=l.kind==='quant'?'P'+s[idx]:l.kind==='age'?en.format(s[idx])+' Y':String(idx+1).padStart(2,'0');stop.append(b,document.createTextNode(l.kind==='quant'?tr(' · صدک',' · Percentile'):l.kind==='age'?tr(' · سن',' · Age'):tr(' · راهنمای کیفی',' · Qualitative guide')));
 const measurements=[];
 vals.replaceChildren();guide.replaceChildren();guide.hidden=l.kind!=='guide';vals.hidden=l.kind==='guide';
 if(l.kind==='quant'){
  const d=data(), rows=(src==='dined'?(d.ageValues?.[age.value]??d.values):d.values)[sample];
  d.metrics.forEach((m,i)=>measurements.push(addMetric(translated(m),rows[i][idx],window.ATLAS_EN[m]??m)));
  safeText(caption,src==='iran2015'?tr('صادقی و همکاران (۲۰۱۵)، جدول ۲. نمونهٔ کارگران: ۳٬۰۰۰ مرد و ۷۲۰ زن. فقط صدک‌های ۵ و ۹۵؛ میانگین، صدک ۵۰ نیست.','Sadeghi et al. (2015), Table 2. Worker sample: 3,000 men and 720 women. P5 and P95 only; the mean is not P50.'):translated(l.note));
 }else if(l.kind==='age'){
  l.percent.forEach((p,j)=>measurements.push(addMetric(tr('قد · P','Stature · P')+p,l.values[sample][idx][j],'Growth P'+p)));
  safeText(caption,translated(l.note));
 }else{
  const [h,body]=l.guides[idx];const a=document.createElement('p'),b=document.createElement('p');
  a.className='orbit-guide-topic';b.className='orbit-guide-text';a.textContent=translated(h);b.textContent=translated(body);guide.append(a,b);
  safeText(caption,tr('این برگ راهنمای کیفی است و صدک عددی ندارد.','This is a qualitative guide; no numeric percentiles apply.'));
 }
 typeWords(full?[get('orbit-title'),...leavesHost.children,stop,l.kind==='guide'?guide:vals,caption]:[stop,l.kind==='guide'?guide:vals]);
 if(!idle&&!social)window.dispatchEvent(new CustomEvent('atlas:sheet',{detail:{code:l.code,kind:l.kind,guide:l.kind==='guide'?idx:null, ageIndex:l.kind==='age'?idx:null,growth:l.kind==='age'?{ages:l.ages,percent:l.percent,stature:l.values[sample],sample}:null,measurements,name:translated(l.name)}}));
}
const typingMotion=matchMedia('(prefers-reduced-motion: reduce)');
function typeWords(elements){
 if(typingMotion.matches)return;
 const words=[];
 for(const el of elements){
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
  while(walker.nextNode())if(walker.currentNode.data.trim())words.push(walker.currentNode);
 }
 const count=words.reduce((n,node)=>n+(node.data.match(/\S+/gu)?.length??0),0);
 const step=Math.min(30,510/Math.max(1,count-1));let i=0;
 for(const node of words){
  const f=document.createDocumentFragment();
  for(const token of node.data.split(/(\s+)/u)){
   if(!token)continue;
   if(!token.trim()){f.append(token);continue;}
   const word=document.createElement('span');word.className='orbit-word';
   word.style.setProperty('--word-delay',(step*i++).toFixed(1)+'ms');
   word.textContent=token;f.append(word);
  }
  node.replaceWith(f);
 }
 const cursor=pane.querySelector('.orbit-cursor');
 cursor.getAnimations().forEach(a=>a.cancel());
 cursor.animate([{opacity:1},{opacity:.15,offset:.65},{opacity:.85}],{duration:Math.min(625,step*count+105),easing:'steps(4,end)'});
}
function set(i){if(idle||social)return;const next=clamp(i,0,stops().length-1);if(idx!==next){idx=next;render()}}
window.addEventListener('atlas:light-select',e=>{if(leaf().code==='09B'&&Number.isInteger(e.detail))set(e.detail)});
function angle(e){
 const b=ring.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;
 if(Math.hypot(x,y)<b.width*.15)return null;
 return Math.atan2(x,-y);
}
function snapToAngle(a){
 const k=stops().length;
 if(a!==null)set(k===1?0:Math.round((clamp(a,startAngle,finishAngle)-startAngle)/stepSize(k)));
}
function begin(e){
 if(idle||social||drag||e.button!==0||!e.isPrimary||leaf().code==='09B')return;
 const a=angle(e);
 if(a===null)return;
 e.preventDefault();e.stopPropagation();
 const fromRing=e.target===hit;
 drag={id:e.pointerId,last:a,knob:fromRing?clamp(a,startAngle,finishAngle):stopAngle(idx,stops().length)};
 ring.setPointerCapture(e.pointerId);ring.focus({preventScroll:true});ring.classList.add('dragging');
 if(fromRing)snapToAngle(drag.knob);
}
ring.addEventListener('click',e=>{
 if(idle||social||leaf().code!=='09B'||e.button!==0)return;
 if(!(hit===e.target||hit.contains(e.target)||key===e.target||key.contains(e.target)))return;
 const a=angle(e);if(a===null)return;
 e.preventDefault();e.stopPropagation();ring.focus({preventScroll:true});snapToAngle(a);
});
hit.addEventListener('pointerdown',begin);
key.addEventListener('pointerdown',begin);
ring.addEventListener('pointermove',e=>{
 if(drag?.id!==e.pointerId)return;
 const a=angle(e);
 if(a===null){drag.last=null;return;}
 if(drag.last===null){drag.last=a;return;}
 const d=Math.atan2(Math.sin(a-drag.last),Math.cos(a-drag.last));
 drag.knob=clamp(drag.knob+d,startAngle,finishAngle);
 drag.last=a;snapToAngle(drag.knob);
});
function end(e){
 if(drag?.id!==e.pointerId)return;
 drag=null;ring.classList.remove('dragging');
}
['pointerup','pointercancel','lostpointercapture'].forEach(x=>ring.addEventListener(x,end));
ring.addEventListener('wheel',e=>{
 if(idle||social||!e.deltaY||leaf().code==='09B')return;
 e.preventDefault();
 const now=performance.now();if(now-(ring.lastStep??-Infinity)<120)return;
 ring.lastStep=now;set(idx+(e.deltaY>0?1:-1));
},{passive:false});
ring.addEventListener('keydown',e=>{
 const delta={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1};
 if(delta[e.key]){e.preventDefault();set(idx+delta[e.key]);}
 else if(['Home','End'].includes(e.key)){e.preventDefault();set(e.key==='Home'?0:stops().length-1);}
});
const dialGrip=get('dial-grip'),dialValue=get('dial-pin-value');
let paintedAngle=0,dialScale=1;
function placePin(){
 const a=paintedAngle, degrees=a*180/Math.PI, [x,y]=xy(120+16*dialScale,a);
 key.setAttribute('transform',`translate(${x} ${y}) rotate(${degrees+180})`);
 dialGrip.setAttribute('transform',`scale(${dialScale})`);
 dialValue.setAttribute('transform',`rotate(${-degrees-180} 0 3)`);
}
new ResizeObserver(()=>{
 const w=ring.getBoundingClientRect().width;
 if(w>0){dialScale=240/w*(w<168?.91:1.0);placePin();}
}).observe(ring);
function paintPin(a,label){
 paintedAngle=a;
 mark.setAttribute('d',stroke(102,118,a));
 dialValue.textContent=label;placePin();
}
const countries=[
 {code:'US',data:'ansur',name:'آمریکا',en:'United States',lat:39,lon:-98},
 {code:'NL',data:'dined',name:'هلند',en:'Netherlands',lat:52.14,lon:5.29},
 {code:'DE',data:'baua',name:'آلمان',en:'Germany',lat:51.05,lon:10.28},
 {code:'IR',data:'iran',name:'ایران',en:'Iran',lat:32.35,lon:54.31},
 {code:'JP',data:'aist',name:'ژاپن',en:'Japan',lat:35.68,lon:139.69}
];
const geo=get('geo-layer'), wires=get('geo-wires'), xmlns='http://www.w3.org/2000/svg';
const rad=Math.PI/180;
let globeView=window.readAtlasGlobeView();
function countryData(c){
 if(c.data!=='iran')return c.data;
 const d=leaf().sources;
 return d?.[iranPreference]?iranPreference:d?.iran?'iran':d?.iran2015?'iran2015':'iran';
}
function canSelect(c){
 const l=leaf();if(l.kind==='age')return c.data==='ansur';
 const d=l.sources?.[countryData(c)];
 return l.kind==='quant'&&!!d&&((d.ageValues?.[age.value]??d.values)?.[sample]?.some(row=>row.some(Number.isFinite))??false);
}
function nameCountry(c){
 if(leaf().kind==='age'&&c.data==='ansur')return tr('آمریکا · CDC','United States · CDC');
 return tr(c.name,c.en)+(canSelect(c)?' · '+(c.data==='iran'?(countryData(c)==='iran2015'?tr('۲۰۱۵','2015'):tr('۲۰۱۹','2019')):atlas.sources[c.data][0].split(' · ')[0]):tr(' · برای این برگ داده ندارد',' · No data for this sheet'));
}
function chooseCountry(c,center=false){
 if(idle||social||!canSelect(c))return;
 const next=countryData(c);
 if(leaf().kind==='quant'&&src!==next){
  const last=stops()[idx];src=next;
  idx=stops().reduce((best,p,i)=>Math.abs(p-last)<Math.abs(stops()[best]-last)?i:best,0);
  configure(true);
 }
 if(center)window.aimAtlasGlobe?.(c.lon*rad);
}
const irPopup=document.createElement('div');
irPopup.id='orbit-ir-years';
irPopup.className='orbit-ir-years';
irPopup.hidden=true;
irPopup.setAttribute('role','group');
document.body.append(irPopup);
function moveIrSources(){
 if(!irAnchor||irPopup.hidden)return;
 const b=irAnchor.getBoundingClientRect(),w=irPopup.offsetWidth,h=irPopup.offsetHeight;
 if(irAnchor.hidden||b.width===0||b.bottom<=0||b.top>=innerHeight){closeIrSources();return}
 irPopup.style.left=Math.max(5,Math.min(innerWidth-w-5,b.left+b.width*.5-w*.5))+'px';
 irPopup.style.top=Math.max(5,b.top-h-5)+'px';
}
function closeIrSources(focusBack=false){
 clearTimeout(irLeave);
 if(!irAnchor)return;
 const b=irAnchor;
 irAnchor=null;
 b.setAttribute('aria-expanded','false');
 irPopup.hidden=true;
 if(focusBack)b.focus({preventScroll:true});
}
function scheduleIrClose(){
 clearTimeout(irLeave);
 irLeave=setTimeout(()=>{
  if(irAnchor&&!irAnchor.matches(':hover')&&!irPopup.matches(':hover')&&!irPopup.contains(document.activeElement))closeIrSources();
 },200);
}
function openIrSources(anchor,keyboard=false){
 if(idle||social||leaf().kind!=='quant'||!isIran(src))return;
 if(irAnchor===anchor){clearTimeout(irLeave);return}
 closeIrSources();
 irAnchor=anchor;
 irPopup.setAttribute('aria-label',tr('سال دادهٔ ایران','Iran dataset year'));
 irPopup.replaceChildren();
 const d=leaf().sources;
 for(const [key,yr] of [['iran','2019'],['iran2015','2015']]){
  const o=document.createElement('button');
  o.type='button';o.dataset.iranYear=yr;o.textContent=tr(yr==='2015'?'۲۰۱۵':'۲۰۱۹',yr);
  o.disabled=!d?.[key];
  o.setAttribute('aria-pressed',String(src===key));
  o.onclick=()=>{
   const last=stops()[idx];
   src=key;iranPreference=key;
   idx=stops().reduce((best,v,i)=>Math.abs(v-last)<=Math.abs(stops()[best]-last)?i:best,0);
   closeIrSources(true);configure(true);
  };
  irPopup.append(o);
 }
 irPopup.hidden=false;
 anchor.setAttribute('aria-expanded','true');
 moveIrSources();
 if(keyboard)(irPopup.querySelector('[aria-pressed=true]:not(:disabled)')??irPopup.querySelector('button:not(:disabled)'))?.focus();
}
irPopup.addEventListener('pointerenter',()=>clearTimeout(irLeave));
irPopup.addEventListener('pointerleave',scheduleIrClose);
irPopup.addEventListener('focusout',e=>{if(!irPopup.contains(e.relatedTarget)&&e.relatedTarget!==irAnchor)scheduleIrClose()});
document.addEventListener('pointerdown',e=>{if(irAnchor&&!irPopup.contains(e.target)&&!irAnchor.contains(e.target))closeIrSources()});
window.addEventListener('resize',moveIrSources);
window.addEventListener('scroll',moveIrSources,true);
function bindIranButton(b,c,center){
 b.setAttribute('aria-controls',irPopup.id);
 b.setAttribute('aria-expanded','false');
 b.addEventListener('click',e=>{
  e.stopPropagation();
  if(irAnchor===b){if(e.detail===0)irPopup.querySelector('button:not(:disabled)')?.focus();return;}
  chooseCountry(c,center);openIrSources(b,e.detail===0);
 });
 b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'&&b.dataset.state==='selected')openIrSources(b);});
 b.addEventListener('pointerleave',scheduleIrClose);
}
function initCountries(){
 for(const c of countries){
  c.line=document.createElementNS(xmlns,'path');c.line.setAttribute('class','geo-line');
  c.dot=document.createElementNS(xmlns,'circle');c.dot.setAttribute('r','1.45');c.dot.setAttribute('class','geo-dot');
  wires.append(c.line,c.dot);
  c.btn=document.createElement('button');c.btn.type='button';c.btn.className='geo-btn';c.btn.dataset.country=c.code;
  c.btn.textContent=c.code;c.tip=document.createElement('span');c.tip.className='geo-caption';c.tip.setAttribute('aria-hidden','true');c.btn.append(c.tip);
  c.btn.addEventListener('pointerdown',e=>e.stopPropagation());
  if(c.code==='IR')bindIranButton(c.btn,c,false);
  else c.btn.addEventListener('click',e=>{e.stopPropagation();chooseCountry(c);});
  c.key=document.createElement('button');c.key.type='button';c.key.className='geo-btn geo-key-btn';c.key.dataset.country=c.code;c.key.textContent=c.code;
  if(c.code==='IR')bindIranButton(c.key,c,true);
  else c.key.addEventListener('click',()=>chooseCountry(c,true));
  countryList.append(c.key);
  geo.append(c.btn);
 }
}
function refreshCountries(){
 const color=atlas.cards[n].color;
 ring.style.setProperty('--dial-accent',color);
 countryKey.querySelector('[data-country-key-label]').textContent=tr('دادهٔ کشورها','Country data');
 countryKey.querySelector('[data-country-key-legend]').textContent=tr('فیروزه‌ای: موجود · طوسی: ناموجود · زرد: انتخاب','Teal: available · Gray: unavailable · Yellow: selected');
 ring.title=tr('نشانگر قطره‌ای را مانند ولوم بچرخانید یا یکی از خط‌های حلقه را لمس کنید.','Turn the teardrop handle or select a tick on the dial.');
 for(const c of countries){
  const can=canSelect(c), active=can&&(leaf().kind==='age'?c.data==='ansur':isIran(src)?c.data==='iran':src===c.data);
  const state=active?'selected':can?'available':'missing';
  const label=nameCountry(c)+(active?tr(' · انتخاب‌شده',' · Selected'):'');
  for(const button of [c.btn,c.key]){
   button.dataset.state=state;button.setAttribute('aria-disabled',String(!can));button.setAttribute('aria-pressed',String(active));button.setAttribute('aria-label',label);
  }
  c.key.title=label;c.tip.textContent=label;
  c.dot.dataset.state=c.line.dataset.state=state;
 }
 placeCountries();
}
function placeCountries(){
 const {longitude,tilt}=globeView, cos=Math.cos(tilt), sin=Math.sin(tilt);
 const dim=geo.getBoundingClientRect().width||170, gap=100*23/dim, displacement=100*12/dim;
 for(const c of countries){
  const delta=c.lon*rad-longitude,lat=c.lat*rad;
  const east=Math.cos(lat)*Math.sin(delta),north=Math.sin(lat),z=Math.cos(lat)*Math.cos(delta);
  c.visible=z>.10;
  c.x=50+50*(east*cos+north*sin);c.y=50+50*(east*sin-north*cos);
  c.bx=c.x;c.by=c.y;
 }
 const eu=countries.filter(c=>c.visible&&['NL','DE'].includes(c.code));
 if(eu.length===2&&Math.hypot(eu[0].x-eu[1].x,eu[0].y-eu[1].y)<gap){
  const [l,r]=[...eu].sort((a,b)=>a.x-b.x);
  l.bx-=displacement;r.bx+=displacement;l.by-=displacement*.45;r.by-=displacement*.45;
 }
 for(const c of countries){
  c.btn.hidden=!c.visible;c.dot.style.display=c.visible?'':'none';c.line.style.display=c.visible?'':'none';
  if(!c.visible)continue;
  c.btn.style.left=c.bx.toFixed(3)+'%';c.btn.style.top=c.by.toFixed(3)+'%';
  c.dot.setAttribute('cx',c.x.toFixed(3));c.dot.setAttribute('cy',c.y.toFixed(3));
  c.line.setAttribute('d','M'+c.x.toFixed(3)+' '+c.y.toFixed(3)+'L'+c.bx.toFixed(3)+' '+c.by.toFixed(3));
 }
 moveIrSources();
}
window.addEventListener('atlas:globe-view',e=>{globeView=e.detail;placeCountries()});
new ResizeObserver(placeCountries).observe(geo);
for(const button of samples)button.onclick=()=>{
 if(sample!==button.dataset.sample){sample=button.dataset.sample;refreshSamples();refreshCountries();render();}
};
age.onchange=()=>{refreshCountries();render()};
initCountries();buttons();ring.setAttribute('aria-hidden','true');ring.tabIndex=-1;if(isEn())translateView();else configure();
})();
