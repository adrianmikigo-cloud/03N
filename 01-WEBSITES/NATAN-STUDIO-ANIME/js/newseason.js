/* ============================================================
   NATAN STUDIO ANIME — NEW SEASON campaign
   Renders the trailer collection from content/new-season.json,
   wires PLAY into the shared video modal, and powers the
   CINEMATIC SHOTS slider + lightbox. Config-driven; if the JSON
   is missing the page degrades gracefully (existing site intact).
   ============================================================ */
(function () {
  "use strict";

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function fetchJSON(url) {
    return fetch(url, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status + " for " + url);
      return r.json();
    });
  }
  function openTrailer(t) {
    if (window.VideoPlayer && window.VideoPlayer.open) {
      window.VideoPlayer.open({ src: t.video, poster: t.poster, title: t.num + " · " + t.title, description: t.description });
    }
  }

  /* ---------- featured trailer ---------- */
  function renderFeatured(f) {
    if (!f) return;
    var v = $("#ft-video");
    if (v && f.video) {
      var src = v.querySelector("source");
      if (src) src.src = f.video;
      v.poster = f.poster || v.poster;
      v.load();
    }
    var runtime = $("#ft-runtime"); if (runtime && f.duration) runtime.textContent = f.duration;
    var title = $("#ft-title"); if (title && f.title) title.textContent = f.title;
    var desc = $(".ft-desc"); if (desc && f.description) desc.textContent = f.description;
    ["ft-play", "ft-watch"].forEach(function (id) {
      var b = document.getElementById(id);
      if (b) b.addEventListener("click", function () { openTrailer(f); });
    });
    var heroCta = document.getElementById("hero-trailers-cta");
    if (heroCta) heroCta.addEventListener("click", function () { /* anchor scroll */ });
  }

  /* ---------- trailer collection ---------- */
  function renderTrailers(list) {
    var grid = document.getElementById("trailer-grid");
    if (!grid) return;
    grid.innerHTML = "";
    (list || []).forEach(function (t) {
      var card = el("article", "trailer-card reveal visible");

      var media = el("div", "trailer-media" + (t.portrait ? " portrait" : ""));
      var img = document.createElement("img");
      img.src = t.poster; img.alt = t.title + " — poster"; img.loading = "lazy"; img.decoding = "async";
      img.onerror = function () {
        console.error("[newseason] poster failed:", t.poster);
        img.src = "assets/images/placeholder.svg";
      };
      media.appendChild(img);
      media.appendChild(el("span", "trailer-num", t.num));
      media.appendChild(el("span", "trailer-duration", t.duration));
      var play = el("button", "trailer-play");
      play.type = "button";
      play.setAttribute("aria-label", "Play trailer: " + t.title);
      play.innerHTML = "<span aria-hidden=\"true\">▶</span>";
      play.addEventListener("click", function () { openTrailer(t); });
      media.appendChild(play);

      var body = el("div", "trailer-body");
      body.appendChild(el("span", "trailer-format", t.format));
      body.appendChild(el("h3", "trailer-title", t.title));
      body.appendChild(el("p", null, t.description));
      var btn = el("button", "btn btn-primary trailer-cta", "PLAY TRAILER");
      btn.type = "button";
      btn.addEventListener("click", function () { openTrailer(t); });
      body.appendChild(btn);

      card.appendChild(media);
      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  /* ---------- CINEMATIC SHOTS slider + lightbox ---------- */
  var shotState = { index: 0, items: [] };

  function renderShots(list) {
    var track = document.getElementById("cs-track");
    if (!track) return;
    track.innerHTML = "";
    shotState.items = list || [];
    (list || []).forEach(function (s, i) {
      var b = el("button", "cs-item" + (s.aspect === "9:16" ? " vert" : ""));
      b.type = "button";
      b.setAttribute("aria-label", "Podgląd: " + (s.title || s.id));
      var img = document.createElement("img");
      img.src = s.thumb; img.alt = s.title || s.id; img.loading = "lazy"; img.decoding = "async";
      img.onerror = function () { console.error("[newseason] shot thumb failed:", s.thumb); b.remove(); };
      b.appendChild(img);
      b.appendChild(el("span", "cs-cap", s.id));
      b.addEventListener("click", function () { openShotLightbox(i); });
      track.appendChild(b);
    });
    var prev = document.getElementById("cs-prev"), next = document.getElementById("cs-next");
    if (prev) prev.addEventListener("click", function () { track.scrollBy({ left: -520, behavior: "smooth" }); });
    if (next) next.addEventListener("click", function () { track.scrollBy({ left: 520, behavior: "smooth" }); });
  }

  var lightbox = null;
  function ensureLightbox() {
    if (lightbox) return lightbox;
    var root = el("div", "ns-lightbox");
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", "Shot preview");
    root.innerHTML =
      '<button class="ns-lb-close" type="button" aria-label="Zamknij">✕</button>' +
      '<button class="ns-lb-arrow ns-lb-prev" type="button" aria-label="Poprzednie">‹</button>' +
      '<figure class="ns-lb-figure"><img class="ns-lb-img" alt="" /><figcaption class="ns-lb-cap"></figcaption></figure>' +
      '<button class="ns-lb-arrow ns-lb-next" type="button" aria-label="Następne">›</button>' +
      '<span class="ns-lb-counter">1 / 1</span>';
    document.body.appendChild(root);
    var img = root.querySelector(".ns-lb-img");
    var cap = root.querySelector(".ns-lb-cap");
    var counter = root.querySelector(".ns-lb-counter");
    var update = function () {
      var s = shotState.items[shotState.index];
      if (!s) return;
      img.hidden = true;
      img.onload = function () { img.hidden = false; };
      img.onerror = function () { console.error("[newseason] shot image failed:", s.full); img.hidden = false; cap.textContent = "Image unavailable — " + s.full; };
      img.src = s.full; img.alt = s.title || s.id;
      cap.textContent = (s.title || s.id) + " — " + (s.desc || "");
      counter.textContent = (shotState.index + 1) + " / " + shotState.items.length;
    };
    var step = function (d) {
      if (!shotState.items.length) return;
      shotState.index = (shotState.index + d + shotState.items.length) % shotState.items.length;
      update();
    };
    var close = function () { root.classList.remove("open"); document.body.style.overflow = ""; };
    root.querySelector(".ns-lb-close").addEventListener("click", close);
    root.addEventListener("click", function (e) { if (e.target === root) close(); });
    root.querySelector(".ns-lb-prev").addEventListener("click", function () { step(-1); });
    root.querySelector(".ns-lb-next").addEventListener("click", function () { step(1); });
    document.addEventListener("keydown", function (e) {
      if (!root.classList.contains("open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    });
    // touch swipe
    var x0 = null;
    root.addEventListener("touchstart", function (e) { x0 = e.changedTouches[0].clientX; }, { passive: true });
    root.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 42) step(dx < 0 ? 1 : -1);
    }, { passive: true });
    lightbox = { root: root, update: update };
    return lightbox;
  }
  function openShotLightbox(i) {
    if (!shotState.items.length) return;
    var lb = ensureLightbox();
    shotState.index = i;
    lb.root.classList.add("open");
    document.body.style.overflow = "hidden";
    lb.update();
  }

  /* ---------- boot ---------- */
  fetchJSON("content/new-season.json")
    .then(function (cfg) {
      renderFeatured(cfg.featured);
      renderTrailers(cfg.trailers || []);
      renderShots(cfg.shots || []);
    })
    .catch(function (err) {
      console.error("[newseason] failed to load content/new-season.json:", err);
      var grid = document.getElementById("trailer-grid");
      if (grid) grid.innerHTML = "";
      var note = el("p", "cast-error", "Kampania trailerów nie wczytała się — sprawdź konsolę (ścieżka do content/new-season.json).");
      var trailers = document.getElementById("trailers");
      if (trailers) trailers.querySelector(".wrap").appendChild(note);
    });
})();
