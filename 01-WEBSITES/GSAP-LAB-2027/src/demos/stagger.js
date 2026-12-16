import gsap from 'gsap';

export const staggerDemos = [
  {
    id: 'stagger-grid-wave',
    title: '2D Grid Ripple Stagger',
    category: 'stagger',
    plugin: 'GSAP Stagger',
    difficulty: 'Łatwy',
    duration: '1.6s',
    description: 'Macierz 5×4 kafelków pulsuje falą rozchodzącą się koncentrycznie od środka dzięki stagger: { grid: [4,5], from: "center" }.',
    tags: ['stagger', 'grid', 'ripple', 'matrix'],
    code: `gsap.fromTo('.gw-tile',
  { scale: 1, backgroundColor: 'var(--surface-3)' },
  {
    scale: 0.35, borderRadius: '50%', backgroundColor: 'var(--accent)',
    duration: 0.48, yoyo: true, repeat: 1, ease: 'power2.inOut',
    stagger: { amount: 0.72, grid: [4, 5], from: 'center' }
  }
);`,
    renderStage(stage) {
      const cells = Array.from({ length: 20 }, () => '<span class="gw-tile"></span>').join('');
      stage.innerHTML = `<div class="d-grid-wave">${cells}</div>`;
    },
    play(stage) {
      const tiles = stage.querySelectorAll('.gw-tile');
      return gsap.fromTo(
        tiles,
        { scale: 1, opacity: 0.75 },
        {
          scale: 0.38,
          borderRadius: '50%',
          opacity: 1,
          backgroundColor: 'var(--accent)',
          duration: 0.42,
          yoyo: true,
          repeat: 1,
          ease: 'power2.inOut',
          stagger: { amount: 0.65, grid: [4, 5], from: 'center' },
        }
      );
    },
  },
  {
    id: 'stagger-domino-fall',
    title: 'Domino Chain Reaction',
    category: 'stagger',
    plugin: 'GSAP Stagger',
    difficulty: 'Łatwy',
    duration: '1.5s',
    description: 'Sekwencja 9 pionowych bloków przewracających się jak klocki domina względem dolnej krawędzi transformOrigin: "bottom center".',
    tags: ['stagger', 'domino', 'chain', 'rotation'],
    code: `gsap.timeline()
  .fromTo('.dm-bar', { rotation: 0 }, {
    rotation: (i) => (i === 8 ? 82 : 66),
    transformOrigin: 'bottom center',
    duration: 0.38, stagger: 0.085, ease: 'power2.in'
  })
  .to('.dm-bar', { rotation: 0, duration: 0.55, stagger: { each: 0.04, from: 'end' }, ease: 'elastic.out(1, 0.7)' }, '+=0.2');`,
    renderStage(stage) {
      const bars = Array.from({ length: 9 }, (_, i) => `<span class="dm-bar" style="height:${46 + (i % 3) * 10}px"></span>`).join('');
      stage.innerHTML = `<div class="d-domino">${bars}</div>`;
    },
    play(stage) {
      const bars = stage.querySelectorAll('.dm-bar');
      return gsap.timeline()
        .fromTo(
          bars,
          { rotation: 0 },
          {
            rotation: (i) => (i === bars.length - 1 ? 82 : 62),
            transformOrigin: 'bottom center',
            duration: 0.35,
            stagger: 0.08,
            ease: 'power2.in',
          }
        )
        .to(
          bars,
          { rotation: 0, duration: 0.55, stagger: { each: 0.035, from: 'end' }, ease: 'elastic.out(1, 0.7)' },
          '+=0.18'
        );
    },
  },
  {
    id: 'cinematic-intro-mini',
    title: 'Mini Cinematic Intro',
    category: 'stagger',
    plugin: 'GSAP Timeline',
    difficulty: 'Średni',
    duration: '1.9s',
    description: 'Filmowa czołówka w miniaturze: rozchylenie pasów letterbox, puls emblematu, wejście tytułu oraz błysk światła.',
    tags: ['intro', 'cinematic', 'letterbox', 'timeline'],
    code: `gsap.timeline()
  .fromTo(bars, { scaleY: 1 }, { scaleY: 0.25, duration: 0.6, ease: 'power4.inOut' })
  .fromTo(title, { letterSpacing: '0.45em', opacity: 0 }, { letterSpacing: '0.14em', opacity: 1, duration: 0.8, ease: 'power3.out' }, 0.25)
  .fromTo(sweep, { xPercent: -120 }, { xPercent: 220, duration: 0.8, ease: 'power2.inOut' }, 0.55);`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-cinema">
          <div class="dc-bar dc-top"></div>
          <div class="dc-bar dc-bot"></div>
          <div class="dc-title">PREMIERE 2027</div>
          <div class="dc-sub">DIRECTOR'S CUT</div>
          <div class="dc-sweep"></div>
        </div>`;
    },
    play(stage) {
      const top = stage.querySelector('.dc-top');
      const bot = stage.querySelector('.dc-bot');
      const title = stage.querySelector('.dc-title');
      const sub = stage.querySelector('.dc-sub');
      const sweep = stage.querySelector('.dc-sweep');
      return gsap.timeline()
        .fromTo([top, bot], { scaleY: 1.9 }, { scaleY: 1, duration: 0.62, ease: 'power4.inOut' }, 0)
        .fromTo(title, { letterSpacing: '0.48em', opacity: 0, scale: 0.9 }, { letterSpacing: '0.16em', opacity: 1, scale: 1, duration: 0.85, ease: 'power3.out' }, 0.22)
        .fromTo(sub, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }, 0.55)
        .fromTo(sweep, { xPercent: -130 }, { xPercent: 240, duration: 0.78, ease: 'power2.inOut' }, 0.62);
    },
  },
  {
    id: 'nested-master-timeline',
    title: 'Master / Sub Timeline',
    category: 'stagger',
    plugin: 'GSAP Timeline',
    difficulty: 'Zaawansowany',
    duration: '1.9s',
    description: 'Trzy niezależne pod-timeline (Intro, Beat, Outro) spięte pod jednym master timeline z ruchomą głowicą playhead.',
    tags: ['timeline', 'master', 'playhead', 'sequence'],
    code: `const master = gsap.timeline({ onUpdate: () => gsap.set(head, { left: master.progress() * 100 + '%' }) });
master.add(subA, 0).add(subB, 0.55).add(subC, 1.15);`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-nseq">
          <div class="ns-head" data-role="head"></div>
          <div class="ns-lane"><span>A</span><i class="ns-clip ns-a"></i></div>
          <div class="ns-lane"><span>B</span><i class="ns-clip ns-b"></i></div>
          <div class="ns-lane"><span>C</span><i class="ns-clip ns-c"></i></div>
        </div>`;
    },
    play(stage) {
      const head = stage.querySelector('[data-role="head"]');
      const a = stage.querySelector('.ns-a');
      const b = stage.querySelector('.ns-b');
      const c = stage.querySelector('.ns-c');
      const master = gsap.timeline({
        onUpdate: () => gsap.set(head, { left: `${master.progress() * 100}%` }),
      });
      master
        .fromTo(a, { scaleX: 0, opacity: 0.4, transformOrigin: 'left center' }, { scaleX: 1, opacity: 1, duration: 0.55, ease: 'power2.out' }, 0)
        .fromTo(b, { scaleX: 0, opacity: 0.4, transformOrigin: 'left center' }, { scaleX: 1, opacity: 1, duration: 0.65, ease: 'power2.out' }, 0.48)
        .fromTo(c, { scaleX: 0, opacity: 0.4, transformOrigin: 'left center' }, { scaleX: 1, opacity: 1, duration: 0.6, ease: 'power2.out' }, 1.05);
      return master;
    },
  },
  {
    id: 'stagger-bar-spectrum',
    title: 'Audio Spectrum Bars',
    category: 'stagger',
    plugin: 'GSAP Stagger',
    difficulty: 'Łatwy',
    duration: '∞ (pętla)',
    description: '14 słupków korektora dźwięku drgających w asynchronicznych falach harmonicznych ze stagger: { from: "edges" }.',
    tags: ['stagger', 'audio', 'bars', 'equalizer'],
    code: `gsap.fromTo('.sp-bar',
  { scaleY: 0.18 },
  {
    scaleY: (i) => 0.4 + Math.abs(Math.sin(i * 0.9)) * 0.6,
    duration: 0.48, repeat: -1, yoyo: true, ease: 'sine.inOut',
    stagger: { each: 0.065, from: 'center' }
  }
);`,
    renderStage(stage) {
      const bars = Array.from({ length: 14 }, () => '<span class="sp-bar"></span>').join('');
      stage.innerHTML = `<div class="d-spectrum">${bars}</div>`;
    },
    play(stage) {
      const bars = stage.querySelectorAll('.sp-bar');
      return gsap.fromTo(
        bars,
        { scaleY: 0.18 },
        {
          scaleY: (i) => 0.45 + Math.abs(Math.sin(i * 0.85 + 0.6)) * 0.55,
          transformOrigin: 'bottom center',
          duration: 0.44,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          stagger: { each: 0.06, from: 'center' },
        }
      );
    },
  },
];
