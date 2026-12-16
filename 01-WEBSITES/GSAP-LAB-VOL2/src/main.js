import gsap from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { Observer } from 'gsap/Observer';
import { CustomEase } from 'gsap/CustomEase';
import { EasePack } from 'gsap/EasePack';
import { Physics2DPlugin } from 'gsap/Physics2DPlugin';
import { PhysicsPropsPlugin } from 'gsap/PhysicsPropsPlugin';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

import './styles/themes.css';
import './styles/layouts.css';
import './styles/app.css';

import { LAYOUTS, THEMES, CATEGORIES, CATEGORY_LABELS } from './data/meta.js';
import { DEMOS, DEMO_MAP } from './data/demos.js';
import { copyText } from './lib/clipboard.js';
import { highlightCode } from './lib/highlight.js';
import { createIntroController } from './lib/intro.js';

gsap.registerPlugin(
  Draggable,
  InertiaPlugin,
  Observer,
  CustomEase,
  EasePack,
  Physics2DPlugin,
  PhysicsPropsPlugin,
  ScrollToPlugin
);

const STORAGE_LAYOUT = 'gsap-lab-vol2-layout';
const STORAGE_THEME = 'gsap-lab-vol2-theme';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const state = {
  layout: readStorage(STORAGE_LAYOUT, 'blueprint-grid', LAYOUTS.map((l) => l.id)),
  theme: readStorage(STORAGE_THEME, 'graphite-cyan', THEMES.map((t) => t.id)),
  category: 'all',
  query: '',
  selectedId: DEMOS[0]?.id || '',
  modalId: '',
  modalSpeed: 1,
};

const cardControllers = new Map();
let wbController = null;
let modalController = null;
let intro = null;
let lastFocus = null;

function readStorage(key, fallback, allowed) {
  try {
    const v = localStorage.getItem(key);
    return v && allowed.includes(v) ? v : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage(key, val) {
  try {
    localStorage.setItem(key, val);
  } catch {
    // Ignore
  }
}

function showToast(msg) {
  const region = document.getElementById('toast-region');
  if (!region) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  region.appendChild(el);
  gsap.fromTo(el, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.22 });
  window.setTimeout(() => gsap.to(el, { y: 10, opacity: 0, duration: 0.22, onComplete: () => el.remove() }), 2200);
}

function createRunner(demo, stageEl) {
  let ctx = null;
  let tl = null;
  let draggables = [];
  let observers = [];

  function dispose() {
    draggables.forEach((d) => d?.kill?.());
    observers.forEach((o) => o?.kill?.());
    draggables = [];
    observers = [];
    if (ctx) {
      ctx.revert();
      ctx = null;
    }
    tl = null;
  }

  function reset() {
    dispose();
    demo.renderStage(stageEl);
  }

  function run({ speed = 1 } = {}) {
    reset();
    ctx = gsap.context(() => {
      try {
        const beforeD = Draggable.get ? 0 : 0;
        void beforeD;
        tl = demo.play(stageEl, ctx) || null;
        if (tl && typeof tl.timeScale === 'function') tl.timeScale(speed);
      } catch (err) {
        console.error(`[GSAP LAB V2] Demo "${demo.id}" error:`, err);
      }
    }, stageEl);
    return tl;
  }

  function play({ speed = 1 } = {}) {
    if (!tl) return run({ speed });
    if (tl.timeScale) tl.timeScale(speed);
    if (tl.paused && tl.paused()) tl.resume();
    else if (tl.progress && tl.progress() >= 0.99) return run({ speed });
    else if (tl.play) tl.play();
    else return run({ speed });
    return tl;
  }

  function pause() {
    if (tl && tl.pause) tl.pause();
  }

  function setSpeed(speed) {
    if (tl && tl.timeScale) tl.timeScale(speed);
  }

  demo.renderStage(stageEl);
  return { run, play, pause, reset, dispose, setSpeed };
}

function getFilteredDemos() {
  const q = state.query.trim().toLowerCase();
  return DEMOS.filter((d) => {
    if (state.category !== 'all' && d.category !== state.category) return false;
    if (!q) return true;
    return [d.title, d.id, d.plugin, d.description, CATEGORY_LABELS[d.category] || '', ...d.tags, d.code]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });
}

function applyLayout(id, { silent = false } = {}) {
  const item = LAYOUTS.find((l) => l.id === id) || LAYOUTS[0];
  state.layout = item.id;
  document.documentElement.setAttribute('data-layout', item.id);
  saveStorage(STORAGE_LAYOUT, item.id);
  document.getElementById('active-layout-label').textContent = item.label;
  document.getElementById('select-layout').value = item.id;
  document.querySelectorAll('#layout-options .opt-tile').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.layoutId === item.id);
  });
  if (item.id === 'lab-workbench') updateWorkbench();
  if (!silent) showToast(`Layout: ${item.fullName}`);
}

