/* GOOGLE FLOW ORIGINALS — Raw unedited Google Flow MP4 archive + theme switcher */
(() => {
  "use strict";

  const THEME_KEY = "natan_google_flow_theme_v1";

  const RAW_FLOW_CLIPS = [
    {
      id: "53e763e3",
      num: "RAW 01",
      title: "Masked Warrior Removes Face Mask (Dach Miasta)",
      repoPath: "03-ANIMATION/NatanAnime001/Masked_warrior_removes_face_mask_53e763e3.mp4",
      poster: "../01-WEBSITES/NATAN-STUDIO-ANIME/assets/images/posters/natan-rooftop-mask-reveal.jpg",
      size: "3.00 MB",
      bitrate: "3175 kb/s",
      resolution: "1280×720",
      fps: "24 fps",
      duration: "7.93 s",
      whatItIs:
        "Kultowe ujęcie z dachu nad nocną metropolią — zamaskowany wojownik powoli zdejmuje maskę i ujawnia twarz NATANA. Czysty plik z Google Flow: widać oryginalną pracę kamery, animację włosów na wietrze oraz oryginalny dźwięk otoczenia bez żadnego podkładu muzycznego.",
      usedIn: "Hero strony głównej + ujęcia otwierające w 50 Shot Collection i zwiastunach NEW SEASON.",
    },
    {
      id: "fd2bb9f5",
      num: "RAW 02",
      title: "Warrior Rescuing Civilian in City (Akcja Ratunkowa)",
      repoPath: "03-ANIMATION/NatanAnime001/Warrior_rescuing_civilian_in_city_fd2bb9f5.mp4",
      poster: "../01-WEBSITES/NATAN-STUDIO-ANIME/assets/images/posters/warrior-rescue.jpg",
      size: "3.94 MB",
      bitrate: "4164 kb/s",
      resolution: "1280×720",
      fps: "24 fps",
      duration: "7.93 s",
      whatItIs:
        "Najbardziej dynamiczny klip akcji z najwyższym bitratem (4.16 Mb/s) — NATAN wkracza w środek zagrożenia na miejskiej ulicy, by ocalić cywila. Surowy wyrender prosto z silnika Veo pokazuje naturalną fizykę ruchu, efekty świetlne i oryginalne audio sceny.",
      usedIn: "Sekwencje akcji w Epic Action Trailer oraz kategorii Action & Combat (50 Shots).",
    },
    {
      id: "452ed965",
      num: "RAW 03",
      title: "Natan Sitting in Bedroom (Cicha Scena w Pokoju)",
      repoPath: "03-ANIMATION/NatanAnime001/Natan_sitting_in_bedroom_452ed965.mp4",
      poster: "../01-WEBSITES/NATAN-STUDIO-ANIME/assets/images/posters/natan-bedroom.jpg",
      size: "2.30 MB",
      bitrate: "2436 kb/s",
      resolution: "1280×720",
      fps: "24 fps",
      duration: "7.93 s",
      whatItIs:
        "Kameralna, emocjonalna scena — NATAN siedzi w swoim pokoju w zamyśleniu, w spokojnym świetle dziennym. Bez żadnej obróbki widać subtelny ruch oczu, naturalną paletę barw Google Flow oraz cichy klimat przed przemianą bohatera.",
      usedIn: "Emotional Story Trailer oraz ujęcia Character & Emotion w 50 Shot Collection.",
    },
    {
      id: "197c8fde",
      num: "RAW 04",
      title: "Cinematic Anime Animation Showcase (Prezentacja Postaci)",
      repoPath: "03-ANIMATION/NatanAnime001/Cinematic_anime_animation_featuring_this_197c8fde.mp4",
      poster: "../01-WEBSITES/NATAN-STUDIO-ANIME/assets/images/posters/cinematic-showcase.jpg",
      size: "1.97 MB",
      bitrate: "2086 kb/s",
      resolution: "1280×720",
      fps: "24 fps",
      duration: "7.93 s",
      whatItIs:
        "Filmowa prezentacja bohatera wygenerowana wprost z arkusza referencyjnego (Ingredients to Video). Doskonały przykład tego, jak Google Flow zachowuje spójność rysów twarzy, fryzury i stylu anime bez jakiegokolwiek retuszu w postprodukcji.",
      usedIn: "Anime Opening Trailer i sekcja Featured Showcase.",
    },
    {
      id: "1ab20a85",
      num: "RAW 05",
      title: "Natan Discovered by Mysterious Observer (Tajemnicze Odkrycie)",
      repoPath: "03-ANIMATION/NatanAnime001/Natan_discovered_by_mysterious_o…_1ab20a85.mp4",
      poster: "../01-WEBSITES/NATAN-STUDIO-ANIME/assets/images/posters/natan-discovered.jpg",
      size: "1.62 MB",
      bitrate: "1716 kb/s",
      resolution: "1280×720",
      fps: "24 fps",
      duration: "7.93 s",
      whatItIs:
        "Napięciowa scena zwrotna — tajemnicza postać odkrywa sekret NATANA. Oryginalna, surowa ścieżka prosto z Google Flow bez dodanego kontrastu czy efektów dźwiękowych pozwala zobaczyć wyjściowe kadrowanie i tempo animacji modelu.",
      usedIn: "Dark Cinematic Trailer oraz sceny napięcia (Atmospheric / Mystery) w 50 Shots.",
    },
  ];

  const encodeRepoPath = (p) => p.split("/").map(encodeURIComponent).join("/");

  const grid = document.getElementById("raw-grid");
  const dlg = document.getElementById("flow-dialog");
  const dlgVideo = document.getElementById("dlg-video");
  const toast = document.getElementById("toast");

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
    const src = `../${encodeRepoPath(clip.repoPath)}`;
    document.getElementById("dlg-badge").textContent = `${clip.num} · GOOGLE FLOW ID: ${clip.id}`;
    document.getElementById("dlg-title").textContent = clip.title;
    document.getElementById("dlg-desc").textContent = clip.whatItIs;
    document.getElementById("dlg-specs").textContent =
      `Plik: ${clip.repoPath} · ${clip.resolution} · ${clip.fps} · ${clip.duration} · ${clip.bitrate} · ${clip.size} · encoder: Google`;
    document.getElementById("dlg-open").href = src;
    document.getElementById("dlg-download").href = src;
    dlgVideo.pause();
    dlgVideo.src = src;
    dlgVideo.poster = clip.poster;
    dlg.showModal();
    dlgVideo.play().catch(() => {});
  }

  function renderClips() {
    grid.innerHTML = RAW_FLOW_CLIPS.map((clip, i) => {
      const src = `../${encodeRepoPath(clip.repoPath)}`;
      return (
        `<article class="raw-card">` +
        `<div class="raw-video-box">` +
        `<video controls playsinline preload="metadata" poster="${clip.poster}" src="${src}"></video>` +
        `<span class="raw-overlay-badge">RAW · ZERO OBRÓBKI · GOOGLE ENCODER</span>` +
        `</div>` +
        `<div class="raw-body">` +
        `<div class="raw-top">` +
        `<span class="raw-tag">${clip.num} · ORYGINAŁ GOOGLE FLOW</span>` +
        `<span class="flow-id">Flow ID: ${clip.id}</span>` +
        `</div>` +
        `<h3>${clip.title}</h3>` +
        `<p class="raw-what"><strong>O co chodzi:</strong> ${clip.whatItIs}</p>` +
        `<p class="raw-what"><strong>Wykorzystanie w studio:</strong> ${clip.usedIn}</p>` +
        `<div class="raw-file" title="Oryginalna ścieżka w repozytorium">${clip.repoPath}</div>` +
        `<div class="raw-specs">` +
        `<span>${clip.resolution}</span>` +
        `<span>${clip.fps}</span>` +
        `<span>${clip.duration}</span>` +
        `<span>${clip.bitrate}</span>` +
        `<span>${clip.size}</span>` +
        `<span>AAC 48 kHz</span>` +
        `</div>` +
        `<div class="raw-actions">` +
        `<button type="button" class="btn btn-primary btn-sm" data-cinema-idx="${i}">▶ Duży podgląd</button>` +
        `<a class="btn btn-ghost btn-sm" href="${src}" target="_blank" rel="noopener">↗ Otwórz MP4</a>` +
        `<a class="btn btn-ghost btn-sm" href="${src}" download>⬇ Pobierz</a>` +
        `<button type="button" class="btn btn-ghost btn-sm" data-copy-path="${clip.repoPath}">⧉ Ścieżka</button>` +
        `</div>` +
        `</div>` +
        `</article>`
      );
    }).join("");

    grid.addEventListener("click", (e) => {
      const cinemaBtn = e.target.closest("[data-cinema-idx]");
      if (cinemaBtn) {
        openCinema(RAW_FLOW_CLIPS[Number(cinemaBtn.dataset.cinemaIdx)]);
        return;
      }
      const copyBtn = e.target.closest("[data-copy-path]");
      if (copyBtn) {
        const path = copyBtn.dataset.copyPath;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(path).then(() => showToast("Skopiowano ścieżkę oryginalnego MP4"));
        }
      }
    });
  }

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
  renderClips();
})();
