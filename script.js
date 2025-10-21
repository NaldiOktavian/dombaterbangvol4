// ===== Entrance animation =====
window.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.enter').forEach((el) => {
    if (el.classList.contains('logo-top')) el.classList.add('in','logo-top');
    else if (el.classList.contains('title')) el.classList.add('in','title');
    else el.classList.add('in');
  });
});

// ===== Smooth scroll anchors =====
document.querySelectorAll('[data-scroll], a[href^="#"]').forEach(link=>{
  link.addEventListener('click', (e)=>{
    const href = link.getAttribute('href') || link.getAttribute('data-scroll');
    if(!href || href === '#') return;
    if(href.startsWith('#')){
      const target = document.querySelector(href) || document.querySelector(link.getAttribute('data-scroll'));
      if(target){
        e.preventDefault();
        target.scrollIntoView({behavior:'smooth'});
      }
    }
  });
});

// ===== Reveal rundown items =====
const io = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{ if(e.isIntersecting) e.target.classList.add('in'); });
}, { threshold: .15 });
document.querySelectorAll('.reveal').forEach(el=> io.observe(el));

// ===== Floating suits (♥ ♦ ♣ ♠) per section (pakai %) =====
function spawnSuits(){
  document.querySelectorAll('.floaters').forEach(wrap=>{
    // bersihkan bila sudah ada
    wrap.querySelectorAll('.suit').forEach(n => n.remove());

    const SUITS = ['♥','♦','♣','♠'];
    const rectH = wrap.parentElement?.scrollHeight || wrap.getBoundingClientRect().height;
    const density = Math.max(14, Math.min(28, Math.round((window.innerWidth * rectH) / 90000)));
    for(let i=0;i<density;i++){
      const s = document.createElement('span');
      s.className = 'suit';
      s.textContent = SUITS[Math.floor(Math.random()*SUITS.length)];
      s.style.left = (Math.random()*100).toFixed(2) + '%';
      s.style.top  = (Math.random()*100).toFixed(2) + '%';
      s.style.fontSize = (18 + Math.random()*22).toFixed(0) + 'px';
      s.style.animationDelay = (Math.random()*4).toFixed(2) + 's';
      wrap.appendChild(s);
    }
  });
}
// panggil awal & saat layout siap
spawnSuits();
window.addEventListener('load', spawnSuits);
window.addEventListener('resize', () => { spawnSuits(); });



// ===== Parallax halus di cover =====
(function(){
  const hero  = document.getElementById('hero');
  if(!hero) return;

  const title = document.querySelector('.title');
  const logo  = document.querySelector('.logo-top');
  const spot  = document.querySelector('.hero-spot');
  const hint  = document.querySelector('.scroll-hint');

  let ticking = false;
  const clamp = (v,min,max)=> Math.max(min, Math.min(max, v));

  function onScroll(){
    if(ticking) return; ticking = true;
    requestAnimationFrame(()=>{
      const y  = window.scrollY || document.documentElement.scrollTop;
      const vh = Math.max(window.innerHeight, hero?.offsetHeight || 1);
      const inHero = y < vh;
      const p  = inHero ? clamp(y / vh, 0, 1) : 1;

      const bgY = -p * 40;
      hero.style.backgroundPosition = `center calc(50% + ${bgY}px)`;
      if(spot){
        spot.style.transform = `translateY(${bgY * 0.6}px)`;
        spot.style.opacity   = String(1 - p * 0.35);
      }

      if(title){ title.style.setProperty('--ty', (p * -12) + 'px'); }
      if(logo){  logo.style.transform = `translate(-50%, ${p * -4}px)`; }

      if(hint){ (p > 0.05) ? hint.classList.add('hide') : hint.classList.remove('hide'); }

      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive:true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();

// ===== Parallax PIN (hanya di section rundown) =====
function setupPins(){
  const section = document.getElementById('rundown');
  if(!section) return;

  const layer = section.querySelector('.pin-layer');
  const contentWrap = section.querySelector('.wrap');
  if(!layer || !contentWrap) return;

  // kosongkan dulu
  layer.innerHTML = '';

  // hitung area aman (no-fly) = area konten + margin
  function getNoFly(){
    const r = contentWrap.getBoundingClientRect();
    const vw = Math.max(document.documentElement.clientWidth, window.innerWidth || 0);
    const left = (r.left - 28) / vw * 100;
    const right = (r.right + 28) / vw * 100;
    return { left, right };
  }
  function safeRandomX(){
    const nf = getNoFly();
    for (let i=0;i<20;i++){
      const x = Math.random()*100;
      if (x < nf.left || x > nf.right) return x;
    }
    return (Math.random()<.5) ? (nf.left - 4) : (nf.right + 4);
  }

  const IMGS = ['pinMerah.png','pinhitam.png'];
  const desired = Math.max(12, Math.min(24, Math.round(window.innerWidth / 70)));

  for(let i=0;i<desired;i++){
    const img = document.createElement('img');
    img.className = 'pin';
    if (Math.random() < .35) img.classList.add('soft');
    if (Math.random() < .20) img.classList.add('tiny');
    img.src = IMGS[i % IMGS.length];

    const x = safeRandomX().toFixed(2) + '%';
    const y = (Math.random()*100).toFixed(2) + '%';
    img.style.setProperty('--x', x);
    img.style.setProperty('--y', y);

    img.dataset.speed = (Math.random()*0.22 + 0.14).toFixed(2);
    layer.appendChild(img);
  }

  const pins = Array.from(layer.querySelectorAll('.pin'));
  let ticking = false;

  function update(){
    if(ticking) return; ticking = true;
    requestAnimationFrame(()=>{
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const centerOffset = (vh/2 - (rect.top + rect.height/2)) / vh; // -1..1
      const base = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));

      pins.forEach(pin=>{
        const speed = parseFloat(pin.dataset.speed || '0.25');
        const offsetY = -centerOffset * 50 * speed;
        const blur = (0.2 + 0.8 * Math.abs(centerOffset) * speed).toFixed(2); // <= ~1px
        const shadowY = (14 - base * 6).toFixed(1);
        const shadowB = (22 - base * 8).toFixed(1);
        pin.style.transform = `translate(-50%,-50%) translateY(${offsetY}px)`;
        pin.style.filter = `blur(${blur}px) drop-shadow(0 ${shadowY}px ${shadowB}px rgba(0,0,0,.45))`;
        pin.style.opacity = String(0.9 + (0.08 * base));
      });
      ticking = false;
    });
  }

  window.addEventListener('scroll', update, { passive:true });
  window.addEventListener('resize', () => { setupPins(); }); // regenerasi saat resize
  update();
}

// panggil saat DOM siap dan benar-benar selesai layout
document.addEventListener('DOMContentLoaded', setupPins);
window.addEventListener('load', setupPins);
