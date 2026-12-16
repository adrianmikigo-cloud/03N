import gsap from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { nextUid } from '../lib/artwork.js';

gsap.registerPlugin(DrawSVGPlugin, MorphSVGPlugin, MotionPathPlugin);

const MORPH_SHAPES = [
  'M60 12 L106 38 L106 82 L60 108 L14 82 L14 38 Z',
  'M60 8 L74 44 L112 46 L82 70 L92 108 L60 86 L28 108 L38 70 L8 46 L46 44 Z',
  'M60 10 L110 60 L60 110 L10 60 Z',
  'M60 12 C94 12 108 32 108 60 C108 88 94 108 60 108 C26 108 12 88 12 60 C12 32 26 12 60 12 Z',
];

export const svgDemos = [
  {
    id: 'svg-path-draw',
    title: 'SVG Stroke Draw',
    category: 'svg',
    plugin: 'DrawSVGPlugin',
    difficulty: 'Łatwy',
    duration: '1.6s',
    description: 'Oficjalny DrawSVGPlugin rysuje geometryczny znak wektorowy kreska po kresce, a następnie wypełnia go akcentem.',
    tags: ['svg', 'draw', 'stroke', 'logo'],
    code: `const tl = gsap.timeline();
tl.fromTo('.ds-path',
  { drawSVG: '0%' },
  { drawSVG: '100%', duration: 1.1, stagger: 0.16, ease: 'power2.inOut' }
).to('.ds-fill', { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, '-=0.25');`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-svg-center">
          <svg viewBox="0 0 180 120" width="176" height="118" fill="none">
            <rect class="ds-path" x="18" y="14" width="144" height="92" rx="18" stroke="var(--accent)" stroke-width="3"/>
            <path class="ds-path" d="M42 78 L72 38 L98 68 L120 46 L142 78" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
            <circle class="ds-fill" cx="120" cy="46" r="7" fill="var(--accent)" opacity="0"/>
          </svg>
        </div>`;
    },
    play(stage) {
      const paths = stage.querySelectorAll('.ds-path');
      const dot = stage.querySelector('.ds-fill');
      return gsap.timeline()
        .fromTo(paths, { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.05, stagger: 0.18, ease: 'power2.inOut' })
        .fromTo(dot, { opacity: 0, scale: 0, transformOrigin: 'center center' }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, '-=0.25');
    },
  },
  {
    id: 'svg-shape-morph',
    title: 'SVG Shape Morph',
    category: 'svg',
    plugin: 'MorphSVGPlugin',
    difficulty: 'Zaawansowany',
    duration: '2.4s',
    description: 'Prawdziwy MorphSVGPlugin przekształca ścieżkę wektorową między heksagonem, gwiazdą, diamentem i kołem.',
    tags: ['svg', 'morph', 'shape', 'vector'],
    code: `gsap.timeline({ repeat: 0 })
  .to(path, { morphSVG: starPath, fill: 'var(--accent)', duration: 0.7, ease: 'power2.inOut' })
  .to(path, { morphSVG: diamondPath, duration: 0.65, ease: 'power2.inOut' })
  .to(path, { morphSVG: circlePath, duration: 0.65, ease: 'power2.inOut' })
  .to(path, { morphSVG: hexPath, duration: 0.65, ease: 'elastic.out(1, 0.7)' });`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-svg-center">
          <svg viewBox="0 0 120 120" width="124" height="124">
            <path class="dm-shape" d="${MORPH_SHAPES[0]}" fill="var(--accent)" fill-opacity="0.88" stroke="currentColor" stroke-opacity="0.35" stroke-width="2"/>
          </svg>
        </div>`;
    },
    play(stage) {
      const shape = stage.querySelector('.dm-shape');
      return gsap.timeline()
        .to(shape, { morphSVG: MORPH_SHAPES[1], rotation: 45, transformOrigin: '50% 50%', duration: 0.68, ease: 'power2.inOut' })
        .to(shape, { morphSVG: MORPH_SHAPES[2], rotation: 90, duration: 0.62, ease: 'power2.inOut' })
        .to(shape, { morphSVG: MORPH_SHAPES[3], rotation: 180, duration: 0.6, ease: 'power2.inOut' })
        .to(shape, { morphSVG: MORPH_SHAPES[0], rotation: 0, duration: 0.65, ease: 'elastic.out(1, 0.75)' });
    },
  },
  {
    id: 'svg-motion-path',
    title: 'SVG Motion Path',
    category: 'svg',
    plugin: 'MotionPathPlugin',
    difficulty: 'Średni',
    duration: '1.9s',
    description: 'Obiekt podąża po krzywej Béziera z automatyczną rotacją styczną do toru dzięki MotionPathPlugin.',
    tags: ['svg', 'motion-path', 'bezier', 'autoRotate'],
    code: `gsap.to(rocket, {
  duration: 1.8,
  ease: 'power1.inOut',
  motionPath: {
    path: rail,
    align: rail,
    autoRotate: true,
    alignOrigin: [0.5, 0.5]
  }
});`,
    renderStage(stage) {
      const id = nextUid('mp');
      stage.innerHTML = `
        <div class="d-svg-center">
          <svg viewBox="0 0 260 120" width="250" height="116" fill="none">
            <path id="${id}" class="mp-rail" d="M22 92 C78 14, 152 14, 190 66 C210 92, 232 76, 240 28" stroke="currentColor" stroke-opacity="0.28" stroke-width="2" stroke-dasharray="5 5"/>
            <g class="mp-node" transform="translate(22 92)">
              <polygon points="-9,-6 11,0 -9,6 -5,0" fill="var(--accent)"/>
            </g>
          </svg>
        </div>`;
      stage.dataset.pathId = id;
    },
    play(stage) {
      const rail = stage.querySelector('.mp-rail');
      const node = stage.querySelector('.mp-node');
      return gsap.timeline().fromTo(
        node,
        { x: 0, y: 0 },
        {
          duration: 1.75,
          ease: 'power1.inOut',
          motionPath: { path: rail, align: rail, autoRotate: true, alignOrigin: [0.5, 0.5] },
        }
      );
    },
  },
  {
    id: 'svg-liquid-wave',
    title: 'Animated Wave Curve',
    category: 'svg',
    plugin: 'MorphSVGPlugin',
    difficulty: 'Średni',
    duration: '∞ (pętla)',
    description: 'Harmoniczna fala SVG płynnie morfująca między trzema profilami wysokości i fazy z użyciem MorphSVGPlugin.',
    tags: ['svg', 'wave', 'liquid', 'loop'],
    code: `const tl = gsap.timeline({ repeat: -1, yoyo: true });
tl.to('.lw-front', { morphSVG: waveB, duration: 1.4, ease: 'sine.inOut' })
  .to('.lw-back', { morphSVG: waveBackB, duration: 1.7, ease: 'sine.inOut' }, 0);`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-svg-center d-svg-full">
          <svg viewBox="0 0 320 120" width="320" height="120" preserveAspectRatio="none">
            <path class="lw-back" d="M0 68 Q80 30 160 66 T320 58 L320 120 L0 120 Z" fill="var(--accent)" fill-opacity="0.24"/>
            <path class="lw-front" d="M0 78 Q80 108 160 72 T320 82 L320 120 L0 120 Z" fill="var(--accent)" fill-opacity="0.68"/>
          </svg>
        </div>`;
    },
    play(stage) {
      const front = stage.querySelector('.lw-front');
      const back = stage.querySelector('.lw-back');
      return gsap.timeline({ repeat: -1, yoyo: true })
        .to(front, { morphSVG: 'M0 72 Q80 28 160 80 T320 62 L320 120 L0 120 Z', duration: 1.35, ease: 'sine.inOut' }, 0)
        .to(back, { morphSVG: 'M0 58 Q80 102 160 48 T320 76 L320 120 L0 120 Z', duration: 1.65, ease: 'sine.inOut' }, 0);
    },
  },
  {
    id: 'svg-radial-gauge',
    title: 'Radial Telemetry Gauge',
    category: 'svg',
    plugin: 'DrawSVGPlugin',
    difficulty: 'Średni',
    duration: '1.5s',
    description: 'Zegar telemetryczny z rysowaniem łuku DrawSVGPlugin, obrotem wskazówki i zsynchronizowanym licznikiem FPS.',
    tags: ['svg', 'gauge', 'counter', 'dashboard'],
    code: `const val = { n: 0 };
gsap.timeline()
  .fromTo(arc, { drawSVG: '0%' }, { drawSVG: '84%', duration: 1.25, ease: 'power3.out' }, 0)
  .fromTo(needle, { rotation: -90 }, { rotation: 62, duration: 1.35, ease: 'elastic.out(1, 0.65)' }, 0)
  .to(val, { n: 120, duration: 1.25, onUpdate: () => label.textContent = Math.round(val.n) + ' Hz' }, 0);`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-svg-center d-gauge">
          <svg viewBox="0 0 180 116" width="180" height="116" fill="none">
            <path d="M24 96 A66 66 0 0 1 156 96" stroke="currentColor" stroke-opacity="0.18" stroke-width="11" stroke-linecap="round"/>
            <path class="dg-arc" d="M24 96 A66 66 0 0 1 156 96" stroke="var(--accent)" stroke-width="11" stroke-linecap="round"/>
            <g class="dg-needle" style="transform-origin: 90px 96px;">
              <line x1="90" y1="96" x2="90" y2="42" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
              <circle cx="90" cy="96" r="6" fill="var(--accent)"/>
            </g>
          </svg>
          <span class="dg-val">0 Hz</span>
        </div>`;
    },
    play(stage) {
      const arc = stage.querySelector('.dg-arc');
      const needle = stage.querySelector('.dg-needle');
      const label = stage.querySelector('.dg-val');
      const val = { n: 0 };
      return gsap.timeline()
        .fromTo(arc, { drawSVG: '0%' }, { drawSVG: '84%', duration: 1.25, ease: 'power3.out' }, 0)
        .fromTo(needle, { rotation: -90, transformOrigin: '90px 96px' }, { rotation: 62, duration: 1.35, ease: 'elastic.out(1, 0.65)' }, 0)
        .to(val, { n: 120, duration: 1.25, ease: 'power3.out', onUpdate: () => { label.textContent = `${Math.round(val.n)} Hz`; } }, 0);
    },
  },
  {
    id: 'svg-blob-organic',
    title: 'Organic Liquid Blob',
    category: 'svg',
    plugin: 'MorphSVGPlugin',
    difficulty: 'Średni',
    duration: '∞ (pętla)',
    description: 'Organiczna forma SVG zmieniająca kontur między 3 kształtami przy jednoczesnym delikatnym pulsowaniu i obrocie.',
    tags: ['svg', 'blob', 'organic', 'morph'],
    code: `gsap.timeline({ repeat: -1 })
  .to(blob, { morphSVG: blobB, duration: 1.4, ease: 'sine.inOut' })
  .to(blob, { morphSVG: blobC, duration: 1.4, ease: 'sine.inOut' })
  .to(blob, { morphSVG: blobA, duration: 1.4, ease: 'sine.inOut' });`,
    renderStage(stage) {
      const id = nextUid('blob');
      stage.innerHTML = `
        <div class="d-svg-center">
          <svg viewBox="0 0 140 140" width="132" height="132">
            <defs>
              <radialGradient id="${id}" cx="35%" cy="35%" r="70%">
                <stop offset="0%" stop-color="#ffffff" stop-opacity="0.7"/>
                <stop offset="42%" stop-color="var(--accent)"/>
                <stop offset="100%" stop-color="var(--accent-2, var(--accent))" stop-opacity="0.5"/>
              </radialGradient>
            </defs>
            <path class="db-blob" d="M70,18 C100,18 122,40 120,70 C118,100 94,122 68,120 C40,118 18,98 20,70 C22,40 42,18 70,18 Z" fill="url(#${id})"/>
          </svg>
        </div>`;
    },
    play(stage) {
      const blob = stage.querySelector('.db-blob');
      gsap.to(blob, { rotation: 360, transformOrigin: '50% 50%', duration: 12, repeat: -1, ease: 'none' });
      return gsap.timeline({ repeat: -1 })
        .to(blob, { morphSVG: 'M68,12 C108,26 128,48 112,84 C98,116 74,128 46,112 C18,96 14,62 34,34 C46,18 54,8 68,12 Z', duration: 1.35, ease: 'sine.inOut' })
        .to(blob, { morphSVG: 'M78,20 C114,22 126,64 114,92 C100,122 58,126 32,102 C10,80 18,40 46,24 C58,18 66,20 78,20 Z', duration: 1.35, ease: 'sine.inOut' })
        .to(blob, { morphSVG: 'M70,18 C100,18 122,40 120,70 C118,100 94,122 68,120 C40,118 18,98 20,70 C22,40 42,18 70,18 Z', duration: 1.35, ease: 'sine.inOut' });
    },
  },
];
