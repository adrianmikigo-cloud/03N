import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const distRoot = path.resolve(projectRoot, '../../gsap-lab-vol2');
const vol1DemosPath = path.resolve(projectRoot, '../GSAP-LAB-2027/src/demos');

const dom = new JSDOM('<!doctype html><html lang="pl" data-theme="graphite-cyan" data-layout="blueprint-grid"><body></body></html>', {
  url: 'http://localhost:5174/',
  pretendToBeVisual: true,
});

globalThis.window = dom.window;
globalThis.document = dom.window.document;
Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.SVGElement = dom.window.SVGElement;
globalThis.Element = dom.window.Element;
globalThis.Node = dom.window.Node;
globalThis.getComputedStyle = dom.window.getComputedStyle;
const mmStub = () => ({
  matches: false,
  media: '',
  addListener() {},
  removeListener() {},
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent() { return false; },
});
if (!dom.window.matchMedia) dom.window.matchMedia = mmStub;
globalThis.matchMedia = dom.window.matchMedia;
globalThis.requestAnimationFrame = (cb) => setTimeout(cb, 16);
globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
globalThis.DOMParser = dom.window.DOMParser;

const { default: gsap } = await import('gsap');
const { Draggable } = await import('gsap/Draggable');
const { InertiaPlugin } = await import('gsap/InertiaPlugin');
const { Observer } = await import('gsap/Observer');
const { CustomEase } = await import('gsap/CustomEase');
const { EasePack } = await import('gsap/EasePack');
const { Physics2DPlugin } = await import('gsap/Physics2DPlugin');
const { PhysicsPropsPlugin } = await import('gsap/PhysicsPropsPlugin');
const { ScrollToPlugin } = await import('gsap/ScrollToPlugin');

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

const { LAYOUTS, THEMES, CATEGORIES } = await import('../src/data/meta.js');
const { DEMOS } = await import('../src/data/demos.js');
const { highlightCode } = await import('../src/lib/highlight.js');

const results = [];
function check(name, fn) {
  try {
    fn();
    results.push({ name, ok: true });
    console.log(`PASS  ${name}`);
  } catch (err) {
    results.push({ name, ok: false, err });
    console.error(`FAIL  ${name}: ${err.message}`);
  }
}

check('8 new layout variants registered with unique IDs', () => {
  assert.equal(LAYOUTS.length, 8);
  assert.equal(new Set(LAYOUTS.map((l) => l.id)).size, 8);
});

check('8 new color themes registered with unique IDs', () => {
  assert.equal(THEMES.length, 8);
  assert.equal(new Set(THEMES.map((t) => t.id)).size, 8);
});

check('At least 40 unique GSAP VOL. 2 demos registered', () => {
  assert.ok(DEMOS.length >= 40, `Expected >=40 demos, got ${DEMOS.length}`);
  assert.equal(new Set(DEMOS.map((d) => d.id)).size, DEMOS.length, 'Duplicate IDs');
  assert.equal(new Set(DEMOS.map((d) => d.title)).size, DEMOS.length, 'Duplicate titles');
  assert.equal(new Set(DEMOS.map((d) => d.code.trim())).size, DEMOS.length, 'Duplicate code snippets');
});

if (fs.existsSync(vol1DemosPath)) {
  check('Zero ID or title collisions with VOL. 1 (GSAP-LAB-2027)', () => {
    const vol1Ids = new Set();
    const vol1Titles = new Set();
    for (const file of fs.readdirSync(vol1DemosPath).filter((f) => f.endsWith('.js'))) {
      const src = fs.readFileSync(path.join(vol1DemosPath, file), 'utf8');
      for (const m of src.matchAll(/\bid:\s*'([^']+)'/g)) vol1Ids.add(m[1]);
      for (const m of src.matchAll(/\btitle:\s*'([^']+)'/g)) vol1Titles.add(m[1]);
    }
    assert.ok(vol1Ids.size >= 40, `Expected >=40 VOL.1 IDs, got ${vol1Ids.size}`);
    for (const d of DEMOS) {
      assert.ok(!vol1Ids.has(d.id), `ID collision with VOL. 1: ${d.id}`);
      assert.ok(!vol1Titles.has(d.title), `Title collision with VOL. 1: ${d.title}`);
    }
  });
}

