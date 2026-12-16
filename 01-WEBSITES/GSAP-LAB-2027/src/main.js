import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { SplitText } from 'gsap/SplitText';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { TextPlugin } from 'gsap/TextPlugin';

import './styles/themes.css';
import './styles/layouts.css';
import './styles/app.css';

import { LAYOUTS, THEMES, CATEGORIES, CATEGORY_LABELS } from './data/meta.js';
import { DEMOS, DEMO_MAP } from './data/demos.js';
import { copyText } from './lib/clipboard.js';
import { highlightCode } from './lib/highlight.js';
import { createIntroController } from './lib/intro.js';

gsap.registerPlugin(
  ScrollTrigger,
  Flip,
  MotionPathPlugin,
  MorphSVGPlugin,
  DrawSVGPlugin,
  SplitText,
  ScrambleTextPlugin,
  TextPlugin
);

const STORAGE_LAYOUT = 'gsap-lab-2027-layout';
const STORAGE_THEME = 'gsap-lab-2027-theme';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const state = {
  layout: readStorage(STORAGE_LAYOUT, 'editorial-grid', LAYOUTS.map((l) => l.id)),
  theme: readStorage(STORAGE_THEME, 'obsidian-pulse', THEMES.map((t) => t.id)),
  category: 'all',
  query: '',
  selectedId: DEMOS[0]?.id || '',
  modalId: '',
  modalSpeed: 1,
};

const cardControllers = new Map();
let studioController = null;
let modalController = null;
let pageScrollCtx = null;
let intro = null;
let lastFocusBeforeModal = null;

function readStorage(key, fallback, allowed) {
  try {
    const val = localStorage.getItem(key);
    return val && allowed.includes(val) ? val : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage(key, val) {
  try {
    localStorage.setItem(key, val);
  } catch {
    // Ignore private mode restrictions
  }
}

function showToast(message) {
  const region = document.getElementById('toast-region');
  if (!region) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  region.appendChild(el);
  gsap.fromTo(el, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25, ease: 'power2.out' });
  window.setTimeout(() => {
    gsap.to(el, {
      y: 10,
      opacity: 0,
      duration: 0.25,
      onComplete: () => el.remove(),
    });
  }, 2200);
}

function createRunner(demo, stageEl) {
  let ctx = null;
  let timeline = null;

  function dispose() {
    if (ctx) {
      ctx.revert();
      ctx = null;
    }
    timeline = null;
  }

  function reset() {
    dispose();
    demo.renderStage(stageEl);
  }

  function run({ speed = 1 } = {}) {
    reset();
    ctx = gsap.context(() => {
      try {
        timeline = demo.play(stageEl, ctx) || null;
        if (timeline && typeof timeline.timeScale === 'function') {
          timeline.timeScale(speed);
        }
      } catch (err) {
        console.error(`[GSAP LAB] Demo "${demo.id}" error:`, err);
      }
    }, stageEl);
    return timeline;
  }

  function play({ speed = 1 } = {}) {
    if (!timeline) {
      return run({ speed });
    }
    if (typeof timeline.timeScale === 'function') {
      timeline.timeScale(speed);
    }
    if (timeline.paused && timeline.paused()) {
      timeline.resume();
    } else if (timeline.progress && timeline.progress() >= 0.99) {
      return run({ speed });
    } else if (timeline.play) {
      timeline.play();
    } else {
      return run({ speed });
    }
    return timeline;
  }

  function pause() {
    if (timeline && typeof timeline.pause === 'function') {
      timeline.pause();
    }
  }

  function setSpeed(speed) {
    if (timeline && typeof timeline.timeScale === 'function') {
      timeline.timeScale(speed);
    }
  }

  demo.renderStage(stageEl);

  return { run, play, pause, reset, dispose, setSpeed, getTimeline: () => timeline };
}

function applyLayout(layoutId, { silent = false } = {}) {
  const layout = LAYOUTS.find((l) => l.id === layoutId) || LAYOUTS[0];
  state.layout = layout.id;
  document.documentElement.setAttribute('data-layout', layout.id);
  saveStorage(STORAGE_LAYOUT, layout.id);

  document.getElementById('active-layout-label').textContent = layout.label;
  document.getElementById('select-layout').value = layout.id;
  document.querySelectorAll('#layout-options .opt-tile').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.layoutId === layout.id);
  });

  if (layout.id === 'split-studio') {
    const visible = getFilteredDemos();
    if (!visible.some((d) => d.id === state.selectedId) && visible[0]) {
      state.selectedId = visible[0].id;
    }
    updateStudioInspector();
  }

  requestAnimationFrame(() => {
    ScrollTrigger.refresh();
  });

  if (!silent) {
    showToast(`Layout: ${layout.fullName}`);
  }
}

