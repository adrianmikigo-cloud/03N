/* NATAN STUDIO — data layer (real data, easy to expand)
 * To add a project: append an object to PROJECTS below.
 * Fields: name, category, description, status, preview, tech[], folder, liveUrl, githubUrl
 * status: "Completed" | "In Progress" | "Planned" | "Experiment"
 * preview: path to image (e.g. "assets/img/my-project.jpg") or "" for gradient placeholder.
 * liveUrl / githubUrl: use "" when not available — never invent links.
 */
const PROJECTS = [
  {
    name: "NATAN STUDIO",
    category: "Websites",
    description:
      "Central dashboard and workspace for all NATAN STUDIO production areas. This website itself — dark premium UI, project overview, asset library and documentation.",
    status: "In Progress",
    preview: "",
    tech: ["HTML", "CSS", "JavaScript"],
    folder: "/ (repository root)",
    liveUrl: "",
    githubUrl: "https://github.com/adrianmikigo-cloud/03N",
  },
  {
    name: "NATAN STUDIO ANIME — 50 Shot Collection",
    category: "Animation",
    description:
      "Biblioteka 50 ujęć filmowych anime (45 gotowych renderów Full HD 16:9 i 9:16 + 5 w produkcji) z 4 kategoriami i sliderami, kinowym color gradingiem, ziarnem filmowym 4–8 oraz pełną spójnością postaci NATANA.",
    status: "Completed",
    preview: "NATAN_STUDIO_ANIME/09_THUMBNAILS/SHOT_50_EPIC_FINAL.jpg",
    tech: ["Full HD 24fps", "FFmpeg", "Color Grading", "HTML/CSS/JS"],
    folder: "NATAN_STUDIO_ANIME",
    liveUrl: "01-WEBSITES/NATAN-STUDIO-ANIME/shots/",
    githubUrl: "https://github.com/adrianmikigo-cloud/03N/tree/main/NATAN_STUDIO_ANIME",
  },
  {
    name: "NATAN: THE HIDDEN WARRIOR — 6 Trailers, Portfolio & Season 1",
    category: "Video Production",
    description:
      "Oficjalna strona kampanii NEW SEASON: 6 pełnych zwiastunów Full HD, wideo na dachu w hero, prezentacja Sezonu 1 (5 odcinków, screenplay viewer) oraz galeria 100 prawdziwych klatek BTS.",
    status: "In Progress",
    preview: "01-WEBSITES/NATAN-STUDIO-ANIME/assets/new-season/posters/official-season.jpg",
    tech: ["6 Trailers", "Google Flow", "Design Studio", "HTML/CSS/JS"],
    folder: "01-WEBSITES/NATAN-STUDIO-ANIME",
    liveUrl: "01-WEBSITES/NATAN-STUDIO-ANIME/#trailers",
    githubUrl: "https://github.com/adrianmikigo-cloud/03N/tree/main/01-WEBSITES/NATAN-STUDIO-ANIME",
  },
  {
    name: "21 Cinematic Anime Environments (PL/EN/DE)",
    category: "AI Generation",
    description:
      "Kompletna biblioteka 21 filmowych teł anime 16:9 (w tym nocny salon Tokyo Loft ENV_021) z opisami PL/EN/DE, notatkami oświetlenia i gotowymi promptami Google Flow.",
    status: "Completed",
    preview: "01-WEBSITES/NATAN-STUDIO-ANIME/assets/environments/ENV_021_NIGHT_LIVING_ROOM/preview.png",
    tech: ["21 Environments 16:9", "Google Flow Prompts", "PL / EN / DE"],
    folder: "NATAN_STUDIO/ENVIRONMENTS",
    liveUrl: "01-WEBSITES/NATAN-STUDIO-ANIME/environments.html",
    githubUrl: "https://github.com/adrianmikigo-cloud/03N/tree/main/NATAN_STUDIO/ENVIRONMENTS",
  },
  {
    name: "Character Bible — NATAN (31), LENA (18) & Animals (10)",
    category: "Graphic Design",
    description:
      "Uporządkowana biblia postaci i stworzeń: NATAN (31 grafik), LENA (18 grafik: 8 ekspresji, 3 kąty głowy, 3 pozy ciała, 3 detale + arkusz) oraz 9 gatunków Animal Companions z lightboxem.",
    status: "Completed",
    preview: "01-WEBSITES/NATAN-STUDIO-ANIME/assets/characters/lena/expressions/LENA-EXPRESSION-NEUTRAL.jpg",
    tech: ["NATAN · 31", "LENA · 18", "Animals · 10", "Lightbox"],
    folder: "03-ANIMATION/NatanAnime001/20-CHARACTER-ASSETS",
    liveUrl: "01-WEBSITES/NATAN-STUDIO-ANIME/#characters",
    githubUrl: "https://github.com/adrianmikigo-cloud/03N/tree/main/03-ANIMATION/NatanAnime001/20-CHARACTER-ASSETS",
  },
  {
    name: "MASTER MEDIA GALLERY — Automatic Video Detection System",
    category: "Tools & Software",
    description:
      "Zjednoczona galeria wszystkich filmów i grafik zasilana przez GitHub Actions (scan_media.py → media-index.json) z auto-odświeżaniem co 45s, miniaturami FFmpeg i deduplikacją SHA-256.",
    status: "Completed",
    preview: "assets/media-thumbs/a42094dc2640.jpg",
    tech: ["GitHub Actions", "media-index.json", "Auto Thumbs", "SHA-256"],
    folder: "gallery",
    liveUrl: "gallery/",
    githubUrl: "https://github.com/adrianmikigo-cloud/03N/tree/main/gallery",
  },
  {
    name: "REPOSITORY EXPLORER — Wgląd do Repozytoriów przez Pages",
    category: "Tools & Software",
    description:
      "Strona WWW dająca podgląd wszystkich publicznych repozytoriów adrianmikigo-cloud przez GitHub Pages: drzewo plików, live podgląd kodu/zdjęć/wideo, commity i szybkie linki.",
    status: "Completed",
    preview: "01-WEBSITES/NATAN-STUDIO-ANIME/assets/environments/ENV_018_CITY_ROOFTOP/preview.png",
    tech: ["GitHub REST API", "Live File Preview", "All Repos"],
    folder: "repo-explorer",
    liveUrl: "repo-explorer/",
    githubUrl: "https://github.com/adrianmikigo-cloud/03N/tree/main/repo-explorer",
  },
  {
    name: "IMAGE LIBRARY — Complete 03N Repository Image Scanner",
    category: "Tools & Software",
    description:
      "Automatyczny skaner całego repozytorium 03N (GitHub Git Trees API recursive=1): centralny katalog wszystkich zdjęć z każdego folderu i projektu z wyszukiwarką, filtrami, ulubionymi i Lightboxem.",
    status: "Completed",
    preview: "01-WEBSITES/NATAN-STUDIO-ANIME/assets/characters/lena/LENA-REFERENCE-SHEET.jpg",
    tech: ["GitHub Trees API", "Recursive Scan", "Lazy Load", "Lightbox"],
    folder: "image-library",
    liveUrl: "image-library/",
    githubUrl: "https://github.com/adrianmikigo-cloud/03N/tree/main/image-library",
  },
  {
    name: "GOOGLE FLOW ORIGINALS — Surowe Wideo Bez Obróbki",
    category: "AI Generation",
    description:
      "Osobna strona prezentująca 5 oryginalnych, nieobrobionych plików MP4 prosto z Google Flow (encoder: Google, 1280×720 24 fps, 7.93 s), opis o co chodzi oraz 4 przełączane motywy Google Flow.",
    status: "Completed",
    preview: "01-WEBSITES/NATAN-STUDIO-ANIME/assets/images/posters/natan-rooftop-mask-reveal.jpg",
    tech: ["Google Flow RAW", "4 Flow Themes", "5 Unedited MP4"],
    folder: "google-flow",
    liveUrl: "google-flow/",
    githubUrl: "https://github.com/adrianmikigo-cloud/03N/tree/main/google-flow",
  },
  {
    name: "Studio Treści — Anime CMS & Layout Manager",
    category: "Tools & Software",
    description:
      "Panel zarządzania treścią (admin.html) dla strony NATAN STUDIO ANIME z edycją JSON, zmianą kolejności sekcji oraz integracją z 6 motywami Design Studio.",
    status: "Completed",
    preview: "01-WEBSITES/NATAN-STUDIO-ANIME/assets/images/posters/cinematic-showcase.jpg",
    tech: ["JSON CMS", "Section Order", "Design Studio"],
    folder: "01-WEBSITES/NATAN-STUDIO-ANIME",
    liveUrl: "01-WEBSITES/NATAN-STUDIO-ANIME/admin.html",
    githubUrl: "https://github.com/adrianmikigo-cloud/03N/blob/main/01-WEBSITES/NATAN-STUDIO-ANIME/admin.html",
  },
  {
    name: "Kawaii Dollhouse — 4K 2D Game Asset Pack",
    category: "Assets Library",
    description:
      "Oryginalny pakiet 348 assetów do gry life-sim w stylu dollhouse: 14 kategorii, 14 atlasów PNG 3840×2160, przezroczyste sprite'y, manifest JSON z geometrią komórek i galeria do przeglądania. Cała grafika generowana proceduralnie z kodu SVG.",
    status: "Completed",
    preview: "06-GAMES/KAWAII-DOLLHOUSE-PACK/exports/contact_sheet.png",
    tech: ["SVG", "Python", "resvg", "Pillow", "PNG atlas", "JSON manifest"],
    folder: "06-GAMES/KAWAII-DOLLHOUSE-PACK",
    liveUrl: "06-GAMES/KAWAII-DOLLHOUSE-PACK/",
    githubUrl: "https://github.com/adrianmikigo-cloud/03N/tree/main/06-GAMES/KAWAII-DOLLHOUSE-PACK",
  },
];

