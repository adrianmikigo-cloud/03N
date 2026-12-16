import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { TextPlugin } from 'gsap/TextPlugin';

gsap.registerPlugin(SplitText, ScrambleTextPlugin, TextPlugin);

export const textDemos = [
  {
    id: 'text-reveal-mask',
    title: 'Text Reveal (Mask Wipe)',
    category: 'text',
    plugin: 'GSAP Core',
    difficulty: 'Łatwy',
    duration: '1.2s',
    description: 'Wielowierszowe odsłanianie typografii spod niewidzialnej maski overflow: hidden z płynnym hamowaniem power4.out.',
    tags: ['text', 'reveal', 'mask', 'headline'],
    code: `const lines = stage.querySelectorAll('.tr-line > span');
const tl = gsap.timeline();
tl.fromTo(lines,
  { yPercent: 115, opacity: 0.25 },
  { yPercent: 0, opacity: 1, duration: 0.85, stagger: 0.14, ease: 'power4.out' }
);`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-text-reveal">
          <div class="tr-line"><span>PRECISION</span></div>
          <div class="tr-line"><span class="is-accent">MOTION</span></div>
          <div class="tr-line"><span>ENGINE 2027</span></div>
        </div>`;
    },
    play(stage) {
      const lines = stage.querySelectorAll('.tr-line > span');
      return gsap.timeline().fromTo(
        lines,
        { yPercent: 118, opacity: 0.2 },
        { yPercent: 0, opacity: 1, duration: 0.85, stagger: 0.13, ease: 'power4.out' }
      );
    },
  },
  {
    id: 'split-text-chars',
    title: 'Split Text (Characters 3D)',
    category: 'text',
    plugin: 'SplitText',
    difficulty: 'Średni',
    duration: '1.3s',
    description: 'Oficjalny plugin SplitText dzieli nagłówek na pojedyncze litery i obraca każdą z nich w perspektywie 3D z kaskadowym opóźnieniem.',
    tags: ['split', 'chars', '3d', 'typography'],
    code: `const split = SplitText.create(el, { type: 'chars' });
const tl = gsap.timeline();
tl.fromTo(split.chars,
  { y: 38, opacity: 0, rotationX: -85, transformOrigin: '50% 100% -18px' },
  { y: 0, opacity: 1, rotationX: 0, duration: 0.72, stagger: 0.04, ease: 'back.out(1.6)' }
);`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-split-wrap">
          <div class="d-split-target" data-role="chars">KINETIC LAB</div>
          <div class="d-split-sub">SplitText · 11 znaków 3D</div>
        </div>`;
    },
    play(stage) {
      const el = stage.querySelector('[data-role="chars"]');
      const split = SplitText.create(el, { type: 'chars' });
      const tl = gsap.timeline().fromTo(
        split.chars,
        { y: 36, opacity: 0, rotationX: -85, transformOrigin: '50% 100% -16px' },
        { y: 0, opacity: 1, rotationX: 0, duration: 0.7, stagger: 0.04, ease: 'back.out(1.6)' }
      );
      return tl;
    },
  },
  {
    id: 'split-text-words',
    title: 'Split Text (Words Spring)',
    category: 'text',
    plugin: 'SplitText',
    difficulty: 'Łatwy',
    duration: '1.4s',
    description: 'Podział zdania na słowa za pomocą SplitText z lekkim pochyleniem (skewX) i sprężystym doskokiem każdego wyrazu.',
    tags: ['split', 'words', 'skew', 'editorial'],
    code: `const split = SplitText.create(el, { type: 'words' });
const tl = gsap.timeline();
tl.fromTo(split.words,
  { y: 28, opacity: 0, skewX: -12 },
  { y: 0, opacity: 1, skewX: 0, duration: 0.65, stagger: 0.09, ease: 'power3.out' }
);`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-words-wrap">
          <p class="d-words-target" data-role="words">Każde słowo wchodzi z własnym rytmem i sprężystym opóźnieniem.</p>
        </div>`;
    },
    play(stage) {
      const el = stage.querySelector('[data-role="words"]');
      const split = SplitText.create(el, { type: 'words' });
      return gsap.timeline().fromTo(
        split.words,
        { y: 28, opacity: 0, skewX: -12 },
        { y: 0, opacity: 1, skewX: 0, duration: 0.65, stagger: 0.085, ease: 'power3.out' }
      );
    },
  },
  {
    id: 'kinetic-scramble',
    title: 'Scramble Text Decode',
    category: 'text',
    plugin: 'ScrambleTextPlugin',
    difficulty: 'Średni',
    duration: '1.7s',
    description: 'Dekodowanie hasła z losowych znaków za pomocą ScrambleTextPlugin — efekt terminala sci-fi bez ręcznych pętli setInterval.',
    tags: ['scramble', 'decode', 'terminal', 'cyber'],
    code: `gsap.timeline()
  .to(el, {
    duration: 1.15,
    scrambleText: { text: 'SIGNAL LOCKED', chars: 'upperAndLowerCase', speed: 0.55 }
  })
  .to(sub, {
    duration: 0.8,
    scrambleText: { text: '60 FPS · VERIFIED', chars: '01#$%&' }
  }, '-=0.45');`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-scramble-wrap">
          <span class="d-scramble-tag">STATUS // LIVE</span>
          <div class="d-scramble-main" data-role="main">SYSTEM READY</div>
          <div class="d-scramble-sub" data-role="sub">00% · STANDBY</div>
        </div>`;
    },
    play(stage) {
      const main = stage.querySelector('[data-role="main"]');
      const sub = stage.querySelector('[data-role="sub"]');
      main.textContent = '##$%&@*!+=/';
      sub.textContent = '00% · STANDBY';
      return gsap.timeline()
        .to(main, {
          duration: 1.15,
          scrambleText: { text: 'SIGNAL LOCKED', chars: '01ABCDEF#%/', speed: 0.55 },
          ease: 'none',
        })
        .to(sub, {
          duration: 0.85,
          scrambleText: { text: '60 FPS · VERIFIED', chars: '01#$%&' },
          ease: 'none',
        }, '-=0.5');
    },
  },
  {
    id: 'typewriter-cursor',
    title: 'Typewriter & Blink Cursor',
    category: 'text',
    plugin: 'TextPlugin',
    difficulty: 'Łatwy',
    duration: '1.9s',
    description: 'Płynne pisanie polecenia z pomocą TextPlugin oraz niezależnie mrugający kursor sterowany timeline GSAP.',
    tags: ['typewriter', 'text', 'cursor', 'terminal'],
    code: `const tl = gsap.timeline();
tl.fromTo(textEl,
  { text: '' },
  { text: 'gsap.to(".hero", { y: 0 });', duration: 1.6, ease: 'none' }
);
gsap.to(cursor, { opacity: 0, duration: 0.45, repeat: -1, yoyo: true, ease: 'steps(1)' });`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-type-wrap">
          <div class="d-type-bar"><span></span><span></span><span></span><em>studio.js</em></div>
          <div class="d-type-line">
            <span class="d-type-prompt">&gt;</span>
            <span class="d-type-text" data-role="type"></span>
            <span class="d-type-cursor" data-role="cursor"></span>
          </div>
        </div>`;
    },
    play(stage) {
      const textEl = stage.querySelector('[data-role="type"]');
      const cursor = stage.querySelector('[data-role="cursor"]');
      const tl = gsap.timeline();
      tl.fromTo(
        textEl,
        { text: '' },
        { text: 'gsap.to(".hero", { y: 0 });', duration: 1.65, ease: 'none' }
      );
      gsap.fromTo(cursor, { opacity: 1 }, { opacity: 0, duration: 0.45, repeat: -1, yoyo: true, ease: 'steps(1)' });
      return tl;
    },
  },
  {
    id: 'variable-tracking-wave',
    title: 'Letter Tracking Wave',
    category: 'text',
    plugin: 'GSAP Core',
    difficulty: 'Średni',
    duration: '1.5s',
    description: 'Dynamiczne rozszerzanie odstępów między literami (letter-spacing) połączone z falowym unoszeniem i rozjaśnianiem glifów.',
    tags: ['tracking', 'wave', 'spacing', 'display'],
    code: `const chars = stage.querySelectorAll('.d-wave-char');
gsap.timeline()
  .fromTo(title, { letterSpacing: '-0.08em' }, { letterSpacing: '0.18em', duration: 0.9, ease: 'power3.inOut' })
  .to(chars, { y: -14, color: 'var(--accent)', duration: 0.35, stagger: { each: 0.055, yoyo: true, repeat: 1 }, ease: 'sine.inOut' }, 0.15)
  .to(title, { letterSpacing: '0.04em', duration: 0.55, ease: 'power2.out' });`,
    renderStage(stage) {
      const letters = [...'WAVELAB'];
      stage.innerHTML = `
        <div class="d-wave-wrap">
          <div class="d-wave-title" data-role="title">
            ${letters.map((c) => `<span class="d-wave-char">${c}</span>`).join('')}
          </div>
          <span class="d-wave-caption">tracking + yoyo wave</span>
        </div>`;
    },
    play(stage) {
      const title = stage.querySelector('[data-role="title"]');
      const chars = stage.querySelectorAll('.d-wave-char');
      return gsap.timeline()
        .fromTo(title, { letterSpacing: '-0.08em' }, { letterSpacing: '0.18em', duration: 0.85, ease: 'power3.inOut' })
        .fromTo(
          chars,
          { y: 0, opacity: 0.65 },
          {
            y: -14,
            opacity: 1,
            color: 'var(--accent)',
            duration: 0.32,
            stagger: { each: 0.055, yoyo: true, repeat: 1 },
            ease: 'sine.inOut',
          },
          0.12
        )
        .to(title, { letterSpacing: '0.05em', duration: 0.45, ease: 'power2.out' });
    },
  },
];
