import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function autoScrub(scroller, duration = 1.9) {
  const maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
  scroller.scrollTop = 0;
  if (maxScroll === 0) {
    return gsap.timeline();
  }
  return gsap.timeline()
    .to(scroller, { scrollTop: maxScroll, duration: duration * 0.72, ease: 'power1.inOut' })
    .to(scroller, { scrollTop: 0, duration: duration * 0.28, ease: 'power2.inOut', delay: 0.25 });
}

export const scrollDemos = [
  {
    id: 'parallax-layers',
    title: 'Multi-Layer Parallax',
    category: 'scroll',
    plugin: 'ScrollTrigger',
    difficulty: 'Średni',
    duration: '1.9s',
    description: 'Prawdziwy ScrollTrigger podpięty do wewnętrznego scrollera przesuwa 4 warstwy głębi z różną prędkością. Przewiń kółkiem lub kliknij Play.',
    tags: ['parallax', 'scroll', 'layers', 'scrub'],
    code: `const tl = gsap.timeline({
  scrollTrigger: { trigger: track, scroller: viewport, start: 'top top', end: 'bottom bottom', scrub: 0.5 }
});
tl.to('.pl-sky', { yPercent: 18 }, 0)
  .to('.pl-sun', { yPercent: 48, scale: 1.18 }, 0)
  .to('.pl-mid', { yPercent: -18 }, 0)
  .to('.pl-fore', { yPercent: -44 }, 0);`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-scroller" data-role="scroller" tabindex="0" aria-label="Scrolluj scenę parallax">
          <div class="d-scroll-track d-scroll-track--tall" data-role="track">
            <div class="d-scroll-sticky">
              <div class="pl-sky"></div>
              <div class="pl-sun"></div>
              <div class="pl-mid"></div>
              <div class="pl-fore"></div>
              <div class="pl-label">PARALLAX <span>SCRUB</span></div>
            </div>
          </div>
          <span class="d-scroll-hint">↕ przewiń lub Play</span>
        </div>`;
    },
    play(stage) {
      const scroller = stage.querySelector('[data-role="scroller"]');
      const track = stage.querySelector('[data-role="track"]');
      const tl = gsap.timeline({
        scrollTrigger: { trigger: track, scroller, start: 'top top', end: 'bottom bottom', scrub: 0.35 },
      });
      tl.to(stage.querySelector('.pl-sun'), { y: 42, scale: 1.22, ease: 'none' }, 0)
        .to(stage.querySelector('.pl-mid'), { y: -26, ease: 'none' }, 0)
        .to(stage.querySelector('.pl-fore'), { y: -52, ease: 'none' }, 0)
        .to(stage.querySelector('.pl-label'), { y: -24, letterSpacing: '0.18em', ease: 'none' }, 0);
      return autoScrub(scroller, 2.0);
    },
  },
  {
    id: 'horizontal-scroll-track',
    title: 'Horizontal Scroll Track',
    category: 'scroll',
    plugin: 'ScrollTrigger',
    difficulty: 'Zaawansowany',
    duration: '2.0s',
    description: 'Przewijanie pionowe konwertowane przez ScrollTrigger na płynny ruch poziomego pasa 4 paneli.',
    tags: ['horizontal', 'scroll', 'pin', 'scrub'],
    code: `gsap.to(strip, {
  xPercent: -75,
  ease: 'none',
  scrollTrigger: {
    trigger: track,
    scroller: viewport,
    start: 'top top',
    end: 'bottom bottom',
    scrub: 0.4
  }
});`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-scroller" data-role="scroller" tabindex="0" aria-label="Scrolluj poziomy tor">
          <div class="d-scroll-track d-scroll-track--tall" data-role="track">
            <div class="d-scroll-sticky d-hscroll-window">
              <div class="d-hscroll-strip" data-role="strip">
                <div class="d-hpanel"><span>01</span><strong>INTRO</strong></div>
                <div class="d-hpanel is-b"><span>02</span><strong>MOTION</strong></div>
                <div class="d-hpanel is-c"><span>03</span><strong>DEPTH</strong></div>
                <div class="d-hpanel is-d"><span>04</span><strong>FINALE</strong></div>
              </div>
            </div>
          </div>
          <span class="d-scroll-hint">↕ →</span>
        </div>`;
    },
    play(stage) {
      const scroller = stage.querySelector('[data-role="scroller"]');
      const track = stage.querySelector('[data-role="track"]');
      const strip = stage.querySelector('[data-role="strip"]');
      gsap.fromTo(
        strip,
        { xPercent: 0 },
        {
          xPercent: -75,
          ease: 'none',
          scrollTrigger: { trigger: track, scroller, start: 'top top', end: 'bottom bottom', scrub: 0.25 },
        }
      );
      return autoScrub(scroller, 2.2);
    },
  },
  {
    id: 'pinned-story-section',
    title: 'Pinned Section Story',
    category: 'scroll',
    plugin: 'ScrollTrigger',
    difficulty: 'Zaawansowany',
    duration: '2.1s',
    description: 'Przypięta scena fabularna, w której ScrollTrigger płynnie przełącza 3 kolejne rozdziały i pasek postępu.',
    tags: ['pinned', 'story', 'chapters', 'scroll'],
    code: `const tl = gsap.timeline({
  scrollTrigger: { trigger: track, scroller: viewport, start: 'top top', end: 'bottom bottom', scrub: 0.3 }
});
tl.to('.ps-bar', { scaleX: 1, ease: 'none' }, 0)
  .to(slides[0], { opacity: 0, y: -20 }, 0.3)
  .fromTo(slides[1], { opacity: 0, y: 20 }, { opacity: 1, y: 0 }, 0.32)
  .to(slides[1], { opacity: 0, y: -20 }, 0.65)
  .fromTo(slides[2], { opacity: 0, y: 20 }, { opacity: 1, y: 0 }, 0.68);`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-scroller" data-role="scroller" tabindex="0" aria-label="Pinned story">
          <div class="d-scroll-track d-scroll-track--tall" data-role="track">
            <div class="d-scroll-sticky d-pstory">
              <div class="ps-slide is-active" data-s="0"><small>ROZDZIAŁ 01</small><strong>Start impulsu</strong></div>
              <div class="ps-slide" data-s="1"><small>ROZDZIAŁ 02</small><strong>Zmiana sceny</strong></div>
              <div class="ps-slide" data-s="2"><small>ROZDZIAŁ 03</small><strong>Finał klatki</strong></div>
              <div class="ps-track"><span class="ps-bar"></span></div>
            </div>
          </div>
          <span class="d-scroll-hint">↕ 3 akty</span>
        </div>`;
    },
    play(stage) {
      const scroller = stage.querySelector('[data-role="scroller"]');
      const track = stage.querySelector('[data-role="track"]');
      const slides = stage.querySelectorAll('.ps-slide');
      const bar = stage.querySelector('.ps-bar');
      gsap.set(slides[0], { opacity: 1, y: 0 });
      gsap.set([slides[1], slides[2]], { opacity: 0, y: 22 });
      const tl = gsap.timeline({
        scrollTrigger: { trigger: track, scroller, start: 'top top', end: 'bottom bottom', scrub: 0.25 },
      });
      tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'none' }, 0)
        .to(slides[0], { opacity: 0, y: -20, duration: 0.16 }, 0.26)
        .to(slides[1], { opacity: 1, y: 0, duration: 0.16 }, 0.34)
        .to(slides[1], { opacity: 0, y: -20, duration: 0.16 }, 0.62)
        .to(slides[2], { opacity: 1, y: 0, duration: 0.16 }, 0.70);
      return autoScrub(scroller, 2.2);
    },
  },
  {
    id: 'scroll-progress-ring',
    title: 'Scroll Progress Ring',
    category: 'scroll',
    plugin: 'ScrollTrigger',
    difficulty: 'Łatwy',
    duration: '1.8s',
    description: 'Pierścień postępu SVG oraz licznik procentów synchronizowane w czasie rzeczywistym ze scrollowaniem.',
    tags: ['progress', 'svg', 'scroll', 'ring'],
    code: `ScrollTrigger.create({
  trigger: track,
  scroller: viewport,
  start: 'top top',
  end: 'bottom bottom',
  scrub: true,
  onUpdate: (self) => {
    const p = self.progress;
    gsap.set(ring, { strokeDashoffset: circ * (1 - p) });
    label.textContent = Math.round(p * 100) + '%';
  }
});`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-scroller" data-role="scroller" tabindex="0" aria-label="Scroll ring">
          <div class="d-scroll-track d-scroll-track--tall" data-role="track">
            <div class="d-scroll-sticky d-sring">
              <svg viewBox="0 0 120 120" width="112" height="112">
                <circle cx="60" cy="60" r="46" stroke="currentColor" stroke-opacity="0.16" stroke-width="8" fill="none"/>
                <circle class="sr-arc" cx="60" cy="60" r="46" stroke="var(--accent)" stroke-width="8" stroke-linecap="round" fill="none" stroke-dasharray="289" stroke-dashoffset="289" transform="rotate(-90 60 60)"/>
              </svg>
              <strong class="sr-num">0%</strong>
            </div>
          </div>
          <span class="d-scroll-hint">↕ scrub 0→100%</span>
        </div>`;
    },
    play(stage) {
      const scroller = stage.querySelector('[data-role="scroller"]');
      const track = stage.querySelector('[data-role="track"]');
      const arc = stage.querySelector('.sr-arc');
      const num = stage.querySelector('.sr-num');
      const circ = 289;
      ScrollTrigger.create({
        trigger: track,
        scroller,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          gsap.set(arc, { strokeDashoffset: circ * (1 - p) });
          num.textContent = `${Math.round(p * 100)}%`;
        },
      });
      return autoScrub(scroller, 1.9);
    },
  },
  {
    id: 'scroll-velocity-skew',
    title: 'Scroll Velocity Skew',
    category: 'scroll',
    plugin: 'ScrollTrigger',
    difficulty: 'Średni',
    duration: '1.8s',
    description: 'Paski typograficzne reagujące pochyleniem (skewY) na prędkość przewijania obliczaną przez ScrollTrigger.getVelocity().',
    tags: ['velocity', 'skew', 'physics', 'scroll'],
    code: `const skewTo = gsap.quickTo(items, 'skewY', { duration: 0.28, ease: 'power3.out' });
ScrollTrigger.create({
  trigger: track,
  scroller: viewport,
  onUpdate: (self) => {
    const v = gsap.utils.clamp(-14, 14, self.getVelocity() / -180);
    skewTo(v);
  }
});`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-scroller" data-role="scroller" tabindex="0" aria-label="Scroll velocity skew">
          <div class="d-scroll-track d-scroll-track--tall" data-role="track">
            <div class="d-scroll-sticky d-vskew">
              <div class="vs-row">VELOCITY</div>
              <div class="vs-row is-accent">MOMENTUM</div>
              <div class="vs-row">INERTIA</div>
            </div>
          </div>
          <span class="d-scroll-hint">↕ dynamic skewY</span>
        </div>`;
    },
    play(stage) {
      const scroller = stage.querySelector('[data-role="scroller"]');
      const track = stage.querySelector('[data-role="track"]');
      const rows = stage.querySelectorAll('.vs-row');
      const setSkew = gsap.quickTo(rows, 'skewY', { duration: 0.25, ease: 'power3.out' });
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          scroller,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.2,
          onUpdate: (self) => {
            const v = gsap.utils.clamp(-15, 15, self.getVelocity() / -110);
            setSkew(Math.abs(v) > 0.5 ? v : Math.sin(self.progress * Math.PI * 2) * 11);
          },
          onScrubComplete: () => setSkew(0),
        },
      });
      tl.to(rows[0], { x: 18, ease: 'none' }, 0)
        .to(rows[1], { x: -22, ease: 'none' }, 0)
        .to(rows[2], { x: 14, ease: 'none' }, 0);
      return autoScrub(scroller, 1.9);
    },
  },
  {
    id: 'scroll-scrub-timeline',
    title: 'Scrubbed Card Assembly',
    category: 'scroll',
    plugin: 'ScrollTrigger',
    difficulty: 'Średni',
    duration: '1.9s',
    description: 'Wieloelementowa karta UI składająca się krok po kroku w miarę przewijania — zsynchronizowana linią czasu scrub: 0.6.',
    tags: ['scrub', 'assembly', 'timeline', 'ui'],
    code: `const tl = gsap.timeline({
  scrollTrigger: { trigger: track, scroller: viewport, start: 'top top', end: 'bottom bottom', scrub: 0.5 }
});
tl.fromTo('.sa-card', { scale: 0.78, rotate: -4 }, { scale: 1, rotate: 0 })
  .fromTo('.sa-chip', { x: -30, opacity: 0 }, { x: 0, opacity: 1 }, '<0.15')
  .fromTo('.sa-bar', { scaleX: 0 }, { scaleX: 1, stagger: 0.12 }, '<0.1');`,
    renderStage(stage) {
      stage.innerHTML = `
        <div class="d-scroller" data-role="scroller" tabindex="0" aria-label="Scrub card assembly">
          <div class="d-scroll-track d-scroll-track--tall" data-role="track">
            <div class="d-scroll-sticky d-sassembly">
              <div class="sa-card">
                <div class="sa-chip">LIVE SPEC</div>
                <div class="sa-title">Component Build</div>
                <div class="sa-bar"></div>
                <div class="sa-bar is-short"></div>
                <div class="sa-cta">DEPLOY</div>
              </div>
            </div>
          </div>
          <span class="d-scroll-hint">↕ złóż kartę</span>
        </div>`;
    },
    play(stage) {
      const scroller = stage.querySelector('[data-role="scroller"]');
      const track = stage.querySelector('[data-role="track"]');
      const tl = gsap.timeline({
        scrollTrigger: { trigger: track, scroller, start: 'top top', end: 'bottom bottom', scrub: 0.35 },
      });
      tl.fromTo(stage.querySelector('.sa-card'), { scale: 0.76, rotate: -5, opacity: 0.65 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.45 }, 0)
        .fromTo(stage.querySelector('.sa-chip'), { x: -28, opacity: 0 }, { x: 0, opacity: 1, duration: 0.25 }, 0.2)
        .fromTo(stage.querySelectorAll('.sa-bar'), { scaleX: 0, transformOrigin: 'left center' }, { scaleX: 1, stagger: 0.14, duration: 0.3 }, 0.35)
        .fromTo(stage.querySelector('.sa-cta'), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25 }, 0.65);
      return autoScrub(scroller, 2.0);
    },
  },
];
