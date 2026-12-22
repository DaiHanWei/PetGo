
(function(){var root=document.documentElement,btns=document.querySelectorAll('.lang-switch button');
function set(l){root.setAttribute('data-lang',l);root.lang=l==='en'?'en':'zh-CN';btns.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.l===l?'true':'false');});try{localStorage.setItem('deckLang',l);}catch(e){}}
btns.forEach(function(b){b.addEventListener('click',function(){set(b.dataset.l);});});
try{var s=localStorage.getItem('deckLang');if(s)set(s);}catch(e){}})();
