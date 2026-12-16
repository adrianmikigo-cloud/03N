import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const distRoot = path.resolve(projectRoot, '../../gsap-lab-2027');

// Provide a real DOM environment before importing GSAP and demo modules
const dom = new JSDOM('<!doctype html><html lang="pl" data-theme="obsidian-pulse" data-layout="editorial-grid"><body></body></html>', {
  url: 'http://localhost:5173/',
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
const matchMediaStub = () => ({
  matches: false,
  media: '',
  addListener() {},
  removeListener() {},
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent() { return false; },
});
if (!dom.window.matchMedia) {
  dom.window.matchMedia = matchMediaStub;
}
globalThis.matchMedia = dom.window.matchMedia;
globalThis.requestAnimationFrame = (cb) => setTimeout(cb, 16);
globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
globalThis.DOMParser = dom.window.DOMParser;

// Stub canvas 2d context for jsdom (node-canvas is not bundled)
if (dom.window.HTMLCanvasElement) {
  dom.window.HTMLCanvasElement.prototype.getContext = () => ({
    clearRect() {},
    fillRect() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    stroke() {},
    arc() {},
    fill() {},
    set fillStyle(_) {},
    set strokeStyle(_) {},
    set lineWidth(_) {},
  });
}

// Stub SVG geometry APIs for jsdom (not implemented natively)
const identityMatrix = () => ({
  a: 1, b: 0, c: 0, d: 1, e: 0, f: 0,
  inverse() { return identityMatrix(); },
  multiply() { return identityMatrix(); },
  translate() { return identityMatrix(); },
  scale() { return identityMatrix(); },
  rotate() { return identityMatrix(); },
});
if (dom.window.SVGElement) {
  if (!dom.window.SVGElement.prototype.getBBox) {
    dom.window.SVGElement.prototype.getBBox = () => ({ x: 0, y: 0, width: 100, height: 60 });
  }
  if (!dom.window.SVGElement.prototype.getTotalLength) {
    dom.window.SVGElement.prototype.getTotalLength = () => 240;
  }
  if (!dom.window.SVGElement.prototype.getPointAtLength) {
    dom.window.SVGElement.prototype.getPointAtLength = (d) => ({ x: d, y: d * 0.25 });
  }
  if (!dom.window.SVGElement.prototype.getCTM) {
    dom.window.SVGElement.prototype.getCTM = identityMatrix;
  }
  if (!dom.window.SVGElement.prototype.getScreenCTM) {
    dom.window.SVGElement.prototype.getScreenCTM = identityMatrix;
  }
  if (!dom.window.SVGElement.prototype.createSVGMatrix) {
    dom.window.SVGElement.prototype.createSVGMatrix = identityMatrix;
  }
  if (!Object.getOwnPropertyDescriptor(dom.window.SVGElement.prototype, 'viewBox')) {
    Object.defineProperty(dom.window.SVGElement.prototype, 'viewBox', {
      get() {
        const parts = (this.getAttribute('viewBox') || '0 0 240 120').split(/[\s,]+/).map(Number);
        return { baseVal: { x: parts[0] || 0, y: parts[1] || 0, width: parts[2] || 240, height: parts[3] || 120 } };
      },
      configurable: true,
    });
  }
  if (!Object.getOwnPropertyDescriptor(dom.window.SVGElement.prototype, 'transform')) {
    Object.defineProperty(dom.window.SVGElement.prototype, 'transform', {
      get() {
        return {
          baseVal: {
            numberOfItems: 0,
            consolidate: () => ({ matrix: identityMatrix() }),
            clear() {},
            initialize() {},
            appendItem() {},
            getItem() { return null; },
          },
        };
      },
      configurable: true,
    });
  }
  for (const prop of ['width', 'height', 'x', 'y', 'r', 'cx', 'cy']) {
    if (!Object.getOwnPropertyDescriptor(dom.window.SVGElement.prototype, prop)) {
      Object.defineProperty(dom.window.SVGElement.prototype, prop, {
        get() {
          const val = parseFloat(this.getAttribute(prop) || '0');
          return { baseVal: { value: Number.isFinite(val) ? val : 0 } };
        },
        configurable: true,
      });
    }
  }
}

const { default: gsap } = await import('gsap');
const { ScrollTrigger } = await import('gsap/ScrollTrigger');
const { Flip } = await import('gsap/Flip');
const { MotionPathPlugin } = await import('gsap/MotionPathPlugin');
const { MorphSVGPlugin } = await import('gsap/MorphSVGPlugin');
const { DrawSVGPlugin } = await import('gsap/DrawSVGPlugin');
const { SplitText } = await import('gsap/SplitText');
const { ScrambleTextPlugin } = await import('gsap/ScrambleTextPlugin');
const { TextPlugin } = await import('gsap/TextPlugin');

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
    if (process.env.DEBUG_TESTS) console.error(err.stack);
  }
}

