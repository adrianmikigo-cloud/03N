/* NATAN STUDIO ANIME — MASTER MEDIA GALLERY
 * Automatically powered by ../media-index.json built by GitHub Actions.
 * Zero manual video/image entries, automatic cache-busting, 45s auto-refresh.
 */
(() => {
  "use strict";

  const INDEX_URL = "../media-index.json";
  const GITHUB_REPO = "https://github.com/adrianmikigo-cloud/03N";
  const FAV_KEY = "natan_master_gallery_favs_v1";
  const AUTO_REFRESH_MS = 45 * 1000;
  const PAGE_SIZE = 42;

  const CATEGORY_LABELS = {
    "google-flow-raw": "Google Flow RAW",
    trailers: "Zwiastun NEW SEASON",
    "shots-50": "50 Shot Collection",
    "series-video": "Wideo Serii",
    "videos-other": "Nowe Wideo",
    characters: "Character Bible",
    environments: "Sceneria 16:9",
    "bts-screenshots": "Klatka BTS",
    "posters-thumbs": "Plakat / Miniatura",
    "images-other": "Grafika",
  };

  const state = {
    doc: null,
    items: [],
    filtered: [],
    rendered: 0,
    knownIds: new Set(),
    lastRevision: null,
    cat: "all",
    folder: "",
    search: "",
    sort: "latest",
    dedupe: true,
    autoRefresh: true,
    favorites: new Set(),
    dlgIndex: -1,
  };

  const $ = (s) => document.querySelector(s);
  const el = {
    syncDot: $("#sync-dot"),
    syncTitle: $("#sync-title"),
    syncMeta: $("#sync-meta"),
    refreshBtn: $("#refresh-now-btn"),
    autoToggle: $("#auto-refresh-toggle"),
    newAlert: $("#new-alert"),
    stVideos: $("#st-videos"),
    stVideosSub: $("#st-videos-sub"),
    stFlow: $("#st-flow"),
    stImages: $("#st-images"),
    stImagesSub: $("#st-images-sub"),
    stFolders: $("#st-folders"),
    stDirsSub: $("#st-dirs-sub"),
    stRev: $("#st-rev"),
    stUpdated: $("#st-updated"),
    catTabs: $("#cat-tabs"),
    searchInput: $("#search-input"),
    folderSelect: $("#folder-select"),
    sortSelect: $("#sort-select"),
    dedupeToggle: $("#dedupe-toggle"),
    resultsSummary: $("#results-summary"),
    resetBtn: $("#reset-btn"),
    grid: $("#media-grid"),
    emptyBox: $("#empty-box"),
    emptyResetBtn: $("#empty-reset-btn"),
    moreBar: $("#more-bar"),
    loadMoreBtn: $("#load-more-btn"),
    sentinel: $("#sentinel"),
    dlg: $("#media-dialog"),
    dlgCounter: $("#dlg-counter"),
    dlgTitle: $("#dlg-title"),
    dlgFav: $("#dlg-fav"),
    dlgClose: $("#dlg-close"),
    dlgPrev: $("#dlg-prev"),
    dlgNext: $("#dlg-next"),
    dlgMediaBox: $("#dlg-media-box"),
    dlgMetaGrid: $("#dlg-meta-grid"),
    dlgOpen: $("#dlg-open"),
    dlgDownload: $("#dlg-download"),
    dlgCopyPath: $("#dlg-copy-path"),
    dlgGithub: $("#dlg-github"),
    toast: $("#toast"),
  };

  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const encodeRepoPath = (p) => p.split("/").map(encodeURIComponent).join("/");

  function formatBytes(b) {
    if (!Number.isFinite(b) || b < 0) return "—";
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
    return `${(b / (1024 * 1024)).toFixed(2)} MB`;
  }

  function formatDur(sec) {
    if (!Number.isFinite(sec) || sec <= 0) return "";
    const m = Math.floor(sec / 60);
    const s = sec - m * 60;
    return m > 0 ? `${m}:${s.toFixed(0).padStart(2, "0")}` : `${s.toFixed(1)}s`;
  }

  function formatDate(iso) {
    if (!iso) return "—";
    try {
      return new Date(iso).toLocaleString("pl-PL", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (_) {
      return iso;
    }
  }

  function isRecentlyAdded(item) {
    if (!item.updatedAt) return false;
    const ageMs = Date.now() - new Date(item.updatedAt).getTime();
    return Number.isFinite(ageMs) && ageMs < 48 * 3600 * 1000;
  }

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.hidden = true;
    }, 2600);
  }

  function loadFavs() {
    try {
      const arr = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
      if (Array.isArray(arr)) state.favorites = new Set(arr);
    } catch (_) {}
  }

  function saveFavs() {
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify([...state.favorites]));
    } catch (_) {}
  }

  /* ---------------- Fetch media-index.json (cache-busted) ---------------- */
  async function loadIndex({ silent = false } = {}) {
    if (!silent) {
      el.syncDot.className = "dot";
      el.syncTitle.textContent = "Sprawdzanie media-index.json…";
    }
    try {
      const res = await fetch(`${INDEX_URL}?v=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const doc = await res.json();
      const items = Array.isArray(doc.items) ? doc.items : [];

      const incomingIds = new Set(items.map((i) => i.id));
      let newlyAddedCount = 0;
      if (state.lastRevision !== null) {
        for (const id of incomingIds) {
          if (!state.knownIds.has(id)) newlyAddedCount += 1;
        }
      }

      const changed = state.lastRevision === null || doc.revision !== state.lastRevision || newlyAddedCount > 0;
      state.doc = doc;
      state.items = items;
      state.knownIds = incomingIds;
      state.lastRevision = doc.revision ?? 1;

      el.syncDot.className = "dot ok";
      el.syncTitle.textContent = `ONLINE · Rewizja #${state.lastRevision} (${items.length} plików)`;
      el.syncMeta.textContent = `Ostatni skan: ${formatDate(doc.generatedAt)} · Sprawdzenie: ${new Date().toLocaleTimeString("pl-PL")}`;

      if (newlyAddedCount > 0) {
        el.newAlert.textContent = `✨ Automatycznie wykryto ${newlyAddedCount} nowych materiałów w repozytorium — galeria została odświeżona!`;
        el.newAlert.hidden = false;
        showToast(`✨ +${newlyAddedCount} nowych materiałów w galerii!`);
      }

      if (changed) {
        updateStatsAndFolders();
        applyAndRender();
      }
    } catch (err) {
      el.syncDot.className = "dot err";
      el.syncTitle.textContent = "Błąd ładowania media-index.json";
      el.syncMeta.textContent = err.message;
    }
  }

  function basePool() {
    return state.dedupe ? state.items.filter((i) => !i.duplicateOf) : state.items;
  }

  function updateStatsAndFolders() {
    const s = state.doc?.stats || {};
    const pool = basePool();
    const videos = pool.filter((i) => i.type === "video");
    const flow = videos.filter((i) => i.category === "google-flow-raw");
    const images = pool.filter((i) => i.type === "image");

    el.stVideos.textContent = String(videos.length);
    el.stVideosSub.textContent = `Wszystkie pliki wideo: ${s.totalVideos ?? videos.length}`;
    el.stFlow.textContent = String(flow.length);
    el.stImages.textContent = String(images.length);
    el.stImagesSub.textContent = `Wszystkie pliki zdjęć: ${s.totalImages ?? images.length}`;
    el.stFolders.textContent = String(s.mediaFolders ?? new Set(pool.map((i) => i.folder)).size);
    el.stDirsSub.textContent = `Przeskanowane katalogi: ${s.scannedDirectories ?? "—"}`;
    el.stRev.textContent = `#${state.lastRevision}`;
    el.stUpdated.textContent = formatDate(state.doc?.generatedAt);

    // Tab counters
    const counts = {
      all: pool.length,
      videos: videos.length,
      "google-flow-raw": flow.length,
      trailers: pool.filter((i) => i.category === "trailers").length,
      "shots-50": pool.filter((i) => i.category === "shots-50").length,
      characters: pool.filter((i) => i.category === "characters").length,
      environments: pool.filter((i) => i.category === "environments").length,
      "bts-posters": pool.filter(
        (i) => i.category === "bts-screenshots" || i.category === "posters-thumbs" || i.category === "images-other",
      ).length,
      favorites: pool.filter((i) => state.favorites.has(i.id)).length,
    };
    for (const [k, v] of Object.entries(counts)) {
      const node = el.catTabs.querySelector(`[data-cnt="${k}"]`);
      if (node) node.textContent = String(v);
    }

    // Dynamic folder list (automatically includes any new folders like GOOGLE-FLOW/NEW-EPISODE/)
    const folderCounts = {};
    for (const it of pool) {
      folderCounts[it.folder] = (folderCounts[it.folder] || 0) + 1;
    }
    const opts = [`<option value="">Wszystkie foldery (${Object.keys(folderCounts).length})</option>`];
    for (const [folder, cnt] of Object.entries(folderCounts).sort((a, b) => a[0].localeCompare(b[0]))) {
      opts.push(
        `<option value="${esc(folder)}"${folder === state.folder ? " selected" : ""}>${esc(folder)} (${cnt})</option>`,
      );
    }
    el.folderSelect.innerHTML = opts.join("");
  }

  function matchesCategory(item, cat) {
    if (cat === "all") return true;
    if (cat === "videos") return item.type === "video";
    if (cat === "favorites") return state.favorites.has(item.id);
    if (cat === "bts-posters") {
      return (
        item.category === "bts-screenshots" ||
        item.category === "posters-thumbs" ||
        item.category === "images-other"
      );
    }
    return item.category === cat;
  }

  function applyAndRender() {
    const q = state.search.trim().toLowerCase();
    const pool = basePool();

    let list = pool.filter((it) => {
      if (!matchesCategory(it, state.cat)) return false;
      if (state.folder && it.folder !== state.folder) return false;
      if (q) {
        const hay = `${it.title} ${it.name} ${it.path} ${it.folder} ${it.category} ${it.flowId || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      const ta = Date.parse(a.updatedAt || "") || 0;
      const tb = Date.parse(b.updatedAt || "") || 0;
      switch (state.sort) {
        case "videos-first":
          if (a.type !== b.type) return a.type === "video" ? -1 : 1;
          return tb - ta || a.path.localeCompare(b.path);
        case "size-desc":
          return (b.size || 0) - (a.size || 0);
        case "name-asc":
          return a.name.localeCompare(b.name);
        case "path-asc":
          return a.path.localeCompare(b.path);
        case "latest":
        default:
          return tb - ta || a.path.localeCompare(b.path);
      }
    });

    state.filtered = list;
    state.rendered = 0;
    el.grid.innerHTML = "";

    const hasFilters = Boolean(q || state.folder || state.cat !== "all");
    el.resetBtn.hidden = !hasFilters;

    if (!list.length) {
      el.emptyBox.hidden = false;
      el.moreBar.hidden = true;
      el.resultsSummary.textContent = "0 pasujących materiałów";
      return;
    }

    el.emptyBox.hidden = true;
    renderNextChunk();
  }

  function renderNextChunk() {
    const total = state.filtered.length;
    if (state.rendered >= total) {
      el.moreBar.hidden = true;
      return;
    }
    const start = state.rendered;
    const end = Math.min(total, start + PAGE_SIZE);
    const frag = document.createDocumentFragment();

    for (let i = start; i < end; i += 1) {
      frag.appendChild(createCard(state.filtered[i], i));
    }

    el.grid.appendChild(frag);
    state.rendered = end;
    el.resultsSummary.textContent = `Wyświetlono ${state.rendered} z ${total} materiałów`;
    el.moreBar.hidden = state.rendered >= total;
  }

  function createCard(item, idx) {
    const fileUrl = `../${encodeRepoPath(item.path)}`;
    const thumbUrl = item.thumbnail ? `../${encodeRepoPath(item.thumbnail)}` : "";
    const isFav = state.favorites.has(item.id);
    const isVid = item.type === "video";
    const isFlow = item.category === "google-flow-raw";
    const isNew = isRecentlyAdded(item);

    const card = document.createElement("article");
    card.className = "media-card";
    card.innerHTML =
      `<div class="media-thumb-box" data-open-idx="${idx}">` +
      (thumbUrl
        ? `<img src="${esc(thumbUrl)}" alt="${esc(item.title)}" loading="lazy" decoding="async" />`
        : isVid
          ? `<video muted playsinline preload="metadata" src="${esc(fileUrl)}#t=0.5"></video>`
          : `<img src="${esc(fileUrl)}" alt="${esc(item.title)}" loading="lazy" decoding="async" />`) +
      `<div class="badge-row">` +
      `<span class="pill ${isVid ? "is-video" : ""}">${isVid ? "VIDEO" : item.ext.toUpperCase()}</span>` +
      (isFlow ? `<span class="pill is-flow">GOOGLE FLOW</span>` : "") +
      (isNew ? `<span class="pill is-new">NEW</span>` : "") +
      `</div>` +
      (isVid ? `<div class="play-badge" aria-hidden="true"><span>▶</span></div>` : "") +
      `<button type="button" class="fav-star${isFav ? " on" : ""}" data-fav-id="${esc(item.id)}" aria-label="Ulubione">${isFav ? "★" : "☆"}</button>` +
      (isVid && item.duration
        ? `<span class="dur-pill">${esc(formatDur(item.duration))}${item.width ? ` · ${item.width}×${item.height}` : ""}</span>`
        : item.width
          ? `<span class="dur-pill">${item.width}×${item.height}</span>`
          : "") +
      `</div>` +
      `<div class="media-body">` +
      `<h3 class="media-title" data-open-idx="${idx}" title="${esc(item.title)}">${esc(item.title)}</h3>` +
      `<div class="media-path" title="${esc(item.path)}">${esc(item.path)}</div>` +
      `<div class="media-chips">` +
      `<span class="mchip">${esc(CATEGORY_LABELS[item.category] || item.category)}</span>` +
      `<span class="mchip">${esc(formatBytes(item.size))}</span>` +
      (item.fps ? `<span class="mchip">${item.fps} fps</span>` : "") +
      `</div>` +
      `</div>`;

    return card;
  }

  /* ---------------- Lightbox ---------------- */
  function openDialog(idx) {
    if (idx < 0 || idx >= state.filtered.length) return;
    state.dlgIndex = idx;
    updateDialog();
    if (!el.dlg.open) el.dlg.showModal();
  }

  function stopDialogVideo() {
    const v = el.dlgMediaBox.querySelector("video");
    if (v) v.pause();
  }

  function updateDialog() {
    stopDialogVideo();
    const item = state.filtered[state.dlgIndex];
    if (!item) return;

    const fileUrl = `../${encodeRepoPath(item.path)}`;
    const thumbUrl = item.thumbnail ? `../${encodeRepoPath(item.thumbnail)}` : "";
    const isFav = state.favorites.has(item.id);

    el.dlgCounter.textContent = `${state.dlgIndex + 1} / ${state.filtered.length}`;
    el.dlgTitle.textContent = item.title;
    el.dlgFav.textContent = isFav ? "★" : "☆";
    el.dlgFav.classList.toggle("on", isFav);

    if (item.type === "video") {
      el.dlgMediaBox.innerHTML = `<video controls autoplay playsinline preload="metadata" ${thumbUrl ? `poster="${esc(thumbUrl)}"` : ""} src="${esc(fileUrl)}"></video>`;
    } else {
      el.dlgMediaBox.innerHTML = `<img src="${esc(fileUrl)}" alt="${esc(item.title)}" />`;
    }

    const specs = [
      ["ŚCIEŻKA W REPOZYTORIUM", `<code>${esc(item.path)}</code>`],
      ["KATEGORIA / FOLDER", `${esc(CATEGORY_LABELS[item.category] || item.category)} · ${esc(item.folder)}`],
      ["FORMAT / ROZMIAR", `.${esc(item.ext.toUpperCase())} · ${esc(formatBytes(item.size))}`],
      [
        "PARAMETRY",
        item.type === "video"
          ? `${item.width || "?"}×${item.height || "?"} · ${item.fps || "?"} fps · ${formatDur(item.duration) || "?"}${item.encoder ? ` · encoder: ${esc(item.encoder)}` : ""}`
          : `${item.width || "?"}×${item.height || "?"} px`,
      ],
      ["DODANO / AKTUALIZACJA", esc(formatDate(item.updatedAt))],
      ["UNIKALNE ID / SHA-256", `<code>${esc(item.id)}</code> · <code>${esc((item.sha256 || "").slice(0, 12))}…</code>`],
    ];

    el.dlgMetaGrid.innerHTML = specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
    el.dlgOpen.href = fileUrl;
    el.dlgDownload.href = fileUrl;
    el.dlgGithub.href = `${GITHUB_REPO}/blob/main/${encodeRepoPath(item.path)}`;
  }

  function stepDialog(delta) {
    if (!state.filtered.length) return;
    state.dlgIndex = (state.dlgIndex + delta + state.filtered.length) % state.filtered.length;
    updateDialog();
  }

  function toggleFav(id) {
    if (state.favorites.has(id)) {
      state.favorites.delete(id);
      showToast("Usunięto z ulubionych");
    } else {
      state.favorites.add(id);
      showToast("Dodano do ulubionych ★");
    }
    saveFavs();
    updateStatsAndFolders();
    const btn = el.grid.querySelector(`.fav-star[data-fav-id="${id}"]`);
    if (btn) {
      const on = state.favorites.has(id);
      btn.classList.toggle("on", on);
      btn.textContent = on ? "★" : "☆";
    }
    if (el.dlg.open && state.filtered[state.dlgIndex]?.id === id) {
      const on = state.favorites.has(id);
      el.dlgFav.classList.toggle("on", on);
      el.dlgFav.textContent = on ? "★" : "☆";
    }
    if (state.cat === "favorites") applyAndRender();
  }

  function resetFilters() {
    state.cat = "all";
    state.folder = "";
    state.search = "";
    state.sort = "latest";
    el.searchInput.value = "";
    el.folderSelect.value = "";
    el.sortSelect.value = "latest";
    el.catTabs.querySelectorAll(".cat-tab").forEach((b) => b.classList.toggle("active", b.dataset.cat === "all"));
    applyAndRender();
  }

  function bindEvents() {
    el.refreshBtn.addEventListener("click", () => {
      el.newAlert.hidden = true;
      loadIndex({ silent: false });
    });

    el.autoToggle.addEventListener("change", () => {
      state.autoRefresh = el.autoToggle.checked;
      showToast(state.autoRefresh ? "Auto-odświeżanie włączone (co 45 s)" : "Auto-odświeżanie wyłączone");
    });

    el.catTabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".cat-tab");
      if (!btn) return;
      state.cat = btn.dataset.cat;
      el.catTabs.querySelectorAll(".cat-tab").forEach((b) => b.classList.toggle("active", b === btn));
      applyAndRender();
    });

    el.searchInput.addEventListener("input", () => {
      state.search = el.searchInput.value;
      applyAndRender();
    });
    el.folderSelect.addEventListener("change", () => {
      state.folder = el.folderSelect.value;
      applyAndRender();
    });
    el.sortSelect.addEventListener("change", () => {
      state.sort = el.sortSelect.value;
      applyAndRender();
    });
    el.dedupeToggle.addEventListener("change", () => {
      state.dedupe = el.dedupeToggle.checked;
      updateStatsAndFolders();
      applyAndRender();
    });

    el.resetBtn.addEventListener("click", resetFilters);
    el.emptyResetBtn.addEventListener("click", resetFilters);
    el.loadMoreBtn.addEventListener("click", renderNextChunk);

    el.grid.addEventListener("click", (e) => {
      const fav = e.target.closest("[data-fav-id]");
      if (fav) {
        e.stopPropagation();
        toggleFav(fav.dataset.favId);
        return;
      }
      const open = e.target.closest("[data-open-idx]");
      if (open) openDialog(Number(open.dataset.openIdx));
    });

    el.dlgClose.addEventListener("click", () => {
      stopDialogVideo();
      el.dlg.close();
    });
    el.dlg.addEventListener("close", stopDialogVideo);
    el.dlg.addEventListener("click", (e) => {
      if (e.target === el.dlg) {
        stopDialogVideo();
        el.dlg.close();
      }
    });
    el.dlgPrev.addEventListener("click", () => stepDialog(-1));
    el.dlgNext.addEventListener("click", () => stepDialog(1));
    el.dlgFav.addEventListener("click", () => {
      const it = state.filtered[state.dlgIndex];
      if (it) toggleFav(it.id);
    });
    el.dlgCopyPath.addEventListener("click", () => {
      const it = state.filtered[state.dlgIndex];
      if (it && navigator.clipboard) {
        navigator.clipboard.writeText(it.path).then(() => showToast(`Skopiowano: ${it.path}`));
      }
    });

    document.addEventListener("keydown", (e) => {
      if (!el.dlg.open) return;
      if (e.key === "ArrowLeft") stepDialog(-1);
      else if (e.key === "ArrowRight") stepDialog(1);
    });

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting) && state.rendered < state.filtered.length) {
            renderNextChunk();
          }
        },
        { rootMargin: "320px 0px" },
      );
      io.observe(el.sentinel);
    }

    // Periodic silent refresh every 45s when tab is visible
    setInterval(() => {
      if (state.autoRefresh && !document.hidden) {
        loadIndex({ silent: true });
      }
    }, AUTO_REFRESH_MS);
  }

  loadFavs();
  bindEvents();
  loadIndex({ silent: false });
})();
