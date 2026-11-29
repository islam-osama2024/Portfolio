var nav=document.getElementById('nav'),toggle=document.getElementById('menu-toggle'),navLinks=document.getElementById('nav-links');
addEventListener('scroll',function(){nav.classList.toggle('scrolled',scrollY>10)},{passive:true});
toggle.addEventListener('click',function(){navLinks.classList.toggle('open')});
navLinks.addEventListener('click',function(e){if(e.target.tagName==='A')navLinks.classList.remove('open')});

/* theme toggle: dark is the default, the choice is remembered on the device */
var themeBtn=document.getElementById('theme-toggle'),
    themeMeta=document.getElementById('theme-color'),
    rootEl=document.documentElement,
    ICON_SUN='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    ICON_MOON='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
function currentTheme(){return rootEl.getAttribute('data-theme')==='light'?'light':'dark'}
function paintTheme(){
  var dark=currentTheme()==='dark';
  if(themeBtn){
    themeBtn.innerHTML=dark?ICON_SUN:ICON_MOON;
    var label=dark?'Switch to light theme':'Switch to dark theme';
    themeBtn.setAttribute('aria-label',label);
    themeBtn.setAttribute('title',label);
  }
  if(themeMeta)themeMeta.setAttribute('content',dark?'#0a0a0c':'#faf8f4');
}
function setTheme(t,save){
  rootEl.setAttribute('data-theme',t);
  if(save){try{localStorage.setItem('portfolio-theme',t)}catch(e){}}
  paintTheme();
}
if(themeBtn)themeBtn.addEventListener('click',function(){setTheme(currentTheme()==='dark'?'light':'dark',true)});
paintTheme();

if('IntersectionObserver' in window){
  var t=document.querySelectorAll('.feature,.card,.arch,.about-text,.about-side,.big-links a,.sec-head');
  t.forEach(function(el){el.classList.add('rv')});
  var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('on');io.unobserve(en.target)}})},{threshold:.1});
  t.forEach(function(el){io.observe(el)});
}
