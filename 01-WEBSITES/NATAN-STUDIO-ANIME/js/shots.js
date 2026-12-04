/* ============================================================
   NATAN STUDIO ANIME — 50 Shot Collection Interactive Sliders
   4 independent category carousels, global aspect/grade/search
   filters, hover previews, drag-to-scroll & Full HD lightbox.
   ============================================================ */
(function () {
  "use strict";

  var DATA = null;
  var state = { aspect: "all", grade: "all", query: "" };
  var activeModalList = [];
  var activeModalIndex = -1;
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var supportsHover = window.matchMedia("(hover: hover)").matches;

  function esc(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function normalizeGrade(g) {
    var s = String(g || "").toLowerCase();
    if (s.indexOf("noir") === 0 || s === "impact") return "noir";
    if (s.indexOf("soft") === 0) return "soft";
    if (s.indexOf("warm") === 0) return "warm";
    if (s.indexOf("cine") === 0) return "cine";
    if (s === "golden") return "golden";
    if (s === "cold") return "cold";
    if (s === "flashback") return "warm";
    return s;
  }

  function matchesFilters(shot) {
    if (state.aspect !== "all" && shot.aspect !== state.aspect) return false;
    if (state.grade !== "all" && normalizeGrade(shot.grade) !== state.grade) return false;
    if (state.query) {
      var hay = [
        shot.id, shot.title, shot.polishTitle, shot.description,
        shot.effectSummary, shot.grade, shot.sourceFile, shot.aspect
      ].join(" ").toLowerCase();
      if (hay.indexOf(state.query) === -1) return false;
    }
    return true;
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function buildCard(shot, categoryShots, idxInCat) {
    var card = document.createElement("button");
    card.type = "button";
    card.className = "shot-card";
    card.setAttribute("data-shot-id", shot.id);
    card.setAttribute("aria-label", shot.id + " — " + shot.polishTitle + " (" + shot.aspect + ", " + shot.duration.toFixed(2) + " s)");

    var isVert = shot.aspect === "9:16";
    var stageClass = "shot-stage " + (isVert ? "aspect-9-16" : "aspect-16-9");

    card.innerHTML =
      '<span class="' + stageClass + '">' +
        (isVert ? '<img class="stage-blur-bg" src="' + esc(shot.thumb) + '" alt="" aria-hidden="true" loading="lazy" />' : '') +
        '<img class="stage-thumb" src="' + esc(shot.thumb) + '" alt="' + esc(shot.id + " " + shot.title) + '" loading="lazy" />' +
        '<video class="stage-video" muted loop playsinline preload="none" data-src="' + esc(shot.video) + '" aria-hidden="true"></video>' +
        '<span class="shot-top-badges">' +
          '<span class="shot-id-badge">' + esc(shot.id) + '</span>' +
          '<span class="shot-aspect-badge' + (isVert ? " vertical" : "") + '">' + esc(shot.aspect) + ' · ' + esc(shot.resolution) + '</span>' +
        '</span>' +
        '<span class="shot-play-circle" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>' +
        '<span class="shot-bottom-badges">' +
          '<span class="shot-dur-badge">' + shot.duration.toFixed(2) + ' s</span>' +
          '<span class="shot-audio-badge' + (shot.audio ? "" : " silent") + '">' + (shot.audio ? "AUDIO AAC" : "BEZ AUDIO") + '</span>' +
        '</span>' +
      '</span>' +
      '<span class="shot-body">' +
        '<h3 class="shot-title">' + esc(shot.title) + '</h3>' +
        '<span class="shot-pl-title">' + esc(shot.polishTitle) + '</span>' +
        '<p class="shot-desc">' + esc(shot.description) + '</p>' +
        '<span class="shot-tags">' +
          '<span class="shot-tag grade">' + esc(shot.grade) + '</span>' +
          '<span class="shot-tag">grain ' + esc(shot.grain) + '</span>' +
          '<span class="shot-tag">24 fps</span>' +
        '</span>' +
      '</span>';

    var didDrag = false;
    card.addEventListener("pointerdown", function () { didDrag = false; });
    card.addEventListener("pointermove", function (e) { if (e.buttons === 1) didDrag = true; });
    card.addEventListener("click", function () {
      if (didDrag) return;
      openModal(categoryShots, idxInCat);
    });

    if (!reducedMotion && supportsHover) {
      var hoverTimer = null;
      card.addEventListener("mouseenter", function () {
        hoverTimer = setTimeout(function () {
          var v = card.querySelector("video.stage-video");
          if (!v) return;
          if (!v.src) v.src = v.getAttribute("data-src");
          var p = v.play();
          card.classList.add("playing-preview");
          if (p && p.catch) p.catch(function () { card.classList.remove("playing-preview"); });
        }, 220);
      });
      card.addEventListener("mouseleave", function () {
        clearTimeout(hoverTimer);
        var v = card.querySelector("video.stage-video");
        card.classList.remove("playing-preview");
        if (v) { v.pause(); try { v.currentTime = 0; } catch (e) {} }
      });
    }

    return card;
  }

  function wireSlider(sectionEl, itemCount) {
    var track = sectionEl.querySelector(".slider-track");
    var prevBtn = sectionEl.querySelector(".slider-prev");
    var nextBtn = sectionEl.querySelector(".slider-next");
    var counterEl = sectionEl.querySelector(".slider-counter");
    var fillEl = sectionEl.querySelector(".slider-progress-fill");
    var dotsEl = sectionEl.querySelector(".slider-dots");
    if (!track || itemCount === 0) return;

    function getStep() {
      var first = track.querySelector(".shot-card");
      if (!first) return 360;
      var style = window.getComputedStyle(track);
      var gap = parseFloat(style.columnGap || style.gap || "20") || 20;
      return first.getBoundingClientRect().width + gap;
    }

    function updateUI() {
      var maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      var sl = track.scrollLeft;
      var step = getStep();
      var activeIdx = Math.min(itemCount - 1, Math.max(0, Math.round(sl / step)));

      if (prevBtn) prevBtn.disabled = sl <= 6;
      if (nextBtn) nextBtn.disabled = sl >= maxScroll - 6 || maxScroll <= 2;

      if (counterEl) {
        counterEl.innerHTML = "<strong>" + pad2(activeIdx + 1) + "</strong> / " + pad2(itemCount);
      }
      if (fillEl) {
        var pct = maxScroll <= 2 ? 100 : Math.min(100, Math.max(10, ((sl + track.clientWidth) / track.scrollWidth) * 100));
        fillEl.style.width = pct.toFixed(1) + "%";
      }
      if (dotsEl) {
        dotsEl.querySelectorAll(".slider-dot").forEach(function (d, i) {
          d.classList.toggle("active", i === activeIdx);
          d.setAttribute("aria-current", i === activeIdx ? "true" : "false");
        });
      }
    }

    // Pagination dots
    if (dotsEl) {
      dotsEl.innerHTML = "";
      for (var i = 0; i < itemCount; i++) {
        (function (idx) {
          var dot = document.createElement("button");
          dot.type = "button";
          dot.className = "slider-dot" + (idx === 0 ? " active" : "");
          dot.setAttribute("aria-label", "Slajd " + (idx + 1));
          dot.addEventListener("click", function () {
            track.scrollTo({ left: idx * getStep(), behavior: "smooth" });
          });
          dotsEl.appendChild(dot);
        })(i);
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        track.scrollBy({ left: -getStep() * 1.5, behavior: "smooth" });
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        track.scrollBy({ left: getStep() * 1.5, behavior: "smooth" });
      });
    }

    // Drag-to-scroll on desktop
    var isDown = false, startX = 0, startScroll = 0;
    track.addEventListener("mousedown", function (e) {
      if (e.button !== 0) return;
      isDown = true;
      startX = e.pageX;
      startScroll = track.scrollLeft;
      track.classList.add("dragging");
    });
    window.addEventListener("mouseup", function () {
      if (!isDown) return;
      isDown = false;
      track.classList.remove("dragging");
    });
    track.addEventListener("mousemove", function (e) {
      if (!isDown) return;
      var dx = e.pageX - startX;
      if (Math.abs(dx) > 4) {
        e.preventDefault();
        track.scrollLeft = startScroll - dx * 1.15;
      }
    });

    track.addEventListener("scroll", updateUI, { passive: true });
    window.addEventListener("resize", updateUI);
    setTimeout(updateUI, 40);
  }

  function renderCategories() {
    var root = document.getElementById("categories-root");
    if (!root || !DATA) return;
    root.innerHTML = "";

    var totalVisible = 0;

    DATA.categories.forEach(function (cat) {
      var allInCat = DATA.shots.filter(function (s) { return s.category === cat.id; });
      var filtered = allInCat.filter(matchesFilters);
      totalVisible += filtered.length;

      var sec = document.createElement("section");
      sec.className = "cat-section";
      sec.id = "cat-" + cat.id;
      sec.setAttribute("aria-label", cat.title);

      var missingInCat = DATA.missing.filter(function (m) { return m.category === cat.id; }).length;
      var countText = filtered.length + " z " + allInCat.length + " gotowych ujęć" +
        (missingInCat ? " · +" + missingInCat + " w produkcji" : "");

      sec.innerHTML =
        '<div class="wrap">' +
          '<div class="cat-head">' +
            '<div class="cat-head-copy">' +
              '<span class="kicker">' + esc(cat.kicker) + ' · ' + esc(countText) + '</span>' +
              '<h2 class="section-title">' + esc(cat.title) + '</h2>' +
              '<p class="cat-subtitle">' + esc(cat.subtitle) + '</p>' +
              '<p class="cat-desc">' + esc(cat.description) + '</p>' +
            '</div>' +
            (filtered.length > 0
              ? '<div class="slider-controls">' +
                  '<button class="slider-btn slider-prev" type="button" aria-label="Poprzednie ujęcia w kategorii ' + esc(cat.title) + '">←</button>' +
                  '<span class="slider-counter" aria-live="polite"><strong>01</strong> / ' + pad2(filtered.length) + '</span>' +
                  '<button class="slider-btn slider-next" type="button" aria-label="Następne ujęcia w kategorii ' + esc(cat.title) + '">→</button>' +
                '</div>'
              : '') +
          '</div>' +
          '<div class="slider-viewport"></div>' +
        '</div>';

      var vp = sec.querySelector(".slider-viewport");
      if (filtered.length === 0) {
        vp.innerHTML = '<div class="slider-empty">Brak ujęć w kategorii <strong>' + esc(cat.title) + '</strong> dla aktualnie wybranych filtrów. Wyczyść filtry, aby zobaczyć wszystkie ujęcia.</div>';
      } else {
        var track = document.createElement("div");
        track.className = "slider-track";
        track.setAttribute("role", "list");
        filtered.forEach(function (shot, idx) {
          var card = buildCard(shot, filtered, idx);
          card.setAttribute("role", "listitem");
          track.appendChild(card);
        });
        vp.appendChild(track);

        var footer = document.createElement("div");
        footer.className = "slider-footer";
        footer.innerHTML =
          '<div class="slider-progress" aria-hidden="true"><div class="slider-progress-fill"></div></div>' +
          '<div class="slider-dots" role="tablist" aria-label="Nawigacja slajdów"></div>';
        vp.appendChild(footer);

        wireSlider(sec, filtered.length);
      }

      root.appendChild(sec);
    });

    var statusEl = document.getElementById("filter-status");
    if (statusEl) {
      statusEl.innerHTML = "Wyświetlono <strong>" + totalVisible + "</strong> z " + DATA.shots.length + " gotowych ujęć Full HD";
    }
  }

  function renderContinuityAndMissing() {
    var srcList = document.getElementById("source-list");
    if (srcList && DATA.sources) {
      srcList.innerHTML = DATA.sources.map(function (s) {
        return (
          '<article class="source-item">' +
            '<div class="source-item-top">' +
              '<strong>' + esc(s.label) + '</strong>' +
              '<code>' + esc(s.duration) + '</code>' +
            '</div>' +
            '<code>' + esc(s.file) + '</code>' +
            '<p>' + esc(s.summary) + '</p>' +
          '</article>'
        );
      }).join("");
    }

    var missingRoot = document.getElementById("missing-grid");
    if (missingRoot && DATA.missing) {
      missingRoot.innerHTML = DATA.missing.map(function (m) {
        return (
          '<article class="missing-card">' +
            '<div class="missing-head">' +
              '<span class="shot-id-badge">' + esc(m.id) + '</span>' +
              '<span class="missing-pill">WYMAGA ŹRÓDŁA</span>' +
            '</div>' +
            '<h3>' + esc(m.title) + '</h3>' +
            '<span class="shot-pl-title">' + esc(m.polishTitle) + ' · ' + esc(m.aspect) + ' · ' + m.targetDuration.toFixed(2) + ' s</span>' +
            '<p>' + esc(m.reason) + '</p>' +
          '</article>'
        );
      }).join("");
    }
  }

  /* ---------- Full HD Lightbox Modal ---------- */
  function openModal(list, index) {
    activeModalList = list;
    activeModalIndex = index;
    var backdrop = document.getElementById("shot-modal");
    if (!backdrop) return;
    renderModalShot();
    backdrop.classList.add("open");
    document.body.style.overflow = "hidden";
    var closeBtn = backdrop.querySelector("#shot-modal-close");
    if (closeBtn) closeBtn.focus();
  }

  function renderModalShot() {
    var backdrop = document.getElementById("shot-modal");
    var modal = backdrop.querySelector(".shot-modal");
    var shot = activeModalList[activeModalIndex];
    if (!shot) return;

    modal.classList.toggle("portrait-mode", shot.aspect === "9:16");
    backdrop.querySelector("#modal-shot-id").textContent = shot.id;
    backdrop.querySelector("#modal-shot-title").textContent = shot.title + " — " + shot.polishTitle;
    backdrop.querySelector("#modal-shot-desc").textContent = shot.description;

    var vid = backdrop.querySelector("#modal-video");
    vid.pause();
    vid.removeAttribute("src");
    vid.load();
    vid.src = shot.video;
    vid.poster = shot.thumb;
    var p = vid.play();
    if (p && p.catch) p.catch(function () {});

    var specs = backdrop.querySelector("#modal-specs");
    specs.innerHTML = [
      ["PROPORCJE", shot.aspect + " (" + shot.resolution + ")"],
      ["CZAS TRWANIA", shot.duration.toFixed(2) + " s · 24 fps"],
      ["GRADING / GRAIN", shot.grade + " · grain " + shot.grain],
      ["ŚCIEŻKA AUDIO", shot.audioLabel],
      ["ROZMIAR MP4", (shot.sizeKb / 1024).toFixed(2) + " MB"],
      ["PLIK ŹRÓDŁOWY", shot.sourceFile],
    ].map(function (pair) {
      return '<div class="spec-pill"><span>' + esc(pair[0]) + '</span><strong>' + esc(pair[1]) + '</strong></div>';
    }).join("");

    var dl = backdrop.querySelector("#modal-download");
    dl.href = shot.video;
    dl.setAttribute("download", shot.filename);

    var prevBtn = backdrop.querySelector("#modal-prev");
    var nextBtn = backdrop.querySelector("#modal-next");
    prevBtn.disabled = activeModalIndex <= 0;
    nextBtn.disabled = activeModalIndex >= activeModalList.length - 1;
    backdrop.querySelector("#modal-pos").textContent =
      pad2(activeModalIndex + 1) + " / " + pad2(activeModalList.length);
  }

  function closeModal() {
    var backdrop = document.getElementById("shot-modal");
    if (!backdrop) return;
    var vid = backdrop.querySelector("#modal-video");
    vid.pause();
    vid.removeAttribute("src");
    vid.load();
    backdrop.classList.remove("open");
    document.body.style.overflow = "";
  }

  function bindModal() {
    var backdrop = document.getElementById("shot-modal");
    if (!backdrop) return;
    backdrop.querySelector("#shot-modal-close").addEventListener("click", closeModal);
    backdrop.addEventListener("click", function (e) { if (e.target === backdrop) closeModal(); });
    backdrop.querySelector("#modal-prev").addEventListener("click", function () {
      if (activeModalIndex > 0) { activeModalIndex--; renderModalShot(); }
    });
    backdrop.querySelector("#modal-next").addEventListener("click", function () {
      if (activeModalIndex < activeModalList.length - 1) { activeModalIndex++; renderModalShot(); }
    });
    backdrop.querySelector("#modal-fs").addEventListener("click", function () {
      var vid = backdrop.querySelector("#modal-video");
      if (document.fullscreenElement) document.exitFullscreen();
      else if (vid.requestFullscreen) vid.requestFullscreen();
    });
    document.addEventListener("keydown", function (e) {
      if (!backdrop.classList.contains("open")) return;
      if (e.key === "Escape") closeModal();
      else if (e.key === "ArrowLeft" && activeModalIndex > 0) { activeModalIndex--; renderModalShot(); }
      else if (e.key === "ArrowRight" && activeModalIndex < activeModalList.length - 1) { activeModalIndex++; renderModalShot(); }
    });
  }

  function bindControls() {
    document.querySelectorAll("[data-aspect-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll("[data-aspect-filter]").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        state.aspect = btn.getAttribute("data-aspect-filter");
        renderCategories();
      });
    });

    document.querySelectorAll("[data-grade-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll("[data-grade-filter]").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        state.grade = btn.getAttribute("data-grade-filter");
        renderCategories();
      });
    });

    var search = document.getElementById("shot-search");
    if (search) {
      search.addEventListener("input", function () {
        state.query = search.value.trim().toLowerCase();
        renderCategories();
      });
    }

    var heroPlay = document.getElementById("hero-play-epic");
    if (heroPlay) {
      heroPlay.addEventListener("click", function () {
        var idx = DATA.shots.findIndex(function (s) { return s.id === "SHOT_50"; });
        if (idx >= 0) openModal(DATA.shots, idx);
      });
    }
  }

  function initDesignStudioCompat() {
    // Load Design Studio config so theme switcher stays 100% synced with main portfolio
    if (!window.DesignStudio) return;
    fetch("../content/design-config.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error("cfg"); return r.json(); })
      .then(function (cfg) { window.DesignStudio.init(cfg); })
      .catch(function () {
        try {
          var raw = localStorage.getItem("natan-studio-design");
          if (raw) {
            var parsed = JSON.parse(raw);
            if (parsed && parsed.theme) document.documentElement.setAttribute("data-theme", parsed.theme);
          }
        } catch (e) {}
      });
  }

  var booted = false;
  function boot(data) {
    if (booted) return;
    booted = true;
    DATA = data;
    bindControls();
    bindModal();
    renderCategories();
    renderContinuityAndMissing();
    initDesignStudioCompat();
  }

  document.addEventListener("DOMContentLoaded", function () {
    fetch("../content/shots-50.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(boot)
      .catch(function () {
        if (window.SHOTS_50_DATA) boot(window.SHOTS_50_DATA);
      });
  });
})();
