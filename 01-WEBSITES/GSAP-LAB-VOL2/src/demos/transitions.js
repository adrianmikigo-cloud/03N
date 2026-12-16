import gsap from 'gsap';

export const transitionsDemos = [
  {
    id: 'trans-liquid-wipe',
    title: 'Diagonal Liquid Wipe',
    category: 'transitions',
    plugin: 'GSAP Timeline',
    difficulty: 'Średni',
    duration: '1.6s',
    tags: ['transition', 'wipe', 'clippath'],
    description: 'Przejście między dwiema scenami za pomocą skośnej fali clip-path odsłaniającej następną stronę bez migania.',
    code: `gsap.timeline()
  .fromTo(cover, { clipPath: 'polygon(0 100%, 100% 100%, 100% 100%, 0 100%)' },
    { clipPath: 'polygon(0 0%, 100% 0%, 100% 100%, 0 100%)', duration: 0.55, ease: 'expo.inOut' })
  .to(cover, { clipPath: 'polygon(0 0%, 100% 0%, 100% 0%, 0 0%)', duration: 0.55, ease: 'expo.inOut' });`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-trans-box">
        <div class="v2-tr-scene is-a">SCENE A</div>
        <div class="v2-tr-scene is-b">SCENE B</div>
        <div class="v2-tr-wipe"></div>
      </div>`;
    },
    play(stage) {
      const b = stage.querySelector('.v2-tr-scene.is-b');
      const wipe = stage.querySelector('.v2-tr-wipe');
      gsap.set(b, { opacity: 0 });
      return gsap
        .timeline()
        .fromTo(
          wipe,
          { clipPath: 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)' },
          { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: 0.55, ease: 'expo.inOut' }
        )
        .set(b, { opacity: 1 })
        .to(wipe, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)', duration: 0.55, ease: 'expo.inOut' });
    },
  },
  {
    id: 'trans-pixel-dissolve',
    title: 'Pixel Block Dissolve',
    category: 'transitions',
    plugin: 'GSAP Stagger',
    difficulty: 'Łatwy',
    duration: '1.5s',
    tags: ['pixels', 'blocks', 'dissolve'],
    description: 'Przełączenie widoku siatką 24 losowo znikających bloków — popularny motyw przejść retro-digital.',
    code: `gsap.timeline()
  .to(tiles, { scale: 0, opacity: 0, duration: 0.35, stagger: { amount: 0.65, from: 'random' } })
  .to(tiles, { scale: 1, opacity: 1, duration: 0.35, stagger: { amount: 0.45, from: 'center' } });`,
    renderStage(stage) {
      const tiles = Array.from({ length: 24 }, () => '<span></span>').join('');
      stage.innerHTML = `<div class="v2-pix-wrap"><b>REVEALED</b><div class="v2-pix-grid">${tiles}</div></div>`;
    },
    play(stage) {
      const tiles = stage.querySelectorAll('.v2-pix-grid span');
      return gsap
        .timeline()
        .fromTo(
          tiles,
          { scale: 1, opacity: 1 },
          { scale: 0, opacity: 0, duration: 0.32, stagger: { amount: 0.6, from: 'random' }, ease: 'power2.in' }
        )
        .to(tiles, { scale: 1, opacity: 1, duration: 0.32, stagger: { amount: 0.4, from: 'center' }, ease: 'power2.out', delay: 0.25 });
    },
  },
  {
    id: 'trans-kinetic-loader',
    title: 'Morphing Kinetic Loader',
    category: 'transitions',
    plugin: 'GSAP Timeline',
    difficulty: 'Łatwy',
    duration: '1.6s',
    tags: ['loader', 'spinner', 'morph'],
    description: 'Minimalistyczny preloader przekształcający 4 kwadraty w diamenty przy jednoczesnym obrocie i skalowaniu.',
    code: `gsap.timeline({ repeat: 1 })
  .to(wrap, { rotation: 90, duration: 0.55, ease: 'expo.inOut' })
  .to(dots, { borderRadius: '50%', scale: 0.68, duration: 0.35, stagger: 0.05 }, 0)
  .to(dots, { borderRadius: '6px', scale: 1, duration: 0.35, stagger: 0.05 }, 0.35);`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-loader"><i></i><i></i><i></i><i></i></div>`;
    },
    play(stage) {
      const wrap = stage.querySelector('.v2-loader');
      const dots = wrap.querySelectorAll('i');
      return gsap
        .timeline({ repeat: 1 })
        .fromTo(wrap, { rotation: 0 }, { rotation: 90, duration: 0.72, ease: 'expo.inOut' }, 0)
        .to(dots, { borderRadius: '50%', scale: 0.62, duration: 0.35, stagger: 0.04, ease: 'power2.in' }, 0)
        .to(dots, { borderRadius: '6px', scale: 1, duration: 0.35, stagger: 0.04, ease: 'back.out(1.6)' }, 0.35);
    },
  },
  {
    id: 'trans-radar-sweep',
    title: 'Sonar Radar Sweep',
    category: 'transitions',
    plugin: 'GSAP Timeline',
    difficulty: 'Łatwy',
    duration: '2.0s',
    tags: ['radar', 'sonar', 'pulse'],
    description: 'Obrotowy skaner radarowy wysyłający koncentryczne impulsy i podświetlający wykryty punkt docelowy.',
    code: `gsap.timeline()
  .to(beam, { rotation: 360, duration: 1.6, ease: 'none' }, 0)
  .fromTo(pulse, { scale: 0.2, opacity: 0.9 }, { scale: 1.8, opacity: 0, duration: 1.4 }, 0.1)
  .fromTo(blip, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, yoyo: true, repeat: 1 }, 0.75);`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-radar">
        <div class="v2-radar-pulse"></div>
        <div class="v2-radar-beam"></div>
        <i class="v2-radar-blip"></i>
      </div>`;
    },
    play(stage) {
      const beam = stage.querySelector('.v2-radar-beam');
      const pulse = stage.querySelector('.v2-radar-pulse');
      const blip = stage.querySelector('.v2-radar-blip');
      return gsap
        .timeline()
        .fromTo(beam, { rotation: 0 }, { rotation: 360, duration: 1.65, ease: 'none' }, 0)
        .fromTo(pulse, { scale: 0.2, opacity: 0.85 }, { scale: 1.9, opacity: 0, duration: 1.4, ease: 'power1.out' }, 0.1)
        .fromTo(blip, { scale: 0, opacity: 0 }, { scale: 1.35, opacity: 1, duration: 0.25, yoyo: true, repeat: 1 }, 0.55);
    },
  },
  {
    id: 'trans-split-shutter',
    title: '5-Blade Camera Shutter',
    category: 'transitions',
    plugin: 'GSAP Stagger',
    difficulty: 'Średni',
    duration: '1.5s',
    tags: ['shutter', 'blades', 'camera'],
    description: 'Kinowa migawka złożona z 5 poziomych listew otwierających się i zamykających z centrum kadru.',
    code: `gsap.timeline()
  .to(blades, { scaleY: 0, duration: 0.45, stagger: { each: 0.06, from: 'center' }, ease: 'expo.inOut' })
  .to(blades, { scaleY: 1, duration: 0.45, stagger: { each: 0.06, from: 'edges' }, ease: 'expo.inOut', delay: 0.25 });`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-shutter">
        <span class="v2-sh-label">FRAME 2027</span>
        <div class="v2-sh-blades"><i></i><i></i><i></i><i></i><i></i></div>
      </div>`;
    },
    play(stage) {
      const blades = stage.querySelectorAll('.v2-sh-blades i');
      return gsap
        .timeline()
        .fromTo(
          blades,
          { scaleY: 1 },
          { scaleY: 0, transformOrigin: '50% 50%', duration: 0.45, stagger: { each: 0.06, from: 'center' }, ease: 'expo.inOut' }
        )
        .to(blades, { scaleY: 1, duration: 0.45, stagger: { each: 0.06, from: 'edges' }, ease: 'expo.inOut', delay: 0.35 });
    },
  },
];
