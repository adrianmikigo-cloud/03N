import gsap from 'gsap';

export const physicsDemos = [
  {
    id: 'confetti-burst-particles',
    title: 'Kinetic Particle Burst',
    category: 'physics',
    plugin: 'GSAP Core',
    difficulty: 'Średni',
    duration: '1.5s',
    description: '24 cząstki eksplodują promieniście z losową rotacją, grawitacyjnym opadem i zanikaniem skali.',
    tags: ['particles', 'burst', 'confetti', 'physics'],
    code: `particles.forEach((p, i) => {
  const angle = (i / particles.length) * Math.PI * 2;
  const dist = 58 + (i % 4) * 18;
  gsap.fromTo(p,
    { x: 0, y: 0, scale: 1, opacity: 1 },
    { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist + 22, rotation: (i % 2 ? 1 : -1) * 240, scale: 0, opacity: 0, duration: 1.2, ease: 'power3.out' }
  );
});`,
    renderStage(stage) {
      const dots = Array.from({ length: 24 }, (_, i) => `<span class="pb-dot ${i % 3 === 0 ? 'is-alt' : ''}"></span>`).join('');
      stage.innerHTML = `<div class="d-burst"><div class="pb-core">BOOM</div>${dots}</div>`;
    },
    play(stage) {
      const core = stage.querySelector('.pb-core');
      const dots = stage.querySelectorAll('.pb-dot');
      const tl = gsap.timeline();
      tl.fromTo(core, { scale: 0.72 }, { scale: 1.08, duration: 0.25, yoyo: true, repeat: 1, ease: 'back.out(2)' }, 0);
      dots.forEach((p, i) => {
        const angle = (i / dots.length) * Math.PI * 2;
        const dist = 54 + (i % 4) * 18;
        tl.fromTo(
          p,
          { x: 0, y: 0, scale: 1.15, opacity: 1, rotation: 0 },
          {
            x: Math.cos(angle) * dist,
            y: Math.sin(angle) * dist + 24,
            rotation: (i % 2 ? 1 : -1) * 260,
            scale: 0,
            opacity: 0,
            duration: 1.15,
            ease: 'power3.out',
          },
          0.06
        );
      });
      return tl;
    },
  },
  {
    id: 'spring-pendulum-chain',
    title: 'Damped Spring Pendulum',
    category: 'physics',
    plugin: 'GSAP Elastic',
    difficulty: 'Łatwy',
    duration: '1.8s',
    description: 'Pięć wahadeł z rosnącym opóźnieniem fazy i tłumionym powrotem elastic.out(1.2, 0.35).',
    tags: ['pendulum', 'elastic', 'spring', 'physics'],
    code: `gsap.timeline()
  .to(arms, { rotation: -38, transformOrigin: 'top center', duration: 0.35, stagger: 0.05, ease: 'power2.out' })
  .to(arms, { rotation: 0, duration: 1.45, stagger: 0.06, ease: 'elastic.out(1.2, 0.32)' });`,
    renderStage(stage) {
      const arms = Array.from({ length: 5 }, (_, i) => `<div class="pn-arm" style="height:${62 + i * 8}px"><span></span></div>`).join('');
      stage.innerHTML = `<div class="d-pendulum"><div class="pn-rail"></div>${arms}</div>`;
    },
    play(stage) {
      const arms = stage.querySelectorAll('.pn-arm');
      return gsap.timeline()
        .to(arms, { rotation: -36, transformOrigin: 'top center', duration: 0.34, stagger: 0.05, ease: 'power2.out' })
        .to(arms, { rotation: 0, duration: 1.45, stagger: 0.06, ease: 'elastic.out(1.2, 0.32)' });
    },
  },
  {
    id: 'counter-odometer-roll',
    title: 'Telemetry KPI Odometer',
    category: 'physics',
    plugin: 'GSAP Core',
    difficulty: 'Łatwy',
    duration: '1.6s',
    description: 'Licznik telemetryczny płynnie zliczający 0 → 2027 wraz z paskiem wydajności i wskaźnikiem opóźnienia ms.',
    tags: ['counter', 'odometer', 'kpi', 'numbers'],
    code: `const data = { year: 0, fps: 0, ms: 99 };
gsap.timeline()
  .to(data, { year: 2027, fps: 60, ms: 16.6, duration: 1.45, ease: 'power3.out', onUpdate: render }, 0)
  .fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 1.45, ease: 'power3.out' }, 0);`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-odo">
          <div class="odo-main" data-role="year">0000</div>
          <div class="odo-row">
            <span data-role="fps">0 FPS</span>
            <span data-role="ms">99.0 ms</span>
          </div>
          <div class="odo-track"><i data-role="bar"></i></div>
        </div>`;
    },
    play(stage) {
      const yearEl = stage.querySelector('[data-role="year"]');
      const fpsEl = stage.querySelector('[data-role="fps"]');
      const msEl = stage.querySelector('[data-role="ms"]');
      const bar = stage.querySelector('[data-role="bar"]');
      const state = { year: 0, fps: 0, ms: 99 };
      return gsap.timeline()
        .to(state, {
          year: 2027,
          fps: 60,
          ms: 16.6,
          duration: 1.45,
          ease: 'power3.out',
          onUpdate: () => {
            yearEl.textContent = String(Math.round(state.year)).padStart(4, '0');
            fpsEl.textContent = `${Math.round(state.fps)} FPS`;
            msEl.textContent = `${state.ms.toFixed(1)} ms`;
          },
        }, 0)
        .fromTo(bar, { scaleX: 0, transformOrigin: 'left center' }, { scaleX: 1, duration: 1.45, ease: 'power3.out' }, 0);
    },
  },
  {
    id: 'canvas-starfield-warp',
    title: 'Canvas Hyperspace Warp',
    category: 'physics',
    plugin: 'GSAP + Canvas 2D',
    difficulty: 'Zaawansowany',
    duration: '1.9s',
    description: 'Pole gwiazd renderowane na <canvas>, w którym GSAP płynnie przyspiesza współczynnik prędkości nadprzestrzennej (warp jump).',
    tags: ['canvas', 'starfield', 'warp', '2d'],
    code: `const cfg = { speed: 1 };
gsap.timeline()
  .to(cfg, { speed: 18, duration: 0.75, ease: 'power3.in' })
  .to(cfg, { speed: 1.2, duration: 1.15, ease: 'power3.out' });`,
    renderStage(stage) {
      stage.innerHTML = `<canvas class="d-canvas" width="320" height="170" aria-label="Animacja hyperspace starfield"></canvas>`;
      const canvas = stage.querySelector('canvas');
      if (!canvas.getContext) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const stars = Array.from({ length: 70 }, (_, i) => ({
        x: ((i * 73) % 320) - 160,
        y: ((i * 47) % 170) - 85,
        z: 10 + (i % 15) * 10,
      }));
      const draw = (speed = 1) => {
        ctx.fillStyle = 'rgba(7, 8, 12, 0.35)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#b8ff2c';
        stars.forEach((s) => {
          s.z -= speed;
          if (s.z <= 2) s.z = 160;
          const k = 90 / s.z;
          const px = s.x * k + 160;
          const py = s.y * k + 85;
          const len = Math.min(28, speed * 1.6);
          const pk = 90 / (s.z + len);
          ctx.lineWidth = Math.max(1, (1 - s.z / 160) * 2.2);
          ctx.beginPath();
          ctx.moveTo(s.x * pk + 160, s.y * pk + 85);
          ctx.lineTo(px, py);
          ctx.stroke();
        });
      };
      canvas._drawStarfield = draw;
      draw(1);
    },
    play(stage) {
      const canvas = stage.querySelector('canvas');
      const cfg = { speed: 1 };
      return gsap.timeline()
        .to(cfg, {
          speed: 18,
          duration: 0.72,
          ease: 'power3.in',
          onUpdate: () => { canvas._drawStarfield?.(cfg.speed); },
        })
        .to(cfg, {
          speed: 1.2,
          duration: 1.15,
          ease: 'power3.out',
          onUpdate: () => { canvas._drawStarfield?.(cfg.speed); },
        });
    },
  },
  {
    id: 'glass-tilt-prism',
    title: '3D Glass Card Tilt',
    category: 'physics',
    plugin: 'GSAP quickTo',
    difficulty: 'Średni',
    duration: 'interakcja / 1.6s',
    description: 'Płaszczyzna 3D z przechyłem perspektywicznym (rotateX / rotateY) oraz ślizgającym się odbiciem światła na krawędzi.',
    tags: ['tilt', '3d', 'glass', 'specular'],
    code: `const rx = gsap.quickTo(card, 'rotationX', { duration: 0.35, ease: 'power3.out' });
const ry = gsap.quickTo(card, 'rotationY', { duration: 0.35, ease: 'power3.out' });
zone.addEventListener('pointermove', (e) => {
  rx(-((e.clientY - r.top) / r.height - 0.5) * 26);
  ry(((e.clientX - r.left) / r.width - 0.5) * 26);
});`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-tilt-zone" data-role="zone">
          <div class="d-tilt-card" data-role="card">
            <div class="d-tilt-glare" data-role="glare"></div>
            <span class="dt-chip">PRISM 3D</span>
            <strong>Glass Surface</strong>
          </div>
        </div>`;
      const zone = stage.querySelector('[data-role="zone"]');
      const card = stage.querySelector('[data-role="card"]');
      const glare = stage.querySelector('[data-role="glare"]');
      const rx = gsap.quickTo(card, 'rotationX', { duration: 0.32, ease: 'power3.out' });
      const ry = gsap.quickTo(card, 'rotationY', { duration: 0.32, ease: 'power3.out' });
      const gx = gsap.quickTo(glare, 'xPercent', { duration: 0.32, ease: 'power3.out' });
      zone.addEventListener('pointermove', (e) => {
        const r = zone.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        rx(-py * 28);
        ry(px * 28);
        gx(px * 90);
      });
      zone.addEventListener('pointerleave', () => {
        rx(0); ry(0); gx(0);
      });
    },
    play(stage) {
      const card = stage.querySelector('[data-role="card"]');
      const glare = stage.querySelector('[data-role="glare"]');
      return gsap.timeline()
        .to(card, { rotationX: 16, rotationY: -22, duration: 0.45, ease: 'power2.out' }, 0)
        .to(glare, { xPercent: -55, duration: 0.45, ease: 'power2.out' }, 0)
        .to(card, { rotationX: -14, rotationY: 22, duration: 0.55, ease: 'power2.inOut' })
        .to(glare, { xPercent: 55, duration: 0.55, ease: 'power2.inOut' }, '<')
        .to(card, { rotationX: 0, rotationY: 0, duration: 0.65, ease: 'elastic.out(1, 0.55)' })
        .to(glare, { xPercent: 0, duration: 0.65, ease: 'power3.out' }, '<');
    },
  },
];
