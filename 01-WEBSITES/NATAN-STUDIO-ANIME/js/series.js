/* ============================================================
   NATAN STUDIO ANIME — series page (series/natan-the-hidden-warrior)
   Loads all copy from content/series/season-01/series.json.
   Videos reuse content.json. Renders into existing section shells.
   ============================================================ */
(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var videosById = {};

  var SITE_ROOT = "../../";
  function rootAsset(p) {
    if (!p) return p;
    if (/^(https?:)?\/\//.test(p) || p.indexOf("data:") === 0 || p.charAt(0) === "/") return p;
    if (p.indexOf("../") === 0) return p; // already relative to this page
    return SITE_ROOT + p;
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function fetchJSON(url) {
    return fetch(url, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status + " for " + url);
      return r.json();
    });
  }
  function isVideoFile(src) { return /\.(mp4|webm|mov|ogg)$/i.test(src || ""); }

  function renderHero(s) {
    var hero = document.getElementById("home");
    var media = hero.querySelector(".hero-media");
    if (s.series.heroVideo) {
      var v = document.createElement("video");
      v.autoplay = true; v.muted = true; v.loop = true; v.playsInline = true;
      v.src = s.series.heroVideo;
      if (s.series.heroPoster) v.poster = s.series.heroPoster;
      media.appendChild(v);
    } else if (s.series.heroPoster) {
      var img = document.createElement("img");
      img.src = s.series.heroPoster; img.alt = s.series.title + " key visual";
      media.appendChild(img);
    }
    document.getElementById("series-tagline").textContent = s.series.tagline;
    document.getElementById("series-format").textContent = s.series.format + "  ·  " + s.series.genre;
    document.getElementById("series-status").textContent = s.series.status;
    document.getElementById("watch-trailer").addEventListener("click", function () {
      var trailer = videosById["cinematic-showcase"] || videosById[Object.keys(videosById)[0]];
      if (trailer) window.VideoPlayer.open(trailer);
    });
  }

  function renderTeaser(s) {
    document.getElementById("series-teaser").textContent = s.teaser;
    document.getElementById("trailer-narration").textContent = s.trailerNarration;
    var chips = document.getElementById("tagline-chips");
    [s.series.tagline].concat(s.series.alternateTaglines).forEach(function (t) {
      chips.appendChild(el("span", null, t));
    });
    document.getElementById("series-synopsis").textContent = s.synopsis;
    document.getElementById("season-intro").textContent = s.seasonIntro;
  }

  function renderEpisodes(s) {
    var list = document.getElementById("episode-list");
    s.episodes.forEach(function (ep) {
      var row = el("article", "ep-row reveal");

      var num = el("div", "ep-num");
      num.appendChild(el("div", "n", String(ep.number).padStart(2, "0")));
      num.appendChild(el("div", "s", "EPISODE"));
      row.appendChild(num);

      var body = el("div", "ep-body");
      body.appendChild(el("h3", null, ep.title));
      body.appendChild(el("div", "ep-teaser", ep.teaser));
      body.appendChild(el("p", "ep-synopsis", ep.synopsis));
      var meta = el("div", "ep-meta");
      meta.appendChild(el("span", null, "⏱ " + ep.runtime));
      meta.appendChild(el("span", null, "● " + ep.status));
      meta.appendChild(el("span", null, "Cast: " + ep.characters.join(", ")));
      meta.appendChild(el("span", null, "Loc: " + ep.locations.join(" · ")));
      body.appendChild(meta);
      var actions = el("div", "ep-actions");
      var video = videosById[ep.videoId];
      if (video) {
        var watch = el("button", "btn btn-primary", "WATCH SCENE");
        watch.type = "button";
        watch.addEventListener("click", function () { window.VideoPlayer.open(video); });
        actions.appendChild(watch);
      }
      var read = el("a", "btn btn-ghost", "READ SCREENPLAY");
      read.href = "screenplay.html?ep=" + ep.number;
      actions.appendChild(read);
      body.appendChild(actions);
      row.appendChild(body);

      var mediaBox = el("div", "ep-media");
      var art = ep.artwork || (video && video.poster);
      if (art) {
        var ai = document.createElement("img");
        ai.src = art;
        ai.alt = ep.title + " — artwork";
        ai.loading = "lazy"; ai.decoding = "async";
        ai.width = 640; ai.height = 360;
        mediaBox.appendChild(ai);
      }
      row.appendChild(mediaBox);

      list.appendChild(row);
    });
  }

  function renderCharacters(s) {
    var grid = document.getElementById("series-characters");
    s.characters.forEach(function (c) {
      var card = el("article", "char-card reveal");
      var m = el("div", "char-media");
      if (isVideoFile(c.image)) {
        var v = document.createElement("video");
        v.muted = true; v.loop = true; v.playsInline = true; v.preload = "metadata"; v.src = c.image;
        m.appendChild(v);
      } else {
        var img = document.createElement("img");
        img.src = c.image; img.alt = c.imageAlt || c.name; img.loading = "lazy";
        m.appendChild(img);
      }
      card.appendChild(m);
      var body = el("div", "char-body");
      body.appendChild(el("h3", null, c.name));
      body.appendChild(el("div", "char-role", c.role));
      body.appendChild(el("p", null, c.description));
      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  function renderLocations(s) {
    var grid = document.getElementById("series-locations");
    s.locations.forEach(function (loc) {
      var fig = el("figure", "loc-card reveal");
      var img = document.createElement("img");
      img.src = loc.image; img.alt = loc.name; img.loading = "lazy";
      fig.appendChild(img);
      var cap = el("figcaption");
      cap.appendChild(el("strong", null, loc.name));
      cap.appendChild(el("span", null, loc.description));
      fig.appendChild(cap);
      grid.appendChild(fig);
    });
  }

  function renderTimeline(s) {
    var tl = document.getElementById("series-timeline");
    s.timeline.forEach(function (step) {
      var div = el("div", "timeline-step reveal");
      div.appendChild(el("div", "day", step.step));
      div.appendChild(el("h3", null, step.label));
      div.appendChild(el("p", null, step.description));
      tl.appendChild(div);
    });
  }

  function renderDocs(s) {
    var list = document.getElementById("docs-list");
    s.productionDocs.forEach(function (doc) {
      var a = el("a");
      a.href = doc.path;
      a.appendChild(el("span", null, doc.label));
      a.appendChild(el("small", null, (doc.path.split("/").pop())));
      list.appendChild(a);
    });
  }


  var SHOTS_BASE = "../../assets/images/screenshots/";
  var shotsState = { all: [], filter: "all" };

  function renderShots(manifest) {
    var grid = document.getElementById("shots-grid");
    var filters = document.getElementById("shots-filters");
    if (!grid || !filters || !manifest) return;
    shotsState.all = manifest.shots || [];

    var clips = [];
    shotsState.all.forEach(function (s) { if (clips.indexOf(s.clip) === -1) clips.push(s.clip); });
    var labels = {};
    shotsState.all.forEach(function (s) { labels[s.clip] = s.clipLabel; });

    function paintFilters() {
      filters.innerHTML = "";
      function mk(id, text) {
        var b = el("button", "shots-filter" + (shotsState.filter === id ? " active" : ""), text);
        b.type = "button";
        b.addEventListener("click", function () { shotsState.filter = id; paintFilters(); paintGrid(); });
        filters.appendChild(b);
      }
      mk("all", "ALL (" + shotsState.all.length + ")");
      clips.forEach(function (c) { mk(c, c.toUpperCase().replace(/-/g, " ")); });
    }

    function paintGrid() {
      grid.innerHTML = "";
      var list = shotsState.filter === "all" ? shotsState.all : shotsState.all.filter(function (s) { return s.clip === shotsState.filter; });
      if (!list.length) { grid.appendChild(el("div", "shot-empty", "Brak klatek.")); return; }
      list.forEach(function (s) {
        var b = el("button", "shot-item");
        b.type = "button";
        b.setAttribute("aria-label", "Powiększ klatkę " + s.time);
        var img = document.createElement("img");
        img.loading = "lazy";
        img.decoding = "async";
        img.width = 1280; img.height = 720;
        img.src = SHOTS_BASE + s.file;
        img.alt = s.alt;
        b.appendChild(img);
        var t = el("span", "shot-time", s.time);
        b.appendChild(t);
        b.addEventListener("click", function () { openLightbox(s); });
        grid.appendChild(b);
      });
    }

    paintFilters();
    paintGrid();
  }

  var lightboxState = { index: -1, list: [] };

  function openLightbox(shot) {
    var list = shotsState.filter === "all" ? shotsState.all : shotsState.all.filter(function (x) { return x.clip === shotsState.filter; });
    lightboxState.list = list;
    lightboxState.index = list.findIndex(function (x) { return x.id === shot.id; });
    renderLightbox(shot);
    var box = document.getElementById("shot-lightbox");
    if (!box) return;
    box.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function stepLightbox(delta) {
    if (!lightboxState.list.length) return;
    lightboxState.index = (lightboxState.index + delta + lightboxState.list.length) % lightboxState.list.length;
    renderLightbox(lightboxState.list[lightboxState.index]);
  }
  function renderLightbox(shot) {
    document.getElementById("shot-lightbox-img").src = SHOTS_BASE + shot.file;
    document.getElementById("shot-lightbox-img").alt = shot.alt;
    document.getElementById("shot-lightbox-caption").textContent = shot.clipLabel + " — klatka " + shot.time + "  (" + (lightboxState.index + 1) + "/" + lightboxState.list.length + ")  ·  ← → nawigacja";
  }
  function closeLightbox() {
    var box = document.getElementById("shot-lightbox");
    if (!box) return;
    box.classList.remove("open");
    document.body.style.overflow = "";
  }
  (function wireLightbox() {
    var box = document.getElementById("shot-lightbox");
    if (!box) return;
    box.addEventListener("click", function (e) { if (e.target === box || e.target.classList.contains("shot-lightbox-close")) closeLightbox(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeLightbox();
      if (!document.getElementById("shot-lightbox").classList.contains("open")) return;
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    });
  })();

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

  Promise.all([
    fetchJSON("../../content/series/season-01/series.json"),
    fetchJSON("../../content/content.json"),
    fetchJSON("../../content/design-config.json"),
    fetchJSON("../../assets/images/screenshots/screenshots.json")
  ]).then(function (res) {
    var series = res[0], content = res[1], design = res[2], shots = res[3];
    (content.videos || []).forEach(function (v) {
      videosById[v.id] = Object.assign({}, v, { src: rootAsset(v.src), poster: rootAsset(v.poster) });
    });

    renderHero(series);
    renderTeaser(series);
    renderEpisodes(series);
    renderCharacters(series);
    renderLocations(series);
    renderTimeline(series);
    renderDocs(series);
    renderShots(shots);

    window.VideoPlayer.init();
    window.DesignStudio.init(design);
    initReveal();
  }).catch(function (err) {
    console.error("Series page failed to load content:", err);
    var note = el("div", "fallback-note",
      "Nie udało się wczytać danych serii. Otwórz stronę przez serwer HTTP (zobacz README.md) lub sprawdź konsolę przeglądarki.");
    document.body.insertBefore(note, document.body.firstChild);
  });
})();
