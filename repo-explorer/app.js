/* ============================================================
   REPOSITORY EXPLORER 2.0 — GITHUB VISUAL COMMAND CENTER
   Live GitHub REST API · GitHub Pages · zero backend.
   Token (optional) lives ONLY in sessionStorage.
   ============================================================ */
(() => {
  "use strict";

  const OWNER = "adrianmikigo-cloud";
  const DEFAULT_REPO = "03N";
  const CACHE_PREFIX = "rex2_";
  const CACHE_TTL_MS = 10 * 60 * 1000;
  const TOKEN_KEY = "rex2_gh_token_session";
  const FAV_KEY = "rex2_favs";
  const RECENT_KEY = "rex2_recent";
  const THEME_KEY = "rex2_theme";
  const THUMB_KEY = "rex2_thumb";
  const VIEWMODE_KEY = "rex2_viewmode";

  const IMAGE_EXTS = new Set(["jpg", "jpeg", "png", "webp", "gif", "avif", "svg"]);
  const VIDEO_EXTS = new Set(["mp4", "webm", "mov", "mkv"]);
  const AUDIO_EXTS = new Set(["mp3", "wav", "ogg", "flac", "m4a"]);
  const CODE_EXTS = new Set(["js", "cjs", "mjs", "ts", "tsx", "css", "scss", "json", "py", "sh", "yml", "yaml", "xml", "toml", "html", "htm", "csv"]);
  const DOC_EXTS = new Set(["md", "txt", "csv", "log", "license"]);
  const HTML_EXTS = new Set(["html", "htm"]);
  const GIF_EXT = "gif";

  const MEDIA_TABS = [
    { id: "images", label: "ALL IMAGES", test: (it) => IMAGE_EXTS.has(it.ext) && it.ext !== GIF_EXT },
    { id: "gif", label: "GIF ANIMATIONS", test: (it) => it.ext === GIF_EXT },
    { id: "videos", label: "ALL VIDEOS", test: (it) => VIDEO_EXTS.has(it.ext) },
    { id: "google-flow", label: "GOOGLE FLOW", test: (it) => /google[-_ ]?flow|natananime001/i.test(it.path) },
    { id: "anime", label: "ANIME", test: (it) => /anime/i.test(it.path) },
    { id: "characters", label: "CHARACTER REFERENCES", test: (it) => /character|char[-_]?ref|20-character/i.test(it.path) },
    { id: "posters", label: "POSTERS", test: (it) => /poster|key[-_]?visual|keyart/i.test(it.path) },
    { id: "logos", label: "LOGOS", test: (it) => /logo|brand|mark\.svg|emblem/i.test(it.path) },
    { id: "webdesign", label: "WEB DESIGN", test: (it) => /01-websites|websites?[-_/]|web[-_]design/i.test(it.path) },
    { id: "other", label: "OTHER MEDIA · AUDIO", test: (it) => AUDIO_EXTS.has(it.ext) },
  ];

  /* ---------------- State ---------------- */
  const state = {
    repos: [],
    repoFilter: "all",
    repoSearch: "",
    activeRepo: null,
    treeItems: [],
    treeTruncated: false,
    currentDir: "",
    viewMode: "grid",
    fileSearch: "",
    fileType: "all",
    fileSort: "name",
    selectedPath: "",
    rate: { remaining: null, limit: null },
    scanned: new Map(),     // repoName -> { tree: [], truncated: bool }
    scanPromise: null,
    scanDone: false,
    mediaTab: "images",
    mediaRepo: "__all__",
    mediaSearch: "",
    mediaSort: "name",
    mediaLimit: 96,
    webSearch: "",
    projectSearch: "",
    projectKind: "all",
    activityRepo: "__all__",
    commits: [],
    favorites: [],
    recent: [],
    lightboxList: [],
    lightboxIndex: 0,
    currentView: "dashboard",
    autoRefresh: false,
    autoTimer: null,
    codeText: "",
  };

  const $ = (s, ctx) => (ctx || document).querySelector(s);
  const $$ = (s, ctx) => Array.from((ctx || document).querySelectorAll(s));
  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const encodePath = (p) => p.split("/").map(encodeURIComponent).join("/");

  function getExt(path) {
    const base = path.split("/").pop() || "";
    const i = base.lastIndexOf(".");
    return i > 0 && i < base.length - 1 ? base.slice(i + 1).toLowerCase() : "";
  }
  function kindOf(item) {
    const ext = getExt(item.path);
    if (HTML_EXTS.has(ext)) return "html";
    if (IMAGE_EXTS.has(ext)) return "image";
    if (VIDEO_EXTS.has(ext)) return "video";
    if (AUDIO_EXTS.has(ext)) return "audio";
    if (CODE_EXTS.has(ext)) return "code";
    if (DOC_EXTS.has(ext)) return "doc";
    return "other";
  }
  function formatBytes(b) {
    if (!Number.isFinite(b) || b < 0) return "";
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
    return `${(b / (1024 * 1024)).toFixed(2)} MB`;
  }
  function formatDate(iso) {
    if (!iso) return "—";
    try { return new Date(iso).toLocaleDateString("pl-PL", { year: "numeric", month: "short", day: "numeric" }); }
    catch (_) { return String(iso).slice(0, 10); }
  }
  const formatDay = (iso) => { try { return new Date(iso).toLocaleDateString("pl-PL", { day: "2-digit", month: "short" }); } catch (_) { return String(iso).slice(5, 10); } };
  const isTextual = (path) => CODE_EXTS.has(getExt(path)) || DOC_EXTS.has(getExt(path));

  function pagesBaseForRepo(repo) {
    if (!repo || !repo.has_pages) return "";
    if (repo.name.toLowerCase() === `${OWNER.toLowerCase()}.github.io`) return `https://${OWNER}.github.io/`;
    return `https://${OWNER}.github.io/${encodeURIComponent(repo.name)}/`;
  }
  const rawUrlFor = (repo, path) =>
    `https://raw.githubusercontent.com/${encodeURIComponent(OWNER)}/${encodeURIComponent(repo.name)}/${encodeURIComponent(repo.default_branch || "main")}/${encodePath(path)}`;
  const ghBlobUrlFor = (repo, path) =>
    `https://github.com/${encodeURIComponent(OWNER)}/${encodeURIComponent(repo.name)}/blob/${encodeURIComponent(repo.default_branch || "main")}/${encodePath(path)}`;
  const downloadUrlFor = (repo, path) => rawUrlFor(repo, path);

  /* ---------------- Toast ---------------- */
  const toastEl = $("#toast");
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toastEl.hidden = true), 2600);
  }
  async function copyText(text, msg) {
    try { await navigator.clipboard.writeText(text); showToast(msg || "Skopiowano"); }
    catch (_) { showToast("Nie udało się skopiować"); }
  }

  /* ---------------- Cache & API ---------------- */
  function readCache(key) {
    try {
      const obj = JSON.parse(localStorage.getItem(CACHE_PREFIX + key) || "null");
      if (!obj || Date.now() - obj.ts > CACHE_TTL_MS) return null;
      return obj.data;
    } catch (_) { return null; }
  }
  function writeCache(key, data) {
    try { localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ ts: Date.now(), data })); } catch (_) {}
  }
  function clearCache() {
    try { Object.keys(localStorage).filter((k) => k.startsWith(CACHE_PREFIX)).forEach((k) => localStorage.removeItem(k)); } catch (_) {}
  }
  function authHeaders() {
    const h = { Accept: "application/vnd.github+json" };
    try { const t = sessionStorage.getItem(TOKEN_KEY); if (t && t.trim()) h.Authorization = `Bearer ${t.trim()}`; } catch (_) {}
    return h;
  }
  async function ghJson(url) {
    const res = await fetch(url, { headers: authHeaders() });
    const rem = res.headers.get("x-ratelimit-remaining");
    const lim = res.headers.get("x-ratelimit-limit");
    if (rem !== null && lim !== null) {
      state.rate = { remaining: Number(rem), limit: Number(lim) };
      const pill = $("#rate-pill");
      pill.textContent = `API: ${rem}/${lim}`;
      pill.classList.toggle("warn", Number(rem) < 10);
    }
    if (!res.ok) {
      let msg = `HTTP ${res.status}`;
      try { const j = await res.json(); if (j && j.message) msg = j.message; } catch (_) {}
      throw new Error(msg);
    }
    return res.json();
  }
  const showBanner = (msg, info = false) => { const b = $("#api-banner"); b.classList.toggle("info", info); b.innerHTML = msg; b.hidden = false; };
  const hideBanner = () => { $("#api-banner").hidden = true; };
  function setStatus(kind, title, meta) {
    const dot = $("#side-dot");
    dot.className = `dot ${kind}`;
    $("#side-status-title").textContent = title;
    $("#side-status-meta").textContent = meta;
  }

  /* ---------------- Theme ---------------- */
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (_) {}
  }
  function initTheme() {
    let t = "dark";
    try { t = localStorage.getItem(THEME_KEY) || "dark"; } catch (_) {}
    applyTheme(t);
  }

  /* ---------------- View switching ---------------- */
  const VIEW_TITLES = { dashboard: "Dashboard", explorer: "File Explorer", media: "Media Center", websites: "Website Gallery", projects: "Project Discovery", activity: "Activity", tools: "Analysis Tools", favorites: "Favorites & Recent" };
  function switchView(name) {
    state.currentView = name in VIEW_TITLES ? name : "dashboard";
    $$(".view").forEach((v) => (v.hidden = v.id !== `view-${state.currentView}`));
    $$(".side-link").forEach((b) => b.classList.toggle("active", b.dataset.view === state.currentView));
    try { history.replaceState(null, "", `#/${state.currentView}`); } catch (_) {}
    if (state.currentView === "media") ensureScanAndRenderMedia();
    if (state.currentView === "websites") ensureScanAndRenderWebsites();
    if (state.currentView === "projects") ensureScanAndRenderProjects();
    if (state.currentView === "activity") ensureCommitsAndRender();
    if (state.currentView === "tools") renderTools();
    if (state.currentView === "favorites") renderFavorites();
    window.scrollTo(0, 0);
  }

  /* ---------------- Favorites & Recent (localStorage) ---------------- */
  function loadFavRecent() {
    try { state.favorites = JSON.parse(localStorage.getItem(FAV_KEY) || "[]"); } catch (_) { state.favorites = []; }
    try { state.recent = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"); } catch (_) { state.recent = []; }
  }
  const saveFavs = () => { try { localStorage.setItem(FAV_KEY, JSON.stringify(state.favorites.slice(0, 200))); } catch (_) {} };
  const saveRecent = () => { try { localStorage.setItem(RECENT_KEY, JSON.stringify(state.recent.slice(0, 30))); } catch (_) {} };
  const favKey = (f) => `${f.kind}:${f.repo}:${f.path || ""}`;
  function isFav(kind, repo, path) { return state.favorites.some((f) => favKey(f) === `${kind}:${repo}:${path || ""}`); }
  function toggleFav(kind, repo, path, label) {
    const k = `${kind}:${repo}:${path || ""}`;
    const i = state.favorites.findIndex((f) => favKey(f) === k);
    if (i >= 0) state.favorites.splice(i, 1);
    else state.favorites.unshift({ kind, repo, path: path || "", label: label || `${repo}${path ? "/" + path : ""}`, ts: Date.now() });
    saveFavs();
    renderReposGrid();
    updateFavButtons();
    renderFavorites();
    showToast(i >= 0 ? "Usunięto z ulubionych" : "Dodano do ulubionych ⭐");
  }
  function pushRecent(kind, repo, path, label) {
    const k = `${kind}:${repo}:${path || ""}`;
    state.recent = state.recent.filter((r) => `${r.kind}:${r.repo}:${r.path || ""}` !== k);
    state.recent.unshift({ kind, repo, path: path || "", label: label || `${repo}${path ? "/" + path : ""}`, ts: Date.now() });
    if (state.recent.length > 30) state.recent.length = 30;
    saveRecent();
    renderFavorites();
  }

  /* ---------------- Quick links (NATAN STUDIO) ---------------- */
  const QUICK_LINKS = [
    { badge: "HUB GŁÓWNY", title: "NATAN STUDIO — Dashboard", desc: "Centralna strona projektu 03N ze wszystkimi sekcjami.", pagesUrl: `https://${OWNER}.github.io/03N/`, ghUrl: `https://github.com/${OWNER}/03N` },
    { badge: "MASTER GALLERY", title: "MASTER MEDIA GALLERY", desc: "Zjednoczona galeria wideo i grafik (media-index.json + Actions).", pagesUrl: `https://${OWNER}.github.io/03N/gallery/`, ghUrl: `https://github.com/${OWNER}/03N/tree/main/gallery` },
    { badge: "IMAGE SCANNER", title: "IMAGE LIBRARY", desc: "Automatyczny katalog wszystkich zdjęć w repozytorium 03N.", pagesUrl: `https://${OWNER}.github.io/03N/image-library/`, ghUrl: `https://github.com/${OWNER}/03N/tree/main/image-library` },
    { badge: "RAW GOOGLE FLOW", title: "GOOGLE FLOW ORIGINALS", desc: "Oryginalne MP4 prosto z Google Flow + motywy.", pagesUrl: `https://${OWNER}.github.io/03N/google-flow/`, ghUrl: `https://github.com/${OWNER}/03N/tree/main/01-WEBSITES/NATAN-STUDIO-ANIME/assets/source-clips` },
    { badge: "ANIME + 6 TRAILERÓW", title: "NATAN STUDIO ANIME", desc: "NEW SEASON — 6 zwiastunów, redesign strony, report.", pagesUrl: `https://${OWNER}.github.io/03N/01-WEBSITES/NATAN-STUDIO-ANIME/`, ghUrl: `https://github.com/${OWNER}/03N/tree/main/01-WEBSITES/NATAN-STUDIO-ANIME` },
    { badge: "45 MP4 FULL HD", title: "50 SHOT Cinematic Gallery", desc: "4 kategorie ujęć (16:9 + 9:16), filtry i raport.", pagesUrl: `https://${OWNER}.github.io/03N/01-WEBSITES/NATAN-STUDIO-ANIME/shots/`, ghUrl: `https://github.com/${OWNER}/03N/tree/main/01-WEBSITES/NATAN-STUDIO-ANIME/assets/shots` },
    { badge: "21 TEŁ · PL/EN/DE", title: "21 Cinematic Environments", desc: "Filmowe scenerie anime z promptami Google Flow.", pagesUrl: `https://${OWNER}.github.io/03N/01-WEBSITES/NATAN-STUDIO-ANIME/environments.html`, ghUrl: `https://github.com/${OWNER}/03N/tree/main/01-WEBSITES/NATAN-STUDIO-ANIME/assets/environments` },
    { badge: "SERIA · 5 EPIZODÓW", title: "Sezon 1 · THE HIDDEN WARRIOR", desc: "Scenariusz EP1–EP5, produkcja, 100 klatek BTS.", pagesUrl: `https://${OWNER}.github.io/03N/01-WEBSITES/NATAN-STUDIO-ANIME/series/natan-the-hidden-warrior/`, ghUrl: `https://github.com/${OWNER}/03N/tree/main/01-WEBSITES/NATAN-STUDIO-ANIME/series/natan-the-hidden-warrior` },
    { badge: "CHARACTERS", title: "Character Bible", desc: "NATAN, Lena, Kael, Noah — arkusze referencyjne.", pagesUrl: `https://${OWNER}.github.io/03N/01-WEBSITES/NATAN-STUDIO-ANIME/#characters`, ghUrl: `https://github.com/${OWNER}/03N/tree/main/01-WEBSITES/NATAN-STUDIO-ANIME/assets/characters` },
  ];
  function renderQuickLinks() {
    $("#quick-links-grid").innerHTML = QUICK_LINKS.map((q) => (
      `<article class="quick-card"><span class="quick-badge">${esc(q.badge)}</span>` +
      `<h3>${esc(q.title)}</h3><p>${esc(q.desc)}</p>` +
      `<div class="quick-actions">` +
      `<a class="btn btn-primary btn-sm" href="${esc(q.pagesUrl)}" target="_blank" rel="noopener">🌐 Pages ↗</a>` +
      `<a class="btn btn-ghost btn-sm" href="${esc(q.ghUrl)}" target="_blank" rel="noopener">GitHub ↗</a>` +
      `<button type="button" class="btn btn-ghost btn-sm" data-copy-url="${esc(q.pagesUrl)}">⧉ URL</button>` +
      `</div></article>`
    )).join("");
  }

  /* ---------------- Repositories dashboard ---------------- */
  async function loadRepositories({ force = false } = {}) {
    hideBanner();
    setStatus("", "Pobieranie repozytoriów…", `Konto ${OWNER}`);
    let repos = force ? null : readCache("repos");
    let fromCache = Boolean(repos);
    if (!repos) {
      try {
        repos = await ghJson(`https://api.github.com/users/${encodeURIComponent(OWNER)}/repos?sort=updated&per_page=100`);
        writeCache("repos", repos);
        fromCache = false;
      } catch (err) {
        setStatus("err", "Błąd pobierania listy repozytoriów", err.message);
        showBanner(`Nie udało się pobrać listy repozytoriów (<code>${esc(err.message)}</code>). Limit bez tokenu to 60 req/h — dodaj token przyciskiem 🔑 (sessionStorage).`);
        return;
      }
    }
    state.repos = (repos || []).filter((r) => !r.private);
    const pagesCount = state.repos.filter((r) => r.has_pages).length;
    $("#repo-count").textContent = String(state.repos.length);
    setStatus("ok", `${fromCache ? "CACHED" : "LIVE"} · ${state.repos.length} repo · ${pagesCount} Pages`, `Konto ${OWNER} · kliknij kartę, aby przeglądać`);
    renderDashStats();
    renderReposGrid();

    const params = new URLSearchParams(window.location.search);
    const requestedRepo = params.get("repo") || DEFAULT_REPO;
    const requestedPath = params.get("path") || "";
    const target = state.repos.find((r) => r.name.toLowerCase() === requestedRepo.toLowerCase())
      || state.repos.find((r) => r.name === DEFAULT_REPO) || state.repos[0];
    if (target) selectRepository(target, { force, initialDir: requestedPath, silent: true });
  }

  function renderDashStats() {
    const repos = state.repos;
    const pagesCount = repos.filter((r) => r.has_pages).length;
    const kb = repos.reduce((s, r) => s + (Number(r.size) || 0), 0);
    const langs = new Set(repos.map((r) => r.language).filter(Boolean));
    const totalStars = repos.reduce((s, r) => s + (Number(r.stargazers_count) || 0), 0);
    $("#dash-stats").innerHTML =
      `<div class="dash-stat"><b>${repos.length}</b><span>Repositories</span></div>` +
      `<div class="dash-stat"><b>${pagesCount}</b><span>GitHub Pages</span></div>` +
      `<div class="dash-stat"><b>${formatBytes(kb * 1024)}</b><span>Łączny rozmiar</span></div>` +
      `<div class="dash-stat"><b>${langs.size}</b><span>Języki</span></div>` +
      `<div class="dash-stat"><b>${totalStars}</b><span>Stars</span></div>` +
      `<div class="dash-stat"><b>${repos.filter((r) => r.archived).length}</b><span>Archiwizowane</span></div>`;
  }

  function renderReposGrid() {
    const q = state.repoSearch.trim().toLowerCase();
    const list = state.repos.filter((r) => {
      if (state.repoFilter === "pages" && !r.has_pages) return false;
      if (state.repoFilter === "fav" && !state.favorites.some((f) => f.kind === "repo" && f.repo === r.name)) return false;
      if (q && !`${r.name} ${r.description || ""} ${r.language || ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const grid = $("#repos-grid");
    if (!list.length) { grid.innerHTML = `<p class="muted-sm">Brak repozytoriów pasujących do filtra.</p>`; return; }
    grid.innerHTML = list.map((r) => {
      const isActive = state.activeRepo && state.activeRepo.name === r.name;
      const pUrl = pagesBaseForRepo(r);
      const fav = state.favorites.some((f) => f.kind === "repo" && f.repo === r.name);
      return (
        `<article class="repo-card${isActive ? " active" : ""}" data-select-repo="${esc(r.name)}" tabindex="0" role="button" aria-label="Przeglądaj ${esc(r.name)}">` +
        `<div class="repo-card-top"><span class="repo-name">${esc(r.name)}</span>` +
        `<button type="button" class="fav-mini${fav ? " on" : ""}" data-fav-repo="${esc(r.name)}" aria-pressed="${fav}" title="Ulubione">${fav ? "★" : "☆"}</button></div>` +
        (r.has_pages ? `<span class="pages-tag">PAGES LIVE</span>` : "") +
        `<p class="repo-desc">${esc(r.description || "Publiczne repozytorium GitHub")}</p>` +
        `<div class="repo-meta"><span>🌿 ${esc(r.default_branch || "main")}</span>${r.language ? `<span>● ${esc(r.language)}</span>` : ""}<span>💾 ${formatBytes((Number(r.size) || 0) * 1024)}</span><span>↻ ${esc(formatDate(r.pushed_at))}</span></div>` +
        `<div class="repo-actions">` +
        `<button type="button" class="btn btn-primary btn-sm" data-select-repo="${esc(r.name)}">📂 Explore</button>` +
        (pUrl ? `<a class="btn btn-ghost btn-sm" href="${esc(pUrl)}" target="_blank" rel="noopener" data-stop="1">🌐 Pages ↗</a>` : "") +
        `<a class="btn btn-ghost btn-sm" href="${esc(r.html_url)}" target="_blank" rel="noopener" data-stop="1">GitHub ↗</a>` +
        `</div></article>`
      );
    }).join("");
  }

  /* ---------------- Repository tree loading ---------------- */
  async function fetchTree(repo, { force = false } = {}) {
    const branch = repo.default_branch || "main";
    const cacheKey = `tree_${repo.name}_${branch}`;
    let treeData = force ? null : readCache(cacheKey);
    if (!treeData) {
      treeData = await ghJson(`https://api.github.com/repos/${encodeURIComponent(OWNER)}/${encodeURIComponent(repo.name)}/git/trees/${encodeURIComponent(branch)}?recursive=1`);
      writeCache(cacheKey, treeData);
    }
    return { tree: treeData.tree || [], truncated: Boolean(treeData.truncated) };
  }

  async function selectRepository(repo, { force = false, initialDir = "", silent = false } = {}) {
    state.activeRepo = repo;
    state.currentDir = initialDir.replace(/^\/+|\/+$/g, "");
    state.selectedPath = "";
    state.fileSearch = "";
    $("#file-search").value = "";
    renderReposGrid();

    const branch = repo.default_branch || "main";
    const pUrl = pagesBaseForRepo(repo);
    $("#explorer-title").textContent = `${OWNER} / ${repo.name}`;
    $("#explorer-kicker").textContent = `FILE EXPLORER · GAŁĄŹ ${branch.toUpperCase()}`;
    $("#exp-gh-btn").href = repo.html_url;
    const pagesBtn = $("#exp-pages-btn");
    if (pUrl) { pagesBtn.href = pUrl; pagesBtn.hidden = false; } else { pagesBtn.hidden = true; }

    $("#preview-empty").hidden = false;
    $("#preview-active").hidden = true;
    $("#file-list").innerHTML = `<div class="empty-state">Ładowanie drzewa plików…</div>`;

    try {
      const { tree, truncated } = await fetchTree(repo, { force });
      state.treeItems = tree;
      state.treeTruncated = truncated;
      if (truncated) showBanner("⚠ To drzewo przekracza limit GitHub Trees API (truncated=true) — część głębokich plików może nie być widoczna. Dodaj token, aby zwiększyć limit, albo użyj filtrów.", true);
    } catch (err) {
      $("#file-list").innerHTML = `<div class="empty-state">Błąd ładowania drzewa: ${esc(err.message)}</div>`;
      return;
    }
    renderExplorerStats();
    renderFileBrowser();
    renderStorageAnalyzer();
    populateCompareSelects();
    if (!silent) showToast(`Drzewo ${repo.name} załadowane (${state.treeItems.length} wpisów)`);
  }

  function renderExplorerStats() {
    const blobs = state.treeItems.filter((i) => i.type === "blob");
    const dirs = state.treeItems.filter((i) => i.type === "tree");
    const htmls = blobs.filter((i) => HTML_EXTS.has(getExt(i.path))).length;
    const imgs = blobs.filter((i) => IMAGE_EXTS.has(getExt(i.path))).length;
    const vids = blobs.filter((i) => VIDEO_EXTS.has(getExt(i.path))).length;
    const total = blobs.reduce((s, i) => s + (Number(i.size) || 0), 0);
    $("#explorer-stats").innerHTML =
      `<span class="estat">Pliki: <b>${blobs.length}</b></span>` +
      `<span class="estat">Foldery: <b>${dirs.length}</b></span>` +
      `<span class="estat">HTML: <b>${htmls}</b></span>` +
      `<span class="estat">Obrazy: <b>${imgs}</b></span>` +
      `<span class="estat">Wideo: <b>${vids}</b></span>` +
      `<span class="estat">Rozmiar: <b>${formatBytes(total)}</b></span>` +
      (state.treeTruncated ? `<span class="estat" style="color:var(--amber)">⚠ TRUNCATED</span>` : "");
  }

  function dirStatsFor(prefix) {
    // files / images / videos = recursive contents of the folder;
    // folders = immediate subfolders
    const p = prefix ? `${prefix}/` : "";
    let files = 0, images = 0, videos = 0;
    const subfolders = new Set();
    for (const it of state.treeItems) {
      if (!it.path.startsWith(p)) continue;
      const rest = it.path.slice(p.length);
      if (!rest) continue;
      const slash = rest.indexOf("/");
      if (slash !== -1) subfolders.add(rest.slice(0, slash));
      if (it.type !== "blob") continue;
      files += 1;
      const e = getExt(it.path);
      if (IMAGE_EXTS.has(e)) images += 1;
      else if (VIDEO_EXTS.has(e)) videos += 1;
    }
    return { files, images, videos, folders: subfolders.size };
  }

  function sortRows(rows) {
    const s = state.fileSort;
    rows.sort((a, b) => {
      if (s === "size") return (Number(b.size) || 0) - (Number(a.size) || 0);
      if (s === "ext") return getExt(a.path).localeCompare(getExt(b.path)) || a.path.localeCompare(b.path);
      if (s === "type") return kindOf(a).localeCompare(kindOf(b)) || a.path.localeCompare(b.path);
      return a.path.localeCompare(b.path);
    });
    return rows;
  }

  function renderBreadcrumbs() {
    const repoName = state.activeRepo ? state.activeRepo.name : DEFAULT_REPO;
    const parts = state.currentDir ? state.currentDir.split("/") : [];
    const crumbs = [`<button type="button" class="crumb-btn" data-dir="">📦 ${esc(repoName)}</button>`];
    let acc = "";
    for (const part of parts) {
      acc = acc ? `${acc}/${part}` : part;
      crumbs.push(`<span class="crumb-sep">/</span><button type="button" class="crumb-btn" data-dir="${esc(acc)}">${esc(part)}</button>`);
    }
    $("#breadcrumbs").innerHTML = crumbs.join("");
    $("#up-dir-btn").hidden = state.viewMode !== "grid" || !state.currentDir || Boolean(state.fileSearch.trim());
  }

  /* ---------------- File browser: grid / compact / list ---------------- */
  const ICONS = { html: "🌐", image: "🖼", video: "🎬", audio: "🎵", code: "⚙", doc: "📄", other: "📦" };

  function fileCardHTML(item, forceFlat) {
    const name = item.path.split("/").pop();
    const kind = kindOf(item);
    const active = item.path === state.selectedPath;
    const raw = state.activeRepo ? rawUrlFor(state.activeRepo, item.path) : "";
    let media;
    if (item.type === "tree") {
      const st = dirStatsFor(item.path);
      media = `<span class="fcard-ico">📁</span>`;
      return (
        `<button type="button" class="fcard folder${active ? " active" : ""}" data-item-type="tree" data-item-path="${esc(item.path)}" role="listitem">` +
        `<span class="fcard-media">${media}</span>` +
        `<span class="fcard-body"><span class="fcard-name">${esc(name)}</span>` +
        `<span class="fcard-sub">${st.folders} podfolderów</span>` +
        `<span class="fcard-meta"><span>${st.files} plików</span><span>🖼${st.images} · 🎬${st.videos}</span></span>` +
        `</span></button>`
      );
    }
    if (kind === "image") {
      media = `<img loading="lazy" decoding="async" src="${esc(raw)}" alt="${esc(name)}" onerror="this.outerHTML='<span class=&quot;fcard-ico&quot;>🖼</span>'" />`;
    } else if (kind === "video") {
      media = `<video muted playsinline preload="metadata" src="${esc(raw)}#t=0.2" onerror="this.outerHTML='<span class=&quot;fcard-ico&quot;>🎬</span>'"></video><span class="fcard-play">▶</span>`;
    } else {
      media = `<span class="fcard-ico">${ICONS[kind] || ICONS.other}</span>`;
    }
    const ext = getExt(item.path);
    return (
      `<button type="button" class="fcard${active ? " active" : ""}" data-item-type="blob" data-item-path="${esc(item.path)}" role="listitem">` +
      `<span class="fcard-media">${media}</span>` +
      `<span class="fcard-body"><span class="fcard-name">${esc(name)}</span>` +
      (forceFlat ? `<span class="fcard-sub">${esc(item.path)}</span>` : `<span class="fcard-sub">${esc(formatBytes(item.size || 0))}</span>`) +
      `<span class="fcard-meta"><span>.${esc(ext || "?")}</span><span>${esc(formatBytes(item.size || 0))}</span></span>` +
      `</span></button>`
    );
  }

  function renderFileBrowser() {
    renderBreadcrumbs();
    const q = state.fileSearch.trim().toLowerCase();
    const typeF = state.fileType;
    const forceFlat = state.viewMode === "list" || state.viewMode === "compact" ? Boolean(q) || typeF !== "all" : Boolean(q) || typeF !== "all";
    const grid = $("#file-list");
    grid.dataset.mode = state.viewMode;

    let rows = [];
    if (state.viewMode === "grid" && !q && typeF === "all") {
      const prefix = state.currentDir ? `${state.currentDir}/` : "";
      rows = state.treeItems.filter((item) => {
        if (!item.path.startsWith(prefix)) return false;
        const rest = item.path.slice(prefix.length);
        return rest && !rest.includes("/");
      });
      rows.sort((a, b) => {
        if (a.type !== b.type) return a.type === "tree" ? -1 : 1;
        if (state.fileSort === "size") return (Number(b.size) || 0) - (Number(a.size) || 0);
        if (state.fileSort === "ext") return getExt(a.path).localeCompare(getExt(b.path)) || a.path.localeCompare(b.path);
        return a.path.localeCompare(b.path);
      });
    } else {
      rows = state.treeItems.filter((item) => {
        if (item.type !== "blob") return false;
        if (typeF !== "all") {
          const k = kindOf(item);
          if (typeF === "code") { if (k !== "code" && k !== "doc") return false; }
          else if (k !== typeF) return false;
        }
        if (q && !item.path.toLowerCase().includes(q)) return false;
        return true;
      });
      sortRows(rows);
    }

    const total = rows.length;
    const display = rows.slice(0, 240);
    $("#file-list-count").textContent = total > display.length
      ? `Pokazano ${display.length} z ${total} (zawęź wyszukiwanie)`
      : `${total} ${total === 1 ? "element" : "elementów"}`;

    if (!display.length) { grid.innerHTML = `<div class="empty-state">Brak plików w tym widoku.</div>`; return; }
    grid.innerHTML = display.map((item) => fileCardHTML(item, state.viewMode !== "grid")).join("");
  }

  /* ---------------- Preview + Quick Actions ---------------- */
  const qa = (name) => $(`[data-action="${name}"]`);
  function updateFavButtons() {
    const btn = $("#pv-fav");
    if (btn && state.selectedPath) {
      const on = isFav("file", state.activeRepo.name, state.selectedPath);
      btn.classList.toggle("on", on);
      btn.textContent = on ? "★" : "☆";
      btn.setAttribute("aria-pressed", String(on));
    }
  }

  async function previewFile(repoPath) {
    const repo = state.activeRepo;
    if (!repo) return;
    const item = state.treeItems.find((i) => i.path === repoPath);
    if (!item || item.type !== "blob") return;

    state.selectedPath = repoPath;
    renderFileBrowser();

    const branch = repo.default_branch || "main";
    const ext = getExt(repoPath);
    const kind = kindOf(item);
    const raw = rawUrlFor(repo, repoPath);
    const ghUrl = ghBlobUrlFor(repo, repoPath);
    const pUrl = pagesBaseForRepo(repo);
    const pagesUrl = pUrl ? `${pUrl}${encodePath(repoPath)}` : "";

    $("#preview-empty").hidden = true;
    $("#preview-active").hidden = false;
    $("#pv-ext").textContent = (ext || "FILE").toUpperCase() + " · " + kind.toUpperCase();
    $("#pv-name").textContent = repoPath.split("/").pop();
    $("#pv-name").title = repoPath;
    $("#pv-raw").href = raw;
    $("#pv-github").href = ghUrl;
    $("#pv-meta").textContent = `${repo.name}/${repoPath} · ${formatBytes(item.size || 0)} · ${branch}`;
    qa("copy-path").dataset.value = `${repo.name}/${repoPath}`;
    qa("copy-raw").dataset.value = raw;
    $("#qa-copy-img").dataset.value = raw;
    $("#qa-copy-img").hidden = kind !== "image";
    $("#qa-download").href = raw;
    $("#qa-download").setAttribute("download", repoPath.split("/").pop());
    if (pagesUrl && (kind === "html" || kind === "image" || kind === "video")) { $("#pv-pages").href = pagesUrl; $("#pv-pages").hidden = false; }
    else $("#pv-pages").hidden = true;

    updateFavButtons();
    pushRecent("file", repo.name, repoPath, repoPath.split("/").pop());

    const stage = $("#pv-stage");
    $("#code-tools").hidden = true;

    if (kind === "image") {
      stage.innerHTML = `<img id="pv-img" src="${esc(raw)}" alt="${esc(repoPath)}" />`;
      const img = $("#pv-img");
      img.addEventListener("load", () => { if (img.naturalWidth) $("#pv-meta").textContent = `${repo.name}/${repoPath} · ${img.naturalWidth}×${img.naturalHeight} px · ${formatBytes(item.size || 0)}`; });
      img.addEventListener("click", () => openLightbox([{ repo, item }], 0));
      return;
    }
    if (kind === "video") {
      stage.innerHTML = `<video controls playsinline preload="metadata" src="${esc(raw)}"></video>`;
      const v = stage.querySelector("video");
      v.addEventListener("loadedmetadata", () => { if (Number.isFinite(v.duration)) $("#pv-meta").textContent = `${repo.name}/${repoPath} · ${v.duration.toFixed(2)} s · ${v.videoWidth}×${v.videoHeight} · ${formatBytes(item.size || 0)}`; });
      return;
    }
    if (kind === "audio") {
      stage.innerHTML = `<audio controls src="${esc(raw)}" style="width:100%"></audio>`;
      return;
    }
    if ((kind === "code" || kind === "doc" || kind === "html") && (item.size || 0) <= 400 * 1024) {
      stage.innerHTML = `<p class="muted-sm" style="padding:18px">Pobieranie treści z GitHub RAW…</p>`;
      try {
        const res = await fetch(raw, { headers: authHeaders() });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        renderCodeView(stage, text, ext, repoPath);
      } catch (err) {
        stage.innerHTML = `<p class="muted-sm" style="padding:18px">Nie udało się pobrać podglądu: ${esc(err.message)}</p>`;
      }
      return;
    }
    stage.innerHTML = `<p class="muted-sm" style="padding:18px">Plik binarny lub zbyt duży (${formatBytes(item.size || 0)}). Użyj <strong>RAW ↗</strong> albo <strong>GitHub ↗</strong>.</p>`;
  }

  /* ---------------- Code viewer: highlighting + line numbers ---------------- */
  const LANG_KEYWORDS = {
    js: "const let var function return if else for while do switch case break continue new delete typeof instanceof in of try catch finally throw class extends super import from export default async await yield static get set this null undefined true false".split(" "),
    py: "def return if elif else for while in is not and or import from as with lambda pass break continue class try except finally raise yield global nonlocal async await True False None self print".split(" "),
    sh: "if then else elif fi for while do done case esac function in echo exit local set export readonly shift source".split(" "),
    yml: "true false null yes no on off".split(" "),
    toml: "true false".split(" "),
    css: "important media screen print supports keyframes from to only not and".split(" "),
  };
  function langFor(ext) {
    if (["js", "cjs", "mjs", "ts", "tsx"].includes(ext)) return "js";
    if (ext === "py") return "py";
    if (ext === "sh") return "sh";
    if (["yml", "yaml"].includes(ext)) return "yml";
    if (ext === "toml") return "toml";
    if (["css", "scss"].includes(ext)) return "css";
    if (ext === "json") return "json";
    if (["html", "htm", "xml"].includes(ext)) return "markup";
    if (ext === "md") return "md";
    return "plain";
  }
  function highlightLine(line, lang) {
    let html = esc(line);
    if (lang === "markup") {
      html = html.replace(/(&lt;\/?)([a-zA-Z][\w-]*)((?:(?!&gt;).)*?)(\/?&gt;)/g, (m, a, tag, attrs, b) => {
        const at = attrs.replace(/([\w-]+)(=)(&quot;.*?&quot;|".*?"|'.*?'|[^\s&]+)/g, '<span class="tok-a">$1</span>$2<span class="tok-s">$3</span>');
        return `${a}<span class="tok-t">${tag}</span>${at}${b}`;
      });
      html = html.replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="tok-c">$1</span>');
      return html;
    }
    if (lang === "json") {
      html = html.replace(/(&quot;(?:[^&]|&(?!quot;))*?&quot;)(\s*:)/g, '<span class="tok-a">$1</span>$2');
      html = html.replace(/: (&quot;(?:[^&]|&(?!quot;))*?&quot;)/g, ': <span class="tok-s">$1</span>');
      html = html.replace(/\b(true|false|null)\b/g, '<span class="tok-n">$1</span>');
      html = html.replace(/(?<![\w"])(-?\d+(?:\.\d+)?)(?![\w"])/g, '<span class="tok-n">$1</span>');
      return html;
    }
    if (lang === "md") {
      html = html.replace(/^(#{1,6} .*)$/, '<span class="tok-k">$1</span>');
      html = html.replace(/(`[^`]+`)/g, '<span class="tok-s">$1</span>');
      html = html.replace(/(\*\*[^*]+\*\*)/g, '<span class="tok-n">$1</span>');
      return html;
    }
    const kw = LANG_KEYWORDS[lang] || [];
    // comments
    if (lang === "py" || lang === "sh" || lang === "yml" || lang === "toml") {
      const i = html.indexOf("#");
      if (i >= 0) { const code = html.slice(0, i), com = html.slice(i); return highlightCodePart(code, kw) + `<span class="tok-c">${com}</span>`; }
      return highlightCodePart(html, kw);
    }
    const parts = [];
    let rest = html;
    const re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)/;
    let m;
    while ((m = rest.match(re))) {
      const idx = rest.indexOf(m[0]);
      parts.push(highlightCodePart(rest.slice(0, idx), kw));
      parts.push(`<span class="tok-c">${m[0]}</span>`);
      rest = rest.slice(idx + m[0].length);
    }
    parts.push(highlightCodePart(rest, kw));
    return parts.join("");
  }
  function highlightCodePart(code, kw) {
    let html = code;
    html = html.replace(/('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`)/g, '<span class="tok-s">$1</span>');
    if (kw.length) {
      const re = new RegExp(`\\b(${kw.join("|")})\\b`, "g");
      html = html.replace(re, '<span class="tok-k">$1</span>');
    }
    html = html.replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="tok-n">$1</span>');
    return html;
  }
  function renderCodeView(stage, text, ext, repoPath) {
    state.codeText = text;
    const lang = langFor(ext);
    const lines = text.split("\n");
    const cap = 4000;
    const shown = lines.slice(0, cap);
    stage.innerHTML = `<pre class="code-view" id="code-view">${shown.map((l, i) => `<span class="code-line"><span class="ln">${i + 1}</span><span class="lc">${highlightLine(l, lang) || "&nbsp;"}</span></span>`).join("")}${lines.length > cap ? `<span class="code-line"><span class="ln">…</span><span class="lc"># … ${lines.length - cap} więcej linii — pobierz plik, aby zobaczyć całość</span></span>` : ""}</pre>`;
    const tools = $("#code-tools");
    tools.hidden = false;
    const search = $("#code-search");
    search.value = "";
    $("#code-count").textContent = "";
    search.oninput = () => highlightSearchInCode(search.value);
    $("#code-copy").onclick = () => navigator.clipboard.writeText(state.codeText).then(() => showToast("Skopiowano kod do schowka"), () => showToast("Nie udało się skopiować"));
  }
  function highlightSearchInCode(q) {
    const view = $("#code-view");
    const countEl = $("#code-count");
    if (!view) return;
    // clear previous marks
    view.querySelectorAll("mark.hit").forEach((m) => { const p = m.parentNode; p.replaceChild(document.createTextNode(m.textContent), m); p.normalize(); });
    const query = q.trim();
    if (!query) { countEl.textContent = ""; return; }
    const needle = query.toLowerCase();
    let hits = 0;
    const walker = document.createTreeWalker(view, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      if (node.parentElement && node.parentElement.closest(".ln")) continue;
      const text = node.nodeValue;
      const idx = text.toLowerCase().indexOf(needle);
      if (idx < 0) continue;
      const frag = document.createDocumentFragment();
      let rest = text, local = 0;
      let i;
      while ((i = rest.toLowerCase().indexOf(needle)) >= 0) {
        frag.appendChild(document.createTextNode(rest.slice(0, i)));
        const mark = document.createElement("mark");
        mark.className = "hit";
        mark.textContent = rest.slice(i, i + needle.length);
        frag.appendChild(mark);
        hits += 1;
        rest = rest.slice(i + needle.length);
        local += 1;
        if (local > 200) break;
      }
      frag.appendChild(document.createTextNode(rest));
      node.parentNode.replaceChild(frag, node);
    }
    countEl.textContent = hits ? `${hits} trafień` : "0 trafień";
  }

  /* ---------------- Line diff (LCS) ---------------- */
  function lcsDiff(aText, bText) {
    const a = aText.split("\n"), b = bText.split("\n");
    const MAX = 900;
    if (a.length > MAX || b.length > MAX) return { tooBig: true, aLen: a.length, bLen: b.length };
    const n = a.length, m = b.length;
    const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    const out = [];
    let i = 0, j = 0;
    while (i < n && j < m) {
      if (a[i] === b[j]) { out.push(["eq", a[i]]); i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) { out.push(["del", a[i]]); i++; }
      else { out.push(["add", b[j]]); j++; }
    }
    while (i < n) { out.push(["del", a[i++]]); }
    while (j < m) { out.push(["add", b[j++]]); }
    return { rows: out };
  }

  function populateCompareSelects() {
    const textual = (state.treeItems || []).filter((i) => i.type === "blob" && isTextual(i.path) && (i.size || 0) < 400 * 1024);
    textual.sort((x, y) => x.path.localeCompare(y.path));
    for (const id of ["#compare-a", "#compare-b"]) {
      const sel = $(id);
      const current = sel.value;
      sel.innerHTML = `<option value="">— wybierz plik —</option>` + textual.slice(0, 800).map((i) => `<option value="${esc(i.path)}">${esc(i.path)}</option>`).join("");
      if (current && textual.some((i) => i.path === current)) sel.value = current;
    }
  }
  async function runCompare() {
    const a = $("#compare-a").value, b = $("#compare-b").value;
    const out = $("#compare-out");
    if (!a || !b) { out.innerHTML = `<p class="muted-sm">Wybierz dwa pliki.</p>`; return; }
    if (a === b) { out.innerHTML = `<p class="muted-sm">Ten sam plik — wybierz dwa różne.</p>`; return; }
    const repo = state.activeRepo;
    out.innerHTML = `<p class="muted-sm">Pobieranie plików…</p>`;
    try {
      const [ra, rb] = await Promise.all([
        fetch(rawUrlFor(repo, a), { headers: authHeaders() }),
        fetch(rawUrlFor(repo, b), { headers: authHeaders() }),
      ]);
      if (!ra.ok || !rb.ok) throw new Error(`HTTP ${ra.status}/${rb.status}`);
      const [ta, tb] = await Promise.all([ra.text(), rb.text()]);
      const diff = lcsDiff(ta, tb);
      if (diff.tooBig) { out.innerHTML = `<p class="muted-sm">Pliki zbyt duże do diffu (${diff.aLen} / ${diff.bLen} linii). Limit: 900 linii.</p>`; return; }
      let adds = 0, dels = 0;
      const rows = diff.rows.map(([t, line]) => {
        if (t === "add") { adds++; return `<div class="diff-line diff-add">+ ${esc(line)}</div>`; }
        if (t === "del") { dels++; return `<div class="diff-line diff-del">- ${esc(line)}</div>`; }
        return `<div class="diff-line diff-eq">  ${esc(line)}</div>`;
      }).join("");
      const eq = diff.rows.length - adds - dels;
      out.innerHTML = `<p class="muted-sm">A: ${esc(a)} · B: ${esc(b)} · wspólne linie: ${eq} · +${adds} dodanych · −${dels} usuniętych</p>` + rows;
    } catch (err) {
      out.innerHTML = `<p class="muted-sm">Błąd porównania: ${esc(err.message)}</p>`;
    }
  }

  /* ---------------- Storage analyzer (active repo) ---------------- */
  function renderStorageAnalyzer() {
    const host = $("#storage-body");
    if (!state.activeRepo) { host.innerHTML = `<p class="muted-sm">Brak aktywnego repo.</p>`; return; }
    const blobs = state.treeItems.filter((i) => i.type === "blob");
    const total = blobs.reduce((s, i) => s + (Number(i.size) || 0), 0);
    const groups = new Map();
    for (const b of blobs) {
      const top = b.path.includes("/") ? b.path.split("/")[0] : "(root)";
      groups.set(top, (groups.get(top) || 0) + (Number(b.size) || 0));
    }
    const sorted = [...groups.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
    const max = sorted.length ? sorted[0][1] : 1;
    const bars = sorted.map(([name, size]) =>
      `<div class="storage-row"><span title="${esc(name)}">${esc(name.slice(0, 24))}</span><div class="storage-bar"><div class="storage-fill" style="width:${Math.max(3, Math.round((size / max) * 100))}%"></div></div><span>${formatBytes(size)}</span></div>`
    ).join("");
    const big = blobs.slice().sort((a, b) => (Number(b.size) || 0) - (Number(a.size) || 0)).slice(0, 12)
      .map((b) => `<div class="big-file"><span title="${esc(b.path)}">${esc(b.path.split("/").pop().slice(0, 34))}</span><span>${formatBytes(b.size)}</span></div>`).join("");
    host.innerHTML = `<p class="muted-sm">Repo: <strong>${esc(state.activeRepo.name)}</strong> · ${blobs.length} plików · ${formatBytes(total)}</p>${bars}<h4 style="margin:12px 0 6px;font-size:0.76rem">Największe pliki</h4>${big}`;
  }

  /* ---------------- Scan machinery (all repos) ---------------- */
  function buildScanIndex() {
    const items = [];
    for (const [repoName, data] of state.scanned) {
      const repo = state.repos.find((r) => r.name === repoName) || { name: repoName, default_branch: "main", has_pages: false };
      for (const it of data.tree || []) {
        if (it.type !== "blob") continue;
        const ext = getExt(it.path);
        items.push({
          repo: repo.name,
          branch: repo.default_branch || "main",
          path: it.path,
          size: Number(it.size) || 0,
          sha: it.sha || "",
          ext,
          kind: kindOf(it),
          media: IMAGE_EXTS.has(ext) || VIDEO_EXTS.has(ext) || AUDIO_EXTS.has(ext),
        });
      }
    }
    return items;
  }
  async function ensureScan({ force = false, onProgress = null } = {}) {
    if (state.scanDone && !force) return buildScanIndex();
    if (state.scanPromise && !force) return state.scanPromise;
    state.scanPromise = (async () => {
      const bar = $("#scan-bar"), fill = $("#scan-fill"), text = $("#scan-text");
      bar.hidden = false;
      const repos = state.repos.slice();
      let done = 0;
      const CONCURRENCY = 2;
      const queue = repos.slice();
      const worker = async () => {
        while (queue.length) {
          const repo = queue.shift();
          try {
            const { tree, truncated } = await fetchTree(repo, { force });
            state.scanned.set(repo.name, { tree, truncated });
          } catch (err) {
            state.scanned.set(repo.name, { tree: [], truncated: false, error: err.message });
          }
          done += 1;
          const pct = Math.round((done / repos.length) * 100);
          fill.style.width = pct + "%";
          text.textContent = `Skanowanie ${done}/${repos.length}: ${repo.name}`;
          if (onProgress) onProgress(done, repos.length, repo.name);
        }
      };
      await Promise.all(Array.from({ length: Math.min(CONCURRENCY, queue.length) }, worker));
      state.scanDone = true;
      bar.hidden = true;
      state.scanPromise = null;
      return buildScanIndex();
    })();
    return state.scanPromise;
  }

  /* ---------------- MEDIA CENTER ---------------- */
  function mediaItems() {
    let items = buildScanIndex().filter((it) => it.media);
    if (state.mediaRepo !== "__all__") items = items.filter((it) => it.repo === state.mediaRepo);
    const tab = MEDIA_TABS.find((t) => t.id === state.mediaTab) || MEDIA_TABS[0];
    items = items.filter(tab.test);
    const q = state.mediaSearch.trim().toLowerCase();
    if (q) items = items.filter((it) => it.path.toLowerCase().includes(q) || it.repo.toLowerCase().includes(q));
    const s = state.mediaSort;
    items.sort((a, b) => s === "size" ? b.size - a.size : s === "path" ? a.path.localeCompare(b.path) : (a.path.split("/").pop() || "").localeCompare(b.path.split("/").pop() || ""));
    return items;
  }
  function renderMediaTabs() {
    $("#media-tabs").innerHTML = MEDIA_TABS.map((t) => `<button type="button" role="tab" class="media-tab${t.id === state.mediaTab ? " active" : ""}" data-media-tab="${t.id}" aria-selected="${t.id === state.mediaTab}">${t.label}</button>`).join("");
  }
  function renderMediaRepoSelect() {
    const opts = [`<option value="__all__">Wszystkie repozytoria</option>`]
      .concat(state.repos.map((r) => `<option value="${esc(r.name)}">${esc(r.name)}</option>`));
    const sel = $("#media-repo");
    const cur = sel.value || state.mediaRepo;
    sel.innerHTML = opts.join("");
    sel.value = [...sel.options].some((o) => o.value === cur) ? cur : "__all__";
    state.mediaRepo = sel.value;
  }
  async function ensureScanAndRenderMedia() {
    renderMediaTabs();
    renderMediaRepoSelect();
    $("#media-grid").innerHTML = `<div class="empty-state">Skanowanie repozytoriów…</div>`;
    $("#media-stats").textContent = "";
    try { await ensureScan(); } catch (err) {
      $("#media-grid").innerHTML = `<div class="empty-state">Skan nie powiódł się: ${esc(err.message)}</div>`;
      return;
    }
    renderMedia();
  }
  function renderMedia() {
    const items = mediaItems();
    const total = items.length;
    const limit = state.mediaLimit;
    $("#media-stats").textContent = `${total} plików · filtr: ${state.mediaRepo === "__all__" ? "wszystkie repo" : state.mediaRepo} · tab: ${(MEDIA_TABS.find((t) => t.id === state.mediaTab) || {}).label}`;
    $("#media-more").hidden = total <= limit;
    const grid = $("#media-grid");
    grid.innerHTML = items.slice(0, limit).map((it, i) => {
      const raw = `https://raw.githubusercontent.com/${encodeURIComponent(OWNER)}/${encodeURIComponent(it.repo)}/${encodeURIComponent(it.branch)}/${encodePath(it.path)}`;
      const name = it.path.split("/").pop();
      const isVideo = VIDEO_EXTS.has(it.ext);
      const media = isVideo
        ? `<video muted playsinline preload="metadata" src="${esc(raw)}#t=0.2" onerror="this.outerHTML='<span class=&quot;fcard-ico&quot;>🎬</span>'"></video>`
        : `<img loading="lazy" decoding="async" src="${esc(raw)}" alt="${esc(name)}" onerror="this.outerHTML='<span class=&quot;fcard-ico&quot;>🖼</span>'" />`;
      const badge = isVideo ? "VIDEO" : it.ext === GIF_EXT ? "GIF" : (it.ext || "IMG").toUpperCase();
      return `<button type="button" class="media-card" data-media-index="${i}"><span class="media-thumb">${media}<span class="media-badge">${badge}</span></span><span class="media-foot"><span class="media-name">${esc(name)}</span><span class="media-sub">${esc(it.repo)} · ${esc(formatBytes(it.size))}</span></span></button>`;
    }).join("");
    state.lightboxList = items.slice(0, limit).map((it) => ({ repo: { name: it.repo, default_branch: it.branch, has_pages: (state.repos.find((r) => r.name === it.repo) || {}).has_pages }, item: { path: it.path, size: it.size, type: "blob" } }));
  }

  /* ---------------- LIGHTBOX ---------------- */
  function openLightbox(list, index) {
    state.lightboxList = list;
    state.lightboxIndex = index;
    renderLightbox();
    $("#lightbox").hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    $("#lightbox").hidden = true;
    document.body.style.overflow = "";
    const v = $("#lb-stage video"); if (v) v.pause();
  }
  function renderLightbox() {
    const entry = state.lightboxList[state.lightboxIndex];
    if (!entry) return;
    const repo = entry.repo, item = entry.item;
    const raw = rawUrlFor(repo, item.path);
    const ghUrl = ghBlobUrlFor(repo, item.path);
    const kind = kindOf(item);
    const stage = $("#lb-stage");
    if (kind === "video") stage.innerHTML = `<video controls autoplay playsinline src="${esc(raw)}"></video>`;
    else stage.innerHTML = `<img src="${esc(raw)}" alt="${esc(item.path)}" />`;
    $("#lb-meta").textContent = `${repo.name}/${item.path} · ${formatBytes(item.size || 0)}${state.lightboxList.length > 1 ? ` · ${state.lightboxIndex + 1}/${state.lightboxList.length}` : ""}`;
    const fav = isFav("file", repo.name, item.path);
    $("#lb-actions").innerHTML =
      `<a href="${esc(raw)}" download>⬇ Pobierz</a>` +
      `<button type="button" data-lb-copy-raw="${esc(raw)}">⧉ RAW URL</button>` +
      `<button type="button" data-lb-copy-path="${esc(repo.name + "/" + item.path)}">⧉ Ścieżka</button>` +
      `<a href="${esc(ghUrl)}" target="_blank" rel="noopener">GitHub ↗</a>` +
      `<button type="button" data-lb-fav="${esc(item.path)}">${fav ? "★ Ulubione" : "☆ Ulubione"}</button>` +
      `<button type="button" id="lb-explore">📂 Pokaż w eksplorerze</button>`;
  }
  function stepLightbox(dir) {
    if (!state.lightboxList.length) return;
    state.lightboxIndex = (state.lightboxIndex + dir + state.lightboxList.length) % state.lightboxList.length;
    renderLightbox();
  }

  /* ---------------- WEBSITE GALLERY ---------------- */
  async function ensureScanAndRenderWebsites() {
    $("#websites-grid").innerHTML = `<div class="empty-state">Skanowanie repozytoriów…</div>`;
    try { await ensureScan(); } catch (err) {
      $("#websites-grid").innerHTML = `<div class="empty-state">Skan nie powiódł się: ${esc(err.message)}</div>`;
      return;
    }
    renderWebsites();
  }
  function collectWebsites() {
    const sites = [];
    for (const [repoName, data] of state.scanned) {
      const repo = state.repos.find((r) => r.name === repoName) || { name: repoName, default_branch: "main", has_pages: false };
      const blobs = (data.tree || []).filter((i) => i.type === "blob");
      const htmlFiles = blobs.filter((i) => HTML_EXTS.has(getExt(i.path)));
      const byDir = new Map();
      for (const f of htmlFiles) {
        const dir = f.path.includes("/") ? f.path.slice(0, f.path.lastIndexOf("/")) : "";
        if (!byDir.has(dir)) byDir.set(dir, []);
        byDir.get(dir).push(f.path);
      }
      for (const [dir, files] of byDir) {
        const hasIndex = files.some((f) => f === (dir ? `${dir}/index.html` : "index.html") || f.endsWith("/index.htm"));
        const pagesBase = pagesBaseForRepo(repo);
        const liveUrl = pagesBase ? `${pagesBase}${dir ? encodePath(dir) + "/" : ""}` : "";
        sites.push({
          repo: repo.name,
          branch: repo.default_branch || "main",
          hasPages: Boolean(pagesBase),
          dir,
          files,
          fullSite: hasIndex,
          liveUrl: hasIndex ? liveUrl : "",
          name: dir ? dir.split("/").pop() : repo.name,
          htmlCount: files.length,
        });
      }
    }
    sites.sort((a, b) => Number(b.fullSite) - Number(a.fullSite) || a.repo.localeCompare(b.repo) || a.dir.localeCompare(b.dir));
    return sites;
  }
  function renderWebsites() {
    const q = state.webSearch.trim().toLowerCase();
    const sites = collectWebsites().filter((s) => !q || `${s.name} ${s.repo} ${s.dir}`.toLowerCase().includes(q));
    const grid = $("#websites-grid");
    if (!sites.length) { grid.innerHTML = `<div class="empty-state">Brak plików HTML w zeskanowanych repozytoriach.</div>`; return; }
    grid.innerHTML = sites.map((s) => {
      const sourcePath = s.files.find((f) => f.endsWith("index.html")) || s.files[0];
      const ghUrl = `https://github.com/${encodeURIComponent(OWNER)}/${encodeURIComponent(s.repo)}/blob/${encodeURIComponent(s.branch)}/${encodePath(sourcePath)}`;
      const liveBadge = s.hasPages && s.liveUrl
        ? `<span class="pages-live-dot">● PAGES LIVE</span>`
        : `<span class="pages-dead-dot">○ brak Pages</span>`;
      return (
        `<article class="website-card">` +
        `<div class="browser-mock"><div class="browser-dots"><i></i><i></i><i></i></div>` +
        `<div class="browser-url">${esc(s.liveUrl || `${s.repo}/${s.dir ? s.dir + "/" : ""}${sourcePath.split("/").pop()}`)}</div></div>` +
        `<div class="website-body"><div class="website-name">${esc(s.name)} ${liveBadge}</div>` +
        `<div class="website-path" title="${esc(s.dir || ".")}">${esc(s.repo)} · ${esc(s.dir || "(root)")} · ${s.htmlCount} plik(ów) HTML</div>` +
        `<div class="website-actions">` +
        (s.liveUrl ? `<button type="button" class="btn btn-primary btn-sm" data-site-preview="${esc(s.liveUrl)}" data-site-title="${esc(s.name)}">👁 Preview</button><a class="btn btn-ghost btn-sm" href="${esc(s.liveUrl)}" target="_blank" rel="noopener">🌐 Open live ↗</a>` : "") +
        `<a class="btn btn-ghost btn-sm" href="${esc(ghUrl)}" target="_blank" rel="noopener">&lt;/&gt; Source</a>` +
        `<button type="button" class="btn btn-ghost btn-sm" data-site-explore="${esc(s.repo)}" data-site-path="${esc(s.dir)}">📂 Explore</button>` +
        `</div></div></article>`
      );
    }).join("");
  }

  /* ---------------- PROJECT DISCOVERY ---------------- */
  const KIND_RULES = [
    { re: /06-games|(^|\/)games?(\/|$)/i, kind: "GAME" },
    { re: /03-animation|anime|animation/i, kind: "ANIME / ANIMATION" },
    { re: /01-websites|websites?/i, kind: "WEBSITE" },
    { re: /gallery|shots/i, kind: "GALLERY" },
    { re: /15-documentation|docs?(\/|$)|documentation/i, kind: "DOCS" },
    { re: /09-tools|tools?(\/|$)|scripts?/i, kind: "TOOL" },
    { re: /07-graphic|graphic|design/i, kind: "DESIGN" },
    { re: /08-audio|audio/i, kind: "AUDIO" },
    { re: /environment|background|scenery/i, kind: "ENVIRONMENTS" },
    { re: /character|bible|obsada|cast/i, kind: "CHARACTERS" },
    { re: /portfolio/i, kind: "PORTFOLIO" },
    { re: /templates?/i, kind: "TEMPLATE" },
  ];
  function kindForPath(path) {
    for (const rule of KIND_RULES) if (rule.re.test(path)) return rule.kind;
    return "PROJECT";
  }
  function healthOf(tree, prefix) {
    const p = prefix ? `${prefix}/` : "";
    const sub = tree.filter((i) => i.type === "blob" && (!p || i.path === prefix || i.path.startsWith(p)));
    const has = (re) => sub.some((i) => re.test(i.path));
    const segs = [
      has(/(^|\/)README\.md$/i),
      has(/(^|\/)index\.html?$/i),
      has(/\.css$/i),
      has(/\.(js|mjs|ts)$/i),
      sub.some((i) => IMAGE_EXTS.has(getExt(i.path))),
    ];
    return segs;
  }
  function collectProjects() {
    const projects = [];
    const seen = new Set();
    for (const [repoName, data] of state.scanned) {
      const repo = state.repos.find((r) => r.name === repoName) || { name: repoName, default_branch: "main", has_pages: false, description: "" };
      const tree = data.tree || [];
      const dirReadmes = tree.filter((i) => i.type === "blob" && /(^|\/)readme\.md$/i.test(i.path));
      const dirsWithIndex = new Set();
      for (const i of tree) {
        if (i.type === "blob" && /(^|\/)index\.html?$/i.test(i.path)) {
          const dir = i.path.includes("/") ? i.path.slice(0, i.path.lastIndexOf("/")) : "";
          dirsWithIndex.add(dir);
        }
      }
      const candidateDirs = new Set([...dirsWithIndex]);
      for (const r of dirReadmes) {
        const dir = r.path.includes("/") ? r.path.slice(0, r.path.lastIndexOf("/")) : "";
        if (dir.split("/").length <= 2 || dir === "") candidateDirs.add(dir);
      }
      for (const dir of candidateDirs) {
        const key = `${repoName}/${dir}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const pagesBase = pagesBaseForRepo(repo);
        const hasIndex = dirsWithIndex.has(dir);
        const liveUrl = pagesBase && hasIndex ? `${pagesBase}${dir ? encodePath(dir) + "/" : ""}` : "";
        projects.push({
          repo: repo.name,
          dir,
          name: dir ? dir.split("/").pop() : repo.name,
          kind: kindForPath(dir || repo.name),
          hasIndex,
          liveUrl,
          health: healthOf(tree, dir),
          desc: repo.description || "",
        });
      }
    }
    projects.sort((a, b) => a.repo.localeCompare(b.repo) || a.dir.localeCompare(b.dir));
    return projects;
  }
  async function ensureScanAndRenderProjects() {
    $("#projects-grid").innerHTML = `<div class="empty-state">Skanowanie repozytoriów…</div>`;
    try { await ensureScan(); } catch (err) {
      $("#projects-grid").innerHTML = `<div class="empty-state">Skan nie powiódł się: ${esc(err.message)}</div>`;
      return;
    }
    const kinds = [...new Set(collectProjects().map((p) => p.kind))].sort();
    $("#project-kind").innerHTML = `<option value="all">Wszystkie typy</option>` + kinds.map((k) => `<option value="${esc(k)}">${esc(k)}</option>`).join("");
    renderProjects();
  }
  function renderProjects() {
    const q = state.projectSearch.trim().toLowerCase();
    const kindF = state.projectKind;
    const projects = collectProjects().filter((p) =>
      (kindF === "all" || p.kind === kindF) &&
      (!q || `${p.name} ${p.dir} ${p.repo} ${p.kind}`.toLowerCase().includes(q))
    );
    const grid = $("#projects-grid");
    if (!projects.length) { grid.innerHTML = `<div class="empty-state">Brak wykrytych projektów dla filtra.</div>`; return; }
    grid.innerHTML = projects.map((p) => {
      const segs = p.health.map((ok) => `<span class="health-seg${ok ? " ok" : ""}"></span>`).join("");
      const score = p.health.filter(Boolean).length;
      return (
        `<article class="project-card">` +
        `<span class="project-kind">${esc(p.kind)}</span>` +
        `<div class="project-name">${esc(p.name)}</div>` +
        `<div class="project-path" title="${esc(p.repo + "/" + p.dir)}">${esc(p.repo)} · ${esc(p.dir || "(root)")}</div>` +
        (p.desc ? `<p class="repo-desc" style="min-height:0">${esc(p.desc)}</p>` : "") +
        `<div class="health-bar" title="Zdrowie: README · index.html · CSS · JS · assety">${segs}</div>` +
        `<div class="project-foot"><span>Health ${score}/5</span><span>${p.hasIndex ? "index.html ✓" : "brak index.html"}</span></div>` +
        `<div class="repo-actions">` +
        (p.liveUrl ? `<a class="btn btn-primary btn-sm" href="${esc(p.liveUrl)}" target="_blank" rel="noopener">🌐 Live ↗</a>` : "") +
        `<button type="button" class="btn btn-ghost btn-sm" data-project-explore="${esc(p.repo)}" data-project-path="${esc(p.dir)}">📂 Explore</button>` +
        `</div></article>`
      );
    }).join("");
  }

  /* ---------------- ACTIVITY + TIMELINE ---------------- */
  async function ensureCommitsAndRender() {
    const sel = $("#activity-repo");
    if (sel.options.length <= 1) {
      sel.innerHTML = `<option value="__all__">Wszystkie repozytoria</option>` +
        state.repos.map((r) => `<option value="${esc(r.name)}">${esc(r.name)}</option>`).join("");
      sel.value = state.activityRepo;
    }
    $("#activity-feed").innerHTML = `<p class="muted-sm">Ładowanie commitów…</p>`;
    $("#commit-timeline").innerHTML = "";
    const repos = state.activityRepo === "__all__" ? state.repos : state.repos.filter((r) => r.name === state.activityRepo);
    const all = [];
    const cacheKey = `commits_all_${repos.map((r) => r.name).join(",")}`;
    let cached = readCache(cacheKey);
    if (cached) {
      state.commits = cached;
    } else {
      const CONCURRENCY = 2, queue = repos.slice();
      const worker = async () => {
        while (queue.length) {
          const repo = queue.shift();
          const branch = repo.default_branch || "main";
          try {
            const commits = await ghJson(`https://api.github.com/repos/${encodeURIComponent(OWNER)}/${encodeURIComponent(repo.name)}/commits?sha=${encodeURIComponent(branch)}&per_page=6`);
            for (const c of commits) {
              all.push({
                repo: repo.name,
                sha: (c.sha || "").slice(0, 7),
                msg: (c.commit && c.commit.message ? c.commit.message.split("\n")[0] : ""),
                date: (c.commit && c.commit.author && c.commit.author.date) || (c.commit && c.commit.committer && c.commit.committer.date) || "",
                author: (c.commit && c.commit.author && c.commit.author.name) || (c.author && c.author.login) || "?",
                url: c.html_url,
              });
            }
          } catch (_) { /* repo without commits or rate limit — skip */ }
        }
      };
      await Promise.all(Array.from({ length: Math.min(CONCURRENCY, queue.length) }, worker));
      all.sort((a, b) => String(b.date).localeCompare(String(a.date)));
      state.commits = all;
      writeCache(cacheKey, all);
    }
    renderTimeline();
    renderActivityFeed();
  }
  function renderTimeline() {
    const host = $("#commit-timeline");
    const days = [];
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now); d.setDate(now.getDate() - i);
      days.push({ key: d.toISOString().slice(0, 10), label: formatDay(d.toISOString()), count: 0 });
    }
    const idx = new Map(days.map((d, i) => [d.key, i]));
    for (const c of state.commits) {
      const k = String(c.date).slice(0, 10);
      if (idx.has(k)) days[idx.get(k)].count += 1;
    }
    const max = Math.max(1, ...days.map((d) => d.count));
    const total = days.reduce((s, d) => s + d.count, 0);
    const W = 720, H = 110, bw = W / days.length;
    const bars = days.map((d, i) => {
      const h = Math.max(2, Math.round((d.count / max) * (H - 26)));
      const x = Math.round(i * bw) + 1;
      return `<rect class="tl-bar" x="${x}" y="${H - 18 - h}" width="${Math.max(2, Math.round(bw) - 2)}" height="${h}" rx="2"><title>${d.label}: ${d.count} commit(ów)</title></rect>`;
    }).join("");
    host.innerHTML =
      `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Commity w ostatnich 30 dniach: ${total}">` +
      `<defs><linearGradient id="tlGrad" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#6366f1"/><stop offset="1" stop-color="#38bdf8"/></linearGradient></defs>` +
      bars +
      `<text x="0" y="${H - 2}" fill="currentColor" opacity="0.55" font-size="10" font-family="monospace">${esc(days[0].label)}</text>` +
      `<text x="${W}" y="${H - 2}" fill="currentColor" opacity="0.55" font-size="10" font-family="monospace" text-anchor="end">${esc(days[days.length - 1].label)}</text>` +
      `<text x="${W / 2}" y="${H - 2}" fill="currentColor" opacity="0.75" font-size="10" font-family="monospace" text-anchor="middle">${total} commit(ów) · 30 dni</text>` +
      `</svg>`;
  }
  function renderActivityFeed() {
    const list = $("#activity-feed");
    const commits = state.commits.slice(0, 40);
    if (!commits.length) { list.innerHTML = `<p class="muted-sm">Brak danych — wybierz repozytorium albo dodaj token (limit API).</p>`; return; }
    list.innerHTML = commits.map((c) =>
      `<a class="commit-card" href="${esc(c.url)}" target="_blank" rel="noopener">` +
      `<span class="commit-msg">${esc(c.msg || "(bez opisu)")}</span>` +
      `<span class="commit-meta"><span>${esc(c.repo)} · ${esc(c.sha)} · ${esc(c.author)}</span><span>${esc(formatDate(c.date))}</span></span>` +
      `</a>`
    ).join("");
  }

  /* ---------------- DUPLICATE FINDER (blob sha) ---------------- */
  function findDuplicates(items) {
    const bySha = new Map();
    for (const it of items) {
      if (!it.sha || !it.size) continue;
      const key = it.sha;
      if (!bySha.has(key)) bySha.set(key, []);
      bySha.get(key).push(it);
    }
    const groups = [];
    for (const [sha, list] of bySha) {
      if (list.length > 1) groups.push({ sha, size: list[0].size, paths: list });
    }
    groups.sort((a, b) => b.size - a.size);
    return groups;
  }
  async function renderDuplicates() {
    const body = $("#duplicates-body");
    body.innerHTML = `<p class="muted-sm">Skanowanie (Tree API, bez pobierania plików)…</p>`;
    try { await ensureScan(); } catch (err) { body.innerHTML = `<p class="muted-sm">Skan nie powiódł się: ${esc(err.message)}</p>`; return; }
    const groups = findDuplicates(buildScanIndex());
    if (!groups.length) { body.innerHTML = `<p class="muted-sm">Brak duplikatów — żaden blob sha1 nie powtarza się między plikami.</p>`; return; }
    const wasted = groups.reduce((s, g) => s + g.size * (g.paths.length - 1), 0);
    body.innerHTML = `<p class="muted-sm">Znaleziono <strong>${groups.length}</strong> grup duplikatów · potencjalnie zmarnowane <strong>${formatBytes(wasted)}</strong></p>` +
      groups.slice(0, 40).map((g) =>
        `<div class="dupe-group"><code>${esc(g.sha.slice(0, 10))}…</code> · ${formatBytes(g.size)} × ${g.paths.length}` +
        g.paths.slice(0, 6).map((p) => `<div class="big-file"><span title="${esc(p.repo + "/" + p.path)}">${esc(p.path.split("/").slice(-2).join("/"))} <em class="muted-sm">(${esc(p.repo)})</em></span><span>${formatBytes(p.size)}</span></div>`).join("") +
        (g.paths.length > 6 ? `<div class="muted-sm">+ ${g.paths.length - 6} więcej…</div>` : "") +
        `</div>`
      ).join("") + `<p class="muted-sm">Wykrywanie po sha1 bloba z Git Tree API — pliki o tej samej sumie są identyczne.</p>`;
  }

  /* ---------------- PROJECT HEALTH ---------------- */
  async function renderHealth() {
    const body = $("#health-body");
    body.innerHTML = `<p class="muted-sm">Skanowanie projektów…</p>`;
    try { await ensureScan(); } catch (err) { body.innerHTML = `<p class="muted-sm">Skan nie powiódł się: ${esc(err.message)}</p>`; return; }
    const projects = collectProjects();
    if (!projects.length) { body.innerHTML = `<p class="muted-sm">Brak wykrytych projektów.</p>`; return; }
    body.innerHTML = projects.slice(0, 60).map((p) => {
      const score = p.health.filter(Boolean).length;
      const labels = ["README", "index", "CSS", "JS", "assety"];
      const missing = labels.filter((_, i) => !p.health[i]);
      return `<div class="health-row"><span title="${esc(p.repo + "/" + p.dir)}">${esc(p.name)} <span class="muted-sm">${esc(p.repo)}</span></span><span>${score}/5 ${missing.length ? `· brak: ${esc(missing.join(", "))}` : "· complete"}</span></div>`;
    }).join("");
  }

  function renderTools() {
    renderStorageAnalyzer();
    populateCompareSelects();
  }

  /* ---------------- FAVORITES & RECENT ---------------- */
  function favIcon(kind) { return kind === "repo" ? "📦" : "📄"; }
  function renderFavorites() {
    const favHost = $("#favorites-list");
    if (!favHost) return;
    if (!state.favorites.length) {
      favHost.innerHTML = `<p class="muted-sm">Brak ulubionych — kliknij ☆ na karcie repozytorium, przy podglądzie pliku lub w lightboxie.</p>`;
    } else {
      favHost.innerHTML = state.favorites.map((f) =>
        `<div class="fav-item"><span class="fav-kind">${esc(f.kind)}</span><span title="${esc(f.label)}">${esc(f.label.split("/").slice(-1)[0] || f.label)}</span>` +
        `<button type="button" class="mini-btn" data-fav-open="${esc(f.kind)}" data-fav-repo="${esc(f.repo)}" data-fav-path="${esc(f.path || "")}">Otwórz</button>` +
        `<button type="button" class="mini-btn" data-fav-remove="${esc(f.kind)}" data-fav-repo="${esc(f.repo)}" data-fav-path="${esc(f.path || "")}">✕</button></div>`
      ).join("");
    }
    const recHost = $("#recent-list");
    if (!state.recent.length) {
      recHost.innerHTML = `<p class="muted-sm">Brak historii — otwórz plik lub stronę, a tu się pojawi.</p>`;
    } else {
      recHost.innerHTML = state.recent.map((f) =>
        `<div class="fav-item"><span class="fav-kind">${esc(f.kind)}</span><span title="${esc(f.label)}">${esc(f.label.split("/").slice(-1)[0] || f.label)}</span>` +
        `<button type="button" class="mini-btn" data-fav-open="${esc(f.kind)}" data-fav-repo="${esc(f.repo)}" data-fav-path="${esc(f.path || "")}">Otwórz</button></div>`
      ).join("");
    }
  }
  function openFavTarget(kind, repoName, path) {
    const repo = state.repos.find((r) => r.name === repoName);
    if (!repo) { showToast(`Repozytorium ${repoName} niedostępne`); return; }
    if (kind === "repo") { switchView("explorer"); selectRepository(repo, {}); return; }
    switchView("explorer");
    selectRepository(repo, { initialDir: path && path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "" }).then(() => { if (path) previewFile(path); });
  }

  /* ---------------- Quick search (topbar) ---------------- */
  let qsTimer = null;
  function bindQuickSearch() {
    const input = $("#quick-search"), results = $("#qs-results");
    const close = () => { results.hidden = true; };
    document.addEventListener("click", (e) => { if (!e.target.closest(".quick-search")) close(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test((e.target.tagName || ""))) { e.preventDefault(); input.focus(); }
      else if (e.key === "Escape") close();
    });
    input.addEventListener("input", () => {
      clearTimeout(qsTimer);
      const q = input.value.trim().toLowerCase();
      if (q.length < 2) { close(); return; }
      qsTimer = setTimeout(async () => {
        results.hidden = false;
        results.innerHTML = `<div class="qs-empty">Szukam…</div>`;
        try { await ensureScan(); } catch (err) { results.innerHTML = `<div class="qs-empty">Skan nie powiódł się: ${esc(err.message)}</div>`; return; }
        const q2 = input.value.trim().toLowerCase();
        if (q2 !== q) return; // stale
        const items = buildScanIndex();
        const hits = items.filter((it) => it.path.toLowerCase().includes(q2) || it.repo.toLowerCase().includes(q2)).slice(0, 36);
        if (!hits.length) { results.innerHTML = `<div class="qs-empty">Brak wyników dla „${esc(q2)}”</div>`; return; }
        results.innerHTML = hits.map((it) =>
          `<button type="button" class="qs-item" data-qs-repo="${esc(it.repo)}" data-qs-path="${esc(it.path)}">` +
          `<span>${ICONS[it.kind] || "📦"}</span><span style="min-width:0"><span style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(it.path.split("/").pop())}</span>` +
          `<small>${esc(it.repo)}/${esc(it.path)}</small></span></button>`
        ).join("");
      }, 260);
    });
    results.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-qs-repo]");
      if (!btn) return;
      const repo = state.repos.find((r) => r.name === btn.dataset.qsRepo);
      if (!repo) return;
      close(); input.blur();
      switchView("explorer");
      selectRepository(repo, { initialDir: btn.dataset.qsPath.includes("/") ? btn.dataset.qsPath.slice(0, btn.dataset.qsPath.lastIndexOf("/")) : "" })
        .then(() => previewFile(btn.dataset.qsPath));
    });
  }

  /* ---------------- Recent commits (explorer panel) ---------------- */
  /* ---------------- Events ---------------- */
  function bindEvents() {
    $("#theme-toggle").addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme") || "dark";
      applyTheme(cur === "dark" ? "light" : "dark");
    });
    $("#rate-pill").addEventListener("click", () => { $("#token-box").hidden = !$("#token-box").hidden; });
    $("#token-btn").addEventListener("click", () => { $("#token-box").hidden = !$("#token-box").hidden; });
    $("#token-box").addEventListener("submit", (e) => {
      e.preventDefault();
      const v = $("#token-input").value.trim();
      if (!v) return;
      try { sessionStorage.setItem(TOKEN_KEY, v); } catch (_) {}
      $("#token-box").hidden = true;
      clearCache();
      showToast("Token zapisany w sessionStorage — odświeżam");
      loadRepositories({ force: true });
    });
    $("#token-clear").addEventListener("click", () => {
      $("#token-input").value = "";
      try { sessionStorage.removeItem(TOKEN_KEY); } catch (_) {}
      clearCache();
      showToast("Usunięto token z sessionStorage");
    });
    $("#refresh-btn").addEventListener("click", () => {
      clearCache();
      state.scanDone = false;
      state.scanned.clear();
      loadRepositories({ force: true });
      showToast("Odświeżam dane z GitHub API…");
    });

    $$(".side-link").forEach((b) => b.addEventListener("click", () => switchView(b.dataset.view)));

    $("#quick-links-grid").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-copy-url]");
      if (btn) copyText(btn.dataset.copyUrl, "Skopiowano adres Pages");
    });

    $("#repo-search").addEventListener("input", () => { state.repoSearch = $("#repo-search").value; renderReposGrid(); });
    $$("[data-repo-filter]").forEach((btn) => btn.addEventListener("click", () => {
      state.repoFilter = btn.dataset.repoFilter;
      $$("[data-repo-filter]").forEach((b) => b.classList.toggle("active", b === btn));
      renderReposGrid();
    }));
    $("#repos-grid").addEventListener("click", (e) => {
      const favBtn = e.target.closest("[data-fav-repo]");
      if (favBtn) {
        const repo = state.repos.find((r) => r.name === favBtn.dataset.favRepo);
        toggleFav("repo", favBtn.dataset.favRepo, "", favBtn.dataset.favRepo);
        return;
      }
      if (e.target.closest('[data-stop="1"]')) return;
      const target = e.target.closest("[data-select-repo]");
      if (!target) return;
      const repo = state.repos.find((r) => r.name === target.dataset.selectRepo);
      if (repo) { switchView("explorer"); selectRepository(repo, {}); }
    });
    $("#repos-grid").addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const card = e.target.closest("[data-select-repo]");
      if (!card || e.target.closest("button, a")) return;
      const repo = state.repos.find((r) => r.name === card.dataset.selectRepo);
      if (repo) { switchView("explorer"); selectRepository(repo, {}); }
    });

    $("#breadcrumbs").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-dir]");
      if (!btn) return;
      state.currentDir = btn.dataset.dir;
      state.fileSearch = "";
      $("#file-search").value = "";
      renderFileBrowser();
    });
    $("#up-dir-btn").addEventListener("click", () => {
      if (!state.currentDir) return;
      const parts = state.currentDir.split("/"); parts.pop();
      state.currentDir = parts.join("/");
      renderFileBrowser();
    });
    $("#file-search").addEventListener("input", () => { state.fileSearch = $("#file-search").value; renderFileBrowser(); });
    $("#file-type-filter").addEventListener("change", () => { state.fileType = $("#file-type-filter").value; renderFileBrowser(); });
    $("#file-sort").addEventListener("change", () => { state.fileSort = $("#file-sort").value; renderFileBrowser(); });
    $$(".view-toggle [data-view]").forEach((btn) => btn.addEventListener("click", () => {
      state.viewMode = btn.dataset.view;
      $$(".view-toggle [data-view]").forEach((b) => b.classList.toggle("active", b === btn));
      try { sessionStorage.setItem(VIEWMODE_KEY, state.viewMode); } catch (_) {}
      renderFileBrowser();
    }));
    $("#thumb-size").addEventListener("input", () => {
      const v = $("#thumb-size").value;
      document.documentElement.style.setProperty("--thumb", `${v}px`);
      try { sessionStorage.setItem(THUMB_KEY, v); } catch (_) {}
    });

    $("#file-list").addEventListener("click", (e) => {
      const row = e.target.closest("[data-item-path]");
      if (!row) return;
      const type = row.dataset.itemType, path = row.dataset.itemPath;
      if (type === "tree") { state.currentDir = path; renderFileBrowser(); }
      else previewFile(path);
    });

    $("#pv-fav").addEventListener("click", () => {
      if (state.selectedPath && state.activeRepo) toggleFav("file", state.activeRepo.name, state.selectedPath, state.selectedPath.split("/").pop());
    });
    $$("#quick-actions [data-action]").forEach((btn) => btn.addEventListener("click", (e) => {
      const action = btn.dataset.action;
      if (action === "copy-path" || action === "copy-raw" || action === "copy-img") { e.preventDefault(); copyText(btn.dataset.value || "", "Skopiowano do schowka"); }
    }));

    $("#media-tabs").addEventListener("click", (e) => {
      const tab = e.target.closest("[data-media-tab]");
      if (!tab) return;
      state.mediaTab = tab.dataset.mediaTab;
      state.mediaLimit = 96;
      renderMediaTabs();
      renderMedia();
    });
    $("#media-repo").addEventListener("change", () => { state.mediaRepo = $("#media-repo").value; state.mediaLimit = 96; renderMedia(); });
    $("#media-sort").addEventListener("change", () => { state.mediaSort = $("#media-sort").value; renderMedia(); });
    $("#media-search").addEventListener("input", () => { state.mediaSearch = $("#media-search").value; state.mediaLimit = 96; renderMedia(); });
    $("#media-more").addEventListener("click", () => { state.mediaLimit += 96; renderMedia(); });
    $("#media-grid").addEventListener("click", (e) => {
      const card = e.target.closest("[data-media-index]");
      if (!card) return;
      openLightbox(state.lightboxList, Number(card.dataset.mediaIndex));
    });

    $("#web-search").addEventListener("input", () => { state.webSearch = $("#web-search").value; renderWebsites(); });
    $("#websites-grid").addEventListener("click", (e) => {
      const prev = e.target.closest("[data-site-preview]");
      if (prev) { openSiteModal(prev.dataset.sitePreview, prev.dataset.siteTitle || "Podgląd"); return; }
      const exp = e.target.closest("[data-site-explore]");
      if (exp) {
        const repo = state.repos.find((r) => r.name === exp.dataset.siteExplore);
        if (repo) { switchView("explorer"); selectRepository(repo, { initialDir: exp.dataset.sitePath || "" }); }
      }
    });
    $("#site-modal-close").addEventListener("click", closeSiteModal);
    $("#site-modal").addEventListener("click", (e) => { if (e.target.id === "site-modal") closeSiteModal(); });

    $("#project-kind").addEventListener("change", () => { state.projectKind = $("#project-kind").value; renderProjects(); });
    $("#project-search").addEventListener("input", () => { state.projectSearch = $("#project-search").value; renderProjects(); });
    $("#projects-grid").addEventListener("click", (e) => {
      const exp = e.target.closest("[data-project-explore]");
      if (!exp) return;
      const repo = state.repos.find((r) => r.name === exp.dataset.projectExplore);
      if (repo) { switchView("explorer"); selectRepository(repo, { initialDir: exp.dataset.projectPath || "" }); }
    });

    $("#activity-repo").addEventListener("change", () => { state.activityRepo = $("#activity-repo").value; ensureCommitsAndRender(); });

    $("#dupes-scan-btn").addEventListener("click", renderDuplicates);
    $("#health-scan-btn").addEventListener("click", renderHealth);
    $("#compare-run").addEventListener("click", runCompare);

    $("#clear-recent").addEventListener("click", () => { state.recent = []; saveRecent(); renderFavorites(); showToast("Wyczyszczono historię"); });
    $("#view-favorites").addEventListener("click", (e) => {
      const open = e.target.closest("[data-fav-open]");
      if (open) { openFavTarget(open.dataset.favOpen, open.dataset.favRepo, open.dataset.favPath); return; }
      const rem = e.target.closest("[data-fav-remove]");
      if (rem) toggleFav(rem.dataset.favRemove, rem.dataset.favRepo, rem.dataset.favPath, "");
    });

    $("#lb-close").addEventListener("click", closeLightbox);
    $("#lb-prev").addEventListener("click", () => stepLightbox(-1));
    $("#lb-next").addEventListener("click", () => stepLightbox(1));
    $("#lightbox").addEventListener("click", (e) => {
      if (e.target.id === "lightbox") { closeLightbox(); return; }
      const copyRaw = e.target.closest("[data-lb-copy-raw]");
      if (copyRaw) { copyText(copyRaw.dataset.lbCopyRaw, "Skopiowano RAW URL"); return; }
      const copyPath = e.target.closest("[data-lb-copy-path]");
      if (copyPath) { copyText(copyPath.dataset.lbCopyPath, "Skopiowano ścieżkę"); return; }
      const favBtn = e.target.closest("[data-lb-fav]");
      if (favBtn) {
        const entry = state.lightboxList[state.lightboxIndex];
        toggleFav("file", entry.repo.name, entry.item.path, entry.item.path.split("/").pop());
        renderLightbox();
        return;
      }
      const expBtn = e.target.closest("#lb-explore");
      if (expBtn) {
        const entry = state.lightboxList[state.lightboxIndex];
        closeLightbox();
        switchView("explorer");
        const repo = state.repos.find((r) => r.name === entry.repo.name);
        if (repo) selectRepository(repo, { initialDir: entry.item.path.includes("/") ? entry.item.path.slice(0, entry.item.path.lastIndexOf("/")) : "" }).then(() => previewFile(entry.item.path));
      }
    });
    document.addEventListener("keydown", (e) => {
      const lb = $("#lightbox");
      if (!lb.hidden) {
        if (e.key === "Escape") closeLightbox();
        else if (e.key === "ArrowLeft") stepLightbox(-1);
        else if (e.key === "ArrowRight") stepLightbox(1);
        return;
      }
      const sm = $("#site-modal");
      if (!sm.hidden && e.key === "Escape") closeSiteModal();
    });

    $("#auto-refresh").addEventListener("change", () => {
      state.autoRefresh = $("#auto-refresh").checked;
      clearInterval(state.autoTimer);
      if (state.autoRefresh) {
        state.autoTimer = setInterval(() => {
          if (document.hidden) return;
          if (state.rate.remaining !== null && state.rate.remaining < 10) return; // oszczędź limit
          hideBanner();
          loadRepositories({ force: true });
        }, 5 * 60 * 1000);
        showToast("Auto-odświeżanie co 5 min włączone");
      }
    });

    bindQuickSearch();
  }

  function openSiteModal(url, title) {
    $("#site-modal-title").textContent = title || "Podgląd strony";
    $("#site-modal-open").href = url;
    $("#site-modal-frame").src = url;
    $("#site-modal").hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeSiteModal() {
    $("#site-modal").hidden = true;
    $("#site-modal-frame").src = "about:blank";
    document.body.style.overflow = "";
  }

  /* ---------------- Boot ---------------- */
  function boot() {
    initTheme();
    loadFavRecent();
    try { state.viewMode = sessionStorage.getItem(VIEWMODE_KEY) || "grid"; } catch (_) { state.viewMode = "grid"; }
    $$(".view-toggle [data-view]").forEach((b) => b.classList.toggle("active", b.dataset.view === state.viewMode));
    try {
      const t = sessionStorage.getItem(THUMB_KEY);
      if (t) { $("#thumb-size").value = t; document.documentElement.style.setProperty("--thumb", t + "px"); }
    } catch (_) {}
    renderQuickLinks();
    bindEvents();
    const hash = (window.location.hash || "").replace(/^#\/?/, "");
    switchView(Object.keys(VIEW_TITLES).includes(hash) ? hash : "dashboard");
    loadRepositories({ force: false });
  }
  boot();
})();
