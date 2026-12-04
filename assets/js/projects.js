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
    name: "NATAN: THE HIDDEN WARRIOR — Portfolio & Season 1",
    category: "Video Production",
    description:
      "Oficjalne portfolio NATAN STUDIO ANIME z prezentacją Sezonu 1 (5 odcinków, screenplay viewer, bible postaci i lokacji, 100 klatek BTS oraz galeria 50 ujęć filmowych).",
    status: "In Progress",
    preview: "NATAN_STUDIO_ANIME/09_THUMBNAILS/SHOT_18_MASTER_WIDE.jpg",
    tech: ["Google Flow", "Anime Production", "Design Studio", "HTML/CSS/JS"],
    folder: "01-WEBSITES/NATAN-STUDIO-ANIME",
    liveUrl: "01-WEBSITES/NATAN-STUDIO-ANIME/",
    githubUrl: "https://github.com/adrianmikigo-cloud/03N/tree/main/01-WEBSITES/NATAN-STUDIO-ANIME",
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
