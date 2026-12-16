import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

let easesReady = false;
function ensureCustomEases() {
  if (easesReady) return;
  try {
    CustomEase.create('labHop', 'M0,0 C0.12,0 0.22,1.38 0.46,1.12 0.64,0.92 0.78,1.06 1,1');
    CustomEase.create('labWhip', 'M0,0 C0.75,0 0.16,1 1,1');
    easesReady = true;
  } catch {
    // Allow running in test stubs
  }
}

export const easesDemos = [
  {
    id: 'ease-bezier-compare',
    title: 'CustomEase Curve Race',
    category: 'eases',
    plugin: 'CustomEase',
    difficulty: 'Średni',
    duration: '1.6s',
    tags: ['customease', 'bezier', 'compare'],
    description: 'Porównanie 3 krzywych czasowych startujących jednocześnie: linear, autorska krzywa labWhip oraz sprężysta labHop.',
    code: `CustomEase.create('labWhip', 'M0,0 C0.75,0 0.16,1 1,1');
CustomEase.create('labHop', 'M0,0 C0.12,0 0.22,1.38 0.46,1.12 1,1');
gsap.to(linearDot, { x: 185, duration: 1.4, ease: 'none' });
gsap.to(whipDot,   { x: 185, duration: 1.4, ease: 'labWhip' });
gsap.to(hopDot,    { x: 185, duration: 1.4, ease: 'labHop' });`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-ease-race">
        <div class="v2-erow"><small>none</small><span><i class="v2-edot e1"></i></span></div>
        <div class="v2-erow"><small>whip</small><span><i class="v2-edot e2"></i></span></div>
        <div class="v2-erow"><small>hop</small><span><i class="v2-edot e3"></i></span></div>
      </div>`;
    },
    play(stage) {
      ensureCustomEases();
      const [d1, d2, d3] = stage.querySelectorAll('.v2-edot');
      gsap.set([d1, d2, d3], { x: 0 });
      return gsap
        .timeline()
        .to(d1, { x: 158, duration: 1.35, ease: 'none' }, 0)
        .to(d2, { x: 158, duration: 1.35, ease: easesReady ? 'labWhip' : 'expo.inOut' }, 0)
        .to(d3, { x: 158, duration: 1.35, ease: easesReady ? 'labHop' : 'back.out(1.7)' }, 0);
    },
  },
  {
    id: 'ease-rough-earthquake',
    title: 'RoughEase Tremor Shake',
    category: 'eases',
    plugin: 'EasePack',
    difficulty: 'Łatwy',
    duration: '1.1s',
    tags: ['roughease', 'shake', 'error'],
    description: 'Naturalne, nieregularne drżenie interfejsu z użyciem RoughEase — świetne do alertów, wstrząsów i glitchy.',
    code: `gsap.fromTo(card,
  { x: 0 },
  {
    x: 10,
    duration: 0.9,
    ease: 'rough({ template: none.out, strength: 2.2, points: 24, taper: out, randomize: true, clamp: false })'
  }
);`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-quake-card">
        <span class="v2-quake-dot">!</span>
        <div><strong>SEISMIC ALERT</strong><small>RoughEase · 24 pts</small></div>
      </div>`;
    },
    play(stage) {
      const card = stage.querySelector('.v2-quake-card');
      return gsap
        .timeline()
        .fromTo(
          card,
          { x: 0, rotation: 0 },
          {
            x: 11,
            rotation: 2.4,
            duration: 0.95,
            ease: 'rough({ template: none.out, strength: 2.4, points: 24, taper: out, randomize: true, clamp: false })',
          }
        )
        .to(card, { x: 0, rotation: 0, duration: 0.25 });
    },
  },
  {
    id: 'ease-slowmo-bullet',
    title: 'SlowMo Bullet-Time Pass',
    category: 'eases',
    plugin: 'EasePack',
    difficulty: 'Średni',
    duration: '1.8s',
    tags: ['slowmo', 'cinematic', 'timing'],
    description: 'Efekt kinowego spowolnienia w środku ruchu (SlowMo ease): szybki wlot, zawieszenie w kadrze i dynamiczny odjazd.',
    code: `gsap.fromTo(badge,
  { x: -130, opacity: 0 },
  { x: 130, opacity: 1, duration: 1.8, ease: 'slow(0.65, 0.85, false)' }
);`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-bullet-track">
        <div class="v2-bullet">BULLET TIME</div>
      </div>`;
    },
    play(stage) {
      const el = stage.querySelector('.v2-bullet');
      return gsap.fromTo(
        el,
        { x: -128, opacity: 0.2 },
        { x: 128, opacity: 1, duration: 1.85, ease: 'slow(0.65, 0.85, false)' }
      );
    },
  },
  {
    id: 'ease-exposcale-zoom',
    title: 'ExpoScale Optical Zoom',
    category: 'eases',
    plugin: 'EasePack',
    difficulty: 'Średni',
    duration: '1.8s',
    tags: ['exposcale', 'zoom', 'camera'],
    description: 'Płynne skalowanie wykładnicze ExpoScaleEase eliminujące wrażenie zwalniającego zoomu kamery przy dużych skalach.',
    code: `gsap.fromTo(target,
  { scale: 0.32, opacity: 0.4 },
  { scale: 2.35, opacity: 1, duration: 1.6, ease: 'expoScale(0.32, 2.35, none)' }
);`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-optic-box">
        <div class="v2-optic-ring"><span>ZOOM</span></div>
      </div>`;
    },
    play(stage) {
      const ring = stage.querySelector('.v2-optic-ring');
      return gsap
        .timeline()
        .fromTo(
          ring,
          { scale: 0.36, opacity: 0.35 },
          { scale: 2.1, opacity: 1, duration: 1.4, ease: 'expoScale(0.36, 2.1, none)' }
        )
        .to(ring, { scale: 1, duration: 0.45, ease: 'power3.out' });
    },
  },
  {
    id: 'ease-squash-jump',
    title: 'Squash & Stretch Bounce',
    category: 'eases',
    plugin: 'CustomEase',
    difficulty: 'Średni',
    duration: '1.5s',
    tags: ['squash', 'stretch', 'disney'],
    description: 'Zasada animacji Disneya (squash & stretch) zsynchronizowana ze skokiem w górę i miękkim lądowaniem.',
    code: `gsap.timeline()
  .to(cube, { scaleX: 1.32, scaleY: 0.68, duration: 0.16 })
  .to(cube, { y: -56, scaleX: 0.82, scaleY: 1.24, duration: 0.36, ease: 'power2.out' })
  .to(cube, { y: 0, scaleX: 1.28, scaleY: 0.72, duration: 0.36, ease: 'power2.in' })
  .to(cube, { scaleX: 1, scaleY: 1, duration: 0.45, ease: 'elastic.out(1, 0.45)' });`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-squash-stage">
        <div class="v2-squash-cube">HOP</div>
        <div class="v2-floor-line"></div>
      </div>`;
    },
    play(stage) {
      const cube = stage.querySelector('.v2-squash-cube');
      return gsap
        .timeline()
        .to(cube, { scaleX: 1.32, scaleY: 0.68, transformOrigin: '50% 100%', duration: 0.16, ease: 'power2.in' })
        .to(cube, { y: -56, scaleX: 0.82, scaleY: 1.24, duration: 0.38, ease: 'power2.out' })
        .to(cube, { y: 0, scaleX: 1.28, scaleY: 0.7, duration: 0.34, ease: 'power2.in' })
        .to(cube, { scaleX: 1, scaleY: 1, duration: 0.55, ease: 'elastic.out(1, 0.45)' });
    },
  },
];