function applyTheme(id, { silent = false } = {}) {
  const item = THEMES.find((t) => t.id === id) || THEMES[0];
  state.theme = item.id;
  document.documentElement.setAttribute('data-theme', item.id);
  saveStorage(STORAGE_THEME, item.id);
  document.getElementById('active-theme-label').textContent = item.label;
  document.getElementById('active-theme-dot').style.background = item.swatch;
  document.getElementById('select-theme').value = item.id;
  document.querySelectorAll('#theme-options .opt-tile').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.themeId === item.id);
  });
  if (!silent) showToast(`Motyw: ${item.fullName}`);
}

function closePopovers() {
  document.getElementById('panel-layout').hidden = true;
  document.getElementById('panel-theme').hidden = true;
  document.getElementById('btn-layout-menu').setAttribute('aria-expanded', 'false');
  document.getElementById('btn-theme-menu').setAttribute('aria-expanded', 'false');
}

function buildSelectors() {
  const lOpts = document.getElementById('layout-options');
  const lSel = document.getElementById('select-layout');
  lOpts.innerHTML = LAYOUTS.map(
    (l) => `<button type="button" class="opt-tile" data-layout-id="${l.id}" title="${l.desc}">${l.fullName}</button>`
  ).join('');
  lSel.innerHTML = LAYOUTS.map((l) => `<option value="${l.id}">${l.fullName}</option>`).join('');
  lOpts.addEventListener('click', (e) => {
    const b = e.target.closest('[data-layout-id]');
    if (!b) return;
    applyLayout(b.dataset.layoutId);
    closePopovers();
  });
  lSel.addEventListener('change', (e) => applyLayout(e.target.value));

  const tOpts = document.getElementById('theme-options');
  const tSel = document.getElementById('select-theme');
  tOpts.innerHTML = THEMES.map(
    (t) => `<button type="button" class="opt-tile" data-theme-id="${t.id}">
      <span class="opt-swatch" style="background:${t.swatch};box-shadow:inset 0 0 0 2px ${t.bg};"></span>
      <span>${t.fullName}</span>
    </button>`
  ).join('');
  tSel.innerHTML = THEMES.map((t) => `<option value="${t.id}">${t.fullName}</option>`).join('');
  tOpts.addEventListener('click', (e) => {
    const b = e.target.closest('[data-theme-id]');
    if (!b) return;
    applyTheme(b.dataset.themeId);
    closePopovers();
  });
  tSel.addEventListener('change', (e) => applyTheme(e.target.value));
}

function buildCategories() {
  const bar = document.getElementById('category-bar');
  bar.innerHTML = CATEGORIES.map((c) => {
    const count = c.id === 'all' ? DEMOS.length : DEMOS.filter((d) => d.category === c.id).length;
    return `<button type="button" role="tab" class="cat-pill ${state.category === c.id ? 'is-active' : ''}" aria-selected="${state.category === c.id}" data-cat="${c.id}">
      <span>${c.label}</span><span class="cat-pill__count">${count}</span>
    </button>`;
  }).join('');
  bar.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    state.category = b.dataset.cat;
    bar.querySelectorAll('.cat-pill').forEach((p) => {
      const act = p.dataset.cat === state.category;
      p.classList.toggle('is-active', act);
      p.setAttribute('aria-selected', String(act));
    });
    renderCatalog();
  });
}

function updateWorkbench() {
  const demo = DEMO_MAP.get(state.selectedId) || DEMOS[0];
  if (!demo) return;
  const panel = document.getElementById('workbench-panel');
  panel.hidden = state.layout !== 'lab-workbench';
  document.getElementById('wb-badge').textContent = `${CATEGORY_LABELS[demo.category]} · ${demo.plugin}`;
  document.getElementById('wb-title').textContent = demo.title;
  document.getElementById('wb-desc').textContent = demo.description;
  document.getElementById('wb-code').innerHTML = highlightCode(demo.code);
  document.querySelectorAll('.demo-card').forEach((c) => c.classList.toggle('is-selected', c.dataset.demoId === demo.id));
  if (wbController) wbController.dispose();
  wbController = createRunner(demo, document.getElementById('wb-stage'));
  if (!prefersReducedMotion()) wbController.run();
}

let autoObs = null;
function resetAutoObserver() {
  if (autoObs) autoObs.disconnect();
  if (typeof IntersectionObserver === 'undefined' || prefersReducedMotion()) return;
  const seen = new Set();
  autoObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const id = en.target.dataset.demoId;
        if (!id || seen.has(id)) return;
        seen.add(id);
        const runner = cardControllers.get(id);
        if (runner && state.layout !== 'lab-workbench') runner.run();
        autoObs.unobserve(en.target);
      });
    },
    { threshold: 0.2 }
  );
}