// 1. Metadata requirements
check('8 layout variants registered with unique IDs', () => {
  assert.equal(LAYOUTS.length, 8);
  assert.equal(new Set(LAYOUTS.map((l) => l.id)).size, 8);
});

check('8 color themes registered with unique IDs', () => {
  assert.equal(THEMES.length, 8);
  assert.equal(new Set(THEMES.map((t) => t.id)).size, 8);
});

check('At least 40 unique GSAP demos registered', () => {
  assert.ok(DEMOS.length >= 40, `Expected >=40 demos, got ${DEMOS.length}`);
  assert.equal(new Set(DEMOS.map((d) => d.id)).size, DEMOS.length, 'Duplicate demo IDs found');
  assert.equal(new Set(DEMOS.map((d) => d.title)).size, DEMOS.length, 'Duplicate demo titles found');
  assert.equal(new Set(DEMOS.map((d) => d.code.trim())).size, DEMOS.length, 'Duplicate code snippets found');
});

check('All demos use valid categories and have complete fields', () => {
  const validCats = new Set(CATEGORIES.filter((c) => c.id !== 'all').map((c) => c.id));
  for (const demo of DEMOS) {
    assert.ok(validCats.has(demo.category), `${demo.id}: invalid category ${demo.category}`);
    assert.ok(demo.title.trim().length > 2, `${demo.id}: missing title`);
    assert.ok(demo.description.trim().length > 20, `${demo.id}: description too short`);
    assert.ok(demo.code.trim().length > 25, `${demo.id}: code snippet too short`);
    assert.ok(demo.plugin.trim().length > 0, `${demo.id}: missing plugin`);
    assert.ok(Array.isArray(demo.tags) && demo.tags.length >= 2, `${demo.id}: needs >=2 tags`);
    assert.equal(typeof demo.renderStage, 'function', `${demo.id}: renderStage must be function`);
    assert.equal(typeof demo.play, 'function', `${demo.id}: play must be function`);
  }
});

// 2. Render & execute every single demo in gsap.context()
for (const demo of DEMOS) {
  check(`Demo [${demo.id}] renders, plays, and reverts cleanly`, () => {
    const stage = document.createElement('div');
    stage.className = 'demo-stage';
    document.body.appendChild(stage);
    demo.renderStage(stage);
    assert.ok(stage.innerHTML.trim().length > 0, 'Empty stage DOM');

    const ctx = gsap.context(() => {
      const anim = demo.play(stage, null);
      if (anim && typeof anim.progress === 'function') {
        anim.progress(0.5);
      }
    }, stage);

    ctx.revert();
    stage.remove();
  });
}

// 3. Syntax highlighter safety check (no raw script injection)
check('Syntax highlighter safely escapes HTML entities', () => {
  const out = highlightCode('const x = "<script>alert(1)</script>";');
  assert.ok(!out.includes('<script>'), 'Raw script tag leaked in highlighter output');
  assert.ok(out.includes('&lt;script&gt;'));
});

