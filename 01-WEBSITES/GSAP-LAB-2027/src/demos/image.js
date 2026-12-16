import gsap from 'gsap';
import { createEditorialArt, nextUid } from '../lib/artwork.js';

export const imageDemos = [
  {
    id: 'mask-iris-reveal',
    title: 'Circular Iris Mask Reveal',
    category: 'image',
    plugin: 'GSAP Core',
    difficulty: 'Łatwy',
    duration: '1.4s',
    description: 'Odsłonięcie grafiki poprzez rozszerzającą się maskę kołową clip-path: circle() połączoną z delikatnym zoomem Ken Burns.',
    tags: ['mask', 'iris', 'clip-path', 'reveal'],
    code: `gsap.timeline()
  .fromTo(art, { clipPath: 'circle(0% at 50% 50%)', scale: 1.24 },
    { clipPath: 'circle(76% at 50% 50%)', scale: 1, duration: 1.25, ease: 'power3.inOut' });`,
    renderStage(stage) {
      stage.innerHTML = `<div class="d-art-frame"><div class="d-art-inner">${createEditorialArt('aurora')}</div></div>`;
    },
    play(stage) {
      const inner = stage.querySelector('.d-art-inner');
      return gsap.timeline().fromTo(
        inner,
        { clipPath: 'circle(0% at 50% 50%)', scale: 1.28 },
        { clipPath: 'circle(80% at 50% 50%)', scale: 1, duration: 1.25, ease: 'power3.inOut' }
      );
    },
  },
  {
    id: 'mask-curtain-split',
    title: 'Diagonal Curtain Split',
    category: 'image',
    plugin: 'GSAP Core',
    difficulty: 'Średni',
    duration: '1.3s',
    description: 'Dwie ukośne przesłony rozsuwają się po przekątnej w przeciwnych kierunkach, odsłaniając żywą grafikę pod spodem.',
    tags: ['curtain', 'split', 'mask', 'reveal'],
    code: `gsap.timeline()
  .fromTo(left, { xPercent: 0 }, { xPercent: -102, duration: 0.95, ease: 'power4.inOut' }, 0)
  .fromTo(right, { xPercent: 0 }, { xPercent: 102, duration: 0.95, ease: 'power4.inOut' }, 0)
  .fromTo(art, { scale: 1.18 }, { scale: 1, duration: 1.15, ease: 'power3.out' }, 0);`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-art-frame">
          <div class="d-art-inner">${createEditorialArt('solar')}</div>
          <div class="d-curtain d-curtain--l"></div>
          <div class="d-curtain d-curtain--r"></div>
        </div>`;
    },
    play(stage) {
      const left = stage.querySelector('.d-curtain--l');
      const right = stage.querySelector('.d-curtain--r');
      const art = stage.querySelector('.d-art-inner');
      return gsap.timeline()
        .fromTo(left, { xPercent: 0 }, { xPercent: -105, duration: 0.95, ease: 'power4.inOut' }, 0)
        .fromTo(right, { xPercent: 0 }, { xPercent: 105, duration: 0.95, ease: 'power4.inOut' }, 0)
        .fromTo(art, { scale: 1.18 }, { scale: 1, duration: 1.15, ease: 'power3.out' }, 0);
    },
  },
  {
    id: 'image-distortion-ripple',
    title: 'SVG Displacement Distortion',
    category: 'image',
    plugin: 'GSAP Core + SVG Filter',
    difficulty: 'Zaawansowany',
    duration: '1.8s',
    description: 'Prawdziwy filtr SVG feTurbulence + feDisplacementMap — GSAP płynnie animuje skalę falowania i częstotliwość zakłóceń obrazu.',
    tags: ['distortion', 'ripple', 'displacement', 'svg'],
    code: `gsap.timeline()
  .fromTo(disp, { attr: { scale: 0 } }, { attr: { scale: 36 }, duration: 0.65, ease: 'power2.in' })
  .to(turb, { attr: { baseFrequency: '0.035 0.08' }, duration: 0.65 }, 0)
  .to(disp, { attr: { scale: 0 }, duration: 0.95, ease: 'elastic.out(1, 0.5)' });`,
    renderStage(stage) {
      const fid = nextUid('disp');
      stage.innerHTML = `
        <div class="d-art-frame">
          <svg class="d-filter-defs" width="0" height="0" aria-hidden="true">
            <filter id="${fid}">
              <feTurbulence class="fx-turb" type="turbulence" baseFrequency="0.015 0.03" numOctaves="2" result="noise"/>
              <feDisplacementMap class="fx-disp" in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G"/>
            </filter>
          </svg>
          <div class="d-art-inner">${createEditorialArt('cyber', fid)}</div>
        </div>`;
    },
    play(stage) {
      const turb = stage.querySelector('.fx-turb');
      const disp = stage.querySelector('.fx-disp');
      return gsap.timeline()
        .fromTo(disp, { attr: { scale: 0 } }, { attr: { scale: 42 }, duration: 0.6, ease: 'power2.in' }, 0)
        .fromTo(turb, { attr: { baseFrequency: '0.012 0.025' } }, { attr: { baseFrequency: '0.04 0.09' }, duration: 0.75, ease: 'sine.inOut' }, 0)
        .to(disp, { attr: { scale: 0 }, duration: 0.95, ease: 'elastic.out(1, 0.55)' });
    },
  },
  {
    id: 'image-slices-blind',
    title: 'Venetian Blinds Slices',
    category: 'image',
    plugin: 'GSAP Core',
    difficulty: 'Średni',
    duration: '1.3s',
    description: 'Obraz pocięty na 6 pionowych pasów clip-path — każdy wchodzi z lekkim przesunięciem w osi Y i rosnącym opóźnieniem.',
    tags: ['slices', 'blinds', 'stagger', 'image'],
    code: `gsap.fromTo(slices,
  { yPercent: (i) => (i % 2 ? -105 : 105), opacity: 0 },
  { yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.08, ease: 'power4.out' }
);`,
    renderStage(stage) {
      const art = createEditorialArt('emerald');
      const count = 6;
      const strips = Array.from({ length: count }, (_, i) => {
        const l = (i * 100) / count;
        const r = 100 - ((i + 1) * 100) / count;
        return `<div class="d-slice" style="clip-path:inset(0 ${r}% 0 ${l}%);">${art}</div>`;
      }).join('');
      stage.innerHTML = `<div class="d-art-frame d-slices-wrap">${strips}</div>`;
    },
    play(stage) {
      const slices = stage.querySelectorAll('.d-slice');
      return gsap.fromTo(
        slices,
        { yPercent: (i) => (i % 2 ? -105 : 105), opacity: 0.15 },
        { yPercent: 0, opacity: 1, duration: 0.78, stagger: 0.075, ease: 'power4.out' }
      );
    },
  },
  {
    id: 'image-rgb-glitch',
    title: 'Chromatic Split Glitch',
    category: 'image',
    plugin: 'GSAP Core',
    difficulty: 'Średni',
    duration: '1.1s',
    description: 'Krótka sekwencja rozwarstwienia kanałów koloru i skokowego przesunięcia poziomych klatek bez ciągłego migotania.',
    tags: ['glitch', 'rgb', 'chromatic', 'fx'],
    code: `gsap.timeline()
  .to(red, { x: -12, opacity: 0.75, duration: 0.08 })
  .to(cyan, { x: 12, opacity: 0.75, duration: 0.08 }, '<')
  .to(main, { skewX: 6, duration: 0.06 }, '<')
  .to([red, cyan], { x: (i) => i ? -8 : 8, duration: 0.09 })
  .to([red, cyan], { x: 0, opacity: 0, duration: 0.18 })
  .to(main, { skewX: 0, duration: 0.16 }, '<');`,
    renderStage(stage) {
      const art = createEditorialArt('mono');
      stage.innerHTML = `
        <div class="d-art-frame d-glitch-wrap">
          <div class="d-glitch-layer d-glitch-r">${art}</div>
          <div class="d-glitch-layer d-glitch-c">${art}</div>
          <div class="d-glitch-layer d-glitch-main">${art}</div>
          <div class="d-glitch-scan"></div>
        </div>`;
    },
    play(stage) {
      const red = stage.querySelector('.d-glitch-r');
      const cyan = stage.querySelector('.d-glitch-c');
      const main = stage.querySelector('.d-glitch-main');
      const scan = stage.querySelector('.d-glitch-scan');
      return gsap.timeline()
        .to(red, { x: -14, y: 2, opacity: 0.8, duration: 0.08 }, 0)
        .to(cyan, { x: 14, y: -2, opacity: 0.8, duration: 0.08 }, 0)
        .to(main, { skewX: 7, duration: 0.07 }, 0)
        .fromTo(scan, { yPercent: -100, opacity: 0.9 }, { yPercent: 220, opacity: 0, duration: 0.55, ease: 'none' }, 0)
        .to(red, { x: 10, duration: 0.08 }, 0.12)
        .to(cyan, { x: -10, duration: 0.08 }, 0.12)
        .to(main, { skewX: -4, duration: 0.07 }, 0.12)
        .to([red, cyan], { x: 0, y: 0, opacity: 0, duration: 0.22, ease: 'power3.out' }, 0.26)
        .to(main, { skewX: 0, duration: 0.22, ease: 'power3.out' }, 0.26);
    },
  },
];
