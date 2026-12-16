import gsap from 'gsap';
import { Observer } from 'gsap/Observer';

export const observerDemos = [
  {
    id: 'observer-vertical-deck',
    title: 'Observer Vertical Deck',
    category: 'observer',
    plugin: 'Observer',
    difficulty: 'Średni',
    duration: 'Interactive',
    tags: ['observer', 'wheel', 'slides'],
    description: 'Przełącznik slajdów reagujący na gesty kółka myszy i dotyku (Observer.create) z ochroną przed wielokrotnym wyzwoleniem.',
    code: `Observer.create({
  target: deck,
  type: 'wheel,touch',
  preventDefault: true,
  onDown: () => goTo(idx + 1),
  onUp: () => goTo(idx - 1)
});`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-odeck">
        <div class="v2-oslide is-1">01 · GESTURE</div>
        <div class="v2-oslide is-2">02 · MOMENTUM</div>
        <div class="v2-oslide is-3">03 · SNAP</div>
        <span class="v2-arena-hint">wheel / Play</span>
      </div>`;
    },
    play(stage) {
      const deck = stage.querySelector('.v2-odeck');
      const slides = [...stage.querySelectorAll('.v2-oslide')];
      let idx = 0;
      let busy = false;
      const show = (next) => {
        if (busy) return;
        const target = (next + slides.length) % slides.length;
        busy = true;
        gsap.to(slides[idx], { yPercent: -100, opacity: 0, duration: 0.4, ease: 'power3.in' });
        gsap.fromTo(
          slides[target],
          { yPercent: 100, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.5, ease: 'power3.out', onComplete: () => { idx = target; busy = false; } }
        );
      };
      gsap.set(slides, { yPercent: 100, opacity: 0 });
      gsap.set(slides[0], { yPercent: 0, opacity: 1 });
      Observer.create({
        target: deck,
        type: 'wheel,touch',
        preventDefault: true,
        tolerance: 12,
        onDown: () => show(idx + 1),
        onUp: () => show(idx - 1),
      });
      return gsap
        .timeline()
        .add(() => show(1), 0.35)
        .add(() => show(2), 1.1)
        .add(() => show(0), 1.85);
    },
  },
  {
    id: 'observer-wheel-zoom',
    title: 'Observer Lens Zoom',
    category: 'observer',
    plugin: 'Observer',
    difficulty: 'Łatwy',
    duration: 'Interactive',
    tags: ['zoom', 'wheel', 'lens'],
    description: 'Optyczny zoom sterowany Observerem — scrolluj nad sceną lub użyj Play, aby płynnie skalować kadr.',
    code: `Observer.create({
  target: lens,
  type: 'wheel',
  preventDefault: true,
  onChangeY: (self) => {
    scale = gsap.utils.clamp(0.7, 2.1, scale - self.deltaY * 0.004);
    gsap.to(target, { scale, duration: 0.25 });
  }
});`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-lens">
        <div class="v2-lens-core"><span>OPTIC</span><strong>1.00×</strong></div>
        <span class="v2-arena-hint">scroll zoom / Play</span>
      </div>`;
    },
    play(stage) {
      const lens = stage.querySelector('.v2-lens');
      const core = stage.querySelector('.v2-lens-core');
      const readout = core.querySelector('strong');
      let scale = 1;
      const update = (v) => {
        scale = gsap.utils.clamp(0.7, 1.9, v);
        readout.textContent = `${scale.toFixed(2)}×`;
      };
      Observer.create({
        target: lens,
        type: 'wheel',
        preventDefault: true,
        onChangeY(self) {
          update(scale - self.deltaY * 0.003);
          gsap.to(core, { scale, duration: 0.22, ease: 'power2.out' });
        },
      });
      return gsap
        .timeline()
        .to(core, {
          scale: 1.55,
          duration: 0.65,
          ease: 'power2.out',
          onUpdate: () => update(Number(gsap.getProperty(core, 'scale')) || 1),
        })
        .to(core, {
          scale: 0.78,
          duration: 0.65,
          ease: 'power2.inOut',
          onUpdate: () => update(Number(gsap.getProperty(core, 'scale')) || 1),
        })
        .to(core, {
          scale: 1,
          duration: 0.55,
          ease: 'back.out(1.6)',
          onUpdate: () => update(Number(gsap.getProperty(core, 'scale')) || 1),
        });
    },
  },
  {
    id: 'observer-swipe-cards',
    title: 'Pointer Velocity Swipe',
    category: 'observer',
    plugin: 'Observer',
    difficulty: 'Średni',
    duration: 'Interactive',
    tags: ['pointer', 'swipe', 'stack'],
    description: 'Przesunięcie wskaźnika w lewo lub prawo odrzuca wierzchnią kartę stosu z prędkością gestu Observera.',
    code: `Observer.create({
  target: wrap,
  type: 'pointer,touch',
  onLeft: () => cycle(-1),
  onRight: () => cycle(1)
});`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-oswipe-wrap">
        <div class="v2-oswipe-card is-a">ALPHA</div>
        <div class="v2-oswipe-card is-b">BETA</div>
        <div class="v2-oswipe-card is-c">GAMMA</div>
      </div>`;
    },
    play(stage) {
      const wrap = stage.querySelector('.v2-oswipe-wrap');
      const cards = [...stage.querySelectorAll('.v2-oswipe-card')];
      let top = cards.length - 1;
      const cycle = (dir) => {
        const card = cards[top];
        gsap.to(card, {
          x: dir * 130,
          rotation: dir * 18,
          opacity: 0,
          duration: 0.38,
          ease: 'power2.in',
          onComplete: () => {
            wrap.prepend(card);
            gsap.set(card, { x: 0, rotation: 0, opacity: 1 });
          },
        });
        top = (top - 1 + cards.length) % cards.length;
      };
      Observer.create({
        target: wrap,
        type: 'pointer,touch',
        dragMinimum: 14,
        onLeft: () => cycle(-1),
        onRight: () => cycle(1),
      });
      return gsap
        .timeline()
        .add(() => cycle(1), 0.35)
        .add(() => cycle(-1), 1.05);
    },
  },
  {
    id: 'observer-parallax-pan',
    title: 'Pointer Parallax Plane',
    category: 'observer',
    plugin: 'Observer',
    difficulty: 'Łatwy',
    duration: 'Interactive',
    tags: ['pointer', 'parallax', 'depth'],
    description: 'Płaszczyzna 3-warstwowa reagująca na ruch myszy/palca przez Observer onMove z płynnym quickTo().',
    code: `const xTo = gsap.quickTo(fg, 'x', { duration: 0.35 });
Observer.create({
  target: plane,
  type: 'pointer',
  onMove: (self) => {
    const dx = (self.x - rect.left) / rect.width - 0.5;
    xTo(dx * 36);
  }
});`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-plane">
        <div class="v2-pl-bg"></div>
        <div class="v2-pl-mid">DEPTH</div>
        <div class="v2-pl-fg"></div>
      </div>`;
    },
    play(stage) {
      const plane = stage.querySelector('.v2-plane');
      const mid = stage.querySelector('.v2-pl-mid');
      const fg = stage.querySelector('.v2-pl-fg');
      const midX = gsap.quickTo(mid, 'x', { duration: 0.4 });
      const fgX = gsap.quickTo(fg, 'x', { duration: 0.25 });
      Observer.create({
        target: plane,
        type: 'pointer',
        onMove(self) {
          const r = plane.getBoundingClientRect();
          if (!r.width) return;
          const dx = (self.x - r.left) / r.width - 0.5;
          midX(dx * 24);
          fgX(dx * -38);
        },
      });
      return gsap
        .timeline()
        .to(mid, { x: 22, duration: 0.55, ease: 'sine.inOut' }, 0)
        .to(fg, { x: -34, duration: 0.55, ease: 'sine.inOut' }, 0)
        .to(mid, { x: -22, duration: 0.65, ease: 'sine.inOut' }, 0.55)
        .to(fg, { x: 34, duration: 0.65, ease: 'sine.inOut' }, 0.55)
        .to([mid, fg], { x: 0, duration: 0.5, ease: 'power3.out' }, 1.2);
    },
  },
  {
    id: 'observer-pull-refresh',
    title: 'Pull-to-Refresh Gesture',
    category: 'observer',
    plugin: 'Observer',
    difficulty: 'Średni',
    duration: '1.6s',
    tags: ['pull', 'refresh', 'mobile'],
    description: 'Klasyczny mobilny gest pociągnięcia w dół z obrotem wskaźnika odświeżania i sprężystym powrotem.',
    code: `gsap.timeline()
  .to(drawer, { y: 46, duration: 0.55, ease: 'power2.out' })
  .to(spinner, { rotation: 360, duration: 0.6, ease: 'power1.inOut' }, '<0.1')
  .to(drawer, { y: 0, duration: 0.65, ease: 'elastic.out(1, 0.5)' });`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-pull-box">
        <div class="v2-pull-icon">↻</div>
        <div class="v2-pull-card"><span>FEED LIVE</span><small>Pull down or Play</small></div>
      </div>`;
    },
    play(stage) {
      const box = stage.querySelector('.v2-pull-box');
      const card = stage.querySelector('.v2-pull-card');
      const icon = stage.querySelector('.v2-pull-icon');
      Observer.create({
        target: box,
        type: 'touch,pointer',
        onDown: () => {
          gsap.timeline().to(card, { y: 44, duration: 0.35 }).to(icon, { rotation: '+=360', duration: 0.5 }).to(card, { y: 0, ease: 'elastic.out(1, 0.5)' });
        },
      });
      return gsap
        .timeline()
        .to(card, { y: 48, duration: 0.5, ease: 'power2.out' })
        .to(icon, { opacity: 1, scale: 1.05, rotation: 360, duration: 0.65, ease: 'power1.inOut' }, 0.15)
        .to(card, { y: 0, duration: 0.7, ease: 'elastic.out(1, 0.45)' })
        .to(icon, { opacity: 0.35, duration: 0.3 }, '<');
    },
  },
  {
    id: 'observer-velocity-ticker',
    title: 'Velocity-Reactive Marquee',
    category: 'observer',
    plugin: 'Observer',
    difficulty: 'Średni',
    duration: 'Interactive',
    tags: ['marquee', 'velocity', 'ticker'],
    description: 'Nieskończony pasek typograficzny przyspieszający i zmieniający kierunek na podstawie gestu wheel/pointer.',
    code: `const loop = gsap.to(track, { xPercent: -50, duration: 8, repeat: -1, ease: 'none' });
Observer.create({
  target: wrap,
  type: 'wheel',
  onChangeY: (self) => {
    gsap.to(loop, { timeScale: self.deltaY > 0 ? 3 : -3, duration: 0.3 });
  }
});`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-marquee">
        <div class="v2-mq-track">
          <span>GSAP OBSERVER • </span><span>VELOCITY LOOP • </span><span>GSAP OBSERVER • </span><span>VELOCITY LOOP • </span>
        </div>
      </div>`;
    },
    play(stage) {
      const wrap = stage.querySelector('.v2-marquee');
      const track = stage.querySelector('.v2-mq-track');
      const loop = gsap.to(track, { xPercent: -50, duration: 6.5, repeat: -1, ease: 'none' });
      Observer.create({
        target: wrap,
        type: 'wheel',
        preventDefault: true,
        onChangeY(self) {
          gsap.to(loop, { timeScale: self.deltaY > 0 ? 3.5 : -3.5, duration: 0.25, overwrite: true });
          gsap.to(loop, { timeScale: 1, duration: 0.9, delay: 0.25 });
        },
      });
      return gsap
        .timeline()
        .to(loop, { timeScale: 3.6, duration: 0.45, ease: 'power2.out' })
        .to(loop, { timeScale: -2.2, duration: 0.55, ease: 'power2.inOut', delay: 0.2 })
        .to(loop, { timeScale: 1, duration: 0.6, ease: 'power2.out' });
    },
  },
];
