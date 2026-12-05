/* NATAN STUDIO — Complete GitHub Repository Image Scanner (03N)
 * Scans the entire GitHub repository via Git Trees API (recursive=1).
 * Zero manual image lists, zero fake paths, zero duplicated media.
 */
(() => {
  "use strict";

  const REPO_OWNER = "adrianmikigo-cloud";
  const REPO_NAME = "03N";
  const DEFAULT_BRANCH = "main";
  const API_BASE = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}`;
  const RAW_BASE = `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}`;
  const PAGES_BASE = `https://${REPO_OWNER}.github.io/${REPO_NAME}`;

  const IMAGE_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp", "gif", "avif", "svg"]);
  const SUPPORTED_EXT_COUNT = IMAGE_EXTENSIONS.size; // 7

  // Prefixes published inside GitHub Pages artifact (_site) by .github/workflows/pages.yml
  const PAGES_PUBLISHED_PREFIXES = [
    "assets/",
    "01-WEBSITES/NATAN-STUDIO-ANIME/",
    "03-ANIMATION/NatanAnime001/",
    "NATAN_STUDIO_ANIME/08_FINAL_RENDERS/",
    "NATAN_STUDIO_ANIME/09_THUMBNAILS/",
    "NATAN_STUDIO/ENVIRONMENTS/",
    "image-library/",
    "google-flow/",
  ];

  const CACHE_KEY = "natan_03n_image_library_cache_v1";
  const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
  const FAV_KEY = "natan_03n_image_library_favs_v1";
  const DIM_KEY = "natan_03n_image_library_dims_v1";
  const TOKEN_KEY = "natan_03n_gh_token_session";
  const PAGE_SIZE = 48;

  const state = {
    branch: DEFAULT_BRANCH,
    treeSha: "",
    scannedAt: 0,
    totalRepoFiles: 0,
    totalRepoDirs: 0,
    truncatedHandled: false,
    images: [],
    filtered: [],
    renderedCount: 0,
    mode: "all", // all | folder | project | type | latest | largest | favorites
    search: "",
    project: "",
    folder: "",
    type: "",
    sort: "path-asc",
    urlMode: "auto", // auto | raw | local
    infinite: true,
    favorites: new Set(),
    dimensions: {}, // sha -> { w, h }
    latestOrder: {}, // path -> rank (lower = newer)
    latestFetched: false,
    rateLimit: { remaining: null, limit: null, reset: null },
    lightboxIndex: -1,
    isScanning: false,
  };

  const $ = (sel) => document.querySelector(sel);
  const el = {
    statusDot: $("#status-dot"),
    statusTitle: $("#status-title"),
    statusMeta: $("#status-meta"),
    rescanBtn: $("#rescan-btn"),
    urlModeSelect: $("#url-mode-select"),
    statImages: $("#stat-images"),
    statVisible: $("#stat-visible"),
    statFolders: $("#stat-folders"),
    statTotalDirs: $("#stat-total-dirs"),
    statProjects: $("#stat-projects"),
    statBranch: $("#stat-branch"),
    statFormats: $("#stat-formats"),
    statFormatsList: $("#stat-formats-list"),
    statSize: $("#stat-size"),
    statRate: $("#stat-rate"),
    apiBanner: $("#api-banner"),
    apiBannerText: $("#api-banner-text"),
    tokenToggleBtn: $("#token-toggle-btn"),
    retryBtn: $("#retry-btn"),
    tokenPanel: $("#token-panel"),
    tokenInput: $("#gh-token-input"),
    tokenClearBtn: $("#token-clear-btn"),
    modeTabs: $("#mode-tabs"),
    searchInput: $("#search-input"),
    clearSearch: $("#clear-search"),
    projectFilter: $("#project-filter"),
    folderFilter: $("#folder-filter"),
    typeFilter: $("#type-filter"),
    sortSelect: $("#sort-select"),
    facetStrip: $("#facet-strip"),
    resultsSummary: $("#results-summary"),
    infiniteToggle: $("#infinite-toggle"),
    resetFiltersBtn: $("#reset-filters-btn"),
    grid: $("#gallery-grid"),
    emptyState: $("#empty-state"),
    emptyTitle: $("#empty-title"),
    emptyDesc: $("#empty-desc"),
    emptyResetBtn: $("#empty-reset-btn"),
    paginationBar: $("#pagination-bar"),
    paginationInfo: $("#pagination-info"),
    loadMoreBtn: $("#load-more-btn"),
    scrollSentinel: $("#scroll-sentinel"),
    toast: $("#toast"),
    lb: $("#lightbox"),
    lbStage: $("#lb-stage"),
    lbCounter: $("#lb-counter"),
    lbName: $("#lb-name"),
    lbFav: $("#lb-fav"),
    lbClose: $("#lb-close"),
    lbPrev: $("#lb-prev"),
    lbNext: $("#lb-next"),
    lbImg: $("#lb-img"),
    lbLoading: $("#lb-loading"),
    lbPath: $("#lb-path"),
    lbFolder: $("#lb-folder"),
    lbProject: $("#lb-project"),
    lbRes: $("#lb-res"),
    lbFormat: $("#lb-format"),
    lbSource: $("#lb-source"),
    lbOpen: $("#lb-open"),
    lbDownload: $("#lb-download"),
    lbCopyPath: $("#lb-copy-path"),
    lbGithub: $("#lb-github"),
  };

  /* ---------------- Utilities ---------------- */
  function encodeRepoPath(repoPath) {
    return repoPath
      .split("/")
      .map((seg) => encodeURIComponent(seg))
      .join("/");
  }

  function getExt(repoPath) {
    const base = repoPath.split("/").pop() || "";
    const idx = base.lastIndexOf(".");
    if (idx <= 0 || idx === base.length - 1) return "";
    return base.slice(idx + 1).toLowerCase();
  }

  function getFolder(repoPath) {
    const idx = repoPath.lastIndexOf("/");
    return idx === -1 ? "/" : repoPath.slice(0, idx);
  }

  function getFileName(repoPath) {
    const idx = repoPath.lastIndexOf("/");
    return idx === -1 ? repoPath : repoPath.slice(idx + 1);
  }

  function deriveProject(repoPath) {
    const parts = repoPath.split("/");
    if (parts.length === 1) return "Root Repository";
    const top = parts[0];
    if (top === "01-WEBSITES" && parts[1]) return `01-WEBSITES / ${parts[1]}`;
    if (top === "03-ANIMATION" && parts[1]) return `03-ANIMATION / ${parts[1]}`;
    if (top === "NATAN_STUDIO" && parts[1]) return `NATAN_STUDIO / ${parts[1]}`;
    if (top === "NATAN_STUDIO_ANIME") return "NATAN_STUDIO_ANIME (50 Shots)";
    if (top === ".agents") return "Agent Skills (.agents)";
    if (top === "assets") return "Root Workspace (assets)";
    return top;
  }

  function isPagesPublished(repoPath) {
    if (!repoPath.includes("/")) return true;
    return PAGES_PUBLISHED_PREFIXES.some((prefix) => repoPath.startsWith(prefix));
  }

  function isLocalPreviewHost() {
    const host = window.location.hostname;
    return (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host.endsWith(".e2b.app") ||
      window.location.protocol === "file:"
    );
  }

  function resolveImageUrls(repoPath, branch = state.branch) {
    const encoded = encodeRepoPath(repoPath);
    const rawUrl = `${RAW_BASE}/${encodeURIComponent(branch)}/${encoded}`;
    const pagesUrl = `${PAGES_BASE}/${encoded}`;
    const localUrl = `../${encoded}`;
    const githubBlobUrl = `https://github.com/${REPO_OWNER}/${REPO_NAME}/blob/${encodeURIComponent(branch)}/${encoded}`;
    const publishedOnPages = isPagesPublished(repoPath);

    let primaryUrl = rawUrl;
    let sourceLabel = "GitHub RAW";

    if (state.urlMode === "raw") {
      primaryUrl = rawUrl;
      sourceLabel = "GitHub RAW";
    } else if (state.urlMode === "local") {
      primaryUrl = localUrl;
      sourceLabel = "Ścieżka relatywna";
    } else {
      // AUTO mode: choose the fastest valid URL for the exact file & host
      if (isLocalPreviewHost()) {
        primaryUrl = localUrl;
        sourceLabel = "Lokalny serwer → fallback RAW";
      } else if (publishedOnPages) {
        primaryUrl = pagesUrl;
        sourceLabel = "GitHub Pages → fallback RAW";
      } else {
        primaryUrl = rawUrl;
        sourceLabel = "GitHub RAW (poza _site Pages)";
      }
    }

    return {
      primaryUrl,
      fallbackUrl: rawUrl,
      rawUrl,
      pagesUrl,
      localUrl,
      githubBlobUrl,
      publishedOnPages,
      sourceLabel,
    };
  }

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes < 0) return "—";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function formatTimeAgo(ts) {
    if (!ts) return "";
    const sec = Math.max(0, Math.round((Date.now() - ts) / 1000));
    if (sec < 60) return `${sec} s temu`;
    const min = Math.round(sec / 60);
    if (min < 60) return `${min} min temu`;
    const hr = Math.round(min / 60);
    return `${hr} godz. temu`;
  }

  let toastTimer = null;
  function showToast(msg) {
    if (!el.toast) return;
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.hidden = true;
    }, 2600);
  }

  /* ---------------- Persistence ---------------- */
  function loadPersistedPrefs() {
    try {
      const favs = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
      if (Array.isArray(favs)) state.favorites = new Set(favs);
    } catch (_) {}
    try {
      const dims = JSON.parse(localStorage.getItem(DIM_KEY) || "{}");
      if (dims && typeof dims === "object") state.dimensions = dims;
    } catch (_) {}
  }

  function saveFavorites() {
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify([...state.favorites]));
    } catch (_) {}
  }

  let dimSaveTimer = null;
  function saveDimension(sha, w, h) {
    if (!sha || !w || !h) return;
    const prev = state.dimensions[sha];
    if (prev && prev.w === w && prev.h === h) return;
    state.dimensions[sha] = { w, h };
    clearTimeout(dimSaveTimer);
    dimSaveTimer = setTimeout(() => {
      try {
        localStorage.setItem(DIM_KEY, JSON.stringify(state.dimensions));
      } catch (_) {}
    }, 500);
  }

  function loadScanCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.images) || !parsed.scannedAt) return null;
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function saveScanCache(payload) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
    } catch (_) {}
  }

  function getAuthHeaders() {
    const headers = { Accept: "application/vnd.github+json" };
    try {
      const tok = sessionStorage.getItem(TOKEN_KEY);
      if (tok && tok.trim()) {
        headers.Authorization = `Bearer ${tok.trim()}`;
      }
    } catch (_) {}
    return headers;
  }

  function updateRateLimitFromResponse(res) {
    const rem = res.headers.get("x-ratelimit-remaining");
    const lim = res.headers.get("x-ratelimit-limit");
    const rst = res.headers.get("x-ratelimit-reset");
    if (rem !== null) state.rateLimit.remaining = Number(rem);
    if (lim !== null) state.rateLimit.limit = Number(lim);
    if (rst !== null) state.rateLimit.reset = Number(rst) * 1000;
    renderRateLimit();
  }

  function renderRateLimit() {
    if (!el.statRate) return;
    if (state.rateLimit.remaining !== null && state.rateLimit.limit !== null) {
      el.statRate.textContent = `API: ${state.rateLimit.remaining}/${state.rateLimit.limit}`;
    } else {
      el.statRate.textContent = "API: publiczne GitHub";
    }
  }

  async function apiFetchJson(url) {
    const res = await fetch(url, { headers: getAuthHeaders() });
    updateRateLimitFromResponse(res);
    if (!res.ok) {
      let detail = `HTTP ${res.status}`;
      try {
        const errBody = await res.json();
        if (errBody && errBody.message) detail = errBody.message;
      } catch (_) {}
      const err = new Error(detail);
      err.status = res.status;
      err.isRateLimit = res.status === 403 && state.rateLimit.remaining === 0;
      throw err;
    }
    return res.json();
  }

  /* ---------------- GitHub Git Trees Recursive Scanner ---------------- */
  async function walkTruncatedSubtrees(treeItems, branch) {
    // Fallback if GitHub API ever marks a huge tree as truncated=true:
    // fetch root tree non-recursively and walk subtrees with concurrency limit.
    const allBlobs = [];
    const allDirs = new Set();
    const queue = [{ sha: branch, prefix: "" }];

    while (queue.length > 0) {
      const batch = queue.splice(0, 4);
      const results = await Promise.all(
        batch.map(async ({ sha, prefix }) => {
          const data = await apiFetchJson(`${API_BASE}/git/trees/${encodeURIComponent(sha)}`);
          return { data, prefix };
        }),
      );
      for (const { data, prefix } of results) {
        for (const item of data.tree || []) {
          const fullPath = prefix ? `${prefix}/${item.path}` : item.path;
          if (item.type === "tree") {
            allDirs.add(fullPath);
            queue.push({ sha: item.sha, prefix: fullPath });
          } else if (item.type === "blob") {
            allBlobs.push({ path: fullPath, size: item.size || 0, sha: item.sha });
          }
        }
      }
    }
    return { blobs: allBlobs, totalDirs: allDirs.size };
  }

  function buildImageRecord(blob, index) {
    const ext = getExt(blob.path);
    return {
      path: blob.path,
      name: getFileName(blob.path),
      folder: getFolder(blob.path),
      project: deriveProject(blob.path),
      ext,
      size: Number(blob.size) || 0,
      sha: blob.sha || "",
      treeOrder: index,
    };
  }

  function setStatus(kind, title, meta) {
    el.statusDot.className = `status-dot ${kind}`;
    el.statusTitle.textContent = title;
    el.statusMeta.textContent = meta;
  }

  function showBanner(html, isInfo = false) {
    el.apiBanner.classList.toggle("is-info", isInfo);
    el.apiBannerText.innerHTML = html;
    el.apiBanner.hidden = false;
  }

  function hideBanner() {
    el.apiBanner.hidden = true;
  }

  function renderSkeletons(count = 12) {
    el.grid.setAttribute("aria-busy", "true");
    el.grid.innerHTML = Array.from({ length: count }, () => `<div class="skeleton-card"></div>`).join("");
  }

  async function scanRepository({ force = false } = {}) {
    if (state.isScanning) return;
    state.isScanning = true;
    el.rescanBtn.disabled = true;
    hideBanner();

    const cached = loadScanCache();
    if (!force && cached && Date.now() - cached.scannedAt < CACHE_TTL_MS) {
      applyScanResult(cached, true);
      state.isScanning = false;
      el.rescanBtn.disabled = false;
      return;
    }

    renderSkeletons(12);
    setStatus("", "Skanowanie repozytorium 03N…", "Pobieranie rekurencyjnego drzewa plików przez GitHub Git Trees API…");

    try {
      // 1. Discover default branch (falls back to main if needed)
      let branch = DEFAULT_BRANCH;
      try {
        const repoMeta = await apiFetchJson(API_BASE);
        if (repoMeta && repoMeta.default_branch) branch = repoMeta.default_branch;
      } catch (metaErr) {
        // If rate limited on repo meta, bubble up
        if (metaErr.isRateLimit) throw metaErr;
      }

      // 2. Fetch full recursive git tree
      const treeData = await apiFetchJson(
        `${API_BASE}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
      );

      let blobs = [];
      let totalDirs = 0;
      let truncatedHandled = false;

      if (treeData.truncated) {
        setStatus("", "Duże drzewo — skanowanie podkatalogów…", "GitHub oznaczył truncated=true, trwa pełne przejście poddrzew…");
        const walked = await walkTruncatedSubtrees(treeData.tree || [], branch);
        blobs = walked.blobs;
        totalDirs = walked.totalDirs;
        truncatedHandled = true;
      } else {
        for (const item of treeData.tree || []) {
          if (item.type === "tree") totalDirs += 1;
          else if (item.type === "blob") {
            blobs.push({ path: item.path, size: item.size || 0, sha: item.sha });
          }
        }
      }

      const images = [];
      for (let i = 0; i < blobs.length; i += 1) {
        const ext = getExt(blobs[i].path);
        if (IMAGE_EXTENSIONS.has(ext)) {
          images.push(buildImageRecord(blobs[i], i));
        }
      }

      const payload = {
        branch,
        treeSha: treeData.sha || "",
        scannedAt: Date.now(),
        totalRepoFiles: blobs.length,
        totalRepoDirs: totalDirs,
        truncatedHandled,
        images,
      };
      saveScanCache(payload);
      applyScanResult(payload, false);
    } catch (err) {
      if (cached) {
        applyScanResult(cached, true);
        const resetStr = state.rateLimit.reset
          ? new Date(state.rateLimit.reset).toLocaleTimeString("pl-PL")
          : "";
        showBanner(
          err.isRateLimit
            ? `Przekroczono anonimowy limit zapytań GitHub API (reset ok. <strong>${resetStr || "za chwilę"}</strong>). Wyświetlono zapisane wyniki z pamięci podręcznej (${cached.images.length} zdjęć).`
            : `Nie udało się odświeżyć z GitHub API (<code>${escapeHtml(err.message)}</code>). Wyświetlono wyniki z pamięci podręcznej.`,
          true,
        );
      } else {
        el.grid.innerHTML = "";
        el.grid.setAttribute("aria-busy", "false");
        setStatus("err", "Błąd połączenia z GitHub API", err.message);
        const resetHint =
          err.isRateLimit && state.rateLimit.reset
            ? ` Limit odnowi się o ${new Date(state.rateLimit.reset).toLocaleTimeString("pl-PL")}.`
            : "";
        showBanner(
          `Nie udało się pobrać listy plików z GitHub API: <strong>${escapeHtml(err.message)}</strong>.${resetHint} Możesz ustawić własny token GitHub lub spróbować ponownie.`,
          false,
        );
      }
    } finally {
      state.isScanning = false;
      el.rescanBtn.disabled = false;
    }
  }

  async function fetchLatestCommitRanking() {
    if (state.latestFetched) return;
    try {
      setStatus("", "Pobieranie historii ostatnich zmian…", "Sprawdzanie najnowszych commitów w repozytorium 03N…");
      const commits = await apiFetchJson(
        `${API_BASE}/commits?sha=${encodeURIComponent(state.branch)}&per_page=10`,
      );
      const rankMap = {};
      let rank = 1;
      // Fetch details of up to 6 most recent commits to rank recently added/updated images accurately without burning rate limit
      const slice = (commits || []).slice(0, 6);
      const details = await Promise.all(
        slice.map((c) => apiFetchJson(`${API_BASE}/commits/${encodeURIComponent(c.sha)}`).catch(() => null)),
      );
      for (const detail of details) {
        if (!detail || !Array.isArray(detail.files)) continue;
        const commitDate = detail.commit?.committer?.date || detail.commit?.author?.date || "";
        for (const f of detail.files) {
          const ext = getExt(f.filename || "");
          if (IMAGE_EXTENSIONS.has(ext) && !(f.filename in rankMap)) {
            rankMap[f.filename] = { rank: rank++, date: commitDate };
          }
        }
      }
      state.latestOrder = rankMap;
      state.latestFetched = true;
      setStatus(
        "ok",
        `LIVE · ${state.images.length} zdjęć w repozytorium`,
        `Gałąź ${state.branch} · ostatni skan ${formatTimeAgo(state.scannedAt)} · zaktualizowano kolejność LATEST`,
      );
      applyFiltersAndRender();
    } catch (_) {
      state.latestFetched = true;
      setStatus(
        "ok",
        `${state.images.length} zdjęć (sortowanie fallback)`,
        `Nie udało się pobrać szczegółów commitów — użyto kolejności drzewa repozytorium.`,
      );
    }
  }

  function applyScanResult(payload, fromCache) {
    state.branch = payload.branch || DEFAULT_BRANCH;
    state.treeSha = payload.treeSha || "";
    state.scannedAt = payload.scannedAt || Date.now();
    state.totalRepoFiles = payload.totalRepoFiles || 0;
    state.totalRepoDirs = payload.totalRepoDirs || 0;
    state.truncatedHandled = Boolean(payload.truncatedHandled);
    state.images = payload.images || [];

    const folders = new Set(state.images.map((i) => i.folder));
    const projects = new Set(state.images.map((i) => i.project));
    const foundExts = [...new Set(state.images.map((i) => i.ext))].sort();
    const totalBytes = state.images.reduce((sum, i) => sum + i.size, 0);

    el.statImages.textContent = state.images.length.toLocaleString("pl-PL");
    el.statFolders.textContent = folders.size.toLocaleString("pl-PL");
    el.statTotalDirs.textContent = `Wszystkie katalogi w repo: ${state.totalRepoDirs.toLocaleString("pl-PL")}`;
    el.statProjects.textContent = projects.size.toLocaleString("pl-PL");
    el.statBranch.textContent = `Gałąź: ${state.branch} · ${state.totalRepoFiles.toLocaleString("pl-PL")} plików`;
    el.statFormats.textContent = `${foundExts.length} / ${SUPPORTED_EXT_COUNT}`;
    el.statFormatsList.textContent = `Wykryte: ${foundExts.map((e) => e.toUpperCase()).join(", ") || "—"}`;
    el.statSize.textContent = formatBytes(totalBytes);
    renderRateLimit();

    setStatus(
      "ok",
      fromCache
        ? `CACHED · ${state.images.length} zdjęć`
        : `LIVE API · ${state.images.length} zdjęć`,
      `Gałąź ${state.branch} (${state.treeSha.slice(0, 7) || "HEAD"}) · przeskanowano ${state.totalRepoFiles} plików i ${state.totalRepoDirs} folderów · ${formatTimeAgo(state.scannedAt)}`,
    );

    populateFilterDropdowns();
    updateTabCounts();
    applyFiltersAndRender();
  }

  /* ---------------- Filter Dropdowns & Facets ---------------- */
  function populateFilterDropdowns() {
    const projectCounts = countBy(state.images, (i) => i.project);
    const folderCounts = countBy(state.images, (i) => i.folder);
    const typeCounts = countBy(state.images, (i) => i.ext);

    fillSelect(
      el.projectFilter,
      "Wszystkie projekty",
      Object.entries(projectCounts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
      state.project,
    );
    fillSelect(
      el.folderFilter,
      "Wszystkie foldery",
      Object.entries(folderCounts).sort((a, b) => a[0].localeCompare(b[0])),
      state.folder,
    );
    fillSelect(
      el.typeFilter,
      "Wszystkie formaty",
      Object.entries(typeCounts)
        .sort((a, b) => b[1] - a[1])
        .map(([k, v]) => [k, v, k.toUpperCase()]),
      state.type,
    );
  }

  function fillSelect(select, placeholder, entries, selectedVal) {
    const opts = [`<option value="">${escapeHtml(placeholder)}</option>`];
    for (const entry of entries) {
      const value = entry[0];
      const count = entry[1];
      const label = entry[2] || value;
      opts.push(
        `<option value="${escapeAttr(value)}"${value === selectedVal ? " selected" : ""}>${escapeHtml(label)} (${count})</option>`,
      );
    }
    select.innerHTML = opts.join("");
  }

  function countBy(arr, fn) {
    const out = {};
    for (const item of arr) {
      const key = fn(item);
      out[key] = (out[key] || 0) + 1;
    }
    return out;
  }

  function updateTabCounts() {
    const folders = new Set(state.images.map((i) => i.folder)).size;
    const projects = new Set(state.images.map((i) => i.project)).size;
    const types = new Set(state.images.map((i) => i.ext)).size;
    const favCount = state.images.filter((i) => state.favorites.has(i.path)).length;

    const map = {
      all: state.images.length,
      folder: folders,
      project: projects,
      type: types,
      favorites: favCount,
    };
    for (const [k, v] of Object.entries(map)) {
      const badge = el.modeTabs.querySelector(`[data-count="${k}"]`);
      if (badge) badge.textContent = String(v);
    }
  }

  function renderFacetStrip() {
    if (state.mode !== "folder" && state.mode !== "project" && state.mode !== "type") {
      el.facetStrip.hidden = true;
      el.facetStrip.innerHTML = "";
      return;
    }

    let entries = [];
    let current = "";
    let kind = state.mode;

    if (kind === "folder") {
      entries = Object.entries(countBy(state.images, (i) => i.folder)).sort((a, b) =>
        a[0].localeCompare(b[0]),
      );
      current = state.folder;
    } else if (kind === "project") {
      entries = Object.entries(countBy(state.images, (i) => i.project)).sort(
        (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
      );
      current = state.project;
    } else if (kind === "type") {
      entries = Object.entries(countBy(state.images, (i) => i.ext)).sort((a, b) => b[1] - a[1]);
      current = state.type;
    }

    const chips = [
      `<button type="button" class="facet-chip${current === "" ? " active" : ""}" data-facet-kind="${kind}" data-facet-val="">` +
        `<span class="chip-label">Wszystkie</span><strong>${state.images.length}</strong></button>`,
    ];
    for (const [val, cnt] of entries) {
      const label = kind === "type" ? `.${val.toUpperCase()}` : val;
      chips.push(
        `<button type="button" class="facet-chip${current === val ? " active" : ""}" data-facet-kind="${kind}" data-facet-val="${escapeAttr(val)}" title="${escapeAttr(label)}">` +
          `<span class="chip-label">${escapeHtml(label)}</span><strong>${cnt}</strong></button>`,
      );
    }
    el.facetStrip.innerHTML = chips.join("");
    el.facetStrip.hidden = false;
  }

  /* ---------------- Filtering, Sorting & Rendering ---------------- */
  function applyFiltersAndRender() {
    const q = state.search.trim().toLowerCase();
    let list = state.images.filter((item) => {
      if (state.mode === "favorites" && !state.favorites.has(item.path)) return false;
      if (state.project && item.project !== state.project) return false;
      if (state.folder && item.folder !== state.folder) return false;
      if (state.type && item.ext !== state.type) return false;
      if (q) {
        const hay = `${item.name} ${item.path} ${item.folder} ${item.project} ${item.ext}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const effectiveSort =
      state.mode === "largest"
        ? "size-desc"
        : state.mode === "latest"
          ? "latest"
          : state.sort;

    list = [...list].sort((a, b) => {
      switch (effectiveSort) {
        case "name-asc":
          return a.name.localeCompare(b.name) || a.path.localeCompare(b.path);
        case "name-desc":
          return b.name.localeCompare(a.name) || b.path.localeCompare(a.path);
        case "size-desc":
          return b.size - a.size || a.path.localeCompare(b.path);
        case "size-asc":
          return a.size - b.size || a.path.localeCompare(b.path);
        case "type-asc":
          return a.ext.localeCompare(b.ext) || a.path.localeCompare(b.path);
        case "latest": {
          const ra = state.latestOrder[a.path]?.rank ?? 999999;
          const rb = state.latestOrder[b.path]?.rank ?? 999999;
          if (ra !== rb) return ra - rb;
          return b.treeOrder - a.treeOrder;
        }
        case "path-asc":
        default:
          return a.path.localeCompare(b.path);
      }
    });

    state.filtered = list;
    state.renderedCount = 0;

    el.statVisible.textContent = `Widoczne: ${list.length.toLocaleString("pl-PL")}`;
    const hasFilters = Boolean(q || state.project || state.folder || state.type || state.mode !== "all");
    el.resetFiltersBtn.hidden = !hasFilters;
    el.clearSearch.hidden = !q;

    renderFacetStrip();

    el.grid.innerHTML = "";
    el.grid.setAttribute("aria-busy", "false");

    if (list.length === 0) {
      el.emptyState.hidden = false;
      el.paginationBar.hidden = true;
      if (state.mode === "favorites" && state.favorites.size === 0) {
        el.emptyTitle.textContent = "Brak ulubionych zdjęć";
        el.emptyDesc.textContent = "Kliknij gwiazdkę ★ na dowolnym zdjęciu, aby dodać je do ulubionych.";
      } else {
        el.emptyTitle.textContent = "Brak pasujących zdjęć";
        el.emptyDesc.textContent = "Zmień frazę wyszukiwania lub zresetuj aktywne filtry.";
      }
      el.resultsSummary.textContent = `0 z ${state.images.length} zdjęć`;
      return;
    }

    el.emptyState.hidden = true;
    renderNextPage();
  }

  function renderNextPage() {
    const total = state.filtered.length;
    if (state.renderedCount >= total) {
      updatePagination();
      return;
    }

    const start = state.renderedCount;
    const end = Math.min(total, start + PAGE_SIZE);
    const frag = document.createDocumentFragment();

    for (let i = start; i < end; i += 1) {
      frag.appendChild(createImageCard(state.filtered[i], i));
    }

    el.grid.appendChild(frag);
    state.renderedCount = end;
    updatePagination();
  }

  function updatePagination() {
    const shown = state.renderedCount;
    const total = state.filtered.length;
    el.resultsSummary.textContent = `Wyświetlono ${shown.toLocaleString("pl-PL")} z ${total.toLocaleString("pl-PL")} pasujących zdjęć (całe repo: ${state.images.length.toLocaleString("pl-PL")})`;

    if (shown < total) {
      el.paginationBar.hidden = false;
      el.paginationInfo.textContent = `Pozostało jeszcze ${(total - shown).toLocaleString("pl-PL")} zdjęć`;
    } else {
      el.paginationBar.hidden = true;
    }
  }

  function createImageCard(item, filteredIdx) {
    const urls = resolveImageUrls(item.path);
    const isFav = state.favorites.has(item.path);
    const cachedDim = state.dimensions[item.sha];
    const dimText = cachedDim ? `${cachedDim.w}×${cachedDim.h}` : "";
    const latestInfo = state.latestOrder[item.path];

    const card = document.createElement("article");
    card.className = "img-card";
    card.dataset.index = String(filteredIdx);
    card.dataset.path = item.path;

    card.innerHTML =
      `<div class="img-thumb-wrap" data-open-idx="${filteredIdx}">` +
      `<img class="img-thumb${item.ext === "svg" ? " is-svg" : ""}" src="${escapeAttr(urls.primaryUrl)}" data-fallback="${escapeAttr(urls.fallbackUrl)}" alt="${escapeAttr(item.name)}" loading="lazy" decoding="async" />` +
      `<div class="thumb-badges">` +
      `<span class="badge ext-${escapeAttr(item.ext)}">${escapeHtml(item.ext.toUpperCase())}</span>` +
      `<span class="badge">${escapeHtml(formatBytes(item.size))}</span>` +
      (latestInfo ? `<span class="badge">NEW</span>` : "") +
      `</div>` +
      `<button type="button" class="fav-btn${isFav ? " is-fav" : ""}" data-fav-path="${escapeAttr(item.path)}" aria-label="${isFav ? "Usuń z ulubionych" : "Dodaj do ulubionych"}" title="Ulubione">${isFav ? "★" : "☆"}</button>` +
      `<span class="res-pill"${dimText ? "" : " hidden"}>${escapeHtml(dimText)}</span>` +
      `</div>` +
      `<div class="img-body">` +
      `<h3 class="img-name" data-open-idx="${filteredIdx}" title="${escapeAttr(item.name)}">${escapeHtml(item.name)}</h3>` +
      `<div class="img-path" title="${escapeAttr(item.path)}">${escapeHtml(item.path)}</div>` +
      `<div class="img-tags">` +
      `<span class="meta-chip project-chip" title="Projekt">${escapeHtml(item.project)}</span>` +
      `<span class="meta-chip" title="Folder: ${escapeAttr(item.folder)}">📁 ${escapeHtml(item.folder)}</span>` +
      `</div>` +
      `<div class="card-actions">` +
      `<a class="card-link" href="${escapeAttr(urls.primaryUrl)}" target="_blank" rel="noopener">Otwórz oryginał ↗</a>` +
      `<button type="button" class="card-mini-btn" data-copy-path="${escapeAttr(item.path)}">Kopiuj ścieżkę</button>` +
      `</div>` +
      `</div>`;

    const img = card.querySelector(".img-thumb");
    const resPill = card.querySelector(".res-pill");

    img.addEventListener("load", () => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        saveDimension(item.sha, img.naturalWidth, img.naturalHeight);
        resPill.textContent = `${img.naturalWidth}×${img.naturalHeight}`;
        resPill.hidden = false;
      }
    });

    img.addEventListener("error", () => {
      if (!img.dataset.retried && img.dataset.fallback && img.src !== img.dataset.fallback) {
        img.dataset.retried = "1";
        img.src = img.dataset.fallback;
      }
    });

    return card;
  }

  /* ---------------- Lightbox ---------------- */
  function openLightbox(index) {
    if (index < 0 || index >= state.filtered.length) return;
    state.lightboxIndex = index;
    updateLightboxContent();
    if (!el.lb.open) {
      el.lb.showModal();
    }
  }

  function updateLightboxContent() {
    const item = state.filtered[state.lightboxIndex];
    if (!item) return;
    const urls = resolveImageUrls(item.path);
    const isFav = state.favorites.has(item.path);
    const cachedDim = state.dimensions[item.sha];

    el.lbCounter.textContent = `${state.lightboxIndex + 1} / ${state.filtered.length}`;
    el.lbName.textContent = item.name;
    el.lbPath.textContent = item.path;
    el.lbFolder.textContent = item.folder;
    el.lbProject.textContent = item.project;
    el.lbFormat.textContent = `.${item.ext.toUpperCase()} · ${formatBytes(item.size)}`;
    el.lbSource.textContent = urls.sourceLabel;
    el.lbRes.textContent = cachedDim ? `${cachedDim.w} × ${cachedDim.h} px` : "Odczytywanie…";

    el.lbFav.textContent = isFav ? "★" : "☆";
    el.lbFav.classList.toggle("is-fav", isFav);

    el.lbOpen.href = urls.primaryUrl;
    el.lbGithub.href = urls.githubBlobUrl;

    el.lbLoading.hidden = false;
    el.lbImg.dataset.retried = "";
    el.lbImg.alt = item.name;
    el.lbImg.onload = () => {
      el.lbLoading.hidden = true;
      if (el.lbImg.naturalWidth > 0 && el.lbImg.naturalHeight > 0) {
        saveDimension(item.sha, el.lbImg.naturalWidth, el.lbImg.naturalHeight);
        el.lbRes.textContent = `${el.lbImg.naturalWidth} × ${el.lbImg.naturalHeight} px`;
      }
    };
    el.lbImg.onerror = () => {
      if (!el.lbImg.dataset.retried && el.lbImg.src !== urls.fallbackUrl) {
        el.lbImg.dataset.retried = "1";
        el.lbImg.src = urls.fallbackUrl;
        el.lbOpen.href = urls.fallbackUrl;
        el.lbSource.textContent = "GitHub RAW (fallback)";
      } else {
        el.lbLoading.textContent = "Nie udało się załadować podglądu.";
      }
    };
    el.lbImg.src = urls.primaryUrl;

    el.lbPrev.disabled = state.filtered.length <= 1;
    el.lbNext.disabled = state.filtered.length <= 1;
  }

  function stepLightbox(delta) {
    if (!state.filtered.length) return;
    state.lightboxIndex = (state.lightboxIndex + delta + state.filtered.length) % state.filtered.length;
    updateLightboxContent();
  }

  function toggleFavorite(repoPath) {
    if (state.favorites.has(repoPath)) {
      state.favorites.delete(repoPath);
      showToast("Usunięto z ulubionych");
    } else {
      state.favorites.add(repoPath);
      showToast("Dodano do ulubionych ★");
    }
    saveFavorites();
    updateTabCounts();

    // Update visible card button immediately
    const btn = el.grid.querySelector(`.fav-btn[data-fav-path="${CSS.escape(repoPath)}"]`);
    if (btn) {
      const active = state.favorites.has(repoPath);
      btn.classList.toggle("is-fav", active);
      btn.textContent = active ? "★" : "☆";
    }
    if (el.lb.open && state.filtered[state.lightboxIndex]?.path === repoPath) {
      const active = state.favorites.has(repoPath);
      el.lbFav.classList.toggle("is-fav", active);
      el.lbFav.textContent = active ? "★" : "☆";
    }
    if (state.mode === "favorites") {
      applyFiltersAndRender();
    }
  }

  async function copyText(text, okMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      showToast(okMsg);
    } catch (_) {
      showToast("Nie udało się skopiować do schowka");
    }
  }

  async function downloadCurrentImage() {
    const item = state.filtered[state.lightboxIndex];
    if (!item) return;
    const urls = resolveImageUrls(item.path);
    try {
      showToast("Pobieranie oryginału…");
      const res = await fetch(urls.rawUrl);
      if (!res.ok) throw new Error("fetch failed");
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objUrl;
      a.download = item.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(objUrl), 2500);
      showToast(`Pobrano: ${item.name}`);
    } catch (_) {
      window.open(urls.rawUrl, "_blank", "noopener");
    }
  }

  /* ---------------- Escaping ---------------- */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, "&#39;");
  }

  /* ---------------- Event Wiring ---------------- */
  function resetAllFilters() {
    state.mode = "all";
    state.search = "";
    state.project = "";
    state.folder = "";
    state.type = "";
    state.sort = "path-asc";

    el.searchInput.value = "";
    el.projectFilter.value = "";
    el.folderFilter.value = "";
    el.typeFilter.value = "";
    el.sortSelect.value = "path-asc";
    el.modeTabs.querySelectorAll(".mode-tab").forEach((b) => {
      const on = b.dataset.mode === "all";
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", String(on));
    });
    applyFiltersAndRender();
  }

  function bindEvents() {
    el.rescanBtn.addEventListener("click", () => {
      state.latestFetched = false;
      scanRepository({ force: true });
    });

    el.retryBtn.addEventListener("click", () => scanRepository({ force: true }));

    el.urlModeSelect.addEventListener("change", () => {
      state.urlMode = el.urlModeSelect.value;
      applyFiltersAndRender();
      showToast(`Tryb źródła: ${el.urlModeSelect.options[el.urlModeSelect.selectedIndex].text}`);
    });

    el.tokenToggleBtn.addEventListener("click", () => {
      el.tokenPanel.hidden = !el.tokenPanel.hidden;
    });

    el.tokenPanel.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = el.tokenInput.value.trim();
      if (val) {
        try {
          sessionStorage.setItem(TOKEN_KEY, val);
        } catch (_) {}
        el.tokenPanel.hidden = true;
        showToast("Zapisano token sesyjny — ponawiam skanowanie");
        scanRepository({ force: true });
      }
    });

    el.tokenClearBtn.addEventListener("click", () => {
      el.tokenInput.value = "";
      try {
        sessionStorage.removeItem(TOKEN_KEY);
      } catch (_) {}
      showToast("Usunięto token sesyjny");
    });

    el.modeTabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".mode-tab");
      if (!btn) return;
      const mode = btn.dataset.mode;
      state.mode = mode;
      el.modeTabs.querySelectorAll(".mode-tab").forEach((b) => {
        const on = b === btn;
        b.classList.toggle("active", on);
        b.setAttribute("aria-selected", String(on));
      });
      if (mode === "largest") el.sortSelect.value = "size-desc";
      if (mode === "latest") {
        el.sortSelect.value = "latest";
        if (!state.latestFetched) fetchLatestCommitRanking();
      }
      applyFiltersAndRender();
    });

    el.facetStrip.addEventListener("click", (e) => {
      const chip = e.target.closest(".facet-chip");
      if (!chip) return;
      const kind = chip.dataset.facetKind;
      const val = chip.dataset.facetVal;
      if (kind === "folder") {
        state.folder = val;
        el.folderFilter.value = val;
      } else if (kind === "project") {
        state.project = val;
        el.projectFilter.value = val;
      } else if (kind === "type") {
        state.type = val;
        el.typeFilter.value = val;
      }
      applyFiltersAndRender();
    });

    let searchDebounce = null;
    el.searchInput.addEventListener("input", () => {
      clearTimeout(searchDebounce);
      searchDebounce = setTimeout(() => {
        state.search = el.searchInput.value;
        applyFiltersAndRender();
      }, 120);
    });

    el.clearSearch.addEventListener("click", () => {
      el.searchInput.value = "";
      state.search = "";
      applyFiltersAndRender();
      el.searchInput.focus();
    });

    el.projectFilter.addEventListener("change", () => {
      state.project = el.projectFilter.value;
      applyFiltersAndRender();
    });
    el.folderFilter.addEventListener("change", () => {
      state.folder = el.folderFilter.value;
      applyFiltersAndRender();
    });
    el.typeFilter.addEventListener("change", () => {
      state.type = el.typeFilter.value;
      applyFiltersAndRender();
    });
    el.sortSelect.addEventListener("change", () => {
      state.sort = el.sortSelect.value;
      if (state.sort === "latest" && !state.latestFetched) fetchLatestCommitRanking();
      applyFiltersAndRender();
    });

    el.infiniteToggle.addEventListener("change", () => {
      state.infinite = el.infiniteToggle.checked;
    });

    el.resetFiltersBtn.addEventListener("click", resetAllFilters);
    el.emptyResetBtn.addEventListener("click", resetAllFilters);
    el.loadMoreBtn.addEventListener("click", renderNextPage);

    // Delegated card actions
    el.grid.addEventListener("click", (e) => {
      const favBtn = e.target.closest("[data-fav-path]");
      if (favBtn) {
        e.stopPropagation();
        toggleFavorite(favBtn.dataset.favPath);
        return;
      }
      const copyBtn = e.target.closest("[data-copy-path]");
      if (copyBtn) {
        e.stopPropagation();
        copyText(copyBtn.dataset.copyPath, "Skopiowano ścieżkę repozytorium");
        return;
      }
      const opener = e.target.closest("[data-open-idx]");
      if (opener) {
        openLightbox(Number(opener.dataset.openIdx));
      }
    });

    // Lightbox controls
    el.lbClose.addEventListener("click", () => el.lb.close());
    el.lbPrev.addEventListener("click", () => stepLightbox(-1));
    el.lbNext.addEventListener("click", () => stepLightbox(1));
    el.lbFav.addEventListener("click", () => {
      const item = state.filtered[state.lightboxIndex];
      if (item) toggleFavorite(item.path);
    });
    el.lbCopyPath.addEventListener("click", () => {
      const item = state.filtered[state.lightboxIndex];
      if (item) copyText(item.path, `Skopiowano: ${item.path}`);
    });
    el.lbDownload.addEventListener("click", downloadCurrentImage);

    // Close lightbox on backdrop click
    el.lb.addEventListener("click", (e) => {
      if (e.target === el.lb) el.lb.close();
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if (!el.lb.open) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepLightbox(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepLightbox(1);
      } else if (e.key === "f" || e.key === "F") {
        const item = state.filtered[state.lightboxIndex];
        if (item) toggleFavorite(item.path);
      } else if (e.key === "c" || e.key === "C") {
        const item = state.filtered[state.lightboxIndex];
        if (item) copyText(item.path, `Skopiowano: ${item.path}`);
      }
    });

    // Mobile touch swipe inside Lightbox
    let touchStartX = 0;
    let touchStartY = 0;
    el.lbStage.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length !== 1) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      },
      { passive: true },
    );
    el.lbStage.addEventListener(
      "touchend",
      (e) => {
        if (!touchStartX || e.changedTouches.length !== 1) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        touchStartX = 0;
        touchStartY = 0;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          stepLightbox(dx < 0 ? 1 : -1);
        }
      },
      { passive: true },
    );

    // Infinite scroll observer
    if ("IntersectionObserver" in window && el.scrollSentinel) {
      const io = new IntersectionObserver(
        (entries) => {
          if (state.infinite && entries.some((entry) => entry.isIntersecting)) {
            if (state.renderedCount < state.filtered.length) {
              renderNextPage();
            }
          }
        },
        { rootMargin: "320px 0px" },
      );
      io.observe(el.scrollSentinel);
    }
  }

  /* ---------------- Boot ---------------- */
  loadPersistedPrefs();
  bindEvents();
  scanRepository({ force: false });
})();
