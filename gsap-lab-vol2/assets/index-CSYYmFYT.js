import{D as y,g as i,O as k,C as R,I as ie,E as ne,P as re,a as se,S as ce}from"./gsap-BHl5p0OU.js";(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))o(n);new MutationObserver(n=>{for(const s of n)if(s.type==="childList")for(const r of s.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&o(r)}).observe(document,{childList:!0,subtree:!0});function a(n){const s={};return n.integrity&&(s.integrity=n.integrity),n.referrerPolicy&&(s.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?s.credentials="include":n.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function o(n){if(n.ep)return;n.ep=!0;const s=a(n);fetch(n.href,s)}})();const L=[{id:"blueprint-grid",label:"Blueprint",fullName:"Blueprint Grid",desc:"Równa siatka inżynieryjna 3 kolumn."},{id:"feature-hero",label:"Feature",fullName:"Feature Hero",desc:"Pierwszy efekt wyróżniony na całą szerokość."},{id:"deck-rows",label:"Deck",fullName:"Wide Lab Deck",desc:"Poziome wiersze z kodem obok sceny."},{id:"micro-atlas",label:"Atlas",fullName:"Micro Atlas",desc:"Gęsty przegląd kompaktowych kafelków."},{id:"lab-workbench",label:"Workbench",fullName:"Lab Workbench",desc:"Lista po lewej i przypięty warsztat po prawej."},{id:"conveyor-strip",label:"Conveyor",fullName:"Conveyor Strip",desc:"Przewijany poziomy pas ze snapowaniem."},{id:"checker-editorial",label:"Checker",fullName:"Checker Editorial",desc:"Naprzemienny układ magazynu 2-kolumnowego."},{id:"waterfall-cols",label:"Waterfall",fullName:"Waterfall Masonry",desc:"Dynamiczny układ kaskadowy o różnej wysokości."}],M=[{id:"graphite-cyan",label:"Graphite",fullName:"Graphite Cyan",swatch:"#00e5ff",bg:"#090d12"},{id:"ivory-vermilion",label:"Ivory",fullName:"Ivory Vermilion",swatch:"#e13d1c",bg:"#f8f5ef"},{id:"midnight-gold",label:"Gold",fullName:"Midnight Gold",swatch:"#f5c451",bg:"#0a0e1a"},{id:"mint-blueprint",label:"Mint",fullName:"Mint Blueprint",swatch:"#047857",bg:"#edf7f3"},{id:"slate-coral",label:"Coral",fullName:"Slate Coral",swatch:"#ff6b6b",bg:"#101620"},{id:"tokyo-neon",label:"Tokyo",fullName:"Tokyo Neon",swatch:"#f43f8e",bg:"#0c0814"},{id:"sand-espresso",label:"Sand",fullName:"Sand Espresso",swatch:"#9a3412",bg:"#f4efe6"},{id:"carbon-lime",label:"Carbon",fullName:"Carbon Lime",swatch:"#a3e635",bg:"#0a0c0a"}],Z=[{id:"all",label:"Wszystkie"},{id:"draggable",label:"Draggable & Snap"},{id:"inertia",label:"Inertia & Throw"},{id:"observer",label:"Observer & Gestures"},{id:"physics2d",label:"Physics2D"},{id:"physicsprops",label:"PhysicsProps"},{id:"eases",label:"CustomEase & EasePack"},{id:"scrollto",label:"ScrollTo & Nav"},{id:"transitions",label:"Loaders & Transitions"}],C=Object.fromEntries(Z.map(e=>[e.id,e.label])),le=[{id:"drag-free-bounds",title:"Bounded Free Drag",category:"draggable",plugin:"Draggable",difficulty:"Łatwy",duration:"Interactive",tags:["draggable","bounds","edge"],description:"Swobodne przeciąganie elementu z ograniczeniem do kontenera (bounds) i miękkim odbiciem od krawędzi.",code:`Draggable.create(puck, {
  type: 'x,y',
  bounds: arena,
  edgeResistance: 0.72,
  cursor: 'grab'
});`,renderStage(e){e.innerHTML=`<div class="v2-arena">
        <span class="v2-arena-hint">przeciągnij kostkę lub Play</span>
        <div class="v2-puck">DRAG</div>
      </div>`},play(e){const t=e.querySelector(".v2-arena"),a=e.querySelector(".v2-puck");return y.create(a,{type:"x,y",bounds:t,edgeResistance:.72,cursor:"grab"}),i.timeline().to(a,{x:64,y:-28,duration:.45,ease:"power2.out"}).to(a,{x:-58,y:24,duration:.55,ease:"power2.inOut"}).to(a,{x:0,y:0,duration:.65,ease:"elastic.out(1, 0.55)"})}},{id:"drag-rotary-knob",title:"Rotary Gain Knob",category:"draggable",plugin:"Draggable",difficulty:"Średni",duration:"Interactive",tags:["rotation","dial","audio"],description:"Obrotowe pokrętło audio typu rotation z żywym odczytem kąta i poziomu wzmocnienia w procentach.",code:`Draggable.create(knob, {
  type: 'rotation',
  bounds: { minRotation: -135, maxRotation: 135 },
  onDrag() {
    readout.textContent = Math.round((this.rotation + 135) / 2.7) + '%';
  }
});`,renderStage(e){e.innerHTML=`<div class="v2-knob-wrap">
        <div class="v2-knob"><i class="v2-knob-tick"></i></div>
        <div class="v2-knob-readout"><strong>50%</strong><small>GAIN</small></div>
      </div>`},play(e){const t=e.querySelector(".v2-knob"),a=e.querySelector(".v2-knob-readout strong"),o=n=>{a.textContent=`${Math.max(0,Math.min(100,Math.round((n+135)/2.7)))}%`};return y.create(t,{type:"rotation",bounds:{minRotation:-135,maxRotation:135},onDrag(){o(this.rotation)}}),i.timeline().fromTo(t,{rotation:-120},{rotation:95,duration:1,ease:"power2.inOut",onUpdate:()=>o(Number(i.getProperty(t,"rotation"))||0)}).to(t,{rotation:0,duration:.7,ease:"back.out(1.6)",onUpdate:()=>o(Number(i.getProperty(t,"rotation"))||0)})}},{id:"drag-grid-snap",title:"Magnetic Grid Snap",category:"draggable",plugin:"Draggable",difficulty:"Średni",duration:"Interactive",tags:["snap","grid","matrix"],description:"Przeciągany moduł, który podczas puszczenia precyzyjnie przyciąga się do węzłów siatki 44×44 px.",code:`Draggable.create(tile, {
  type: 'x,y',
  bounds: board,
  liveSnap: {
    x: (v) => Math.round(v / 44) * 44,
    y: (v) => Math.round(v / 44) * 44
  }
});`,renderStage(e){e.innerHTML=`<div class="v2-snap-board">
        <div class="v2-snap-tile">SNAP</div>
      </div>`},play(e){const t=e.querySelector(".v2-snap-board"),a=e.querySelector(".v2-snap-tile");return y.create(a,{type:"x,y",bounds:t,liveSnap:{x:o=>Math.round(o/44)*44,y:o=>Math.round(o/44)*44}}),i.timeline().to(a,{x:44,y:0,duration:.28,ease:"power3.out"}).to(a,{x:44,y:-44,duration:.28,ease:"power3.out"}).to(a,{x:-44,y:-44,duration:.34,ease:"power3.out"}).to(a,{x:0,y:0,duration:.36,ease:"back.out(2)"})}},{id:"drag-hit-dropzone",title:"Hit-Test Drop Zone",category:"draggable",plugin:"Draggable",difficulty:"Średni",duration:"Interactive",tags:["hitTest","dropzone","dnd"],description:"Przeciągany token wykrywający kolizję przez Draggable.hitTest() i aktywujący strefę zrzutu.",code:`Draggable.create(token, {
  type: 'x,y',
  onDrag() {
    zone.classList.toggle('is-hot', this.hitTest(zone, '45%'));
  },
  onDragEnd() {
    if (this.hitTest(zone, '45%')) gsap.to(zone, { scale: 1.08, yoyo: true, repeat: 1 });
  }
});`,renderStage(e){e.innerHTML=`<div class="v2-drop-wrap">
        <div class="v2-token">KEY</div>
        <div class="v2-dropzone">DROP</div>
      </div>`},play(e){const t=e.querySelector(".v2-token"),a=e.querySelector(".v2-dropzone");return y.create(t,{type:"x,y",bounds:e,onDrag(){a.classList.toggle("is-hot",this.hitTest(a,"35%"))},onDragEnd(){this.hitTest(a,"35%")&&i.to(a,{scale:1.1,duration:.16,yoyo:!0,repeat:1})}}),i.timeline().to(t,{x:108,duration:.65,ease:"power2.inOut",onStart:()=>a.classList.remove("is-hot")}).add(()=>a.classList.add("is-hot")).to(a,{scale:1.12,duration:.18,yoyo:!0,repeat:1}).to(t,{x:0,duration:.65,ease:"back.out(1.4)",delay:.25}).add(()=>a.classList.remove("is-hot"))}},{id:"drag-card-swipe",title:"Horizontal Card Swipe",category:"draggable",plugin:"Draggable",difficulty:"Łatwy",duration:"Interactive",tags:["swipe","x-axis","tilt"],description:"Przeciąganie karty po osi X z dynamicznym przechyłem kątowym (rotation) zależnym od wychylenia.",code:`Draggable.create(card, {
  type: 'x',
  bounds: { minX: -95, maxX: 95 },
  onDrag() {
    gsap.set(card, { rotation: this.x * 0.16 });
  },
  onDragEnd() {
    gsap.to(card, { x: 0, rotation: 0, ease: 'elastic.out(1, 0.5)' });
  }
});`,renderStage(e){e.innerHTML=`<div class="v2-swipe-stage">
        <span class="v2-swipe-bg is-l">✕</span>
        <span class="v2-swipe-bg is-r">✓</span>
        <div class="v2-swipe-card"><small>SWIPE</small><strong>Card 01</strong></div>
      </div>`},play(e){const t=e.querySelector(".v2-swipe-card");return y.create(t,{type:"x",bounds:{minX:-95,maxX:95},onDrag(){i.set(t,{rotation:this.x*.16})},onDragEnd(){i.to(t,{x:0,rotation:0,duration:.7,ease:"elastic.out(1, 0.5)"})}}),i.timeline().to(t,{x:76,rotation:12,duration:.45,ease:"power2.out"}).to(t,{x:-72,rotation:-11,duration:.55,ease:"power2.inOut"}).to(t,{x:0,rotation:0,duration:.7,ease:"elastic.out(1, 0.5)"})}},{id:"drag-resize-handle",title:"Draggable Split Divider",category:"draggable",plugin:"Draggable",difficulty:"Średni",duration:"Interactive",tags:["split","compare","slider"],description:"Przeciągany separator porównawczy (Before / After) płynnie sterujący szerokością maski clip-path.",code:`Draggable.create(handle, {
  type: 'x',
  bounds: frame,
  onDrag() {
    const pct = ((this.x - this.minX) / (this.maxX - this.minX)) * 100;
    gsap.set(topLayer, { clipPath: \`inset(0 \${100 - pct}% 0 0)\` });
  }
});`,renderStage(e){e.innerHTML=`<div class="v2-split-compare">
        <div class="v2-sc-base">AFTER · COLOR</div>
        <div class="v2-sc-top">BEFORE · WIRE</div>
        <div class="v2-sc-handle"><span>↔</span></div>
      </div>`},play(e){const t=e.querySelector(".v2-split-compare"),a=e.querySelector(".v2-sc-top"),o=e.querySelector(".v2-sc-handle"),n=r=>{i.set(a,{clipPath:`inset(0 ${100-r}% 0 0)`})};y.create(o,{type:"x",bounds:t,onDrag(){const r=Math.max(1,this.maxX-this.minX);n((this.x-this.minX)/r*100)}});const s={pct:50};return i.timeline().to(s,{pct:82,duration:.65,ease:"power2.inOut",onUpdate:()=>{n(s.pct),i.set(o,{left:`${s.pct}%`})}}).to(s,{pct:18,duration:.75,ease:"power2.inOut",onUpdate:()=>{n(s.pct),i.set(o,{left:`${s.pct}%`})}}).to(s,{pct:50,duration:.55,ease:"power3.out",onUpdate:()=>{n(s.pct),i.set(o,{left:`${s.pct}%`})}})}}],de=[{id:"inertia-throw-puck",title:"Inertia Puck Throw",category:"inertia",plugin:"InertiaPlugin",difficulty:"Średni",duration:"Interactive",tags:["inertia","throw","momentum"],description:"Rzut krążkiem z użyciem Draggable + InertiaPlugin — ruch płynnie wyhamowuje zgodnie z pędem nadanym myszką.",code:`Draggable.create(puck, {
  type: 'x,y',
  bounds: rink,
  inertia: true,
  edgeResistance: 0.85,
  throwResistance: 1800
});`,renderStage(e){e.innerHTML=`<div class="v2-rink">
        <div class="v2-hockey-puck">THROW</div>
      </div>`},play(e){const t=e.querySelector(".v2-rink"),a=e.querySelector(".v2-hockey-puck");return y.create(a,{type:"x,y",bounds:t,inertia:!0,edgeResistance:.85,throwResistance:1800}),i.fromTo(a,{x:-78,y:18},{inertia:{x:{velocity:380,min:-84,max:84},y:{velocity:-190,min:-44,max:44}},duration:1.5})}},{id:"inertia-carousel-flick",title:"Momentum Card Flick",category:"inertia",plugin:"InertiaPlugin",difficulty:"Średni",duration:"Interactive",tags:["flick","snap","carousel"],description:"Krótka taśma kart, którą można energicznie przerzucić z zatrzymaniem dokładnie na najbliższej karcie (snap).",code:`Draggable.create(strip, {
  type: 'x',
  bounds: { minX: -240, maxX: 0 },
  inertia: true,
  snap: (end) => Math.round(end / 80) * 80
});`,renderStage(e){e.innerHTML=`<div class="v2-flick-view">
        <div class="v2-flick-strip">
          <span>01</span><span>02</span><span>03</span><span>04</span><span>05</span>
        </div>
      </div>`},play(e){const t=e.querySelector(".v2-flick-strip");return y.create(t,{type:"x",bounds:{minX:-240,maxX:0},inertia:!0,snap:a=>Math.round(a/80)*80}),i.timeline().to(t,{x:-160,duration:.9,ease:"power4.out"}).to(t,{x:-80,duration:.65,ease:"back.out(1.2)"}).to(t,{x:0,duration:.7,ease:"power3.out"})}},{id:"inertia-flywheel-spin",title:"Rotary Inertia Flywheel",category:"inertia",plugin:"InertiaPlugin",difficulty:"Średni",duration:"Interactive",tags:["spin","flywheel","momentum"],description:"Koło zamachowe, które rozpędza się ruchem obrotowym i swobodnie wyhamowuje dzięki fizyce InertiaPlugin.",code:`gsap.to(wheel, {
  inertia: {
    rotation: { velocity: 720, resistance: 120 }
  }
});`,renderStage(e){e.innerHTML=`<div class="v2-flywheel">
        <div class="v2-fw-spoke"></div>
        <div class="v2-fw-spoke is-2"></div>
        <div class="v2-fw-spoke is-3"></div>
        <span class="v2-fw-hub">SPIN</span>
      </div>`},play(e){const t=e.querySelector(".v2-flywheel");return y.create(t,{type:"rotation",inertia:!0}),i.to(t,{inertia:{rotation:640},duration:1.9})}},{id:"inertia-wall-ricochet",title:"Boundary Bounce Puck",category:"inertia",plugin:"InertiaPlugin",difficulty:"Zaawansowany",duration:"1.8s",tags:["velocity","bounds","bounce"],description:"Prędkość początkowa (x/y velocity) i kontrolowane odbicie między bandami bez użycia requestAnimationFrame.",code:`gsap.timeline()
  .to(ball, { x: 76, y: -36, duration: 0.4, ease: 'none' })
  .to(ball, { x: -72, y: 34, duration: 0.55, ease: 'none' })
  .to(ball, { inertia: { x: { velocity: 220, max: 74 }, y: { velocity: -110, min: -36 } } });`,renderStage(e){e.innerHTML=`<div class="v2-rink is-grid">
        <div class="v2-ricochet-ball"></div>
      </div>`},play(e){const t=e.querySelector(".v2-ricochet-ball");return i.timeline().fromTo(t,{x:-70,y:12},{x:74,y:-34,duration:.36,ease:"none"}).to(t,{x:-68,y:30,duration:.48,ease:"none"}).to(t,{inertia:{x:{velocity:240,min:-74,max:74},y:{velocity:-120,min:-36,max:36}},duration:1.1})}},{id:"inertia-snap-detent",title:"Detent Gear Selector",category:"inertia",plugin:"InertiaPlugin",difficulty:"Średni",duration:"Interactive",tags:["detent","steps","gear"],description:"Przełącznik 4 pozycji (P / R / N / D), który zawsze precyzyjnie wskakuje w zapadkę co 48 px.",code:`Draggable.create(knob, {
  type: 'x',
  bounds: { minX: 0, maxX: 144 },
  inertia: true,
  snap: [0, 48, 96, 144]
});`,renderStage(e){e.innerHTML=`<div class="v2-detent">
        <div class="v2-detent-marks"><span>P</span><span>R</span><span>N</span><span>D</span></div>
        <div class="v2-detent-rail"><div class="v2-detent-knob"></div></div>
      </div>`},play(e){const t=e.querySelector(".v2-detent-knob");return y.create(t,{type:"x",bounds:{minX:0,maxX:144},inertia:!0,snap:[0,48,96,144]}),i.timeline().fromTo(t,{x:0},{x:144,duration:.55,ease:"back.out(1.4)"}).to(t,{x:96,duration:.4,ease:"back.out(1.6)",delay:.12}).to(t,{x:48,duration:.4,ease:"back.out(1.6)",delay:.1})}},{id:"inertia-elastic-tether",title:"Elastic Tether Return",category:"inertia",plugin:"InertiaPlugin",difficulty:"Łatwy",duration:"Interactive",tags:["tether","spring","rubber"],description:"Uchwyt na niewidzialnej gumie — wyciągnij go w dowolnym kierunku i puść, aby sprężyście wrócił do środka.",code:`Draggable.create(node, {
  type: 'x,y',
  onDragEnd() {
    gsap.to(node, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1.1, 0.35)' });
  }
});`,renderStage(e){e.innerHTML=`<div class="v2-tether-wrap">
        <div class="v2-tether-ring"></div>
        <div class="v2-tether-node">PULL</div>
      </div>`},play(e){const t=e.querySelector(".v2-tether-node");return y.create(t,{type:"x,y",bounds:e,onDragEnd(){i.to(t,{x:0,y:0,duration:.95,ease:"elastic.out(1.15, 0.35)"})}}),i.timeline().to(t,{x:64,y:-32,duration:.4,ease:"power2.out"}).to(t,{x:0,y:0,duration:1,ease:"elastic.out(1.15, 0.35)"})}}],ue=[{id:"observer-vertical-deck",title:"Observer Vertical Deck",category:"observer",plugin:"Observer",difficulty:"Średni",duration:"Interactive",tags:["observer","wheel","slides"],description:"Przełącznik slajdów reagujący na gesty kółka myszy i dotyku (Observer.create) z ochroną przed wielokrotnym wyzwoleniem.",code:`Observer.create({
  target: deck,
  type: 'wheel,touch',
  preventDefault: true,
  onDown: () => goTo(idx + 1),
  onUp: () => goTo(idx - 1)
});`,renderStage(e){e.innerHTML=`<div class="v2-odeck">
        <div class="v2-oslide is-1">01 · GESTURE</div>
        <div class="v2-oslide is-2">02 · MOMENTUM</div>
        <div class="v2-oslide is-3">03 · SNAP</div>
        <span class="v2-arena-hint">wheel / Play</span>
      </div>`},play(e){const t=e.querySelector(".v2-odeck"),a=[...e.querySelectorAll(".v2-oslide")];let o=0,n=!1;const s=r=>{if(n)return;const c=(r+a.length)%a.length;n=!0,i.to(a[o],{yPercent:-100,opacity:0,duration:.4,ease:"power3.in"}),i.fromTo(a[c],{yPercent:100,opacity:0},{yPercent:0,opacity:1,duration:.5,ease:"power3.out",onComplete:()=>{o=c,n=!1}})};return i.set(a,{yPercent:100,opacity:0}),i.set(a[0],{yPercent:0,opacity:1}),k.create({target:t,type:"wheel,touch",preventDefault:!0,tolerance:12,onDown:()=>s(o+1),onUp:()=>s(o-1)}),i.timeline().add(()=>s(1),.35).add(()=>s(2),1.1).add(()=>s(0),1.85)}},{id:"observer-wheel-zoom",title:"Observer Lens Zoom",category:"observer",plugin:"Observer",difficulty:"Łatwy",duration:"Interactive",tags:["zoom","wheel","lens"],description:"Optyczny zoom sterowany Observerem — scrolluj nad sceną lub użyj Play, aby płynnie skalować kadr.",code:`Observer.create({
  target: lens,
  type: 'wheel',
  preventDefault: true,
  onChangeY: (self) => {
    scale = gsap.utils.clamp(0.7, 2.1, scale - self.deltaY * 0.004);
    gsap.to(target, { scale, duration: 0.25 });
  }
});`,renderStage(e){e.innerHTML=`<div class="v2-lens">
        <div class="v2-lens-core"><span>OPTIC</span><strong>1.00×</strong></div>
        <span class="v2-arena-hint">scroll zoom / Play</span>
      </div>`},play(e){const t=e.querySelector(".v2-lens"),a=e.querySelector(".v2-lens-core"),o=a.querySelector("strong");let n=1;const s=r=>{n=i.utils.clamp(.7,1.9,r),o.textContent=`${n.toFixed(2)}×`};return k.create({target:t,type:"wheel",preventDefault:!0,onChangeY(r){s(n-r.deltaY*.003),i.to(a,{scale:n,duration:.22,ease:"power2.out"})}}),i.timeline().to(a,{scale:1.55,duration:.65,ease:"power2.out",onUpdate:()=>s(Number(i.getProperty(a,"scale"))||1)}).to(a,{scale:.78,duration:.65,ease:"power2.inOut",onUpdate:()=>s(Number(i.getProperty(a,"scale"))||1)}).to(a,{scale:1,duration:.55,ease:"back.out(1.6)",onUpdate:()=>s(Number(i.getProperty(a,"scale"))||1)})}},{id:"observer-swipe-cards",title:"Pointer Velocity Swipe",category:"observer",plugin:"Observer",difficulty:"Średni",duration:"Interactive",tags:["pointer","swipe","stack"],description:"Przesunięcie wskaźnika w lewo lub prawo odrzuca wierzchnią kartę stosu z prędkością gestu Observera.",code:`Observer.create({
  target: wrap,
  type: 'pointer,touch',
  onLeft: () => cycle(-1),
  onRight: () => cycle(1)
});`,renderStage(e){e.innerHTML=`<div class="v2-oswipe-wrap">
        <div class="v2-oswipe-card is-a">ALPHA</div>
        <div class="v2-oswipe-card is-b">BETA</div>
        <div class="v2-oswipe-card is-c">GAMMA</div>
      </div>`},play(e){const t=e.querySelector(".v2-oswipe-wrap"),a=[...e.querySelectorAll(".v2-oswipe-card")];let o=a.length-1;const n=s=>{const r=a[o];i.to(r,{x:s*130,rotation:s*18,opacity:0,duration:.38,ease:"power2.in",onComplete:()=>{t.prepend(r),i.set(r,{x:0,rotation:0,opacity:1})}}),o=(o-1+a.length)%a.length};return k.create({target:t,type:"pointer,touch",dragMinimum:14,onLeft:()=>n(-1),onRight:()=>n(1)}),i.timeline().add(()=>n(1),.35).add(()=>n(-1),1.05)}},{id:"observer-parallax-pan",title:"Pointer Parallax Plane",category:"observer",plugin:"Observer",difficulty:"Łatwy",duration:"Interactive",tags:["pointer","parallax","depth"],description:"Płaszczyzna 3-warstwowa reagująca na ruch myszy/palca przez Observer onMove z płynnym quickTo().",code:`const xTo = gsap.quickTo(fg, 'x', { duration: 0.35 });
Observer.create({
  target: plane,
  type: 'pointer',
  onMove: (self) => {
    const dx = (self.x - rect.left) / rect.width - 0.5;
    xTo(dx * 36);
  }
});`,renderStage(e){e.innerHTML=`<div class="v2-plane">
        <div class="v2-pl-bg"></div>
        <div class="v2-pl-mid">DEPTH</div>
        <div class="v2-pl-fg"></div>
      </div>`},play(e){const t=e.querySelector(".v2-plane"),a=e.querySelector(".v2-pl-mid"),o=e.querySelector(".v2-pl-fg"),n=i.quickTo(a,"x",{duration:.4}),s=i.quickTo(o,"x",{duration:.25});return k.create({target:t,type:"pointer",onMove(r){const c=t.getBoundingClientRect();if(!c.width)return;const p=(r.x-c.left)/c.width-.5;n(p*24),s(p*-38)}}),i.timeline().to(a,{x:22,duration:.55,ease:"sine.inOut"},0).to(o,{x:-34,duration:.55,ease:"sine.inOut"},0).to(a,{x:-22,duration:.65,ease:"sine.inOut"},.55).to(o,{x:34,duration:.65,ease:"sine.inOut"},.55).to([a,o],{x:0,duration:.5,ease:"power3.out"},1.2)}},{id:"observer-pull-refresh",title:"Pull-to-Refresh Gesture",category:"observer",plugin:"Observer",difficulty:"Średni",duration:"1.6s",tags:["pull","refresh","mobile"],description:"Klasyczny mobilny gest pociągnięcia w dół z obrotem wskaźnika odświeżania i sprężystym powrotem.",code:`gsap.timeline()
  .to(drawer, { y: 46, duration: 0.55, ease: 'power2.out' })
  .to(spinner, { rotation: 360, duration: 0.6, ease: 'power1.inOut' }, '<0.1')
  .to(drawer, { y: 0, duration: 0.65, ease: 'elastic.out(1, 0.5)' });`,renderStage(e){e.innerHTML=`<div class="v2-pull-box">
        <div class="v2-pull-icon">↻</div>
        <div class="v2-pull-card"><span>FEED LIVE</span><small>Pull down or Play</small></div>
      </div>`},play(e){const t=e.querySelector(".v2-pull-box"),a=e.querySelector(".v2-pull-card"),o=e.querySelector(".v2-pull-icon");return k.create({target:t,type:"touch,pointer",onDown:()=>{i.timeline().to(a,{y:44,duration:.35}).to(o,{rotation:"+=360",duration:.5}).to(a,{y:0,ease:"elastic.out(1, 0.5)"})}}),i.timeline().to(a,{y:48,duration:.5,ease:"power2.out"}).to(o,{opacity:1,scale:1.05,rotation:360,duration:.65,ease:"power1.inOut"},.15).to(a,{y:0,duration:.7,ease:"elastic.out(1, 0.45)"}).to(o,{opacity:.35,duration:.3},"<")}},{id:"observer-velocity-ticker",title:"Velocity-Reactive Marquee",category:"observer",plugin:"Observer",difficulty:"Średni",duration:"Interactive",tags:["marquee","velocity","ticker"],description:"Nieskończony pasek typograficzny przyspieszający i zmieniający kierunek na podstawie gestu wheel/pointer.",code:`const loop = gsap.to(track, { xPercent: -50, duration: 8, repeat: -1, ease: 'none' });
Observer.create({
  target: wrap,
  type: 'wheel',
  onChangeY: (self) => {
    gsap.to(loop, { timeScale: self.deltaY > 0 ? 3 : -3, duration: 0.3 });
  }
});`,renderStage(e){e.innerHTML=`<div class="v2-marquee">
        <div class="v2-mq-track">
          <span>GSAP OBSERVER • </span><span>VELOCITY LOOP • </span><span>GSAP OBSERVER • </span><span>VELOCITY LOOP • </span>
        </div>
      </div>`},play(e){const t=e.querySelector(".v2-marquee"),a=e.querySelector(".v2-mq-track"),o=i.to(a,{xPercent:-50,duration:6.5,repeat:-1,ease:"none"});return k.create({target:t,type:"wheel",preventDefault:!0,onChangeY(n){i.to(o,{timeScale:n.deltaY>0?3.5:-3.5,duration:.25,overwrite:!0}),i.to(o,{timeScale:1,duration:.9,delay:.25})}}),i.timeline().to(o,{timeScale:3.6,duration:.45,ease:"power2.out"}).to(o,{timeScale:-2.2,duration:.55,ease:"power2.inOut",delay:.2}).to(o,{timeScale:1,duration:.6,ease:"power2.out"})}}],pe=[{id:"phys2d-gravity-fountain",title:"Gravity Fountain Cannon",category:"physics2d",plugin:"Physics2DPlugin",difficulty:"Średni",duration:"1.8s",tags:["physics2d","gravity","fountain"],description:"Fontanna 20 cząsteczek wystrzelonych w górę z losowym kątem i grawitacją obliczaną przez Physics2DPlugin.",code:`gsap.to(dots, {
  duration: 1.8,
  physics2D: {
    velocity: 'random(180, 310)',
    angle: 'random(-112, -68)',
    gravity: 440
  },
  opacity: 0,
  stagger: 0.025
});`,renderStage(e){const t=Array.from({length:20},(a,o)=>`<i class="v2-pdot ${o%2?"is-alt":""}"></i>`).join("");e.innerHTML=`<div class="v2-p2d-stage is-bottom">${t}<span class="v2-emitter"></span></div>`},play(e){const t=e.querySelectorAll(".v2-pdot");return i.set(t,{x:0,y:0,opacity:1,scale:1}),i.to(t,{duration:1.65,physics2D:{velocity:"random(150, 260)",angle:"random(-116, -64)",gravity:420},opacity:0,scale:.35,stagger:.02})}},{id:"phys2d-firework-bloom",title:"Radial Firework Bloom",category:"physics2d",plugin:"Physics2DPlugin",difficulty:"Średni",duration:"1.5s",tags:["firework","friction","radial"],description:"Eksplozja 24 iskier na 360° z tarciem powietrza (friction: 0.05) i lekkim opadaniem grawitacyjnym.",code:`gsap.to(sparks, {
  duration: 1.5,
  physics2D: {
    velocity: 'random(80, 210)',
    angle: (i) => i * 15,
    gravity: 130,
    friction: 0.05
  },
  opacity: 0
});`,renderStage(e){const t=Array.from({length:24},(a,o)=>`<i class="v2-spark ${o%3===0?"is-gold":""}"></i>`).join("");e.innerHTML=`<div class="v2-p2d-stage">${t}</div>`},play(e){const t=e.querySelectorAll(".v2-spark");return i.set(t,{x:0,y:-12,opacity:1,scale:1.1}),i.to(t,{duration:1.45,physics2D:{velocity:"random(75, 195)",angle:a=>a*15,gravity:140,friction:.05},opacity:0,scale:.2})}},{id:"phys2d-meteor-streak",title:"Diagonal Meteor Shower",category:"physics2d",plugin:"Physics2DPlugin",difficulty:"Łatwy",duration:"1.7s",tags:["meteor","diagonal","shower"],description:"Deszcz 10 ukośnych meteorów przyspieszających z użyciem Physics2DPlugin (acceleration: 260).",code:`gsap.to(meteors, {
  duration: 1.1,
  physics2D: {
    velocity: 140,
    angle: 28,
    acceleration: 280,
    accelerationAngle: 28
  },
  stagger: 0.08
});`,renderStage(e){const t=Array.from({length:8},()=>'<i class="v2-meteor"></i>').join("");e.innerHTML=`<div class="v2-p2d-stage is-space">${t}</div>`},play(e){const t=e.querySelectorAll(".v2-meteor");return i.set(t,{x:-140,y:a=>-65+a*16,opacity:1,rotation:26}),i.to(t,{duration:1.05,physics2D:{velocity:160,angle:26,acceleration:300,accelerationAngle:26},opacity:0,stagger:.09})}},{id:"phys2d-bouncing-spheres",title:"Multi-Mass Drop Spheres",category:"physics2d",plugin:"Physics2DPlugin",difficulty:"Łatwy",duration:"1.7s",tags:["bounce","gravity","spheres"],description:"Zestaw 5 kul spadających pod różną grawitacją i odbijających się elastycznie od dolnej belki.",code:`gsap.fromTo(balls,
  { y: -62 },
  { y: 36, duration: 0.9, stagger: 0.1, ease: 'bounce.out' }
);`,renderStage(e){e.innerHTML=`<div class="v2-drop-floor">
        <span class="v2-sphere s1"></span><span class="v2-sphere s2"></span><span class="v2-sphere s3"></span><span class="v2-sphere s4"></span><span class="v2-sphere s5"></span>
        <div class="v2-floor-line"></div>
      </div>`},play(e){const t=e.querySelectorAll(".v2-sphere");return i.timeline().fromTo(t,{y:-58,scaleY:1,scaleX:1},{y:34,duration:.95,stagger:{each:.09,from:"center"},ease:"bounce.out"}).to(t,{x:"random(-18, 18)",duration:.45,ease:"power2.out"},.4)}},{id:"phys2d-confetti-wind",title:"Crosswind Confetti Drift",category:"physics2d",plugin:"Physics2DPlugin",difficulty:"Średni",duration:"2.0s",tags:["wind","confetti","acceleration"],description:"Konfetti unoszone bocznym wiatrem — Physics2DPlugin łączy grawitację z poziomym przyspieszeniem accelerationAngle.",code:`gsap.to(strips, {
  duration: 1.9,
  physics2D: {
    velocity: 'random(70, 140)',
    angle: 'random(-135, -45)',
    gravity: 210,
    acceleration: 140,
    accelerationAngle: 0
  },
  rotation: 'random(-360, 360)'
});`,renderStage(e){const t=Array.from({length:18},(a,o)=>`<i class="v2-ribbon c${o%4}"></i>`).join("");e.innerHTML=`<div class="v2-p2d-stage">${t}</div>`},play(e){const t=e.querySelectorAll(".v2-ribbon");return i.set(t,{x:-45,y:20,opacity:1,rotation:0}),i.to(t,{duration:1.9,physics2D:{velocity:"random(80, 160)",angle:"random(-120, -50)",gravity:220,acceleration:150,accelerationAngle:0},rotation:"random(-320, 320)",opacity:0,stagger:.025})}},{id:"phys2d-ember-rise",title:"Buoyant Ember Rise",category:"physics2d",plugin:"Physics2DPlugin",difficulty:"Łatwy",duration:"2.0s",tags:["embers","buoyancy","particles"],description:"Ujemna grawitacja (gravity: -160) unosi żarzące się iskry w górę z subtelnym rozproszeniem.",code:`gsap.to(embers, {
  duration: 1.8,
  physics2D: {
    velocity: 'random(40, 100)',
    angle: 'random(-110, -70)',
    gravity: -160,
    friction: 0.02
  },
  opacity: 0
});`,renderStage(e){const t=Array.from({length:20},()=>'<i class="v2-ember"></i>').join("");e.innerHTML=`<div class="v2-p2d-stage is-bottom is-ember">${t}</div>`},play(e){const t=e.querySelectorAll(".v2-ember");return i.set(t,{x:()=>i.utils.random(-70,70),y:8,opacity:.95,scale:"random(0.6, 1.3)"}),i.to(t,{duration:1.75,physics2D:{velocity:"random(30, 85)",angle:"random(-112, -68)",gravity:-155,friction:.02},opacity:0,scale:.2,stagger:.04})}}],ye=[{id:"pprops-gyro-ring",title:"Gyroscope Torque Spin",category:"physicsprops",plugin:"PhysicsPropsPlugin",difficulty:"Średni",duration:"2.0s",tags:["gyro","torque","rotation"],description:"Trzy współśrodkowe pierścienie żyroskopu napędzane fizyczną prędkością kątową i tarciem w PhysicsPropsPlugin.",code:`gsap.to(outer, {
  duration: 2.0,
  physicsProps: { rotation: { velocity: 420, friction: 0.03 } }
});
gsap.to(inner, {
  duration: 2.0,
  physicsProps: { rotation: { velocity: -540, friction: 0.025 } }
});`,renderStage(e){e.innerHTML=`<div class="v2-gyro">
        <span class="v2-gr is-1"></span>
        <span class="v2-gr is-2"></span>
        <span class="v2-gr is-3"></span>
        <em>GYRO</em>
      </div>`},play(e){const t=e.querySelectorAll(".v2-gr");return i.timeline().to(t[0],{duration:2,physicsProps:{rotation:{velocity:420,friction:.03}}},0).to(t[1],{duration:2,physicsProps:{rotation:{velocity:-540,friction:.025}}},0).to(t[2],{duration:2,physicsProps:{rotation:{velocity:680,friction:.04}}},0)}},{id:"pprops-friction-sled",title:"Dual Friction Race",category:"physicsprops",plugin:"PhysicsPropsPlugin",difficulty:"Łatwy",duration:"2.0s",tags:["friction","compare","velocity"],description:"Porównanie dwóch identycznych rzutów z różnym tarciem (0.015 vs 0.08) — natychmiast widać wpływ parametru friction.",code:`gsap.to(ice, {
  duration: 2.0,
  physicsProps: { x: { velocity: 220, friction: 0.015 } }
});
gsap.to(sand, {
  duration: 2.0,
  physicsProps: { x: { velocity: 220, friction: 0.08 } }
});`,renderStage(e){e.innerHTML=`<div class="v2-race">
        <div class="v2-lane"><small>ICE 0.015</small><i class="v2-sled is-ice"></i></div>
        <div class="v2-lane"><small>SAND 0.08</small><i class="v2-sled is-sand"></i></div>
      </div>`},play(e){const t=e.querySelector(".is-ice"),a=e.querySelector(".is-sand");return i.set([t,a],{x:0}),i.timeline().to(t,{duration:1.9,physicsProps:{x:{velocity:190,friction:.015}}},0).to(a,{duration:1.9,physicsProps:{x:{velocity:190,friction:.08}}},0)}},{id:"pprops-dial-spin",title:"Prize Wheel Coast",category:"physicsprops",plugin:"PhysicsPropsPlugin",difficulty:"Średni",duration:"2.2s",tags:["wheel","spin","coast"],description:"Tarcza sektorowa rozpędzona impulsem rotation velocity i płynnie wytracająca energię pod wpływem tarcia.",code:`gsap.to(wheel, {
  duration: 2.2,
  physicsProps: {
    rotation: { velocity: 820, friction: 0.025 }
  }
});`,renderStage(e){e.innerHTML=`<div class="v2-prize-wrap">
        <span class="v2-prize-ptr">▼</span>
        <div class="v2-prize-wheel"></div>
      </div>`},play(e){const t=e.querySelector(".v2-prize-wheel");return i.to(t,{duration:2.2,physicsProps:{rotation:{velocity:820,friction:.025}}})}},{id:"pprops-pendulum-kick",title:"Accelerated Launch Bar",category:"physicsprops",plugin:"PhysicsPropsPlugin",difficulty:"Średni",duration:"1.6s",tags:["acceleration","thrust","bar"],description:"Kapsuła z rosnącym przyspieszeniem (acceleration: 340) pokazująca różnicę między stałą prędkością a ciągiem.",code:`gsap.to(pod, {
  duration: 1.2,
  physicsProps: {
    x: { velocity: 15, acceleration: 260 }
  }
});`,renderStage(e){e.innerHTML=`<div class="v2-thrust-track">
        <div class="v2-pod">BOOST →</div>
        <span class="v2-thrust-glow"></span>
      </div>`},play(e){const t=e.querySelector(".v2-pod"),a=e.querySelector(".v2-thrust-glow");return i.set(t,{x:-95}),i.set(a,{scaleX:0,opacity:.4}),i.timeline().to(t,{duration:1.15,physicsProps:{x:{velocity:14,acceleration:270}}},0).to(a,{scaleX:1,opacity:1,duration:.85,ease:"power2.in"},0).to(a,{opacity:0,duration:.35},.9)}},{id:"pprops-speed-needle",title:"Analog Tachometer Surge",category:"physicsprops",plugin:"PhysicsPropsPlugin",difficulty:"Łatwy",duration:"1.8s",tags:["gauge","needle","rpm"],description:"Wskazówka obrotomierza z bezwładnością przyspieszająca ku czerwonej strefie i opadająca po odpuszczeniu gazu.",code:`gsap.timeline()
  .to(needle, { rotation: 112, duration: 0.7, ease: 'power3.in' })
  .to(needle, { rotation: 84, duration: 0.25, ease: 'rough' })
  .to(needle, { rotation: -108, duration: 0.9, ease: 'power2.out' });`,renderStage(e){e.innerHTML=`<div class="v2-tacho">
        <div class="v2-tacho-arc"></div>
        <div class="v2-tacho-needle"></div>
        <span class="v2-tacho-label">RPM</span>
      </div>`},play(e){const t=e.querySelector(".v2-tacho-needle");return i.timeline().fromTo(t,{rotation:-110},{rotation:110,duration:.65,ease:"power3.in"}).to(t,{rotation:96,duration:.14,yoyo:!0,repeat:3,ease:"sine.inOut"}).to(t,{rotation:-110,duration:.85,ease:"power2.out"})}},{id:"pprops-coin-tumble",title:"3D Coin Toss Tumble",category:"physicsprops",plugin:"PhysicsPropsPlugin",difficulty:"Średni",duration:"1.8s",tags:["coin","3d","rotationX"],description:"Podrzut monety łączący parabolę wysokości (y) z wirowaniem rotationX opartym o PhysicsPropsPlugin.",code:`gsap.timeline()
  .to(coin, { y: -62, duration: 0.45, ease: 'power2.out' })
  .to(coin, { y: 0, duration: 0.65, ease: 'bounce.out' })
  .to(coin, { duration: 1.4, physicsProps: { rotationX: { velocity: 1200, friction: 0.03 } } }, 0);`,renderStage(e){e.innerHTML=`<div class="v2-coin-stage">
        <div class="v2-coin-shadow"></div>
        <div class="v2-coin">V2</div>
      </div>`},play(e){const t=e.querySelector(".v2-coin"),a=e.querySelector(".v2-coin-shadow");return i.timeline().fromTo(t,{y:0,rotationX:0},{y:-60,duration:.45,ease:"power2.out"},0).to(t,{y:0,duration:.65,ease:"bounce.out"},.45).to(t,{duration:1.25,physicsProps:{rotationX:{velocity:1080,friction:.02}}},0).to(a,{scale:.45,opacity:.25,duration:.45,ease:"power2.out"},0).to(a,{scale:1,opacity:.7,duration:.65,ease:"bounce.out"},.45)}}];let D=!1;function ge(){if(!D)try{R.create("labHop","M0,0 C0.12,0 0.22,1.38 0.46,1.12 0.64,0.92 0.78,1.06 1,1"),R.create("labWhip","M0,0 C0.75,0 0.16,1 1,1"),D=!0}catch{}}const me=[{id:"ease-bezier-compare",title:"CustomEase Curve Race",category:"eases",plugin:"CustomEase",difficulty:"Średni",duration:"1.6s",tags:["customease","bezier","compare"],description:"Porównanie 3 krzywych czasowych startujących jednocześnie: linear, autorska krzywa labWhip oraz sprężysta labHop.",code:`CustomEase.create('labWhip', 'M0,0 C0.75,0 0.16,1 1,1');
CustomEase.create('labHop', 'M0,0 C0.12,0 0.22,1.38 0.46,1.12 1,1');
gsap.to(linearDot, { x: 185, duration: 1.4, ease: 'none' });
gsap.to(whipDot,   { x: 185, duration: 1.4, ease: 'labWhip' });
gsap.to(hopDot,    { x: 185, duration: 1.4, ease: 'labHop' });`,renderStage(e){e.innerHTML=`<div class="v2-ease-race">
        <div class="v2-erow"><small>none</small><span><i class="v2-edot e1"></i></span></div>
        <div class="v2-erow"><small>whip</small><span><i class="v2-edot e2"></i></span></div>
        <div class="v2-erow"><small>hop</small><span><i class="v2-edot e3"></i></span></div>
      </div>`},play(e){ge();const[t,a,o]=e.querySelectorAll(".v2-edot");return i.set([t,a,o],{x:0}),i.timeline().to(t,{x:158,duration:1.35,ease:"none"},0).to(a,{x:158,duration:1.35,ease:D?"labWhip":"expo.inOut"},0).to(o,{x:158,duration:1.35,ease:D?"labHop":"back.out(1.7)"},0)}},{id:"ease-rough-earthquake",title:"RoughEase Tremor Shake",category:"eases",plugin:"EasePack",difficulty:"Łatwy",duration:"1.1s",tags:["roughease","shake","error"],description:"Naturalne, nieregularne drżenie interfejsu z użyciem RoughEase — świetne do alertów, wstrząsów i glitchy.",code:`gsap.fromTo(card,
  { x: 0 },
  {
    x: 10,
    duration: 0.9,
    ease: 'rough({ template: none.out, strength: 2.2, points: 24, taper: out, randomize: true, clamp: false })'
  }
);`,renderStage(e){e.innerHTML=`<div class="v2-quake-card">
        <span class="v2-quake-dot">!</span>
        <div><strong>SEISMIC ALERT</strong><small>RoughEase · 24 pts</small></div>
      </div>`},play(e){const t=e.querySelector(".v2-quake-card");return i.timeline().fromTo(t,{x:0,rotation:0},{x:11,rotation:2.4,duration:.95,ease:"rough({ template: none.out, strength: 2.4, points: 24, taper: out, randomize: true, clamp: false })"}).to(t,{x:0,rotation:0,duration:.25})}},{id:"ease-slowmo-bullet",title:"SlowMo Bullet-Time Pass",category:"eases",plugin:"EasePack",difficulty:"Średni",duration:"1.8s",tags:["slowmo","cinematic","timing"],description:"Efekt kinowego spowolnienia w środku ruchu (SlowMo ease): szybki wlot, zawieszenie w kadrze i dynamiczny odjazd.",code:`gsap.fromTo(badge,
  { x: -130, opacity: 0 },
  { x: 130, opacity: 1, duration: 1.8, ease: 'slow(0.65, 0.85, false)' }
);`,renderStage(e){e.innerHTML=`<div class="v2-bullet-track">
        <div class="v2-bullet">BULLET TIME</div>
      </div>`},play(e){const t=e.querySelector(".v2-bullet");return i.fromTo(t,{x:-128,opacity:.2},{x:128,opacity:1,duration:1.85,ease:"slow(0.65, 0.85, false)"})}},{id:"ease-exposcale-zoom",title:"ExpoScale Optical Zoom",category:"eases",plugin:"EasePack",difficulty:"Średni",duration:"1.8s",tags:["exposcale","zoom","camera"],description:"Płynne skalowanie wykładnicze ExpoScaleEase eliminujące wrażenie zwalniającego zoomu kamery przy dużych skalach.",code:`gsap.fromTo(target,
  { scale: 0.32, opacity: 0.4 },
  { scale: 2.35, opacity: 1, duration: 1.6, ease: 'expoScale(0.32, 2.35, none)' }
);`,renderStage(e){e.innerHTML=`<div class="v2-optic-box">
        <div class="v2-optic-ring"><span>ZOOM</span></div>
      </div>`},play(e){const t=e.querySelector(".v2-optic-ring");return i.timeline().fromTo(t,{scale:.36,opacity:.35},{scale:2.1,opacity:1,duration:1.4,ease:"expoScale(0.36, 2.1, none)"}).to(t,{scale:1,duration:.45,ease:"power3.out"})}},{id:"ease-squash-jump",title:"Squash & Stretch Bounce",category:"eases",plugin:"CustomEase",difficulty:"Średni",duration:"1.5s",tags:["squash","stretch","disney"],description:"Zasada animacji Disneya (squash & stretch) zsynchronizowana ze skokiem w górę i miękkim lądowaniem.",code:`gsap.timeline()
  .to(cube, { scaleX: 1.32, scaleY: 0.68, duration: 0.16 })
  .to(cube, { y: -56, scaleX: 0.82, scaleY: 1.24, duration: 0.36, ease: 'power2.out' })
  .to(cube, { y: 0, scaleX: 1.28, scaleY: 0.72, duration: 0.36, ease: 'power2.in' })
  .to(cube, { scaleX: 1, scaleY: 1, duration: 0.45, ease: 'elastic.out(1, 0.45)' });`,renderStage(e){e.innerHTML=`<div class="v2-squash-stage">
        <div class="v2-squash-cube">HOP</div>
        <div class="v2-floor-line"></div>
      </div>`},play(e){const t=e.querySelector(".v2-squash-cube");return i.timeline().to(t,{scaleX:1.32,scaleY:.68,transformOrigin:"50% 100%",duration:.16,ease:"power2.in"}).to(t,{y:-56,scaleX:.82,scaleY:1.24,duration:.38,ease:"power2.out"}).to(t,{y:0,scaleX:1.28,scaleY:.7,duration:.34,ease:"power2.in"}).to(t,{scaleX:1,scaleY:1,duration:.55,ease:"elastic.out(1, 0.45)"})}}],ve=[{id:"scrollto-chapter-nav",title:"Smooth Chapter Navigator",category:"scrollto",plugin:"ScrollToPlugin",difficulty:"Łatwy",duration:"1.8s",tags:["scrollto","chapters","nav"],description:"Programatyczne skakanie między rozdziałami dokumentu za pomocą ScrollToPlugin z płynnym offsetem i wyhamowaniem.",code:`gsap.to(scroller, {
  scrollTo: { y: targetSection, offsetY: 6 },
  duration: 0.8,
  ease: 'power3.inOut'
});`,renderStage(e){e.innerHTML=`<div class="v2-st-wrap">
        <div class="v2-st-nav"><span>I</span><span>II</span><span>III</span></div>
        <div class="v2-st-view">
          <div class="v2-st-page">CH 01 · INTRO</div>
          <div class="v2-st-page is-2">CH 02 · ENGINE</div>
          <div class="v2-st-page is-3">CH 03 · DEPLOY</div>
        </div>
      </div>`},play(e){const t=e.querySelector(".v2-st-view"),a=e.querySelectorAll(".v2-st-page"),o=e.querySelectorAll(".v2-st-nav span"),n=s=>{o.forEach((r,c)=>r.classList.toggle("is-active",c===s)),i.to(t,{scrollTo:{y:a[s],offsetY:0},duration:.65,ease:"power3.inOut"})};return o.forEach((s,r)=>s.addEventListener("click",()=>n(r))),i.timeline().add(()=>n(1),.1).add(()=>n(2),.9).add(()=>n(0),1.65)}},{id:"scrollto-marquee-jump",title:"Horizontal Shelf Jump",category:"scrollto",plugin:"ScrollToPlugin",difficulty:"Łatwy",duration:"1.8s",tags:["horizontal","shelf","scrollto"],description:"Płynne przesuwanie poziomej półki kart (scrollTo: { x }) z automatycznym zatrzymaniem na wskazanym indeksie.",code:`gsap.to(shelf, {
  scrollTo: { x: 240 },
  duration: 0.85,
  ease: 'expo.inOut'
});`,renderStage(e){e.innerHTML=`<div class="v2-shelf">
        <div class="v2-shelf-row">
          <div>#A</div><div>#B</div><div>#C</div><div>#D</div><div>#E</div>
        </div>
      </div>`},play(e){const t=e.querySelector(".v2-shelf");return i.timeline().to(t,{scrollTo:{x:220},duration:.8,ease:"expo.inOut"}).to(t,{scrollTo:{x:0},duration:.85,ease:"expo.inOut",delay:.25})}},{id:"scrollto-chat-autoscroll",title:"Live Feed Auto-Scroll",category:"scrollto",plugin:"ScrollToPlugin",difficulty:"Łatwy",duration:"1.8s",tags:["chat","feed","max"],description:'Strumień zdarzeń płynnie przewijający się do samego dołu (scrollTo: { y: "max" }) po każdym nowym komunikacie.',code:`gsap.to(feed, {
  scrollTo: { y: 'max' },
  duration: 0.55,
  ease: 'power2.out'
});`,renderStage(e){const t=["> init engine","> plugins OK","> 45 demos ready","> scrollTo test","> telemetry 60fps","> build verified","> deploy live"];e.innerHTML=`<div class="v2-chat">${t.map(a=>`<div>${a}</div>`).join("")}</div>`},play(e){const t=e.querySelector(".v2-chat");return i.set(t,{scrollTop:0}),i.timeline().to(t,{scrollTo:{y:"max"},duration:1.25,ease:"power2.inOut"}).to(t,{scrollTo:{y:0},duration:.65,ease:"power3.out",delay:.2})}},{id:"scrollto-table-highlight",title:"Record Seek & Highlight",category:"scrollto",plugin:"ScrollToPlugin",difficulty:"Średni",duration:"1.7s",tags:["search","focus","highlight"],description:"Wyszukiwanie wiersza w długiej liście: ScrollToPlugin centruje rekord i rozświetla go krótkim pulsem akcentu.",code:`gsap.timeline()
  .to(list, { scrollTo: { y: targetRow, offsetY: 28 }, duration: 0.7 })
  .fromTo(targetRow, { backgroundColor: 'var(--accent-soft)' }, { backgroundColor: 'transparent', duration: 0.8 });`,renderStage(e){const t=Array.from({length:8},(a,o)=>`<div class="v2-rec ${o===5?"is-target":""}"><span>REC-0${o+1}</span><b>${o===5?"MATCH":"IDLE"}</b></div>`).join("");e.innerHTML=`<div class="v2-reclist">${t}</div>`},play(e){const t=e.querySelector(".v2-reclist"),a=e.querySelector(".is-target");return i.set(t,{scrollTop:0}),i.timeline().to(t,{scrollTo:{y:a,offsetY:28},duration:.75,ease:"power3.inOut"}).fromTo(a,{scale:1},{scale:1.04,duration:.18,yoyo:!0,repeat:3}).to(t,{scrollTo:{y:0},duration:.55,ease:"power2.inOut",delay:.2})}},{id:"scrollto-back-top-arc",title:"Scroll-to-Top Rocket",category:"scrollto",plugin:"ScrollToPlugin",difficulty:"Łatwy",duration:"1.5s",tags:["back-to-top","ux","scrollto"],description:"Klasyczny powrót na początek strony połączony z energicznym startem przycisku strzałki w górę.",code:`gsap.timeline()
  .to(btn, { y: -8, duration: 0.18 })
  .to(panel, { scrollTo: { y: 0 }, duration: 0.85, ease: 'expo.inOut' }, 0);`,renderStage(e){e.innerHTML=`<div class="v2-btt-wrap">
        <div class="v2-btt-doc">
          <p>SECTION 01 · TOP</p><p>SECTION 02</p><p>SECTION 03</p><p>SECTION 04</p><p>SECTION 05 · FOOTER</p>
        </div>
        <button type="button" class="v2-btt-btn" tabindex="-1">↑</button>
      </div>`},play(e){const t=e.querySelector(".v2-btt-doc"),a=e.querySelector(".v2-btt-btn");return t.scrollTop=t.scrollHeight||160,i.timeline().to(a,{y:-8,scale:1.12,duration:.22,ease:"power2.out"}).to(t,{scrollTo:{y:0},duration:.9,ease:"expo.inOut"},.1).to(a,{y:0,scale:1,duration:.35,ease:"bounce.out"})}}],he=[{id:"trans-liquid-wipe",title:"Diagonal Liquid Wipe",category:"transitions",plugin:"GSAP Timeline",difficulty:"Średni",duration:"1.6s",tags:["transition","wipe","clippath"],description:"Przejście między dwiema scenami za pomocą skośnej fali clip-path odsłaniającej następną stronę bez migania.",code:`gsap.timeline()
  .fromTo(cover, { clipPath: 'polygon(0 100%, 100% 100%, 100% 100%, 0 100%)' },
    { clipPath: 'polygon(0 0%, 100% 0%, 100% 100%, 0 100%)', duration: 0.55, ease: 'expo.inOut' })
  .to(cover, { clipPath: 'polygon(0 0%, 100% 0%, 100% 0%, 0 0%)', duration: 0.55, ease: 'expo.inOut' });`,renderStage(e){e.innerHTML=`<div class="v2-trans-box">
        <div class="v2-tr-scene is-a">SCENE A</div>
        <div class="v2-tr-scene is-b">SCENE B</div>
        <div class="v2-tr-wipe"></div>
      </div>`},play(e){const t=e.querySelector(".v2-tr-scene.is-b"),a=e.querySelector(".v2-tr-wipe");return i.set(t,{opacity:0}),i.timeline().fromTo(a,{clipPath:"polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)"},{clipPath:"polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",duration:.55,ease:"expo.inOut"}).set(t,{opacity:1}).to(a,{clipPath:"polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)",duration:.55,ease:"expo.inOut"})}},{id:"trans-pixel-dissolve",title:"Pixel Block Dissolve",category:"transitions",plugin:"GSAP Stagger",difficulty:"Łatwy",duration:"1.5s",tags:["pixels","blocks","dissolve"],description:"Przełączenie widoku siatką 24 losowo znikających bloków — popularny motyw przejść retro-digital.",code:`gsap.timeline()
  .to(tiles, { scale: 0, opacity: 0, duration: 0.35, stagger: { amount: 0.65, from: 'random' } })
  .to(tiles, { scale: 1, opacity: 1, duration: 0.35, stagger: { amount: 0.45, from: 'center' } });`,renderStage(e){const t=Array.from({length:24},()=>"<span></span>").join("");e.innerHTML=`<div class="v2-pix-wrap"><b>REVEALED</b><div class="v2-pix-grid">${t}</div></div>`},play(e){const t=e.querySelectorAll(".v2-pix-grid span");return i.timeline().fromTo(t,{scale:1,opacity:1},{scale:0,opacity:0,duration:.32,stagger:{amount:.6,from:"random"},ease:"power2.in"}).to(t,{scale:1,opacity:1,duration:.32,stagger:{amount:.4,from:"center"},ease:"power2.out",delay:.25})}},{id:"trans-kinetic-loader",title:"Morphing Kinetic Loader",category:"transitions",plugin:"GSAP Timeline",difficulty:"Łatwy",duration:"1.6s",tags:["loader","spinner","morph"],description:"Minimalistyczny preloader przekształcający 4 kwadraty w diamenty przy jednoczesnym obrocie i skalowaniu.",code:`gsap.timeline({ repeat: 1 })
  .to(wrap, { rotation: 90, duration: 0.55, ease: 'expo.inOut' })
  .to(dots, { borderRadius: '50%', scale: 0.68, duration: 0.35, stagger: 0.05 }, 0)
  .to(dots, { borderRadius: '6px', scale: 1, duration: 0.35, stagger: 0.05 }, 0.35);`,renderStage(e){e.innerHTML='<div class="v2-loader"><i></i><i></i><i></i><i></i></div>'},play(e){const t=e.querySelector(".v2-loader"),a=t.querySelectorAll("i");return i.timeline({repeat:1}).fromTo(t,{rotation:0},{rotation:90,duration:.72,ease:"expo.inOut"},0).to(a,{borderRadius:"50%",scale:.62,duration:.35,stagger:.04,ease:"power2.in"},0).to(a,{borderRadius:"6px",scale:1,duration:.35,stagger:.04,ease:"back.out(1.6)"},.35)}},{id:"trans-radar-sweep",title:"Sonar Radar Sweep",category:"transitions",plugin:"GSAP Timeline",difficulty:"Łatwy",duration:"2.0s",tags:["radar","sonar","pulse"],description:"Obrotowy skaner radarowy wysyłający koncentryczne impulsy i podświetlający wykryty punkt docelowy.",code:`gsap.timeline()
  .to(beam, { rotation: 360, duration: 1.6, ease: 'none' }, 0)
  .fromTo(pulse, { scale: 0.2, opacity: 0.9 }, { scale: 1.8, opacity: 0, duration: 1.4 }, 0.1)
  .fromTo(blip, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, yoyo: true, repeat: 1 }, 0.75);`,renderStage(e){e.innerHTML=`<div class="v2-radar">
        <div class="v2-radar-pulse"></div>
        <div class="v2-radar-beam"></div>
        <i class="v2-radar-blip"></i>
      </div>`},play(e){const t=e.querySelector(".v2-radar-beam"),a=e.querySelector(".v2-radar-pulse"),o=e.querySelector(".v2-radar-blip");return i.timeline().fromTo(t,{rotation:0},{rotation:360,duration:1.65,ease:"none"},0).fromTo(a,{scale:.2,opacity:.85},{scale:1.9,opacity:0,duration:1.4,ease:"power1.out"},.1).fromTo(o,{scale:0,opacity:0},{scale:1.35,opacity:1,duration:.25,yoyo:!0,repeat:1},.55)}},{id:"trans-split-shutter",title:"5-Blade Camera Shutter",category:"transitions",plugin:"GSAP Stagger",difficulty:"Średni",duration:"1.5s",tags:["shutter","blades","camera"],description:"Kinowa migawka złożona z 5 poziomych listew otwierających się i zamykających z centrum kadru.",code:`gsap.timeline()
  .to(blades, { scaleY: 0, duration: 0.45, stagger: { each: 0.06, from: 'center' }, ease: 'expo.inOut' })
  .to(blades, { scaleY: 1, duration: 0.45, stagger: { each: 0.06, from: 'edges' }, ease: 'expo.inOut', delay: 0.25 });`,renderStage(e){e.innerHTML=`<div class="v2-shutter">
        <span class="v2-sh-label">FRAME 2027</span>
        <div class="v2-sh-blades"><i></i><i></i><i></i><i></i><i></i></div>
      </div>`},play(e){const t=e.querySelectorAll(".v2-sh-blades i");return i.timeline().fromTo(t,{scaleY:1},{scaleY:0,transformOrigin:"50% 50%",duration:.45,stagger:{each:.06,from:"center"},ease:"expo.inOut"}).to(t,{scaleY:1,duration:.45,stagger:{each:.06,from:"edges"},ease:"expo.inOut",delay:.35})}}],m=[...le,...de,...ue,...pe,...ye,...me,...ve,...he],B=new Map(m.map(e=>[e.id,e]));async function $(e){if(navigator.clipboard&&window.isSecureContext)try{return await navigator.clipboard.writeText(e),!0}catch{}const t=document.createElement("textarea");t.value=e,t.setAttribute("readonly",""),t.style.position="fixed",t.style.opacity="0",t.style.pointerEvents="none",document.body.appendChild(t),t.select();let a=!1;try{a=document.execCommand("copy")}catch{a=!1}return t.remove(),a}const fe=new Set(["const","let","var","function","return","new","true","false","null","if","else","for","of","in","try","catch","import","from","export"]),be=/(\/\/[^\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|\b(?:gsap|Draggable|InertiaPlugin|Observer|CustomEase|Physics2DPlugin|PhysicsPropsPlugin|RoughEase|SlowMo|ExpoScaleEase|ScrollToPlugin|Math|document|window)\b|\b\d+(?:\.\d+)?\b|\b[a-zA-Z_]\w*\b)/g;function w(e){return e.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;")}function G(e){const t=String(e??"");let a="",o=0;for(const n of t.matchAll(be)){const s=n.index??0;s>o&&(a+=w(t.slice(o,s)));const r=n[0];r.startsWith("//")||r.startsWith("/*")?a+=`<span class="tok-com">${w(r)}</span>`:r.startsWith("'")||r.startsWith('"')||r.startsWith("`")?a+=`<span class="tok-str">${w(r)}</span>`:/^\d/.test(r)?a+=`<span class="tok-num">${w(r)}</span>`:fe.has(r)?a+=`<span class="tok-kw">${w(r)}</span>`:a+=`<span class="tok-fn">${w(r)}</span>`,o=s+r.length}return o<t.length&&(a+=w(t.slice(o))),a}const U="gsap-lab-vol2-intro-seen";function we({curtain:e,barsEl:t,titleEl:a,counterEl:o,fillEl:n,skipBtn:s,prefersReducedMotion:r}){let c=null,p=!1;const v="PHYSICS ENGINE V2";a.innerHTML=[...v].map(g=>g===" "?'<span class="intro-char intro-char--space">&nbsp;</span>':`<span class="intro-char">${g}</span>`).join("");function h(){c&&(c.kill(),c=null),p=!1,e.hidden=!0,document.body.classList.remove("intro-locked");try{sessionStorage.setItem(U,"1")}catch{}}function b(){p&&(c&&c.kill(),i.to(e,{opacity:0,duration:.25,ease:"power2.out",onComplete:()=>{i.set(e,{opacity:1}),h()}}))}function d({force:g=!1}={}){if(r()){h();return}if(!g)try{if(sessionStorage.getItem(U)==="1"){h();return}}catch{}p=!0,e.hidden=!1,document.body.classList.add("intro-locked"),i.set(e,{opacity:1,clipPath:"inset(0% 0% 0% 0%)"});const ae=a.querySelectorAll(".intro-char"),oe=t.querySelectorAll("span"),_={val:0};c&&c.kill(),c=i.timeline({onComplete:h}),c.fromTo(oe,{scaleY:.08,opacity:.3},{scaleY:1,opacity:1,duration:.55,stagger:{each:.05,from:"center"},ease:"power3.out"}).fromTo(ae,{y:42,opacity:0,rotationZ:-8},{y:0,opacity:1,rotationZ:0,duration:.52,stagger:.025,ease:"back.out(1.7)"},.12).fromTo(n,{scaleX:0,transformOrigin:"left center"},{scaleX:1,duration:1.05,ease:"power2.inOut"},.1).to(_,{val:100,duration:1.05,ease:"power2.inOut",onUpdate:()=>{o.textContent=`${String(Math.round(_.val)).padStart(3,"0")}%`}},.1).to(e,{clipPath:"inset(0% 0% 100% 0%)",duration:.55,ease:"expo.inOut"})}return s.addEventListener("click",b),{play:d,skip:b,isActive:()=>p}}i.registerPlugin(y,ie,k,R,ne,re,se,ce);const J="gsap-lab-vol2-layout",Q="gsap-lab-vol2-theme",j=()=>typeof window<"u"&&window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;var V;const l={layout:F(J,"blueprint-grid",L.map(e=>e.id)),theme:F(Q,"graphite-cyan",M.map(e=>e.id)),category:"all",query:"",selectedId:((V=m[0])==null?void 0:V.id)||"",modalId:"",modalSpeed:1},x=new Map;let f=null,u=null,P=null,z=null;function F(e,t,a){try{const o=localStorage.getItem(e);return o&&a.includes(o)?o:t}catch{return t}}function ee(e,t){try{localStorage.setItem(e,t)}catch{}}function S(e){const t=document.getElementById("toast-region");if(!t)return;const a=document.createElement("div");a.className="toast",a.textContent=e,t.appendChild(a),i.fromTo(a,{y:14,opacity:0},{y:0,opacity:1,duration:.22}),window.setTimeout(()=>i.to(a,{y:10,opacity:0,duration:.22,onComplete:()=>a.remove()}),2200)}function W(e,t){let a=null,o=null,n=[],s=[];function r(){n.forEach(d=>{var g;return(g=d==null?void 0:d.kill)==null?void 0:g.call(d)}),s.forEach(d=>{var g;return(g=d==null?void 0:d.kill)==null?void 0:g.call(d)}),n=[],s=[],a&&(a.revert(),a=null),o=null}function c(){r(),e.renderStage(t)}function p({speed:d=1}={}){return c(),a=i.context(()=>{try{const g=(y.get,0);o=e.play(t,a)||null,o&&typeof o.timeScale=="function"&&o.timeScale(d)}catch(g){console.error(`[GSAP LAB V2] Demo "${e.id}" error:`,g)}},t),o}function v({speed:d=1}={}){if(!o)return p({speed:d});if(o.timeScale&&o.timeScale(d),o.paused&&o.paused())o.resume();else{if(o.progress&&o.progress()>=.99)return p({speed:d});if(o.play)o.play();else return p({speed:d})}return o}function h(){o&&o.pause&&o.pause()}function b(d){o&&o.timeScale&&o.timeScale(d)}return e.renderStage(t),{run:p,play:v,pause:h,reset:c,dispose:r,setSpeed:b}}function O(){const e=l.query.trim().toLowerCase();return m.filter(t=>l.category!=="all"&&t.category!==l.category?!1:e?[t.title,t.id,t.plugin,t.description,C[t.category]||"",...t.tags,t.code].join(" ").toLowerCase().includes(e):!0)}function N(e,{silent:t=!1}={}){const a=L.find(o=>o.id===e)||L[0];l.layout=a.id,document.documentElement.setAttribute("data-layout",a.id),ee(J,a.id),document.getElementById("active-layout-label").textContent=a.label,document.getElementById("select-layout").value=a.id,document.querySelectorAll("#layout-options .opt-tile").forEach(o=>{o.classList.toggle("is-active",o.dataset.layoutId===a.id)}),a.id==="lab-workbench"&&Y(),t||S(`Layout: ${a.fullName}`)}function X(e,{silent:t=!1}={}){const a=M.find(o=>o.id===e)||M[0];l.theme=a.id,document.documentElement.setAttribute("data-theme",a.id),ee(Q,a.id),document.getElementById("active-theme-label").textContent=a.label,document.getElementById("active-theme-dot").style.background=a.swatch,document.getElementById("select-theme").value=a.id,document.querySelectorAll("#theme-options .opt-tile").forEach(o=>{o.classList.toggle("is-active",o.dataset.themeId===a.id)}),t||S(`Motyw: ${a.fullName}`)}function T(){document.getElementById("panel-layout").hidden=!0,document.getElementById("panel-theme").hidden=!0,document.getElementById("btn-layout-menu").setAttribute("aria-expanded","false"),document.getElementById("btn-theme-menu").setAttribute("aria-expanded","false")}function ke(){const e=document.getElementById("layout-options"),t=document.getElementById("select-layout");e.innerHTML=L.map(n=>`<button type="button" class="opt-tile" data-layout-id="${n.id}" title="${n.desc}">${n.fullName}</button>`).join(""),t.innerHTML=L.map(n=>`<option value="${n.id}">${n.fullName}</option>`).join(""),e.addEventListener("click",n=>{const s=n.target.closest("[data-layout-id]");s&&(N(s.dataset.layoutId),T())}),t.addEventListener("change",n=>N(n.target.value));const a=document.getElementById("theme-options"),o=document.getElementById("select-theme");a.innerHTML=M.map(n=>`<button type="button" class="opt-tile" data-theme-id="${n.id}">
      <span class="opt-swatch" style="background:${n.swatch};box-shadow:inset 0 0 0 2px ${n.bg};"></span>
      <span>${n.fullName}</span>
    </button>`).join(""),o.innerHTML=M.map(n=>`<option value="${n.id}">${n.fullName}</option>`).join(""),a.addEventListener("click",n=>{const s=n.target.closest("[data-theme-id]");s&&(X(s.dataset.themeId),T())}),o.addEventListener("change",n=>X(n.target.value))}function te(){const e=document.getElementById("category-bar");e.innerHTML=Z.map(t=>{const a=t.id==="all"?m.length:m.filter(o=>o.category===t.id).length;return`<button type="button" role="tab" class="cat-pill ${l.category===t.id?"is-active":""}" aria-selected="${l.category===t.id}" data-cat="${t.id}">
      <span>${t.label}</span><span class="cat-pill__count">${a}</span>
    </button>`}).join(""),e.addEventListener("click",t=>{const a=t.target.closest("[data-cat]");a&&(l.category=a.dataset.cat,e.querySelectorAll(".cat-pill").forEach(o=>{const n=o.dataset.cat===l.category;o.classList.toggle("is-active",n),o.setAttribute("aria-selected",String(n))}),I())})}function Y(){const e=B.get(l.selectedId)||m[0];if(!e)return;const t=document.getElementById("workbench-panel");t.hidden=l.layout!=="lab-workbench",document.getElementById("wb-badge").textContent=`${C[e.category]} · ${e.plugin}`,document.getElementById("wb-title").textContent=e.title,document.getElementById("wb-desc").textContent=e.description,document.getElementById("wb-code").innerHTML=G(e.code),document.querySelectorAll(".demo-card").forEach(a=>a.classList.toggle("is-selected",a.dataset.demoId===e.id)),f&&f.dispose(),f=W(e,document.getElementById("wb-stage")),j()||f.run()}let E=null;function Se(){if(E&&E.disconnect(),typeof IntersectionObserver>"u"||j())return;const e=new Set;E=new IntersectionObserver(t=>{t.forEach(a=>{if(!a.isIntersecting)return;const o=a.target.dataset.demoId;if(!o||e.has(o))return;e.add(o);const n=x.get(o);n&&l.layout!=="lab-workbench"&&n.run(),E.unobserve(a.target)})},{threshold:.2})}function I(){const e=document.getElementById("demo-grid"),t=document.getElementById("empty-state");x.forEach(o=>o.dispose()),x.clear();const a=O();document.getElementById("results-summary").textContent=`Wyświetlanie ${a.length} z ${m.length} efektów`,t.hidden=a.length>0,e.innerHTML="",Se(),a.forEach(o=>{const n=m.findIndex(c=>c.id===o.id)+1,s=document.createElement("article");s.className=`demo-card ${o.id===l.selectedId?"is-selected":""}`,s.dataset.demoId=o.id,s.innerHTML=`
      <div class="demo-stage" data-stage="${o.id}"></div>
      <div class="demo-card__body">
        <div class="demo-card__top">
          <span class="demo-card__index">#${String(n).padStart(2,"0")} · ${C[o.category]}</span>
          <span class="badge badge--accent">${o.plugin}</span>
        </div>
        <h3 class="demo-card__title">${o.title}</h3>
        <p class="demo-card__desc">${o.description}</p>
        <div class="demo-card__tags">${o.tags.slice(0,3).map(c=>`<span class="tag-chip">#${c}</span>`).join("")}</div>
        <pre class="demo-code-preview"><code>${G(o.code)}</code></pre>
        <div class="demo-card__actions">
          <button type="button" class="btn btn--accent btn--sm" data-action="play">▶ Play</button>
          <button type="button" class="btn btn--surface btn--sm" data-action="replay">↻ Replay</button>
          <button type="button" class="btn btn--ghost btn--sm" data-action="copy">Kopiuj kod</button>
          <button type="button" class="btn btn--ghost btn--sm" data-action="open">Podgląd ⤢</button>
        </div>
      </div>`;const r=W(o,s.querySelector("[data-stage]"));x.set(o.id,r),s.addEventListener("click",c=>{const p=c.target.closest("[data-action]");if(p){c.stopPropagation();const v=p.dataset.action;v==="play"?r.play():v==="replay"?r.run():v==="copy"?$(o.code).then(h=>S(h?`Skopiowano: ${o.title}`:"Błąd kopiowania")):v==="open"&&A(o.id);return}l.layout==="lab-workbench"&&(l.selectedId=o.id,Y())}),e.appendChild(s),E&&E.observe(s)}),l.layout==="lab-workbench"&&(!a.some(o=>o.id===l.selectedId)&&a[0]&&(l.selectedId=a[0].id),Y())}function A(e){const t=B.get(e);t&&(z=document.activeElement,l.modalId=t.id,l.modalSpeed=1,document.getElementById("demo-modal").hidden=!1,document.body.classList.add("modal-open"),document.getElementById("modal-category").textContent=C[t.category]||t.category,document.getElementById("modal-plugin").textContent=t.plugin,document.getElementById("modal-duration").textContent=`${t.duration} · ${t.difficulty}`,document.getElementById("modal-title").textContent=t.title,document.getElementById("modal-desc").textContent=t.description,document.getElementById("modal-tags").innerHTML=t.tags.map(a=>`<span class="tag-chip">#${a}</span>`).join(""),document.getElementById("modal-code").innerHTML=G(t.code),document.getElementById("modal-speed").value="1",document.getElementById("modal-speed-value").textContent="1.00×",u&&u.dispose(),u=W(t,document.getElementById("modal-stage")),j()||u.run({speed:1}),document.getElementById("modal-close").focus())}function H(){var t;const e=document.getElementById("demo-modal");e.hidden||(e.hidden=!0,document.body.classList.remove("modal-open"),u&&(u.dispose(),u=null),l.modalId="",(t=z==null?void 0:z.focus)==null||t.call(z))}function q(e){const t=O().length?O():m,a=t.findIndex(o=>o.id===l.modalId);A(t[(a+e+t.length)%t.length].id)}function ze(){const e=document.getElementById("hero-arena"),t=e.querySelectorAll("[data-orb]"),a=document.getElementById("hero-dial");y.create(t,{type:"x,y",bounds:e,inertia:!0,edgeResistance:.78,cursor:"grab"}),y.create(a,{type:"rotation",inertia:!0,cursor:"grab"}),document.getElementById("btn-sandbox-blast").addEventListener("click",()=>{t.forEach((o,n)=>{i.to(o,{inertia:{x:{velocity:(n%2===0?1:-1)*i.utils.random(220,420),min:-120,max:120},y:{velocity:i.utils.random(-260,260),min:-60,max:60}},duration:1.4})}),i.to(a,{inertia:{rotation:680},duration:1.8}),S("Impulse Blast ⚡")})}function Ee(){[["btn-layout-menu","panel-layout"],["btn-theme-menu","panel-theme"]].forEach(([r,c])=>{const p=document.getElementById(r),v=document.getElementById(c);p.addEventListener("click",h=>{h.stopPropagation();const b=v.hidden;T(),v.hidden=!b,p.setAttribute("aria-expanded",String(b))})}),document.addEventListener("click",r=>{r.target.closest(".control-menu")||T()});const e=document.getElementById("search-input"),t=document.getElementById("search-clear");e.addEventListener("input",()=>{l.query=e.value,t.hidden=!l.query,I()}),t.addEventListener("click",()=>{e.value="",l.query="",t.hidden=!0,I(),e.focus()});const a=()=>{e.value="",l.query="",l.category="all",t.hidden=!0,te(),I()};document.getElementById("btn-reset-filters").addEventListener("click",a),document.getElementById("btn-empty-reset").addEventListener("click",a),document.getElementById("btn-random-demo").addEventListener("click",()=>{const r=O().length?O():m;A(r[Math.floor(Math.random()*r.length)].id)}),document.getElementById("btn-play-all").addEventListener("click",()=>{let r=0;x.forEach(c=>{window.setTimeout(()=>c.run(),Math.min(r*45,700)),r+=1}),S(`Uruchomiono ${x.size} demonstracji`)}),document.getElementById("btn-replay-intro").addEventListener("click",()=>P.play({force:!0})),document.getElementById("wb-play").addEventListener("click",()=>f==null?void 0:f.play()),document.getElementById("wb-replay").addEventListener("click",()=>f==null?void 0:f.run()),document.getElementById("wb-expand").addEventListener("click",()=>A(l.selectedId)),document.getElementById("wb-copy").addEventListener("click",()=>{const r=B.get(l.selectedId);r&&$(r.code).then(c=>S(c?`Skopiowano: ${r.title}`:"Błąd kopiowania"))}),document.getElementById("modal-close").addEventListener("click",H),document.getElementById("modal-prev").addEventListener("click",()=>q(-1)),document.getElementById("modal-next").addEventListener("click",()=>q(1)),document.getElementById("demo-modal").addEventListener("click",r=>{r.target.id==="demo-modal"&&H()}),document.getElementById("modal-play").addEventListener("click",()=>u==null?void 0:u.play({speed:l.modalSpeed})),document.getElementById("modal-pause").addEventListener("click",()=>u==null?void 0:u.pause()),document.getElementById("modal-replay").addEventListener("click",()=>u==null?void 0:u.run({speed:l.modalSpeed}));const o=document.getElementById("modal-speed"),n=document.getElementById("modal-speed-value");o.addEventListener("input",()=>{l.modalSpeed=Number(o.value)||1,n.textContent=`${l.modalSpeed.toFixed(2)}×`,u==null||u.setSpeed(l.modalSpeed)});const s=()=>{const r=B.get(l.modalId);r&&$(r.code).then(c=>S(c?`Skopiowano: ${r.title}`:"Błąd kopiowania"))};document.getElementById("modal-copy").addEventListener("click",s),document.getElementById("modal-copy-code").addEventListener("click",s),document.addEventListener("keydown",r=>{var c;r.key==="Escape"?P.isActive()?P.skip():l.modalId?H():T():l.modalId?(r.key==="ArrowLeft"&&q(-1),r.key==="ArrowRight"&&q(1)):r.key==="/"&&!["INPUT","TEXTAREA","SELECT"].includes((c=document.activeElement)==null?void 0:c.tagName)&&(r.preventDefault(),e.focus())})}function K(){document.getElementById("gsap-version").textContent=i.version,document.getElementById("nav-demo-count").textContent=String(m.length),document.getElementById("stat-demos").textContent=String(m.length),document.getElementById("footer-year").textContent=String(new Date().getFullYear()),P=we({curtain:document.getElementById("intro-curtain"),barsEl:document.getElementById("intro-bars"),titleEl:document.getElementById("intro-title"),counterEl:document.getElementById("intro-counter"),fillEl:document.getElementById("intro-fill"),skipBtn:document.getElementById("btn-skip-intro"),prefersReducedMotion:j}),ke(),te(),Ee(),X(l.theme,{silent:!0}),N(l.layout,{silent:!0}),I(),ze(),P.play()}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",K):K();
