import gsap from 'gsap';
import { Draggable } from 'gsap/Draggable';

export const inertiaDemos = [
  {
    id: 'inertia-throw-puck',
    title: 'Inertia Puck Throw',
    category: 'inertia',
    plugin: 'InertiaPlugin',
    difficulty: 'Średni',
    duration: 'Interactive',
    tags: ['inertia', 'throw', 'momentum'],
    description: 'Rzut krążkiem z użyciem Draggable + InertiaPlugin — ruch płynnie wyhamowuje zgodnie z pędem nadanym myszką.',
    code: `Draggable.create(puck, {
  type: 'x,y',
  bounds: rink,
  inertia: true,
  edgeResistance: 0.85,
  throwResistance: 1800
});`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-rink">
        <div class="v2-hockey-puck">THROW</div>
      </div>`;
    },
    play(stage) {
      const rink = stage.querySelector('.v2-rink');
      const puck = stage.querySelector('.v2-hockey-puck');
      Draggable.create(puck, {
        type: 'x,y',
        bounds: rink,
        inertia: true,
        edgeResistance: 0.85,
        throwResistance: 1800,
      });
      return gsap.fromTo(
        puck,
        { x: -78, y: 18 },
        {
          inertia: {
            x: { velocity: 380, min: -84, max: 84 },
            y: { velocity: -190, min: -44, max: 44 },
          },
          duration: 1.5,
        }
      );
    },
  },
  {
    id: 'inertia-carousel-flick',
    title: 'Momentum Card Flick',
    category: 'inertia',
    plugin: 'InertiaPlugin',
    difficulty: 'Średni',
    duration: 'Interactive',
    tags: ['flick', 'snap', 'carousel'],
    description: 'Krótka taśma kart, którą można energicznie przerzucić z zatrzymaniem dokładnie na najbliższej karcie (snap).',
    code: `Draggable.create(strip, {
  type: 'x',
  bounds: { minX: -240, maxX: 0 },
  inertia: true,
  snap: (end) => Math.round(end / 80) * 80
});`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-flick-view">
        <div class="v2-flick-strip">
          <span>01</span><span>02</span><span>03</span><span>04</span><span>05</span>
        </div>
      </div>`;
    },
    play(stage) {
      const strip = stage.querySelector('.v2-flick-strip');
      Draggable.create(strip, {
        type: 'x',
        bounds: { minX: -240, maxX: 0 },
        inertia: true,
        snap: (end) => Math.round(end / 80) * 80,
      });
      return gsap
        .timeline()
        .to(strip, { x: -160, duration: 0.9, ease: 'power4.out' })
        .to(strip, { x: -80, duration: 0.65, ease: 'back.out(1.2)' })
        .to(strip, { x: 0, duration: 0.7, ease: 'power3.out' });
    },
  },
  {
    id: 'inertia-flywheel-spin',
    title: 'Rotary Inertia Flywheel',
    category: 'inertia',
    plugin: 'InertiaPlugin',
    difficulty: 'Średni',
    duration: 'Interactive',
    tags: ['spin', 'flywheel', 'momentum'],
    description: 'Koło zamachowe, które rozpędza się ruchem obrotowym i swobodnie wyhamowuje dzięki fizyce InertiaPlugin.',
    code: `gsap.to(wheel, {
  inertia: {
    rotation: { velocity: 720, resistance: 120 }
  }
});`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-flywheel">
        <div class="v2-fw-spoke"></div>
        <div class="v2-fw-spoke is-2"></div>
        <div class="v2-fw-spoke is-3"></div>
        <span class="v2-fw-hub">SPIN</span>
      </div>`;
    },
    play(stage) {
      const wheel = stage.querySelector('.v2-flywheel');
      Draggable.create(wheel, {
        type: 'rotation',
        inertia: true,
      });
      return gsap.to(wheel, {
        inertia: { rotation: 640 },
        duration: 1.9,
      });
    },
  },
  {
    id: 'inertia-wall-ricochet',
    title: 'Boundary Bounce Puck',
    category: 'inertia',
    plugin: 'InertiaPlugin',
    difficulty: 'Zaawansowany',
    duration: '1.8s',
    tags: ['velocity', 'bounds', 'bounce'],
    description: 'Prędkość początkowa (x/y velocity) i kontrolowane odbicie między bandami bez użycia requestAnimationFrame.',
    code: `gsap.timeline()
  .to(ball, { x: 76, y: -36, duration: 0.4, ease: 'none' })
  .to(ball, { x: -72, y: 34, duration: 0.55, ease: 'none' })
  .to(ball, { inertia: { x: { velocity: 220, max: 74 }, y: { velocity: -110, min: -36 } } });`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-rink is-grid">
        <div class="v2-ricochet-ball"></div>
      </div>`;
    },
    play(stage) {
      const ball = stage.querySelector('.v2-ricochet-ball');
      return gsap
        .timeline()
        .fromTo(ball, { x: -70, y: 12 }, { x: 74, y: -34, duration: 0.36, ease: 'none' })
        .to(ball, { x: -68, y: 30, duration: 0.48, ease: 'none' })
        .to(ball, {
          inertia: {
            x: { velocity: 240, min: -74, max: 74 },
            y: { velocity: -120, min: -36, max: 36 },
          },
          duration: 1.1,
        });
    },
  },
  {
    id: 'inertia-snap-detent',
    title: 'Detent Gear Selector',
    category: 'inertia',
    plugin: 'InertiaPlugin',
    difficulty: 'Średni',
    duration: 'Interactive',
    tags: ['detent', 'steps', 'gear'],
    description: 'Przełącznik 4 pozycji (P / R / N / D), który zawsze precyzyjnie wskakuje w zapadkę co 48 px.',
    code: `Draggable.create(knob, {
  type: 'x',
  bounds: { minX: 0, maxX: 144 },
  inertia: true,
  snap: [0, 48, 96, 144]
});`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-detent">
        <div class="v2-detent-marks"><span>P</span><span>R</span><span>N</span><span>D</span></div>
        <div class="v2-detent-rail"><div class="v2-detent-knob"></div></div>
      </div>`;
    },
    play(stage) {
      const knob = stage.querySelector('.v2-detent-knob');
      Draggable.create(knob, {
        type: 'x',
        bounds: { minX: 0, maxX: 144 },
        inertia: true,
        snap: [0, 48, 96, 144],
      });
      return gsap
        .timeline()
        .fromTo(knob, { x: 0 }, { x: 144, duration: 0.55, ease: 'back.out(1.4)' })
        .to(knob, { x: 96, duration: 0.4, ease: 'back.out(1.6)', delay: 0.12 })
        .to(knob, { x: 48, duration: 0.4, ease: 'back.out(1.6)', delay: 0.1 });
    },
  },
  {
    id: 'inertia-elastic-tether',
    title: 'Elastic Tether Return',
    category: 'inertia',
    plugin: 'InertiaPlugin',
    difficulty: 'Łatwy',
    duration: 'Interactive',
    tags: ['tether', 'spring', 'rubber'],
    description: 'Uchwyt na niewidzialnej gumie — wyciągnij go w dowolnym kierunku i puść, aby sprężyście wrócił do środka.',
    code: `Draggable.create(node, {
  type: 'x,y',
  onDragEnd() {
    gsap.to(node, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1.1, 0.35)' });
  }
});`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-tether-wrap">
        <div class="v2-tether-ring"></div>
        <div class="v2-tether-node">PULL</div>
      </div>`;
    },
    play(stage) {
      const node = stage.querySelector('.v2-tether-node');
      Draggable.create(node, {
        type: 'x,y',
        bounds: stage,
        onDragEnd() {
          gsap.to(node, { x: 0, y: 0, duration: 0.95, ease: 'elastic.out(1.15, 0.35)' });
        },
      });
      return gsap
        .timeline()
        .to(node, { x: 64, y: -32, duration: 0.4, ease: 'power2.out' })
        .to(node, { x: 0, y: 0, duration: 1.0, ease: 'elastic.out(1.15, 0.35)' });
    },
  },
];
