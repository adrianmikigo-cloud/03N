import {
  loadContent,
  escapeHtml as e,
  mediaUrl,
  fallback,
} from "./content-loader.js";
import { initGallery } from "./gallery.js";
import { initPlayer } from "./video-player.js";
const $ = (s) => document.querySelector(s);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const image = (src, alt, cls = "", eager = false) =>
  `<img class="${cls}" src="${e(mediaUrl(src))}" alt="${e(alt)}" loading="${eager ? "eager" : "lazy"}" decoding="async">`;
const label = (n, text) =>
  `<p class="eyebrow"><span>${n}</span> ${e(text)}</p>`;
function render(c, design) {
  const p = c.projects[0];
  const nav = c.nav
    .map((n) => `<a href="#${e(n.target)}">${e(n.label)}</a>`)
    .join("");
  const brand = `<a class="brand" href="#home"><span class="brand-mark" aria-hidden="true">N<span>↗</span></span><span>${e(c.site.brand)}<small>${e(c.site.brandSuffix)}</small></span></a>`;
  $("#app").innerHTML = `
  <a class="skip" href="#portfolio">${e(c.ui.skip)}</a>
  <header class="header">${brand}<nav aria-label="${e(c.site.title)}">${nav}</nav><div class="header-actions"><button class="design-trigger" type="button" data-open-design><span aria-hidden="true">◈</span> ${e(c.ui.designButton)}</button><button id="menu-button" type="button" aria-label="${e(c.ui.menu)}" aria-expanded="false" aria-controls="mobile-nav">☰</button></div></header>
  <nav id="mobile-nav" hidden>${nav}</nav>
  <main>
  <section id="home" class="hero" aria-labelledby="hero-title">
    <div class="hero-media">${image(c.hero.image, c.hero.imageAlt, "hero-still", true)}${c.hero.backgroundVideo ? `<video id="hero-film" muted loop playsinline preload="none" poster="${e(mediaUrl(c.hero.image))}" aria-hidden="true" tabindex="-1"><source data-src="${e(mediaUrl(c.hero.backgroundVideo))}" type="video/mp4"></video>` : ""}</div><div class="hero-veil"></div><div class="grain" aria-hidden="true"></div><div class="particles" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<i style="--i:${i}"></i>`).join("")}</div>
    <div class="hero-content">${label("01", c.hero.eyebrow)}<p class="hero-chapter">${e(c.hero.chapter)}</p><h1 id="hero-title">${c.hero.headline
      .split(" ")
      .map((w) => `<span>${e(w)}</span>`)
      .join(
        " ",
      )}</h1><p class="hero-description">${e(c.hero.description)}</p><div class="hero-buttons"><button class="button solid" type="button" data-video="${e(c.hero.videoId)}"><span aria-hidden="true">▷</span> ${e(c.hero.primaryButton)}</button><a class="button outline" href="#series">${e(c.hero.secondaryButton)} <span>↗</span></a></div></div>
    <span class="hero-side">${e(c.hero.sideNote)}</span><div class="hero-bottom"><a class="scroll-link" href="#series"><span>↓</span> ${e(c.hero.scroll)}</a><span class="hero-coordinate">N / 001</span>${c.hero.backgroundVideo ? `<button type="button" id="background-toggle" aria-label="${e(c.hero.backgroundPlayLabel)}">▶</button>` : ""}</div>
  </section>
  <section id="series" class="section feature reveal" aria-labelledby="series-title"><div class="feature-art">${image(p.image, p.imageAlt)}<span class="frame-number">N / 001</span></div><div class="feature-copy">${label("02", p.eyebrow)}<span class="production">● ${e(p.status)}</span><h2 id="series-title">${e(p.title)}</h2><p>${e(p.description)}</p><div class="metadata">${p.metadata.map((m) => `<span>${e(m)}</span>`).join("")}</div><p class="genre">${e(p.genre)}</p><div class="feature-actions">${p.trailerVideoId ? `<button class="button solid" data-video="${e(p.trailerVideoId)}">${e(p.trailerLabel)}</button>` : `<span class="unavailable">${e(p.trailerLabel)}</span>`}<a class="text-link" href="#episodes">${e(p.exploreLabel)} ↗</a></div><small class="source-note">${e(p.note)}</small></div></section>
  <section id="portfolio" class="section portfolio" aria-labelledby="portfolio-title"><div class="section-intro reveal"><div>${label("03", c.gallery.eyebrow)}<h2 id="portfolio-title">${e(c.gallery.title)}</h2></div><p>${e(c.gallery.description)}</p></div><div class="filter-bar"><div id="film-filters" class="filters" role="group" aria-label="${e(c.gallery.title)}"></div><span id="film-count" aria-live="polite"></span></div><div id="film-grid" class="film-grid"></div></section>
  <section id="characters" class="section characters" aria-labelledby="characters-title"><div class="section-intro reveal"><div>${label("04", c.characterSection.eyebrow)}<h2 id="characters-title">${e(c.characterSection.title)}</h2></div><p>${e(c.characterSection.description)}</p></div><div class="character-grid">${c.characters.map((ch, i) => `<article class="character-card reveal"><div class="character-art">${image(ch.image, ch.alt)}<span class="character-index">0${i + 1}</span></div><div class="character-copy"><span class="eyebrow">${e(ch.role)}</span><h3>${e(ch.name)}</h3><p>${e(ch.description)}</p></div></article>`).join("")}</div></section>
  <section id="episodes" class="section episodes" aria-labelledby="episodes-title"><div class="section-intro reveal"><div>${label("05", c.episodeSection.eyebrow)}<h2 id="episodes-title">${e(c.episodeSection.title)}</h2></div><p>${e(c.episodeSection.description)}</p></div><div class="episode-grid">${c.episodes.length ? c.episodes.map((ep) => `<article class="episode-card reveal">${ep.image ? image(ep.image, ep.title) : `<div class="episode-placeholder">${e(c.ui.placeholder)}</div>`}<span class="eyebrow">${e(c.ui.episodeNumber)} ${e(ep.number)}</span><h3>${e(ep.title)}</h3><p>${e(ep.description)}</p>${ep.videoId && c.videos.some((v) => v.id === ep.videoId) ? `<button class="button outline" data-video="${e(ep.videoId)}">${e(c.episodeSection.watchLabel)}</button>` : `<span class="production">${e(c.episodeSection.productionLabel)}</span>`}</article>`).join("") : `<div class="episode-pending reveal"><span class="pending-symbol" aria-hidden="true">◈</span><div><span class="production">${e(c.episodeSection.emptyTitle)}</span><h3>${e(c.episodeSection.emptyDescription)}</h3></div></div>`}</div></section>
  <section id="about" class="section about reveal" aria-labelledby="about-title"><div class="about-copy">${label("06", c.about.eyebrow)}<h2 id="about-title">${e(c.about.title).replace(/\n/g, "<br>")}</h2><p>${e(c.about.description)}</p><small>${e(c.about.signature)}</small></div><div class="about-art">${image(c.about.image, c.about.alt)}</div></section>
  </main><footer class="footer"><div class="footer-top"><div>${brand}<p>${e(c.footer.description)}</p></div><nav>${nav}</nav><div class="contact"><span class="eyebrow">${e(c.footer.contactTitle)}</span>${c.footer.contactUrl ? `<a href="${e(mediaUrl(c.footer.contactUrl))}">${e(c.footer.contactText)}</a>` : `<p>${e(c.footer.contactText)}</p>`}</div></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} ${e(c.footer.copyright)}</span><a href="${e(mediaUrl(c.footer.workspaceUrl))}">${e(c.footer.workspace)} ↗</a><a href="#home">${e(c.footer.backTop)}</a></div></footer>
  <dialog id="film-dialog" class="film-dialog" aria-labelledby="film-title"><button class="dialog-close" type="button" data-close-film aria-label="${e(c.ui.videoClose)}">× <span>${e(c.ui.close)}</span></button><video controls playsinline preload="none"></video><div class="film-caption"><h2 id="film-title"></h2><p class="film-description"></p><p role="status"></p></div></dialog>
  <dialog id="design-dialog" class="design-dialog" aria-labelledby="design-title"><button class="dialog-close" type="button" data-close-design aria-label="${e(c.ui.settingsClose)}">× <span>${e(c.ui.close)}</span></button><p class="eyebrow">${e(c.ui.designEyebrow)}</p><h2 id="design-title">${e(c.ui.designTitle)}</h2><p class="design-hint">${e(c.ui.designHint)}</p><h3 class="eyebrow">${e(c.ui.layoutLabel)}</h3><div class="layout-options">${design.layouts.map((l) => `<button type="button" data-layout-choice="${e(l.id)}" aria-pressed="false"><span class="layout-mini mini-${e(l.id)}" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><strong>${e(l.name)}</strong><small>${e(l.description)}</small></button>`).join("")}</div><h3 class="eyebrow">${e(c.ui.colorLabel)}</h3><div class="theme-options">${design.themes
    .map(
      (t) =>
        `<button type="button" data-theme-choice="${e(t.id)}" aria-pressed="false"><span class="swatches" aria-hidden="true">${Object.values(
          t.colors,
        )
          .slice(0, 6)
          .map((color) => `<i style="background:${e(color)}"></i>`)
          .join("")}</span><strong>${e(t.name)}</strong></button>`,
    )
    .join(
      "",
    )}</div><div class="design-controls"><button type="button" class="button outline" data-live-preview>${e(c.ui.livePreview)}</button><button type="button" class="text-link" data-reset>${e(c.ui.resetDesign)}</button><button type="button" class="button solid" data-save>${e(c.ui.saveDesign)}</button></div><p id="design-status" role="status"></p></dialog>`;
}
function initDesign(c, config) {
  const dialog = $("#design-dialog");
  const key = "natan-anime-design-v1";
  let state = { layout: config.defaultLayout, theme: config.defaultTheme };
  let storage = true;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved) state = { ...state, ...saved };
  } catch {
    storage = false;
  }
  if (!config.layouts.some((l) => l.id === state.layout))
    state.layout = config.defaultLayout;
  if (!config.themes.some((t) => t.id === state.theme))
    state.theme = config.defaultTheme;
  function apply(persist = true) {
    const theme = config.themes.find((t) => t.id === state.theme);
    document.documentElement.dataset.layout = state.layout;
    document.documentElement.dataset.theme = state.theme;
    for (const [name, value] of Object.entries(theme.colors)) {
      if (/^#[\da-f]{6}$/i.test(value))
        document.documentElement.style.setProperty("--" + name, value);
    }
    $('meta[name="theme-color"]').content = theme.colors.bg;
    dialog
      .querySelectorAll("[data-layout-choice]")
      .forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          String(b.dataset.layoutChoice === state.layout),
        ),
      );
    dialog
      .querySelectorAll("[data-theme-choice]")
      .forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          String(b.dataset.themeChoice === state.theme),
        ),
      );
    if (persist) {
      try {
        localStorage.setItem(key, JSON.stringify(state));
        storage = true;
      } catch {
        storage = false;
      }
    }
    $("#design-status").textContent = storage ? "" : c.ui.storageUnavailable;
  }
  document.querySelectorAll("[data-open-design]").forEach((b) =>
    b.addEventListener("click", () => {
      dialog.showModal();
      document.body.classList.add("overlay-open");
    }),
  );
  const close = () => dialog.close();
  dialog.querySelector("[data-close-design]").addEventListener("click", close);
  dialog.addEventListener("close", () =>
    document.body.classList.remove("overlay-open"),
  );
  dialog.addEventListener("click", (event) => {
    const layout = event.target.closest("[data-layout-choice]");
    const theme = event.target.closest("[data-theme-choice]");
    if (layout) {
      state.layout = layout.dataset.layoutChoice;
      apply();
    }
    if (theme) {
      state.theme = theme.dataset.themeChoice;
      apply();
    }
    if (event.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (
        event.clientX < r.left ||
        event.clientX > r.right ||
        event.clientY < r.top ||
        event.clientY > r.bottom
      )
        close();
    }
  });
  dialog.querySelector("[data-live-preview]").addEventListener("click", () => {
    close();
    window.scrollTo({
      top: 0,
      behavior: reduced.matches ? "instant" : "smooth",
    });
  });
  dialog.querySelector("[data-reset]").addEventListener("click", () => {
    state = { layout: config.defaultLayout, theme: config.defaultTheme };
    apply();
    $("#design-status").textContent = storage
      ? c.ui.resetDone
      : c.ui.storageUnavailable;
  });
  dialog.querySelector("[data-save]").addEventListener("click", () => {
    apply();
    $("#design-status").textContent = storage
      ? c.ui.saved
      : c.ui.storageUnavailable;
  });
  apply(false);
}
function initAtmosphere(c) {
  const film = $("#hero-film");
  const toggle = $("#background-toggle");
  if (film) {
    film.muted = true;
    const start = () => {
      if (reduced.matches || navigator.connection?.saveData) return;
      const s = film.querySelector("source");
      if (!s.src) {
        s.src = s.dataset.src;
        film.load();
      }
      film.play().catch(() => {});
    };
    const sync = () => {
      toggle.textContent = film.paused ? "▶" : "Ⅱ";
      toggle.setAttribute(
        "aria-label",
        film.paused ? c.hero.backgroundPlayLabel : c.hero.backgroundLabel,
      );
    };
    film.addEventListener("play", sync);
    film.addEventListener("pause", sync);
    toggle.addEventListener("click", () => {
      if (!film.paused) {
        film.pause();
      } else {
        const s = film.querySelector("source");
        if (!s.src) {
          s.src = s.dataset.src;
          film.load();
        }
        film.play().catch(() => {});
      }
    });
    start();
    reduced.addEventListener("change", () => {
      if (reduced.matches) film.pause();
    });
    new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) film.pause();
      },
      { threshold: 0.05 },
    ).observe($("#home"));
  }
  let pending = false;
  window.addEventListener(
    "scroll",
    () => {
      if (reduced.matches || pending) return;
      pending = true;
      requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, window.innerHeight);
        $(".hero-media")?.style.setProperty("--parallax", `${y * 0.14}px`);
        $(".header").classList.toggle("scrolled", window.scrollY > 30);
        pending = false;
      });
    },
    { passive: true },
  );
}
async function boot() {
  try {
    const { content: c, design } = await loadContent();
    document.title = c.site.title;
    document.documentElement.lang = c.site.language || "en";
    $('meta[name="description"]').content = c.site.description;
    render(c, design);
    $("#boot").remove();
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.06 },
    );
    const reveal = () =>
      document
        .querySelectorAll(".reveal:not(.visible)")
        .forEach((el) => observer.observe(el));
    document.documentElement.classList.add("motion-ready");
    initGallery(c, reveal);
    initPlayer(c);
    initDesign(c, design);
    initAtmosphere(c);
    reveal();
    const menu = $("#menu-button");
    const nav = $("#mobile-nav");
    const closeMenu = () => {
      nav.hidden = true;
      menu.setAttribute("aria-expanded", "false");
    };
    menu.addEventListener("click", () => {
      nav.hidden = !nav.hidden;
      menu.setAttribute("aria-expanded", String(!nav.hidden));
    });
    nav.addEventListener("click", (ev) => {
      if (ev.target.closest("a")) closeMenu();
    });
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") closeMenu();
    });
    document.addEventListener("click", (ev) => {
      if (
        !ev.target.closest("#mobile-nav") &&
        !ev.target.closest("#menu-button")
      )
        closeMenu();
    });
    // Clear, accessible fallback for a missing image; no silent broken-image icons.
    document.addEventListener(
      "error",
      (ev) => {
        if (ev.target instanceof HTMLImageElement) {
          const node = document.createElement("span");
          node.className = "missing-art";
          node.textContent = c.ui.mediaMissing;
          ev.target.replaceWith(node);
        }
      },
      true,
    );
  } catch (error) {
    console.error("Portfolio initialization:", error);
    fallback();
  }
}
boot();