const SKILLS = [
  {
    name: "agent-browser",
    source: "vercel-labs/agent-browser",
  },
  {
    name: "algorithmic-art",
    source: "anthropics/skills",
  },
  {
    name: "animate",
    source: "emilkowalski/skills",
  },
  {
    name: "animate-expo",
    source: "emilkowalski/skills",
  },
  {
    name: "animation-performance",
    source: "emilkowalski/skills",
  },
  {
    name: "animation-vocabulary",
    source: "emilkowalski/skills",
  },
  {
    name: "apple-design",
    source: "emilkowalski/skills",
  },
  {
    name: "ask-emil",
    source: "emilkowalski/skills",
  },
  {
    name: "ask-sonner",
    source: "emilkowalski/skills",
  },
  {
    name: "babylonjs-engine",
    source: "freshtechbro/claudedesignskills",
  },
  {
    name: "break-ui",
    source: "emilkowalski/skills",
  },
  {
    name: "canvas-design",
    source: "anthropics/skills",
  },
  {
    name: "choreograph",
    source: "emilkowalski/skills",
  },
  {
    name: "comfyui",
    source: "NousResearch/hermes-agent",
  },
  {
    name: "defuddle",
    source: "obsidianmd/obsidian-skills",
  },
  {
    name: "emil-design-eng",
    source: "emilkowalski/skills",
  },
  {
    name: "figma",
    source: "heygen-com/hyperframes",
  },
  {
    name: "find-animation-opportunities",
    source: "emilkowalski/skills",
  },
  {
    name: "firecrawl",
    source: "firecrawl/cli",
  },
  {
    name: "firecrawl-agent",
    source: "firecrawl/cli",
  },
  {
    name: "firecrawl-alexandria",
    source: "firecrawl/cli",
  },
  {
    name: "firecrawl-crawl",
    source: "firecrawl/cli",
  },
  {
    name: "firecrawl-developer-index",
    source: "firecrawl/cli",
  },
  {
    name: "firecrawl-download",
    source: "firecrawl/cli",
  },
  {
    name: "firecrawl-interact",
    source: "firecrawl/cli",
  },
  {
    name: "firecrawl-map",
    source: "firecrawl/cli",
  },
  {
    name: "firecrawl-monitor",
    source: "firecrawl/cli",
  },
  {
    name: "firecrawl-parse",
    source: "firecrawl/cli",
  },
  {
    name: "firecrawl-research-index",
    source: "firecrawl/cli",
  },
  {
    name: "firecrawl-scrape",
    source: "firecrawl/cli",
  },
  {
    name: "firecrawl-search",
    source: "firecrawl/cli",
  },
  {
    name: "gestures",
    source: "emilkowalski/skills",
  },
  {
    name: "gsap-scrolltrigger",
    source: "freshtechbro/claudedesignskills",
  },
  {
    name: "hf-cli",
    source: "huggingface/skills",
  },
  {
    name: "hyperframes",
    source: "heygen-com/hyperframes",
  },
  {
    name: "hyperframes-cli",
    source: "heygen-com/hyperframes",
  },
  {
    name: "hyperframes-registry",
    source: "heygen-com/hyperframes",
  },
  {
    name: "improve-animations",
    source: "emilkowalski/skills",
  },
  {
    name: "learn-taste",
    source: "emilkowalski/skills",
  },
  {
    name: "lottie-animations",
    source: "freshtechbro/claudedesignskills",
  },
  {
    name: "media-use",
    source: "heygen-com/hyperframes",
  },
  {
    name: "mobile-native",
    source: "emilkowalski/skills",
  },
  {
    name: "motion-framer",
    source: "freshtechbro/claudedesignskills",
  },
  {
    name: "pick-ui-library",
    source: "emilkowalski/skills",
  },
  {
    name: "prototype",
    source: "emilkowalski/skills",
  },
  {
    name: "react-three-fiber",
    source: "freshtechbro/claudedesignskills",
  },
  {
    name: "remotion-best-practices",
    source: "remotion-dev/skills",
  },
  {
    name: "remotion-captions",
    source: "remotion-dev/skills",
  },
  {
    name: "remotion-create",
    source: "remotion-dev/skills",
  },
  {
    name: "remotion-docs",
    source: "remotion-dev/skills",
  },
  {
    name: "remotion-elements",
    source: "remotion-dev/skills",
  },
  {
    name: "remotion-interactivity",
    source: "remotion-dev/skills",
  },
  {
    name: "remotion-license",
    source: "remotion-dev/skills",
  },
  {
    name: "remotion-maps",
    source: "remotion-dev/skills",
  },
  {
    name: "remotion-markup",
    source: "remotion-dev/skills",
  },
  {
    name: "remotion-multimedia",
    source: "remotion-dev/skills",
  },
  {
    name: "remotion-render",
    source: "remotion-dev/skills",
  },
  {
    name: "remotion-saas",
    source: "remotion-dev/skills",
  },
  {
    name: "remotion-studio",
    source: "remotion-dev/skills",
  },
  {
    name: "remotion-to-hyperframes",
    source: "heygen-com/hyperframes",
  },
  {
    name: "remotion-upgrade",
    source: "remotion-dev/skills",
  },
  {
    name: "remove-animations",
    source: "emilkowalski/skills",
  },
  {
    name: "reverse-any-video",
    source: "heygen-com/hyperframes",
  },
  {
    name: "review-animations",
    source: "emilkowalski/skills",
  },
  {
    name: "rive-interactive",
    source: "freshtechbro/claudedesignskills",
  },
  {
    name: "scrapling-official",
    source: "D4Vinci/Scrapling",
  },
  {
    name: "slack-gif-creator",
    source: "anthropics/skills",
  },
  {
    name: "slideshow",
    source: "heygen-com/hyperframes",
  },
  {
    name: "strony-www",
    source: "adrianmikigo-cloud/01",
  },
  {
    name: "style-sampling",
    source: "heygen-com/hyperframes",
  },
  {
    name: "svg-animations",
    source: "supermemoryai/skills",
  },
  {
    name: "threejs-webgl",
    source: "freshtechbro/claudedesignskills",
  },
  {
    name: "ui-ux-pro-max",
    source: "nextlevelbuilder/ui-ux-pro-max-skill",
  },
  {
    name: "web-deploy",
    source: "adrianmikigo-cloud/01",
  },
  {
    name: "web-quality",
    source: "adrianmikigo-cloud/01",
  },
  {
    name: "write-swift",
    source: "emilkowalski/skills",
  },
  {
    name: "youtube-downloader",
    source: "daymade/claude-code-skills",
  },
];