function renderCatalog() {
  const grid = document.getElementById('demo-grid');
  const empty = document.getElementById('empty-state');
  cardControllers.forEach((r) => r.dispose());
  cardControllers.clear();

  const items = getFilteredDemos();
  document.getElementById('results-summary').textContent = `Wyświetlanie ${items.length} z ${DEMOS.length} efektów`;
  empty.hidden = items.length > 0;
  grid.innerHTML = '';
  resetAutoObserver();

  items.forEach((demo) => {
    const idx = DEMOS.findIndex((d) => d.id === demo.id) + 1;
    const card = document.createElement('article');
    card.className = `demo-card ${demo.id === state.selectedId ? 'is-selected' : ''}`;
    card.dataset.demoId = demo.id;
    card.innerHTML = `
      <div class="demo-stage" data-stage="${demo.id}"></div>
      <div class="demo-card__body">
        <div class="demo-card__top">
          <span class="demo-card__index">#${String(idx).padStart(2, '0')} · ${CATEGORY_LABELS[demo.category]}</span>
          <span class="badge badge--accent">${demo.plugin}</span>
        </div>
        <h3 class="demo-card__title">${demo.title}</h3>
        <p class="demo-card__desc">${demo.description}</p>
        <div class="demo-card__tags">${demo.tags.slice(0, 3).map((t) => `<span class="tag-chip">#${t}</span>`).join('')}</div>
        <pre class="demo-code-preview"><code>${highlightCode(demo.code)}</code></pre>
        <div class="demo-card__actions">
          <button type="button" class="btn btn--accent btn--sm" data-action="play">▶ Play</button>
          <button type="button" class="btn btn--surface btn--sm" data-action="replay">↻ Replay</button>
          <button type="button" class="btn btn--ghost btn--sm" data-action="copy">Kopiuj kod</button>
          <button type="button" class="btn btn--ghost btn--sm" data-action="open">Podgląd ⤢</button>
        </div>
      </div>`;

    const runner = createRunner(demo, card.querySelector('[data-stage]'));
    cardControllers.set(demo.id, runner);

    card.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (btn) {
        e.stopPropagation();
        const act = btn.dataset.action;
        if (act === 'play') runner.play();
        else if (act === 'replay') runner.run();
        else if (act === 'copy') copyText(demo.code).then((ok) => showToast(ok ? `Skopiowano: ${demo.title}` : 'Błąd kopiowania'));
        else if (act === 'open') openModal(demo.id);
        return;
      }
      if (state.layout === 'lab-workbench') {
        state.selectedId = demo.id;
        updateWorkbench();
      }
    });

    grid.appendChild(card);
    if (autoObs) autoObs.observe(card);
  });

  if (state.layout === 'lab-workbench') {
    if (!items.some((d) => d.id === state.selectedId) && items[0]) state.selectedId = items[0].id;
    updateWorkbench();
  }
}

function openModal(id) {
  const demo = DEMO_MAP.get(id);
  if (!demo) return;
  lastFocus = document.activeElement;
  state.modalId = demo.id;
  state.modalSpeed = 1;
  document.getElementById('demo-modal').hidden = false;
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
  if (modalController) modalController.dispose();
  modalController = createRunner(demo, document.getElementById('modal-stage'));
  if (!prefersReducedMotion()) modalController.run({ speed: 1 });
  document.getElementById('modal-close').focus();
}

function closeModal() {
  const m = document.getElementById('demo-modal');
  if (m.hidden) return;
  m.hidden = true;
  document.body.classList.remove('modal-open');
  if (modalController) {
    modalController.dispose();
    modalController = null;
  }
  state.modalId = '';
  lastFocus?.focus?.();
}

function stepModal(delta) {
  const pool = getFilteredDemos().length ? getFilteredDemos() : DEMOS;
  const i = pool.findIndex((d) => d.id === state.modalId);
  openModal(pool[(i + delta + pool.length) % pool.length].id);
}

function initHeroSandbox() {
  const arena = document.getElementById('hero-arena');
  const orbs = arena.querySelectorAll('[data-orb]');
  const dial = document.getElementById('hero-dial');

  Draggable.create(orbs, {
    type: 'x,y',
    bounds: arena,
    inertia: true,
    edgeResistance: 0.78,
    cursor: 'grab',
  });
  Draggable.create(dial, {
    type: 'rotation',
    inertia: true,
    cursor: 'grab',
  });

  document.getElementById('btn-sandbox-blast').addEventListener('click', () => {
    orbs.forEach((orb, idx) => {
      gsap.to(orb, {
        inertia: {
          x: { velocity: (idx % 2 === 0 ? 1 : -1) * gsap.utils.random(220, 420), min: -120, max: 120 },
          y: { velocity: gsap.utils.random(-260, 260), min: -60, max: 60 },
        },
        duration: 1.4,
      });
    });
    gsap.to(dial, { inertia: { rotation: 680 }, duration: 1.8 });
    showToast('Impulse Blast ⚡');
  });
}

function initControls() {
  [['btn-layout-menu', 'panel-layout'], ['btn-theme-menu', 'panel-theme']].forEach(([bId, pId]) => {
    const b = document.getElementById(bId);
    const p = document.getElementById(pId);
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = p.hidden;
      closePopovers();
      p.hidden = !open;
      b.setAttribute('aria-expanded', String(open));
    });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.control-menu')) closePopovers(); });

  const search = document.getElementById('search-input');
  const clear = document.getElementById('search-clear');
  search.addEventListener('input', () => {
    state.query = search.value;
    clear.hidden = !state.query;
    renderCatalog();
  });
  clear.addEventListener('click', () => {
    search.value = '';
    state.query = '';
    clear.hidden = true;
    renderCatalog();
    search.focus();
  });
  const reset = () => {
    search.value = '';
    state.query = '';
    state.category = 'all';
    clear.hidden = true;
    buildCategories();
    renderCatalog();
  };
  document.getElementById('btn-reset-filters').addEventListener('click', reset);
  document.getElementById('btn-empty-reset').addEventListener('click', reset);
  document.getElementById('btn-random-demo').addEventListener('click', () => {
    const pool = getFilteredDemos().length ? getFilteredDemos() : DEMOS;
    openModal(pool[Math.floor(Math.random() * pool.length)].id);
  });
  document.getElementById('btn-play-all').addEventListener('click', () => {
    let i = 0;
    cardControllers.forEach((r) => { window.setTimeout(() => r.run(), Math.min(i * 45, 700)); i += 1; });
    showToast(`Uruchomiono ${cardControllers.size} demonstracji`);
  });
  document.getElementById('btn-replay-intro').addEventListener('click', () => intro.play({ force: true }));

  document.getElementById('wb-play').addEventListener('click', () => wbController?.play());
  document.getElementById('wb-replay').addEventListener('click', () => wbController?.run());
  document.getElementById('wb-expand').addEventListener('click', () => openModal(state.selectedId));
  document.getElementById('wb-copy').addEventListener('click', () => {
    const d = DEMO_MAP.get(state.selectedId);
    if (d) copyText(d.code).then((ok) => showToast(ok ? `Skopiowano: ${d.title}` : 'Błąd kopiowania'));
  });

  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-prev').addEventListener('click', () => stepModal(-1));
  document.getElementById('modal-next').addEventListener('click', () => stepModal(1));
  document.getElementById('demo-modal').addEventListener('click', (e) => { if (e.target.id === 'demo-modal') closeModal(); });
  document.getElementById('modal-play').addEventListener('click', () => modalController?.play({ speed: state.modalSpeed }));
  document.getElementById('modal-pause').addEventListener('click', () => modalController?.pause());
  document.getElementById('modal-replay').addEventListener('click', () => modalController?.run({ speed: state.modalSpeed }));
  const sp = document.getElementById('modal-speed');
  const spOut = document.getElementById('modal-speed-value');
  sp.addEventListener('input', () => {
    state.modalSpeed = Number(sp.value) || 1;
    spOut.textContent = `${state.modalSpeed.toFixed(2)}×`;
    modalController?.setSpeed(state.modalSpeed);
  });
  const copyM = () => {
    const d = DEMO_MAP.get(state.modalId);
    if (d) copyText(d.code).then((ok) => showToast(ok ? `Skopiowano: ${d.title}` : 'Błąd kopiowania'));
  };
  document.getElementById('modal-copy').addEventListener('click', copyM);
  document.getElementById('modal-copy-code').addEventListener('click', copyM);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (intro.isActive()) intro.skip();
      else if (state.modalId) closeModal();
      else closePopovers();
    } else if (state.modalId) {
      if (e.key === 'ArrowLeft') stepModal(-1);
      if (e.key === 'ArrowRight') stepModal(1);
    } else if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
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
    barsEl: document.getElementById('intro-bars'),
    titleEl: document.getElementById('intro-title'),
    counterEl: document.getElementById('intro-counter'),
    fillEl: document.getElementById('intro-fill'),
    skipBtn: document.getElementById('btn-skip-intro'),
    prefersReducedMotion,
  });

  buildSelectors();
  buildCategories();
  initControls();
  applyTheme(state.theme, { silent: true });
  applyLayout(state.layout, { silent: true });
  renderCatalog();
  initHeroSandbox();
  intro.play();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootstrap);
else bootstrap();
