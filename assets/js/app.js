/* NATAN STUDIO — dependency-free UI, hash routing, reusable renderers. */
"use strict";
const REPO = "https://github.com/adrianmikigo-cloud/03N";
const BRANCH = "main";
const tree = (path) =>
  `${REPO}/tree/${encodeURIComponent(BRANCH)}/${path.split("/").map(encodeURIComponent).join("/")}`;
const sections = [
  [
    "dashboard",
    "Dashboard",
    "◫",
    "Studio overview",
    "A home for everything you imagine. A workspace for everything you make.",
  ],
  [
    "websites",
    "Websites",
    "⌘",
    "Web experiences",
    "Websites, applications and ideas built for the browser.",
  ],
  [
    "animation",
    "Animation Studio",
    "◇",
    "Make the impossible move",
    "Anime, character animation and motion design.",
  ],
  [
    "video",
    "Video Production",
    "▻",
    "Stories in motion",
    "From first cut to final frame.",
  ],
  [
    "ai",
    "AI Lab",
    "✧",
    "Explore new possibilities",
    "Image, video and audio generation workflows.",
  ],
  [
    "games",
    "Game Studio",
    "⊞",
    "Build worlds worth playing",
    "Browser games and interactive experiences.",
  ],
  [
    "design",
    "Graphic Design",
    "◈",
    "Give ideas an identity",
    "Visual systems, branding and graphic production.",
  ],
  [
    "software",
    "Software Lab",
    "⌥",
    "Tools with a purpose",
    "Custom software, utilities and audio production.",
  ],
  [
    "assets",
    "Asset Library",
    "▧",
    "Your creative toolkit",
    "Shared resources and 77 existing Agent Skills.",
  ],
  [
    "portfolio",
    "Portfolio",
    "▥",
    "Work worth sharing",
    "Selected work, client projects and creative experiments.",
  ],
  [
    "docs",
    "Documentation",
    "▤",
    "The studio handbook",
    "Templates, workflows and everything you need to get started.",
  ],
];
const templates = [
  "website",
  "web-app",
  "anime",
  "video-production",
  "ai-generation",
  "browser-game",
  "graphic-design",
  "desktop-software",
];
const destinations = [
  "01-WEBSITES",
  "02-WEB-APPS",
  "03-ANIMATION",
  "04-VIDEO-PRODUCTION",
  "05-AI-GENERATION",
  "06-GAMES",
  "07-GRAPHIC-DESIGN",
  "09-TOOLS-AND-SOFTWARE",
];
const $ = (s) => document.querySelector(s);
const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
function safeUrl(value) {
  if (!value) return "";
  try {
    const u = new URL(value, location.href);
    return ["http:", "https:"].includes(u.protocol) ? u.href : "";
  } catch {
    return "";
  }
}
function external(url, label) {
  const safe = safeUrl(url);
  if (!safe) return "";
  const isInternal = !/^https?:\/\//i.test(url);
  return isInternal
    ? `<a class="text-link" href="${esc(url)}">${esc(label)} ↗</a>`
    : `<a class="text-link" href="${esc(safe)}" target="_blank" rel="noopener">${esc(label)} ↗</a>`;
}
function projectCard(p) {
  const preview = safeUrl(p.preview);
  const previewSrc = p.preview && !/^https?:\/\//i.test(p.preview) ? p.preview : preview;
  return `<article class="project-card"><div class="project-preview">${previewSrc ? `<img src="${esc(previewSrc)}" alt="${esc(p.name)} preview" loading="lazy">` : '<span class="preview-word">NATAN<br>STUDIO®</span>'}</div><div class="project-body"><div class="project-title"><h3>${esc(p.name)}</h3><span class="status">${esc(p.status)}</span></div><p>${esc(p.description)}</p><div class="tags"><span class="tag">${esc(p.category)}</span>${p.tech.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div><div class="folder">↳ ${esc(p.folder)}</div><div class="project-links">${external(p.githubUrl, "Repository")}${external(p.liveUrl, "Live gallery")}${!p.liveUrl ? '<span class="small">Not deployed yet</span>' : ""}</div></div></article>`;
}
function shotsGallerySection() {
  if (typeof window.SHOTS_50_DATA === "undefined") return "";
  const data = window.SHOTS_50_DATA;
  const catHtml = data.categories
    .map((cat) => {
      const list = data.shots.filter((s) => s.category === cat.id);
      const cards = list
        .map(
          (s) =>
            `<button type="button" class="dash-shot-card" data-shot-id="${esc(s.id)}" data-aspect="${esc(s.aspect)}">` +
            `<span class="dash-shot-thumb ${s.aspect === "9:16" ? "is-vert" : ""}">` +
            (s.aspect === "9:16"
              ? `<img class="dash-thumb-blur" src="${esc(s.rootThumb)}" alt="" aria-hidden="true" loading="lazy">`
              : "") +
            `<img class="dash-thumb-img" src="${esc(s.rootThumb)}" alt="${esc(s.id + " " + s.polishTitle)}" loading="lazy">` +
            `<span class="dash-shot-badge">${esc(s.id)}</span>` +
            `<span class="dash-shot-aspect">${esc(s.aspect)} · ${s.duration.toFixed(2)}s</span>` +
            `<span class="dash-play-pill" aria-hidden="true">▶</span>` +
            `</span>` +
            `<span class="dash-shot-body">` +
            `<strong>${esc(s.title)}</strong>` +
            `<span class="dash-shot-pl">${esc(s.polishTitle)}</span>` +
            `<span class="dash-shot-copy">${esc(s.description)}</span>` +
            `<span class="dash-shot-tags"><span>${esc(s.grade)}</span><span>grain ${esc(s.grain)}</span><span>${s.audio ? "AAC" : "bez audio"}</span></span>` +
            `</span></button>`,
        )
        .join("");
      return (
        `<div class="dash-cat-block" data-cat="${esc(cat.id)}">` +
        `<div class="dash-cat-head">` +
        `<div><div class="eyebrow">${esc(cat.kicker)} · ${list.length} UJĘĆ</div><h3>${esc(cat.title)}</h3><p>${esc(cat.description)}</p></div>` +
        `<div class="dash-slider-nav">` +
        `<button type="button" class="icon-button dash-prev" aria-label="Poprzednie w ${esc(cat.title)}">←</button>` +
        `<span class="dash-pos">01 / ${String(list.length).padStart(2, "0")}</span>` +
        `<button type="button" class="icon-button dash-next" aria-label="Następne w ${esc(cat.title)}">→</button>` +
        `</div></div>` +
        `<div class="dash-slider-track" role="list">${cards}</div>` +
        `</div>`
      );
    })
    .join("");
  return (
    `<section class="dash-shots-gallery" aria-label="NATAN STUDIO ANIME — 50 Shot Collection">` +
    `${heading("NATAN STUDIO ANIME · 50 Shot Gallery <span>4 kategorie ze sliderami</span>", "01-WEBSITES/NATAN-STUDIO-ANIME/shots/", "Pełna galeria kinowa ↗")}` +
    `<div class="dash-gallery-intro">` +
    `<p>Wyrenderowano <strong>${data.meta.renderedCount} ujęć Full HD 24 fps</strong> (${data.meta.count16x9} panoramicznych 16:9 oraz ${data.meta.count9x16} pionowych 9:16) z zachowaniem pełnej spójności postaci NATANA. ${data.meta.missingCount} ujęć oznaczono jako wymagające dodatkowych materiałów źródłowych.</p>` +
    `<div class="dash-gallery-filters" role="group" aria-label="Filtr proporcji ujęć">` +
    `<button type="button" class="dash-chip active" data-dash-aspect="all">Wszystkie (${data.meta.renderedCount})</button>` +
    `<button type="button" class="dash-chip" data-dash-aspect="16:9">16:9 (${data.meta.count16x9})</button>` +
    `<button type="button" class="dash-chip" data-dash-aspect="9:16">9:16 (${data.meta.count9x16})</button>` +
    `<a class="dash-chip dash-chip-link" href="01-WEBSITES/NATAN-STUDIO-ANIME/shots/">Otwórz pełną stronę galerii ↗</a>` +
    `</div></div>` +
    catHtml +
    `</section>`
  );
}
function bindShotsGallery() {
  if (typeof window.SHOTS_50_DATA === "undefined") return;
  const root = document.querySelector(".dash-shots-gallery");
  if (!root) return;
  const data = window.SHOTS_50_DATA;
  const byId = Object.fromEntries(data.shots.map((s) => [s.id, s]));

  root.querySelectorAll(".dash-cat-block").forEach((block) => {
    const track = block.querySelector(".dash-slider-track");
    const prev = block.querySelector(".dash-prev");
    const next = block.querySelector(".dash-next");
    const pos = block.querySelector(".dash-pos");
    if (!track) return;
    const step = () => {
      const card = track.querySelector(".dash-shot-card:not([hidden])");
      return card ? card.getBoundingClientRect().width + 14 : 300;
    };
    const update = () => {
      const visible = [...track.querySelectorAll(".dash-shot-card:not([hidden])")];
      const total = visible.length;
      const maxS = Math.max(0, track.scrollWidth - track.clientWidth);
      const idx = total ? Math.min(total - 1, Math.max(0, Math.round(track.scrollLeft / step()))) : 0;
      if (pos) pos.textContent = `${String(total ? idx + 1 : 0).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
      if (prev) prev.disabled = track.scrollLeft <= 6;
      if (next) next.disabled = track.scrollLeft >= maxS - 6 || maxS <= 2;
    };
    prev?.addEventListener("click", () => track.scrollBy({ left: -step() * 1.4, behavior: "smooth" }));
    next?.addEventListener("click", () => track.scrollBy({ left: step() * 1.4, behavior: "smooth" }));
    track.addEventListener("scroll", update, { passive: true });
    update();
  });

  root.querySelectorAll("[data-dash-aspect]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const aspect = btn.getAttribute("data-dash-aspect");
      root.querySelectorAll("[data-dash-aspect]").forEach((b) => b.classList.toggle("active", b === btn));
      root.querySelectorAll(".dash-shot-card").forEach((c) => {
        c.hidden = aspect !== "all" && c.getAttribute("data-aspect") !== aspect;
      });
      root.querySelectorAll(".dash-slider-track").forEach((t) => {
        t.scrollLeft = 0;
        t.dispatchEvent(new Event("scroll"));
      });
    });
  });

  const dlg = $("#shot-player-dialog");
  root.querySelectorAll(".dash-shot-card").forEach((card) => {
    card.addEventListener("click", () => {
      const s = byId[card.getAttribute("data-shot-id")];
      if (!s || !dlg) return;
      $("#dash-shot-meta").textContent = `${s.id} · ${s.aspect} · ${s.duration.toFixed(2)} s · ${s.grade} · grain ${s.grain}`;
      $("#dash-shot-title").textContent = `${s.title} — ${s.polishTitle}`;
      $("#dash-shot-desc").textContent = s.description;
      $("#dash-shot-specs").textContent = `Źródło: ${s.sourceFile} · ${s.audioLabel}`;
      const v = $("#dash-shot-video");
      v.pause();
      v.src = s.rootVideo;
      v.poster = s.rootThumb;
      dlg.showModal();
      v.play().catch(() => {});
    });
  });
}
const TODAY_RELEASES = [
  {
    badge: "AUTO-SYNC · WSZYSTKIE GALERIE",
    title: "MASTER MEDIA GALLERY — Auto Video & Image Hub",
    desc: "Jedna zjednoczona galeria wszystkich wideo (Google Flow, Zwiastuny, 50 Shots) i grafik. Nowy film w folderze = automatyczny skan GitHub Actions → od razu na stronie!",
    thumb: "assets/media-thumbs/a42094dc2640.jpg",
    href: "gallery/",
    cta: "Otwórz Master Gallery ↗",
  },
  {
    badge: "WGLĄD DO REPO · PAGES",
    title: "REPOSITORY EXPLORER — Wszystkie Repozytoria & Linki",
    desc: "Przeglądaj wszystkie publiczne repozytoria adrianmikigo-cloud przez Pages: drzewo folderów, podgląd kodu/obrazów/wideo, commity i centrum linków 03N.",
    thumb: "01-WEBSITES/NATAN-STUDIO-ANIME/assets/environments/ENV_018_CITY_ROOFTOP/preview.png",
    href: "repo-explorer/",
    cta: "Otwórz Repo Explorer ↗",
  },
  {
    badge: "GITHUB API · ALL REPO IMAGES",
    title: "IMAGE LIBRARY — Skaner Całego Repozytorium 03N",
    desc: "Automatyczny centralny katalog WSZYSTKICH zdjęć w repozytorium 03N (Git Trees API recursive=1): wszystkie foldery, projekty, formaty, ulubione i Lightbox.",
    thumb: "01-WEBSITES/NATAN-STUDIO-ANIME/assets/characters/lena/LENA-REFERENCE-SHEET.jpg",
    href: "image-library/",
    cta: "Otwórz Image Library ↗",
  },
  {
    badge: "AUTO-SYNC · RAW MP4",
    title: "GOOGLE FLOW ORIGINALS — Surowe Wideo & Motywy",
    desc: "Automatycznie aktualizowana strona wszystkich surowych klipów prosto z Google Flow (encoder: Google, zero obróbki, już 9 klipów + 4 motywy Flow).",
    thumb: "assets/media-thumbs/0f9113f07c7d.jpg",
    href: "google-flow/",
    cta: "Otwórz Google Flow Raw ↗",
  },
  {
    badge: "NEW SEASON · 6 TRAILERS",
    title: "NATAN STUDIO ANIME — Portfolio & 6 Zwiastunów",
    desc: "Kampania NEW SEASON (6 zwiastunów Full HD: Official, Dark, Epic Action, Emotional, Opening, Social), wideo na dachu w hero oraz Design Studio.",
    thumb: "01-WEBSITES/NATAN-STUDIO-ANIME/assets/new-season/posters/official-season.jpg",
    href: "01-WEBSITES/NATAN-STUDIO-ANIME/",
    cta: "Otwórz portfolio i trailery ↗",
  },
  {
    badge: "45 MP4 · 4 SLIDERY",
    title: "50 Shot Cinematic Gallery",
    desc: "45 gotowych ujęć Full HD 24 fps (24× 16:9 + 21× 9:16) podzielonych na 4 kategorie ze sliderami, filtrami kolorystyki i odtwarzaczem Lightbox.",
    thumb: "01-WEBSITES/NATAN-STUDIO-ANIME/assets/shots/thumbs/SHOT_50_EPIC_FINAL.jpg",
    href: "01-WEBSITES/NATAN-STUDIO-ANIME/shots/",
    cta: "Otwórz 50 ujęć ↗",
  },
  {
    badge: "21 TEŁ 16:9 · PL / EN / DE",
    title: "21 Cinematic Anime Environments",
    desc: "Biblioteka 21 filmowych lokacji anime 16:9 (w tym nocny salon Tokyo Loft ENV_021) z opisami w 3 językach i promptami Google Flow.",
    thumb: "01-WEBSITES/NATAN-STUDIO-ANIME/assets/environments/ENV_021_NIGHT_LIVING_ROOM/preview.png",
    href: "01-WEBSITES/NATAN-STUDIO-ANIME/environments.html",
    cta: "Otwórz 21 scenerii ↗",
  },
  {
    badge: "NATAN 31 · LENA 18 · ANIMALS 10",
    title: "Character Bible — NATAN, LENA & Zwierzęta",
    desc: "Uporządkowana baza postaci: 31 grafik NATANA, 18 grafik LENY (8 ekspresji, 3 kąty, 3 pozy, 3 detale + arkusz) oraz 9 gatunków zwierząt.",
    thumb: "01-WEBSITES/NATAN-STUDIO-ANIME/assets/characters/lena/expressions/LENA-EXPRESSION-NEUTRAL.jpg",
    href: "01-WEBSITES/NATAN-STUDIO-ANIME/#characters",
    cta: "Otwórz biblię postaci ↗",
  },
  {
    badge: "5 ODCINKÓW · 100 KLATEK BTS",
    title: "Sezon 1 · Scenariusze & Galeria 100 klatek",
    desc: "Centrum produkcji NATAN: THE HIDDEN WARRIOR z przeglądarką scenariusza, oficjalnym arkuszem Leny i 100 prawdziwymi klatkami z 5 sekwencji AI.",
    thumb: "01-WEBSITES/NATAN-STUDIO-ANIME/assets/images/screenshots/warrior-rescue_04.jpg",
    href: "01-WEBSITES/NATAN-STUDIO-ANIME/series/natan-the-hidden-warrior/",
    cta: "Otwórz Sezon 1 ↗",
  },
  {
    badge: "CMS · UKŁAD SEKCJI",
    title: "Studio Treści (admin.html)",
    desc: "Interaktywny panel zarządzania treścią JSON, kolejnością sekcji na stronie głównej i konfiguracją wizualną NATAN STUDIO ANIME.",
    thumb: "01-WEBSITES/NATAN-STUDIO-ANIME/assets/images/posters/cinematic-showcase.jpg",
    href: "01-WEBSITES/NATAN-STUDIO-ANIME/admin.html",
    cta: "Otwórz Studio Treści ↗",
  },
];

const SHOWCASE_ENVIRONMENTS = [
  ["ENV_001_BEDROOM", "01 · Japońska Sypialnia", "Ciepłe popołudniowe słońce"],
  ["ENV_002_LIVING_ROOM", "02 · Nowoczesny Salon", "Światło dzienne i ogród"],
  ["ENV_003_KITCHEN", "03 · Kuchnia Anime", "Poranne promienie słońca"],
  ["ENV_004_SCHOOL_CLASS", "04 · Japońska Klasa", "Złote cienie po lekcjach"],
  ["ENV_005_SCHOOL_CORRIDOR", "05 · Szkolny Korytarz", "Rytmiczne pasy światła"],
  ["ENV_006_SCHOOL_ROOFTOP", "06 · Dach Szkoły", "Panorama miasta i chmury"],
  ["ENV_007_LIBRARY", "07 · Biblioteka Anime", "Ciepłe lampki i regały"],
  ["ENV_008_JAPANESE_STREET", "08 · Japońska Ulica", "Automaty i miejski rytm"],
  ["ENV_009_SHOPPING_DISTRICT", "09 · Dzielnica Handlowa", "Szyldy i gwar miasta"],
  ["ENV_010_CAFE", "10 · Kawiarnia Anime", "Przytulne wnętrze i kawa"],
  ["ENV_011_PARK", "11 · Park Miejski", "Zieleń i alejki spacerowe"],
  ["ENV_012_CHERRY_GARDEN", "12 · Ogród Sakury", "Opadające płatki wiśni"],
  ["ENV_013_TRAIN_STATION", "13 · Stacja Kolejowa", "Peron i zachód słońca"],
  ["ENV_014_BEACH", "14 · Plaża i Ocean", "Błękit fal i horyzont"],
  ["ENV_015_SUMMER_FESTIVAL", "15 · Letni Festiwal", "Lampiony i nocne niebo"],
  ["ENV_016_RAINY_CITY", "16 · Deszczowe Miasto", "Neony w mokrym asfalcie"],
  ["ENV_017_NIGHT_BEDROOM", "17 · Nocna Sypialnia", "Blask ekranu i księżyca"],
  ["ENV_018_CITY_ROOFTOP", "18 · Nocny Dach Miasta", "Nocna panorama metropolii"],
  ["ENV_019_ART_STUDIO", "19 · Pracownia Artystyczna", "Szkice, płótna i światło"],
  ["ENV_020_DREAM_WORLD", "20 · Świat Snów", "Surrealistyczne obłoki"],
  ["ENV_021_NIGHT_LIVING_ROOM", "21 · Nocny Salon (Tokyo Loft)", "Ciepłe LED-y i nocna panorama"],
];

const SHOWCASE_CHARACTER_ASSETS = [
  ["natan/body-poses/NATAN-POSE-HERO.jpg", "NATAN · Poza bohatera", "NATAN · Body"],
  ["lena/expressions/LENA-EXPRESSION-NEUTRAL.jpg", "LENA · Neutral", "LENA · Portrait"],
  ["lena/expressions/LENA-EXPRESSION-HAPPY.jpg", "LENA · Happy", "LENA · Expressions"],
  ["lena/head-angles/LENA-HEAD-THREE-QUARTER.jpg", "LENA · Kąt 3/4", "LENA · Head"],
  ["lena/body-poses/LENA-BODY-FRONT.jpg", "LENA · Sylwetka przód", "LENA · Body"],
  ["lena/expressions/LENA-EXPRESSION-ANGRY.jpg", "LENA · Angry", "LENA · Expressions"],
  ["natan/body-poses/NATAN-POSE-ACTION.jpg", "NATAN · Poza akcji", "NATAN · Body"],
  ["natan/expressions/NATAN-EXPRESSION-DETERMINED.jpg", "NATAN · Determinacja", "NATAN · Expressions"],
  ["natan/expressions/NATAN-EXPRESSION-SERIOUS.jpg", "NATAN · Powaga", "NATAN · Expressions"],
  ["natan/head-angles/NATAN-HEAD-FRONT.jpg", "NATAN · Głowa przód", "NATAN · Head"],
  ["animals/ANIMAL-WOLF.jpg", "Wilk · Companion", "Animals · 9 Species"],
  ["animals/ANIMAL-CAT.jpg", "Czarny Kot · Companion", "Animals · 9 Species"],
  ["animals/ANIMAL-FOX.jpg", "Lis · Companion", "Animals · 9 Species"],
  ["animals/ANIMAL-DOG.jpg", "Pies · Companion", "Animals · 9 Species"],
];

function todayShowcaseSection() {
  return (
    `<section class="today-hub" aria-label="Wszystkie publikacje NATAN STUDIO ANIME na GitHub Pages">` +
    `${heading(`NATAN STUDIO · Wszystko na GitHub Pages <span>${TODAY_RELEASES.length} modułów LIVE</span>`, "repo-explorer/", "Otwórz Repo Explorer ↗")}` +
    `<div class="today-grid">${TODAY_RELEASES.map(
      (item) =>
        `<a class="today-card" href="${esc(item.href)}">` +
        `<div class="today-thumb"><img src="${esc(item.thumb)}" alt="${esc(item.title)}" loading="lazy"><span class="today-badge">${esc(item.badge)}</span></div>` +
        `<div class="today-body"><h3>${esc(item.title)}</h3><p>${esc(item.desc)}</p><span class="today-cta">${esc(item.cta)}</span></div>` +
        `</a>`,
    ).join("")}</div></section>`
  );
}

function environmentsShowcaseSection() {
  const cards = SHOWCASE_ENVIRONMENTS.map(
    ([id, title, note]) =>
      `<a class="env-slide-card" href="01-WEBSITES/NATAN-STUDIO-ANIME/environments.html">` +
      `<span class="env-slide-thumb"><img src="01-WEBSITES/NATAN-STUDIO-ANIME/assets/environments/${esc(id)}/preview.png" alt="${esc(title)}" loading="lazy"><span class="dash-shot-badge">${esc(id.slice(0, 7))}</span></span>` +
      `<span class="env-slide-body"><strong>${esc(title)}</strong><small>${esc(note)} · PL / EN / DE + Google Flow</small></span>` +
      `</a>`,
  ).join("");
  return (
    `<section class="dash-showcase-slider" data-showcase="environments" aria-label="21 Cinematic Anime Environments">` +
    `${heading("21 Cinematic Anime Environments <span>Biblioteka teł 16:9 · PL / EN / DE</span>", "01-WEBSITES/NATAN-STUDIO-ANIME/environments.html", "Wszystkie 21 scenerii ↗")}` +
    `<div class="dash-cat-block">` +
    `<div class="dash-cat-head"><div><div class="eyebrow">NATAN STUDIO · ENVIRONMENTS · 21 LOKACJI</div><h3>Filmowe tła anime gotowe pod Google Flow</h3><p>Każda sceneria (w tym nowy nocny salon Tokyo Loft ENV_021) ma opis PL/EN/DE, notatki oświetlenia oraz gotowy prompt do animacji.</p></div>` +
    `<div class="dash-slider-nav"><button type="button" class="icon-button sc-prev" aria-label="Poprzednie scenerie">←</button><span class="dash-pos sc-pos">01 / ${String(SHOWCASE_ENVIRONMENTS.length).padStart(2, "0")}</span><button type="button" class="icon-button sc-next" aria-label="Następne scenerie">→</button></div></div>` +
    `<div class="dash-slider-track sc-track">${cards}</div>` +
    `</div></section>`
  );
}

function characterBibleSection() {
  const cards = SHOWCASE_CHARACTER_ASSETS.map(
    ([rel, title, group]) =>
      `<a class="char-slide-card" href="01-WEBSITES/NATAN-STUDIO-ANIME/#characters">` +
      `<span class="char-slide-thumb"><img src="01-WEBSITES/NATAN-STUDIO-ANIME/assets/characters/${esc(rel)}" alt="${esc(title)}" loading="lazy"><span class="dash-shot-badge">${esc(group)}</span></span>` +
      `<span class="env-slide-body"><strong>${esc(title)}</strong><small>Character Bible · NATAN (31) · LENA (18) · Animals (10)</small></span>` +
      `</a>`,
  ).join("");
  return (
    `<section class="dash-showcase-slider" data-showcase="characters" aria-label="Character Bible — NATAN, LENA i Zwierzęta">` +
    `${heading("Character Bible · NATAN, LENA & Zwierzęta <span>59 uporządkowanych grafik</span>", "01-WEBSITES/NATAN-STUDIO-ANIME/#characters", "Pełna baza postaci ↗")}` +
    `<div class="dash-cat-block">` +
    `<div class="dash-cat-head"><div><div class="eyebrow">20-CHARACTER-ASSETS · NATAN (31) · LENA (18) · ANIMALS (10)</div><h3>Spójny kanon wizualny postaci i stworzeń</h3><p>Podgląd oficjalnych kart z biblii postaci — kliknij dowolną kartę, aby otworzyć pełnoekranowy profil i lightbox w portfolio.</p></div>` +
    `<div class="dash-slider-nav"><button type="button" class="icon-button sc-prev" aria-label="Poprzednie grafiki postaci">←</button><span class="dash-pos sc-pos">01 / ${String(SHOWCASE_CHARACTER_ASSETS.length).padStart(2, "0")}</span><button type="button" class="icon-button sc-next" aria-label="Następne grafiki postaci">→</button></div></div>` +
    `<div class="dash-slider-track sc-track">${cards}</div>` +
    `</div></section>`
  );
}

function bindShowcaseSliders() {
  document.querySelectorAll(".dash-showcase-slider").forEach((sec) => {
    const track = sec.querySelector(".sc-track");
    const prev = sec.querySelector(".sc-prev");
    const next = sec.querySelector(".sc-next");
    const pos = sec.querySelector(".sc-pos");
    if (!track) return;
    const cards = [...track.children];
    const total = cards.length;
    const step = () => {
      const c = cards[0];
      return c ? c.getBoundingClientRect().width + 14 : 280;
    };
    const update = () => {
      const maxS = Math.max(0, track.scrollWidth - track.clientWidth);
      const idx = total ? Math.min(total - 1, Math.max(0, Math.round(track.scrollLeft / step()))) : 0;
      if (pos) pos.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
      if (prev) prev.disabled = track.scrollLeft <= 6;
      if (next) next.disabled = track.scrollLeft >= maxS - 6 || maxS <= 2;
    };
    prev?.addEventListener("click", () => track.scrollBy({ left: -step() * 1.4, behavior: "smooth" }));
    next?.addEventListener("click", () => track.scrollBy({ left: step() * 1.4, behavior: "smooth" }));
    track.addEventListener("scroll", update, { passive: true });
    update();
  });
}

function areaCard(c) {
  const s = sections.find((s) => s[0] === c.section);
  const count = PROJECTS.filter((p) => p.category === c.name).length;
  return `<a class="area-card" href="#${c.section}"><span class="area-arrow">↗</span><span class="area-icon">${s[2]}</span><h3>${esc(c.name)}</h3><p>${esc(c.desc)}</p><div class="area-meta"><span>${String(count).padStart(2, "0")} projects</span><span>Explore workspace →</span></div></a>`;
}
function heading(title, link = "", label = "View all →") {
  return `<div class="section-heading"><h2>${title}</h2>${link ? `<a href="${link}">${label}</a>` : ""}</div>`;
}
function dashboard() {
  return `<section class="hero" aria-label="Welcome to Natan Studio"><div class="hero-copy"><span class="pill"><span class="online"></span> THE NEXT IDEA STARTS HERE</span><h2>One studio.<br><em>Unlimited possibilities.</em></h2><p>From the first spark to the final export.<br>Your entire creative universe, connected.</p><a class="text-link" href="#websites">Explore your workspace <span>↗</span></a></div><div class="hero-art" aria-hidden="true"><div class="orbit"></div><div class="orbit"></div><div class="orbit"></div><span class="art-letter">N</span><span class="star">✧</span></div></section><section class="stats" aria-label="Workspace statistics">${[
    [PROJECTS.length, "Total projects", "Across your workspace", "◫"],
    [
      PROJECTS.filter((p) => p.status === "In Progress").length,
      "In production",
      "Ideas taking shape",
      "↗",
    ],
    [SKILLS.length, "Creative skills", "Ready in your toolkit", "✧"],
    [templates.length, "Project templates", "A head start on anything", "▧"],
  ]
    .map(
      ([n, l, d, i]) =>
        `<div class="stat"><div class="stat-top"><span>${l}</span><span>${i}</span></div><strong>${String(n).padStart(2, "0")}</strong><small>${d}</small></div>`,
    )
    .join(
      "",
    )}</section>${todayShowcaseSection()}${heading("Creative workspaces <span>Find your flow</span>", "#docs", "All 15 directories ↗")}<section class="area-grid" aria-label="Production areas">${CATEGORIES.filter(
    (c) => ["01", "03", "04", "05", "06", "07"].includes(c.num),
  )
    .map(areaCard)
    .join(
      "",
    )}</section><div class="lower-grid"><section>${heading("In the making", "#websites")}${PROJECTS.map(projectCard).join("")}</section><section>${heading("Workspace notes")}<div class="info-panel">${[
    ["Studio foundation", "15 production areas, one connected repository."],
    [
      "Your toolkit is here",
      "77 existing skills preserved, with original assets and configurations.",
    ],
    ["Start with a template", "8 reusable starters. No blank-page problem."],
    [
      "GitHub Pages LIVE",
      "Repository Explorer (wszystkie repozytoria), Image Library (504 zdjęcia), Google Flow Raw (5 MP4), Portfolio + 6 zwiastunów, 50 Shot Gallery, 21 Environments, Character Bible (NATAN 31 · LENA 18 · Zwierzęta 10) i Sezon 1.",
    ],
  ]
    .map(
      ([t, d]) =>
        `<div class="activity-row"><span class="activity-dot"></span><div><strong>${t}</strong><small>${d}</small></div></div>`,
    )
    .join(
      "",
    )}<a class="text-link" href="#docs">Read the studio handbook ↗</a></div></section></div>${shotsGallerySection()}${environmentsShowcaseSection()}${characterBibleSection()}`;
}
function filters(categories) {
  return `<div class="filters"><input type="search" id="project-search" placeholder="Search projects…" aria-label="Search projects"><select id="category-filter" aria-label="Filter category"><option value="">All categories</option>${categories.map((c) => `<option>${esc(c)}</option>`).join("")}</select><select id="status-filter" aria-label="Filter status"><option value="">All statuses</option>${["In Progress", "Completed", "Planned", "Experiment"].map((c) => `<option>${c}</option>`).join("")}</select></div><div class="result-count" id="result-count" aria-live="polite"></div><div id="project-results" class="project-grid"></div>`;
}
function projectArea(id) {
  const cats = CATEGORIES.filter((c) => c.section === id);
  return `<div class="notice">${cats.map((c) => external(tree(c.folder), c.folder)).join(" &nbsp; · &nbsp; ")}</div>${filters(cats.map((c) => c.name))}${id === "animation" ? shotsGallerySection() : ""}${id === "ai" ? environmentsShowcaseSection() : ""}${id === "design" ? characterBibleSection() : ""}${id === "portfolio" ? '<p class="small">Only mark a project Completed after delivery. Client work must be cleared for public release.</p>' : ""}`;
}
function bindProjects(id) {
  const allowed = CATEGORIES.filter((c) => c.section === id).map((c) => c.name);
  function update() {
    const q = $("#project-search").value.trim().toLowerCase(),
      cat = $("#category-filter").value,
      status = $("#status-filter").value;
    const list = PROJECTS.filter(
      (p) =>
        allowed.includes(p.category) &&
        (!cat || p.category === cat) &&
        (!status || p.status === status) &&
        [p.name, p.description, ...p.tech].join(" ").toLowerCase().includes(q),
    );
    $("#result-count").textContent =
      `${list.length} project${list.length === 1 ? "" : "s"} found`;
    $("#project-results").innerHTML = list.length
      ? list.map(projectCard).join("")
      : '<div class="empty"><h3>Room for your next idea.</h3><p>No projects match this view. Start with a template or adjust your filters. Completed work will appear here when you add it.</p><button class="primary" data-new>Choose a template ↗</button></div>';
    $("#project-results [data-new]")?.addEventListener("click", openDialog);
  }
  ["#project-search", "#category-filter", "#status-filter"].forEach((s) =>
    $(s).addEventListener("input", update),
  );
  update();
}
function assetsView() {
  return `<div class="notice">Original skills and their assets are preserved in <code>.agents/skills/</code>. No generated media has been added. ${external(tree("11-ASSETS-LIBRARY"), "Asset guidelines")}</div>${heading("Agent Skills <span>77 available</span>")}<div class="filters"><input id="skill-search" type="search" placeholder="Find a skill or source…" aria-label="Search skills"></div><div class="result-count" id="skill-count" aria-live="polite"></div><div class="skills-grid" id="skills-list"></div>`;
}
function bindSkills() {
  function update() {
    const q = $("#skill-search").value.toLowerCase();
    const list = SKILLS.filter((s) =>
      (s.name + " " + s.source).toLowerCase().includes(q),
    );
    $("#skill-count").textContent = `${list.length} skills found`;
    $("#skills-list").innerHTML = list.length
      ? list
          .map(
            (s) =>
              `<a class="skill" href="${esc(tree(".agents/skills/" + s.name))}" target="_blank" rel="noopener"><strong>${esc(s.name)} ↗</strong><small>${esc(s.source)}</small></a>`,
          )
          .join("")
      : "<p>No matching skills.</p>";
  }
  $("#skill-search").addEventListener("input", update);
  update();
}
function docsView() {
  return `<div class="doc-grid">${[
    [
      "Studio handbook",
      "Repository map, conventions and the production workflow.",
      "15-DOCUMENTATION/README.md",
    ],
    [
      "Deploy to GitHub Pages",
      "Publish only the public site with the included Actions workflow.",
      "15-DOCUMENTATION/DEPLOYMENT.md",
    ],
    [
      "Project registry",
      "Add real projects, technologies, status and verified links.",
      "15-DOCUMENTATION/PROJECTS.md",
    ],
    [
      "Media & security",
      "Keep credentials, private client files and large media out of Git.",
      "15-DOCUMENTATION/MEDIA-AND-SECURITY.md",
    ],
  ]
    .map(
      ([t, d, p]) =>
        `<a class="doc-card" href="${esc(tree(p))}" target="_blank" rel="noopener"><span class="purple">▤ ↗</span><h3>${t}</h3><p>${d}</p></a>`,
    )
    .join(
      "",
    )}</div>${heading("Project starters <span>8 templates</span>")}<div class="skills-grid">${templates.map((t) => `<a class="skill" href="${esc(tree("10-TEMPLATES/" + t))}" target="_blank" rel="noopener"><strong>${t} ↗</strong><small>Brief → source → production → export</small></a>`).join("")}</div>${heading("Repository directory")}<div class="skills-grid">${CATEGORIES.map((c) => `<a class="skill" href="${esc(tree(c.folder))}" target="_blank" rel="noopener"><strong>${c.num} / ${c.name} ↗</strong><small>${c.folder}</small></a>`).join("")}</div>`;
}
function closeMenu() {
  document.body.classList.remove("menu-open");
  $("#menu").setAttribute("aria-expanded", "false");
}
function route() {
  const id = location.hash.slice(1) || "dashboard";
  const current = sections.find((s) => s[0] === id) || sections[0];
  const key = current[0];
  $("#crumb").textContent = current[1];
  $("#page-title").textContent = current[3] + ".";
  $("#page-description").textContent = current[4];
  document.title = `${current[1]} — NATAN STUDIO`;
  document.querySelectorAll("nav a").forEach((a) => {
    const active = a.hash === "#" + key;
    a.classList.toggle("active", active);
    if (active) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  $("#view").innerHTML =
    key === "dashboard"
      ? dashboard()
      : key === "assets"
        ? assetsView()
        : key === "docs"
          ? docsView()
          : projectArea(key);
  if (key === "assets") bindSkills();
  else if (key === "dashboard") {
    bindShotsGallery();
    bindShowcaseSliders();
  } else if (!["dashboard", "docs"].includes(key)) {
    bindProjects(key);
    if (key === "animation") bindShotsGallery();
    if (key === "ai" || key === "design") bindShowcaseSliders();
  }
  closeMenu();
  window.scrollTo(0, 0);
}
function command() {
  const i = templates.indexOf($("#template-select").value);
  const value = `cp -R 10-TEMPLATES/${templates[i]} ${destinations[i]}/my-project`;
  $("#copy-command").textContent = value;
  $("#template-link").href = tree("10-TEMPLATES/" + templates[i]);
  $("#copy-status").textContent =
    "Commands run locally; this static dashboard does not modify GitHub.";
  return value;
}
function openDialog() {
  $("#project-dialog").showModal();
  command();
}
$("#navigation").innerHTML = sections
  .map(
    ([id, label, icon]) =>
      `<a href="#${id}"><span class="nav-icon" aria-hidden="true">${icon}</span>${label}</a>`,
  )
  .join("");
$("#template-select").innerHTML = templates
  .map((t) => `<option>${t}</option>`)
  .join("");
$("#template-select").addEventListener("change", command);
$("#copy-template").addEventListener("click", async () => {
  const value = command();
  try {
    await navigator.clipboard.writeText(value);
    $("#copy-status").textContent =
      "Copied. Run this command from your local repository root.";
  } catch {
    $("#copy-status").textContent =
      "Clipboard unavailable. Select and copy the command above manually.";
  }
});
$("#new-project").addEventListener("click", openDialog);
$("#menu").addEventListener("click", () => {
  const open = document.body.classList.toggle("menu-open");
  $("#menu").setAttribute("aria-expanded", String(open));
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeMenu();
});
document.addEventListener("click", (e) => {
  if (!e.target.closest("#sidebar") && !e.target.closest("#menu")) closeMenu();
});
$("#project-dialog").addEventListener("click", (e) => {
  if (e.target === $("#project-dialog")) {
    const r = e.target.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      e.target.close();
  }
});
$("#shot-player-dialog")?.addEventListener("close", () => {
  const v = $("#dash-shot-video");
  if (v) {
    v.pause();
    v.removeAttribute("src");
    v.load();
  }
});
$("#shot-player-dialog")?.addEventListener("click", (e) => {
  const dlg = $("#shot-player-dialog");
  if (e.target === dlg) {
    const r = dlg.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
  }
});
$("#year").textContent = new Date().getFullYear();
window.addEventListener("hashchange", route);
route();
