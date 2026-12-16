import gsap from 'gsap';
import { Draggable } from 'gsap/Draggable';

export const draggableDemos = [
  {
    id: 'drag-free-bounds',
    title: 'Bounded Free Drag',
    category: 'draggable',
    plugin: 'Draggable',
    difficulty: 'Łatwy',
    duration: 'Interactive',
    tags: ['draggable', 'bounds', 'edge'],
    description: 'Swobodne przeciąganie elementu z ograniczeniem do kontenera (bounds) i miękkim odbiciem od krawędzi.',
    code: `Draggable.create(puck, {
  type: 'x,y',
  bounds: arena,
  edgeResistance: 0.72,
  cursor: 'grab'
});`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-arena">
        <span class="v2-arena-hint">przeciągnij kostkę lub Play</span>
        <div class="v2-puck">DRAG</div>
      </div>`;
    },
    play(stage) {
      const arena = stage.querySelector('.v2-arena');
      const puck = stage.querySelector('.v2-puck');
      Draggable.create(puck, {
        type: 'x,y',
        bounds: arena,
        edgeResistance: 0.72,
        cursor: 'grab',
      });
      return gsap
        .timeline()
        .to(puck, { x: 64, y: -28, duration: 0.45, ease: 'power2.out' })
        .to(puck, { x: -58, y: 24, duration: 0.55, ease: 'power2.inOut' })
        .to(puck, { x: 0, y: 0, duration: 0.65, ease: 'elastic.out(1, 0.55)' });
    },
  },
  {
    id: 'drag-rotary-knob',
    title: 'Rotary Gain Knob',
    category: 'draggable',
    plugin: 'Draggable',
    difficulty: 'Średni',
    duration: 'Interactive',
    tags: ['rotation', 'dial', 'audio'],
    description: 'Obrotowe pokrętło audio typu rotation z żywym odczytem kąta i poziomu wzmocnienia w procentach.',
    code: `Draggable.create(knob, {
  type: 'rotation',
  bounds: { minRotation: -135, maxRotation: 135 },
  onDrag() {
    readout.textContent = Math.round((this.rotation + 135) / 2.7) + '%';
  }
});`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-knob-wrap">
        <div class="v2-knob"><i class="v2-knob-tick"></i></div>
        <div class="v2-knob-readout"><strong>50%</strong><small>GAIN</small></div>
      </div>`;
    },
    play(stage) {
      const knob = stage.querySelector('.v2-knob');
      const val = stage.querySelector('.v2-knob-readout strong');
      const sync = (deg) => {
        val.textContent = `${Math.max(0, Math.min(100, Math.round((deg + 135) / 2.7)))}%`;
      };
      Draggable.create(knob, {
        type: 'rotation',
        bounds: { minRotation: -135, maxRotation: 135 },
        onDrag() {
          sync(this.rotation);
        },
      });
      return gsap
        .timeline()
        .fromTo(
          knob,
          { rotation: -120 },
          {
            rotation: 95,
            duration: 1.0,
            ease: 'power2.inOut',
            onUpdate: () => sync(Number(gsap.getProperty(knob, 'rotation')) || 0),
          }
        )
        .to(knob, {
          rotation: 0,
          duration: 0.7,
          ease: 'back.out(1.6)',
          onUpdate: () => sync(Number(gsap.getProperty(knob, 'rotation')) || 0),
        });
    },
  },
  {
    id: 'drag-grid-snap',
    title: 'Magnetic Grid Snap',
    category: 'draggable',
    plugin: 'Draggable',
    difficulty: 'Średni',
    duration: 'Interactive',
    tags: ['snap', 'grid', 'matrix'],
    description: 'Przeciągany moduł, który podczas puszczenia precyzyjnie przyciąga się do węzłów siatki 44×44 px.',
    code: `Draggable.create(tile, {
  type: 'x,y',
  bounds: board,
  liveSnap: {
    x: (v) => Math.round(v / 44) * 44,
    y: (v) => Math.round(v / 44) * 44
  }
});`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-snap-board">
        <div class="v2-snap-tile">SNAP</div>
      </div>`;
    },
    play(stage) {
      const board = stage.querySelector('.v2-snap-board');
      const tile = stage.querySelector('.v2-snap-tile');
      Draggable.create(tile, {
        type: 'x,y',
        bounds: board,
        liveSnap: {
          x: (v) => Math.round(v / 44) * 44,
          y: (v) => Math.round(v / 44) * 44,
        },
      });
      return gsap
        .timeline()
        .to(tile, { x: 44, y: 0, duration: 0.28, ease: 'power3.out' })
        .to(tile, { x: 44, y: -44, duration: 0.28, ease: 'power3.out' })
        .to(tile, { x: -44, y: -44, duration: 0.34, ease: 'power3.out' })
        .to(tile, { x: 0, y: 0, duration: 0.36, ease: 'back.out(2)' });
    },
  },
  {
    id: 'drag-hit-dropzone',
    title: 'Hit-Test Drop Zone',
    category: 'draggable',
    plugin: 'Draggable',
    difficulty: 'Średni',
    duration: 'Interactive',
    tags: ['hitTest', 'dropzone', 'dnd'],
    description: 'Przeciągany token wykrywający kolizję przez Draggable.hitTest() i aktywujący strefę zrzutu.',
    code: `Draggable.create(token, {
  type: 'x,y',
  onDrag() {
    zone.classList.toggle('is-hot', this.hitTest(zone, '45%'));
  },
  onDragEnd() {
    if (this.hitTest(zone, '45%')) gsap.to(zone, { scale: 1.08, yoyo: true, repeat: 1 });
  }
});`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-drop-wrap">
        <div class="v2-token">KEY</div>
        <div class="v2-dropzone">DROP</div>
      </div>`;
    },
    play(stage) {
      const token = stage.querySelector('.v2-token');
      const zone = stage.querySelector('.v2-dropzone');
      Draggable.create(token, {
        type: 'x,y',
        bounds: stage,
        onDrag() {
          zone.classList.toggle('is-hot', this.hitTest(zone, '35%'));
        },
        onDragEnd() {
          if (this.hitTest(zone, '35%')) {
            gsap.to(zone, { scale: 1.1, duration: 0.16, yoyo: true, repeat: 1 });
          }
        },
      });
      return gsap
        .timeline()
        .to(token, { x: 108, duration: 0.65, ease: 'power2.inOut', onStart: () => zone.classList.remove('is-hot') })
        .add(() => zone.classList.add('is-hot'))
        .to(zone, { scale: 1.12, duration: 0.18, yoyo: true, repeat: 1 })
        .to(token, { x: 0, duration: 0.65, ease: 'back.out(1.4)', delay: 0.25 })
        .add(() => zone.classList.remove('is-hot'));
    },
  },
  {
    id: 'drag-card-swipe',
    title: 'Horizontal Card Swipe',
    category: 'draggable',
    plugin: 'Draggable',
    difficulty: 'Łatwy',
    duration: 'Interactive',
    tags: ['swipe', 'x-axis', 'tilt'],
    description: 'Przeciąganie karty po osi X z dynamicznym przechyłem kątowym (rotation) zależnym od wychylenia.',
    code: `Draggable.create(card, {
  type: 'x',
  bounds: { minX: -95, maxX: 95 },
  onDrag() {
    gsap.set(card, { rotation: this.x * 0.16 });
  },
  onDragEnd() {
    gsap.to(card, { x: 0, rotation: 0, ease: 'elastic.out(1, 0.5)' });
  }
});`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-swipe-stage">
        <span class="v2-swipe-bg is-l">✕</span>
        <span class="v2-swipe-bg is-r">✓</span>
        <div class="v2-swipe-card"><small>SWIPE</small><strong>Card 01</strong></div>
      </div>`;
    },
    play(stage) {
      const card = stage.querySelector('.v2-swipe-card');
      Draggable.create(card, {
        type: 'x',
        bounds: { minX: -95, maxX: 95 },
        onDrag() {
          gsap.set(card, { rotation: this.x * 0.16 });
        },
        onDragEnd() {
          gsap.to(card, { x: 0, rotation: 0, duration: 0.7, ease: 'elastic.out(1, 0.5)' });
        },
      });
      return gsap
        .timeline()
        .to(card, { x: 76, rotation: 12, duration: 0.45, ease: 'power2.out' })
        .to(card, { x: -72, rotation: -11, duration: 0.55, ease: 'power2.inOut' })
        .to(card, { x: 0, rotation: 0, duration: 0.7, ease: 'elastic.out(1, 0.5)' });
    },
  },
  {
    id: 'drag-resize-handle',
    title: 'Draggable Split Divider',
    category: 'draggable',
    plugin: 'Draggable',
    difficulty: 'Średni',
    duration: 'Interactive',
    tags: ['split', 'compare', 'slider'],
    description: 'Przeciągany separator porównawczy (Before / After) płynnie sterujący szerokością maski clip-path.',
    code: `Draggable.create(handle, {
  type: 'x',
  bounds: frame,
  onDrag() {
    const pct = ((this.x - this.minX) / (this.maxX - this.minX)) * 100;
    gsap.set(topLayer, { clipPath: \`inset(0 \${100 - pct}% 0 0)\` });
  }
});`,
    renderStage(stage) {
      stage.innerHTML = `<div class="v2-split-compare">
        <div class="v2-sc-base">AFTER · COLOR</div>
        <div class="v2-sc-top">BEFORE · WIRE</div>
        <div class="v2-sc-handle"><span>↔</span></div>
      </div>`;
    },
    play(stage) {
      const frame = stage.querySelector('.v2-split-compare');
      const top = stage.querySelector('.v2-sc-top');
      const handle = stage.querySelector('.v2-sc-handle');
      const apply = (pct) => {
        gsap.set(top, { clipPath: `inset(0 ${100 - pct}% 0 0)` });
      };
      Draggable.create(handle, {
        type: 'x',
        bounds: frame,
        onDrag() {
          const span = Math.max(1, this.maxX - this.minX);
          apply(((this.x - this.minX) / span) * 100);
        },
      });
      const proxy = { pct: 50 };
      return gsap
        .timeline()
        .to(proxy, {
          pct: 82,
          duration: 0.65,
          ease: 'power2.inOut',
          onUpdate: () => {
            apply(proxy.pct);
            gsap.set(handle, { left: `${proxy.pct}%` });
          },
        })
        .to(proxy, {
          pct: 18,
          duration: 0.75,
          ease: 'power2.inOut',
          onUpdate: () => {
            apply(proxy.pct);
            gsap.set(handle, { left: `${proxy.pct}%` });
          },
        })
        .to(proxy, {
          pct: 50,
          duration: 0.55,
          ease: 'power3.out',
          onUpdate: () => {
            apply(proxy.pct);
            gsap.set(handle, { left: `${proxy.pct}%` });
          },
        });
    },
  },
];
