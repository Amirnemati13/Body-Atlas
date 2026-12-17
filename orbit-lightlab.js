
(()=>{
'use strict';
const $=(x,p=document)=>p.querySelector(x);
const all=(x,p=document)=>[...p.querySelectorAll(x)];
const frame=$('#orbit-poses'), pane=$('#orbit-readout');
if(!frame||!pane)return;
const tr=(fa,en)=>window.atlasLanguage.current==='en'?en:fa;
const chartSvg='<svg class="ol-plot" viewBox="0 0 540 155" direction="ltr" role="img" aria-label="Spectrum / طیف"><defs><linearGradient id="ol-spectrum"><stop stop-color="#553791"/><stop offset=".23" stop-color="#3987d4"/><stop offset=".42" stop-color="#5fbeaa"/><stop offset=".58" stop-color="#cfce64"/><stop offset=".73" stop-color="#cf7747"/><stop offset="1" stop-color="#8d3537"/></linearGradient></defs><path class="ol-grid" d="M30 18H511 M30 64H511 M30 109H511 M30 18V109 M126 18V109 M222 18V109 M319 18V109 M415 18V109 M511 18V109"/><rect x="30" y="113" width="481" height="2" fill="url(#ol-spectrum)"/><g text-anchor="middle"><text x="30" y="131">380</text><text x="126" y="131">460</text><text x="222" y="131">540</text><text x="319" y="131">620</text><text x="415" y="131">700</text><text x="511" y="131">780</text><text x="511" y="147">nm</text></g><text x="24" y="22" text-anchor="end">100</text><text x="24" y="68" text-anchor="end">50</text><text x="24" y="113" text-anchor="end">0</text><path class="ol-incident"/><path class="ol-reflected"/><path class="ol-wave-mark"/><circle class="ol-mark-light" r="2.7"/><circle class="ol-mark-reflect" r="2.7"/></svg>';
const stage=document.createElement('section');stage.id='orbit-light-stage';stage.className='orbit-light-stage';stage.hidden=true;stage.setAttribute('aria-labelledby','orbit-light-heading');
stage.innerHTML='<header class="ol-stage-header"><span dir="ltr">09B / LIGHT &amp; VISION</span><h2 id="orbit-light-heading"></h2></header><div class="ol-swatches"><figure><div class="ol-swatch ol-paper" id="ol-paper"></div><figcaption><span class="ol-paper-name"></span><code dir="ltr" id="ol-paper-hex"></code></figcaption></figure><figure><div class="ol-swatch ol-screen" id="ol-screen"></div><figcaption><span class="ol-screen-name"></span><code dir="ltr" id="ol-screen-hex"></code></figcaption></figure></div><div class="ol-chart"><div class="ol-chart-top"><div class="ol-chart-tabs" role="group" aria-label="Chart type / نوع نمودار"><button type="button" data-ol-mode="spectra"></button><button type="button" data-ol-mode="vision"></button><button type="button" data-ol-mode="gamut"></button></div><span id="ol-chart-label"></span></div><div class="ol-spectrum-pane">'+chartSvg+'<div class="ol-inspect" dir="ltr"><input type="range" min="380" max="780" step="5" value="555" aria-label="Wavelength / طول موج" id="ol-wave"><output for="ol-wave" id="ol-wave-read"></output></div></div><div class="ol-gamut" hidden><svg viewBox="0 0 540 149" direction="ltr" role="img" aria-label="sRGB and Display P3 chromaticity triangles"><path class="ol-grid" d="M53 18V115H485 M53 47H485 M53 81H485 M161 18V115 M269 18V115 M377 18V115 M485 18V115"/><text x="493" y="118">x</text><text x="45" y="18">y</text><path class="ol-p3"/><path class="ol-srgb"/><circle class="ol-white" r="3"/><text x="392" y="30" fill="#efcf86">DISPLAY-P3</text><text x="392" y="48" fill="#9ce3da">sRGB</text><text x="392" y="66">× D65</text></svg></div></div>';
frame.append(stage);
const control=document.createElement('section');control.id='orbit-light-controls';control.className='orbit-light-controls';control.hidden=true;
control.innerHTML='<fieldset><legend id="ol-light-label"></legend><div class="ol-options"><button type="button" data-ol-light="day"></button><button type="button" data-ol-light="warm"></button><button type="button" data-ol-light="neutral"></button></div></fieldset><fieldset><legend id="ol-surface-label"></legend><div class="ol-options"><button type="button" data-ol-surface="white"></button><button type="button" data-ol-surface="cream"></button><button type="button" data-ol-surface="blue"></button></div></fieldset><fieldset><legend id="ol-ink-label"></legend><div class="ol-options"><button type="button" data-ol-ink="dark"></button><button type="button" data-ol-ink="light"></button></div></fieldset><div id="ol-contrast"></div><p id="ol-insight" aria-live="polite"></p><p id="ol-disclaimer"></p><details><summary id="ol-sources-label"></summary><p id="ol-source-note"></p><p dir="ltr"><a href="https://doi.org/10.25039/CIE.DS.xvudnb9b">CIE 1931</a> · <a href="https://doi.org/10.25039/CIE.DS.hjfjmt59">D65</a> · <a href="https://doi.org/10.25039/CIE.DS.vgssnyfg">LED-B1/B3</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · <a href="https://fogra.org/en/information/work-tools/characterisation-data">FOGRA 51/52</a> · <a href="https://www.w3.org/TR/css-color-4/">W3C Color</a> · <a href="https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html">WCAG</a></p></details>';
pane.append(control);
const raw=[[380,0.001368,3.9e-05,0.006450001,49.9755,0.0,0.0],[385,0.002236,6.4e-05,0.01054999,52.3118,0.01,0.0],[390,0.004243,0.00012,0.02005001,54.6482,0.01,0.01],[395,0.00765,0.000217,0.03621,68.7015,0.02,0.02],[400,0.01431,0.000396,0.06785001,82.7549,0.04,0.05],[405,0.02319,0.00064,0.1102,87.1204,0.07,0.11],[410,0.04351,0.00121,0.2074,91.486,0.15,0.25],[415,0.07763,0.00218,0.3713,92.4589,0.28,0.56],[420,0.13438,0.004,0.6456,93.4318,0.53,1.2],[425,0.21477,0.0073,1.0390501,90.057,0.92,2.37],[430,0.2839,0.0116,1.3856,86.6823,1.54,4.24],[435,0.3285,0.01684,1.62296,95.7736,2.52,7.17],[440,0.34828,0.023,1.74706,104.865,4.16,12.11],[445,0.34806,0.0298,1.7826,110.936,6.39,17.7],[450,0.3362,0.038,1.77211,117.008,7.89,18.87],[455,0.3187,0.048,1.7441,117.41,7.57,14.58],[460,0.2908,0.06,1.6692,117.812,6.25,9.9],[465,0.2511,0.0739,1.5281,116.336,5.16,7.53],[470,0.19536,0.09098,1.28764,114.861,4.37,6.02],[475,0.1421,0.1126,1.0419,115.392,3.84,5.11],[480,0.09564,0.13902,0.8129501,115.923,3.7,5.17],[485,0.05795001,0.1693,0.6162,112.367,3.88,5.82],[490,0.03201,0.20802,0.46518,108.811,4.26,6.77],[495,0.0147,0.2586,0.3533,109.082,4.79,7.88],[500,0.0049,0.323,0.272,109.354,5.41,8.94],[505,0.0024,0.4073,0.2123,108.578,6.05,9.82],[510,0.0093,0.503,0.1582,107.802,6.7,10.52],[515,0.0291,0.6082,0.1117,106.296,7.34,11.06],[520,0.06327,0.71,0.07824999,104.79,7.98,11.51],[525,0.1096,0.7932,0.05725001,106.239,8.64,11.93],[530,0.1655,0.862,0.04216,107.689,9.31,12.37],[535,0.2257499,0.9148501,0.02984,106.047,10.02,12.83],[540,0.2904,0.954,0.0203,104.405,10.76,13.31],[545,0.3597,0.9803,0.0134,104.225,11.53,13.79],[550,0.4334499,0.9949501,0.008749999,104.046,12.38,14.26],[555,0.5120501,1.0,0.005749999,102.023,13.28,14.68],[560,0.5945,0.995,0.0039,100.0,14.23,15.08],[565,0.6784,0.9786,0.002749999,98.1671,15.2,15.42],[570,0.7621,0.952,0.0021,96.3342,16.2,15.72],[575,0.8425,0.9154,0.0018,96.0611,17.19,15.97],[580,0.9163,0.87,0.001650001,95.788,18.14,16.18],[585,0.9786,0.8163,0.0014,92.2368,19.02,16.37],[590,1.0263,0.757,0.0011,88.6856,19.78,16.5],[595,1.0567,0.6949,0.001,89.3459,20.38,16.55],[600,1.0622,0.631,0.0008,90.0062,20.8,16.5],[605,1.0456,0.5668,0.0006,89.8026,21.0,16.32],[610,1.0026,0.503,0.00034,89.5991,20.97,16.0],[615,0.9384,0.4412,0.00024,88.6489,20.71,15.54],[620,0.8544499,0.381,0.00019,87.6987,20.23,14.96],[625,0.7514,0.321,0.0001,85.4936,19.56,14.27],[630,0.6424,0.265,4.999999e-05,83.2886,18.76,13.48],[635,0.5419,0.217,3e-05,83.4939,17.82,12.62],[640,0.4479,0.175,2e-05,83.6992,16.78,11.71],[645,0.3608,0.1382,1e-05,81.863,15.66,10.78],[650,0.2835,0.107,0.0,80.0268,14.49,9.85],[655,0.2187,0.0816,0.0,80.1207,13.31,8.93],[660,0.1649,0.061,0.0,80.2146,12.15,8.04],[665,0.1212,0.04458,0.0,81.2462,11.02,7.2],[670,0.0874,0.032,0.0,82.2778,9.95,6.42],[675,0.0636,0.0232,0.0,80.281,8.93,5.69],[680,0.04677,0.017,0.0,78.2842,7.98,5.02],[685,0.0329,0.01192,0.0,74.0027,7.1,4.42],[690,0.0227,0.00821,0.0,69.7213,6.3,3.88],[695,0.01584,0.005723,0.0,70.6652,5.57,3.39],[700,0.01135916,0.004102,0.0,71.6091,4.89,2.95],[705,0.008110916,0.002929,0.0,72.979,4.26,2.56],[710,0.005790346,0.002091,0.0,74.349,3.72,2.22],[715,0.004109457,0.001484,0.0,67.9765,3.25,1.92],[720,0.002899327,0.001047,0.0,61.604,2.83,1.65],[725,0.00204919,0.00074,0.0,65.7448,2.47,1.43],[730,0.001439971,0.00052,0.0,69.8856,2.15,1.23],[735,0.0009999493,0.0003611,0.0,72.4863,1.87,1.06],[740,0.0006900786,0.0002492,0.0,75.087,1.63,0.91],[745,0.0004760213,0.0001719,0.0,69.3398,1.42,0.78],[750,0.0003323011,0.00012,0.0,63.5927,1.25,0.68],[755,0.0002348261,8.48e-05,0.0,55.0054,1.1,0.58],[760,0.0001661505,6e-05,0.0,46.4182,0.97,0.5],[765,0.000117413,4.24e-05,0.0,56.6118,0.86,0.43],[770,8.307527e-05,3e-05,0.0,66.8054,0.76,0.37],[775,5.870652e-05,2.12e-05,0.0,65.0941,0.68,0.32],[780,4.150994e-05,1.499e-05,0.0,63.3828,0.61,0.28]];
const illuminants={day:4,warm:5,neutral:6};const lightNames=['day','warm','neutral'];
const smooth=(x,k,w)=>1/(1+Math.exp(-(x-k)/w));
const surfaces={white:n=>.87+.035*smooth(n,505,52),cream:n=>.47+.45*smooth(n,510,42),blue:n=>.12+.52*Math.exp(-(((n-458)/54)**2))+.10*smooth(n,663,21)};
let lamp='day',paper='cream',ink='dark',mode='spectra',shown=false;
const labels={day:['روز · D65','Day · D65'],warm:['LED گرم','Warm LED'],neutral:['LED خنثی','Neutral LED'],white:['سفید','White'],cream:['کرم','Cream'],blue:['آبی','Blue'],dark:['تیره','Dark'],light:['روشن','Light'],spectra:['طیف','Spectrum'],vision:['دید','Vision'],gamut:['مانیتور','Display']};
const sample=(key,surface)=>{
 const i=illuminants[key],r=surfaces[surface],xyz=[0,0,0];let norm=0;
 for(const a of raw){let v=a[i];norm+=v*a[2];for(let n=0;n<3;n++)xyz[n]+=r(a[0])*v*a[n+1]}
 return xyz.map(x=>x/norm);
};
function rgb([x,y,z]){
 const c=[3.24096994*x-1.53738318*y-.49861076*z,-.96924364*x+1.8759675*y+.04155506*z,.05563008*x-.20397696*y+1.05697151*z];
 return '#'+c.map(v=>{v=Math.max(0,Math.min(1,v));return Math.round(255*(v<.0031308?12.92*v:1.055*v**(1/2.4)-.055)).toString(16).padStart(2,'0')}).join('').toUpperCase();
}
function lum(hex){
 const rgb=hex.slice(1).match(/../g).map(c=>parseInt(c,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
 return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
}
function setText(sel,fa,en){$(sel).textContent=tr(fa,en)}
const nr=n=>Number(n).toLocaleString(tr('fa-IR','en-US'),{maximumFractionDigits:0,useGrouping:false});
const fx=i=>30+i*481/80, fy=v=>109-v*91;
const plot=$('.ol-plot'), wave=$('#ol-wave'), read=$('#ol-wave-read');
const path=(fn)=>raw.map((a,i)=>(i?'L':'M')+fx(i).toFixed(2)+' '+fy(fn(a)).toFixed(2)).join(' ');
function readWave(){
 const n=+wave.value,i=(n-380)/5,a=raw[i],k=illuminants[lamp],peak=Math.max(...raw.map(a=>a[k]));
 const I=mode==='vision'?a[2]:a[k]/peak,R=I*surfaces[paper](n);
 $('.ol-wave-mark').setAttribute('d','M'+fx(i)+' 18V109');
 for(const [id,v] of [['.ol-mark-light',I],['.ol-mark-reflect',R]]){$(id).setAttribute('cx',fx(i));$(id).setAttribute('cy',fy(v))}
 const desc=mode==='vision'?tr('حساسیت '+nr(100*I)+'٪','Sensitivity '+nr(100*I)+'%'):tr('نور '+nr(100*I)+'٪ / بازتاب '+nr(100*R)+'٪','Light '+nr(100*I)+'% / Reflected '+nr(100*R)+'%');
 read.textContent=nr(n)+' nm · '+desc;wave.setAttribute('aria-valuetext',read.textContent);
}
function draw(){
 $('.ol-spectrum-pane').hidden=mode==='gamut';$('.ol-gamut').hidden=mode!=='gamut';
 $('.ol-mark-reflect').style.display=mode==='vision'?'none':'';
 if(mode==='gamut'){
  const px=([x,y])=>[53+x*520,115-y*126].join(',');
  const tri=(a)=>'M'+a.map(px).join('L')+'Z';
  $('.ol-p3').setAttribute('d',tri([[.68,.32],[.265,.69],[.15,.06]]));
  $('.ol-srgb').setAttribute('d',tri([[.64,.33],[.30,.60],[.15,.06]]));
  const [x,y]=px([.3127,.3290]).split(',');$('.ol-white').setAttribute('cx',x);$('.ol-white').setAttribute('cy',y);
  setText('#ol-chart-label','محدودهٔ رنگ · CIE xy','Gamut · CIE xy');
 }else{
  const k=illuminants[lamp],m=Math.max(...raw.map(a=>a[k]));
  $('.ol-incident').setAttribute('d',path(a=>mode==='vision'?a[2]:a[k]/m));
  $('.ol-reflected').setAttribute('d',mode==='vision'?'':path(a=>a[k]/m*surfaces[paper](a[0])));
  if(mode==='vision')setText('#ol-chart-label','حساسیت چشم در روشنایی','Photopic sensitivity');
  else setText('#ol-chart-label','نور تابیده / نور بازتابیده','Incident / reflected');
  readWave();
 }
}
function render(){
 const a=rgb(sample(lamp,paper)), b=rgb(sample('day',paper)), text=ink==='dark'?'#171C20':'#FFFFFF';
 for(const [k,hex] of [['paper',a],['screen',b]]){
  const tile=$('#ol-'+k);tile.style.backgroundColor=hex;tile.style.color=text;tile.textContent=tr('نمونه','Aa');$('#ol-'+k+'-hex').textContent=hex;
 }
 const u=lum(text),v=lum(b),c=(Math.max(u,v)+.05)/(Math.min(u,v)+.05);
 const val=c.toFixed(1)+':1';
 setText('#ol-contrast','کنتراست نوشته روی نمایشگر: '+val+' · '+(c>=4.5?'AA ✓':'زیر AA'),'Display text contrast: '+val+' · '+(c>=4.5?'AA ✓':'below AA'));
 setText('#orbit-light-heading','یک رنگ، دو سطح','One colour, two surfaces');
 setText('.ol-paper-name','کاغذ · بازتاب','Paper · reflected');
 setText('.ol-screen-name','مانیتور · ثابت','Display · fixed');
 setText('#ol-light-label','نور روی کاغذ','Paper illumination');
 setText('#ol-surface-label','نمونهٔ کاغذ','Paper sample');
 setText('#ol-ink-label','رنگ نوشته','Text colour');
 setText('#ol-insight',lamp==='day'?'نور سفید مرجعه. LED گرم رو امتحان کن.':'رنگ کاغذ عوض شد؛ رنگ مانیتور ثابته.',lamp==='day'?'Start from daylight, then try the warm LED.':'The paper changed; the display did not.');
 setText('#ol-disclaimer','نمونهٔ آموزشی؛ طیف کاغذ فرضی است، نه پیش‌نمایش چاپ.','Educational simulation; paper spectra are illustrative, not a print proof.');
 setText('#ol-sources-label','منابع و روش','Sources and method');
 setText('#ol-source-note','طیف واقعی CIE از ۳۸۰ تا ۷۸۰ نانومتر، با گام ۵ نانومتر. خط‌چین حاصل ضرب طیف نور در بازتاب فرضی کاغذ است. نمودار دید بر پایهٔ تابع ȳ است. کنتراست، نسبت sRGB نمایشگر است، نه چاپ. FOGRA 51/52 مرجع مقایسهٔ چاپ‌اند و داده‌شان در این آزمایش استفاده نشده.','CIE samples: 380–780 nm in 5 nm steps. The dashed line multiplies the illuminant by illustrative paper reflectance. Vision uses CIE ȳ. Contrast is an sRGB display ratio, not a print measurement. FOGRA 51/52 are print references, not used as input here.');
 for(const [k,active] of [['light',lamp],['surface',paper],['ink',ink],['mode',mode]])for(const b of all('[data-ol-'+k+']')){const name=b.getAttribute('data-ol-'+k);b.textContent=tr(...labels[name]);b.setAttribute('aria-pressed',String(name===active))}
 draw();
}
for(const b of all('[data-ol-light]'))b.onclick=()=>window.dispatchEvent(new CustomEvent('atlas:light-select',{detail:lightNames.indexOf(b.dataset.olLight)}));
for(const b of all('[data-ol-surface]'))b.onclick=()=>{paper=b.dataset.olSurface;render()};
for(const b of all('[data-ol-ink]'))b.onclick=()=>{ink=b.dataset.olInk;render()};
for(const b of all('[data-ol-mode]'))b.onclick=()=>{mode=b.dataset.olMode;render()};
wave.oninput=readWave;
function inspect(e){const b=plot.getBoundingClientRect(),lx=(e.clientX-b.left)*540/b.width;wave.value=380+Math.max(0,Math.min(80,Math.round((lx-30)*80/481)))*5;readWave()}
plot.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')inspect(e)});plot.addEventListener('pointerdown',inspect);
function visible(on){shown=on;stage.hidden=!on;control.hidden=!on;document.body.classList.toggle('orbit-lightlab-mode',on)}
window.addEventListener('atlas:sheet',e=>{visible(e.detail.code==='09B');if(shown){lamp=lightNames[e.detail.guide]??'day';render()}});
window.addEventListener('atlas:idle',e=>{if(e.detail)visible(false)});
window.addEventListener('atlas:social',e=>{if(e.detail)visible(false)});
window.addEventListener('atlas:language',()=>{if(shown)render()});
})();
