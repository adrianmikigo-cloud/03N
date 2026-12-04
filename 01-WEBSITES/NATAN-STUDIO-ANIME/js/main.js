/* ============================================================
   NATAN STUDIO ANIME — main bootstrap & section rendering
   All visible text comes from content/content.json.
   ============================================================ */
(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var content = null;

  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function isVideoFile(src) { return /\.(mp4|webm|mov|ogg)$/i.test(src || ""); }

  function media(src, poster, alt, eager) {
    if (isVideoFile(src)) {
      var v = document.createElement("video");
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = "metadata";
      v.src = src;
      if (poster) v.poster = poster;
      v.setAttribute("aria-label", alt || "");
      return v;
    }
    var img = document.createElement("img");
    img.src = src; img.alt = alt || "";
    img.loading = eager ? "eager" : "lazy";
    return img;
  }

  function renderNav() {
    var links = document.getElementById("nav-links");
    content.navigation.forEach(function (item) {
      var a = el("a", null, item.label);
      a.href = item.href;
      links.appendChild(a);
    });
    document.querySelector(".brand-name").setAttribute("aria-label", content.site.title);
    var toggle = document.getElementById("nav-toggle");
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") links.classList.remove("open");
    });
  }

  function renderHero() {
    var hero = document.getElementById("home");
    var h = content.hero;
    hero.querySelector(".hero-logo").src = "assets/logos/logo.svg";
    hero.querySelector(".hero-logo").alt = content.site.title + " logo";

    var mediaBox = hero.querySelector(".hero-media");
    if (h.backgroundVideo) {
      var v = document.createElement("video");
      v.autoplay = true; v.muted = true; v.loop = true; v.playsInline = true;
      v.src = h.backgroundVideo;
      if (h.backgroundPoster) v.poster = h.backgroundPoster;
      mediaBox.appendChild(v);
    } else if (h.backgroundPoster) {
      var img = document.createElement("img");
      img.src = h.backgroundPoster; img.alt = "";
      mediaBox.appendChild(img);
    }

    var kickerEl = hero.querySelector(".hero-kicker");
    if (kickerEl) kickerEl.textContent = h.kicker || "NATAN STUDIO ANIME";

    var headline = hero.querySelector("h1");
    var words = h.headline.split(" ");
    var splitAt = Math.max(1, words.length - 2);
    headline.innerHTML = "";
    headline.appendChild(document.createTextNode(words.slice(0, splitAt).join(" ") + " "));
    var grad = el("span", "grad", words.slice(splitAt).join(" "));
    headline.appendChild(grad);

    hero.querySelector(".hero-sub").textContent = h.description;

    var primary = hero.querySelector(".hero-actions .btn-primary");
    primary.textContent = h.primaryButton || "WATCH THE SERIES";
    if (h.primaryButtonHref) primary.href = h.primaryButtonHref;

    var secondary = hero.querySelector(".hero-actions .btn-ghost");
    secondary.textContent = h.secondaryButton || "EXPLORE CHARACTERS";
    if (h.secondaryHref) secondary.href = h.secondaryHref;

    var hint = hero.querySelector(".scroll-hint");
    hint.querySelector("span").textContent = h.scrollHint;
    hint.addEventListener("click", function () {
      document.getElementById("featured").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
    });
  }

  function renderFeatured() {
    var f = content.featured;
    var panel = document.getElementById("featured-panel");
    var visual = panel.querySelector(".featured-visual");
    visual.appendChild(media(f.keyVisual, null, f.title, true));

    panel.querySelector(".kicker").textContent = f.kicker;
    panel.querySelector("h3").textContent = f.title;
    panel.querySelector(".featured-desc").textContent = f.description;

    var metas = panel.querySelectorAll(".meta-grid div");
    metas[0].querySelector("span").textContent = f.episodesLabel;
    metas[0].querySelector("strong").textContent = f.episodesValue;
    metas[1].querySelector("span").textContent = f.genreLabel;
    metas[1].querySelector("strong").textContent = f.genreValue;
    metas[2].querySelector("span").textContent = f.productionLabel;
    metas[2].querySelector("strong").textContent = f.productionValue;

    var trailerBtn = panel.querySelector(".btn-primary");
    trailerBtn.innerHTML = "";
    var icon = document.createElement("img");
    icon.src = "assets/icons/play.svg"; icon.alt = "";
    trailerBtn.appendChild(icon);
    trailerBtn.appendChild(document.createTextNode(f.trailerButton));
    trailerBtn.addEventListener("click", function () {
      var trailer = content.videos.find(function (v) { return v.id === f.trailerVideoId; });
      if (trailer) window.VideoPlayer.open(trailer);
    });

    var seriesBtn = panel.querySelector(".btn-ghost");
    seriesBtn.textContent = f.seriesButton;
    seriesBtn.href = "series/natan-the-hidden-warrior/";

    // Screenshots preview strip (content-driven; skipped silently when absent)
    var shotsWrap = document.getElementById("featured-shots");
    if (shotsWrap && f.screenshots && Array.isArray(f.screenshots.images)) {
      var sc = f.screenshots;
      shotsWrap.innerHTML = "";
      var lab = document.createElement("div");
      lab.className = "fs-label";
      lab.textContent = sc.label || "KLATKI";
      shotsWrap.appendChild(lab);
      var grid = document.createElement("div");
      grid.className = "fs-grid";
      sc.images.forEach(function (name) {
        var a = document.createElement("a");
        a.href = "series/natan-the-hidden-warrior/#behind-the-scenes";
        a.setAttribute("aria-label", "Otwórz galerię 100 klatek");
        var img = document.createElement("img");
        img.loading = "lazy"; img.decoding = "async";
        img.width = 320; img.height = 180;
        img.src = "assets/images/screenshots/" + name;
        img.alt = "Klatka z sekwencji — " + name.replace(".jpg", "");
        a.appendChild(img);
        grid.appendChild(a);
      });
      shotsWrap.appendChild(grid);
      var cta = document.createElement("a");
      cta.className = "fs-cta";
      cta.href = sc.href || "series/natan-the-hidden-warrior/#behind-the-scenes";
      cta.textContent = (sc.cta || "ZOBACZ WIĘCEJ") + " →";
      shotsWrap.appendChild(cta);
    }
  }

  function renderCharacters() {
    var section = document.getElementById("characters");
    section.querySelector(".kicker").textContent = content.charactersSection.kicker;
    section.querySelector(".section-title").textContent = content.charactersSection.title;
    section.querySelector(".section-desc").textContent = content.charactersSection.description;

    var grid = document.getElementById("char-grid");
    content.characters.forEach(function (c) {
      var card = el("button", "char-card reveal");
      card.type = "button";
      card.setAttribute("aria-label", "Otwórz profil: " + c.name);

      var m = el("div", "char-media");
      var img = document.createElement("img");
      img.src = c.image; img.alt = c.imageAlt || c.name;
      img.loading = "lazy"; img.decoding = "async";
      if (c.imageFit === "contain") img.className = "contain";
      m.appendChild(img);
      card.appendChild(m);

      var body = el("div", "char-body");
      body.appendChild(el("div", "char-role", c.role));
      body.appendChild(el("h3", null, c.name));
      body.appendChild(el("p", null, c.description));
      body.appendChild(el("span", "char-more", "VIEW PROFILE →"));
      card.appendChild(body);
      card.addEventListener("click", function () { openCharacterModal(c); });
      grid.appendChild(card);
    });
  }

  function openCharacterModal(c) {
    var modal = document.getElementById("char-modal");
    if (!modal) return;
    modal.querySelector("#char-modal-name").textContent = c.name;
    modal.querySelector("#char-modal-role").textContent = c.role;
    var img = modal.querySelector("#char-modal-img");
    img.src = c.image; img.alt = c.imageAlt || c.name;
    modal.querySelector("#char-modal-bio").textContent = c.bio || c.description || "";
    modal.querySelector("#char-modal-abilities").textContent = c.abilities || "—";
    modal.querySelector("#char-modal-appearance").textContent = c.appearance || "—";
    modal.querySelector("#char-modal-voice").textContent = c.voice || "—";
    var note = modal.querySelector("#char-modal-note");
    note.textContent = c.placeholder ? "Oficjalny art postaci w przygotowaniu — placeholder zgodny z bible postaci." : "Art: zatwierdzony Character Reference Sheet (projekt).";
    openDetailModal(modal);
  }

  function openDetailModal(modal) {
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
    var closeBtn = modal.querySelector(".detail-close");
    if (closeBtn) closeBtn.focus();
  }
  function closeDetailModal(modal) {
    modal.classList.remove("open");
    document.body.style.overflow = "";
  }
  function wireDetailModals() {
    $$(".detail-modal").forEach(function (modal) {
      modal.addEventListener("click", function (e) {
        if (e.target.classList.contains("detail-modal-backdrop") || e.target.classList.contains("detail-close")) {
          closeDetailModal(modal);
        }
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") $$(".detail-modal.open").forEach(closeDetailModal);
    });
  }

  function renderEpisodes() {
    var section = document.getElementById("episodes");
    section.querySelector(".kicker").textContent = content.episodesSection.kicker;
    section.querySelector(".section-title").textContent = content.episodesSection.title;
    section.querySelector(".section-desc").textContent = content.episodesSection.description;

    var grid = document.getElementById("ep-grid");
    content.episodes.forEach(function (ep) {
      var card = el("button", "ep-card reveal");
      card.type = "button";
      card.setAttribute("aria-label", "Episode " + ep.number + ": " + ep.title + " — otwórz szczegóły");

      var art = el("div", "ep-art");
      var img = document.createElement("img");
      img.src = ep.artwork; img.alt = ep.title + " — kluczowa grafika";
      img.loading = "lazy"; img.decoding = "async";
      art.appendChild(img);
      art.appendChild(el("span", "ep-badge", ep.status || "IN PRODUCTION"));
      var num = el("span", "ep-num-badge");
      num.innerHTML = "EP " + escHtml(String(ep.number).padStart(2, "0"));
      art.appendChild(num);
      card.appendChild(art);

      var body = el("div", "ep-body");
      body.appendChild(el("h3", null, ep.title));
      body.appendChild(el("p", "ep-runtime", (ep.runtime || "~5:00") + "  ·  " + (ep.number === "1" ? "SEASON 1 PREMIERE" : "SEASON 1")));
      body.appendChild(el("p", "ep-desc", ep.description));
      body.appendChild(el("span", "ep-more", "DETAILS & SCREENPLAY →"));
      card.appendChild(body);
      card.addEventListener("click", function () { openEpisodeModal(ep); });
      grid.appendChild(card);
    });
  }

  function escHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }

  function openEpisodeModal(ep) {
    var modal = document.getElementById("ep-modal");
    if (!modal) return;
    var img = modal.querySelector("#ep-modal-img");
    img.src = ep.artwork; img.alt = ep.title;
    modal.querySelector("#ep-modal-num").textContent = "EP " + String(ep.number).padStart(2, "0");
    modal.querySelector("#ep-modal-status").textContent = ep.status || "IN PRODUCTION";
    modal.querySelector("#ep-modal-title").textContent = ep.title;
    modal.querySelector("#ep-modal-runtime").textContent = (ep.runtime || "~5:00") + " · Google Flow · 16:9";
    modal.querySelector("#ep-modal-synopsis").textContent = ep.synopsis || ep.description || "";
    modal.querySelector("#ep-modal-scenes").textContent = ep.scenes ? "KEY MOMENTS: " + ep.scenes : "";
    modal.querySelector("#ep-modal-note").textContent = "Art: " + (ep.artworkNote || "klatka / wizualizacja") + ". Epizod w produkcji — to nie finalne ujęcia.";
    var watch = modal.querySelector("#ep-modal-watch");
    var video = content.videos.find(function (v) { return v.id === ep.videoId; });
    watch.style.display = video ? "inline-flex" : "none";
    watch.onclick = video ? function () { window.VideoPlayer.open(video); } : null;
    var sp = modal.querySelector("#ep-modal-screenplay");
    sp.href = ep.screenplayPath || "series/natan-the-hidden-warrior/screenplay.html?ep=" + ep.number;
    openDetailModal(modal);
  }

  function renderAbout() {
    var section = document.getElementById("about");
    section.querySelector(".kicker").textContent = content.about.kicker;
    section.querySelector(".section-title").textContent = content.about.title;
    section.querySelector(".about-text").textContent = content.about.description;
  }

  function renderFooter() {
    var f = content.footer;
    var footer = document.querySelector("footer");
    footer.querySelector(".footer-logo img").src = "assets/logos/logo.svg";
    footer.querySelector(".footer-logo img").alt = f.logoText + " logo";
    footer.querySelector(".footer-logo .brand-name").textContent = f.logoText;
    footer.querySelector(".footer-brand p").textContent = f.tagline;

    var port = footer.querySelector(".footer-portfolio");
    port.querySelector("h4").textContent = f.portfolioTitle;
    f.portfolioLinks.forEach(function (l) {
      var a = el("a", null, l.label); a.href = l.href; port.appendChild(a);
    });

    var proj = footer.querySelector(".footer-projects");
    proj.querySelector("h4").textContent = f.projectsTitle;
    f.projectsLinks.forEach(function (l) {
      var a = el("a", null, l.label); a.href = l.href; proj.appendChild(a);
    });

    var contact = footer.querySelector(".footer-contact");
    contact.querySelector("h4").textContent = f.contactTitle;
    var mail = el("a", null, f.contactEmail);
    mail.href = "mailto:" + f.contactEmail;
    contact.appendChild(mail);
    contact.appendChild(el("p", null, f.contactNote));

    footer.querySelector(".copyright span").textContent = f.copyright;
  }

  // Section order + visibility, driven by content.page.sectionOrder.
  // Sections missing from the array are hidden.
  var ALL_SECTIONS = ["home", "featured", "videos", "characters", "episodes", "about"];
  function applySectionOrder() {
    var order = (content.page && Array.isArray(content.page.sectionOrder) && content.page.sectionOrder.length)
      ? content.page.sectionOrder : ALL_SECTIONS;
    var mainEl = document.getElementById("main");
    ALL_SECTIONS.forEach(function (id) {
      var s = document.getElementById(id);
      if (!s) return;
      var idx = order.indexOf(id);
      if (idx === -1) { s.style.display = "none"; return; }
      s.style.display = "";
    });
    order.forEach(function (id) {
      var s = document.getElementById(id);
      if (s) mainEl.appendChild(s);
    });
  }

  function initReveal() {
    if (reducedMotion || !("IntersectionObserver" in window)) {
      document.querySelectorAll(".reveal").forEach(function (e) { e.classList.add("in"); });
      return;
    }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("in"); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(function (e) { obs.observe(e); });
  }

  function initParticles() {
    var canvas = document.getElementById("particles");
    if (!canvas || reducedMotion) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var particles = [];
    var raf = null;

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.offsetWidth * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function accentColor() {
      return getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#4da3ff";
    }
    function seed() {
      particles = [];
      var count = Math.min(70, Math.floor(canvas.offsetWidth / 18));
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * canvas.offsetWidth,
          y: Math.random() * canvas.offsetHeight,
          r: Math.random() * 1.8 + 0.4,
          vx: (Math.random() - 0.5) * 0.25,
          vy: -(Math.random() * 0.3 + 0.08),
          a: Math.random() * 0.5 + 0.15
        });
      }
    }
    function tick() {
      ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);
      var color = accentColor();
      particles.forEach(function (p) {
        p.x += p.vx; p.y += p.vy;
        if (p.y < -4) { p.y = canvas.offsetHeight + 4; p.x = Math.random() * canvas.offsetWidth; }
        if (p.x < -4) p.x = canvas.offsetWidth + 4;
        if (p.x > canvas.offsetWidth + 4) p.x = -4;
        ctx.globalAlpha = p.a;
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    }
    function start() { if (!raf) tick(); }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = null; } }

    resize(); seed(); start();
    window.addEventListener("resize", function () { resize(); seed(); });
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { e.isIntersecting ? start() : stop(); });
    }).observe(canvas);
  }

  function initParallax() {
    if (reducedMotion) return;
    var mediaBox = document.querySelector(".hero-media");
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY;
        if (y < window.innerHeight) mediaBox.style.transform = "translateY(" + y * 0.25 + "px)";
        ticking = false;
      });
    }, { passive: true });
  }

  function boot() {
    window.ContentLoader.loadAll().then(function (result) {
      content = result.content;
      document.title = content.site.title;
      document.documentElement.lang = content.site.language || "en";

      if (result.draft) {
        var draftNote = el("div", "fallback-note",
          "DRAFT PREVIEW — this is the unsaved working copy from admin.html (localStorage), not the published version. Save content.json to the repository to publish it.");
        document.body.insertBefore(draftNote, document.body.firstChild);
      } else if (result.usedFallback) {
        var note = el("div", "fallback-note",
          "Note: content.json could not be loaded (opened via file://?). Showing the built-in fallback copy. Serve the folder over HTTP for live editing — see README.md.");
        document.body.insertBefore(note, document.body.firstChild);
      }

      renderNav();
      renderHero();
      renderFeatured();
      window.Gallery.render(content);
      // renderCharacters() disabled: cast grid is rendered + wired by js/characters.js (content/characters.json)
      renderEpisodes();
      renderAbout();
      renderFooter();

      wireDetailModals();
    window.VideoPlayer.init();
      window.DesignStudio.init(result.design);
      initReveal();
      initParticles();
      initParallax();
    }).catch(function (err) {
      console.error("NATAN STUDIO ANIME: failed to initialise.", err);
      var note = el("div", "fallback-note",
        "Something went wrong while loading the site. Please serve this folder over HTTP (see README.md) and check the browser console.");
      document.body.insertBefore(note, document.body.firstChild);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
