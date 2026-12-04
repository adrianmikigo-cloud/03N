/* ============================================================
   NATAN STUDIO ANIME — Interactive screenplay viewer
   Loads per-episode scene-list.json; renders navigable scenes,
   search, copy-to-clipboard, print-friendly output.
   ============================================================ */
(function () {
  "use strict";

  var EP_COUNT = 5;
  var BASE = "../../content/series/season-01/episodes/episode-%0.2d/";
  var STORAGE_KEY = "natan-screenplay-pos";

  var state = { episode: 1, scenes: [], filtered: [], index: 0, query: "", epMeta: {} };

  function $(sel) { return document.querySelector(sel); }
  function $$(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function highlight(s) {
    if (!state.query) return esc(s);
    var q = state.query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return esc(s).replace(new RegExp("(" + q + ")", "gi"), "<mark>$1</mark>");
  }
  function toast(msg) {
    var t = $("#sp-toast");
    t.textContent = msg; t.classList.add("show");
    setTimeout(function () { t.classList.remove("show"); }, 2200);
  }
  function pad2(n) { return String(n).padStart(2, "0"); }
  function epUrl(n, file) { return BASE.replace("%0.2d", pad2(n)) + file; }

  // ---------- data loading ----------
  function loadEpisode(n, keepSceneIndex) {
    state.episode = n;
    return fetch(epUrl(n, "scene-list.json"), { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (data) {
        state.epMeta = data;
        state.scenes = data.scenes || [];
        applyFilter();
        var saved = safeStorageGet(STORAGE_KEY);
        var restoreIndex = 0;
        if (!keepSceneIndex && saved && saved.ep === n && typeof saved.scene === "number") {
          restoreIndex = Math.min(saved.scene, Math.max(0, state.filtered.length - 1));
        }
        state.index = restoreIndex;
        renderTabs();
        renderHead();
        renderSceneList();
        renderScene();
        renderPrint();
      })
      .catch(function (err) {
        $("#ep-heading").textContent = "Episode " + n + " — failed to load";
        $("#scene-card").innerHTML = '<div class="scene-grid"><p style="color:var(--text-dim)">Nie udało się wczytać <code>scene-list.json</code> (' + esc(err.message) + '). Otwórz stronę przez serwer HTTP — patrz README.md.</p></div>';
      });
  }

  function safeStorageGet(key) {
    try { return JSON.parse(localStorage.getItem(key) || "null"); } catch (e) { return null; }
  }
  function safeStorageSet(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* ignore */ }
  }

  // ---------- filtering / search ----------
  function sceneText(s) {
    return [s.id, s.title, s.location, s.intExt, (s.characters || []).join(" "),
      s.environment, s.action, s.emotions, s.camera, s.sound, s.lighting, s.transition,
      s.flowPrompt, s.references,
      (s.dialogue || []).map(function (d) { return d.speaker + " " + d.line; }).join(" ")
    ].join(" ").toLowerCase();
  }
  function applyFilter() {
    var q = state.query.trim().toLowerCase();
    state.filtered = !q ? state.scenes.slice() : state.scenes.filter(function (s) { return sceneText(s).indexOf(q) !== -1; });
  }

  // ---------- rendering ----------
  function renderTabs() {
    var wrap = $("#ep-tabs");
    wrap.innerHTML = "";
    for (var i = 1; i <= EP_COUNT; i++) {
      var b = document.createElement("button");
      b.className = "ep-tab" + (i === state.episode ? " active" : "");
      b.textContent = "EP " + i;
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", i === state.episode ? "true" : "false");
      (function (n) { b.addEventListener("click", function () { loadEpisode(n, true).then(function () { state.index = 0; renderSceneList(); renderScene(); }); }); })(i);
      wrap.appendChild(b);
    }
    $("#ep-title-note").textContent = state.epMeta.title ? ("EP " + state.episode + " — " + state.epMeta.title) : "";
  }

  function renderHead() {
    $("#ep-heading").textContent = "EPISODE " + state.episode + " — " + (state.epMeta.title || "");
    $("#ep-runtime").textContent = state.epMeta.runtime || "";
    $("#ep-status").textContent = state.epMeta.status || "IN PRODUCTION";
    $("#ep-locations").textContent = (state.epMeta.locations || []).slice(0, 4).join(" · ");
    $("#download-screenplay").href = epUrl(state.episode, "screenplay.md");
    $("#open-flow-prompts").href = epUrl(state.episode, "flow-prompts.md");
  }

  function renderSceneList() {
    var list = $("#scene-list");
    $("#scene-count").textContent = "(" + state.filtered.length + "/" + state.scenes.length + ")";
    list.innerHTML = "";
    if (!state.filtered.length) {
      list.appendChild(Object.assign(document.createElement("div"), { className: "no-match", textContent: "Brak scen dla: „" + state.query + "”" }));
      return;
    }
    state.filtered.forEach(function (s, i) {
      var b = document.createElement("button");
      b.className = "scene-item" + (i === state.index ? " active" : "");
      b.innerHTML = '<span class="si-id">' + esc(s.id) + " · " + esc(s.intExt) + " · " + esc(s.duration || "") + '</span>' +
        "<span>" + esc(s.title.replace(/^(INT|EXT)\.\s*/, "")) + "</span>" +
        "<small>" + esc(s.location || "") + "</small>";
      b.addEventListener("click", function () { state.index = i; renderSceneList(); renderScene(); });
      list.appendChild(b);
    });
  }

  function dialogueHTML(dialogue) {
    if (!dialogue || !dialogue.length) return '<p class="p-meta" style="color:var(--text-faint)">— brak dialogów w tej scenie —</p>';
    return '<div class="dialogue-block">' + dialogue.map(function (d) {
      return '<div class="dialogue-line"><b>' + highlight(d.speaker) + '</b><span>“' + highlight(d.line) + '”</span></div>';
    }).join("") + "</div>";
  }

  function fullSceneText(s) {
    var lines = [];
    lines.push("SCENE " + s.number + " — " + s.title);
    lines.push("ID: " + s.id + " | " + s.intExt + " | Duration: " + (s.duration || "?"));
    lines.push("LOCATION: " + (s.location || ""));
    lines.push("CHARACTERS: " + (s.characters || []).join(", "));
    lines.push("ENVIRONMENT: " + (s.environment || ""));
    lines.push("ACTION: " + (s.action || ""));
    lines.push("EMOTIONS: " + (s.emotions || ""));
    lines.push("CAMERA: " + (s.camera || ""));
    lines.push("DIALOGUE:");
    (s.dialogue || []).forEach(function (d) { lines.push("  " + d.speaker + ": " + d.line); });
    lines.push("SOUND: " + (s.sound || ""));
    lines.push("LIGHTING: " + (s.lighting || ""));
    lines.push("TRANSITION: " + (s.transition || ""));
    lines.push("GOOGLE FLOW PROMPT: " + (s.flowPrompt || ""));
    lines.push("REFERENCES: " + (s.references || ""));
    return lines.join("\n");
  }

  function copyText(text) {
    var done = function () { toast("Skopiowano do schowka."); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    } else { fallbackCopy(text); done(); }
  }
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    ta.remove();
  }

  function renderScene() {
    var s = state.filtered[state.index];
    var card = $("#scene-card");
    if (!s) {
      card.innerHTML = '<div class="scene-grid"><p style="color:var(--text-dim)">Brak wyników. Wyczyść wyszukiwanie, aby zobaczyć sceny.</p></div>';
      return;
    }
    var chips = (s.characters || []).map(function (c) { return "<span>" + highlight(c) + "</span>"; }).join("");
    card.innerHTML =
      '<div class="scene-card-head">' +
        '<div class="scene-number">' + esc(String(s.number).padStart(2, "0")) + '</div>' +
        "<h2>" + highlight(s.title) + '</h2>' +
        '<span class="scene-badge">' + esc(s.intExt || "SC") + " · " + esc(s.duration || "?") + "</span>" +
      "</div>" +
      '<div class="scene-grid">' +
        '<div class="fact-grid">' +
          '<div class="fact"><span>LOCATION</span><strong>' + highlight(s.location || "—") + "</strong></div>" +
          '<div class="fact"><span>DURATION</span><strong>' + esc(s.duration || "—") + "</strong></div>" +
          '<div class="fact"><span>INT / EXT</span><strong>' + esc(s.intExt || "—") + "</strong></div>" +
          '<div class="fact"><span>SCENE ID</span><strong>' + esc(s.id || "—") + "</strong></div>" +
        "</div>" +
        '<div class="scene-block"><h3>CHARACTERS</h3><div class="char-chips">' + chips + "</div></div>" +
        '<div class="scene-block"><h3>ENVIRONMENT</h3><p>' + highlight(s.environment || "—") + "</p></div>" +
        '<div class="scene-block"><h3>SCENE ACTION</h3><p>' + highlight(s.action || "—") + "</p></div>" +
        '<div class="scene-block"><h3>CHARACTER EMOTIONS</h3><p>' + highlight(s.emotions || "—") + "</p></div>" +
        '<div class="scene-block"><h3>DIALOGUE</h3>' + dialogueHTML(s.dialogue) + "</div>" +
        '<details class="scene-details"><summary>CAMERA / SOUND / LIGHTING / TRANSITION (rozwiń)</summary>' +
          '<div class="scene-block" style="margin-top:.6rem"><h3>CAMERA</h3><p>' + highlight(s.camera || "—") + "</p></div>" +
          '<div class="scene-block"><h3>SOUND</h3><p>' + highlight(s.sound || "—") + "</p></div>" +
          '<div class="scene-block"><h3>LIGHTING</h3><p>' + highlight(s.lighting || "—") + "</p></div>" +
          '<div class="scene-block"><h3>TRANSITION</h3><p>' + highlight(s.transition || "—") + "</p></div>" +
        "</details>" +
        '<div class="scene-block"><h3>GOOGLE FLOW VISUAL PROMPT</h3><div class="flow-prompt">' + highlight(s.flowPrompt || "—") + '</div>' +
          '<div class="prompt-actions">' +
            '<button type="button" data-copy-prompt>COPY PROMPT</button>' +
            '<button type="button" data-copy-scene>COPY FULL SCENE</button>' +
          "</div></div>" +
        '<div class="scene-block"><h3>CHARACTER CONSISTENCY / REFERENCES</h3><p>' + highlight(s.references || "—") + "</p></div>" +
      "</div>";

    card.querySelector("[data-copy-prompt]").addEventListener("click", function () { copyText(s.flowPrompt || ""); });
    card.querySelector("[data-copy-scene]").addEventListener("click", function () { copyText(fullSceneText(s)); });

    safeStorageSet(STORAGE_KEY, { ep: state.episode, scene: state.index });
    $("#prev-scene").disabled = state.index === 0;
    $("#next-scene").disabled = state.index >= state.filtered.length - 1;
  }

  // ---------- print container: whole episode ----------
  function renderPrint() {
    var c = $("#print-container");
    var meta = state.epMeta;
    var html = '<h1>NATAN: THE HIDDEN WARRIOR — Season 1</h1>' +
      "<h2>EPISODE " + esc(state.episode) + " — " + esc(meta.title || "") + "</h2>" +
      '<p class="p-meta">Runtime: ' + esc(meta.runtime || "?") + " · Status: " + esc(meta.status || "IN PRODUCTION") + " · Characters: " + esc((meta.characters || []).join(", ")) + "</p>" +
      '<p class="p-meta">Locations: ' + esc((meta.locations || []).join(" — ")) + "</p>";
    state.scenes.forEach(function (s) {
      html += "<h2>SCENE " + esc(s.number) + " — " + esc(s.title) + "</h2>";
      html += '<p class="p-meta">' + esc(s.intExt) + " · " + esc(s.duration || "") + " · " + esc(s.location || "") + "</p>";
      html += "<p><b>CHARACTERS:</b> " + esc((s.characters || []).join(", ")) + "</p>";
      html += "<p><b>ENVIRONMENT:</b> " + esc(s.environment || "") + "</p>";
      html += "<p><b>ACTION:</b> " + esc(s.action || "") + "</p>";
      html += "<p><b>EMOTIONS:</b> " + esc(s.emotions || "") + "</p>";
      html += "<p><b>CAMERA:</b> " + esc(s.camera || "") + "</p>";
      if (s.dialogue && s.dialogue.length) {
        html += '<div class="p-dialogue">' + s.dialogue.map(function (d) {
          return '<p><span class="p-speaker">' + esc(d.speaker) + "</span><br>" + esc(d.line) + "</p>";
        }).join("") + "</div>";
      }
      html += "<p><b>SOUND:</b> " + esc(s.sound || "") + "</p>";
      html += "<p><b>LIGHTING:</b> " + esc(s.lighting || "") + "</p>";
      html += "<p><b>TRANSITION:</b> " + esc(s.transition || "") + "</p>";
      html += "<p><b>GOOGLE FLOW PROMPT:</b> " + esc(s.flowPrompt || "") + "</p>";
      html += "<p><b>REFERENCES:</b> " + esc(s.references || "") + "</p>";
    });
    c.innerHTML = html;
  }

  // ---------- wire controls ----------
  var params = new URLSearchParams(window.location.search);
  var initialEp = parseInt(params.get("ep") || "1", 10);
  if (!(initialEp >= 1 && initialEp <= EP_COUNT)) initialEp = 1;

  $("#sp-search").addEventListener("input", function (e) {
    state.query = e.target.value;
    applyFilter();
    state.index = 0;
    renderSceneList();
    renderScene();
  });
  $("#prev-scene").addEventListener("click", function () {
    if (state.index > 0) { state.index--; renderSceneList(); renderScene(); }
  });
  $("#next-scene").addEventListener("click", function () {
    if (state.index < state.filtered.length - 1) { state.index++; renderSceneList(); renderScene(); }
  });
  $("#print-episode").addEventListener("click", function () { window.print(); });
  $("#season-select").addEventListener("change", function (e) {
    if (e.target.value !== "1") toast("Season 2 jest w przygotowaniu — zobacz story-bible.md.");
  });

  loadEpisode(initialEp, false);
})();
