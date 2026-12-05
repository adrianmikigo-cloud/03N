/* REPOSITORY EXPLORER — Live GitHub Repositories + GitHub Pages Inspector */
(() => {
  "use strict";

  const OWNER = "adrianmikigo-cloud";
  const DEFAULT_REPO = "03N";
  const CACHE_PREFIX = "natan_repo_explorer_v1_";
  const CACHE_TTL_MS = 10 * 60 * 1000;
  const TOKEN_KEY = "natan_03n_gh_token_session";

  const IMAGE_EXTS = new Set(["jpg", "jpeg", "png", "webp", "gif", "avif", "svg"]);
  const VIDEO_EXTS = new Set(["mp4", "webm", "mov", "mkv"]);
  const CODE_EXTS = new Set(["js", "cjs", "mjs", "ts", "tsx", "css", "scss", "json", "py", "sh", "yml", "yaml", "xml", "toml"]);
  const DOC_EXTS = new Set(["md", "txt", "csv", "log", "license"]);
  const HTML_EXTS = new Set(["html", "htm"]);

  const NATAN_QUICK_LINKS = [
    {
      badge: "HUB GŁÓWNY",
      title: "NATAN STUDIO — Dashboard",
      desc: "Centralna strona projektu 03N ze wszystkimi sekcjami i sliderami.",
      pagesUrl: `https://${OWNER}.github.io/03N/`,
      ghUrl: `https://github.com/${OWNER}/03N`,
    },
    {
      badge: "AUTO-SYNC · ALL GALLERIES",
      title: "MASTER MEDIA GALLERY — Auto Video & Image Hub",
      desc: "Zjednoczona galeria wszystkich wideo i grafik napędzana przez GitHub Actions (media-index.json).",
      pagesUrl: `https://${OWNER}.github.io/03N/gallery/`,
      ghUrl: `https://github.com/${OWNER}/03N/tree/main/gallery`,
    },
    {
      badge: "IMAGE SCANNER",
      title: "IMAGE LIBRARY — Wszystkie Zdjęcia 03N",
      desc: "Automatyczny katalog wszystkich 504 zdjęć z całego repozytorium 03N.",
      pagesUrl: `https://${OWNER}.github.io/03N/image-library/`,
      ghUrl: `https://github.com/${OWNER}/03N/tree/main/image-library`,
    },
    {
      badge: "RAW GOOGLE FLOW",
      title: "GOOGLE FLOW ORIGINALS (Bez obróbki)",
      desc: "5 oryginalnych MP4 prosto z Google Flow (encoder: Google) + 4 motywy.",
      pagesUrl: `https://${OWNER}.github.io/03N/google-flow/`,
      ghUrl: `https://github.com/${OWNER}/03N/tree/main/03-ANIMATION/NatanAnime001`,
    },
    {
      badge: "PORTFOLIO + 6 TRAILERÓW",
      title: "NATAN STUDIO ANIME",
      desc: "Kampania NEW SEASON, 6 zwiastunów Full HD, Character Bible NATAN/LENA.",
      pagesUrl: `https://${OWNER}.github.io/03N/01-WEBSITES/NATAN-STUDIO-ANIME/`,
      ghUrl: `https://${OWNER === "adrianmikigo-cloud" ? "github.com/adrianmikigo-cloud" : ""}/03N/tree/main/01-WEBSITES/NATAN-STUDIO-ANIME`,
    },
    {
      badge: "45 MP4 FULL HD",
      title: "50 Shot Cinematic Gallery",
      desc: "4 kategorie ujęć ze sliderami (16:9 + 9:16), filtry i raport produkcji.",
      pagesUrl: `https://${OWNER}.github.io/03N/01-WEBSITES/NATAN-STUDIO-ANIME/shots/`,
      ghUrl: `https://github.com/${OWNER}/03N/tree/main/NATAN_STUDIO_ANIME`,
    },
    {
      badge: "21 TEŁ 16:9 · PL/EN/DE",
      title: "21 Cinematic Anime Environments",
      desc: "21 filmowych scenerii anime z opisami PL/EN/DE i promptami Google Flow.",
      pagesUrl: `https://${OWNER}.github.io/03N/01-WEBSITES/NATAN-STUDIO-ANIME/environments.html`,
      ghUrl: `https://github.com/${OWNER}/03N/tree/main/NATAN_STUDIO/ENVIRONMENTS`,
    },
    {
      badge: "5 ODCINKÓW · 100 KLATEK",
      title: "Sezon 1 · NATAN: THE HIDDEN WARRIOR",
      desc: "Przeglądarka scenariusza, lokacje, arkusz Leny i 100 klatek BTS.",
      pagesUrl: `https://${OWNER}.github.io/03N/01-WEBSITES/NATAN-STUDIO-ANIME/series/natan-the-hidden-warrior/`,
      ghUrl: `https://github.com/${OWNER}/03N/tree/main/01-WEBSITES/NATAN-STUDIO-ANIME/series/natan-the-hidden-warrior`,
    },
    {
      badge: "NATAN 31 · LENA 18 · ANIMALS 10",
      title: "Character Bible — Postacie i Zwierzęta",
      desc: "Uporządkowana biblia postaci z pełnym lightboxem i arkuszami.",
      pagesUrl: `https://${OWNER}.github.io/03N/01-WEBSITES/NATAN-STUDIO-ANIME/#characters`,
      ghUrl: `https://github.com/${OWNER}/03N/tree/main/03-ANIMATION/NatanAnime001/20-CHARACTER-ASSETS`,
    },
  ];

  const state = {
    repos: [],
    repoFilter: "all",
    repoSearch: "",
    activeRepo: null,
    treeItems: [],
    currentDir: "",
    viewMode: "tree", // tree | flat
    fileSearch: "",
    fileType: "all",
    selectedPath: "",
    rate: { remaining: null, limit: null },
  };

  const $ = (s) => document.querySelector(s);
  const el = {
    apiDot: $("#api-dot"),
    apiTitle: $("#api-status-title"),
    apiMeta: $("#api-status-meta"),
    ratePill: $("#rate-pill"),
    refreshBtn: $("#refresh-btn"),
    tokenBtn: $("#token-btn"),
    tokenBox: $("#token-box"),
    tokenInput: $("#token-input"),
    tokenClear: $("#token-clear"),
    banner: $("#api-banner"),
    quickGrid: $("#quick-links-grid"),
    repoCount: $("#repo-count"),
    repoSearch: $("#repo-search"),
    reposGrid: $("#repos-grid"),
    explorerTitle: $("#explorer-title"),
    explorerKicker: $("#explorer-kicker"),
    expPagesBtn: $("#exp-pages-btn"),
    expGhBtn: $("#exp-gh-btn"),
    explorerStats: $("#explorer-stats"),
    breadcrumbs: $("#breadcrumbs"),
    fileSearch: $("#file-search"),
    fileTypeFilter: $("#file-type-filter"),
    fileListCount: $("#file-list-count"),
    upDirBtn: $("#up-dir-btn"),
    fileList: $("#file-list"),
    previewEmpty: $("#preview-empty"),
    previewActive: $("#preview-active"),
    pvExt: $("#pv-ext"),
    pvName: $("#pv-name"),
    pvPages: $("#pv-pages"),
    pvRaw: $("#pv-raw"),
    pvGithub: $("#pv-github"),
    pvCopyPath: $("#pv-copy-path"),
    pvMeta: $("#pv-meta"),
    pvStage: $("#pv-stage"),
    commitsRepoName: $("#commits-repo-name"),
    commitsMeta: $("#commits-meta"),
    commitsList: $("#commits-list"),
    toast: $("#toast"),
  };

  /* ---------------- Helpers ---------------- */
  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const encodePath = (p) => p.split("/").map(encodeURIComponent).join("/");

  function getExt(path) {
    const base = path.split("/").pop() || "";
    const i = base.lastIndexOf(".");
    return i > 0 && i < base.length - 1 ? base.slice(i + 1).toLowerCase() : "";
  }

  function classifyExt(ext) {
    if (HTML_EXTS.has(ext)) return "html";
    if (IMAGE_EXTS.has(ext)) return "image";
    if (VIDEO_EXTS.has(ext)) return "video";
    if (CODE_EXTS.has(ext)) return "code";
    if (DOC_EXTS.has(ext)) return "doc";
    return "other";
  }

  function iconFor(item) {
    if (item.type === "tree") return "📁";
    const kind = classifyExt(getExt(item.path));
    if (kind === "html") return "🌐";
    if (kind === "image") return "🖼";
    if (kind === "video") return "🎬";
    if (kind === "code") return "⚙";
    if (kind === "doc") return "📄";
    return "📦";
  }

  function formatBytes(b) {
    if (!Number.isFinite(b) || b < 0) return "";
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
    return `${(b / (1024 * 1024)).toFixed(2)} MB`;
  }

  function formatDate(iso) {
    if (!iso) return "—";
    try {
      return new Date(iso).toLocaleDateString("pl-PL", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch (_) {
      return iso.slice(0, 10);
    }
  }

  function pagesBaseForRepo(repo) {
    if (!repo || !repo.has_pages) return "";
    if (repo.name.toLowerCase() === `${OWNER.toLowerCase()}.github.io`) {
      return `https://${OWNER}.github.io/`;
    }
    return `https://${OWNER}.github.io/${encodeURIComponent(repo.name)}/`;
  }

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.hidden = true;
    }, 2400);
  }

  async function copyText(text, msg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(msg);
    } catch (_) {
      showToast("Nie udało się skopiować");
    }
  }

  /* ---------------- Cache & GitHub API ---------------- */
  function readCache(key) {
    try {
      const obj = JSON.parse(localStorage.getItem(CACHE_PREFIX + key) || "null");
      if (!obj || Date.now() - obj.ts > CACHE_TTL_MS) return null;
      return obj.data;
    } catch (_) {
      return null;
    }
  }

  function writeCache(key, data) {
    try {
      localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ ts: Date.now(), data }));
    } catch (_) {}
  }

  function authHeaders() {
    const h = { Accept: "application/vnd.github+json" };
    try {
      const tok = sessionStorage.getItem(TOKEN_KEY);
      if (tok && tok.trim()) h.Authorization = `Bearer ${tok.trim()}`;
    } catch (_) {}
    return h;
  }

  async function ghJson(url) {
    const res = await fetch(url, { headers: authHeaders() });
    const rem = res.headers.get("x-ratelimit-remaining");
    const lim = res.headers.get("x-ratelimit-limit");
    if (rem !== null && lim !== null) {
      state.rate = { remaining: Number(rem), limit: Number(lim) };
      el.ratePill.textContent = `API: ${rem}/${lim}`;
    }
    if (!res.ok) {
      let msg = `HTTP ${res.status}`;
      try {
        const j = await res.json();
        if (j?.message) msg = j.message;
      } catch (_) {}
      throw new Error(msg);
    }
    return res.json();
  }

  function setStatus(kind, title, meta) {
    el.apiDot.className = `dot ${kind}`;
    el.apiTitle.textContent = title;
    el.apiMeta.textContent = meta;
  }

  function showBanner(msg, info = false) {
    el.banner.classList.toggle("info", info);
    el.banner.innerHTML = msg;
    el.banner.hidden = false;
  }

  function hideBanner() {
    el.banner.hidden = true;
  }

  /* ---------------- Render Quick Links ---------------- */
  function renderQuickLinks() {
    el.quickGrid.innerHTML = NATAN_QUICK_LINKS.map(
      (item) =>
        `<article class="quick-card">` +
        `<div class="quick-top"><span class="quick-badge">${esc(item.badge)}</span></div>` +
        `<h3>${esc(item.title)}</h3>` +
        `<p>${esc(item.desc)}</p>` +
        `<div class="quick-actions">` +
        `<a class="btn btn-primary btn-sm" href="${esc(item.pagesUrl)}" target="_blank" rel="noopener">🌐 Otwórz Pages ↗</a>` +
        `<a class="btn btn-ghost btn-sm" href="${esc(item.ghUrl)}" target="_blank" rel="noopener">GitHub ↗</a>` +
        `<button type="button" class="btn btn-ghost btn-sm" data-copy-url="${esc(item.pagesUrl)}">⧉ Kopiuj</button>` +
        `</div>` +
        `</article>`,
    ).join("");
  }

  /* ---------------- Load Repositories ---------------- */
  async function loadRepositories({ force = false } = {}) {
    hideBanner();
    setStatus("", "Pobieranie repozytoriów…", `Konto GitHub: ${OWNER}`);

    let repos = !force ? readCache("repos") : null;
    let fromCache = Boolean(repos);

    if (!repos) {
      try {
        repos = await ghJson(
          `https://api.github.com/users/${encodeURIComponent(OWNER)}/repos?sort=updated&per_page=100`,
        );
        writeCache("repos", repos);
        fromCache = false;
      } catch (err) {
        setStatus("err", "Błąd pobierania listy repozytoriów", err.message);
        showBanner(
          `Nie udało się pobrać listy repozytoriów z GitHub API (<code>${esc(err.message)}</code>). Jeśli przekroczono limit 60 req/h, dodaj tymczasowy token API przyciskiem powyżej.`,
        );
        return;
      }
    }

    state.repos = (repos || []).filter((r) => !r.private);
    const pagesCount = state.repos.filter((r) => r.has_pages).length;
    el.repoCount.textContent = String(state.repos.length);
    setStatus(
      "ok",
      `${fromCache ? "CACHED" : "LIVE"} · ${state.repos.length} repozytoriów (${pagesCount} na Pages)`,
      `Konto ${OWNER} · kliknij dowolne repozytorium, aby przeglądać pliki`,
    );

    renderReposGrid();

    const params = new URLSearchParams(window.location.search);
    const requestedRepo = params.get("repo") || DEFAULT_REPO;
    const requestedPath = params.get("path") || "";
    const target =
      state.repos.find((r) => r.name.toLowerCase() === requestedRepo.toLowerCase()) ||
      state.repos.find((r) => r.name === DEFAULT_REPO) ||
      state.repos[0];

    if (target) {
      selectRepository(target, { force, initialDir: requestedPath });
    }
  }

  function renderReposGrid() {
    const q = state.repoSearch.trim().toLowerCase();
    const list = state.repos.filter((r) => {
      if (state.repoFilter === "pages" && !r.has_pages) return false;
      if (q && !`${r.name} ${r.description || ""} ${r.language || ""}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    if (!list.length) {
      el.reposGrid.innerHTML = `<p class="muted-sm">Brak repozytoriów pasujących do filtra.</p>`;
      return;
    }

    el.reposGrid.innerHTML = list
      .map((r) => {
        const isActive = state.activeRepo && state.activeRepo.name === r.name;
        const pUrl = pagesBaseForRepo(r);
        return (
          `<article class="repo-card${isActive ? " active" : ""}" data-select-repo="${esc(r.name)}">` +
          `<div class="repo-card-top">` +
          `<span class="repo-name">${esc(r.name)}</span>` +
          (r.has_pages ? `<span class="pages-tag">PAGES LIVE</span>` : "") +
          `</div>` +
          `<p class="repo-desc">${esc(r.description || "Publiczne repozytorium GitHub")}</p>` +
          `<div class="repo-meta">` +
          `<span>🌿 ${esc(r.default_branch || "main")}</span>` +
          (r.language ? `<span>● ${esc(r.language)}</span>` : "") +
          `<span>↻ ${esc(formatDate(r.updated_at))}</span>` +
          `</div>` +
          `<div class="repo-actions">` +
          `<button type="button" class="btn btn-primary btn-sm" data-select-repo="${esc(r.name)}">📂 Przeglądaj</button>` +
          (pUrl
            ? `<a class="btn btn-ghost btn-sm" href="${esc(pUrl)}" target="_blank" rel="noopener" data-stop="1">🌐 Pages ↗</a>`
            : "") +
          `<a class="btn btn-ghost btn-sm" href="${esc(r.html_url)}" target="_blank" rel="noopener" data-stop="1">GitHub ↗</a>` +
          `</div>` +
          `</article>`
        );
      })
      .join("");
  }

  /* ---------------- Repository Tree & Commits ---------------- */
  async function selectRepository(repo, { force = false, initialDir = "" } = {}) {
    state.activeRepo = repo;
    state.currentDir = initialDir.replace(/^\/+|\/+$/g, "");
    state.selectedPath = "";
    state.fileSearch = "";
    el.fileSearch.value = "";
    renderReposGrid();

    const branch = repo.default_branch || "main";
    const pUrl = pagesBaseForRepo(repo);

    el.explorerTitle.textContent = `${OWNER} / ${repo.name}`;
    el.explorerKicker.textContent = `PRZEGLĄDARKA PLIKÓW · GAŁĄŹ ${branch.toUpperCase()}`;
    el.expGhBtn.href = repo.html_url;
    if (pUrl) {
      el.expPagesBtn.href = pUrl;
      el.expPagesBtn.hidden = false;
    } else {
      el.expPagesBtn.hidden = true;
    }

    el.previewEmpty.hidden = false;
    el.previewActive.hidden = true;
    el.fileList.innerHTML = `<div class="file-row">Ładowanie drzewa plików dla ${esc(repo.name)}…</div>`;

    const cacheKey = `tree_${repo.name}_${branch}`;
    let treeData = !force ? readCache(cacheKey) : null;

    if (!treeData) {
      try {
        treeData = await ghJson(
          `https://api.github.com/repos/${encodeURIComponent(OWNER)}/${encodeURIComponent(repo.name)}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
        );
        writeCache(cacheKey, treeData);
      } catch (err) {
        el.fileList.innerHTML = `<div class="file-row">Błąd ładowania drzewa: ${esc(err.message)}</div>`;
        return;
      }
    }

    state.treeItems = treeData.tree || [];
    renderExplorerStats();
    renderFileBrowser();
    loadRecentCommits(repo, { force });
  }

  function renderExplorerStats() {
    const blobs = state.treeItems.filter((i) => i.type === "blob");
    const dirs = state.treeItems.filter((i) => i.type === "tree");
    const htmls = blobs.filter((i) => HTML_EXTS.has(getExt(i.path))).length;
    const imgs = blobs.filter((i) => IMAGE_EXTS.has(getExt(i.path))).length;
    const vids = blobs.filter((i) => VIDEO_EXTS.has(getExt(i.path))).length;
    const totalBytes = blobs.reduce((s, i) => s + (Number(i.size) || 0), 0);

    el.explorerStats.innerHTML =
      `<span class="estat">Pliki: <strong>${blobs.length}</strong></span>` +
      `<span class="estat">Foldery: <strong>${dirs.length}</strong></span>` +
      `<span class="estat">Strony HTML: <strong>${htmls}</strong></span>` +
      `<span class="estat">Obrazy: <strong>${imgs}</strong></span>` +
      `<span class="estat">Wideo: <strong>${vids}</strong></span>` +
      `<span class="estat">Łączny rozmiar: <strong>${formatBytes(totalBytes)}</strong></span>`;
  }

  function renderBreadcrumbs() {
    const repoName = state.activeRepo?.name || DEFAULT_REPO;
    const parts = state.currentDir ? state.currentDir.split("/") : [];
    const crumbs = [`<button type="button" class="crumb-btn" data-dir="">📦 ${esc(repoName)}</button>`];
    let acc = "";
    for (const part of parts) {
      acc = acc ? `${acc}/${part}` : part;
      crumbs.push(`<span class="crumb-sep">/</span>`);
      crumbs.push(`<button type="button" class="crumb-btn" data-dir="${esc(acc)}">${esc(part)}</button>`);
    }
    el.breadcrumbs.innerHTML = crumbs.join("");
    el.upDirBtn.hidden = state.viewMode !== "tree" || !state.currentDir || Boolean(state.fileSearch.trim());
  }

  function renderFileBrowser() {
    renderBreadcrumbs();
    const q = state.fileSearch.trim().toLowerCase();
    const typeF = state.fileType;
    const forceFlat = state.viewMode === "flat" || Boolean(q) || typeF !== "all";
    const pagesBase = pagesBaseForRepo(state.activeRepo);

    let rows = [];
    if (forceFlat) {
      rows = state.treeItems.filter((item) => {
        if (item.type !== "blob") return false;
        if (typeF !== "all" && classifyExt(getExt(item.path)) !== typeF) return false;
        if (q && !item.path.toLowerCase().includes(q)) return false;
        return true;
      });
      rows.sort((a, b) => a.path.localeCompare(b.path));
    } else {
      const prefix = state.currentDir ? `${state.currentDir}/` : "";
      rows = state.treeItems.filter((item) => {
        if (!item.path.startsWith(prefix)) return false;
        const rest = item.path.slice(prefix.length);
        return rest && !rest.includes("/");
      });
      rows.sort((a, b) => {
        if (a.type !== b.type) return a.type === "tree" ? -1 : 1;
        return a.path.localeCompare(b.path);
      });
    }

    const total = rows.length;
    const displayRows = rows.slice(0, 300);
    el.fileListCount.textContent =
      total > displayRows.length
        ? `Pokazano ${displayRows.length} z ${total} wyników (zawęź wyszukiwanie)`
        : `${total} ${total === 1 ? "element" : "elementów"}`;

    if (!displayRows.length) {
      el.fileList.innerHTML = `<div class="file-row">Brak plików w tym widoku.</div>`;
      return;
    }

    el.fileList.innerHTML = displayRows
      .map((item) => {
        const name = item.path.split("/").pop();
        const isHtml = item.type === "blob" && HTML_EXTS.has(getExt(item.path));
        const active = item.path === state.selectedPath;
        return (
          `<button type="button" class="file-row${active ? " active" : ""}" data-item-type="${esc(item.type)}" data-item-path="${esc(item.path)}">` +
          `<span class="file-icon">${iconFor(item)}</span>` +
          `<span class="file-main">` +
          `<span class="file-name">${esc(name)}</span>` +
          (forceFlat ? `<span class="file-subpath">${esc(item.path)}</span>` : "") +
          `</span>` +
          `<span class="file-right">` +
          (isHtml && pagesBase ? `<span class="pages-mini">PAGES</span>` : "") +
          (item.type === "blob" ? `<span>${esc(formatBytes(item.size || 0))}</span>` : `<span>→</span>`) +
          `</span>` +
          `</button>`
        );
      })
      .join("");
  }

  /* ---------------- File Live Preview ---------------- */
  async function previewFile(repoPath) {
    const repo = state.activeRepo;
    if (!repo) return;
    const item = state.treeItems.find((i) => i.path === repoPath);
    if (!item || item.type !== "blob") return;

    state.selectedPath = repoPath;
    renderFileBrowser();

    const branch = repo.default_branch || "main";
    const ext = getExt(repoPath);
    const kind = classifyExt(ext);
    const encoded = encodePath(repoPath);
    const rawUrl = `https://raw.githubusercontent.com/${encodeURIComponent(OWNER)}/${encodeURIComponent(repo.name)}/${encodeURIComponent(branch)}/${encoded}`;
    const ghUrl = `https://github.com/${encodeURIComponent(OWNER)}/${encodeURIComponent(repo.name)}/blob/${encodeURIComponent(branch)}/${encoded}`;
    const pagesBase = pagesBaseForRepo(repo);
    const pagesUrl = pagesBase ? `${pagesBase}${encoded}` : "";

    el.previewEmpty.hidden = true;
    el.previewActive.hidden = false;
    el.pvExt.textContent = (ext || "FILE").toUpperCase();
    el.pvName.textContent = repoPath.split("/").pop();
    el.pvRaw.href = rawUrl;
    el.pvGithub.href = ghUrl;
    el.pvMeta.textContent = `${repo.name}/${repoPath} · ${formatBytes(item.size || 0)} · gałąź ${branch}`;

    if (pagesUrl && (kind === "html" || kind === "image" || kind === "video")) {
      el.pvPages.href = pagesUrl;
      el.pvPages.hidden = false;
    } else {
      el.pvPages.hidden = true;
    }

    if (kind === "image") {
      el.pvStage.innerHTML = `<img id="pv-live-img" src="${esc(rawUrl)}" alt="${esc(repoPath)}" />`;
      const img = el.pvStage.querySelector("#pv-live-img");
      img.addEventListener("load", () => {
        if (img.naturalWidth) {
          el.pvMeta.textContent = `${repo.name}/${repoPath} · ${img.naturalWidth}×${img.naturalHeight} px · ${formatBytes(item.size || 0)}`;
        }
      });
      return;
    }

    if (kind === "video") {
      el.pvStage.innerHTML = `<video controls playsinline preload="metadata" src="${esc(rawUrl)}"></video>`;
      return;
    }

    if ((kind === "code" || kind === "doc" || kind === "html") && (item.size || 0) <= 360 * 1024) {
      el.pvStage.innerHTML = `<p class="muted-sm">Pobieranie treści pliku z GitHub RAW…</p>`;
      try {
        const res = await fetch(rawUrl);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        el.pvStage.innerHTML = `<pre class="code-view">${esc(text)}</pre>`;
      } catch (err) {
        el.pvStage.innerHTML = `<p class="muted-sm">Nie udało się pobrać podglądu: ${esc(err.message)}</p>`;
      }
      return;
    }

    el.pvStage.innerHTML =
      `<p class="muted-sm">Plik binarny lub zbyt duży do podglądu tekstowego (${formatBytes(item.size || 0)}). Użyj przycisków <strong>RAW ↗</strong> lub <strong>GitHub ↗</strong> powyżej.</p>`;
  }

  /* ---------------- Recent Commits ---------------- */
  async function loadRecentCommits(repo, { force = false } = {}) {
    const branch = repo.default_branch || "main";
    el.commitsRepoName.textContent = repo.name;
    el.commitsMeta.textContent = `Gałąź ${branch}`;

    const cacheKey = `commits_${repo.name}_${branch}`;
    let commits = !force ? readCache(cacheKey) : null;

    if (!commits) {
      try {
        commits = await ghJson(
          `https://api.github.com/repos/${encodeURIComponent(OWNER)}/${encodeURIComponent(repo.name)}/commits?sha=${encodeURIComponent(branch)}&per_page=8`,
        );
        writeCache(cacheKey, commits);
      } catch (err) {
        el.commitsList.innerHTML = `<p class="muted-sm">Nie udało się załadować commitów (${esc(err.message)}).</p>`;
        return;
      }
    }

    el.commitsList.innerHTML = (commits || [])
      .map((c) => {
        const msg = (c.commit?.message || "").split("\n")[0];
        const sha = (c.sha || "").slice(0, 7);
        const date = formatDate(c.commit?.author?.date || c.commit?.committer?.date);
        const author = c.commit?.author?.name || c.author?.login || "author";
        return (
          `<a class="commit-card" href="${esc(c.html_url)}" target="_blank" rel="noopener">` +
          `<span class="commit-msg" title="${esc(msg)}">${esc(msg)}</span>` +
          `<span class="commit-meta"><span>${esc(sha)} · ${esc(author)}</span><span>${esc(date)}</span></span>` +
          `</a>`
        );
      })
      .join("");
  }

  /* ---------------- Events ---------------- */
  function bindEvents() {
    el.refreshBtn.addEventListener("click", () => loadRepositories({ force: true }));

    el.tokenBtn.addEventListener("click", () => {
      el.tokenBox.hidden = !el.tokenBox.hidden;
    });

    el.tokenBox.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = el.tokenInput.value.trim();
      if (v) {
        try {
          sessionStorage.setItem(TOKEN_KEY, v);
        } catch (_) {}
        el.tokenBox.hidden = true;
        showToast("Zapisano token sesyjny — odświeżam");
        loadRepositories({ force: true });
      }
    });

    el.tokenClear.addEventListener("click", () => {
      el.tokenInput.value = "";
      try {
        sessionStorage.removeItem(TOKEN_KEY);
      } catch (_) {}
      showToast("Usunięto token sesyjny");
    });

    el.quickGrid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-copy-url]");
      if (btn) copyText(btn.dataset.copyUrl, "Skopiowano adres strony Pages");
    });

    el.repoSearch.addEventListener("input", () => {
      state.repoSearch = el.repoSearch.value;
      renderReposGrid();
    });

    document.querySelectorAll("[data-repo-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.repoFilter = btn.dataset.repoFilter;
        document.querySelectorAll("[data-repo-filter]").forEach((b) => b.classList.toggle("active", b === btn));
        renderReposGrid();
      });
    });

    el.reposGrid.addEventListener("click", (e) => {
      if (e.target.closest('[data-stop="1"]')) return;
      const target = e.target.closest("[data-select-repo]");
      if (!target) return;
      const repo = state.repos.find((r) => r.name === target.dataset.selectRepo);
      if (repo) {
        selectRepository(repo);
        document.getElementById("explorer-section").scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    el.breadcrumbs.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-dir]");
      if (!btn) return;
      state.currentDir = btn.dataset.dir;
      state.viewMode = "tree";
      state.fileSearch = "";
      el.fileSearch.value = "";
      document.querySelectorAll("[data-view]").forEach((b) => b.classList.toggle("active", b.dataset.view === "tree"));
      renderFileBrowser();
    });

    el.upDirBtn.addEventListener("click", () => {
      if (!state.currentDir) return;
      const parts = state.currentDir.split("/");
      parts.pop();
      state.currentDir = parts.join("/");
      renderFileBrowser();
    });

    el.fileSearch.addEventListener("input", () => {
      state.fileSearch = el.fileSearch.value;
      renderFileBrowser();
    });

    el.fileTypeFilter.addEventListener("change", () => {
      state.fileType = el.fileTypeFilter.value;
      renderFileBrowser();
    });

    document.querySelectorAll("[data-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.viewMode = btn.dataset.view;
        document.querySelectorAll("[data-view]").forEach((b) => b.classList.toggle("active", b === btn));
        renderFileBrowser();
      });
    });

    el.fileList.addEventListener("click", (e) => {
      const row = e.target.closest(".file-row[data-item-path]");
      if (!row) return;
      const type = row.dataset.itemType;
      const path = row.dataset.itemPath;
      if (type === "tree") {
        state.currentDir = path;
        renderFileBrowser();
      } else {
        previewFile(path);
      }
    });

    el.pvCopyPath.addEventListener("click", () => {
      if (state.selectedPath) {
        copyText(`${state.activeRepo.name}/${state.selectedPath}`, "Skopiowano ścieżkę pliku");
      }
    });
  }

  /* ---------------- Boot ---------------- */
  renderQuickLinks();
  bindEvents();
  loadRepositories({ force: false });
})();
