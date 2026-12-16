import{g as s,S as O,a as oe,T as ae,b as L,F as B,D as re,M as ie,c as ne}from"./gsap-Camvl2xk.js";(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))a(r);new MutationObserver(r=>{for(const n of r)if(n.type==="childList")for(const i of n.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&a(i)}).observe(document,{childList:!0,subtree:!0});function o(r){const n={};return r.integrity&&(n.integrity=r.integrity),r.referrerPolicy&&(n.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?n.credentials="include":r.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function a(r){if(r.ep)return;r.ep=!0;const n=o(r);fetch(r.href,n)}})();const z=[{id:"editorial-grid",label:"Editorial",fullName:"Editorial Grid",desc:"Zrównoważona siatka 2–3 kolumn z dużymi scenami podglądu."},{id:"bento-lab",label:"Bento",fullName:"Bento Lab",desc:"Asymetryczna siatka bento — wyróżnione karty zajmują 2 kolumny."},{id:"cinema-stack",label:"Cinema",fullName:"Cinema Stack",desc:"Pełnoszerokościowe rzędy: scena po lewej, opis i kod po prawej."},{id:"compact-matrix",label:"Matrix",fullName:"Compact Matrix",desc:"Gęsta siatka techniczna do szybkiego przeglądu wszystkich efektów."},{id:"split-studio",label:"Split IDE",fullName:"Split Studio",desc:"Lista po lewej i przypięty duży inspektor kodu po prawej."},{id:"timeline-rail",label:"Timeline",fullName:"Timeline Rail",desc:"Poziomy tor filmowy przewijany horyzontalnie."},{id:"magazine-spread",label:"Magazine",fullName:"Magazine Spread",desc:"Co trzecia karta jako duży kadr wiodący, reszta w parach."},{id:"masonry-wall",label:"Masonry",fullName:"Masonry Wall",desc:"Wielokolumnowy układ murkowy o zróżnicowanych wysokościach."}],E=[{id:"obsidian-pulse",label:"Obsidian",fullName:"Obsidian Pulse",swatch:"#b8ff2c",bg:"#07080b"},{id:"cobalt-studio",label:"Cobalt",fullName:"Cobalt Studio",swatch:"#38bdf8",bg:"#060b18"},{id:"paper-ink",label:"Paper",fullName:"Paper Ink",swatch:"#d9480f",bg:"#f7f4ee"},{id:"nordic-frost",label:"Frost",fullName:"Nordic Frost",swatch:"#0f766e",bg:"#f1f5f9"},{id:"amber-terminal",label:"Amber",fullName:"Amber Terminal",swatch:"#ffb020",bg:"#0c0a08"},{id:"crimson-noir",label:"Crimson",fullName:"Crimson Noir",swatch:"#ff4d6d",bg:"#0b0709"},{id:"forest-synth",label:"Forest",fullName:"Forest Synth",swatch:"#34d399",bg:"#07110d"},{id:"ultra-violet",label:"Violet",fullName:"Ultra Violet",swatch:"#a78bfa",bg:"#0a0714"}],se=[{id:"all",label:"Wszystkie"},{id:"text",label:"Text & Type"},{id:"scroll",label:"Scroll & Parallax"},{id:"motion",label:"Motion & Layout"},{id:"svg",label:"SVG & Morph"},{id:"buttons",label:"Buttons & Cursor"},{id:"image",label:"Image & Mask"},{id:"stagger",label:"Stagger & Timeline"},{id:"physics",label:"Physics & FX"}],D=Object.fromEntries(se.filter(e=>e.id!=="all").map(e=>[e.id,e.label]));s.registerPlugin(O,oe,ae);const me=[{id:"text-reveal-mask",title:"Text Reveal (Mask Wipe)",category:"text",plugin:"GSAP Core",difficulty:"Łatwy",duration:"1.2s",description:"Wielowierszowe odsłanianie typografii spod niewidzialnej maski overflow: hidden z płynnym hamowaniem power4.out.",tags:["text","reveal","mask","headline"],code:`const lines = stage.querySelectorAll('.tr-line > span');
const tl = gsap.timeline();
tl.fromTo(lines,
  { yPercent: 115, opacity: 0.25 },
  { yPercent: 0, opacity: 1, duration: 0.85, stagger: 0.14, ease: 'power4.out' }
);`,renderStage(e){e.innerHTML=`
        <div class="d-text-reveal">
          <div class="tr-line"><span>PRECISION</span></div>
          <div class="tr-line"><span class="is-accent">MOTION</span></div>
          <div class="tr-line"><span>ENGINE 2027</span></div>
        </div>`},play(e){const t=e.querySelectorAll(".tr-line > span");return s.timeline().fromTo(t,{yPercent:118,opacity:.2},{yPercent:0,opacity:1,duration:.85,stagger:.13,ease:"power4.out"})}},{id:"split-text-chars",title:"Split Text (Characters 3D)",category:"text",plugin:"SplitText",difficulty:"Średni",duration:"1.3s",description:"Oficjalny plugin SplitText dzieli nagłówek na pojedyncze litery i obraca każdą z nich w perspektywie 3D z kaskadowym opóźnieniem.",tags:["split","chars","3d","typography"],code:`const split = SplitText.create(el, { type: 'chars' });
const tl = gsap.timeline();
tl.fromTo(split.chars,
  { y: 38, opacity: 0, rotationX: -85, transformOrigin: '50% 100% -18px' },
  { y: 0, opacity: 1, rotationX: 0, duration: 0.72, stagger: 0.04, ease: 'back.out(1.6)' }
);`,renderStage(e){e.innerHTML=`
        <div class="d-split-wrap">
          <div class="d-split-target" data-role="chars">KINETIC LAB</div>
          <div class="d-split-sub">SplitText · 11 znaków 3D</div>
        </div>`},play(e){const t=e.querySelector('[data-role="chars"]'),o=O.create(t,{type:"chars"});return s.timeline().fromTo(o.chars,{y:36,opacity:0,rotationX:-85,transformOrigin:"50% 100% -16px"},{y:0,opacity:1,rotationX:0,duration:.7,stagger:.04,ease:"back.out(1.6)"})}},{id:"split-text-words",title:"Split Text (Words Spring)",category:"text",plugin:"SplitText",difficulty:"Łatwy",duration:"1.4s",description:"Podział zdania na słowa za pomocą SplitText z lekkim pochyleniem (skewX) i sprężystym doskokiem każdego wyrazu.",tags:["split","words","skew","editorial"],code:`const split = SplitText.create(el, { type: 'words' });
const tl = gsap.timeline();
tl.fromTo(split.words,
  { y: 28, opacity: 0, skewX: -12 },
  { y: 0, opacity: 1, skewX: 0, duration: 0.65, stagger: 0.09, ease: 'power3.out' }
);`,renderStage(e){e.innerHTML=`
        <div class="d-words-wrap">
          <p class="d-words-target" data-role="words">Każde słowo wchodzi z własnym rytmem i sprężystym opóźnieniem.</p>
        </div>`},play(e){const t=e.querySelector('[data-role="words"]'),o=O.create(t,{type:"words"});return s.timeline().fromTo(o.words,{y:28,opacity:0,skewX:-12},{y:0,opacity:1,skewX:0,duration:.65,stagger:.085,ease:"power3.out"})}},{id:"kinetic-scramble",title:"Scramble Text Decode",category:"text",plugin:"ScrambleTextPlugin",difficulty:"Średni",duration:"1.7s",description:"Dekodowanie hasła z losowych znaków za pomocą ScrambleTextPlugin — efekt terminala sci-fi bez ręcznych pętli setInterval.",tags:["scramble","decode","terminal","cyber"],code:`gsap.timeline()
  .to(el, {
    duration: 1.15,
    scrambleText: { text: 'SIGNAL LOCKED', chars: 'upperAndLowerCase', speed: 0.55 }
  })
  .to(sub, {
    duration: 0.8,
    scrambleText: { text: '60 FPS · VERIFIED', chars: '01#$%&' }
  }, '-=0.45');`,renderStage(e){e.innerHTML=`
        <div class="d-scramble-wrap">
          <span class="d-scramble-tag">STATUS // LIVE</span>
          <div class="d-scramble-main" data-role="main">SYSTEM READY</div>
          <div class="d-scramble-sub" data-role="sub">00% · STANDBY</div>
        </div>`},play(e){const t=e.querySelector('[data-role="main"]'),o=e.querySelector('[data-role="sub"]');return t.textContent="##$%&@*!+=/",o.textContent="00% · STANDBY",s.timeline().to(t,{duration:1.15,scrambleText:{text:"SIGNAL LOCKED",chars:"01ABCDEF#%/",speed:.55},ease:"none"}).to(o,{duration:.85,scrambleText:{text:"60 FPS · VERIFIED",chars:"01#$%&"},ease:"none"},"-=0.5")}},{id:"typewriter-cursor",title:"Typewriter & Blink Cursor",category:"text",plugin:"TextPlugin",difficulty:"Łatwy",duration:"1.9s",description:"Płynne pisanie polecenia z pomocą TextPlugin oraz niezależnie mrugający kursor sterowany timeline GSAP.",tags:["typewriter","text","cursor","terminal"],code:`const tl = gsap.timeline();
tl.fromTo(textEl,
  { text: '' },
  { text: 'gsap.to(".hero", { y: 0 });', duration: 1.6, ease: 'none' }
);
gsap.to(cursor, { opacity: 0, duration: 0.45, repeat: -1, yoyo: true, ease: 'steps(1)' });`,renderStage(e){e.innerHTML=`
        <div class="d-type-wrap">
          <div class="d-type-bar"><span></span><span></span><span></span><em>studio.js</em></div>
          <div class="d-type-line">
            <span class="d-type-prompt">&gt;</span>
            <span class="d-type-text" data-role="type"></span>
            <span class="d-type-cursor" data-role="cursor"></span>
          </div>
        </div>`},play(e){const t=e.querySelector('[data-role="type"]'),o=e.querySelector('[data-role="cursor"]'),a=s.timeline();return a.fromTo(t,{text:""},{text:'gsap.to(".hero", { y: 0 });',duration:1.65,ease:"none"}),s.fromTo(o,{opacity:1},{opacity:0,duration:.45,repeat:-1,yoyo:!0,ease:"steps(1)"}),a}},{id:"variable-tracking-wave",title:"Letter Tracking Wave",category:"text",plugin:"GSAP Core",difficulty:"Średni",duration:"1.5s",description:"Dynamiczne rozszerzanie odstępów między literami (letter-spacing) połączone z falowym unoszeniem i rozjaśnianiem glifów.",tags:["tracking","wave","spacing","display"],code:`const chars = stage.querySelectorAll('.d-wave-char');
gsap.timeline()
  .fromTo(title, { letterSpacing: '-0.08em' }, { letterSpacing: '0.18em', duration: 0.9, ease: 'power3.inOut' })
  .to(chars, { y: -14, color: 'var(--accent)', duration: 0.35, stagger: { each: 0.055, yoyo: true, repeat: 1 }, ease: 'sine.inOut' }, 0.15)
  .to(title, { letterSpacing: '0.04em', duration: 0.55, ease: 'power2.out' });`,renderStage(e){const t=[..."WAVELAB"];e.innerHTML=`
        <div class="d-wave-wrap">
          <div class="d-wave-title" data-role="title">
            ${t.map(o=>`<span class="d-wave-char">${o}</span>`).join("")}
          </div>
          <span class="d-wave-caption">tracking + yoyo wave</span>
        </div>`},play(e){const t=e.querySelector('[data-role="title"]'),o=e.querySelectorAll(".d-wave-char");return s.timeline().fromTo(t,{letterSpacing:"-0.08em"},{letterSpacing:"0.18em",duration:.85,ease:"power3.inOut"}).fromTo(o,{y:0,opacity:.65},{y:-14,opacity:1,color:"var(--accent)",duration:.32,stagger:{each:.055,yoyo:!0,repeat:1},ease:"sine.inOut"},.12).to(t,{letterSpacing:"0.05em",duration:.45,ease:"power2.out"})}}];s.registerPlugin(L);function f(e,t=1.9){const o=Math.max(0,e.scrollHeight-e.clientHeight);return e.scrollTop=0,o===0?s.timeline():s.timeline().to(e,{scrollTop:o,duration:t*.72,ease:"power1.inOut"}).to(e,{scrollTop:0,duration:t*.28,ease:"power2.inOut",delay:.25})}const fe=[{id:"parallax-layers",title:"Multi-Layer Parallax",category:"scroll",plugin:"ScrollTrigger",difficulty:"Średni",duration:"1.9s",description:"Prawdziwy ScrollTrigger podpięty do wewnętrznego scrollera przesuwa 4 warstwy głębi z różną prędkością. Przewiń kółkiem lub kliknij Play.",tags:["parallax","scroll","layers","scrub"],code:`const tl = gsap.timeline({
  scrollTrigger: { trigger: track, scroller: viewport, start: 'top top', end: 'bottom bottom', scrub: 0.5 }
});
tl.to('.pl-sky', { yPercent: 18 }, 0)
  .to('.pl-sun', { yPercent: 48, scale: 1.18 }, 0)
  .to('.pl-mid', { yPercent: -18 }, 0)
  .to('.pl-fore', { yPercent: -44 }, 0);`,renderStage(e){e.innerHTML=`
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
        </div>`},play(e){const t=e.querySelector('[data-role="scroller"]'),o=e.querySelector('[data-role="track"]');return s.timeline({scrollTrigger:{trigger:o,scroller:t,start:"top top",end:"bottom bottom",scrub:.35}}).to(e.querySelector(".pl-sun"),{y:42,scale:1.22,ease:"none"},0).to(e.querySelector(".pl-mid"),{y:-26,ease:"none"},0).to(e.querySelector(".pl-fore"),{y:-52,ease:"none"},0).to(e.querySelector(".pl-label"),{y:-24,letterSpacing:"0.18em",ease:"none"},0),f(t,2)}},{id:"horizontal-scroll-track",title:"Horizontal Scroll Track",category:"scroll",plugin:"ScrollTrigger",difficulty:"Zaawansowany",duration:"2.0s",description:"Przewijanie pionowe konwertowane przez ScrollTrigger na płynny ruch poziomego pasa 4 paneli.",tags:["horizontal","scroll","pin","scrub"],code:`gsap.to(strip, {
  xPercent: -75,
  ease: 'none',
  scrollTrigger: {
    trigger: track,
    scroller: viewport,
    start: 'top top',
    end: 'bottom bottom',
    scrub: 0.4
  }
});`,renderStage(e){e.innerHTML=`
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
        </div>`},play(e){const t=e.querySelector('[data-role="scroller"]'),o=e.querySelector('[data-role="track"]'),a=e.querySelector('[data-role="strip"]');return s.fromTo(a,{xPercent:0},{xPercent:-75,ease:"none",scrollTrigger:{trigger:o,scroller:t,start:"top top",end:"bottom bottom",scrub:.25}}),f(t,2.2)}},{id:"pinned-story-section",title:"Pinned Section Story",category:"scroll",plugin:"ScrollTrigger",difficulty:"Zaawansowany",duration:"2.1s",description:"Przypięta scena fabularna, w której ScrollTrigger płynnie przełącza 3 kolejne rozdziały i pasek postępu.",tags:["pinned","story","chapters","scroll"],code:`const tl = gsap.timeline({
  scrollTrigger: { trigger: track, scroller: viewport, start: 'top top', end: 'bottom bottom', scrub: 0.3 }
});
tl.to('.ps-bar', { scaleX: 1, ease: 'none' }, 0)
  .to(slides[0], { opacity: 0, y: -20 }, 0.3)
  .fromTo(slides[1], { opacity: 0, y: 20 }, { opacity: 1, y: 0 }, 0.32)
  .to(slides[1], { opacity: 0, y: -20 }, 0.65)
  .fromTo(slides[2], { opacity: 0, y: 20 }, { opacity: 1, y: 0 }, 0.68);`,renderStage(e){e.innerHTML=`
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
        </div>`},play(e){const t=e.querySelector('[data-role="scroller"]'),o=e.querySelector('[data-role="track"]'),a=e.querySelectorAll(".ps-slide"),r=e.querySelector(".ps-bar");return s.set(a[0],{opacity:1,y:0}),s.set([a[1],a[2]],{opacity:0,y:22}),s.timeline({scrollTrigger:{trigger:o,scroller:t,start:"top top",end:"bottom bottom",scrub:.25}}).fromTo(r,{scaleX:0},{scaleX:1,duration:1,ease:"none"},0).to(a[0],{opacity:0,y:-20,duration:.16},.26).to(a[1],{opacity:1,y:0,duration:.16},.34).to(a[1],{opacity:0,y:-20,duration:.16},.62).to(a[2],{opacity:1,y:0,duration:.16},.7),f(t,2.2)}},{id:"scroll-progress-ring",title:"Scroll Progress Ring",category:"scroll",plugin:"ScrollTrigger",difficulty:"Łatwy",duration:"1.8s",description:"Pierścień postępu SVG oraz licznik procentów synchronizowane w czasie rzeczywistym ze scrollowaniem.",tags:["progress","svg","scroll","ring"],code:`ScrollTrigger.create({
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
});`,renderStage(e){e.innerHTML=`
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
        </div>`},play(e){const t=e.querySelector('[data-role="scroller"]'),o=e.querySelector('[data-role="track"]'),a=e.querySelector(".sr-arc"),r=e.querySelector(".sr-num"),n=289;return L.create({trigger:o,scroller:t,start:"top top",end:"bottom bottom",scrub:!0,onUpdate:i=>{const l=i.progress;s.set(a,{strokeDashoffset:n*(1-l)}),r.textContent=`${Math.round(l*100)}%`}}),f(t,1.9)}},{id:"scroll-velocity-skew",title:"Scroll Velocity Skew",category:"scroll",plugin:"ScrollTrigger",difficulty:"Średni",duration:"1.8s",description:"Paski typograficzne reagujące pochyleniem (skewY) na prędkość przewijania obliczaną przez ScrollTrigger.getVelocity().",tags:["velocity","skew","physics","scroll"],code:`const skewTo = gsap.quickTo(items, 'skewY', { duration: 0.28, ease: 'power3.out' });
ScrollTrigger.create({
  trigger: track,
  scroller: viewport,
  onUpdate: (self) => {
    const v = gsap.utils.clamp(-14, 14, self.getVelocity() / -180);
    skewTo(v);
  }
});`,renderStage(e){e.innerHTML=`
        <div class="d-scroller" data-role="scroller" tabindex="0" aria-label="Scroll velocity skew">
          <div class="d-scroll-track d-scroll-track--tall" data-role="track">
            <div class="d-scroll-sticky d-vskew">
              <div class="vs-row">VELOCITY</div>
              <div class="vs-row is-accent">MOMENTUM</div>
              <div class="vs-row">INERTIA</div>
            </div>
          </div>
          <span class="d-scroll-hint">↕ dynamic skewY</span>
        </div>`},play(e){const t=e.querySelector('[data-role="scroller"]'),o=e.querySelector('[data-role="track"]'),a=e.querySelectorAll(".vs-row"),r=s.quickTo(a,"skewY",{duration:.25,ease:"power3.out"});return s.timeline({scrollTrigger:{trigger:o,scroller:t,start:"top top",end:"bottom bottom",scrub:.2,onUpdate:i=>{const l=s.utils.clamp(-15,15,i.getVelocity()/-110);r(Math.abs(l)>.5?l:Math.sin(i.progress*Math.PI*2)*11)},onScrubComplete:()=>r(0)}}).to(a[0],{x:18,ease:"none"},0).to(a[1],{x:-22,ease:"none"},0).to(a[2],{x:14,ease:"none"},0),f(t,1.9)}},{id:"scroll-scrub-timeline",title:"Scrubbed Card Assembly",category:"scroll",plugin:"ScrollTrigger",difficulty:"Średni",duration:"1.9s",description:"Wieloelementowa karta UI składająca się krok po kroku w miarę przewijania — zsynchronizowana linią czasu scrub: 0.6.",tags:["scrub","assembly","timeline","ui"],code:`const tl = gsap.timeline({
  scrollTrigger: { trigger: track, scroller: viewport, start: 'top top', end: 'bottom bottom', scrub: 0.5 }
});
tl.fromTo('.sa-card', { scale: 0.78, rotate: -4 }, { scale: 1, rotate: 0 })
  .fromTo('.sa-chip', { x: -30, opacity: 0 }, { x: 0, opacity: 1 }, '<0.15')
  .fromTo('.sa-bar', { scaleX: 0 }, { scaleX: 1, stagger: 0.12 }, '<0.1');`,renderStage(e){e.innerHTML=`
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
        </div>`},play(e){const t=e.querySelector('[data-role="scroller"]'),o=e.querySelector('[data-role="track"]');return s.timeline({scrollTrigger:{trigger:o,scroller:t,start:"top top",end:"bottom bottom",scrub:.35}}).fromTo(e.querySelector(".sa-card"),{scale:.76,rotate:-5,opacity:.65},{scale:1,rotate:0,opacity:1,duration:.45},0).fromTo(e.querySelector(".sa-chip"),{x:-28,opacity:0},{x:0,opacity:1,duration:.25},.2).fromTo(e.querySelectorAll(".sa-bar"),{scaleX:0,transformOrigin:"left center"},{scaleX:1,stagger:.14,duration:.3},.35).fromTo(e.querySelector(".sa-cta"),{y:16,opacity:0},{y:0,opacity:1,duration:.25},.65),f(t,2)}}];s.registerPlugin(B);const ve=[{id:"flip-card-3d",title:"3D Flip Card",category:"motion",plugin:"GSAP Core",difficulty:"Łatwy",duration:"1.4s",description:"Płynny obrót dwustronnej karty w przestrzeni 3D (rotateY 180°) z subtelnym uniesieniem i zmianą rewersu.",tags:["flip","card","3d","perspective"],code:`gsap.timeline()
  .to(card, { scale: 1.06, duration: 0.2, ease: 'power2.out' })
  .to(card, { rotateY: 180, duration: 0.85, ease: 'power3.inOut' })
  .to(card, { scale: 1, duration: 0.25, ease: 'power2.out' }, '-=0.25');`,renderStage(e){e.innerHTML=`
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
        </div>`},play(e){const t=e.querySelector('[data-role="card"]'),a=(Number(s.getProperty(t,"rotationY"))||0)>=90?0:180;return s.timeline().to(t,{scale:1.08,duration:.2,ease:"power2.out"}).to(t,{rotationY:a,duration:.8,ease:"power3.inOut"}).to(t,{scale:1,duration:.25,ease:"power2.out"},"-=0.2")}},{id:"flip-layout-shuffle",title:"FLIP Grid Shuffle",category:"motion",plugin:"Flip",difficulty:"Średni",duration:"0.9s",description:"Oficjalny plugin GSAP Flip zapamiętuje pozycje kafelków, przetasowuje je w DOM i płynnie animuje zmianę układu.",tags:["flip","layout","shuffle","grid"],code:`const tiles = gsap.utils.toArray(container.children);
const state = Flip.getState(tiles);
for (let i = tiles.length - 1; i > 0; i--) {
  const j = (i + 1) % tiles.length;
  container.appendChild(tiles[j]);
}
Flip.from(state, { duration: 0.75, ease: 'power3.inOut', stagger: 0.04, absolute: true });`,renderStage(e){e.innerHTML=`
        <div class="d-flipgrid" data-role="grid">
          <div class="fg-tile fg-a">A</div>
          <div class="fg-tile fg-b">B</div>
          <div class="fg-tile fg-c">C</div>
          <div class="fg-tile fg-d">D</div>
        </div>`},play(e){const t=e.querySelector('[data-role="grid"]'),o=s.utils.toArray(t.children),a=B.getState(o);return t.appendChild(o[0]),t.insertBefore(o[o.length-1],t.firstChild),B.from(a,{duration:.78,ease:"power3.inOut",stagger:.045,scale:!0})}},{id:"elastic-accordion",title:"Morphing Accordion",category:"motion",plugin:"GSAP Core",difficulty:"Łatwy",duration:"1.3s",description:"Płynne rozwijanie i zwijanie paneli akordeonu z rotacją wskaźnika i kaskadowym odsłanianiem treści.",tags:["accordion","height","ui","panel"],code:`gsap.timeline()
  .to(body1, { height: 'auto', opacity: 1, duration: 0.45, ease: 'power3.out' })
  .to(chev1, { rotation: 180, duration: 0.35 }, '<')
  .to(body1, { height: 0, opacity: 0, duration: 0.4, ease: 'power2.in' }, '+=0.35')
  .to(body2, { height: 'auto', opacity: 1, duration: 0.45, ease: 'power3.out' }, '<0.1');`,renderStage(e){e.innerHTML=`
        <div class="d-acc">
          <div class="acc-item" data-i="0">
            <div class="acc-head"><span>Timeline Control</span><em>▾</em></div>
            <div class="acc-body"><p>Precyzyjne sekwencjonowanie i etykiety.</p></div>
          </div>
          <div class="acc-item" data-i="1">
            <div class="acc-head"><span>Zero Layout Thrash</span><em>▾</em></div>
            <div class="acc-body"><p>Akceleracja GPU dla transform i opacity.</p></div>
          </div>
        </div>`},play(e){const t=e.querySelectorAll(".acc-item"),o=t[0].querySelector(".acc-body"),a=t[1].querySelector(".acc-body"),r=t[0].querySelector("em"),n=t[1].querySelector("em");return s.set([o,a],{height:0,opacity:0}),s.set([r,n],{rotation:0}),s.timeline().to(o,{height:42,opacity:1,duration:.45,ease:"power3.out"}).to(r,{rotation:180,duration:.3},"<").to(o,{height:0,opacity:0,duration:.35,ease:"power2.in"},"+=0.25").to(r,{rotation:0,duration:.3},"<").to(a,{height:42,opacity:1,duration:.45,ease:"power3.out"},"<0.1").to(n,{rotation:180,duration:.3},"<")}},{id:"shared-tab-indicator",title:"Sliding Pill Indicator",category:"motion",plugin:"GSAP Core",difficulty:"Łatwy",duration:"1.6s",description:"Płynący wskaźnik aktywnej zakładki dopasowujący pozycję x i szerokość w oparciu o rzeczywiste wymiary przycisku.",tags:["tabs","indicator","pill","navigation"],code:`const moveTo = (tab) => {
  gsap.to(pill, {
    x: tab.offsetLeft,
    width: tab.offsetWidth,
    duration: 0.45,
    ease: 'elastic.out(1, 0.72)'
  });
};`,renderStage(e){e.innerHTML=`
        <div class="d-tabs-wrap">
          <div class="d-tabs" data-role="tabs">
            <span class="d-tab-pill" data-role="pill"></span>
            <button type="button" class="d-tab is-active">Design</button>
            <button type="button" class="d-tab">Code</button>
            <button type="button" class="d-tab">FX</button>
            <button type="button" class="d-tab">Ship</button>
          </div>
          <div class="d-tab-note" data-role="note">Aktywna zakładka: Design</div>
        </div>`;const t=e.querySelectorAll(".d-tab"),o=e.querySelector('[data-role="pill"]'),a=e.querySelector('[data-role="note"]');t.forEach(r=>{r.addEventListener("click",()=>{t.forEach(n=>n.classList.remove("is-active")),r.classList.add("is-active"),a.textContent=`Aktywna zakładka: ${r.textContent}`,s.to(o,{x:r.offsetLeft,width:r.offsetWidth,duration:.45,ease:"elastic.out(1, 0.72)"})})})},play(e){const t=e.querySelectorAll(".d-tab"),o=e.querySelector('[data-role="pill"]'),a=e.querySelector('[data-role="note"]'),r=s.timeline(),n=i=>{t.forEach((l,d)=>l.classList.toggle("is-active",d===i)),a.textContent=`Aktywna zakładka: ${t[i].textContent}`};return t.forEach((i,l)=>{r.to(o,{x:i.offsetLeft||l*54,width:i.offsetWidth||50,duration:.4,ease:"elastic.out(1, 0.75)",onStart:()=>n(l)},l*.42)}),r}},{id:"floating-orbital-ui",title:"Orbital Float System",category:"motion",plugin:"GSAP Core",difficulty:"Średni",duration:"∞ (pętla)",description:"Wielowarstwowy układ orbitalny z niezależnymi satelitami krążącymi wokół rdzenia i subtelnym oddechem skali.",tags:["orbit","float","loop","hero"],code:`gsap.to('.orb-ring-a', { rotation: 360, duration: 8, repeat: -1, ease: 'none' });
gsap.to('.orb-ring-b', { rotation: -360, duration: 12, repeat: -1, ease: 'none' });
gsap.to('.orb-core', { scale: 1.12, duration: 1.2, repeat: -1, yoyo: true, ease: 'sine.inOut' });`,renderStage(e){e.innerHTML=`
        <div class="d-orbit">
          <div class="orb-ring orb-ring-a"><span></span></div>
          <div class="orb-ring orb-ring-b"><span></span></div>
          <div class="orb-core">GSAP</div>
        </div>`},play(e){const t=s.timeline();return s.to(e.querySelector(".orb-ring-a"),{rotation:360,duration:6.5,repeat:-1,ease:"none"}),s.to(e.querySelector(".orb-ring-b"),{rotation:-360,duration:10,repeat:-1,ease:"none"}),t.fromTo(e.querySelector(".orb-core"),{scale:.94},{scale:1.1,duration:1.1,repeat:-1,yoyo:!0,ease:"sine.inOut"}),t}},{id:"perspective-stack-deck",title:"Perspective Card Deck",category:"motion",plugin:"GSAP Core",difficulty:"Średni",duration:"1.5s",description:"Kaskadowy stos 3 kart rozkładany w wachlarz z głębią, obrotem i efektem tasowania przedniej karty na koniec.",tags:["deck","cards","fan","stack"],code:`const tl = gsap.timeline();
tl.to(cards, {
  x: (i) => (i - 1) * 44,
  rotation: (i) => (i - 1) * 9,
  y: (i) => Math.abs(i - 1) * 8,
  duration: 0.55,
  stagger: 0.06,
  ease: 'back.out(1.4)'
}).to(cards, { x: 0, rotation: 0, y: (i) => i * -6, duration: 0.5, ease: 'power3.inOut' }, '+=0.35');`,renderStage(e){e.innerHTML=`
        <div class="d-deck">
          <div class="dk-card dk-1"><span>01</span><strong>BASE</strong></div>
          <div class="dk-card dk-2"><span>02</span><strong>FLOW</strong></div>
          <div class="dk-card dk-3"><span>03</span><strong>PEAK</strong></div>
        </div>`},play(e){const t=e.querySelectorAll(".dk-card");return s.timeline().to(t,{x:o=>(o-1)*46,rotation:o=>(o-1)*10,y:o=>Math.abs(o-1)*8,duration:.55,stagger:.06,ease:"back.out(1.5)"}).to(t,{x:0,rotation:0,y:o=>(o-1)*-6,duration:.5,stagger:.04,ease:"power3.inOut"},"+=0.3")}}];let Q=0;function G(e="g"){return Q+=1,`${e}-${Q}`}function k(e="aurora",t=""){const o=G("art"),a={aurora:["#0f172a","#0ea5e9","#a3e635","#f472b6"],solar:["#1c1108","#f97316","#facc15","#fb7185"],cyber:["#0b0820","#7c3aed","#22d3ee","#f43f5e"],emerald:["#052019","#10b981","#2dd4bf","#fde047"],mono:["#0d0f14","#64748b","#e2e8f0","#38bdf8"]},[r,n,i,l]=a[e]||a.aurora,d=t?`filter="url(#${t})"`:"";return`<svg class="art-svg" viewBox="0 0 420 240" width="420" height="240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="${o}-bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${r}"/>
        <stop offset="100%" stop-color="${n}" stop-opacity="0.45"/>
      </linearGradient>
      <radialGradient id="${o}-sun" cx="68%" cy="34%" r="48%">
        <stop offset="0%" stop-color="${i}" stop-opacity="0.95"/>
        <stop offset="48%" stop-color="${l}" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="${r}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${o}-ridge" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${n}" stop-opacity="0.85"/>
        <stop offset="100%" stop-color="${r}" stop-opacity="1"/>
      </linearGradient>
    </defs>
    <g ${d}>
      <rect width="420" height="240" fill="url(#${o}-bg)"/>
      <circle cx="285" cy="82" r="92" fill="url(#${o}-sun)"/>
      <circle cx="285" cy="82" r="34" fill="${i}" opacity="0.92"/>
      <path d="M0 165 Q95 108 190 152 T420 130 L420 240 L0 240 Z" fill="url(#${o}-ridge)" opacity="0.65"/>
      <path d="M0 190 Q130 136 250 184 T420 162 L420 240 L0 240 Z" fill="${r}" opacity="0.88"/>
      <path d="M0 212 Q160 176 310 210 T420 198 L420 240 L0 240 Z" fill="${n}" opacity="0.25"/>
      <g stroke="${i}" stroke-opacity="0.32" stroke-width="1">
        <line x1="28" y1="36" x2="112" y2="36"/>
        <line x1="28" y1="46" x2="78" y2="46"/>
      </g>
      <circle cx="48" cy="196" r="3" fill="${i}"/>
      <circle cx="62" cy="196" r="3" fill="${l}" opacity="0.7"/>
      <circle cx="76" cy="196" r="3" fill="${n}" opacity="0.6"/>
      <text x="28" y="218" fill="#ffffff" fill-opacity="0.78" font-family="monospace" font-size="10" letter-spacing="2">GSAP LAB // 2027</text>
    </g>
  </svg>`}s.registerPlugin(re,ie,ne);const S=["M60 12 L106 38 L106 82 L60 108 L14 82 L14 38 Z","M60 8 L74 44 L112 46 L82 70 L92 108 L60 86 L28 108 L38 70 L8 46 L46 44 Z","M60 10 L110 60 L60 110 L10 60 Z","M60 12 C94 12 108 32 108 60 C108 88 94 108 60 108 C26 108 12 88 12 60 C12 32 26 12 60 12 Z"],he=[{id:"svg-path-draw",title:"SVG Stroke Draw",category:"svg",plugin:"DrawSVGPlugin",difficulty:"Łatwy",duration:"1.6s",description:"Oficjalny DrawSVGPlugin rysuje geometryczny znak wektorowy kreska po kresce, a następnie wypełnia go akcentem.",tags:["svg","draw","stroke","logo"],code:`const tl = gsap.timeline();
tl.fromTo('.ds-path',
  { drawSVG: '0%' },
  { drawSVG: '100%', duration: 1.1, stagger: 0.16, ease: 'power2.inOut' }
).to('.ds-fill', { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, '-=0.25');`,renderStage(e){e.innerHTML=`
        <div class="d-svg-center">
          <svg viewBox="0 0 180 120" width="176" height="118" fill="none">
            <rect class="ds-path" x="18" y="14" width="144" height="92" rx="18" stroke="var(--accent)" stroke-width="3"/>
            <path class="ds-path" d="M42 78 L72 38 L98 68 L120 46 L142 78" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
            <circle class="ds-fill" cx="120" cy="46" r="7" fill="var(--accent)" opacity="0"/>
          </svg>
        </div>`},play(e){const t=e.querySelectorAll(".ds-path"),o=e.querySelector(".ds-fill");return s.timeline().fromTo(t,{drawSVG:"0%"},{drawSVG:"100%",duration:1.05,stagger:.18,ease:"power2.inOut"}).fromTo(o,{opacity:0,scale:0,transformOrigin:"center center"},{opacity:1,scale:1,duration:.4,ease:"back.out(2)"},"-=0.25")}},{id:"svg-shape-morph",title:"SVG Shape Morph",category:"svg",plugin:"MorphSVGPlugin",difficulty:"Zaawansowany",duration:"2.4s",description:"Prawdziwy MorphSVGPlugin przekształca ścieżkę wektorową między heksagonem, gwiazdą, diamentem i kołem.",tags:["svg","morph","shape","vector"],code:`gsap.timeline({ repeat: 0 })
  .to(path, { morphSVG: starPath, fill: 'var(--accent)', duration: 0.7, ease: 'power2.inOut' })
  .to(path, { morphSVG: diamondPath, duration: 0.65, ease: 'power2.inOut' })
  .to(path, { morphSVG: circlePath, duration: 0.65, ease: 'power2.inOut' })
  .to(path, { morphSVG: hexPath, duration: 0.65, ease: 'elastic.out(1, 0.7)' });`,renderStage(e){e.innerHTML=`
        <div class="d-svg-center">
          <svg viewBox="0 0 120 120" width="124" height="124">
            <path class="dm-shape" d="${S[0]}" fill="var(--accent)" fill-opacity="0.88" stroke="currentColor" stroke-opacity="0.35" stroke-width="2"/>
          </svg>
        </div>`},play(e){const t=e.querySelector(".dm-shape");return s.timeline().to(t,{morphSVG:S[1],rotation:45,transformOrigin:"50% 50%",duration:.68,ease:"power2.inOut"}).to(t,{morphSVG:S[2],rotation:90,duration:.62,ease:"power2.inOut"}).to(t,{morphSVG:S[3],rotation:180,duration:.6,ease:"power2.inOut"}).to(t,{morphSVG:S[0],rotation:0,duration:.65,ease:"elastic.out(1, 0.75)"})}},{id:"svg-motion-path",title:"SVG Motion Path",category:"svg",plugin:"MotionPathPlugin",difficulty:"Średni",duration:"1.9s",description:"Obiekt podąża po krzywej Béziera z automatyczną rotacją styczną do toru dzięki MotionPathPlugin.",tags:["svg","motion-path","bezier","autoRotate"],code:`gsap.to(rocket, {
  duration: 1.8,
  ease: 'power1.inOut',
  motionPath: {
    path: rail,
    align: rail,
    autoRotate: true,
    alignOrigin: [0.5, 0.5]
  }
});`,renderStage(e){const t=G("mp");e.innerHTML=`
        <div class="d-svg-center">
          <svg viewBox="0 0 260 120" width="250" height="116" fill="none">
            <path id="${t}" class="mp-rail" d="M22 92 C78 14, 152 14, 190 66 C210 92, 232 76, 240 28" stroke="currentColor" stroke-opacity="0.28" stroke-width="2" stroke-dasharray="5 5"/>
            <g class="mp-node" transform="translate(22 92)">
              <polygon points="-9,-6 11,0 -9,6 -5,0" fill="var(--accent)"/>
            </g>
          </svg>
        </div>`,e.dataset.pathId=t},play(e){const t=e.querySelector(".mp-rail"),o=e.querySelector(".mp-node");return s.timeline().fromTo(o,{x:0,y:0},{duration:1.75,ease:"power1.inOut",motionPath:{path:t,align:t,autoRotate:!0,alignOrigin:[.5,.5]}})}},{id:"svg-liquid-wave",title:"Animated Wave Curve",category:"svg",plugin:"MorphSVGPlugin",difficulty:"Średni",duration:"∞ (pętla)",description:"Harmoniczna fala SVG płynnie morfująca między trzema profilami wysokości i fazy z użyciem MorphSVGPlugin.",tags:["svg","wave","liquid","loop"],code:`const tl = gsap.timeline({ repeat: -1, yoyo: true });
tl.to('.lw-front', { morphSVG: waveB, duration: 1.4, ease: 'sine.inOut' })
  .to('.lw-back', { morphSVG: waveBackB, duration: 1.7, ease: 'sine.inOut' }, 0);`,renderStage(e){e.innerHTML=`
        <div class="d-svg-center d-svg-full">
          <svg viewBox="0 0 320 120" width="320" height="120" preserveAspectRatio="none">
            <path class="lw-back" d="M0 68 Q80 30 160 66 T320 58 L320 120 L0 120 Z" fill="var(--accent)" fill-opacity="0.24"/>
            <path class="lw-front" d="M0 78 Q80 108 160 72 T320 82 L320 120 L0 120 Z" fill="var(--accent)" fill-opacity="0.68"/>
          </svg>
        </div>`},play(e){const t=e.querySelector(".lw-front"),o=e.querySelector(".lw-back");return s.timeline({repeat:-1,yoyo:!0}).to(t,{morphSVG:"M0 72 Q80 28 160 80 T320 62 L320 120 L0 120 Z",duration:1.35,ease:"sine.inOut"},0).to(o,{morphSVG:"M0 58 Q80 102 160 48 T320 76 L320 120 L0 120 Z",duration:1.65,ease:"sine.inOut"},0)}},{id:"svg-radial-gauge",title:"Radial Telemetry Gauge",category:"svg",plugin:"DrawSVGPlugin",difficulty:"Średni",duration:"1.5s",description:"Zegar telemetryczny z rysowaniem łuku DrawSVGPlugin, obrotem wskazówki i zsynchronizowanym licznikiem FPS.",tags:["svg","gauge","counter","dashboard"],code:`const val = { n: 0 };
gsap.timeline()
  .fromTo(arc, { drawSVG: '0%' }, { drawSVG: '84%', duration: 1.25, ease: 'power3.out' }, 0)
  .fromTo(needle, { rotation: -90 }, { rotation: 62, duration: 1.35, ease: 'elastic.out(1, 0.65)' }, 0)
  .to(val, { n: 120, duration: 1.25, onUpdate: () => label.textContent = Math.round(val.n) + ' Hz' }, 0);`,renderStage(e){e.innerHTML=`
        <div class="d-svg-center d-gauge">
          <svg viewBox="0 0 180 116" width="180" height="116" fill="none">
            <path d="M24 96 A66 66 0 0 1 156 96" stroke="currentColor" stroke-opacity="0.18" stroke-width="11" stroke-linecap="round"/>
            <path class="dg-arc" d="M24 96 A66 66 0 0 1 156 96" stroke="var(--accent)" stroke-width="11" stroke-linecap="round"/>
            <g class="dg-needle" style="transform-origin: 90px 96px;">
              <line x1="90" y1="96" x2="90" y2="42" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
              <circle cx="90" cy="96" r="6" fill="var(--accent)"/>
            </g>
          </svg>
          <span class="dg-val">0 Hz</span>
        </div>`},play(e){const t=e.querySelector(".dg-arc"),o=e.querySelector(".dg-needle"),a=e.querySelector(".dg-val"),r={n:0};return s.timeline().fromTo(t,{drawSVG:"0%"},{drawSVG:"84%",duration:1.25,ease:"power3.out"},0).fromTo(o,{rotation:-90,transformOrigin:"90px 96px"},{rotation:62,duration:1.35,ease:"elastic.out(1, 0.65)"},0).to(r,{n:120,duration:1.25,ease:"power3.out",onUpdate:()=>{a.textContent=`${Math.round(r.n)} Hz`}},0)}},{id:"svg-blob-organic",title:"Organic Liquid Blob",category:"svg",plugin:"MorphSVGPlugin",difficulty:"Średni",duration:"∞ (pętla)",description:"Organiczna forma SVG zmieniająca kontur między 3 kształtami przy jednoczesnym delikatnym pulsowaniu i obrocie.",tags:["svg","blob","organic","morph"],code:`gsap.timeline({ repeat: -1 })
  .to(blob, { morphSVG: blobB, duration: 1.4, ease: 'sine.inOut' })
  .to(blob, { morphSVG: blobC, duration: 1.4, ease: 'sine.inOut' })
  .to(blob, { morphSVG: blobA, duration: 1.4, ease: 'sine.inOut' });`,renderStage(e){const t=G("blob");e.innerHTML=`
        <div class="d-svg-center">
          <svg viewBox="0 0 140 140" width="132" height="132">
            <defs>
              <radialGradient id="${t}" cx="35%" cy="35%" r="70%">
                <stop offset="0%" stop-color="#ffffff" stop-opacity="0.7"/>
                <stop offset="42%" stop-color="var(--accent)"/>
                <stop offset="100%" stop-color="var(--accent-2, var(--accent))" stop-opacity="0.5"/>
              </radialGradient>
            </defs>
            <path class="db-blob" d="M70,18 C100,18 122,40 120,70 C118,100 94,122 68,120 C40,118 18,98 20,70 C22,40 42,18 70,18 Z" fill="url(#${t})"/>
          </svg>
        </div>`},play(e){const t=e.querySelector(".db-blob");return s.to(t,{rotation:360,transformOrigin:"50% 50%",duration:12,repeat:-1,ease:"none"}),s.timeline({repeat:-1}).to(t,{morphSVG:"M68,12 C108,26 128,48 112,84 C98,116 74,128 46,112 C18,96 14,62 34,34 C46,18 54,8 68,12 Z",duration:1.35,ease:"sine.inOut"}).to(t,{morphSVG:"M78,20 C114,22 126,64 114,92 C100,122 58,126 32,102 C10,80 18,40 46,24 C58,18 66,20 78,20 Z",duration:1.35,ease:"sine.inOut"}).to(t,{morphSVG:"M70,18 C100,18 122,40 120,70 C118,100 94,122 68,120 C40,118 18,98 20,70 C22,40 42,18 70,18 Z",duration:1.35,ease:"sine.inOut"})}}],we=[{id:"magnetic-button",title:"Magnetic Button",category:"buttons",plugin:"GSAP quickTo",difficulty:"Średni",duration:"interakcja / 1.6s",description:"Przycisk przyciągany do kursora za pomocą gsap.quickTo z paralaksą wewnętrznej etykiety. Działa na hover i automatycznie przy kliknięciu Play.",tags:["magnetic","button","quickTo","cursor"],code:`const xTo = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3.out' });
const yTo = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3.out' });
zone.addEventListener('pointermove', (e) => {
  const r = zone.getBoundingClientRect();
  xTo((e.clientX - r.left - r.width / 2) * 0.35);
  yTo((e.clientY - r.top - r.height / 2) * 0.35);
});
zone.addEventListener('pointerleave', () => { xTo(0); yTo(0); });`,renderStage(e){e.innerHTML=`
        <div class="d-interactive" data-role="zone">
          <button type="button" class="d-mag-btn" data-role="btn"><span>Przesuń kursor</span></button>
        </div>`;const t=e.querySelector('[data-role="zone"]'),o=e.querySelector('[data-role="btn"]'),a=o.querySelector("span"),r=s.quickTo(o,"x",{duration:.38,ease:"power3.out"}),n=s.quickTo(o,"y",{duration:.38,ease:"power3.out"}),i=s.quickTo(a,"x",{duration:.38,ease:"power3.out"}),l=s.quickTo(a,"y",{duration:.38,ease:"power3.out"});t.addEventListener("pointermove",d=>{const u=t.getBoundingClientRect(),p=(d.clientX-u.left-u.width/2)*.38,y=(d.clientY-u.top-u.height/2)*.38;r(p),n(y),i(p*.32),l(y*.32)}),t.addEventListener("pointerleave",()=>{r(0),n(0),i(0),l(0)})},play(e){const t=e.querySelector('[data-role="btn"]'),o=t.querySelector("span");return s.timeline().to(t,{x:34,y:-14,duration:.35,ease:"power2.out"}).to(o,{x:9,y:-4,duration:.35,ease:"power2.out"},"<").to(t,{x:-32,y:12,duration:.42,ease:"power2.inOut"}).to(o,{x:-8,y:4,duration:.42,ease:"power2.inOut"},"<").to([t,o],{x:0,y:0,duration:.65,ease:"elastic.out(1, 0.5)"})}},{id:"cursor-spotlight",title:"Cursor Spotlight Card",category:"buttons",plugin:"GSAP quickTo",difficulty:"Łatwy",duration:"interakcja / 1.8s",description:"Dynamiczny reflektor podążający za kursorem za pomocą gsap.quickTo i zmiennych CSS. Play prezentuje pełny przelot światła.",tags:["spotlight","cursor","glow","card"],code:`const sx = gsap.quickTo(spot, 'x', { duration: 0.25, ease: 'power3.out' });
const sy = gsap.quickTo(spot, 'y', { duration: 0.25, ease: 'power3.out' });
card.addEventListener('pointermove', (e) => {
  const r = card.getBoundingClientRect();
  sx(e.clientX - r.left); sy(e.clientY - r.top);
});`,renderStage(e){e.innerHTML=`
        <div class="d-spotlight-card" data-role="card">
          <div class="d-spot-glow" data-role="spot"></div>
          <div class="d-spot-content">
            <small>CURSOR TRACK</small>
            <strong>Spotlight Surface</strong>
          </div>
        </div>`;const t=e.querySelector('[data-role="card"]'),o=e.querySelector('[data-role="spot"]'),a=s.quickTo(o,"x",{duration:.28,ease:"power3.out"}),r=s.quickTo(o,"y",{duration:.28,ease:"power3.out"});t.addEventListener("pointermove",n=>{const i=t.getBoundingClientRect();a(n.clientX-i.left),r(n.clientY-i.top)})},play(e){const t=e.querySelector('[data-role="spot"]'),o=e.querySelector('[data-role="card"]'),a=o.clientWidth||240,r=o.clientHeight||130;return s.timeline().fromTo(t,{x:a*.15,y:r*.2,opacity:.9},{x:a*.85,y:r*.35,duration:.65,ease:"sine.inOut"}).to(t,{x:a*.3,y:r*.8,duration:.65,ease:"sine.inOut"}).to(t,{x:a*.5,y:r*.5,duration:.55,ease:"power2.out"})}},{id:"cursor-trail-particles",title:"Cursor Comet Trail",category:"buttons",plugin:"GSAP quickTo",difficulty:"Średni",duration:"1.9s",description:"8 połączonych kulek tworzących ogon komety goniący kursor dzięki łańcuchowi opóźnień gsap.quickTo. Na Play leci po ósemce.",tags:["cursor","trail","particles","smooth"],code:`dots.forEach((dot, i) => {
  const xTo = gsap.quickTo(dot, 'x', { duration: 0.12 + i * 0.05, ease: 'power3.out' });
  const yTo = gsap.quickTo(dot, 'y', { duration: 0.12 + i * 0.05, ease: 'power3.out' });
  zone.addEventListener('pointermove', (e) => { xTo(x); yTo(y); });
});`,renderStage(e){const t=Array.from({length:8},(n,i)=>{const l=Math.max(6,20-i*1.8);return`<span class="d-trail-dot" style="width:${l}px;height:${l}px;opacity:${1-i*.1}"></span>`}).join("");e.innerHTML=`<div class="d-trail-zone" data-role="zone">${t}<span class="d-trail-hint">ruch kursora / Play</span></div>`;const o=e.querySelector('[data-role="zone"]'),r=[...e.querySelectorAll(".d-trail-dot")].map((n,i)=>({x:s.quickTo(n,"x",{duration:.1+i*.055,ease:"power3.out"}),y:s.quickTo(n,"y",{duration:.1+i*.055,ease:"power3.out"})}));o.addEventListener("pointermove",n=>{const i=o.getBoundingClientRect(),l=n.clientX-i.left-i.width/2,d=n.clientY-i.top-i.height/2;r.forEach(u=>{u.x(l),u.y(d)})})},play(e){const t=e.querySelectorAll(".d-trail-dot"),o={t:0};return s.to(o,{t:Math.PI*2,duration:1.9,ease:"none",onUpdate:()=>{t.forEach((a,r)=>{const n=o.t-r*.16;s.set(a,{x:Math.sin(n)*82,y:Math.sin(n*2)*32})})}})}},{id:"ripple-burst-button",title:"Liquid Ripple CTA",category:"buttons",plugin:"GSAP Core",difficulty:"Łatwy",duration:"1.1s",description:"Przycisk CTA z rozlewającą się falą koloru spod punktu kliknięcia, subtelnym ugięciem (scale 0.95) i wysuwającą się strzałką.",tags:["button","ripple","cta","click"],code:`gsap.timeline()
  .fromTo(btn, { scale: 0.95 }, { scale: 1, duration: 0.4, ease: 'back.out(2)' }, 0)
  .fromTo(wave, { scale: 0, opacity: 0.9 }, { scale: 4.5, opacity: 0, duration: 0.75, ease: 'power2.out' }, 0)
  .fromTo(arrow, { x: 0 }, { x: 6, duration: 0.25, yoyo: true, repeat: 1 }, 0.05);`,renderStage(e){e.innerHTML=`
        <div class="d-interactive">
          <button type="button" class="d-ripple-btn" data-role="btn">
            <span class="d-ripple-wave" data-role="wave"></span>
            <span class="d-ripple-text">Launch Lab</span>
            <span class="d-ripple-arrow" data-role="arrow">→</span>
          </button>
        </div>`;const t=e.querySelector('[data-role="btn"]'),o=e.querySelector('[data-role="wave"]'),a=e.querySelector('[data-role="arrow"]');t.addEventListener("click",()=>{s.fromTo(t,{scale:.94},{scale:1,duration:.35,ease:"back.out(2)"}),s.fromTo(o,{scale:0,opacity:.85},{scale:4.6,opacity:0,duration:.75,ease:"power2.out"}),s.fromTo(a,{x:0},{x:7,duration:.2,yoyo:!0,repeat:1})})},play(e){const t=e.querySelector('[data-role="btn"]'),o=e.querySelector('[data-role="wave"]'),a=e.querySelector('[data-role="arrow"]');return s.timeline().fromTo(t,{scale:.93},{scale:1,duration:.4,ease:"back.out(2)"},0).fromTo(o,{scale:0,opacity:.9},{scale:4.8,opacity:0,duration:.82,ease:"power2.out"},0).fromTo(a,{x:0},{x:8,duration:.22,yoyo:!0,repeat:1,ease:"power2.inOut"},.08)}},{id:"corner-bracket-hover",title:"Targeting Reticle Button",category:"buttons",plugin:"GSAP Core",difficulty:"Łatwy",duration:"1.3s",description:"Narożne celowniki SVG rozszerzają się na zewnątrz z jednoczesnym przelotem promienia skanującego po etykiecie.",tags:["button","hud","reticle","scan"],code:`gsap.timeline()
  .to(corners, { x: (i) => i % 2 ? 8 : -8, y: (i) => i > 1 ? 8 : -8, duration: 0.35, ease: 'power3.out' })
  .fromTo(beam, { xPercent: -120 }, { xPercent: 220, duration: 0.65, ease: 'power2.inOut' }, 0.05)
  .to(corners, { x: 0, y: 0, duration: 0.45, ease: 'power3.inOut' }, '+=0.2');`,renderStage(e){e.innerHTML=`
        <div class="d-interactive">
          <div class="d-reticle-btn" data-role="wrap">
            <span class="rt-c rt-tl"></span><span class="rt-c rt-tr"></span>
            <span class="rt-c rt-bl"></span><span class="rt-c rt-br"></span>
            <span class="rt-beam"></span>
            <strong>LOCK TARGET</strong>
          </div>
        </div>`},play(e){const t=e.querySelectorAll(".rt-c"),o=e.querySelector(".rt-beam");return s.timeline().to(t,{x:a=>a%2?9:-9,y:a=>a>1?9:-9,duration:.32,ease:"power3.out"}).fromTo(o,{xPercent:-140},{xPercent:240,duration:.68,ease:"power2.inOut"},.05).to(t,{x:0,y:0,duration:.45,ease:"back.out(1.7)"},"+=0.15")}},{id:"gooey-dock-magnify",title:"Elastic Dock Magnifier",category:"buttons",plugin:"GSAP Core",difficulty:"Średni",duration:"1.6s",description:"Pasek ikon jak w macOS — sąsiednie elementy skalują się i unoszą płynnie zgodnie z odległością kursora lub fali Play.",tags:["dock","magnify","hover","scale"],code:`items.forEach((el, i) => {
  const dist = Math.abs(i - activeIndex);
  const scale = Math.max(1, 1.5 - dist * 0.28);
  gsap.to(el, { scale, y: -(scale - 1) * 18, duration: 0.28, ease: 'power3.out' });
});`,renderStage(e){const t=["◆","▲","●","★","■"];e.innerHTML=`
        <div class="d-interactive">
          <div class="d-dock" data-role="dock">
            ${t.map((n,i)=>`<button type="button" class="d-dock-item" data-i="${i}">${n}</button>`).join("")}
          </div>
        </div>`;const o=e.querySelector('[data-role="dock"]'),a=[...e.querySelectorAll(".d-dock-item")],r=n=>{a.forEach((i,l)=>{const d=Math.abs(l-n),u=n<0?1:Math.max(1,1.52-d*.26);s.to(i,{scale:u,y:-(u-1)*18,duration:.26,ease:"power3.out"})})};a.forEach((n,i)=>n.addEventListener("pointerenter",()=>r(i))),o.addEventListener("pointerleave",()=>r(-1))},play(e){const t=[...e.querySelectorAll(".d-dock-item")],o=s.timeline();for(let a=0;a<t.length;a+=1)o.to(t,{scale:r=>Math.max(1,1.52-Math.abs(r-a)*.26),y:r=>-(Math.max(1,1.52-Math.abs(r-a)*.26)-1)*18,duration:.24,ease:"power2.out"});return o.to(t,{scale:1,y:0,duration:.4,ease:"elastic.out(1, 0.7)"}),o}}],be=[{id:"mask-iris-reveal",title:"Circular Iris Mask Reveal",category:"image",plugin:"GSAP Core",difficulty:"Łatwy",duration:"1.4s",description:"Odsłonięcie grafiki poprzez rozszerzającą się maskę kołową clip-path: circle() połączoną z delikatnym zoomem Ken Burns.",tags:["mask","iris","clip-path","reveal"],code:`gsap.timeline()
  .fromTo(art, { clipPath: 'circle(0% at 50% 50%)', scale: 1.24 },
    { clipPath: 'circle(76% at 50% 50%)', scale: 1, duration: 1.25, ease: 'power3.inOut' });`,renderStage(e){e.innerHTML=`<div class="d-art-frame"><div class="d-art-inner">${k("aurora")}</div></div>`},play(e){const t=e.querySelector(".d-art-inner");return s.timeline().fromTo(t,{clipPath:"circle(0% at 50% 50%)",scale:1.28},{clipPath:"circle(80% at 50% 50%)",scale:1,duration:1.25,ease:"power3.inOut"})}},{id:"mask-curtain-split",title:"Diagonal Curtain Split",category:"image",plugin:"GSAP Core",difficulty:"Średni",duration:"1.3s",description:"Dwie ukośne przesłony rozsuwają się po przekątnej w przeciwnych kierunkach, odsłaniając żywą grafikę pod spodem.",tags:["curtain","split","mask","reveal"],code:`gsap.timeline()
  .fromTo(left, { xPercent: 0 }, { xPercent: -102, duration: 0.95, ease: 'power4.inOut' }, 0)
  .fromTo(right, { xPercent: 0 }, { xPercent: 102, duration: 0.95, ease: 'power4.inOut' }, 0)
  .fromTo(art, { scale: 1.18 }, { scale: 1, duration: 1.15, ease: 'power3.out' }, 0);`,renderStage(e){e.innerHTML=`
        <div class="d-art-frame">
          <div class="d-art-inner">${k("solar")}</div>
          <div class="d-curtain d-curtain--l"></div>
          <div class="d-curtain d-curtain--r"></div>
        </div>`},play(e){const t=e.querySelector(".d-curtain--l"),o=e.querySelector(".d-curtain--r"),a=e.querySelector(".d-art-inner");return s.timeline().fromTo(t,{xPercent:0},{xPercent:-105,duration:.95,ease:"power4.inOut"},0).fromTo(o,{xPercent:0},{xPercent:105,duration:.95,ease:"power4.inOut"},0).fromTo(a,{scale:1.18},{scale:1,duration:1.15,ease:"power3.out"},0)}},{id:"image-distortion-ripple",title:"SVG Displacement Distortion",category:"image",plugin:"GSAP Core + SVG Filter",difficulty:"Zaawansowany",duration:"1.8s",description:"Prawdziwy filtr SVG feTurbulence + feDisplacementMap — GSAP płynnie animuje skalę falowania i częstotliwość zakłóceń obrazu.",tags:["distortion","ripple","displacement","svg"],code:`gsap.timeline()
  .fromTo(disp, { attr: { scale: 0 } }, { attr: { scale: 36 }, duration: 0.65, ease: 'power2.in' })
  .to(turb, { attr: { baseFrequency: '0.035 0.08' }, duration: 0.65 }, 0)
  .to(disp, { attr: { scale: 0 }, duration: 0.95, ease: 'elastic.out(1, 0.5)' });`,renderStage(e){const t=G("disp");e.innerHTML=`
        <div class="d-art-frame">
          <svg class="d-filter-defs" width="0" height="0" aria-hidden="true">
            <filter id="${t}">
              <feTurbulence class="fx-turb" type="turbulence" baseFrequency="0.015 0.03" numOctaves="2" result="noise"/>
              <feDisplacementMap class="fx-disp" in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G"/>
            </filter>
          </svg>
          <div class="d-art-inner">${k("cyber",t)}</div>
        </div>`},play(e){const t=e.querySelector(".fx-turb"),o=e.querySelector(".fx-disp");return s.timeline().fromTo(o,{attr:{scale:0}},{attr:{scale:42},duration:.6,ease:"power2.in"},0).fromTo(t,{attr:{baseFrequency:"0.012 0.025"}},{attr:{baseFrequency:"0.04 0.09"},duration:.75,ease:"sine.inOut"},0).to(o,{attr:{scale:0},duration:.95,ease:"elastic.out(1, 0.55)"})}},{id:"image-slices-blind",title:"Venetian Blinds Slices",category:"image",plugin:"GSAP Core",difficulty:"Średni",duration:"1.3s",description:"Obraz pocięty na 6 pionowych pasów clip-path — każdy wchodzi z lekkim przesunięciem w osi Y i rosnącym opóźnieniem.",tags:["slices","blinds","stagger","image"],code:`gsap.fromTo(slices,
  { yPercent: (i) => (i % 2 ? -105 : 105), opacity: 0 },
  { yPercent: 0, opacity: 1, duration: 0.8, stagger: 0.08, ease: 'power4.out' }
);`,renderStage(e){const t=k("emerald"),o=6,a=Array.from({length:o},(r,n)=>{const i=n*100/o;return`<div class="d-slice" style="clip-path:inset(0 ${100-(n+1)*100/o}% 0 ${i}%);">${t}</div>`}).join("");e.innerHTML=`<div class="d-art-frame d-slices-wrap">${a}</div>`},play(e){const t=e.querySelectorAll(".d-slice");return s.fromTo(t,{yPercent:o=>o%2?-105:105,opacity:.15},{yPercent:0,opacity:1,duration:.78,stagger:.075,ease:"power4.out"})}},{id:"image-rgb-glitch",title:"Chromatic Split Glitch",category:"image",plugin:"GSAP Core",difficulty:"Średni",duration:"1.1s",description:"Krótka sekwencja rozwarstwienia kanałów koloru i skokowego przesunięcia poziomych klatek bez ciągłego migotania.",tags:["glitch","rgb","chromatic","fx"],code:`gsap.timeline()
  .to(red, { x: -12, opacity: 0.75, duration: 0.08 })
  .to(cyan, { x: 12, opacity: 0.75, duration: 0.08 }, '<')
  .to(main, { skewX: 6, duration: 0.06 }, '<')
  .to([red, cyan], { x: (i) => i ? -8 : 8, duration: 0.09 })
  .to([red, cyan], { x: 0, opacity: 0, duration: 0.18 })
  .to(main, { skewX: 0, duration: 0.16 }, '<');`,renderStage(e){const t=k("mono");e.innerHTML=`
        <div class="d-art-frame d-glitch-wrap">
          <div class="d-glitch-layer d-glitch-r">${t}</div>
          <div class="d-glitch-layer d-glitch-c">${t}</div>
          <div class="d-glitch-layer d-glitch-main">${t}</div>
          <div class="d-glitch-scan"></div>
        </div>`},play(e){const t=e.querySelector(".d-glitch-r"),o=e.querySelector(".d-glitch-c"),a=e.querySelector(".d-glitch-main"),r=e.querySelector(".d-glitch-scan");return s.timeline().to(t,{x:-14,y:2,opacity:.8,duration:.08},0).to(o,{x:14,y:-2,opacity:.8,duration:.08},0).to(a,{skewX:7,duration:.07},0).fromTo(r,{yPercent:-100,opacity:.9},{yPercent:220,opacity:0,duration:.55,ease:"none"},0).to(t,{x:10,duration:.08},.12).to(o,{x:-10,duration:.08},.12).to(a,{skewX:-4,duration:.07},.12).to([t,o],{x:0,y:0,opacity:0,duration:.22,ease:"power3.out"},.26).to(a,{skewX:0,duration:.22,ease:"power3.out"},.26)}}],ke=[{id:"stagger-grid-wave",title:"2D Grid Ripple Stagger",category:"stagger",plugin:"GSAP Stagger",difficulty:"Łatwy",duration:"1.6s",description:'Macierz 5×4 kafelków pulsuje falą rozchodzącą się koncentrycznie od środka dzięki stagger: { grid: [4,5], from: "center" }.',tags:["stagger","grid","ripple","matrix"],code:`gsap.fromTo('.gw-tile',
  { scale: 1, backgroundColor: 'var(--surface-3)' },
  {
    scale: 0.35, borderRadius: '50%', backgroundColor: 'var(--accent)',
    duration: 0.48, yoyo: true, repeat: 1, ease: 'power2.inOut',
    stagger: { amount: 0.72, grid: [4, 5], from: 'center' }
  }
);`,renderStage(e){const t=Array.from({length:20},()=>'<span class="gw-tile"></span>').join("");e.innerHTML=`<div class="d-grid-wave">${t}</div>`},play(e){const t=e.querySelectorAll(".gw-tile");return s.fromTo(t,{scale:1,opacity:.75},{scale:.38,borderRadius:"50%",opacity:1,backgroundColor:"var(--accent)",duration:.42,yoyo:!0,repeat:1,ease:"power2.inOut",stagger:{amount:.65,grid:[4,5],from:"center"}})}},{id:"stagger-domino-fall",title:"Domino Chain Reaction",category:"stagger",plugin:"GSAP Stagger",difficulty:"Łatwy",duration:"1.5s",description:'Sekwencja 9 pionowych bloków przewracających się jak klocki domina względem dolnej krawędzi transformOrigin: "bottom center".',tags:["stagger","domino","chain","rotation"],code:`gsap.timeline()
  .fromTo('.dm-bar', { rotation: 0 }, {
    rotation: (i) => (i === 8 ? 82 : 66),
    transformOrigin: 'bottom center',
    duration: 0.38, stagger: 0.085, ease: 'power2.in'
  })
  .to('.dm-bar', { rotation: 0, duration: 0.55, stagger: { each: 0.04, from: 'end' }, ease: 'elastic.out(1, 0.7)' }, '+=0.2');`,renderStage(e){const t=Array.from({length:9},(o,a)=>`<span class="dm-bar" style="height:${46+a%3*10}px"></span>`).join("");e.innerHTML=`<div class="d-domino">${t}</div>`},play(e){const t=e.querySelectorAll(".dm-bar");return s.timeline().fromTo(t,{rotation:0},{rotation:o=>o===t.length-1?82:62,transformOrigin:"bottom center",duration:.35,stagger:.08,ease:"power2.in"}).to(t,{rotation:0,duration:.55,stagger:{each:.035,from:"end"},ease:"elastic.out(1, 0.7)"},"+=0.18")}},{id:"cinematic-intro-mini",title:"Mini Cinematic Intro",category:"stagger",plugin:"GSAP Timeline",difficulty:"Średni",duration:"1.9s",description:"Filmowa czołówka w miniaturze: rozchylenie pasów letterbox, puls emblematu, wejście tytułu oraz błysk światła.",tags:["intro","cinematic","letterbox","timeline"],code:`gsap.timeline()
  .fromTo(bars, { scaleY: 1 }, { scaleY: 0.25, duration: 0.6, ease: 'power4.inOut' })
  .fromTo(title, { letterSpacing: '0.45em', opacity: 0 }, { letterSpacing: '0.14em', opacity: 1, duration: 0.8, ease: 'power3.out' }, 0.25)
  .fromTo(sweep, { xPercent: -120 }, { xPercent: 220, duration: 0.8, ease: 'power2.inOut' }, 0.55);`,renderStage(e){e.innerHTML=`
        <div class="d-cinema">
          <div class="dc-bar dc-top"></div>
          <div class="dc-bar dc-bot"></div>
          <div class="dc-title">PREMIERE 2027</div>
          <div class="dc-sub">DIRECTOR'S CUT</div>
          <div class="dc-sweep"></div>
        </div>`},play(e){const t=e.querySelector(".dc-top"),o=e.querySelector(".dc-bot"),a=e.querySelector(".dc-title"),r=e.querySelector(".dc-sub"),n=e.querySelector(".dc-sweep");return s.timeline().fromTo([t,o],{scaleY:1.9},{scaleY:1,duration:.62,ease:"power4.inOut"},0).fromTo(a,{letterSpacing:"0.48em",opacity:0,scale:.9},{letterSpacing:"0.16em",opacity:1,scale:1,duration:.85,ease:"power3.out"},.22).fromTo(r,{y:12,opacity:0},{y:0,opacity:1,duration:.5,ease:"power2.out"},.55).fromTo(n,{xPercent:-130},{xPercent:240,duration:.78,ease:"power2.inOut"},.62)}},{id:"nested-master-timeline",title:"Master / Sub Timeline",category:"stagger",plugin:"GSAP Timeline",difficulty:"Zaawansowany",duration:"1.9s",description:"Trzy niezależne pod-timeline (Intro, Beat, Outro) spięte pod jednym master timeline z ruchomą głowicą playhead.",tags:["timeline","master","playhead","sequence"],code:`const master = gsap.timeline({ onUpdate: () => gsap.set(head, { left: master.progress() * 100 + '%' }) });
master.add(subA, 0).add(subB, 0.55).add(subC, 1.15);`,renderStage(e){e.innerHTML=`
        <div class="d-nseq">
          <div class="ns-head" data-role="head"></div>
          <div class="ns-lane"><span>A</span><i class="ns-clip ns-a"></i></div>
          <div class="ns-lane"><span>B</span><i class="ns-clip ns-b"></i></div>
          <div class="ns-lane"><span>C</span><i class="ns-clip ns-c"></i></div>
        </div>`},play(e){const t=e.querySelector('[data-role="head"]'),o=e.querySelector(".ns-a"),a=e.querySelector(".ns-b"),r=e.querySelector(".ns-c"),n=s.timeline({onUpdate:()=>s.set(t,{left:`${n.progress()*100}%`})});return n.fromTo(o,{scaleX:0,opacity:.4,transformOrigin:"left center"},{scaleX:1,opacity:1,duration:.55,ease:"power2.out"},0).fromTo(a,{scaleX:0,opacity:.4,transformOrigin:"left center"},{scaleX:1,opacity:1,duration:.65,ease:"power2.out"},.48).fromTo(r,{scaleX:0,opacity:.4,transformOrigin:"left center"},{scaleX:1,opacity:1,duration:.6,ease:"power2.out"},1.05),n}},{id:"stagger-bar-spectrum",title:"Audio Spectrum Bars",category:"stagger",plugin:"GSAP Stagger",difficulty:"Łatwy",duration:"∞ (pętla)",description:'14 słupków korektora dźwięku drgających w asynchronicznych falach harmonicznych ze stagger: { from: "edges" }.',tags:["stagger","audio","bars","equalizer"],code:`gsap.fromTo('.sp-bar',
  { scaleY: 0.18 },
  {
    scaleY: (i) => 0.4 + Math.abs(Math.sin(i * 0.9)) * 0.6,
    duration: 0.48, repeat: -1, yoyo: true, ease: 'sine.inOut',
    stagger: { each: 0.065, from: 'center' }
  }
);`,renderStage(e){const t=Array.from({length:14},()=>'<span class="sp-bar"></span>').join("");e.innerHTML=`<div class="d-spectrum">${t}</div>`},play(e){const t=e.querySelectorAll(".sp-bar");return s.fromTo(t,{scaleY:.18},{scaleY:o=>.45+Math.abs(Math.sin(o*.85+.6))*.55,transformOrigin:"bottom center",duration:.44,repeat:-1,yoyo:!0,ease:"sine.inOut",stagger:{each:.06,from:"center"}})}}],Se=[{id:"confetti-burst-particles",title:"Kinetic Particle Burst",category:"physics",plugin:"GSAP Core",difficulty:"Średni",duration:"1.5s",description:"24 cząstki eksplodują promieniście z losową rotacją, grawitacyjnym opadem i zanikaniem skali.",tags:["particles","burst","confetti","physics"],code:`particles.forEach((p, i) => {
  const angle = (i / particles.length) * Math.PI * 2;
  const dist = 58 + (i % 4) * 18;
  gsap.fromTo(p,
    { x: 0, y: 0, scale: 1, opacity: 1 },
    { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist + 22, rotation: (i % 2 ? 1 : -1) * 240, scale: 0, opacity: 0, duration: 1.2, ease: 'power3.out' }
  );
});`,renderStage(e){const t=Array.from({length:24},(o,a)=>`<span class="pb-dot ${a%3===0?"is-alt":""}"></span>`).join("");e.innerHTML=`<div class="d-burst"><div class="pb-core">BOOM</div>${t}</div>`},play(e){const t=e.querySelector(".pb-core"),o=e.querySelectorAll(".pb-dot"),a=s.timeline();return a.fromTo(t,{scale:.72},{scale:1.08,duration:.25,yoyo:!0,repeat:1,ease:"back.out(2)"},0),o.forEach((r,n)=>{const i=n/o.length*Math.PI*2,l=54+n%4*18;a.fromTo(r,{x:0,y:0,scale:1.15,opacity:1,rotation:0},{x:Math.cos(i)*l,y:Math.sin(i)*l+24,rotation:(n%2?1:-1)*260,scale:0,opacity:0,duration:1.15,ease:"power3.out"},.06)}),a}},{id:"spring-pendulum-chain",title:"Damped Spring Pendulum",category:"physics",plugin:"GSAP Elastic",difficulty:"Łatwy",duration:"1.8s",description:"Pięć wahadeł z rosnącym opóźnieniem fazy i tłumionym powrotem elastic.out(1.2, 0.35).",tags:["pendulum","elastic","spring","physics"],code:`gsap.timeline()
  .to(arms, { rotation: -38, transformOrigin: 'top center', duration: 0.35, stagger: 0.05, ease: 'power2.out' })
  .to(arms, { rotation: 0, duration: 1.45, stagger: 0.06, ease: 'elastic.out(1.2, 0.32)' });`,renderStage(e){const t=Array.from({length:5},(o,a)=>`<div class="pn-arm" style="height:${62+a*8}px"><span></span></div>`).join("");e.innerHTML=`<div class="d-pendulum"><div class="pn-rail"></div>${t}</div>`},play(e){const t=e.querySelectorAll(".pn-arm");return s.timeline().to(t,{rotation:-36,transformOrigin:"top center",duration:.34,stagger:.05,ease:"power2.out"}).to(t,{rotation:0,duration:1.45,stagger:.06,ease:"elastic.out(1.2, 0.32)"})}},{id:"counter-odometer-roll",title:"Telemetry KPI Odometer",category:"physics",plugin:"GSAP Core",difficulty:"Łatwy",duration:"1.6s",description:"Licznik telemetryczny płynnie zliczający 0 → 2027 wraz z paskiem wydajności i wskaźnikiem opóźnienia ms.",tags:["counter","odometer","kpi","numbers"],code:`const data = { year: 0, fps: 0, ms: 99 };
gsap.timeline()
  .to(data, { year: 2027, fps: 60, ms: 16.6, duration: 1.45, ease: 'power3.out', onUpdate: render }, 0)
  .fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 1.45, ease: 'power3.out' }, 0);`,renderStage(e){e.innerHTML=`
        <div class="d-odo">
          <div class="odo-main" data-role="year">0000</div>
          <div class="odo-row">
            <span data-role="fps">0 FPS</span>
            <span data-role="ms">99.0 ms</span>
          </div>
          <div class="odo-track"><i data-role="bar"></i></div>
        </div>`},play(e){const t=e.querySelector('[data-role="year"]'),o=e.querySelector('[data-role="fps"]'),a=e.querySelector('[data-role="ms"]'),r=e.querySelector('[data-role="bar"]'),n={year:0,fps:0,ms:99};return s.timeline().to(n,{year:2027,fps:60,ms:16.6,duration:1.45,ease:"power3.out",onUpdate:()=>{t.textContent=String(Math.round(n.year)).padStart(4,"0"),o.textContent=`${Math.round(n.fps)} FPS`,a.textContent=`${n.ms.toFixed(1)} ms`}},0).fromTo(r,{scaleX:0,transformOrigin:"left center"},{scaleX:1,duration:1.45,ease:"power3.out"},0)}},{id:"canvas-starfield-warp",title:"Canvas Hyperspace Warp",category:"physics",plugin:"GSAP + Canvas 2D",difficulty:"Zaawansowany",duration:"1.9s",description:"Pole gwiazd renderowane na <canvas>, w którym GSAP płynnie przyspiesza współczynnik prędkości nadprzestrzennej (warp jump).",tags:["canvas","starfield","warp","2d"],code:`const cfg = { speed: 1 };
gsap.timeline()
  .to(cfg, { speed: 18, duration: 0.75, ease: 'power3.in' })
  .to(cfg, { speed: 1.2, duration: 1.15, ease: 'power3.out' });`,renderStage(e){e.innerHTML='<canvas class="d-canvas" width="320" height="170" aria-label="Animacja hyperspace starfield"></canvas>';const t=e.querySelector("canvas");if(!t.getContext)return;const o=t.getContext("2d");if(!o)return;const a=Array.from({length:70},(n,i)=>({x:i*73%320-160,y:i*47%170-85,z:10+i%15*10})),r=(n=1)=>{o.fillStyle="rgba(7, 8, 12, 0.35)",o.fillRect(0,0,t.width,t.height),o.strokeStyle=getComputedStyle(document.documentElement).getPropertyValue("--accent").trim()||"#b8ff2c",a.forEach(i=>{i.z-=n,i.z<=2&&(i.z=160);const l=90/i.z,d=i.x*l+160,u=i.y*l+85,p=Math.min(28,n*1.6),y=90/(i.z+p);o.lineWidth=Math.max(1,(1-i.z/160)*2.2),o.beginPath(),o.moveTo(i.x*y+160,i.y*y+85),o.lineTo(d,u),o.stroke()})};t._drawStarfield=r,r(1)},play(e){const t=e.querySelector("canvas"),o={speed:1};return s.timeline().to(o,{speed:18,duration:.72,ease:"power3.in",onUpdate:()=>{t._drawStarfield?.(o.speed)}}).to(o,{speed:1.2,duration:1.15,ease:"power3.out",onUpdate:()=>{t._drawStarfield?.(o.speed)}})}},{id:"glass-tilt-prism",title:"3D Glass Card Tilt",category:"physics",plugin:"GSAP quickTo",difficulty:"Średni",duration:"interakcja / 1.6s",description:"Płaszczyzna 3D z przechyłem perspektywicznym (rotateX / rotateY) oraz ślizgającym się odbiciem światła na krawędzi.",tags:["tilt","3d","glass","specular"],code:`const rx = gsap.quickTo(card, 'rotationX', { duration: 0.35, ease: 'power3.out' });
const ry = gsap.quickTo(card, 'rotationY', { duration: 0.35, ease: 'power3.out' });
zone.addEventListener('pointermove', (e) => {
  rx(-((e.clientY - r.top) / r.height - 0.5) * 26);
  ry(((e.clientX - r.left) / r.width - 0.5) * 26);
});`,renderStage(e){e.innerHTML=`
        <div class="d-tilt-zone" data-role="zone">
          <div class="d-tilt-card" data-role="card">
            <div class="d-tilt-glare" data-role="glare"></div>
            <span class="dt-chip">PRISM 3D</span>
            <strong>Glass Surface</strong>
          </div>
        </div>`;const t=e.querySelector('[data-role="zone"]'),o=e.querySelector('[data-role="card"]'),a=e.querySelector('[data-role="glare"]'),r=s.quickTo(o,"rotationX",{duration:.32,ease:"power3.out"}),n=s.quickTo(o,"rotationY",{duration:.32,ease:"power3.out"}),i=s.quickTo(a,"xPercent",{duration:.32,ease:"power3.out"});t.addEventListener("pointermove",l=>{const d=t.getBoundingClientRect(),u=(l.clientX-d.left)/d.width-.5,p=(l.clientY-d.top)/d.height-.5;r(-p*28),n(u*28),i(u*90)}),t.addEventListener("pointerleave",()=>{r(0),n(0),i(0)})},play(e){const t=e.querySelector('[data-role="card"]'),o=e.querySelector('[data-role="glare"]');return s.timeline().to(t,{rotationX:16,rotationY:-22,duration:.45,ease:"power2.out"},0).to(o,{xPercent:-55,duration:.45,ease:"power2.out"},0).to(t,{rotationX:-14,rotationY:22,duration:.55,ease:"power2.inOut"}).to(o,{xPercent:55,duration:.55,ease:"power2.inOut"},"<").to(t,{rotationX:0,rotationY:0,duration:.65,ease:"elastic.out(1, 0.55)"}).to(o,{xPercent:0,duration:.65,ease:"power3.out"},"<")}}],g=[...me,...fe,...ve,...he,...we,...be,...ke,...Se],$=new Map(g.map(e=>[e.id,e]));async function Y(e){if(typeof navigator<"u"&&navigator.clipboard&&navigator.clipboard.writeText)try{return await navigator.clipboard.writeText(e),!0}catch{}if(typeof document>"u")return!1;const t=document.createElement("textarea");t.value=e,t.setAttribute("readonly",""),t.style.position="fixed",t.style.top="-9999px",t.style.opacity="0",document.body.appendChild(t),t.select();let o=!1;try{o=document.execCommand("copy")}catch{o=!1}return t.remove(),o}const J=/(\/\/[^\n]*|\/\*[\s\S]*?\*\/|`(?:\\[\s\S]|[^`])*`|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|\b(?:const|let|var|function|return|new|import|from|export|if|else|for|of|in|true|false|null|undefined|async|await)\b|\b(?:gsap|ScrollTrigger|Flip|MotionPathPlugin|MorphSVGPlugin|DrawSVGPlugin|SplitText|ScrambleTextPlugin|TextPlugin|document|window|Math)\b|-?\b\d+(?:\.\d+)?\b)/g;function N(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}const Te=new Set(["const","let","var","function","return","new","import","from","export","if","else","for","of","in","true","false","null","undefined","async","await"]),xe=new Set(["gsap","ScrollTrigger","Flip","MotionPathPlugin","MorphSVGPlugin","DrawSVGPlugin","SplitText","ScrambleTextPlugin","TextPlugin","document","window","Math"]);function U(e){const t=String(e||"");let o="",a=0;J.lastIndex=0;let r;for(;(r=J.exec(t))!==null;){r.index>a&&(o+=N(t.slice(a,r.index)));const n=r[0],i=N(n);n.startsWith("//")||n.startsWith("/*")?o+=`<span class="tok-com">${i}</span>`:n.startsWith("'")||n.startsWith('"')||n.startsWith("`")?o+=`<span class="tok-str">${i}</span>`:Te.has(n)?o+=`<span class="tok-kw">${i}</span>`:xe.has(n)?o+=`<span class="tok-fn">${i}</span>`:/^-?\d/.test(n)?o+=`<span class="tok-num">${i}</span>`:o+=i,a=r.index+n.length}return a<t.length&&(o+=N(t.slice(a))),o}function ze({curtain:e,titleEl:t,counterEl:o,fillEl:a,statusEl:r,skipBtn:n,prefersReducedMotion:i}){let l=null,d=!1;const u=["INICJALIZACJA SILNIKA…","ŁADOWANIE SCROLLTRIGGER…","KOMPILACJA 45 DEMONSTRACJI…","GOTOWE."];function p(){if(!(!d&&e.hidden)){d=!1,l&&(l.revert(),l=null),e.hidden=!0,document.body.classList.remove("intro-locked");try{sessionStorage.setItem("gsap-lab-2027-intro-seen","1")}catch{}}}function y({force:pe=!1}={}){if(i()){p();return}if(!pe)try{if(sessionStorage.getItem("gsap-lab-2027-intro-seen")==="1"){p();return}}catch{}l&&l.revert(),d=!0,e.hidden=!1,document.body.classList.add("intro-locked");const ye="GSAP LAB 2027";t.innerHTML=[...ye].map(R=>R===" "?'<span class="intro-char intro-char--space">&nbsp;</span>':`<span class="intro-char">${R}</span>`).join("");const V={value:0};s.set(e,{clipPath:"inset(0% 0% 0% 0%)",opacity:1}),s.set(a,{scaleX:0,transformOrigin:"left center"}),o.textContent="00%",r.textContent=u[0],l=s.context(()=>{s.timeline({onComplete:p}).fromTo(".intro-ring-arc",{strokeDashoffset:239},{strokeDashoffset:0,duration:.9,ease:"power3.inOut"},0).fromTo(".intro-arrow",{opacity:0,scale:.5,transformOrigin:"center center"},{opacity:1,scale:1,duration:.55,ease:"back.out(1.9)"},.35).fromTo(".intro-char",{yPercent:115,opacity:0,rotateX:-75},{yPercent:0,opacity:1,rotateX:0,duration:.65,stagger:.032,ease:"power4.out"},.18).to(V,{value:100,duration:1.25,ease:"power2.inOut",onUpdate:()=>{const C=Math.round(V.value);o.textContent=`${String(C).padStart(2,"0")}%`,s.set(a,{scaleX:V.value/100});const ge=C>=95?3:C>=60?2:C>=28?1:0;r.textContent=u[ge]}},.15).to(".intro-curtain__inner",{y:-32,opacity:0,duration:.35,ease:"power3.in"},"+=0.08").to(e,{clipPath:"inset(0% 0% 100% 0%)",duration:.55,ease:"power4.inOut"},"-=0.14")},e)}function q(){d&&(l&&(l.revert(),l=null),s.to(e,{opacity:0,duration:.22,onComplete:p}))}return n.addEventListener("click",q),{play:y,skip:q,isActive:()=>d}}s.registerPlugin(L,B,ne,ie,re,O,oe,ae);const le="gsap-lab-2027-layout",ce="gsap-lab-2027-theme",M=()=>typeof window<"u"&&window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches,c={layout:ee(le,"editorial-grid",z.map(e=>e.id)),theme:ee(ce,"obsidian-pulse",E.map(e=>e.id)),category:"all",query:"",selectedId:g[0]?.id||"",modalId:"",modalSpeed:1},w=new Map;let v=null,m=null,X=null,T=null,A=null;function ee(e,t,o){try{const a=localStorage.getItem(e);return a&&o.includes(a)?a:t}catch{return t}}function de(e,t){try{localStorage.setItem(e,t)}catch{}}function b(e){const t=document.getElementById("toast-region");if(!t)return;const o=document.createElement("div");o.className="toast",o.textContent=e,t.appendChild(o),s.fromTo(o,{y:16,opacity:0},{y:0,opacity:1,duration:.25,ease:"power2.out"}),window.setTimeout(()=>{s.to(o,{y:10,opacity:0,duration:.25,onComplete:()=>o.remove()})},2200)}function K(e,t){let o=null,a=null;function r(){o&&(o.revert(),o=null),a=null}function n(){r(),e.renderStage(t)}function i({speed:p=1}={}){return n(),o=s.context(()=>{try{a=e.play(t,o)||null,a&&typeof a.timeScale=="function"&&a.timeScale(p)}catch(y){console.error(`[GSAP LAB] Demo "${e.id}" error:`,y)}},t),a}function l({speed:p=1}={}){if(!a)return i({speed:p});if(typeof a.timeScale=="function"&&a.timeScale(p),a.paused&&a.paused())a.resume();else{if(a.progress&&a.progress()>=.99)return i({speed:p});if(a.play)a.play();else return i({speed:p})}return a}function d(){a&&typeof a.pause=="function"&&a.pause()}function u(p){a&&typeof a.timeScale=="function"&&a.timeScale(p)}return e.renderStage(t),{run:i,play:l,pause:d,reset:n,dispose:r,setSpeed:u,getTimeline:()=>a}}function _(e,{silent:t=!1}={}){const o=z.find(a=>a.id===e)||z[0];if(c.layout=o.id,document.documentElement.setAttribute("data-layout",o.id),de(le,o.id),document.getElementById("active-layout-label").textContent=o.label,document.getElementById("select-layout").value=o.id,document.querySelectorAll("#layout-options .opt-tile").forEach(a=>{a.classList.toggle("is-active",a.dataset.layoutId===o.id)}),o.id==="split-studio"){const a=H();!a.some(r=>r.id===c.selectedId)&&a[0]&&(c.selectedId=a[0].id),W()}requestAnimationFrame(()=>{L.refresh()}),t||b(`Layout: ${o.fullName}`)}function Z(e,{silent:t=!1}={}){const o=E.find(a=>a.id===e)||E[0];c.theme=o.id,document.documentElement.setAttribute("data-theme",o.id),de(ce,o.id),document.getElementById("active-theme-label").textContent=o.label,document.getElementById("active-theme-dot").style.background=o.swatch,document.getElementById("select-theme").value=o.id,document.querySelectorAll("#theme-options .opt-tile").forEach(a=>{a.classList.toggle("is-active",a.dataset.themeId===o.id)}),t||b(`Motyw: ${o.fullName}`)}function H(){const e=c.query.trim().toLowerCase();return g.filter(t=>c.category!=="all"&&t.category!==c.category?!1:e?[t.title,t.id,t.plugin,t.description,D[t.category]||"",...t.tags,t.code].join(" ").toLowerCase().includes(e):!0)}function Ee(){const e=document.getElementById("layout-options"),t=document.getElementById("select-layout");e.innerHTML=z.map(r=>`<button type="button" class="opt-tile" role="menuitem" data-layout-id="${r.id}" title="${r.desc}">${r.fullName}</button>`).join(""),t.innerHTML=z.map(r=>`<option value="${r.id}">${r.fullName}</option>`).join(""),e.addEventListener("click",r=>{const n=r.target.closest("[data-layout-id]");n&&(_(n.dataset.layoutId),P())}),t.addEventListener("change",r=>_(r.target.value));const o=document.getElementById("theme-options"),a=document.getElementById("select-theme");o.innerHTML=E.map(r=>`<button type="button" class="opt-tile" role="menuitem" data-theme-id="${r.id}">
        <span class="opt-swatch" style="background:${r.swatch};box-shadow:inset 0 0 0 2px ${r.bg};"></span>
        <span>${r.fullName}</span>
      </button>`).join(""),a.innerHTML=E.map(r=>`<option value="${r.id}">${r.fullName}</option>`).join(""),o.addEventListener("click",r=>{const n=r.target.closest("[data-theme-id]");n&&(Z(n.dataset.themeId),P())}),a.addEventListener("change",r=>Z(r.target.value))}function ue(){const e=document.getElementById("category-bar");e.innerHTML=se.map(t=>{const o=t.id==="all"?g.length:g.filter(a=>a.category===t.id).length;return`<button type="button" role="tab" class="cat-pill ${c.category===t.id?"is-active":""}" aria-selected="${c.category===t.id}" data-cat="${t.id}">
      <span>${t.label}</span>
      <span class="cat-pill__count">${o}</span>
    </button>`}).join(""),e.addEventListener("click",t=>{const o=t.target.closest("[data-cat]");o&&(c.category=o.dataset.cat,e.querySelectorAll(".cat-pill").forEach(a=>{const r=a.dataset.cat===c.category;a.classList.toggle("is-active",r),a.setAttribute("aria-selected",String(r))}),x())})}function W(){const e=$.get(c.selectedId)||g[0];if(!e)return;const t=document.getElementById("studio-inspector"),o=document.getElementById("studio-stage");t.hidden=c.layout!=="split-studio",document.getElementById("studio-badge").textContent=`${D[e.category]} · ${e.plugin}`,document.getElementById("studio-title").textContent=e.title,document.getElementById("studio-desc").textContent=e.description,document.getElementById("studio-code").innerHTML=U(e.code),document.querySelectorAll(".demo-card").forEach(a=>{a.classList.toggle("is-selected",a.dataset.demoId===e.id)}),v&&v.dispose(),v=K(e,o),M()||v.run()}let h=null;function Pe(){if(h&&h.disconnect(),typeof IntersectionObserver>"u"||M())return;const e=new Set;h=new IntersectionObserver(t=>{t.forEach(o=>{if(!o.isIntersecting)return;const a=o.target.dataset.demoId;if(!a||e.has(a))return;e.add(a);const r=w.get(a);r&&c.layout!=="split-studio"&&r.run(),h.unobserve(o.target)})},{threshold:.25})}function x(){const e=document.getElementById("demo-grid"),t=document.getElementById("empty-state"),o=document.getElementById("results-summary");w.forEach(r=>r.dispose()),w.clear();const a=H();o.textContent=`Wyświetlanie ${a.length} z ${g.length} efektów`,t.hidden=a.length>0,e.innerHTML="",Pe(),a.forEach(r=>{const n=g.findIndex(u=>u.id===r.id)+1,i=document.createElement("article");i.className=`demo-card ${r.id===c.selectedId?"is-selected":""}`,i.dataset.demoId=r.id,i.innerHTML=`
      <div class="demo-stage" data-stage="${r.id}"></div>
      <div class="demo-card__body">
        <div class="demo-card__top">
          <span class="demo-card__index">#${String(n).padStart(2,"0")} · ${D[r.category]}</span>
          <span class="badge badge--accent">${r.plugin}</span>
        </div>
        <h3 class="demo-card__title">${r.title}</h3>
        <p class="demo-card__desc">${r.description}</p>
        <div class="demo-card__tags">${r.tags.slice(0,3).map(u=>`<span class="tag-chip">#${u}</span>`).join("")}</div>
        <pre class="demo-code-preview"><code>${U(r.code)}</code></pre>
        <div class="demo-card__actions">
          <button type="button" class="btn btn--accent btn--sm" data-action="play" aria-label="Odtwórz ${r.title}">▶ Play</button>
          <button type="button" class="btn btn--surface btn--sm" data-action="replay" aria-label="Powtórz ${r.title}">↻ Replay</button>
          <button type="button" class="btn btn--ghost btn--sm" data-action="copy" aria-label="Kopiuj kod ${r.title}">Kopiuj kod</button>
          <button type="button" class="btn btn--ghost btn--sm" data-action="open" aria-label="Otwórz podgląd ${r.title}">Podgląd ⤢</button>
        </div>
      </div>`;const l=i.querySelector("[data-stage]"),d=K(r,l);w.set(r.id,d),i.addEventListener("click",u=>{const p=u.target.closest("[data-action]");if(p){u.stopPropagation();const y=p.dataset.action;y==="play"?d.play():y==="replay"?d.run():y==="copy"?Y(r.code).then(q=>b(q?`Skopiowano kod: ${r.title}`:"Nie udało się skopiować kodu")):y==="open"&&j(r.id);return}c.layout==="split-studio"&&(c.selectedId=r.id,W())}),e.appendChild(i),h&&h.observe(i)}),c.layout==="split-studio"&&(!a.some(r=>r.id===c.selectedId)&&a[0]&&(c.selectedId=a[0].id),W()),requestAnimationFrame(()=>L.refresh())}function j(e){const t=$.get(e);if(!t)return;A=document.activeElement,c.modalId=t.id,c.modalSpeed=1;const o=document.getElementById("demo-modal");o.hidden=!1,document.body.classList.add("modal-open"),document.getElementById("modal-category").textContent=D[t.category]||t.category,document.getElementById("modal-plugin").textContent=t.plugin,document.getElementById("modal-duration").textContent=`${t.duration} · ${t.difficulty}`,document.getElementById("modal-title").textContent=t.title,document.getElementById("modal-desc").textContent=t.description,document.getElementById("modal-tags").innerHTML=t.tags.map(r=>`<span class="tag-chip">#${r}</span>`).join(""),document.getElementById("modal-code").innerHTML=U(t.code),document.getElementById("modal-speed").value="1",document.getElementById("modal-speed-value").textContent="1.00×";const a=document.getElementById("modal-stage");m&&m.dispose(),m=K(t,a),M()||m.run({speed:1}),document.getElementById("modal-close").focus()}function F(){const e=document.getElementById("demo-modal");e.hidden||(e.hidden=!0,document.body.classList.remove("modal-open"),m&&(m.dispose(),m=null),c.modalId="",A&&typeof A.focus=="function"&&A.focus())}function I(e){if(!c.modalId)return;const t=H(),o=t.length>0?t:g,a=o.findIndex(n=>n.id===c.modalId),r=o[(a+e+o.length)%o.length];r&&j(r.id)}function P(){["panel-layout","panel-theme"].forEach(e=>{document.getElementById(e).hidden=!0}),["btn-layout-menu","btn-theme-menu"].forEach(e=>{document.getElementById(e).setAttribute("aria-expanded","false")})}function Le(){[["btn-layout-menu","panel-layout"],["btn-theme-menu","panel-theme"]].forEach(([t,o])=>{const a=document.getElementById(t),r=document.getElementById(o);a.addEventListener("click",n=>{n.stopPropagation();const i=r.hidden;P(),r.hidden=!i,a.setAttribute("aria-expanded",String(i))})}),document.addEventListener("click",t=>{t.target.closest(".control-menu")||P()})}function Me(){X&&X.revert(),!M()&&(X=s.context(()=>{s.to("#scroll-progress-bar",{scaleX:1,ease:"none",scrollTrigger:{trigger:document.body,start:"top top",end:"bottom bottom",scrub:!0}}),document.querySelectorAll("[data-parallax]").forEach(t=>{const o=Number(t.dataset.parallax)||.1;s.to(t,{y:o*240,ease:"none",scrollTrigger:{trigger:".hero",start:"top top",end:"bottom top",scrub:!0}})}),s.matchMedia().add("(min-width: 601px)",()=>{const t=document.getElementById("scroll-pin-wrap"),o=document.getElementById("scroll-pin-track"),a=document.getElementById("scroll-pin-label"),r=document.getElementById("scroll-pin-fill"),n=()=>Math.max(0,o.scrollWidth-window.innerWidth+32);s.to(o,{x:()=>-n(),ease:"none",scrollTrigger:{trigger:t,start:"top 90px",end:()=>`+=${Math.max(420,n())}`,pin:!0,scrub:.75,invalidateOnRefresh:!0,onUpdate:i=>{const l=Math.round(i.progress*100);a.textContent=`Postęp toru: ${l}%`,s.set(r,{scaleX:i.progress})}}})})}))}function qe(){const e=document.getElementById("search-input"),t=document.getElementById("search-clear");e.addEventListener("input",()=>{c.query=e.value,t.hidden=!c.query,x()}),t.addEventListener("click",()=>{e.value="",c.query="",t.hidden=!0,x(),e.focus()});const o=()=>{e.value="",c.query="",c.category="all",t.hidden=!0,ue(),x()};document.getElementById("btn-reset-filters").addEventListener("click",o),document.getElementById("btn-empty-reset").addEventListener("click",o),document.getElementById("btn-random-modal").addEventListener("click",()=>{const i=H(),l=i[Math.floor(Math.random()*i.length)]||g[0];j(l.id)}),document.getElementById("btn-play-visible").addEventListener("click",()=>{let i=0;w.forEach(l=>{window.setTimeout(()=>l.run(),Math.min(i*45,700)),i+=1}),b(`Uruchomiono ${w.size} demonstracji`)}),document.getElementById("btn-replay-intro").addEventListener("click",()=>{T.play({force:!0})}),document.getElementById("studio-play").addEventListener("click",()=>v?.play()),document.getElementById("studio-replay").addEventListener("click",()=>v?.run()),document.getElementById("studio-expand").addEventListener("click",()=>j(c.selectedId)),document.getElementById("studio-copy").addEventListener("click",()=>{const i=$.get(c.selectedId);i&&Y(i.code).then(l=>b(l?`Skopiowano kod: ${i.title}`:"Błąd kopiowania"))}),document.getElementById("modal-close").addEventListener("click",F),document.getElementById("modal-prev").addEventListener("click",()=>I(-1)),document.getElementById("modal-next").addEventListener("click",()=>I(1)),document.getElementById("demo-modal").addEventListener("click",i=>{i.target.id==="demo-modal"&&F()}),document.getElementById("modal-play").addEventListener("click",()=>m?.play({speed:c.modalSpeed})),document.getElementById("modal-pause").addEventListener("click",()=>m?.pause()),document.getElementById("modal-replay").addEventListener("click",()=>m?.run({speed:c.modalSpeed}));const a=document.getElementById("modal-speed"),r=document.getElementById("modal-speed-value");a.addEventListener("input",()=>{c.modalSpeed=Number(a.value)||1,r.textContent=`${c.modalSpeed.toFixed(2)}×`,m?.setSpeed(c.modalSpeed)});const n=()=>{const i=$.get(c.modalId);i&&Y(i.code).then(l=>b(l?`Skopiowano kod: ${i.title}`:"Błąd kopiowania"))};document.getElementById("modal-copy").addEventListener("click",n),document.getElementById("modal-copy-code").addEventListener("click",n),document.addEventListener("keydown",i=>{if(i.key==="Escape"){T.isActive()?T.skip():c.modalId?F():P();return}if(c.modalId){i.key==="ArrowLeft"&&I(-1),i.key==="ArrowRight"&&I(1);return}i.key==="/"&&!["INPUT","TEXTAREA","SELECT"].includes(document.activeElement?.tagName)&&(i.preventDefault(),e.focus())})}function te(){document.getElementById("gsap-version").textContent=s.version,document.getElementById("nav-demo-count").textContent=String(g.length),document.getElementById("stat-demos").textContent=String(g.length),document.getElementById("footer-year").textContent=String(new Date().getFullYear()),T=ze({curtain:document.getElementById("intro-curtain"),titleEl:document.getElementById("intro-title"),counterEl:document.getElementById("intro-counter"),fillEl:document.getElementById("intro-fill"),statusEl:document.getElementById("intro-status"),skipBtn:document.getElementById("btn-skip-intro"),prefersReducedMotion:M}),Ee(),ue(),Le(),qe(),Z(c.theme,{silent:!0}),_(c.layout,{silent:!0}),x(),Me(),T.play()}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",te):te();
