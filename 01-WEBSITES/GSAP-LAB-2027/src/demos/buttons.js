import gsap from 'gsap';

export const buttonDemos = [
  {
    id: 'magnetic-button',
    title: 'Magnetic Button',
    category: 'buttons',
    plugin: 'GSAP quickTo',
    difficulty: 'Średni',
    duration: 'interakcja / 1.6s',
    description: 'Przycisk przyciągany do kursora za pomocą gsap.quickTo z paralaksą wewnętrznej etykiety. Działa na hover i automatycznie przy kliknięciu Play.',
    tags: ['magnetic', 'button', 'quickTo', 'cursor'],
    code: `const xTo = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3.out' });
const yTo = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3.out' });
zone.addEventListener('pointermove', (e) => {
  const r = zone.getBoundingClientRect();
  xTo((e.clientX - r.left - r.width / 2) * 0.35);
  yTo((e.clientY - r.top - r.height / 2) * 0.35);
});
zone.addEventListener('pointerleave', () => { xTo(0); yTo(0); });`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-interactive" data-role="zone">
          <button type="button" class="d-mag-btn" data-role="btn"><span>Przesuń kursor</span></button>
        </div>`;
      const zone = stage.querySelector('[data-role="zone"]');
      const btn = stage.querySelector('[data-role="btn"]');
      const label = btn.querySelector('span');
      const bx = gsap.quickTo(btn, 'x', { duration: 0.38, ease: 'power3.out' });
      const by = gsap.quickTo(btn, 'y', { duration: 0.38, ease: 'power3.out' });
      const lx = gsap.quickTo(label, 'x', { duration: 0.38, ease: 'power3.out' });
      const ly = gsap.quickTo(label, 'y', { duration: 0.38, ease: 'power3.out' });
      zone.addEventListener('pointermove', (e) => {
        const r = zone.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * 0.38;
        const dy = (e.clientY - r.top - r.height / 2) * 0.38;
        bx(dx); by(dy); lx(dx * 0.32); ly(dy * 0.32);
      });
      zone.addEventListener('pointerleave', () => {
        bx(0); by(0); lx(0); ly(0);
      });
    },
    play(stage) {
      const btn = stage.querySelector('[data-role="btn"]');
      const label = btn.querySelector('span');
      return gsap.timeline()
        .to(btn, { x: 34, y: -14, duration: 0.35, ease: 'power2.out' })
        .to(label, { x: 9, y: -4, duration: 0.35, ease: 'power2.out' }, '<')
        .to(btn, { x: -32, y: 12, duration: 0.42, ease: 'power2.inOut' })
        .to(label, { x: -8, y: 4, duration: 0.42, ease: 'power2.inOut' }, '<')
        .to([btn, label], { x: 0, y: 0, duration: 0.65, ease: 'elastic.out(1, 0.5)' });
    },
  },
  {
    id: 'cursor-spotlight',
    title: 'Cursor Spotlight Card',
    category: 'buttons',
    plugin: 'GSAP quickTo',
    difficulty: 'Łatwy',
    duration: 'interakcja / 1.8s',
    description: 'Dynamiczny reflektor podążający za kursorem za pomocą gsap.quickTo i zmiennych CSS. Play prezentuje pełny przelot światła.',
    tags: ['spotlight', 'cursor', 'glow', 'card'],
    code: `const sx = gsap.quickTo(spot, 'x', { duration: 0.25, ease: 'power3.out' });
const sy = gsap.quickTo(spot, 'y', { duration: 0.25, ease: 'power3.out' });
card.addEventListener('pointermove', (e) => {
  const r = card.getBoundingClientRect();
  sx(e.clientX - r.left); sy(e.clientY - r.top);
});`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-spotlight-card" data-role="card">
          <div class="d-spot-glow" data-role="spot"></div>
          <div class="d-spot-content">
            <small>CURSOR TRACK</small>
            <strong>Spotlight Surface</strong>
          </div>
        </div>`;
      const card = stage.querySelector('[data-role="card"]');
      const spot = stage.querySelector('[data-role="spot"]');
      const sx = gsap.quickTo(spot, 'x', { duration: 0.28, ease: 'power3.out' });
      const sy = gsap.quickTo(spot, 'y', { duration: 0.28, ease: 'power3.out' });
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        sx(e.clientX - r.left);
        sy(e.clientY - r.top);
      });
    },
    play(stage) {
      const spot = stage.querySelector('[data-role="spot"]');
      const card = stage.querySelector('[data-role="card"]');
      const w = card.clientWidth || 240;
      const h = card.clientHeight || 130;
      return gsap.timeline()
        .fromTo(spot, { x: w * 0.15, y: h * 0.2, opacity: 0.9 }, { x: w * 0.85, y: h * 0.35, duration: 0.65, ease: 'sine.inOut' })
        .to(spot, { x: w * 0.3, y: h * 0.8, duration: 0.65, ease: 'sine.inOut' })
        .to(spot, { x: w * 0.5, y: h * 0.5, duration: 0.55, ease: 'power2.out' });
    },
  },
  {
    id: 'cursor-trail-particles',
    title: 'Cursor Comet Trail',
    category: 'buttons',
    plugin: 'GSAP quickTo',
    difficulty: 'Średni',
    duration: '1.9s',
    description: '8 połączonych kulek tworzących ogon komety goniący kursor dzięki łańcuchowi opóźnień gsap.quickTo. Na Play leci po ósemce.',
    tags: ['cursor', 'trail', 'particles', 'smooth'],
    code: `dots.forEach((dot, i) => {
  const xTo = gsap.quickTo(dot, 'x', { duration: 0.12 + i * 0.05, ease: 'power3.out' });
  const yTo = gsap.quickTo(dot, 'y', { duration: 0.12 + i * 0.05, ease: 'power3.out' });
  zone.addEventListener('pointermove', (e) => { xTo(x); yTo(y); });
});`,
    renderStage(stage) {
      const dots = Array.from({ length: 8 }, (_, i) => {
        const size = Math.max(6, 20 - i * 1.8);
        return `<span class="d-trail-dot" style="width:${size}px;height:${size}px;opacity:${1 - i * 0.1}"></span>`;
      }).join('');
      stage.innerHTML = `<div class="d-trail-zone" data-role="zone">${dots}<span class="d-trail-hint">ruch kursora / Play</span></div>`;
      const zone = stage.querySelector('[data-role="zone"]');
      const nodes = stage.querySelectorAll('.d-trail-dot');
      const movers = [...nodes].map((dot, i) => ({
        x: gsap.quickTo(dot, 'x', { duration: 0.1 + i * 0.055, ease: 'power3.out' }),
        y: gsap.quickTo(dot, 'y', { duration: 0.1 + i * 0.055, ease: 'power3.out' }),
      }));
      zone.addEventListener('pointermove', (e) => {
        const r = zone.getBoundingClientRect();
        const tx = e.clientX - r.left - r.width / 2;
        const ty = e.clientY - r.top - r.height / 2;
        movers.forEach((m) => { m.x(tx); m.y(ty); });
      });
    },
    play(stage) {
      const nodes = stage.querySelectorAll('.d-trail-dot');
      const p = { t: 0 };
      return gsap.to(p, {
        t: Math.PI * 2,
        duration: 1.9,
        ease: 'none',
        onUpdate: () => {
          nodes.forEach((dot, i) => {
            const ph = p.t - i * 0.16;
            gsap.set(dot, {
              x: Math.sin(ph) * 82,
              y: Math.sin(ph * 2) * 32,
            });
          });
        },
      });
    },
  },
  {
    id: 'ripple-burst-button',
    title: 'Liquid Ripple CTA',
    category: 'buttons',
    plugin: 'GSAP Core',
    difficulty: 'Łatwy',
    duration: '1.1s',
    description: 'Przycisk CTA z rozlewającą się falą koloru spod punktu kliknięcia, subtelnym ugięciem (scale 0.95) i wysuwającą się strzałką.',
    tags: ['button', 'ripple', 'cta', 'click'],
    code: `gsap.timeline()
  .fromTo(btn, { scale: 0.95 }, { scale: 1, duration: 0.4, ease: 'back.out(2)' }, 0)
  .fromTo(wave, { scale: 0, opacity: 0.9 }, { scale: 4.5, opacity: 0, duration: 0.75, ease: 'power2.out' }, 0)
  .fromTo(arrow, { x: 0 }, { x: 6, duration: 0.25, yoyo: true, repeat: 1 }, 0.05);`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-interactive">
          <button type="button" class="d-ripple-btn" data-role="btn">
            <span class="d-ripple-wave" data-role="wave"></span>
            <span class="d-ripple-text">Launch Lab</span>
            <span class="d-ripple-arrow" data-role="arrow">→</span>
          </button>
        </div>`;
      const btn = stage.querySelector('[data-role="btn"]');
      const wave = stage.querySelector('[data-role="wave"]');
      const arrow = stage.querySelector('[data-role="arrow"]');
      btn.addEventListener('click', () => {
        gsap.fromTo(btn, { scale: 0.94 }, { scale: 1, duration: 0.35, ease: 'back.out(2)' });
        gsap.fromTo(wave, { scale: 0, opacity: 0.85 }, { scale: 4.6, opacity: 0, duration: 0.75, ease: 'power2.out' });
        gsap.fromTo(arrow, { x: 0 }, { x: 7, duration: 0.2, yoyo: true, repeat: 1 });
      });
    },
    play(stage) {
      const btn = stage.querySelector('[data-role="btn"]');
      const wave = stage.querySelector('[data-role="wave"]');
      const arrow = stage.querySelector('[data-role="arrow"]');
      return gsap.timeline()
        .fromTo(btn, { scale: 0.93 }, { scale: 1, duration: 0.4, ease: 'back.out(2)' }, 0)
        .fromTo(wave, { scale: 0, opacity: 0.9 }, { scale: 4.8, opacity: 0, duration: 0.82, ease: 'power2.out' }, 0)
        .fromTo(arrow, { x: 0 }, { x: 8, duration: 0.22, yoyo: true, repeat: 1, ease: 'power2.inOut' }, 0.08);
    },
  },
  {
    id: 'corner-bracket-hover',
    title: 'Targeting Reticle Button',
    category: 'buttons',
    plugin: 'GSAP Core',
    difficulty: 'Łatwy',
    duration: '1.3s',
    description: 'Narożne celowniki SVG rozszerzają się na zewnątrz z jednoczesnym przelotem promienia skanującego po etykiecie.',
    tags: ['button', 'hud', 'reticle', 'scan'],
    code: `gsap.timeline()
  .to(corners, { x: (i) => i % 2 ? 8 : -8, y: (i) => i > 1 ? 8 : -8, duration: 0.35, ease: 'power3.out' })
  .fromTo(beam, { xPercent: -120 }, { xPercent: 220, duration: 0.65, ease: 'power2.inOut' }, 0.05)
  .to(corners, { x: 0, y: 0, duration: 0.45, ease: 'power3.inOut' }, '+=0.2');`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-interactive">
          <div class="d-reticle-btn" data-role="wrap">
            <span class="rt-c rt-tl"></span><span class="rt-c rt-tr"></span>
            <span class="rt-c rt-bl"></span><span class="rt-c rt-br"></span>
            <span class="rt-beam"></span>
            <strong>LOCK TARGET</strong>
          </div>
        </div>`;
    },
    play(stage) {
      const corners = stage.querySelectorAll('.rt-c');
      const beam = stage.querySelector('.rt-beam');
      return gsap.timeline()
        .to(corners, {
          x: (i) => (i % 2 ? 9 : -9),
          y: (i) => (i > 1 ? 9 : -9),
          duration: 0.32,
          ease: 'power3.out',
        })
        .fromTo(beam, { xPercent: -140 }, { xPercent: 240, duration: 0.68, ease: 'power2.inOut' }, 0.05)
        .to(corners, { x: 0, y: 0, duration: 0.45, ease: 'back.out(1.7)' }, '+=0.15');
    },
  },
  {
    id: 'gooey-dock-magnify',
    title: 'Elastic Dock Magnifier',
    category: 'buttons',
    plugin: 'GSAP Core',
    difficulty: 'Średni',
    duration: '1.6s',
    description: 'Pasek ikon jak w macOS — sąsiednie elementy skalują się i unoszą płynnie zgodnie z odległością kursora lub fali Play.',
    tags: ['dock', 'magnify', 'hover', 'scale'],
    code: `items.forEach((el, i) => {
  const dist = Math.abs(i - activeIndex);
  const scale = Math.max(1, 1.5 - dist * 0.28);
  gsap.to(el, { scale, y: -(scale - 1) * 18, duration: 0.28, ease: 'power3.out' });
});`,
    renderStage(stage) {
      const icons = ['◆', '▲', '●', '★', '■'];
      stage.innerHTML = `
        <div class="d-interactive">
          <div class="d-dock" data-role="dock">
            ${icons.map((sym, i) => `<button type="button" class="d-dock-item" data-i="${i}">${sym}</button>`).join('')}
          </div>
        </div>`;
      const dock = stage.querySelector('[data-role="dock"]');
      const items = [...stage.querySelectorAll('.d-dock-item')];
      const applyWave = (idx) => {
        items.forEach((el, i) => {
          const dist = Math.abs(i - idx);
          const scale = idx < 0 ? 1 : Math.max(1, 1.52 - dist * 0.26);
          gsap.to(el, { scale, y: -(scale - 1) * 18, duration: 0.26, ease: 'power3.out' });
        });
      };
      items.forEach((el, i) => el.addEventListener('pointerenter', () => applyWave(i)));
      dock.addEventListener('pointerleave', () => applyWave(-1));
    },
    play(stage) {
      const items = [...stage.querySelectorAll('.d-dock-item')];
      const tl = gsap.timeline();
      for (let active = 0; active < items.length; active += 1) {
        tl.to(items, {
          scale: (i) => Math.max(1, 1.52 - Math.abs(i - active) * 0.26),
          y: (i) => -(Math.max(1, 1.52 - Math.abs(i - active) * 0.26) - 1) * 18,
          duration: 0.24,
          ease: 'power2.out',
        });
      }
      tl.to(items, { scale: 1, y: 0, duration: 0.4, ease: 'elastic.out(1, 0.7)' });
      return tl;
    },
  },
];
