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
    )}</section>${heading("Creative workspaces <span>Find your flow</span>", "#docs", "All 15 directories ↗")}<section class="area-grid" aria-label="Production areas">${CATEGORIES.filter(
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
      "A clean slate",
      "No fictional client work. Your next project belongs here.",
    ],
  ]
    .map(
      ([t, d]) =>
        `<div class="activity-row"><span class="activity-dot"></span><div><strong>${t}</strong><small>${d}</small></div></div>`,
    )
    .join(
      "",
    )}<a class="text-link" href="#docs">Read the studio handbook ↗</a></div></section></div>${shotsGallerySection()}`;
}
function filters(categories) {
  return `<div class="filters"><input type="search" id="project-search" placeholder="Search projects…" aria-label="Search projects"><select id="category-filter" aria-label="Filter category"><option value="">All categories</option>${categories.map((c) => `<option>${esc(c)}</option>`).join("")}</select><select id="status-filter" aria-label="Filter status"><option value="">All statuses</option>${["In Progress", "Completed", "Planned", "Experiment"].map((c) => `<option>${c}</option>`).join("")}</select></div><div class="result-count" id="result-count" aria-live="polite"></div><div id="project-results" class="project-grid"></div>`;
}
function projectArea(id) {
  const cats = CATEGORIES.filter((c) => c.section === id);
  return `<div class="notice">${cats.map((c) => external(tree(c.folder), c.folder)).join(" &nbsp; · &nbsp; ")}</div>${filters(cats.map((c) => c.name))}${id === "animation" ? shotsGallerySection() : ""}${id === "portfolio" ? '<p class="small">Only mark a project Completed after delivery. Client work must be cleared for public release.</p>' : ""}`;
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
  else if (key === "dashboard") bindShotsGallery();
  else if (!["dashboard", "docs"].includes(key)) {
    bindProjects(key);
    if (key === "animation") bindShotsGallery();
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