check('All demos use valid categories and have complete fields', () => {
  const valid = new Set(CATEGORIES.filter((c) => c.id !== 'all').map((c) => c.id));
  for (const d of DEMOS) {
    assert.ok(valid.has(d.category), `${d.id}: invalid category`);
    assert.ok(d.description.length > 20, `${d.id}: description too short`);
    assert.ok(d.code.length > 25, `${d.id}: code too short`);
    assert.ok(d.plugin.length > 0, `${d.id}: missing plugin`);
    assert.ok(Array.isArray(d.tags) && d.tags.length >= 2, `${d.id}: needs >=2 tags`);
    assert.equal(typeof d.renderStage, 'function');
    assert.equal(typeof d.play, 'function');
  }
});

for (const demo of DEMOS) {
  check(`Demo [${demo.id}] renders, plays, and reverts cleanly`, () => {
    const stage = document.createElement('div');
    stage.className = 'demo-stage';
    document.body.appendChild(stage);
    demo.renderStage(stage);
    assert.ok(stage.innerHTML.trim().length > 0, 'Empty stage HTML');
    const ctx = gsap.context(() => {
      const anim = demo.play(stage, null);
      if (anim && typeof anim.progress === 'function') anim.progress(0.5);
    }, stage);
    ctx.revert();
    stage.remove();
  });
}

check('Syntax highlighter escapes HTML entities safely', () => {
  const out = highlightCode('const s = "<img onerror=alert(1)>";');
  assert.ok(!out.includes('<img'));
  assert.ok(out.includes('&lt;img'));
});

check('CSS files balanced and cover all 8 themes & 8 layouts', () => {
  const themesCss = fs.readFileSync(path.join(projectRoot, 'src/styles/themes.css'), 'utf8');
  const layoutsCss = fs.readFileSync(path.join(projectRoot, 'src/styles/layouts.css'), 'utf8');
  const appCss = fs.readFileSync(path.join(projectRoot, 'src/styles/app.css'), 'utf8');
  for (const [name, css] of [['themes.css', themesCss], ['layouts.css', layoutsCss], ['app.css', appCss]]) {
    const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
    assert.equal((clean.match(/{/g) || []).length, (clean.match(/}/g) || []).length, `Unbalanced braces in ${name}`);
  }
  for (const t of THEMES) assert.ok(themesCss.includes(`data-theme='${t.id}'`), `Missing theme ${t.id}`);
  for (const l of LAYOUTS) assert.ok(layoutsCss.includes(`data-layout='${l.id}'`), `Missing layout ${l.id}`);
});

check('index.html has valid anchor links and required UI IDs', () => {
  const html = fs.readFileSync(path.join(projectRoot, 'index.html'), 'utf8');
  const doc = new JSDOM(html).window.document;
  assert.equal(doc.querySelectorAll('h1').length, 1);
  doc.querySelectorAll('a[href^="#"]').forEach((a) => {
    const id = a.getAttribute('href').slice(1);
    assert.ok(doc.getElementById(id), `Broken anchor #${id}`);
  });
  for (const id of ['intro-curtain', 'hero-arena', 'hero-dial', 'btn-sandbox-blast', 'demo-grid', 'workbench-panel', 'demo-modal', 'search-input', 'category-bar', 'toast-region']) {
    assert.ok(doc.getElementById(id), `Missing #${id}`);
  }
});

if (fs.existsSync(distRoot)) {
  check('Built gsap-lab-vol2/ artifact has valid relative assets & links', () => {
    const html = fs.readFileSync(path.join(distRoot, 'index.html'), 'utf8');
    const doc = new JSDOM(html).window.document;
    for (const el of [...doc.querySelectorAll('script[src]'), ...doc.querySelectorAll('link[rel="stylesheet"][href]'), ...doc.querySelectorAll('link[rel="icon"][href]')]) {
      const ref = el.getAttribute('src') || el.getAttribute('href');
      if (/^https?:\/\//.test(ref)) continue;
      assert.ok(fs.existsSync(path.resolve(distRoot, ref)), `Missing asset: ${ref}`);
    }
    doc.querySelectorAll('a[href]').forEach((a) => {
      const href = a.getAttribute('href');
      assert.ok(href && href.trim() !== '#', `Dead anchor href="${href}"`);
    });
    assert.ok(fs.existsSync(path.join(distRoot, 'favicon.svg')));
  });
}

try {
  gsap.globalTimeline.clear();
  gsap.ticker.sleep();
} catch {
  // Ignore
}

const passed = results.filter((r) => r.ok).length;
const failed = results.filter((r) => !r.ok);
console.log(`\nSUMMARY: ${passed}/${results.length} checks passed, ${failed.length} failed.`);
process.exit(failed.length > 0 ? 1 : 0);