// 4. CSS brace balance check & all 8 themes/layouts present in CSS
check('CSS files have balanced braces and define all 8 themes & 8 layouts', () => {
  const themesCss = fs.readFileSync(path.join(projectRoot, 'src/styles/themes.css'), 'utf8');
  const layoutsCss = fs.readFileSync(path.join(projectRoot, 'src/styles/layouts.css'), 'utf8');
  const appCss = fs.readFileSync(path.join(projectRoot, 'src/styles/app.css'), 'utf8');

  for (const [name, css] of [['themes.css', themesCss], ['layouts.css', layoutsCss], ['app.css', appCss]]) {
    const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
    assert.equal(
      (clean.match(/{/g) || []).length,
      (clean.match(/}/g) || []).length,
      `Unbalanced braces in ${name}`
    );
  }
  for (const t of THEMES) {
    assert.ok(themesCss.includes(`data-theme='${t.id}'`), `Missing theme CSS for ${t.id}`);
  }
  for (const l of LAYOUTS) {
    assert.ok(layoutsCss.includes(`data-layout='${l.id}'`), `Missing layout CSS for ${l.id}`);
  }
});

// 5. HTML integrity & anchor target links check
check('index.html has valid anchor links and required UI IDs', () => {
  const html = fs.readFileSync(path.join(projectRoot, 'index.html'), 'utf8');
  const doc = new JSDOM(html).window.document;
  assert.equal(doc.documentElement.getAttribute('lang'), 'pl');
  assert.equal(doc.querySelectorAll('h1').length, 1, 'Expected exactly one <h1>');

  doc.querySelectorAll('a[href^="#"]').forEach((a) => {
    const id = a.getAttribute('href').slice(1);
    assert.ok(doc.getElementById(id), `Broken internal anchor link #${id}`);
  });

  const requiredIds = [
    'intro-curtain', 'btn-skip-intro', 'btn-replay-intro', 'layout-options', 'theme-options',
    'search-input', 'search-clear', 'category-bar', 'demo-grid', 'studio-inspector',
    'demo-modal', 'modal-stage', 'modal-play', 'modal-pause', 'modal-replay', 'modal-code',
    'scroll-pin-wrap', 'scroll-pin-track', 'toast-region',
  ];
  for (const id of requiredIds) {
    assert.ok(doc.getElementById(id), `Missing required element #${id}`);
  }
});

// 6. Verify built artifact (gsap-lab-2027/) when present
if (fs.existsSync(distRoot)) {
  check('Built gsap-lab-2027/ artifact exists with valid relative assets', () => {
    const indexPath = path.join(distRoot, 'index.html');
    assert.ok(fs.existsSync(indexPath), 'Missing gsap-lab-2027/index.html');
    const html = fs.readFileSync(indexPath, 'utf8');
    const doc = new JSDOM(html).window.document;

    const refs = [
      ...doc.querySelectorAll('script[src]'),
      ...doc.querySelectorAll('link[rel="stylesheet"][href]'),
      ...doc.querySelectorAll('link[rel="icon"][href]'),
    ];
    for (const el of refs) {
      const ref = el.getAttribute('src') || el.getAttribute('href');
      if (/^https?:\/\//.test(ref)) continue;
      const target = path.resolve(distRoot, ref);
      assert.ok(fs.existsSync(target), `Missing built asset referenced in index.html: ${ref}`);
    }
    doc.querySelectorAll('a[href]').forEach((a) => {
      const href = a.getAttribute('href');
      assert.ok(href && href.trim() !== '#', `Dead anchor href="${href}" found in built index.html`);
    });
    assert.ok(fs.existsSync(path.join(distRoot, 'favicon.svg')), 'Missing built favicon.svg');
  });
}

// Cleanly shut down GSAP ticker timer so Node exits immediately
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
