/* =========================================================
   SOURCE: levitat-main(3).js
   ========================================================= */

(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const LEAD_KEY = 'levitat-lead-v2';
  const POPUP_SEEN = 'levitat-popup-seen-v2';

  const body = document.body;
  const nav = $('#siteNav');
  const progress = $('.scroll-progress span');
  const popup = $('#leadPopup');
  const leadForm = $('#leadForm');
  const quickForm = $('#quickForm');
  const landingView = $('#landingView');
  const thankyouView = $('#thankyouView');
  const summaryCard = $('#summaryCard');
  const isThankyouPage = document.documentElement.dataset.view === 'thankyou' || body.classList.contains('page-thankyou');

  // Hero cinematic intro (Five Park-style reveal)
  const heroCine = $('.hero--cinematic');
  if(heroCine){
    requestAnimationFrame(() => setTimeout(() => heroCine.classList.add('is-ready'), 80));
  }

  function onScroll(){
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    if(progress) progress.style.width = `${(scrollY / max) * 100}%`;
    nav?.classList.toggle('is-scrolled', scrollY > 24);
    if(!isThankyouPage && popup && scrollY > 560 && !sessionStorage.getItem(POPUP_SEEN)){
      sessionStorage.setItem(POPUP_SEEN, 'true');
      openPopup();
    }
  }
  addEventListener('scroll', onScroll, {passive:true}); onScroll();

  // Cursor
  if(!coarse && !prefersReduced){
    const dot = $('.cursor-dot');
    const follower = $('.cursor-follower');
    let mouse = {x:-100,y:-100}, pos = {x:-100,y:-100};
    if(dot && follower){
      addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; dot.style.transform = `translate3d(${mouse.x-3.5}px,${mouse.y-3.5}px,0)`; }, {passive:true});
      const loop = () => { pos.x += (mouse.x - pos.x) * .16; pos.y += (mouse.y - pos.y) * .16; follower.style.transform = `translate3d(${pos.x-19}px,${pos.y-19}px,0)`; requestAnimationFrame(loop); };
      loop();
    }
    $$('a,button,input,select,label,.property-card,.faq-q').forEach(el => {
      el.addEventListener('mouseenter', () => body.classList.add('cursor-active'));
      el.addEventListener('mouseleave', () => body.classList.remove('cursor-active'));
    });
  }

  // Mobile menu
  $('#navToggle')?.addEventListener('click', () => {
    const open = !body.classList.contains('menu-open');
    body.classList.toggle('menu-open', open);
    $('#navToggle').setAttribute('aria-expanded', String(open));
    $('#mobilePanel').setAttribute('aria-hidden', String(!open));
  });
  $$('#mobilePanel a, #mobilePanel button').forEach(el => el.addEventListener('click', () => {
    body.classList.remove('menu-open');
    $('#navToggle')?.setAttribute('aria-expanded','false');
    $('#mobilePanel')?.setAttribute('aria-hidden','true');
  }));

  // Reveal observer + counters
  const counterRun = new WeakSet();
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      if(entry.target.classList.contains('counter')) animateCounter(entry.target);
      entry.target.querySelectorAll?.('.counter').forEach(animateCounter);
    });
  }, {threshold:.12, rootMargin:'0px 0px -6% 0px'});
  $$('.split-title,.fade-up,.reveal,.counter').forEach(el => io.observe(el));

  function animateCounter(el){
    if(counterRun.has(el) || prefersReduced) { el.textContent = (el.dataset.count || el.textContent) + (el.dataset.suffix || ''); return; }
    counterRun.add(el);
    const end = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || '';
    const start = performance.now();
    const duration = 1250;
    const ease = t => 1 - Math.pow(1 - t, 3);
    function tick(now){
      const p = Math.min(1, (now - start) / duration);
      el.textContent = Math.round(end * ease(p)) + suffix;
      if(p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // Tilt
  $$('[data-tilt]').forEach(card => {
    if(coarse || prefersReduced) return;
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      card.style.transform = `rotateX(${y * -5}deg) rotateY(${x * 6}deg) translate3d(0,-2px,0)`;
    });
    card.addEventListener('mouseleave', () => card.style.transform = 'rotateX(0) rotateY(0)');
  });

  // Particles
  function initParticles(canvas){
    if(prefersReduced) return;
    const ctx = canvas.getContext('2d');
    let w=0,h=0,dpr=1,particles=[];
    const colors = ['rgba(153,217,217,.55)','rgba(84,86,90,.34)','rgba(255,255,255,.38)'];
    function resize(){
      dpr = Math.min(2, devicePixelRatio || 1);
      const rect = canvas.getBoundingClientRect();
      w = canvas.width = Math.floor(rect.width * dpr);
      h = canvas.height = Math.floor(rect.height * dpr);
      particles = Array.from({length: Math.min(52, Math.floor(rect.width / 22))}, () => ({
        x: Math.random()*w, y: Math.random()*h, r:(Math.random()*2+0.8)*dpr, vx:(Math.random()-.5)*.18*dpr, vy:(Math.random()-.5)*.18*dpr, c:colors[Math.floor(Math.random()*colors.length)]
      }));
    }
    function draw(){
      ctx.clearRect(0,0,w,h);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if(p.x < 0 || p.x > w) p.vx *= -1;
        if(p.y < 0 || p.y > h) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fillStyle=p.c; ctx.fill();
      });
      requestAnimationFrame(draw);
    }
    resize(); draw(); addEventListener('resize', resize, {passive:true});
  }
  $$('canvas[data-particles]').forEach(initParticles);

  // FAQ
  $$('.faq-item').forEach(item => {
    $('.faq-q', item).addEventListener('click', () => {
      item.classList.toggle('is-open');
    });
  });

  // Popup
  function openPopup(prefill = {}){
    if(!popup) return;
    popup.classList.add('is-open');
    popup.setAttribute('aria-hidden','false');
    body.classList.add('popup-open');
    Object.entries(prefill).forEach(([k,v]) => {
      const field = leadForm?.elements[k];
      if(field && v) field.value = v;
    });
    setTimeout(() => leadForm?.elements.name?.focus(), 120);
  }
  function closePopup(){
    popup?.classList.remove('is-open');
    popup?.setAttribute('aria-hidden','true');
    body.classList.remove('popup-open');
  }
  $$('.js-open-form').forEach(btn => btn.addEventListener('click', () => openPopup()));
  $$('[data-close-popup]').forEach(el => el.addEventListener('click', closePopup));
  addEventListener('keydown', e => { if(e.key === 'Escape') closePopup(); });

  quickForm?.addEventListener('submit', e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(quickForm).entries());
    openPopup(data);
  });

  leadForm?.addEventListener('submit', e => {
    e.preventDefault();
    if(!leadForm.checkValidity()) { leadForm.reportValidity(); return; }
    const data = Object.fromEntries(new FormData(leadForm).entries());
    sessionStorage.setItem(LEAD_KEY, JSON.stringify(data));
    closePopup();
    window.location.href = 'thankyou.html';
  });

  function getStoredLead(){
    try { return JSON.parse(sessionStorage.getItem(LEAD_KEY) || '{}'); }
    catch { return {}; }
  }

  function renderLeadSummary(data = null){
    if(!summaryCard) return;
    const lead = data || getStoredLead();
    const rows = [
      ['Nombre', lead.name || '—'],
      ['Interés', lead.interest || '—'],
      ['Presupuesto', lead.budget || '—'],
      ['Unidad', lead.unit || '—'],
      ['Tiempo', lead.timing || '—'],
      ['WhatsApp', lead.phone || '—']
    ];
    summaryCard.innerHTML = rows.map(([a,b]) => `<div class="summary-row"><span>${a}</span><strong>${b}</strong></div>`).join('');
  }

  function showThankyou(data = null){
    renderLeadSummary(data);
    if(landingView && thankyouView){
      landingView.hidden = true;
      thankyouView.hidden = false;
      document.documentElement.dataset.view = 'thankyou';
      scrollTo({top:0, behavior:'smooth'});
      fireConfetti();
    }
  }

  function showLanding(){
    if(thankyouView && landingView){
      thankyouView.hidden = true;
      landingView.hidden = false;
      document.documentElement.dataset.view = 'landing';
      if(location.hash === '#gracias') history.pushState(null, '', location.pathname + location.search);
      setTimeout(onScroll, 50);
    }else{
      window.location.href = 'index.html';
    }
  }

  $('#backToLanding')?.addEventListener('click', showLanding);

  if(isThankyouPage){
    renderLeadSummary();
    requestAnimationFrame(() => setTimeout(fireConfetti, 220));
  }else if(landingView && thankyouView){
    addEventListener('hashchange', () => { location.hash === '#gracias' ? showThankyou() : showLanding(); });
    if(location.hash === '#gracias') showThankyou();
  }

  // Magnetic buttons
  if(!coarse && !prefersReduced){
    $$('.magnetic').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width/2) * .3;
        const y = (e.clientY - r.top - r.height/2) * .4;
        el.style.transform = `translate3d(${x}px,${y}px,0)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }

  // Confetti burst (thank-you)
  function fireConfetti(){
    const canvas = $('#confettiCanvas');
    if(!canvas || prefersReduced) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
    canvas.classList.add('is-live');
    const colors = ['#99d9d9','#54565a','#98989a','#ffffff','#111315'];
    const N = 150;
    const parts = Array.from({length:N}, () => ({
      x: innerWidth/2 * dpr, y: innerHeight*0.34 * dpr,
      vx: (Math.random()-.5)*16*dpr, vy: (Math.random()*-15-4)*dpr,
      g: (Math.random()*.3+.45)*dpr,
      s: (Math.random()*7+4)*dpr, rot: Math.random()*Math.PI, vr:(Math.random()-.5)*.3,
      c: colors[Math.floor(Math.random()*colors.length)], life: 0, max: 120+Math.random()*60
    }));
    let frame = 0;
    function tick(){
      ctx.clearRect(0,0,canvas.width,canvas.height);
      let alive = false;
      parts.forEach(p => {
        if(p.life > p.max) return;
        alive = true;
        p.life++; p.vy += p.g; p.x += p.vx; p.y += p.vy; p.vx *= .99; p.rot += p.vr;
        const a = Math.max(0, 1 - p.life/p.max);
        ctx.save(); ctx.globalAlpha = a; ctx.translate(p.x,p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.c; ctx.fillRect(-p.s/2,-p.s/2,p.s,p.s*0.6); ctx.restore();
      });
      frame++;
      if(alive && frame < 260) requestAnimationFrame(tick);
      else { ctx.clearRect(0,0,canvas.width,canvas.height); canvas.classList.remove('is-live'); }
    }
    tick();
  }
})();

document.querySelectorAll('.video-slot').forEach((slot) => {
  const video = slot.querySelector('video');
  const playBtn = slot.querySelector('.video-play-btn');

  if (!video || !playBtn) return;

  playBtn.addEventListener('click', () => {
    video.play();
    video.setAttribute('controls', 'controls');
    slot.classList.add('is-playing');
  });

  video.addEventListener('pause', () => {
    if (!video.ended) {
      slot.classList.remove('is-playing');
    }
  });

  video.addEventListener('ended', () => {
    slot.classList.remove('is-playing');
    video.removeAttribute('controls');
  });
});

/* =========================================================
   SOURCE: levitat-hero(1).js
   ========================================================= */

/* Levitat — Hero Journey scroll controller (Bentley-style) */
(function(){
  const sec = document.querySelector('.hero-journey');
  if(!sec) return;
  const scenes  = [...sec.querySelectorAll('.hj-scene')];
  const caps    = [...sec.querySelectorAll('.hj-cap')];
  const navBtns = [...sec.querySelectorAll('.hj-nav button')];
  const progBar = sec.querySelector('.hj-progress i');
  const N = scenes.length;
  const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  scenes.forEach(s=>{ if(s.dataset.pos) s.style.backgroundPosition = s.dataset.pos; });

  // Intro fade-in
  requestAnimationFrame(()=> setTimeout(()=> sec.classList.add('is-ready'), 60));

  if(reduce){
    caps[0] && caps[0].classList.add('is-active');
    navBtns[0] && navBtns[0].classList.add('is-active');
    return;
  }

  let active = -1;
  function render(){
    const total = sec.offsetHeight - innerHeight;
    const top = sec.getBoundingClientRect().top;
    const p = clamp(-top / Math.max(1, total), 0, 1);
    const idx = p * (N - 1);

    scenes.forEach((s,i)=>{
      const d = Math.abs(idx - i);
      s.style.opacity = clamp(1 - d, 0, 1).toFixed(3);
      // gentle ken-burns as a scene comes into focus
      const local = clamp(idx - i + 0.5, 0, 1);
      s.style.transform = `scale(${(1.04 + local * 0.07).toFixed(4)})`;
    });

    const near = clamp(Math.round(idx), 0, N - 1);
    if(near !== active){
      active = near;
      caps.forEach((c,i)=> c.classList.toggle('is-active', i === near));
      navBtns.forEach((b,i)=> b.classList.toggle('is-active', i === near));
    }
    if(progBar) progBar.style.transform = `scaleX(${p.toFixed(3)})`;
  }

  let ticking = false;
  addEventListener('scroll', ()=>{
    if(!ticking){ requestAnimationFrame(()=>{ render(); ticking = false; }); ticking = true; }
  }, {passive:true});
  addEventListener('resize', render);
  render();
  caps[0] && caps[0].classList.add('is-active');
  navBtns[0] && navBtns[0].classList.add('is-active');

  navBtns.forEach(b=> b.addEventListener('click', ()=>{
    const i = +b.dataset.go;
    const total = sec.offsetHeight - innerHeight;
    const targetTop = sec.offsetTop + (i/(N-1)) * total + 6;
    scrollTo({ top: targetTop, behavior: 'smooth' });
  }));
})();

/* =========================================================
   SOURCE: levitat-extra(1).js
   ========================================================= */

/* Levitat — Model carousel (tabs + slides + dots + autoplay) */
(function(){
  const root = document.getElementById('modelCarousel');
  if(!root) return;
  const tabs   = [...root.querySelectorAll('.mc-tab')];
  const tracks = [...root.querySelectorAll('.mc-track')];
  const panels = [...root.querySelectorAll('.mc-panel')];
  const prev   = root.querySelector('.mc-prev');
  const next   = root.querySelector('.mc-next');
  const curEl  = root.querySelector('.mc-cur');
  const totEl  = root.querySelector('.mc-total');
  const dotsEl = root.querySelector('.mc-dots');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let model = 'estudio';
  const index = { estudio:0, rec1:0 };
  let timer = null;

  function activeTrack(){ return tracks.find(t=> t.dataset.model === model); }
  function slides(){ return [...activeTrack().querySelectorAll('.mc-slide')]; }

  function buildDots(){
    dotsEl.innerHTML = '';
    slides().forEach((_,i)=>{
      const d = document.createElement('button');
      d.className = 'mc-dot' + (i===index[model]?' is-active':'');
      d.type = 'button';
      d.setAttribute('aria-label','Vista '+(i+1));
      d.addEventListener('click', ()=>{ go(i); restart(); });
      dotsEl.appendChild(d);
    });
  }

  function update(){
    const track = activeTrack();
    const n = slides().length;
    const i = index[model];
    track.style.transform = `translateX(-${i*100}%)`;
    if(curEl) curEl.textContent = i+1;
    if(totEl) totEl.textContent = n;
    [...dotsEl.children].forEach((d,di)=> d.classList.toggle('is-active', di===i));
  }

  function go(i){
    const n = slides().length;
    index[model] = (i+n)%n;
    update();
  }
  function step(dir){ go(index[model]+dir); }

  function switchModel(m){
    if(m===model) return;
    model = m;
    tabs.forEach(t=> t.classList.toggle('is-active', t.dataset.model===m));
    tracks.forEach(t=>{ const on = t.dataset.model===m; t.hidden = !on; t.classList.toggle('is-active', on); });
    panels.forEach(p=> p.hidden = p.dataset.model!==m);
    buildDots();
    update();
    restart();
  }

  function restart(){
    if(reduce) return;
    clearInterval(timer);
    timer = setInterval(()=> step(1), 5500);
  }

  tabs.forEach(t=> t.addEventListener('click', ()=> switchModel(t.dataset.model)));
  prev && prev.addEventListener('click', ()=>{ step(-1); restart(); });
  next && next.addEventListener('click', ()=>{ step(1); restart(); });
  root.addEventListener('mouseenter', ()=> clearInterval(timer));
  root.addEventListener('mouseleave', restart);

  // basic touch swipe
  let sx = null;
  const stage = root.querySelector('.mc-stage');
  stage.addEventListener('touchstart', e=>{ sx = e.touches[0].clientX; }, {passive:true});
  stage.addEventListener('touchend', e=>{
    if(sx===null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if(Math.abs(dx) > 45){ step(dx<0?1:-1); restart(); }
    sx = null;
  }, {passive:true});

  buildDots();
  update();
  restart();
})();
