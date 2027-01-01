// Motion layer: Lenis smooth scroll (CDN ESM) + own hero parallax & magnetic buttons.
// Identity/hero layout untouched; everything off under prefers-reduced-motion.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const fine = matchMedia('(hover: hover) and (pointer: fine)');
function settle(){ if(reduced.matches) document.querySelectorAll('.rv').forEach(el=>{el.classList.add('on');el.style.animationDelay='';}); }
settle(); reduced.addEventListener?.('change', settle);
if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(en=>en.target.classList.toggle('motion-paused',!en.isIntersecting)));
  document.querySelectorAll('.hero,.marquee,.hero-photo').forEach(el=>io.observe(el));
}
if(!reduced.matches){
  // 1) Lenis 1.1.18 (MIT, ~13 KB min) via jsDelivr ESM; failure leaves native scroll.
  // Skip link stays native so focus moves to #main; offset from computed scroll-padding-top.
  import('https://cdn.jsdelivr.net/npm/lenis@1.1.18/dist/lenis.min.mjs').then(({default:Lenis})=>{
    const lenis=new Lenis({duration:1.1});
    const raf=t=>{lenis.raf(t);requestAnimationFrame(raf);};
    requestAnimationFrame(raf);
    const offset=-(parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0);
    document.querySelectorAll('a[href^="#"]:not(.skip-link)').forEach(a=>a.addEventListener('click',e=>{
      const target=document.querySelector(a.getAttribute('href'));
      if(target){e.preventDefault();lenis.scrollTo(target,{offset});}
    }));
  }).catch(()=>{});
  if(fine.matches){
    // 2) Own hero parallax: photo drifts <=6px toward pointer, lerped in rAF (img scale(1.08) in CSS).
    const hero=document.querySelector('.hero'), photo=document.querySelector('.hero-photo');
    if(hero&&photo){ let tx=0,ty=0,x=0,y=0,raf=0;
      const loop=()=>{ x+=(tx-x)*.08; y+=(ty-y)*.08;
        photo.style.setProperty('--mx',x.toFixed(3)); photo.style.setProperty('--my',y.toFixed(3));
        raf=(Math.abs(tx-x)>.001||Math.abs(ty-y)>.001)?requestAnimationFrame(loop):0; };
      hero.addEventListener('pointermove',e=>{ const r=hero.getBoundingClientRect();
        tx=((e.clientX-r.left)/r.width-.5)*2; ty=((e.clientY-r.top)/r.height-.5)*2;
        if(!raf) raf=requestAnimationFrame(loop); });
      hero.addEventListener('pointerleave',()=>{tx=0;ty=0;if(!raf)raf=requestAnimationFrame(loop);});
    }
    // 3) Magnetic primary buttons (form submit excluded): clamped to 4px via CSS vars,
    // so the hover lift in CSS still applies on top.
    const clamp=v=>Math.max(-4,Math.min(4,v));
    document.querySelectorAll('.btn-primary:not(form .btn-primary)').forEach(btn=>{
      btn.addEventListener('pointermove',e=>{ const r=btn.getBoundingClientRect();
        btn.style.setProperty('--mag-x',clamp((e.clientX-r.left-r.width/2)*.12)+'px');
        btn.style.setProperty('--mag-y',clamp((e.clientY-r.top-r.height/2)*.18)+'px'); });
      btn.addEventListener('pointerleave',()=>{btn.style.removeProperty('--mag-x');btn.style.removeProperty('--mag-y');});
    });
  }
}
