/* NATAN STUDIO — dependency-free UI, hash routing, reusable renderers. */
"use strict";
const REPO = "https://github.com/adrianmikigo-cloud/03N";
const BRANCH = "arena/07e02b06-03n";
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
  return safe
    ? `<a class="text-link" href="${esc(safe)}" target="_blank" rel="noopener">${esc(label)} ↗</a>`
    : "";
}
function projectCard(p) {
  const preview = safeUrl(p.preview);
  return `<article class="project-card"><div class="project-preview">${preview ? `<img src="${esc(preview)}" alt="${esc(p.name)} preview" loading="lazy">` : '<span class="preview-word">NATAN<br>STUDIO®</span>'}</div><div class="project-body"><div class="project-title"><h3>${esc(p.name)}</h3><span class="status">${esc(p.status)}</span></div><p>${esc(p.description)}</p><div class="tags"><span class="tag">${esc(p.category)}</span>${p.tech.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div><div class="folder">↳ ${esc(p.folder)}</div><div class="project-links">${external(p.githubUrl, "Repository")}${external(p.liveUrl, "Live website")}${!p.liveUrl ? '<span class="small">Not deployed yet</span>' : ""}</div></div></article>`;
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
    )}<a class="text-link" href="#docs">Read the studio handbook ↗</a></div></section></div>`;
}
function filters(categories) {
  return `<div class="filters"><input type="search" id="project-search" placeholder="Search projects…" aria-label="Search projects"><select id="category-filter" aria-label="Filter category"><option value="">All categories</option>${categories.map((c) => `<option>${esc(c)}</option>`).join("")}</select><select id="status-filter" aria-label="Filter status"><option value="">All statuses</option>${["In Progress", "Completed", "Planned", "Experiment"].map((c) => `<option>${c}</option>`).join("")}</select></div><div class="result-count" id="result-count" aria-live="polite"></div><div id="project-results" class="project-grid"></div>`;
}
function projectArea(id) {
  const cats = CATEGORIES.filter((c) => c.section === id);
  return `<div class="notice">${cats.map((c) => external(tree(c.folder), c.folder)).join(" &nbsp; · &nbsp; ")}</div>${filters(cats.map((c) => c.name))}${id === "portfolio" ? '<p class="small">Only mark a project Completed after delivery. Client work must be cleared for public release.</p>' : ""}`;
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
  else if (!["dashboard", "docs"].includes(key)) bindProjects(key);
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
$("#year").textContent = new Date().getFullYear();
window.addEventListener("hashchange", route);
route();
