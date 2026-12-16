import gsap from 'gsap';

export const scrollToDemos = [
  {
    id: 'scrollto-chapter-nav',
    title: 'Smooth Chapter Navigator',
    category: 'scrollto',
    plugin: 'ScrollToPlugin',
    difficulty: 'Łatwy',
    duration: '1.8s',
    tags: ['scrollto', 'chapters', 'nav'],
    description: 'Programatyczne skakanie między rozdziałami dokumentu za pomocą ScrollToPlugin z płynnym offsetem i wyhamowaniem.',
    code: `gsap.to(scroller, {
  scrollTo: { y: targetSection, offsetY: 6 },
  duration: 0.8,
  ease: 'power3.inOut'
});`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-st-wrap">
        <div class="v2-st-nav"><span>I</span><span>II</span><span>III</span></div>
        <div class="v2-st-view">
          <div class="v2-st-page">CH 01 · INTRO</div>
          <div class="v2-st-page is-2">CH 02 · ENGINE</div>
          <div class="v2-st-page is-3">CH 03 · DEPLOY</div>
        </div>
      </div>`;
    },
    play(stage) {
      const view = stage.querySelector('.v2-st-view');
      const pages = stage.querySelectorAll('.v2-st-page');
      const btns = stage.querySelectorAll('.v2-st-nav span');
      const go = (i) => {
        btns.forEach((b, idx) => b.classList.toggle('is-active', idx === i));
        gsap.to(view, { scrollTo: { y: pages[i], offsetY: 0 }, duration: 0.65, ease: 'power3.inOut' });
      };
      btns.forEach((b, i) => b.addEventListener('click', () => go(i)));
      return gsap
        .timeline()
        .add(() => go(1), 0.1)
        .add(() => go(2), 0.9)
        .add(() => go(0), 1.65);
    },
  },
  {
    id: 'scrollto-marquee-jump',
    title: 'Horizontal Shelf Jump',
    category: 'scrollto',
    plugin: 'ScrollToPlugin',
    difficulty: 'Łatwy',
    duration: '1.8s',
    tags: ['horizontal', 'shelf', 'scrollto'],
    description: 'Płynne przesuwanie poziomej półki kart (scrollTo: { x }) z automatycznym zatrzymaniem na wskazanym indeksie.',
    code: `gsap.to(shelf, {
  scrollTo: { x: 240 },
  duration: 0.85,
  ease: 'expo.inOut'
});`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-shelf">
        <div class="v2-shelf-row">
          <div>#A</div><div>#B</div><div>#C</div><div>#D</div><div>#E</div>
        </div>
      </div>`;
    },
    play(stage) {
      const shelf = stage.querySelector('.v2-shelf');
      return gsap
        .timeline()
        .to(shelf, { scrollTo: { x: 220 }, duration: 0.8, ease: 'expo.inOut' })
        .to(shelf, { scrollTo: { x: 0 }, duration: 0.85, ease: 'expo.inOut', delay: 0.25 });
    },
  },
  {
    id: 'scrollto-chat-autoscroll',
    title: 'Live Feed Auto-Scroll',
    category: 'scrollto',
    plugin: 'ScrollToPlugin',
    difficulty: 'Łatwy',
    duration: '1.8s',
    tags: ['chat', 'feed', 'max'],
    description: 'Strumień zdarzeń płynnie przewijający się do samego dołu (scrollTo: { y: "max" }) po każdym nowym komunikacie.',
    code: `gsap.to(feed, {
  scrollTo: { y: 'max' },
  duration: 0.55,
  ease: 'power2.out'
});`,
    renderStage(stage) {
      const rows = ['> init engine', '> plugins OK', '> 45 demos ready', '> scrollTo test', '> telemetry 60fps', '> build verified', '> deploy live'];
      stage.innerHTML = `<div class="v2-chat">${rows.map((r) => `<div>${r}</div>`).join('')}</div>`;
    },
    play(stage) {
      const chat = stage.querySelector('.v2-chat');
      gsap.set(chat, { scrollTop: 0 });
      return gsap
        .timeline()
        .to(chat, { scrollTo: { y: 'max' }, duration: 1.25, ease: 'power2.inOut' })
        .to(chat, { scrollTo: { y: 0 }, duration: 0.65, ease: 'power3.out', delay: 0.2 });
    },
  },
  {
    id: 'scrollto-table-highlight',
    title: 'Record Seek & Highlight',
    category: 'scrollto',
    plugin: 'ScrollToPlugin',
    difficulty: 'Średni',
    duration: '1.7s',
    tags: ['search', 'focus', 'highlight'],
    description: 'Wyszukiwanie wiersza w długiej liście: ScrollToPlugin centruje rekord i rozświetla go krótkim pulsem akcentu.',
    code: `gsap.timeline()
  .to(list, { scrollTo: { y: targetRow, offsetY: 28 }, duration: 0.7 })
  .fromTo(targetRow, { backgroundColor: 'var(--accent-soft)' }, { backgroundColor: 'transparent', duration: 0.8 });`,
    renderStage(stage) {
      const items = Array.from({ length: 8 }, (_, i) => `<div class="v2-rec ${i === 5 ? 'is-target' : ''}"><span>REC-0${i + 1}</span><b>${i === 5 ? 'MATCH' : 'IDLE'}</b></div>`).join('');
      stage.innerHTML = `<div class="v2-reclist">${items}</div>`;
    },
    play(stage) {
      const list = stage.querySelector('.v2-reclist');
      const target = stage.querySelector('.is-target');
      gsap.set(list, { scrollTop: 0 });
      return gsap
        .timeline()
        .to(list, { scrollTo: { y: target, offsetY: 28 }, duration: 0.75, ease: 'power3.inOut' })
        .fromTo(target, { scale: 1 }, { scale: 1.04, duration: 0.18, yoyo: true, repeat: 3 })
        .to(list, { scrollTo: { y: 0 }, duration: 0.55, ease: 'power2.inOut', delay: 0.2 });
    },
  },
  {
    id: 'scrollto-back-top-arc',
    title: 'Scroll-to-Top Rocket',
    category: 'scrollto',
    plugin: 'ScrollToPlugin',
    difficulty: 'Łatwy',
    duration: '1.5s',
    tags: ['back-to-top', 'ux', 'scrollto'],
    description: 'Klasyczny powrót na początek strony połączony z energicznym startem przycisku strzałki w górę.',
    code: `gsap.timeline()
  .to(btn, { y: -8, duration: 0.18 })
  .to(panel, { scrollTo: { y: 0 }, duration: 0.85, ease: 'expo.inOut' }, 0);`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-btt-wrap">
        <div class="v2-btt-doc">
          <p>SECTION 01 · TOP</p><p>SECTION 02</p><p>SECTION 03</p><p>SECTION 04</p><p>SECTION 05 · FOOTER</p>
        </div>
        <button type="button" class="v2-btt-btn" tabindex="-1">↑</button>
      </div>`;
    },
    play(stage) {
      const doc = stage.querySelector('.v2-btt-doc');
      const btn = stage.querySelector('.v2-btt-btn');
      doc.scrollTop = doc.scrollHeight || 160;
      return gsap
        .timeline()
        .to(btn, { y: -8, scale: 1.12, duration: 0.22, ease: 'power2.out' })
        .to(doc, { scrollTo: { y: 0 }, duration: 0.9, ease: 'expo.inOut' }, 0.1)
        .to(btn, { y: 0, scale: 1, duration: 0.35, ease: 'bounce.out' });
    },
  },
];