function applyTheme(themeId, { silent = false } = {}) {
  const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];
  state.theme = theme.id;
  document.documentElement.setAttribute('data-theme', theme.id);
  saveStorage(STORAGE_THEME, theme.id);

  document.getElementById('active-theme-label').textContent = theme.label;
  document.getElementById('active-theme-dot').style.background = theme.swatch;
  document.getElementById('select-theme').value = theme.id;
  document.querySelectorAll('#theme-options .opt-tile').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.themeId === theme.id);
  });

  if (!silent) {
    showToast(`Motyw: ${theme.fullName}`);
  }
}

function getFilteredDemos() {
  const q = state.query.trim().toLowerCase();
  return DEMOS.filter((demo) => {
    if (state.category !== 'all' && demo.category !== state.category) return false;
    if (!q) return true;
    const hay = [
      demo.title,
      demo.id,
      demo.plugin,
      demo.description,
      CATEGORY_LABELS[demo.category] || '',
      ...demo.tags,
      demo.code,
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });
}

function buildSelectors() {
  const layoutOpts = document.getElementById('layout-options');
  const selectLayout = document.getElementById('select-layout');
  layoutOpts.innerHTML = LAYOUTS.map(
    (l) =>
      `<button type="button" class="opt-tile" role="menuitem" data-layout-id="${l.id}" title="${l.desc}">${l.fullName}</button>`
  ).join('');
  selectLayout.innerHTML = LAYOUTS.map((l) => `<option value="${l.id}">${l.fullName}</option>`).join('');

  layoutOpts.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-layout-id]');
    if (!btn) return;
    applyLayout(btn.dataset.layoutId);
    closePopovers();
  });
  selectLayout.addEventListener('change', (e) => applyLayout(e.target.value));

  const themeOpts = document.getElementById('theme-options');
  const selectTheme = document.getElementById('select-theme');
  themeOpts.innerHTML = THEMES.map(
    (t) =>
      `<button type="button" class="opt-tile" role="menuitem" data-theme-id="${t.id}">
        <span class="opt-swatch" style="background:${t.swatch};box-shadow:inset 0 0 0 2px ${t.bg};"></span>
        <span>${t.fullName}</span>
      </button>`
  ).join('');
  selectTheme.innerHTML = THEMES.map((t) => `<option value="${t.id}">${t.fullName}</option>`).join('');

  themeOpts.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-theme-id]');
    if (!btn) return;
    applyTheme(btn.dataset.themeId);
    closePopovers();
  });
  selectTheme.addEventListener('change', (e) => applyTheme(e.target.value));
}

function buildCategoryBar() {
  const bar = document.getElementById('category-bar');
  bar.innerHTML = CATEGORIES.map((cat) => {
    const count = cat.id === 'all' ? DEMOS.length : DEMOS.filter((d) => d.category === cat.id).length;
    return `<button type="button" role="tab" class="cat-pill ${state.category === cat.id ? 'is-active' : ''}" aria-selected="${state.category === cat.id}" data-cat="${cat.id}">
      <span>${cat.label}</span>
      <span class="cat-pill__count">${count}</span>
    </button>`;
  }).join('');

  bar.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    state.category = btn.dataset.cat;
    bar.querySelectorAll('.cat-pill').forEach((p) => {
      const active = p.dataset.cat === state.category;
      p.classList.toggle('is-active', active);
      p.setAttribute('aria-selected', String(active));
    });
    renderCatalog();
  });
}

function updateStudioInspector() {
  const demo = DEMO_MAP.get(state.selectedId) || DEMOS[0];
  if (!demo) return;
  const inspector = document.getElementById('studio-inspector');
  const stage = document.getElementById('studio-stage');
  inspector.hidden = state.layout !== 'split-studio';

  document.getElementById('studio-badge').textContent = `${CATEGORY_LABELS[demo.category]} · ${demo.plugin}`;
  document.getElementById('studio-title').textContent = demo.title;
  document.getElementById('studio-desc').textContent = demo.description;
  document.getElementById('studio-code').innerHTML = highlightCode(demo.code);

  document.querySelectorAll('.demo-card').forEach((c) => {
    c.classList.toggle('is-selected', c.dataset.demoId === demo.id);
  });

  if (studioController) {
    studioController.dispose();
  }
  studioController = createRunner(demo, stage);
  if (!prefersReducedMotion()) {
    studioController.run();
  }
}

