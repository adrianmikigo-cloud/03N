/* ============================================================
   NATAN STUDIO ANIME — Design Studio
   8 layouts x 6 themes = 48 combinations.
   Live preview, localStorage persistence, reset & save.
   ============================================================ */
(function () {
  "use strict";

  var STORAGE_KEY = "natan-studio-design";
  var design = null;
  var current = { layout: "cinematic-movie", theme: "midnight-blue" };
  var pending = { layout: null, theme: null };
  var livePreview = true;
  var toastTimer = null;

  function loadSaved() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (parsed && parsed.layout && parsed.theme) return parsed;
    } catch (e) { /* localStorage unavailable */ }
    return null;
  }

  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(current)); } catch (e) { /* ignore */ }
  }

  function toast(msg) {
    var t = document.getElementById("studio-toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2400);
  }

  function apply() {
    document.body.setAttribute("data-layout", current.layout);
    document.documentElement.setAttribute("data-theme", current.theme);
    refreshPanel();
  }

  function applyWithTransition() {
    document.body.classList.add("design-switching");
    setTimeout(function () {
      apply();
      document.body.classList.remove("design-switching");
    }, 180);
  }

  function nameOf(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].name;
    return id;
  }

  function refreshPanel() {
    var combo = document.getElementById("current-combo");
    if (combo) {
      combo.innerHTML = "Layout: <strong>" + nameOf(design.layouts, current.layout) + "</strong> · Theme: <strong>" +
        nameOf(design.themes, current.theme) + "</strong>";
    }
    document.querySelectorAll(".layout-card").forEach(function (card) {
      var id = card.getAttribute("data-layout-id");
      card.classList.toggle("selected", id === current.layout);
      card.classList.toggle("pending", id === pending.layout && id !== current.layout);
    });
    document.querySelectorAll(".theme-card").forEach(function (card) {
      var id = card.getAttribute("data-theme-id");
      card.classList.toggle("selected", id === current.theme);
      card.classList.toggle("pending", id === pending.theme && id !== current.theme);
    });
  }

  function selectLayout(id) {
    if (livePreview) {
      current.layout = id; pending.layout = null;
      applyWithTransition(); persist();
    } else {
      pending.layout = id; refreshPanel();
    }
  }

  function selectTheme(id) {
    if (livePreview) {
      current.theme = id; pending.theme = null;
      applyWithTransition(); persist();
    } else {
      pending.theme = id; refreshPanel();
    }
  }

  function buildPanel() {
    var layoutGrid = document.getElementById("layout-grid");
    var themeGrid = document.getElementById("theme-grid");
    if (!layoutGrid || !themeGrid) return;

    design.layouts.forEach(function (l) {
      var b = document.createElement("button");
      b.className = "layout-card";
      b.setAttribute("data-layout-id", l.id);
      b.innerHTML =
        '<span class="mini mini-' + l.id + '"><i></i><i></i><i></i><i></i><i></i></span>' +
        '<span class="lc-name">' + l.name + '</span>' +
        '<span class="lc-desc">' + l.description + '</span>';
      b.addEventListener("click", function () { selectLayout(l.id); });
      layoutGrid.appendChild(b);
    });

    design.themes.forEach(function (t) {
      var b = document.createElement("button");
      b.className = "theme-card";
      b.setAttribute("data-theme-id", t.id);
      var c = t.colors;
      b.innerHTML =
        '<span class="swatches">' +
          '<span style="background:' + c.background + '"></span>' +
          '<span style="background:' + c.surface + '"></span>' +
          '<span style="background:' + c.text + '"></span>' +
          '<span style="background:' + c.accent + '"></span>' +
          '<span style="background:' + c.accent2 + '"></span>' +
        '</span>' +
        '<span class="tc-name">' + t.name + '</span>' +
        '<span class="tc-desc">' + t.description + '</span>';
      b.addEventListener("click", function () { selectTheme(t.id); });
      themeGrid.appendChild(b);
    });

    var panel = document.getElementById("studio-panel");
    var openBtn = document.getElementById("studio-open");
    var closeBtn = document.getElementById("studio-close");
    openBtn.addEventListener("click", function () { panel.classList.add("open"); closeBtn.focus(); });
    closeBtn.addEventListener("click", function () { panel.classList.remove("open"); openBtn.focus(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && panel.classList.contains("open")) panel.classList.remove("open");
    });

    var liveToggle = document.getElementById("live-preview-toggle");
    liveToggle.checked = livePreview;
    liveToggle.addEventListener("change", function () {
      livePreview = liveToggle.checked;
      if (livePreview) {
        if (pending.layout) current.layout = pending.layout;
        if (pending.theme) current.theme = pending.theme;
        pending.layout = pending.theme = null;
        applyWithTransition(); persist();
      }
      toast(livePreview ? "Live preview ON" : "Live preview OFF — changes staged until SAVE");
    });

    document.getElementById("studio-save").addEventListener("click", function () {
      if (pending.layout) current.layout = pending.layout;
      if (pending.theme) current.theme = pending.theme;
      pending.layout = pending.theme = null;
      applyWithTransition(); persist();
      toast("Design saved — " + nameOf(design.layouts, current.layout) + " / " + nameOf(design.themes, current.theme));
    });

    document.getElementById("studio-reset").addEventListener("click", function () {
      current.layout = design.defaultLayout;
      current.theme = design.defaultTheme;
      pending.layout = pending.theme = null;
      applyWithTransition(); persist();
      toast("Design reset to defaults");
    });
  }

  function init(designConfig) {
    design = designConfig;
    var saved = loadSaved();
    if (saved) {
      // validate against known ids
      var okLayout = design.layouts.some(function (l) { return l.id === saved.layout; });
      var okTheme = design.themes.some(function (t) { return t.id === saved.theme; });
      if (okLayout) current.layout = saved.layout;
      if (okTheme) current.theme = saved.theme;
    }
    buildPanel();
    apply();
  }

  window.DesignStudio = { init: init, current: function () { return current; } };
})();
