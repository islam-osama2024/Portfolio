var nav=document.getElementById('nav'),toggle=document.getElementById('menu-toggle'),navLinks=document.getElementById('nav-links');
addEventListener('scroll',function(){nav.classList.toggle('scrolled',scrollY>10)},{passive:true});
function setMenu(open){navLinks.classList.toggle('open',open);toggle.setAttribute('aria-expanded',open?'true':'false')}
toggle.addEventListener('click',function(){setMenu(!navLinks.classList.contains('open'))});
navLinks.addEventListener('click',function(e){if(e.target.tagName==='A')setMenu(false)});
addEventListener('keydown',function(e){if(e.key==='Escape'&&navLinks.classList.contains('open')){setMenu(false);toggle.focus()}});
var wideMq=matchMedia('(min-width:721px)');
function onWide(e){if(e.matches)setMenu(false)}
if(wideMq.addEventListener)wideMq.addEventListener('change',onWide);else if(wideMq.addListener)wideMq.addListener(onWide);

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

/* reveal while scrolling: light fade+rise, with a small stagger inside each group */
if('IntersectionObserver' in window){
  var RV='.sec-head,.sub,.about-text,.about-side,.fact,.feature,.card,.arch,.big-links a';
  var els=[].slice.call(document.querySelectorAll(RV));
  els.forEach(function(el){
    el.classList.add('rv');
    var sibs=[].slice.call(el.parentNode.children).filter(function(x){return x.classList.contains('rv')});
    var i=sibs.indexOf(el);
    var step=el.classList.contains('card')||el.classList.contains('fact')?60:(el.classList.contains('arch')||el.parentNode.classList.contains('big-links'))?35:0;
    if(step&&i>0)el.style.animationDelay=Math.min(i,3)*step+'ms';
  });
  var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('on');io.unobserve(en.target)}})},{threshold:.08,rootMargin:'0px 0px -6% 0px'});
  els.forEach(function(el){io.observe(el)});
}

/* nav: one underline that slides to the hovered link, and rests on the section in view */
(function(){
  var ul=document.getElementById('nav-links');if(!ul)return;
  var links=[].slice.call(ul.querySelectorAll('a')),ind=document.createElement('span');
  ind.className='nav-ind';ind.setAttribute('aria-hidden','true');ul.appendChild(ind);
  var active=null,wide=matchMedia('(min-width:721px)');
  function to(a){
    if(!a||!wide.matches){ind.classList.remove('on');return}
    ind.style.width=a.offsetWidth+'px';ind.style.transform='translateX('+a.offsetLeft+'px)';ind.classList.add('on');
  }
  links.forEach(function(a){a.addEventListener('mouseenter',function(){to(a)});a.addEventListener('focus',function(){to(a)});a.addEventListener('mouseleave',function(){to(active)});a.addEventListener('blur',function(){to(active)})});
  if('IntersectionObserver' in window){
    var secs=links.map(function(a){return document.querySelector(a.getAttribute('href'))}).filter(Boolean);
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){
      active=links.filter(function(a){return a.getAttribute('href')==='#'+e.target.id})[0]||null;to(active);
      links.forEach(function(a){a===active?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')});
    }})},{rootMargin:'-45% 0px -50% 0px'});
    secs.forEach(function(s){io.observe(s)});
  }
  addEventListener('resize',function(){to(active)});
})();

/* motion audit: pause infinite animations offscreen; reveal instantly if reduced */
(function(){
var mq=matchMedia('(prefers-reduced-motion: reduce)');
function settle(){if(mq.matches){document.querySelectorAll('.rv').forEach(function(el){el.classList.add('on');el.style.animationDelay=''});}}
settle();if(mq.addEventListener)mq.addEventListener('change',settle);
if('IntersectionObserver' in window){
var io2=new IntersectionObserver(function(es){es.forEach(function(en){en.target.classList.toggle('motion-paused',!en.isIntersecting)})});
document.querySelectorAll('.hero,.marquee,.hero-photo').forEach(function(el){io2.observe(el)});
}
})();
