(() => {
  const D = window.PORTFOLIO;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = !!window.gsap;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ================= 데이터로 화면 만들기 ================= */
  // skills
  $('#skillWall').innerHTML = D.skills.map((g) => `
    <div class="skill-row"><h3>${esc(g.group)}</h3><ul>${g.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('');

  // works list
  $('#worksList').innerHTML = D.projects.map((p, i) => `
    <li class="work" data-i="${i}">
      <div class="work__bg"></div>
      <button class="work__a" data-open="${i}" data-cursor="VIEW">
        <span class="work__no">${p.no}</span>
        <span class="work__title">${esc(p.title)}${p.no === '09' ? '<span class="work__team">TEAM</span>' : ''}<small>${esc(p.en)}</small></span>
        <span class="work__stack">${esc(p.stack)}</span>
        <span class="work__meta">${esc(p.period)}<br>${esc(p.people)}</span>
        <span class="work__arrow">→</span>
      </button>
    </li>`).join('');

  // hover preview images
  $('#previewInner').innerHTML = D.projects.map((p) => p.img
    ? `<img src="${p.img}" alt="" class="${p.tall ? 'tall' : ''}">`
    : `<div class="ph">TAG→IN</div>`).join('');

  // gallery cards
  $('#galleryTrack').insertAdjacentHTML('beforeend', D.projects.filter((p) => p.img).map((p) => `
    <figure class="gcard ${p.tall ? 'gcard--tall' : ''}" data-open="${D.projects.indexOf(p)}" data-cursor="OPEN">
      <div class="gcard__img"><img src="${p.img}" alt="${esc(p.title)} 화면" loading="lazy"></div>
      <figcaption class="gcard__cap"><span>${p.no}</span><b>${esc(p.title)}</b><span>${esc(p.en)}</span></figcaption>
    </figure>`).join(''));

  // pipeline
  $('#pipeNodes').innerHTML = D.pipeline.map((n) => `<li class="pnode"><em>${n.tag}</em><b>${esc(n.name)}</b><p>${esc(n.d)}</p></li>`).join('');
  $('#pipePoints').innerHTML = D.pipelinePoints.map(([t, d]) => `<div><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('');

  // records
  $('#recordCards').innerHTML = D.records.gallery.map((r) => `
    <figure class="rcard"><div class="rcard__in">
      <div class="rcard__img"><img src="${r.img}" alt="${esc(r.t)}" loading="lazy"></div>
      <figcaption class="rcard__cap">${esc(r.t)}<span>${esc(r.d)}</span></figcaption>
    </div></figure>`).join('');
  const row = ([y, n, o, x]) => `<li><span class="y">${esc(y)}</span><span class="n">${esc(n)}<small>${esc(o)}</small></span><span class="x">${esc(x)}</span></li>`;
  $('#actTable').innerHTML = D.records.activities.map(row).join('');
  $('#certTable').innerHTML = D.records.certs.map(row).join('');

  /* ================= 텍스트 유틸 ================= */
  $$('.split').forEach((el) => {
    el.innerHTML = [...el.textContent].map((c) => `<span class="ch">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('');
  });
  $$('.reveal-words').forEach((el) => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w">${esc(w)}</span>`).join(' ');
  });
  $$('[data-roll]').forEach((el) => {
    el.dataset.text = el.textContent;
    el.innerHTML = `<span class="r">${esc(el.textContent)}</span>`;
  });

  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*/<>';
  function scramble(el, text, dur = 700) {
    cancelAnimationFrame(el._scr);
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur);
      el.textContent = [...text].map((c, i) => (c === ' ' || i < p * text.length) ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]).join('');
      if (p < 1) el._scr = requestAnimationFrame(tick);
    };
    el._scr = requestAnimationFrame(tick);
  }

  /* ================= 시계 ================= */
  const fmt = (o) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', ...o }).format(new Date());
  const clock = () => { $('#clock').textContent = fmt({ second: '2-digit' }); $('#clock2').textContent = fmt({}); };
  clock(); setInterval(clock, 1000);

  /* ================= 커서 ================= */
  const cur = $('.cursor'), ring = $('.cursor__ring'), dot = $('.cursor__dot'), clabel = $('.cursor__label');
  const mouse = { x: innerWidth / 2, y: innerHeight / 2 }, rp = { ...mouse };
  addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  (function loop() {
    rp.x += (mouse.x - rp.x) * .16; rp.y += (mouse.y - rp.y) * .16;
    dot.style.transform = `translate(${mouse.x}px,${mouse.y}px)`;
    ring.style.transform = `translate(${rp.x}px,${rp.y}px)`;
    requestAnimationFrame(loop);
  })();
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('[data-cursor]');
    if (t) { clabel.textContent = t.dataset.cursor; cur.classList.add('is-hover'); }
  });
  document.addEventListener('pointerout', (e) => {
    const t = e.target.closest('[data-cursor]');
    if (t && !t.contains(e.relatedTarget)) cur.classList.remove('is-hover');
  });

  /* ================= GSAP 없을 때(오프라인) 최소 동작 ================= */
  if (!hasGsap) {
    $('#gate').remove(); document.body.classList.remove('is-locked');
    $$('.about__big .w').forEach((w) => (w.style.opacity = 1));
    $$('[data-count]').forEach((b) => (b.textContent = b.dataset.count));
    setupRain(); setupModal(null);
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  const lenis = window.Lenis ? new Lenis({ lerp: .09, wheelMultiplier: 1 }) : null;
  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  const scrollTo = (target) => lenis ? lenis.scrollTo(target, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) }) : document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    if (document.body.classList.contains('menu-open')) toggleMenu(false);
    scrollTo(a.getAttribute('href') === '#top' ? 0 : a.getAttribute('href'));
  });

  /* ================= 게이트(인트로) ================= */
  const gateBlob = createBlob($('#gateBlob'), { scale: .55 });
  gateBlob.start();
  const heroChars = $$('.hero__title .ch');
  gsap.set(heroChars, { yPercent: 115 });
  gsap.set(['.hero__meta', '.hero__bottom', '.hdr'], { autoAlpha: 0, y: 20 });
  gsap.set('.hero__pill, .hero .hero__dot', { scale: 0 });
  gsap.set('.hero__portrait', { clipPath: 'inset(100% 0% 0% 0%)' });

  (function preload() {
    const srcs = [...new Set($$('img').map((i) => i.getAttribute('src')))];
    let done = 0;
    const prog = { v: 0 };
    const count = $('#gateCount');
    const bump = () => {
      done++;
      gsap.to(prog, { v: (done / (srcs.length + 1)) * 100, duration: .6, ease: 'power2.out', onUpdate: () => (count.textContent = String(Math.round(prog.v)).padStart(3, '0')) });
    };
    const imgs = srcs.map((s) => new Promise((res) => { const im = new Image(); im.onload = im.onerror = () => { bump(); res(); }; im.src = s; }));
    const minTime = new Promise((r) => setTimeout(r, 1400));
    Promise.all([...imgs, document.fonts.ready.then(bump), minTime]).then(() => {
      gsap.to(prog, { v: 100, duration: .4, onUpdate: () => (count.textContent = String(Math.round(prog.v)).padStart(3, '0')) });
      const btn = $('#enter'); btn.disabled = false;
      btn.setAttribute('data-cursor', 'ENTER');
      scramble(btn.firstElementChild, 'CLICK TO ENTER', 900);
    });
  })();
  scramble($('.gate__title'), $('.gate__title').textContent, 1600);
  $('#enter').addEventListener('mouseenter', () => (gateBlob.boost = 1));
  $('#enter').addEventListener('mouseleave', () => (gateBlob.boost = 0));

  let entered = false;
  function enter() {
    if (entered || $('#enter').disabled) return;
    entered = true;
    cur.classList.remove('is-hover');
    const tl = gsap.timeline();
    tl.to('.gate__center, .gate__top, .gate__bottom', { autoAlpha: 0, y: -30, duration: .5, ease: 'power3.in' })
      .to('#gate', { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.1, ease: 'expo.inOut' }, '-=.1')
      .add(() => {
        gateBlob.stop(); $('#gate').remove();
        document.body.classList.remove('is-locked');
        lenis && lenis.start();
        ScrollTrigger.refresh();
      })
      .to(heroChars, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: .022 }, '-=.75')
      .to('.hero__portrait', { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' }, '<.1')
      .to('.hero__pill, .hero .hero__dot', { scale: 1, duration: .8, ease: 'back.out(3)' }, '-=.8')
      .to(['.hdr', '.hero__meta', '.hero__bottom'], { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out', stagger: .08 }, '-=1')
      .add(() => $$('[data-count]').forEach((b) => gsap.to({ v: 0 }, { v: +b.dataset.count, duration: 1.6, ease: 'power3.out', onUpdate() { b.textContent = Math.round(this.targets()[0].v); } })), '-=.8');
  }
  $('#enter').addEventListener('click', enter);
  addEventListener('keydown', (e) => { if (e.key === 'Enter') enter(); });

  /* ================= 헤더 / 메뉴 ================= */
  const curName = $('#curName'), curIdx = $('#curIdx');
  $$('[data-name]').forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec, start: 'top 50%', end: 'bottom 50%',
      onToggle: (s) => { if (s.isActive) { scramble(curName, sec.dataset.name, 500); curIdx.textContent = sec.dataset.idx; } },
    });
  });

  const menu = $('#menu');
  function toggleMenu(open) {
    document.body.classList.toggle('menu-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    if (open) {
      lenis && lenis.stop();
      gsap.set(menu, { visibility: 'visible' });
      gsap.fromTo(menu, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .9, ease: 'expo.inOut' });
      gsap.fromTo('.menu__list a', { yPercent: 110 }, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: .05, delay: .35 });
      gsap.fromTo('.menu__foot', { autoAlpha: 0 }, { autoAlpha: 1, delay: .7 });
    } else {
      lenis && lenis.start();
      gsap.to(menu, { clipPath: 'inset(100% 0% 0% 0%)', duration: .8, ease: 'expo.inOut', onComplete: () => gsap.set(menu, { visibility: 'hidden' }) });
    }
  }
  $('#menuBtn').addEventListener('click', () => toggleMenu(!document.body.classList.contains('menu-open')));

  /* ================= HERO 스크롤 ================= */
  const portraitImg = $('.hero__portrait img');
  gsap.set(portraitImg, { '--b': '14px', '--g': 1 });
  portraitImg.style.filter = 'grayscale(var(--g)) contrast(1.08) blur(var(--b))';
  gsap.to(portraitImg, { '--b': '0px', scale: 1.02, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__portrait', { yPercent: -35, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  $('.hero__portrait').addEventListener('mouseenter', () => gsap.to(portraitImg, { '--g': 0, duration: .8 }));
  $('.hero__portrait').addEventListener('mouseleave', () => gsap.to(portraitImg, { '--g': 1, duration: .8 }));
  $$('.hero__title .line').forEach((l, i) => {
    gsap.to(l, { xPercent: (i % 2 ? 1 : -1) * 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  });

  /* ================= 마키 (스크롤 방향/속도에 반응) ================= */
  const mq = $('#marquee');
  mq.innerHTML += mq.innerHTML;
  const mqTween = gsap.to(mq, { xPercent: -50, duration: 22, ease: 'none', repeat: -1 });
  let mqDir = 1;
  if (lenis) lenis.on('scroll', ({ velocity, direction }) => {
    if (direction) mqDir = direction;
    gsap.to(mqTween, { timeScale: mqDir * (1 + Math.min(Math.abs(velocity), 40) * .2), duration: .2, overwrite: true });
    gsap.to(mqTween, { timeScale: mqDir, duration: 1.2, delay: .2 });
  });

  /* ================= 제목 / 단어 등장 ================= */
  $$('.big-title, .contact__title').forEach((t) => {
    gsap.from($$('.ch', t), { yPercent: 115, rotate: 6, duration: 1.2, ease: 'expo.out', stagger: .03, scrollTrigger: { trigger: t, start: 'top 85%' } });
  });
  $$('.reveal-words').forEach((el) => {
    gsap.to($$('.w', el), { opacity: 1, ease: 'none', stagger: .1, scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 55%', scrub: true } });
  });
  $$('.fade-up').forEach((el) => gsap.from(el, { y: 50, autoAlpha: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
  $$('mark').forEach((m) => ScrollTrigger.create({ trigger: m, start: 'top 80%', onEnter: () => m.classList.add('on') }));
  $$('.skill-row').forEach((r) => gsap.from($$('li', r), { yPercent: 60, autoAlpha: 0, duration: .9, ease: 'expo.out', stagger: .05, scrollTrigger: { trigger: r, start: 'top 88%' } }));
  gsap.from('.work', { y: 40, autoAlpha: 0, duration: .9, ease: 'power3.out', stagger: .06, scrollTrigger: { trigger: '.works__list', start: 'top 85%' } });
  gsap.from('.rcard', { y: 80, autoAlpha: 0, duration: 1.1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: '.records__cards', start: 'top 85%' } });
  gsap.from('.rtable li', { x: -30, autoAlpha: 0, duration: .8, ease: 'power3.out', stagger: .06, scrollTrigger: { trigger: '.records__tables', start: 'top 85%' } });

  /* ================= WORKS 미리보기 ================= */
  const preview = $('#preview'), pimgs = [...$('#previewInner').children];
  const pp = { x: 0, y: 0, tx: 0, ty: 0, r: 0 };
  if (fine) {
    (function ploop() {
      const dx = mouse.x - pp.x;
      pp.x += dx * .12; pp.y += (mouse.y - pp.y) * .12;
      pp.r += (Math.max(-12, Math.min(12, dx * .06)) - pp.r) * .1;
      preview.style.transform = `translate(${pp.x}px,${pp.y}px) rotate(${pp.r}deg)`;
      requestAnimationFrame(ploop);
    })();
    $$('.work').forEach((w) => {
      w.addEventListener('mouseenter', () => {
        pimgs.forEach((im, i) => im.classList.toggle('on', i === +w.dataset.i));
        preview.classList.add('on');
      });
      w.addEventListener('mouseleave', () => preview.classList.remove('on'));
    });
  }

  /* ================= GALLERY 가로 스크롤 ================= */
  const track = $('#galleryTrack');
  const dist = () => track.scrollWidth - innerWidth;
  const galTween = gsap.to(track, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: { trigger: '.gallery', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .6, invalidateOnRefresh: true, refreshPriority: 2,
      onUpdate: (s) => gsap.set('#galleryBar', { scaleX: s.progress }) },
  });
  $$('.gcard__img img').forEach((img) => {
    gsap.fromTo(img, { xPercent: -8 }, { xPercent: 8, ease: 'none', scrollTrigger: { trigger: img.parentElement, containerAnimation: galTween, start: 'left right', end: 'right left', scrub: true } });
  });
  const skewTo = gsap.quickTo('.gcard__img', 'skewX', { duration: .5, ease: 'power3' });
  if (lenis) lenis.on('scroll', ({ velocity }) => skewTo(Math.max(-8, Math.min(8, -velocity * .25))));

  /* ================= LAB: 파이프라인 ================= */
  const nodes = $$('.pnode'), token = $('#pipeToken'), fill = $('#pipeFill'), rail = $('.pipe__rail'), pline = $('.pipe__line');
  let dots = [];
  const measure = () => {
    const rb = rail.getBoundingClientRect();
    dots = nodes.map((n) => n.getBoundingClientRect().left - rb.left + 6);
    pline.style.left = dots[0] + 'px';
    pline.style.right = 'auto';
    pline.style.width = (dots[dots.length - 1] - dots[0]) + 'px';
  };
  const setPipe = (p) => {
    if (!dots.length) measure();
    const f = p * (dots.length - 1), i = Math.min(dots.length - 2, Math.floor(f)), k = f - i;
    const x = dots[i] + (dots[i + 1] - dots[i]) * k;
    token.style.transform = `translateX(${x}px) scale(${1 + Math.sin(k * Math.PI) * .25})`;
    fill.style.transform = `scaleX(${p})`;
    nodes.forEach((n, j) => n.classList.toggle('on', j <= f + .05));
    token.firstElementChild.textContent = p > .99 ? '▶ uploaded!' : ['clip.mp4', 'job.json', 'short.mp4', 'meta ✓', 'queue/', 'Actions'][Math.round(f)];
  };
  ScrollTrigger.create({
    trigger: '.pipe__pin', start: 'top top', end: '+=160%', pin: true, scrub: true, refreshPriority: 1,
    onRefresh: () => { measure(); },
    onUpdate: (s) => setPipe(s.progress),
  });
  gsap.from('.pipe__points div', { y: 40, autoAlpha: 0, stagger: .08, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '.pipe__points', start: 'top 95%' } });
  addEventListener('resize', measure);
  setPipe(0);

  /* ================= RECORDS 틸트 ================= */
  $$('.rcard').forEach((c) => {
    const inn = $('.rcard__in', c);
    c.addEventListener('pointermove', (e) => {
      const b = c.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
      inn.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 16}deg) translateZ(10px)`;
    });
    c.addEventListener('pointerleave', () => (inn.style.transform = ''));
  });

  /* ================= CONTACT ================= */
  const footBlob = createBlob($('#footBlob'), { tint: .85, scale: .5 });
  ScrollTrigger.create({ trigger: '.contact', start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? footBlob.start() : footBlob.stop()) });
  $$('.magnet').forEach((m) => {
    const xTo = gsap.quickTo(m, 'x', { duration: .6, ease: 'power3' }), yTo = gsap.quickTo(m, 'y', { duration: .6, ease: 'power3' });
    m.addEventListener('pointermove', (e) => {
      const b = m.getBoundingClientRect();
      xTo((e.clientX - b.left - b.width / 2) * .35); yTo((e.clientY - b.top - b.height / 2) * .35);
    });
    m.addEventListener('pointerleave', () => { gsap.to(m, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, .4)' }); });
  });

  setupRain();
  setupModal(lenis);
  addEventListener('load', () => ScrollTrigger.refresh());

  /* ================= LAB: 우천 취소 계산기 ================= */
  function setupRain() {
    const inRain = $('#inRain'), inPop = $('#inPop'), chips = $$('#inCode button');
    const vRain = $('#vRain'), vPop = $('#vPop'), num = $('#riskNum'), state = $('#riskState'), formula = $('#riskFormula'), box = $('#rain');
    let code = 500, shown = { v: 0 }, risk = 0;

    // PDF에 공개된 계산식. 10mm/h 이상 = 100점 외의 구간 점수는 시연용 근사값
    function calculateCancelRisk(rain3h, pop, code) {
      const hour_Rain = rain3h / 3;
      let rainScore = 0, bonusScore = 0;
      if (hour_Rain >= 10) rainScore = 100;
      else if (hour_Rain >= 5) rainScore = 75;
      else if (hour_Rain >= 2) rainScore = 45;
      else if (hour_Rain >= .5) rainScore = 20;
      if (code >= 200 && code < 300) bonusScore += 20;
      if (code >= 502 && code <= 504) bonusScore += 15;
      const totalScore = (rainScore * 0.8) + (pop * 0.2) + bonusScore;
      return { rainScore, bonusScore, total: Math.min(Math.max(Math.round(totalScore), 0), 100), hour_Rain };
    }
    function update() {
      const r = +inRain.value, p = +inPop.value;
      vRain.textContent = r; vPop.textContent = p;
      const res = calculateCancelRisk(r, p, code);
      risk = res.total;
      if (window.gsap) gsap.to(shown, { v: risk, duration: .8, ease: 'power3.out', onUpdate: () => (num.textContent = Math.round(shown.v)) });
      else num.textContent = risk;
      box.classList.toggle('is-mid', risk >= 40 && risk < 70);
      box.classList.toggle('is-high', risk >= 70);
      state.textContent = risk >= 70 ? '☔ 우천 취소 유력' : risk >= 40 ? '⛅ 취소 가능성 있음 — 우산 챙기기' : '⚾ 플레이볼! 경기 진행 예상';
      formula.innerHTML = `시간당 강수량 <b>${res.hour_Rain.toFixed(1)}mm</b> → rainScore <b>${res.rainScore}</b><br>(${res.rainScore} × 0.8) + (${p} × 0.2) + bonus <b>${res.bonusScore}</b> = <b>${risk}</b>`;
    }
    inRain.addEventListener('input', update); inPop.addEventListener('input', update);
    chips.forEach((c) => c.addEventListener('click', () => { chips.forEach((x) => x.classList.toggle('on', x === c)); code = +c.dataset.code; update(); }));
    update();

    // 비 내리는 캔버스
    const cv = $('#rainCanvas'), ctx = cv.getContext('2d');
    let W = 0, H = 0, drops = [], splashes = [], flash = 0, visible = false, raf = 0;
    const size = () => { const dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener('resize', size);
    const mk = () => ({ x: Math.random() * (W + 200) - 100, y: -Math.random() * H, l: 10 + Math.random() * 22, v: 9 + Math.random() * 9 });
    function draw() {
      const target = Math.round(risk * 3.2);
      while (drops.length < target) drops.push(mk());
      if (drops.length > target) drops.length = target;
      ctx.clearRect(0, 0, W, H);
      if (code >= 200 && code < 300 && Math.random() < .006) flash = 1;
      if (flash > 0) { ctx.fillStyle = `rgba(236,235,230,${flash * .25})`; ctx.fillRect(0, 0, W, H); flash -= .05; }
      const wind = 1.6 + risk / 40;
      ctx.strokeStyle = risk >= 70 ? 'rgba(255,120,80,.55)' : 'rgba(200,210,220,.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const d of drops) {
        d.y += d.v; d.x += wind;
        ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - wind * 1.6, d.y - d.l);
        if (d.y > H) { if (Math.random() < .3) splashes.push({ x: d.x, y: H - 2, r: 0, a: .6 }); Object.assign(d, mk(), { y: -20 }); }
      }
      ctx.stroke();
      splashes = splashes.filter((s) => s.a > 0);
      for (const s of splashes) { s.r += 1.4; s.a -= .03; ctx.strokeStyle = `rgba(200,210,220,${s.a})`; ctx.beginPath(); ctx.ellipse(s.x, s.y, s.r * 2, s.r * .5, 0, 0, Math.PI * 2); ctx.stroke(); }
      if (visible) raf = requestAnimationFrame(draw);
    }
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(raf); if (visible) { size(); raf = requestAnimationFrame(draw); } }).observe(box);
  }

  /* ================= 프로젝트 상세 모달 ================= */
  function hl(src, lang) {
    const hashComment = ['py', 'yaml', 'docker'].includes(lang);
    const re = new RegExp([
      hashComment ? '(#.*$)' : '(\\/\\/.*$)',
      '("(?:[^"\\\\\\n]|\\\\.)*"|\'(?:[^\'\\\\\\n]|\\\\.)*\'|`[^`]*`)',
      '\\b(const|let|var|if|else|return|export|function|try|finally|await|async|throw|new|typeof|as|FROM|WORKDIR|COPY|ENV|EXPOSE|CMD|except|raise|in|or|and|continue|on|push|schedule|run|env|concurrency)\\b',
      '\\b(\\d+(?:\\.\\d+)?)\\b',
    ].join('|'), 'gm');
    let out = '', last = 0, m;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index));
      const cls = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'k' : 'n';
      out += `<span class="tk-${cls}">${esc(m[0])}</span>`;
      last = re.lastIndex;
    }
    return out + esc(src.slice(last));
  }

  function renderProject(i) {
    const p = D.projects[i], next = D.projects[(i + 1) % D.projects.length];
    const meta = [['개발 언어', p.lang], ['개발 인원', p.people], ['개발 기간', p.period]];
    let h = `
      <header class="m-hero m-anim">
        <div><span class="tag">PROJECT ${p.no}${p.team ? ' · TEAM' : ''}</span><h2 class="m-title" style="margin-top:18px">${esc(p.fullTitle || p.title)}</h2><p class="m-en">${esc(p.en)}</p></div>
        <div class="m-no">${p.no}</div>
      </header>
      ${p.img ? `<figure class="m-shot m-anim ${p.tall ? 'm-shot--tall' : ''}"><img src="${p.img}" alt="${esc(p.title)} 화면"></figure>` : '<div style="height:40px"></div>'}
      <dl class="m-grid m-anim">
        ${meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}
        <div class="wide"><dt>서비스 목적</dt><dd>${esc(p.purpose)}</dd></div>
        <div class="wide"><dt>핵심 역량</dt><dd><div class="m-chips">${p.core.map((c) => `<span>${esc(c)}</span>`).join('')}</div></dd></div>
        ${p.role ? `<div class="wide"><dt>내 담당</dt><dd>${esc(p.role)}</dd></div>` : ''}
        ${p.links.length ? `<div class="wide"><dt>LINKS</dt><dd><div class="m-links">${p.links.map((l) => l.href
          ? `<a href="${l.href}" target="_blank" rel="noopener" data-cursor="OPEN"><em>${l.label}</em>${esc(l.text)} ↗</a>`
          : `<span><em>${l.label}</em>${esc(l.text)}</span>`).join('')}</div></dd></div>` : ''}
      </dl>`;

    if (p.deploy) {
      const d = p.deploy;
      h += `<section class="m-sec m-anim"><h3>Deployment <small>${esc(d.title)}</small></h3>`;
      if (d.flows) {
        h += `<div class="m-flow">${d.flows.map((f) => `<div class="m-flow__row"><em>${f.label}</em><div class="m-flow__nodes">${f.nodes.map(([n, s]) => `<div class="m-flow__n"><b>${esc(n)}</b>${s ? `<span>${esc(s)}</span>` : ''}</div>`).join('<span class="m-flow__arrow">→</span>')}</div></div>`).join('')}</div>`;
        h += `<p class="m-note">${esc(d.note)}</p>`;
      }
      if (d.arch) {
        const a = d.arch;
        h += `<div class="m-arch">
          <div class="m-arch__top"><b>${esc(a.top[0])}</b><p>${esc(a.top[1])}</p></div>
          ${[a.left, a.right].map((b) => `<div class="m-arch__box"><span class="via">${esc(b[4])}</span><b>${esc(b[0])}</b><span class="u">${esc(b[1])}</span><p>${esc(b[2])}<br>${esc(b[3])}</p></div>`).join('')}
        </div>`;
      }
      h += `<ol class="m-steps">${d.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol><p class="m-commit" style="margin-top:14px">commit ${esc(d.commits)}</p>`;
      if (d.settings) h += `<div class="m-kv"><div><b>Cloudflare Pages 설정</b><dl>${d.settings.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></div><div><b>트레이드오프</b>${esc(d.tradeoff)}</div></div>`;
      h += `</section>`;
    }

    if (p.pipeline) {
      h += `<section class="m-sec m-anim"><h3>Pipeline <small>클립 한 개가 유튜브 쇼츠로 올라가기까지</small></h3>
        <div class="m-flow"><div class="m-flow__row" style="grid-template-columns:1fr"><div class="m-flow__nodes">${D.pipeline.map((n) => `<div class="m-flow__n"><span style="color:var(--accent);font-weight:700;font-size:11px;letter-spacing:.1em">${n.tag}</span><b>${esc(n.name)}</b><span>${esc(n.d)}</span></div>`).join('<span class="m-flow__arrow">→</span>')}</div></div></div>
        <ol class="m-steps">${D.pipelinePoints.map(([t, d]) => `<li><span><b>${esc(t)}</b> — ${esc(d)}</span></li>`).join('')}</ol></section>`;
    }

    if (p.trouble) {
      h += `<section class="m-sec m-anim"><h3>Troubleshooting <small>문제 해결 기록</small></h3><div class="m-trouble">${p.trouble.map((t, j) => `
        <div class="m-tr ${j === 0 ? 'open' : ''}">
          <button class="m-tr__q" data-cursor="${j === 0 ? 'CLOSE' : 'OPEN'}"><em>0${j + 1}</em>${esc(t.t)}<i>+</i></button>
          <div class="m-tr__a"><div>
            <div class="m-pcs"><div><b>문제</b><p>${esc(t.p)}</p></div><div><b>원인</b><p>${esc(t.c)}</p></div><div><b>해결</b><p>${esc(t.s)}</p></div></div>
            <p class="m-commit">${/^[0-9a-f]{7}$/.test(t.commit) ? 'commit ' : ''}${esc(t.commit)}</p>
          </div></div>
        </div>`).join('')}</div></section>`;
    }

    if (p.code) {
      h += `<section class="m-sec m-anim"><h3>Code <small>핵심 코드</small></h3>${p.code.map((c) => `<div class="m-code"><div class="m-code__f">${esc(c.file)}</div><pre><code>${hl(c.src, c.lang)}</code></pre></div>`).join('')}</section>`;
    }

    h += `<button class="m-next" data-next="${(i + 1) % D.projects.length}" data-cursor="NEXT"><span><small>NEXT PROJECT — ${next.no}</small><b>${esc(next.title)}</b></span><i>→</i></button>`;
    return h;
  }

  function setupModal(lenis) {
    const modal = $('#modal'), sheet = $('.modal__sheet'), body = $('#modalBody');
    function open(i) {
      body.innerHTML = renderProject(i);
      sheet.scrollTop = 0;
      modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false');
      lenis && lenis.stop();
      cur.classList.remove('is-hover');
      if (window.gsap) gsap.fromTo($$('.m-anim', body), { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, ease: 'expo.out', stagger: .07, delay: .35 });
    }
    function close() {
      modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true');
      lenis && lenis.start();
    }
    document.addEventListener('click', (e) => {
      const o = e.target.closest('[data-open]');
      if (o) return open(+o.dataset.open);
      if (e.target.closest('[data-close]')) return close();
      const n = e.target.closest('[data-next]');
      if (n) {
        if (window.gsap) gsap.to(sheet, { scrollTop: 0, duration: .5, ease: 'power2.inOut', onComplete: () => open(+n.dataset.next) });
        else open(+n.dataset.next);
        return;
      }
      const q = e.target.closest('.m-tr__q');
      if (q) { const tr = q.parentElement; tr.classList.toggle('open'); q.dataset.cursor = tr.classList.contains('open') ? 'CLOSE' : 'OPEN'; clabel.textContent = q.dataset.cursor; }
    });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('open')) close(); });
  }
})();
