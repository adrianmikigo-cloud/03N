import gsap from 'gsap';
import { Flip } from 'gsap/Flip';

gsap.registerPlugin(Flip);

export const motionDemos = [
  {
    id: 'flip-card-3d',
    title: '3D Flip Card',
    category: 'motion',
    plugin: 'GSAP Core',
    difficulty: 'Łatwy',
    duration: '1.4s',
    description: 'Płynny obrót dwustronnej karty w przestrzeni 3D (rotateY 180°) z subtelnym uniesieniem i zmianą rewersu.',
    tags: ['flip', 'card', '3d', 'perspective'],
    code: `gsap.timeline()
  .to(card, { scale: 1.06, duration: 0.2, ease: 'power2.out' })
  .to(card, { rotateY: 180, duration: 0.85, ease: 'power3.inOut' })
  .to(card, { scale: 1, duration: 0.25, ease: 'power2.out' }, '-=0.25');`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-flip3d-wrap">
          <div class="d-flip3d-card" data-role="card">
            <div class="d-flip3d-face d-flip3d-front">
              <span>FRONT</span>
              <strong>01</strong>
            </div>
            <div class="d-flip3d-face d-flip3d-back">
              <span>REVERS</span>
              <strong>GSAP</strong>
            </div>
          </div>
        </div>`;
    },
    play(stage) {
      const card = stage.querySelector('[data-role="card"]');
      const current = Number(gsap.getProperty(card, 'rotationY')) || 0;
      const target = current >= 90 ? 0 : 180;
      return gsap.timeline()
        .to(card, { scale: 1.08, duration: 0.2, ease: 'power2.out' })
        .to(card, { rotationY: target, duration: 0.8, ease: 'power3.inOut' })
        .to(card, { scale: 1, duration: 0.25, ease: 'power2.out' }, '-=0.2');
    },
  },
  {
    id: 'flip-layout-shuffle',
    title: 'FLIP Grid Shuffle',
    category: 'motion',
    plugin: 'Flip',
    difficulty: 'Średni',
    duration: '0.9s',
    description: 'Oficjalny plugin GSAP Flip zapamiętuje pozycje kafelków, przetasowuje je w DOM i płynnie animuje zmianę układu.',
    tags: ['flip', 'layout', 'shuffle', 'grid'],
    code: `const tiles = gsap.utils.toArray(container.children);
const state = Flip.getState(tiles);
for (let i = tiles.length - 1; i > 0; i--) {
  const j = (i + 1) % tiles.length;
  container.appendChild(tiles[j]);
}
Flip.from(state, { duration: 0.75, ease: 'power3.inOut', stagger: 0.04, absolute: true });`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-flipgrid" data-role="grid">
          <div class="fg-tile fg-a">A</div>
          <div class="fg-tile fg-b">B</div>
          <div class="fg-tile fg-c">C</div>
          <div class="fg-tile fg-d">D</div>
        </div>`;
    },
    play(stage) {
      const grid = stage.querySelector('[data-role="grid"]');
      const tiles = gsap.utils.toArray(grid.children);
      const state = Flip.getState(tiles);
      grid.appendChild(tiles[0]);
      grid.insertBefore(tiles[tiles.length - 1], grid.firstChild);
      return Flip.from(state, {
        duration: 0.78,
        ease: 'power3.inOut',
        stagger: 0.045,
        scale: true,
      });
    },
  },
  {
    id: 'elastic-accordion',
    title: 'Morphing Accordion',
    category: 'motion',
    plugin: 'GSAP Core',
    difficulty: 'Łatwy',
    duration: '1.3s',
    description: 'Płynne rozwijanie i zwijanie paneli akordeonu z rotacją wskaźnika i kaskadowym odsłanianiem treści.',
    tags: ['accordion', 'height', 'ui', 'panel'],
    code: `gsap.timeline()
  .to(body1, { height: 'auto', opacity: 1, duration: 0.45, ease: 'power3.out' })
  .to(chev1, { rotation: 180, duration: 0.35 }, '<')
  .to(body1, { height: 0, opacity: 0, duration: 0.4, ease: 'power2.in' }, '+=0.35')
  .to(body2, { height: 'auto', opacity: 1, duration: 0.45, ease: 'power3.out' }, '<0.1');`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-acc">
          <div class="acc-item" data-i="0">
            <div class="acc-head"><span>Timeline Control</span><em>▾</em></div>
            <div class="acc-body"><p>Precyzyjne sekwencjonowanie i etykiety.</p></div>
          </div>
          <div class="acc-item" data-i="1">
            <div class="acc-head"><span>Zero Layout Thrash</span><em>▾</em></div>
            <div class="acc-body"><p>Akceleracja GPU dla transform i opacity.</p></div>
          </div>
        </div>`;
    },
    play(stage) {
      const items = stage.querySelectorAll('.acc-item');
      const b0 = items[0].querySelector('.acc-body');
      const b1 = items[1].querySelector('.acc-body');
      const e0 = items[0].querySelector('em');
      const e1 = items[1].querySelector('em');
      gsap.set([b0, b1], { height: 0, opacity: 0 });
      gsap.set([e0, e1], { rotation: 0 });
      return gsap.timeline()
        .to(b0, { height: 42, opacity: 1, duration: 0.45, ease: 'power3.out' })
        .to(e0, { rotation: 180, duration: 0.3 }, '<')
        .to(b0, { height: 0, opacity: 0, duration: 0.35, ease: 'power2.in' }, '+=0.25')
        .to(e0, { rotation: 0, duration: 0.3 }, '<')
        .to(b1, { height: 42, opacity: 1, duration: 0.45, ease: 'power3.out' }, '<0.1')
        .to(e1, { rotation: 180, duration: 0.3 }, '<');
    },
  },
  {
    id: 'shared-tab-indicator',
    title: 'Sliding Pill Indicator',
    category: 'motion',
    plugin: 'GSAP Core',
    difficulty: 'Łatwy',
    duration: '1.6s',
    description: 'Płynący wskaźnik aktywnej zakładki dopasowujący pozycję x i szerokość w oparciu o rzeczywiste wymiary przycisku.',
    tags: ['tabs', 'indicator', 'pill', 'navigation'],
    code: `const moveTo = (tab) => {
  gsap.to(pill, {
    x: tab.offsetLeft,
    width: tab.offsetWidth,
    duration: 0.45,
    ease: 'elastic.out(1, 0.72)'
  });
};`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-tabs-wrap">
          <div class="d-tabs" data-role="tabs">
            <span class="d-tab-pill" data-role="pill"></span>
            <button type="button" class="d-tab is-active">Design</button>
            <button type="button" class="d-tab">Code</button>
            <button type="button" class="d-tab">FX</button>
            <button type="button" class="d-tab">Ship</button>
          </div>
          <div class="d-tab-note" data-role="note">Aktywna zakładka: Design</div>
        </div>`;
      const tabs = stage.querySelectorAll('.d-tab');
      const pill = stage.querySelector('[data-role="pill"]');
      const note = stage.querySelector('[data-role="note"]');
      tabs.forEach((btn) => {
        btn.addEventListener('click', () => {
          tabs.forEach((t) => t.classList.remove('is-active'));
          btn.classList.add('is-active');
          note.textContent = `Aktywna zakładka: ${btn.textContent}`;
          gsap.to(pill, { x: btn.offsetLeft, width: btn.offsetWidth, duration: 0.45, ease: 'elastic.out(1, 0.72)' });
        });
      });
    },
    play(stage) {
      const tabs = stage.querySelectorAll('.d-tab');
      const pill = stage.querySelector('[data-role="pill"]');
      const note = stage.querySelector('[data-role="note"]');
      const tl = gsap.timeline();
      const setTab = (i) => {
        tabs.forEach((t, idx) => t.classList.toggle('is-active', idx === i));
        note.textContent = `Aktywna zakładka: ${tabs[i].textContent}`;
      };
      tabs.forEach((btn, i) => {
        tl.to(pill, {
          x: btn.offsetLeft || i * 54,
          width: btn.offsetWidth || 50,
          duration: 0.4,
          ease: 'elastic.out(1, 0.75)',
          onStart: () => setTab(i),
        }, i * 0.42);
      });
      return tl;
    },
  },
  {
    id: 'floating-orbital-ui',
    title: 'Orbital Float System',
    category: 'motion',
    plugin: 'GSAP Core',
    difficulty: 'Średni',
    duration: '∞ (pętla)',
    description: 'Wielowarstwowy układ orbitalny z niezależnymi satelitami krążącymi wokół rdzenia i subtelnym oddechem skali.',
    tags: ['orbit', 'float', 'loop', 'hero'],
    code: `gsap.to('.orb-ring-a', { rotation: 360, duration: 8, repeat: -1, ease: 'none' });
gsap.to('.orb-ring-b', { rotation: -360, duration: 12, repeat: -1, ease: 'none' });
gsap.to('.orb-core', { scale: 1.12, duration: 1.2, repeat: -1, yoyo: true, ease: 'sine.inOut' });`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-orbit">
          <div class="orb-ring orb-ring-a"><span></span></div>
          <div class="orb-ring orb-ring-b"><span></span></div>
          <div class="orb-core">GSAP</div>
        </div>`;
    },
    play(stage) {
      const tl = gsap.timeline();
      gsap.to(stage.querySelector('.orb-ring-a'), { rotation: 360, duration: 6.5, repeat: -1, ease: 'none' });
      gsap.to(stage.querySelector('.orb-ring-b'), { rotation: -360, duration: 10, repeat: -1, ease: 'none' });
      tl.fromTo(
        stage.querySelector('.orb-core'),
        { scale: 0.94 },
        { scale: 1.1, duration: 1.1, repeat: -1, yoyo: true, ease: 'sine.inOut' }
      );
      return tl;
    },
  },
  {
    id: 'perspective-stack-deck',
    title: 'Perspective Card Deck',
    category: 'motion',
    plugin: 'GSAP Core',
    difficulty: 'Średni',
    duration: '1.5s',
    description: 'Kaskadowy stos 3 kart rozkładany w wachlarz z głębią, obrotem i efektem tasowania przedniej karty na koniec.',
    tags: ['deck', 'cards', 'fan', 'stack'],
    code: `const tl = gsap.timeline();
tl.to(cards, {
  x: (i) => (i - 1) * 44,
  rotation: (i) => (i - 1) * 9,
  y: (i) => Math.abs(i - 1) * 8,
  duration: 0.55,
  stagger: 0.06,
  ease: 'back.out(1.4)'
}).to(cards, { x: 0, rotation: 0, y: (i) => i * -6, duration: 0.5, ease: 'power3.inOut' }, '+=0.35');`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-deck">
          <div class="dk-card dk-1"><span>01</span><strong>BASE</strong></div>
          <div class="dk-card dk-2"><span>02</span><strong>FLOW</strong></div>
          <div class="dk-card dk-3"><span>03</span><strong>PEAK</strong></div>
        </div>`;
    },
    play(stage) {
      const cards = stage.querySelectorAll('.dk-card');
      return gsap.timeline()
        .to(cards, {
          x: (i) => (i - 1) * 46,
          rotation: (i) => (i - 1) * 10,
          y: (i) => Math.abs(i - 1) * 8,
          duration: 0.55,
          stagger: 0.06,
          ease: 'back.out(1.5)',
        })
        .to(cards, {
          x: 0,
          rotation: 0,
          y: (i) => (i - 1) * -6,
          duration: 0.5,
          stagger: 0.04,
          ease: 'power3.inOut',
        }, '+=0.3');
    },
  },
];
