/* ============================================================
   NATAN STUDIO ANIME — content loader
   Loads content/content.json + content/design-config.json.
   If loading fails (e.g. opened via file://), a built-in
   fallback copy is used so the page never renders blank.
   ============================================================ */
(function () {
  "use strict";

  var FALLBACK_CONTENT = {
    site: { title: "NATAN STUDIO ANIME", subtitle: "Original stories. Cinematic worlds. Extraordinary characters.", tagline: "Independent anime production studio", language: "en" },
    page: { sectionOrder: ["home", "featured", "videos", "characters", "episodes", "about"] },
    navigation: [
      { label: "HOME", href: "#home" }, { label: "FEATURED", href: "#featured" },
      { label: "VIDEOS", href: "#videos" }, { label: "CHARACTERS", href: "#characters" },
      { label: "EPISODES", href: "#episodes" }, { label: "ABOUT", href: "#about" }, { label: "50 SHOTS", href: "shots/" }, { label: "SERIES", href: "series/natan-the-hidden-warrior/" }
    ],
    hero: {
      headline: "ENTER THE WORLD OF ANIME",
      description: "Original stories. Cinematic worlds. Extraordinary characters.",
      primaryButton: "WATCH THE ANIME", secondaryButton: "EXPLORE PROJECTS", scrollHint: "SCROLL",
      backgroundVideo: "../../03-ANIMATION/NatanAnime001/Cinematic_anime_animation_featuring_this_197c8fde.mp4",
      backgroundPoster: "../../03-ANIMATION/NatanAnime001/Anime%20Character%20Reference%20Sheet(1).png"
    },
    featured: {
      kicker: "FEATURED ANIME", title: "NATAN: THE HIDDEN WARRIOR",
      description: "A mysterious warrior walks the city in secret — until the day his mask falls and the hidden war begins. Original anime created with Google Flow.",
      episodesLabel: "EPISODES", episodesValue: "IN PRODUCTION",
      genreLabel: "GENRE", genreValue: "Action / Adventure",
      productionLabel: "PRODUCTION", productionValue: "Google Flow · AI-powered animation",
      trailerButton: "WATCH TRAILER", seriesButton: "EXPLORE SERIES",
      trailerVideoId: "cinematic-showcase",
      keyVisual: "../../03-ANIMATION/NatanAnime001/Anime%20Character%20Reference%20Sheet(1).png"
    },
    videoCategories: [
      { id: "all", label: "ALL VIDEOS" }, { id: "trailers", label: "TRAILERS" },
      { id: "episodes", label: "EPISODES" }, { id: "action-scenes", label: "ACTION SCENES" },
      { id: "character-scenes", label: "CHARACTER SCENES" },
      { id: "cinematic-moments", label: "CINEMATIC MOMENTS" },
      { id: "behind-the-scenes", label: "BEHIND THE SCENES" }
    ],
    videosSection: { kicker: "VIDEO PORTFOLIO", title: "GOOGLE FLOW ANIMATIONS", description: "Cinematic anime scenes, trailers and character moments — created with Google Flow.", emptyMessage: "Coming soon — new videos are in production." },
    videos: [
      { id: "cinematic-showcase", title: "Cinematic Anime Showcase", description: "A cinematic anime animation — the official showcase of NATAN: THE HIDDEN WARRIOR.", category: "cinematic-moments", trailer: true, src: "../../03-ANIMATION/NatanAnime001/Cinematic_anime_animation_featuring_this_197c8fde.mp4", poster: "../../03-ANIMATION/NatanAnime001/Anime%20Character%20Reference%20Sheet(1).png" },
      { id: "masked-warrior", title: "Masked Warrior Removes Face Mask", description: "The masked warrior removes his face mask — a key character moment from the series.", category: "character-scenes", trailer: false, src: "../../03-ANIMATION/NatanAnime001/Masked_warrior_removes_face_mask_53e763e3.mp4", poster: "../../03-ANIMATION/NatanAnime001/Anime%20Character%20Reference%20Sheet(1).png" },
      { id: "natan-discovered", title: "Natan Discovered by Mysterious Ones", description: "Natan is discovered by mysterious figures — the tension rises.", category: "action-scenes", trailer: false, src: "../../03-ANIMATION/NatanAnime001/Natan_discovered_by_mysterious_o%E2%80%A6_1ab20a85.mp4", poster: "../../03-ANIMATION/NatanAnime001/Anime%20Character%20Reference%20Sheet(1).png" },
      { id: "natan-bedroom", title: "Natan Sitting in Bedroom", description: "A quiet character scene — Natan in his bedroom, before the storm.", category: "character-scenes", trailer: false, src: "../../03-ANIMATION/NatanAnime001/Natan_sitting_in_bedroom_452ed965.mp4", poster: "../../03-ANIMATION/NatanAnime001/Anime%20Character%20Reference%20Sheet(1).png" },
      { id: "warrior-rescue", title: "Warrior Rescuing Civilian in City", description: "The warrior rescues a civilian in the city — action scene from the hidden war.", category: "action-scenes", trailer: false, src: "../../03-ANIMATION/NatanAnime001/Warrior_rescuing_civilian_in_city_fd2bb9f5.mp4", poster: "../../03-ANIMATION/NatanAnime001/Anime%20Character%20Reference%20Sheet(1).png" }
    ],
    charactersSection: { kicker: "CHARACTER SHOWCASE", title: "MEET THE CHARACTERS", description: "Heroes of the hidden war." },
    characters: [
      { id: "natan", name: "Natan", role: "Main protagonist", description: "The hidden warrior. His character reference sheet comes straight from the production files of NatanAnime001.", image: "../../03-ANIMATION/NatanAnime001/Anime%20Character%20Reference%20Sheet(1).png", imageAlt: "Natan — character reference sheet" },
      { id: "masked-warrior", name: "The Masked Warrior", role: "Mysterious figure", description: "Seen in the footage removing his face mask. His true identity is one of the series' central mysteries.", image: "../../03-ANIMATION/NatanAnime001/Masked_warrior_removes_face_mask_53e763e3.mp4", imageAlt: "The Masked Warrior — video still" },
      { id: "new-character", name: "New Character", role: "IN DEVELOPMENT", description: "A new character is being designed for the series. Artwork coming soon.", image: "assets/images/placeholder.svg", imageAlt: "Placeholder — new character artwork coming soon" }
    ],
    episodesSection: { kicker: "EPISODES", title: "THE SERIES", description: "Episode artwork and full episodes are in production." },
    episodes: [
      { id: "ep-01", number: "01", title: "The Hidden Warrior", status: "IN PRODUCTION", description: "The warrior behind the mask. First episode of NATAN: THE HIDDEN WARRIOR.", artwork: "../../03-ANIMATION/NatanAnime001/Masked_warrior_removes_face_mask_53e763e3.mp4", videoId: "masked-warrior", watchLabel: "WATCH SCENE" },
      { id: "ep-02", number: "02", title: "Discovered", status: "IN PRODUCTION", description: "Natan is discovered by mysterious figures. The hidden war begins.", artwork: "../../03-ANIMATION/NatanAnime001/Natan_discovered_by_mysterious_o%E2%80%A6_1ab20a85.mp4", videoId: "natan-discovered", watchLabel: "WATCH SCENE" },
      { id: "ep-03", number: "03", title: "The Rescue", status: "IN PRODUCTION", description: "A civilian in danger. The warrior strikes in the heart of the city.", artwork: "../../03-ANIMATION/NatanAnime001/Warrior_rescuing_civilian_in_city_fd2bb9f5.mp4", videoId: "warrior-rescue", watchLabel: "WATCH SCENE" }
    ],
    about: { kicker: "ABOUT NATAN STUDIO", title: "ABOUT NATAN STUDIO", description: "NATAN STUDIO ANIME is an independent creative studio focused on original anime stories, cinematic animation, character design and AI-powered visual production." },
    footer: {
      logoText: "NATAN STUDIO ANIME", tagline: "Original stories. Cinematic worlds. Extraordinary characters.",
      portfolioTitle: "PORTFOLIO",
      portfolioLinks: [{ label: "Videos", href: "#videos" }, { label: "Characters", href: "#characters" }, { label: "Episodes", href: "#episodes" }],
      projectsTitle: "ANIME PROJECTS",
      projectsLinks: [{ label: "NATAN: THE HIDDEN WARRIOR", href: "#featured" }, { label: "50 SHOT CINEMATIC GALLERY", href: "shots/" }, { label: "SEASON 1 — series & screenplays", href: "series/natan-the-hidden-warrior/" }],
      contactTitle: "CONTACT", contactEmail: "studio@natanstudio.anime",
      contactNote: "For collaboration and business inquiries.",
      copyright: "© NATAN STUDIO ANIME. All rights reserved."
    }
  };

  var FALLBACK_DESIGN = {
    defaultLayout: "cinematic-movie",
    defaultTheme: "midnight-blue",
    layouts: [
      { id: "cinematic-movie", name: "CINEMATIC MOVIE", description: "Full-screen film experience, letterbox bars, huge movie-poster typography." },
      { id: "anime-studio", name: "ANIME STUDIO", description: "Classic production-studio layout: featured project, grids, character cards." },
      { id: "dark-neon", name: "DARK NEON", description: "Futuristic HUD interface, neon frames, scanlines and glowing corners." },
      { id: "manga-experience", name: "MANGA EXPERIENCE", description: "Comic panels, thick ink borders, halftone dots and dynamic typography." },
      { id: "video-showcase", name: "VIDEO SHOWCASE", description: "Video-first portfolio: giant hero video and horizontal cinematic rails." },
      { id: "minimal-premium", name: "MINIMAL PREMIUM", description: "Elegant restraint: generous space, thin type, quiet transitions." },
      { id: "immersive-story", name: "IMMERSIVE STORY", description: "The series told as chapters — full-screen scenes with chapter numbers." },
      { id: "creative-grid", name: "CREATIVE GRID", description: "Asymmetric masonry composition with oversized visual cards." }
    ],
    themes: [
      { id: "midnight-blue", name: "MIDNIGHT BLUE", description: "Deep navy, electric blue and cyan.", colors: { background: "#05070f", surface: "#0d1428", text: "#e8eefc", accent: "#4da3ff", accent2: "#22d3ee" } },
      { id: "neon-purple", name: "NEON PURPLE", description: "Deep purple, violet and magenta.", colors: { background: "#0a0512", surface: "#1a0b2e", text: "#f3e8ff", accent: "#a855f7", accent2: "#ec4899" } },
      { id: "blood-red", name: "BLOOD RED", description: "Black, crimson and bright red.", colors: { background: "#0d0305", surface: "#22060c", text: "#ffe9e9", accent: "#ef4444", accent2: "#ff7a59" } },
      { id: "cyber-cyan", name: "CYBER CYAN", description: "Graphite, turquoise and electric cyan.", colors: { background: "#04090a", surface: "#0a1a1c", text: "#e6fffb", accent: "#22d3ee", accent2: "#2dd4bf" } },
      { id: "japanese-sunset", name: "JAPANESE SUNSET", description: "Charcoal, orange, red and warm gold.", colors: { background: "#0f0805", surface: "#241209", text: "#fff3e0", accent: "#f97316", accent2: "#fbbf24" } },
      { id: "pure-monochrome", name: "PURE MONOCHROME", description: "Black, white, grey and silver.", colors: { background: "#0a0a0a", surface: "#171717", text: "#f5f5f5", accent: "#ffffff", accent2: "#a3a3a3" } }
    ]
  };

  function fetchJSON(url) {
    return fetch(url, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status + " for " + url);
      return r.json();
    });
  }

  function loadAll() {
    var usedFallback = false;

    // Draft/preview mode: index.html?draft=1 renders the working copy
    // saved by admin.html in this browser's localStorage.
    var draftMode = /[?&]draft=1/.test(window.location.search);
    if (draftMode) {
      try {
        var draftRaw = window.localStorage.getItem("natan-studio-draft-content");
        if (draftRaw) {
          var draftContent = JSON.parse(draftRaw);
          return fetchJSON("content/design-config.json")
            .catch(function () { return FALLBACK_DESIGN; })
            .then(function (cfg) {
              return { content: draftContent, design: cfg, usedFallback: false, draft: true };
            });
        }
      } catch (e) { /* fall through to the normal load */ }
    }

    return Promise.all([
      fetchJSON("content/content.json").catch(function () { usedFallback = true; return FALLBACK_CONTENT; }),
      fetchJSON("content/design-config.json").catch(function () { usedFallback = true; return FALLBACK_DESIGN; })
    ]).then(function (results) {
      return { content: results[0], design: results[1], usedFallback: usedFallback };
    });
  }

  window.ContentLoader = { loadAll: loadAll, FALLBACK_CONTENT: FALLBACK_CONTENT, FALLBACK_DESIGN: FALLBACK_DESIGN };
})();