let autoPlayObserver = null;

function ensureAutoPlayObserver() {
  if (autoPlayObserver) autoPlayObserver.disconnect();
  if (typeof IntersectionObserver === 'undefined' || prefersReducedMotion()) return;
  const seen = new Set();
  autoPlayObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.dataset.demoId;
        if (!id || seen.has(id)) return;
        seen.add(id);
        const runner = cardControllers.get(id);
        if (runner && state.layout !== 'split-studio') {
          runner.run();
        }
        autoPlayObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.25 }
  );
}

function renderCatalog() {
  const grid = document.getElementById('demo-grid');
  const empty = document.getElementById('empty-state');
  const summary = document.getElementById('results-summary');

  cardControllers.forEach((runner) => runner.dispose());
  cardControllers.clear();

  const items = getFilteredDemos();
  summary.textContent = `Wyświetlanie ${items.length} z ${DEMOS.length} efektów`;
  empty.hidden = items.length > 0;
  grid.innerHTML = '';

  ensureAutoPlayObserver();

  items.forEach((demo) => {
    const globalIdx = DEMOS.findIndex((d) => d.id === demo.id) + 1;
    const card = document.createElement('article');
    card.className = `demo-card ${demo.id === state.selectedId ? 'is-selected' : ''}`;
    card.dataset.demoId = demo.id;
    card.innerHTML = `
      <div class="demo-stage" data-stage="${demo.id}"></div>
      <div class="demo-card__body">
        <div class="demo-card__top">
          <span class="demo-card__index">#${String(globalIdx).padStart(2, '0')} · ${CATEGORY_LABELS[demo.category]}</span>
          <span class="badge badge--accent">${demo.plugin}</span>
        </div>
        <h3 class="demo-card__title">${demo.title}</h3>
        <p class="demo-card__desc">${demo.description}</p>
        <div class="demo-card__tags">${demo.tags.slice(0, 3).map((t) => `<span class="tag-chip">#${t}</span>`).join('')}</div>
        <pre class="demo-code-preview"><code>${highlightCode(demo.code)}</code></pre>
        <div class="demo-card__actions">
          <button type="button" class="btn btn--accent btn--sm" data-action="play" aria-label="Odtwórz ${demo.title}">▶ Play</button>
          <button type="button" class="btn btn--surface btn--sm" data-action="replay" aria-label="Powtórz ${demo.title}">↻ Replay</button>
          <button type="button" class="btn btn--ghost btn--sm" data-action="copy" aria-label="Kopiuj kod ${demo.title}">Kopiuj kod</button>
          <button type="button" class="btn btn--ghost btn--sm" data-action="open" aria-label="Otwórz podgląd ${demo.title}">Podgląd ⤢</button>
        </div>
      </div>`;

    const stageEl = card.querySelector('[data-stage]');
    const runner = createRunner(demo, stageEl);
    cardControllers.set(demo.id, runner);

    card.addEventListener('click', (e) => {
      const actionBtn = e.target.closest('[data-action]');
      if (actionBtn) {
        e.stopPropagation();
        const action = actionBtn.dataset.action;
        if (action === 'play') {
          runner.play();
        } else if (action === 'replay') {
          runner.run();
        } else if (action === 'copy') {
          copyText(demo.code).then((ok) =>
            showToast(ok ? `Skopiowano kod: ${demo.title}` : 'Nie udało się skopiować kodu')
          );
        } else if (action === 'open') {
          openModal(demo.id);
        }
        return;
      }
      if (state.layout === 'split-studio') {
        state.selectedId = demo.id;
        updateStudioInspector();
      }
    });

    grid.appendChild(card);
    if (autoPlayObserver) autoPlayObserver.observe(card);
  });

  if (state.layout === 'split-studio') {
    if (!items.some((d) => d.id === state.selectedId) && items[0]) {
      state.selectedId = items[0].id;
    }
    updateStudioInspector();
  }

  requestAnimationFrame(() => ScrollTrigger.refresh());
}

function openModal(demoId) {
  const demo = DEMO_MAP.get(demoId);
  if (!demo) return;
  lastFocusBeforeModal = document.activeElement;
  state.modalId = demo.id;
  state.modalSpeed = 1;

  const modal = document.getElementById('demo-modal');
  modal.hidden = false;
  document.body.classList.add('modal-open');

  document.getElementById('modal-category').textContent = CATEGORY_LABELS[demo.category] || demo.category;
  document.getElementById('modal-plugin').textContent = demo.plugin;
  document.getElementById('modal-duration').textContent = `${demo.duration} · ${demo.difficulty}`;
  document.getElementById('modal-title').textContent = demo.title;
  document.getElementById('modal-desc').textContent = demo.description;
  document.getElementById('modal-tags').innerHTML = demo.tags.map((t) => `<span class="tag-chip">#${t}</span>`).join('');
  document.getElementById('modal-code').innerHTML = highlightCode(demo.code);
  document.getElementById('modal-speed').value = '1';
  document.getElementById('modal-speed-value').textContent = '1.00×';

  const stage = document.getElementById('modal-stage');
  if (modalController) modalController.dispose();
  modalController = createRunner(demo, stage);
  if (!prefersReducedMotion()) {
    modalController.run({ speed: 1 });
  }

  document.getElementById('modal-close').focus();
}

function closeModal() {
  const modal = document.getElementById('demo-modal');
  if (modal.hidden) return;
  modal.hidden = true;
  document.body.classList.remove('modal-open');
  if (modalController) {
    modalController.dispose();
    modalController = null;
  }
  state.modalId = '';
  if (lastFocusBeforeModal && typeof lastFocusBeforeModal.focus === 'function') {
    lastFocusBeforeModal.focus();
  }
}

function stepModal(delta) {
  if (!state.modalId) return;
  const list = getFilteredDemos();
  const pool = list.length > 0 ? list : DEMOS;
  const idx = pool.findIndex((d) => d.id === state.modalId);
  const next = pool[(idx + delta + pool.length) % pool.length];
  if (next) openModal(next.id);
}

function closePopovers() {
  ['panel-layout', 'panel-theme'].forEach((id) => {
    document.getElementById(id).hidden = true;
  });
  ['btn-layout-menu', 'btn-theme-menu'].forEach((id) => {
    document.getElementById(id).setAttribute('aria-expanded', 'false');
  });
}

function initPopovers() {
  const pairs = [
    ['btn-layout-menu', 'panel-layout'],
    ['btn-theme-menu', 'panel-theme'],
  ];
  pairs.forEach(([btnId, panelId]) => {
    const btn = document.getElementById(btnId);
    const panel = document.getElementById(panelId);
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = panel.hidden;
      closePopovers();
      panel.hidden = !willOpen;
      btn.setAttribute('aria-expanded', String(willOpen));
    });
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.control-menu')) closePopovers();
  });
}

