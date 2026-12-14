(()=>{
 let lang='fa';
 const param=new URL(location.href).searchParams.get('lang');
 if(['fa','en'].includes(param))lang=param;
 else try{if(sessionStorage.getItem('orbit-atlas-language')==='en')lang='en'}catch{}
 const key='orbit-atlas-language';
 const apply=()=>{
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-en]').forEach(el=>{
   el.textContent=lang==='en'?el.dataset.en:(el.dataset.fa??el.textContent);
  });
  document.querySelectorAll('[data-en-label]').forEach(el=>{
   el.setAttribute('aria-label',lang==='en'?el.dataset.enLabel:el.dataset.faLabel);
  });
  document.querySelectorAll('[data-atlas-lang]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.atlasLang===lang)));
  document.querySelectorAll('[data-language-link]').forEach(a=>{
   const url=new URL(a.getAttribute('href'),location.href);
   if(lang==='en')url.searchParams.set('lang','en');else url.searchParams.delete('lang');
   a.href=url.href;
  });
 };
 document.querySelectorAll('[data-en]').forEach(el=>el.dataset.fa=el.textContent);
 document.querySelectorAll('[data-en-label]').forEach(el=>el.dataset.faLabel=el.getAttribute('aria-label'));
 const main=document.querySelector('.scene');
 window.atlasLanguage={
  get current(){return lang},
  choose(next){
   if(!['fa','en'].includes(next)||next===lang)return;
   lang=next;
   try{sessionStorage.setItem(key,lang)}catch{}
   const here=new URL(location.href);
   if(lang==='en')here.searchParams.set('lang','en');else here.searchParams.delete('lang');
   try{history.replaceState(history.state,'',here)}catch{}
   apply();window.dispatchEvent(new Event('atlas:language'));
  }
 };
 if(!main){const dir=()=>document.documentElement.dir=lang==='en'?'ltr':'rtl';window.addEventListener('atlas:language',dir);dir()}
 document.querySelectorAll('[data-atlas-lang]').forEach(b=>b.addEventListener('click',()=>window.atlasLanguage.choose(b.dataset.atlasLang)));
 apply();
})();