const CATEGORIES = [
  {
    num: "01",
    name: "Websites",
    folder: "01-WEBSITES",
    section: "websites",
    desc: "Static sites, landing pages, portfolios and business websites.",
  },
  {
    num: "02",
    name: "Web Apps",
    folder: "02-WEB-APPS",
    section: "websites",
    desc: "Interactive web applications, dashboards and online tools.",
  },
  {
    num: "03",
    name: "Animation",
    folder: "03-ANIMATION",
    section: "animation",
    desc: "Anime, 2D/3D animation, motion graphics and character work.",
  },
  {
    num: "04",
    name: "Video Production",
    folder: "04-VIDEO-PRODUCTION",
    section: "video",
    desc: "Editing, compositing, trailers, explainers and social video.",
  },
  {
    num: "05",
    name: "AI Generation",
    folder: "05-AI-GENERATION",
    section: "ai",
    desc: "AI images, video, voice and workflow experiments.",
  },
  {
    num: "06",
    name: "Games",
    folder: "06-GAMES",
    section: "games",
    desc: "Browser games and interactive experiences.",
  },
  {
    num: "07",
    name: "Graphic Design",
    folder: "07-GRAPHIC-DESIGN",
    section: "design",
    desc: "Branding, posters, thumbnails and print-ready graphics.",
  },
  {
    num: "08",
    name: "Audio Studio",
    folder: "08-AUDIO-STUDIO",
    section: "software",
    desc: "Music, sound design, voiceover and audio post-production.",
  },
  {
    num: "09",
    name: "Tools & Software",
    folder: "09-TOOLS-AND-SOFTWARE",
    section: "software",
    desc: "Desktop software, scripts and custom utilities.",
  },
  {
    num: "10",
    name: "Templates",
    folder: "10-TEMPLATES",
    section: "docs",
    desc: "Reusable project templates for every production area.",
  },
  {
    num: "11",
    name: "Assets Library",
    folder: "11-ASSETS-LIBRARY",
    section: "assets",
    desc: "Shared assets, fonts, presets and the 77 Agent Skills.",
  },
  {
    num: "12",
    name: "Client Projects",
    folder: "12-CLIENT-PROJECTS",
    section: "portfolio",
    desc: "Client work — private by default, public only with permission.",
  },
  {
    num: "13",
    name: "Experiments",
    folder: "13-EXPERIMENTS",
    section: "portfolio",
    desc: "Creative experiments and prototypes.",
  },
  {
    num: "14",
    name: "Portfolio",
    folder: "14-PORTFOLIO",
    section: "portfolio",
    desc: "Selected finished work presented to the world.",
  },
  {
    num: "15",
    name: "Documentation",
    folder: "15-DOCUMENTATION",
    section: "docs",
    desc: "Guides, deployment notes and studio handbook.",
  },
];