function initPageScrollEffects() {
  if (pageScrollCtx) pageScrollCtx.revert();
  if (prefersReducedMotion()) return;

  pageScrollCtx = gsap.context(() => {
    // Top scroll progress rail
    gsap.to('#scroll-progress-bar', {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
      },
    });

    // Hero parallax orbs
    document.querySelectorAll('[data-parallax]').forEach((el) => {
      const rate = Number(el.dataset.parallax) || 0.1;
      gsap.to(el, {
        y: rate * 240,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    });

    // Desktop pinned horizontal ScrollTrigger track
    const mm = gsap.matchMedia();
    mm.add('(min-width: 601px)', () => {
      const wrap = document.getElementById('scroll-pin-wrap');
      const track = document.getElementById('scroll-pin-track');
      const label = document.getElementById('scroll-pin-label');
      const fill = document.getElementById('scroll-pin-fill');
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 32);

      gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: wrap,
          start: 'top 90px',
          end: () => `+=${Math.max(420, distance())}`,
          pin: true,
          scrub: 0.75,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const pct = Math.round(self.progress * 100);
            label.textContent = `Postęp toru: ${pct}%`;
            gsap.set(fill, { scaleX: self.progress });
          },
        },
      });
    });
  });
}

function initControls() {
  const search = document.getElementById('search-input');
  const clearBtn = document.getElementById('search-clear');

  search.addEventListener('input', () => {
    state.query = search.value;
    clearBtn.hidden = !state.query;
    renderCatalog();
  });

  clearBtn.addEventListener('click', () => {
    search.value = '';
    state.query = '';
    clearBtn.hidden = true;
    renderCatalog();
    search.focus();
  });

  const resetAll = () => {
    search.value = '';
    state.query = '';
    state.category = 'all';
    clearBtn.hidden = true;
    buildCategoryBar();
    renderCatalog();
  };
  document.getElementById('btn-reset-filters').addEventListener('click', resetAll);
  document.getElementById('btn-empty-reset').addEventListener('click', resetAll);

  document.getElementById('btn-random-modal').addEventListener('click', () => {
    const pool = getFilteredDemos();
    const pick = pool[Math.floor(Math.random() * pool.length)] || DEMOS[0];
    openModal(pick.id);
  });

  document.getElementById('btn-play-visible').addEventListener('click', () => {
    let i = 0;
    cardControllers.forEach((runner) => {
      window.setTimeout(() => runner.run(), Math.min(i * 45, 700));
      i += 1;
    });
    showToast(`Uruchomiono ${cardControllers.size} demonstracji`);
  });

  document.getElementById('btn-replay-intro').addEventListener('click', () => {
    intro.play({ force: true });
  });

  // Split Studio Inspector controls
  document.getElementById('studio-play').addEventListener('click', () => studioController?.play());
  document.getElementById('studio-replay').addEventListener('click', () => studioController?.run());
  document.getElementById('studio-expand').addEventListener('click', () => openModal(state.selectedId));
  document.getElementById('studio-copy').addEventListener('click', () => {
    const demo = DEMO_MAP.get(state.selectedId);
    if (!demo) return;
    copyText(demo.code).then((ok) => showToast(ok ? `Skopiowano kod: ${demo.title}` : 'Błąd kopiowania'));
  });

  // Modal controls
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-prev').addEventListener('click', () => stepModal(-1));
  document.getElementById('modal-next').addEventListener('click', () => stepModal(1));
  document.getElementById('demo-modal').addEventListener('click', (e) => {
    if (e.target.id === 'demo-modal') closeModal();
  });
  document.getElementById('modal-play').addEventListener('click', () => modalController?.play({ speed: state.modalSpeed }));
  document.getElementById('modal-pause').addEventListener('click', () => modalController?.pause());
  document.getElementById('modal-replay').addEventListener('click', () => modalController?.run({ speed: state.modalSpeed }));
  const speedInput = document.getElementById('modal-speed');
  const speedOut = document.getElementById('modal-speed-value');
  speedInput.addEventListener('input', () => {
    state.modalSpeed = Number(speedInput.value) || 1;
    speedOut.textContent = `${state.modalSpeed.toFixed(2)}×`;
    modalController?.setSpeed(state.modalSpeed);
  });
  const copyModal = () => {
    const demo = DEMO_MAP.get(state.modalId);
    if (!demo) return;
    copyText(demo.code).then((ok) => showToast(ok ? `Skopiowano kod: ${demo.title}` : 'Błąd kopiowania'));
  };
  document.getElementById('modal-copy').addEventListener('click', copyModal);
  document.getElementById('modal-copy-code').addEventListener('click', copyModal);

  // Global keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (intro.isActive()) {
        intro.skip();
      } else if (state.modalId) {
        closeModal();
      } else {
        closePopovers();
      }
      return;
    }
    if (state.modalId) {
      if (e.key === 'ArrowLeft') stepModal(-1);
      if (e.key === 'ArrowRight') stepModal(1);
      return;
    }
    if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
      e.preventDefault();
      search.focus();
    }
  });
}

function bootstrap() {
  document.getElementById('gsap-version').textContent = gsap.version;
  document.getElementById('nav-demo-count').textContent = String(DEMOS.length);
  document.getElementById('stat-demos').textContent = String(DEMOS.length);
  document.getElementById('footer-year').textContent = String(new Date().getFullYear());

  intro = createIntroController({
    curtain: document.getElementById('intro-curtain'),
    titleEl: document.getElementById('intro-title'),
    counterEl: document.getElementById('intro-counter'),
    fillEl: document.getElementById('intro-fill'),
    statusEl: document.getElementById('intro-status'),
    skipBtn: document.getElementById('btn-skip-intro'),
    prefersReducedMotion,
  });

  buildSelectors();
  buildCategoryBar();
  initPopovers();
  initControls();
  applyTheme(state.theme, { silent: true });
  applyLayout(state.layout, { silent: true });
  renderCatalog();
  initPageScrollEffects();

  // Play cinematic intro on first load of session
  intro.play();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
