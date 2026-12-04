/* ============================================================
   NATAN STUDIO ANIME — Character database
   Loads content/characters.json (single editable source).
   Renders the MEET THE CAST grid + full-screen character profile
   with category tabs, lightbox navigation (arrows / keyboard /
   swipe / thumbnails / loop), preloading and honest fallbacks.
   ============================================================ */
(function () {
  "use strict";

  var state = {
    characters: [],
    current: null,          // character object
    category: null,         // active gallery id
    items: [],              // current flat list [{title, image, category}]
    index: 0,
    loaded: {},             // image -> true/false after preflight
    failedPaths: []
  };

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function fetchJSON(url) {
    return fetch(url, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status + " for " + url);
      return r.json();
    });
  }

  /* ---------------- grid ---------------- */
  function renderGrid(data) {
    var section = document.getElementById("characters");
    if (!section) return;
    var sec = data.section || {};
    var kicker = section.querySelector(".kicker"); if (kicker && sec.kicker) kicker.textContent = sec.kicker;
    var title = section.querySelector(".section-title"); if (title && sec.title) title.textContent = sec.title;
    var desc = section.querySelector(".section-desc");
    if (desc && sec.description) desc.textContent = sec.description;

    var grid = document.getElementById("char-grid");
    grid.innerHTML = "";
    state.characters = data.characters || [];
    state.characters.forEach(function (c) {
      var card = el("button", "char-card reveal cast-card");
      card.type = "button";
      card.setAttribute("aria-label", "Otwórz profil: " + c.name);

      var media = el("div", "char-media cast-media");
      var img = document.createElement("img");
      img.src = c.portrait;
      img.alt = c.name + " — portret";
      img.loading = "lazy"; img.decoding = "async";
      img.width = 480; img.height = 540;
      if (c.imageFit === "contain") img.className = "contain";
      img.addEventListener("error", function () {
        if (img.dataset.fallbackDone) return;
        img.dataset.fallbackDone = "1";
        console.error("[characters] portrait failed to load:", c.portrait);
        img.src = "assets/images/placeholder.svg";
        img.alt = c.name + " — artwork pending (placeholder)";
      });
      media.appendChild(img);
      if (c.artworkPending) {
        media.appendChild(el("span", "cast-badge pending", "ARTWORK PENDING"));
      } else {
        media.appendChild(el("span", "cast-badge ok", "REFERENCE SHEET"));
      }
      card.appendChild(media);

      var body = el("div", "char-body cast-body");
      body.appendChild(el("div", "char-role", c.role));
      body.appendChild(el("h3", null, c.name));
      body.appendChild(el("p", null, c.tagline || ""));
      body.appendChild(el("span", "char-more", "OPEN PROFILE →"));
      card.appendChild(body);
      card.addEventListener("click", function () { openProfile(c); });
      grid.appendChild(card);
    });
  }

  /* ---------------- profile overlay ---------------- */
  function openProfile(c) {
    state.current = c;
    $("#cp-role").textContent = c.role;
    $("#cp-name").textContent = c.name;
    $("#cp-tagline").textContent = c.tagline || "";
    $("#cp-bio").textContent = c.bio || "";
    $("#cp-personality").textContent = c.personality || "—";
    $("#cp-abilities").textContent = c.abilities || "—";
    $("#cp-appearance").textContent = c.appearance || "—";
    $("#cp-voice").textContent = c.voice || "—";
    var note = $("#cp-note");
    if (c.artworkPending) {
      note.textContent = "BRAK zatwierdzonego arkusza postaci w repo — profil prezentuje koncepcję bible. Grafiki zostaną dodane po akceptacji reference sheet.";
      note.className = "cp-note warn";
    } else {
      note.textContent = "Artwork: zatwierdzony Character Reference Sheet + kadry wygenerowane z zachowaniem tożsamości.";
      note.className = "cp-note ok";
    }

    renderTabs(c);

    var profile = $("#char-profile");
    profile.classList.add("open");
    var backdrop = $("#cp-backdrop");
    backdrop.hidden = false;
    document.body.style.overflow = "hidden";
    $(".cp-close").focus();
  }
  function closeProfile() {
    $("#char-profile").classList.remove("open");
    $("#cp-backdrop").hidden = true;
    document.body.style.overflow = "";
  }

  function galleryList(c) {
    var out = [];
    (c.galleries || []).forEach(function (g) {
      (g.files || []).forEach(function (f) {
        out.push({ title: f.title, image: f.image, category: g.label, categoryId: g.id });
      });
    });
    return out;
  }

  function renderTabs(c) {
    var tabs = $("#cp-tabs");
    tabs.innerHTML = "";
    var galleries = c.galleries || [];
    // flat list default = first non-empty gallery
    var activeId = null;
    galleries.forEach(function (g) { if (!activeId && g.files && g.files.length) activeId = g.id; });
    galleries.forEach(function (g) {
      var count = (g.files || []).length;
      var b = el("button", "cp-tab" + (g.id === activeId ? " active" : ""), g.label + " · " + count);
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", g.id === activeId ? "true" : "false");
      b.addEventListener("click", function () {
        activeId = g.id;
        $$(".cp-tab", tabs).forEach(function (t) { t.classList.toggle("active", t === b); t.setAttribute("aria-selected", t === b ? "true" : "false"); });
        setCategory(c, g.id);
      });
      tabs.appendChild(b);
    });
    setCategory(c, activeId);
  }

  function setCategory(c, catId) {
    state.category = catId;
    state.items = galleryList(c).filter(function (i) { return !catId || i.categoryId === catId; });
    // if nothing in this category, fall back to all artwork (never crash)
    state.index = 0;
    if (!state.items.length) {
      $("#cp-cat").textContent = "NO ARTWORK YET";
      $("#cp-image-title").textContent = c.artworkPending ? "Artwork pending — see production report" : "Brak grafik";
      $("#cp-counter").textContent = "0 / 0";
      showFallback(c.portrait, c.artworkPending ? "Oficjalny art CZEKA na akceptację — patrz README produkcyjny." : "No images");
      renderThumbs();
      return;
    }
    preflight(state.items.slice(), function () {
      renderImage();
      renderThumbs();
    });
  }

  /* preflight: load images in background; drop ones that fail (log + skip) */
  var preflightDone = null;
  function preflight(items, done) {
    var remaining = items.length;
    // safety: if load/error events never fire (edge environments), proceed after 4s
    preflightDone = function () { done(); };
    var safety = setTimeout(function () { preflightDone = null; done(); }, 4000);
    var fin = function () {
      if (preflightDone === null) return; // already timed out
      clearTimeout(safety);
      preflightDone = null;
      done();
    };
    if (!remaining) { fin(); return; }
    items.forEach(function (it) {
      if (state.loaded[it.image] !== undefined) { remaining--; if (!remaining) fin(); return; }
      var img = new Image();
      img.onload = function () { state.loaded[it.image] = true; remaining--; if (!remaining) fin(); };
      img.onerror = function () {
        state.loaded[it.image] = false;
        state.failedPaths.push(it.image);
        console.error("[characters] failed to load:", it.image);
        remaining--; if (!remaining) fin();
      };
      img.src = it.image;
    });
  }
  function visibleItems() {
    return state.items.filter(function (i) { return state.loaded[i.image] !== false; });
  }

  function renderImage() {
    var vis = visibleItems();
    var frame = $(".cp-image-frame");
    var img = $("#cp-image");
    if (!vis.length) {
      showFallback(state.current.portrait, "Wszystkie grafiki w tej kategorii nie wczytały się — sprawdź konsolę.");
      $("#cp-counter").textContent = "0 / 0";
      $("#cp-image-title").textContent = "—";
      $("#cp-cat").textContent = catLabel();
      return;
    }
    if (state.index >= vis.length) state.index = 0;
    var it = vis[state.index];
    $(".cp-fallback").hidden = true;
    var frame = $(".cp-image-frame");
    frame.classList.add("is-loading");
    img.hidden = true; // shown only once loaded (no half-rendered art)
    img.onload = function () {
      frame.classList.remove("is-loading");
      img.hidden = false;
    };
    img.onerror = function () {
      // race after preflight — degrade honestly, keep gallery usable
      console.error("[characters] image failed after preflight:", it.image);
      state.loaded[it.image] = false;
      state.failedPaths.push(it.image);
      frame.classList.remove("is-loading");
      showFallback(it.image, it.image);
      renderThumbs();
    };
    img.src = it.image;
    img.alt = state.current.name + " — " + it.title;
    $("#cp-image-title").textContent = it.title;
    $("#cp-cat").textContent = it.category;
    $("#cp-counter").textContent = (state.index + 1) + " / " + vis.length;
    // preload neighbours
    [1, -1].forEach(function (d) {
      var n = vis[(state.index + d + vis.length) % vis.length];
      if (n) { var pre = new Image(); pre.src = n.image; }
    });
    markActiveThumb(it.image);
  }
  function showFallback(path, msg) {
    var img = $("#cp-image");
    img.hidden = true;
    var fb = $(".cp-fallback");
    fb.hidden = false;
    $("#cp-fallback-path").textContent = msg || path;
    $("#cp-cat").textContent = "MISSING";
  }
  function catLabel() {
    var g = (state.current.galleries || []).filter(function (g) { return g.id === state.category; })[0];
    return g ? g.label : "GALLERY";
  }

  function renderThumbs() {
    var strip = $("#cp-thumbs");
    strip.innerHTML = "";
    visibleItems().forEach(function (it, i) {
      var b = el("button", "cp-thumb");
      b.type = "button";
      b.setAttribute("aria-label", "Pokaż: " + it.title);
      b.dataset.image = it.image;
      var im = document.createElement("img");
      im.src = it.image; im.alt = it.title; im.loading = "lazy"; im.decoding = "async";
      im.width = 96; im.height = 72;
      b.appendChild(im);
      var cap = el("span", "cp-thumb-cap", it.title);
      b.appendChild(cap);
      b.addEventListener("click", function () {
        state.index = visibleItems().indexOf(it);
        if (state.index < 0) state.index = 0;
        renderImage();
      });
      strip.appendChild(b);
    });
  }
  function markActiveThumb(image) {
    $$(".cp-thumb", $("#cp-thumbs")).forEach(function (t) {
      t.classList.toggle("active", t.dataset.image === image);
    });
  }
  function step(delta) {
    var len = visibleItems().length;
    if (!len) return;
    state.index = (state.index + delta + len) % len; // loops
    renderImage();
  }

  function wireProfileChrome() {
    $(".cp-close").addEventListener("click", closeProfile);
    $("#cp-backdrop").addEventListener("click", closeProfile);
    $("#cp-prev").addEventListener("click", function () { step(-1); });
    $("#cp-next").addEventListener("click", function () { step(1); });

    document.addEventListener("keydown", function (e) {
      var profile = $("#char-profile");
      if (!profile.classList.contains("open")) return;
      if (e.key === "Escape") closeProfile();
      else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    });

    // touch swipe on the stage
    var wrap = $("#cp-image-wrap");
    var touchStartX = null;
    wrap.addEventListener("touchstart", function (e) { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
    wrap.addEventListener("touchend", function (e) {
      if (touchStartX === null) return;
      var dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 42) step(dx < 0 ? 1 : -1);
      touchStartX = null;
    }, { passive: true });
  }

  /* ---------------- boot ---------------- */
  wireProfileChrome();
  fetchJSON("content/characters.json")
    .then(renderGrid)
    .catch(function (err) {
      console.error("[characters] failed to load content/characters.json:", err);
      var grid = document.getElementById("char-grid");
      if (grid) {
        grid.innerHTML = "";
        grid.appendChild(el("p", "cast-error", "Nie udało się wczytać content/characters.json — sprawdź konsolę (ścieżka względna do strony głównej)."));
      }
    });
})();
