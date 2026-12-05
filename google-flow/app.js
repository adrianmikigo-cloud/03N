/* GOOGLE FLOW ORIGINALS — Automatically driven by ../media-index.json
 * Detects every raw Google Flow clip across the repository (including newly
 * added folders like GOOGLE-FLOW/NEW-EPISODE/) with zero manual HTML/JS edits.
 */
(() => {
  "use strict";

  const THEME_KEY = "natan_google_flow_theme_v1";
  const INDEX_URL = "../media-index.json";
  const AUTO_REFRESH_MS = 45 * 1000;

  // Optional rich Polish scene notes keyed by Google Flow 8-hex ID.
  // Any newly uploaded clip without a note here still appears automatically!
  const SCENE_NOTES = {
    "24ea3d30": {
      whatItIs:
        "NATAN i Lena spacerują razem słoneczną japońską ulicą w towarzystwie całego stada Animal Companions (pies, wilk, lis, kot, lew i lwica). Surowy plik prosto z Google Flow (7.1 Mb/s) — pełen detali i ruchu tła bez żadnego montażu.",
      usedIn: "Nowa sekwencja otwierająca + MASTER MEDIA GALLERY.",
    },
    "f1546876": {
      whatItIs:
        "NATAN i Lena w czarnych koszulkach „natan” idą wieczorną japońską uliczką, a tuż nad nimi na dachu stoi tajemniczy obserwator w płaszczu. 100% surowy eksport Google Flow z naturalnym oświetleniem i dźwiękiem.",
      usedIn: "Wątek obserwatora w Sezonie 1 + MASTER MEDIA GALLERY.",
    },
    "0c93fb25": {
      whatItIs:
        "Kameralna scena w pracowni artystycznej — NATAN i Lena siedzą przy biurku i wspólnie tworzą szkice na tablecie i w szkicowniku w ciepłym dziennym świetle. Czysty, nieobrobiony klip Google Flow.",
      usedIn: "Sceny relacji bohaterów (Pracownia Artystyczna) + MASTER MEDIA GALLERY.",
    },
    "7ba37003": {
      whatItIs:
        "Nocna sylwetka tajemniczej postaci w długim, powiewającym na wietrze płaszczu na dachach miasta. Oryginalny plik z Google Flow bez żadnego color gradingu — czysty kontrast nocnego kadru.",
      usedIn: "Sceny tajemnicy i napięcia (Dark Cinematic) + MASTER MEDIA GALLERY.",
    },
    "53e763e3": {
      whatItIs:
        "Kultowe ujęcie z dachu nad nocną metropolią — zamaskowany wojownik powoli zdejmuje maskę i ujawnia twarz NATANA. Czysty plik z Google Flow: widać oryginalną pracę kamery, animację włosów na wietrze oraz oryginalny dźwięk otoczenia.",
      usedIn: "Hero strony głównej + ujęcia otwierające w 50 Shot Collection i zwiastunach NEW SEASON.",
    },
    "fd2bb9f5": {
      whatItIs:
        "Dynamiczny klip akcji — NATAN wkracza w środek zagrożenia na miejskiej ulicy, by ocalić cywila. Surowy render prosto z silnika Veo pokazuje naturalną fizykę ruchu, efekty świetlne i oryginalne audio sceny.",
      usedIn: "Sekwencje akcji w Epic Action Trailer oraz kategorii Action & Combat (50 Shots).",
    },
    "452ed965": {
      whatItIs:
        "Kameralna, emocjonalna scena — NATAN siedzi w swoim pokoju w zamyśleniu, w spokojnym świetle dziennym. Bez żadnej obróbki widać subtelny ruch oczu, naturalną paletę barw Google Flow oraz cichy klimat przed przemianą.",
      usedIn: "Emotional Story Trailer oraz ujęcia Character & Emotion w 50 Shot Collection.",
    },
    "197c8fde": {
      whatItIs:
        "Filmowa prezentacja bohatera wygenerowana wprost z arkusza referencyjnego (Ingredients to Video). Doskonały przykład spójności rysów twarzy, fryzury i stylu anime bez jakiegokolwiek retuszu.",
      usedIn: "Anime Opening Trailer i sekcja Featured Showcase.",
    },
    "1ab20a85": {
      whatItIs:
        "Napięciowa scena zwrotna — tajemnicza postać odkrywa sekret NATANA. Oryginalna, surowa ścieżka prosto z Google Flow bez dodanego kontrastu czy efektów dźwiękowych.",
      usedIn: "Dark Cinematic Trailer oraz sceny napięcia (Atmospheric / Mystery) w 50 Shots.",
    },
  };

  const encodeRepoPath = (p) => p.split("/").map(encodeURIComponent).join("/");
  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  function formatBytes(b) {
    if (!Number.isFinite(b) || b < 0) return "—";
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
    return `${(b / (1024 * 1024)).toFixed(2)} MB`;
  }

  const grid = document.getElementById("raw-grid");
  const titleHeading = document.getElementById("videos-title");
  const dlg = document.getElementById("flow-dialog");
  const dlgVideo = document.getElementById("dlg-video");
  const toast = document.getElementById("toast");

  let clips = [];
  let lastRevision = null;

  let toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-flow-theme", theme);
    document.querySelectorAll("#theme-switcher .theme-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.theme === theme);
    });
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (_) {}
  }

  function initThemeSwitcher() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved) applyTheme(saved);
    } catch (_) {}

    document.getElementById("theme-switcher").addEventListener("click", (e) => {
      const btn = e.target.closest(".theme-btn");
      if (!btn) return;
      applyTheme(btn.dataset.theme);
      showToast(`Motyw Google Flow: ${btn.querySelector("strong").textContent}`);
    });
  }

  function openCinema(clip) {
    const src = `../${encodeRepoPath(clip.path)}`;
    const poster = clip.thumbnail ? `../${encodeRepoPath(clip.thumbnail)}` : "";
    const note = SCENE_NOTES[clip.flowId];
    document.getElementById("dlg-badge").textContent =
      `GOOGLE FLOW RAW${clip.flowId ? ` · ID: ${clip.flowId}` : ""}`;
    document.getElementById("dlg-title").textContent = clip.title;
    document.getElementById("dlg-desc").textContent =
      note?.whatItIs ||
      `Automatycznie wykryty surowy plik wideo z folderu ${clip.folder} — zero obróbki, oryginalny eksport.`;
    document.getElementById("dlg-specs").textContent =
      `Plik: ${clip.path} · ${clip.width || "?"}×${clip.height || "?"} · ${clip.fps || "?"} fps · ${clip.duration ? clip.duration.toFixed(2) + " s" : "?"} · ${clip.bitrateKbps ? clip.bitrateKbps + " kb/s" : ""} · ${formatBytes(clip.size)}${clip.encoder ? ` · encoder: ${clip.encoder}` : ""}`;
    document.getElementById("dlg-open").href = src;
    document.getElementById("dlg-download").href = src;
    dlgVideo.pause();
    dlgVideo.src = src;
    if (poster) dlgVideo.poster = poster;
    dlg.showModal();
    dlgVideo.play().catch(() => {});
  }

  function renderClips() {
    if (titleHeading) {
      titleHeading.textContent = `${clips.length} surowych klipów wideo prosto z Google Flow (Auto-Sync)`;
    }

    if (!clips.length) {
      grid.innerHTML = `<p>Brak wykrytych klipów Google Flow w <code>media-index.json</code>.</p>`;
      return;
    }

    grid.innerHTML = clips
      .map((clip, i) => {
        const src = `../${encodeRepoPath(clip.path)}`;
        const poster = clip.thumbnail ? `../${encodeRepoPath(clip.thumbnail)}` : "";
        const note = SCENE_NOTES[clip.flowId];
        const num = `RAW ${String(i + 1).padStart(2, "0")}`;
        const desc =
          note?.whatItIs ||
          `Automatycznie wykryty klip z katalogu ${clip.folder} — oryginalny plik wideo dodany bezpośrednio do repozytorium bez ręcznej edycji strony.`;
        const usedIn = note?.usedIn || "Automatycznie zsynchronizowany z MASTER MEDIA GALLERY.";

        return (
          `<article class="raw-card">` +
          `<div class="raw-video-box">` +
          `<video controls playsinline preload="metadata"${poster ? ` poster="${esc(poster)}"` : ""} src="${esc(src)}"></video>` +
          `<span class="raw-overlay-badge">RAW · ZERO OBRÓBKI${clip.encoder ? ` · ${esc(clip.encoder.toUpperCase())}` : ""}</span>` +
          `</div>` +
          `<div class="raw-body">` +
          `<div class="raw-top">` +
          `<span class="raw-tag">${num} · ORYGINAŁ GOOGLE FLOW</span>` +
          `<span class="flow-id">${clip.flowId ? `Flow ID: ${esc(clip.flowId)}` : `ID: ${esc(clip.id)}`}</span>` +
          `</div>` +
          `<h3>${esc(clip.title)}</h3>` +
          `<p class="raw-what"><strong>O co chodzi:</strong> ${esc(desc)}</p>` +
          `<p class="raw-what"><strong>Wykorzystanie:</strong> ${esc(usedIn)}</p>` +
          `<div class="raw-file" title="Oryginalna ścieżka w repozytorium">${esc(clip.path)}</div>` +
          `<div class="raw-specs">` +
          (clip.width ? `<span>${clip.width}×${clip.height}</span>` : "") +
          (clip.fps ? `<span>${clip.fps} fps</span>` : "") +
          (clip.duration ? `<span>${clip.duration.toFixed(2)} s</span>` : "") +
          (clip.bitrateKbps ? `<span>${clip.bitrateKbps} kb/s</span>` : "") +
          `<span>${esc(formatBytes(clip.size))}</span>` +
          `<span>${clip.audio ? "Audio AAC" : "Bez audio"}</span>` +
          `</div>` +
          `<div class="raw-actions">` +
          `<button type="button" class="btn btn-primary btn-sm" data-cinema-idx="${i}">▶ Duży podgląd</button>` +
          `<a class="btn btn-ghost btn-sm" href="${esc(src)}" target="_blank" rel="noopener">↗ Otwórz MP4</a>` +
          `<a class="btn btn-ghost btn-sm" href="${esc(src)}" download>⬇ Pobierz</a>` +
          `<button type="button" class="btn btn-ghost btn-sm" data-copy-path="${esc(clip.path)}">⧉ Ścieżka</button>` +
          `</div>` +
          `</div>` +
          `</article>`
        );
      })
      .join("");
  }

  async function loadFlowClips({ silent = false } = {}) {
    try {
      const res = await fetch(`${INDEX_URL}?v=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const doc = await res.json();
      const incoming = (doc.items || []).filter(
        (it) => it.type === "video" && it.category === "google-flow-raw" && !it.duplicateOf,
      );
      if (lastRevision !== null && doc.revision === lastRevision && incoming.length === clips.length) {
        return;
      }
      const prevCount = clips.length;
      clips = incoming;
      lastRevision = doc.revision ?? 1;
      renderClips();
      if (silent && prevCount > 0 && clips.length > prevCount) {
        showToast(`✨ Wykryto nowe filmy z Google Flow (łącznie: ${clips.length})!`);
      }
    } catch (err) {
      if (!silent) {
        grid.innerHTML = `<p>Nie udało się załadować <code>media-index.json</code> (${esc(err.message)}).</p>`;
      }
    }
  }

  grid.addEventListener("click", (e) => {
    const cinemaBtn = e.target.closest("[data-cinema-idx]");
    if (cinemaBtn) {
      openCinema(clips[Number(cinemaBtn.dataset.cinemaIdx)]);
      return;
    }
    const copyBtn = e.target.closest("[data-copy-path]");
    if (copyBtn && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(copyBtn.dataset.copyPath).then(() => showToast("Skopiowano ścieżkę oryginalnego MP4"));
    }
  });

  document.getElementById("dlg-close").addEventListener("click", () => {
    dlgVideo.pause();
    dlg.close();
  });
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg) {
      dlgVideo.pause();
      dlg.close();
    }
  });
  dlg.addEventListener("close", () => dlgVideo.pause());

  initThemeSwitcher();
  loadFlowClips({ silent: false });
  setInterval(() => {
    if (!document.hidden) loadFlowClips({ silent: true });
  }, AUTO_REFRESH_MS);
})();
