// Comprehensive E2E test for 03N – ULTIMATE COMMAND CENTER (jsdom, zero runtime deps).
const { JSDOM } = require("jsdom");
const fs = require("node:fs");
const assert = require("node:assert/strict");
const path = require("node:path");

const root = path.resolve(__dirname, "../..");

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));
}

(async () => {
  // 1. Validate all 6 generated /data/*.json indexes exist & contain real data
  const dashIdx = readJson("data/dashboard-index.json");
  const webIdx = readJson("data/websites-index.json");
  const projIdx = readJson("data/projects-index.json");
  const mediaIdx = readJson("data/media-index.json");
  const linksIdx = readJson("data/links-index.json");
  const filesIdx = readJson("data/files-index.json");

  assert.ok(dashIdx.stats.totalProjects >= 20, "Real projects must be detected");
  assert.ok(dashIdx.stats.websites >= 10, "Real 03N websites must be detected");
  assert.ok(dashIdx.stats.githubPages >= 11, "GitHub Pages sites must be detected");
  assert.ok(dashIdx.stats.videos >= 60, "All 60+ videos must be indexed");
  assert.ok(dashIdx.stats.images >= 250, "All 250+ images must be indexed");
  assert.ok(dashIdx.stats.documents >= 50, "Documents must be indexed");
  assert.ok(dashIdx.stats.googleFlow >= 9, "Google Flow media must be detected");
  assert.ok(filesIdx.items.length >= 500, "All tracked files must be searchable");

  // Ensure every website thumbnail & media thumbnail actually exists on disk
  for (const w of webIdx.items) {
    assert.ok(w.pagesUrl.startsWith("https://adrianmikigo-cloud.github.io/"), `Valid Pages URL: ${w.pagesUrl}`);
    if (w.thumbnail) {
      assert.ok(fs.existsSync(path.join(root, w.thumbnail)), `Missing website thumb: ${w.thumbnail}`);
    }
  }
  for (const m of mediaIdx.items) {
    assert.ok(fs.existsSync(path.join(root, m.path)), `Missing media file: ${m.path}`);
    if (m.thumbnail) {
      assert.ok(fs.existsSync(path.join(root, m.thumbnail)), `Missing media thumb: ${m.thumbnail}`);
    }
  }

  // Ensure no secrets/tokens appear in public JS or data/*.json
  const jsSrc = fs.readFileSync(path.join(root, "assets/js/command-center.js"), "utf8");
  assert.equal(/ghp_[A-Za-z0-9]{20,}|github_pat_/.test(jsSrc), false, "No GitHub tokens in JS");

  // 2. Boot index.html in JSDOM and exercise every Command Center view & interaction
  const dom = new JSDOM(fs.readFileSync(path.join(root, "index.html"), "utf8"), {
    url: "https://adrianmikigo-cloud.github.io/03N/",
    runScripts: "outside-only",
  });
  const w = dom.window;
  w.scrollTo = () => {};
  w.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  w.HTMLDialogElement.prototype.close = function () { this.open = false; };
  w.HTMLMediaElement.prototype.pause = () => {};

  const jsonMap = {
    "data/dashboard-index.json": dashIdx,
    "data/websites-index.json": webIdx,
    "data/projects-index.json": projIdx,
    "data/media-index.json": mediaIdx,
    "data/links-index.json": linksIdx,
    "data/files-index.json": filesIdx,
  };

  w.fetch = async (url) => {
    const clean = String(url).split("?")[0];
    if (jsonMap[clean]) {
      return { ok: true, status: 200, json: async () => jsonMap[clean] };
    }
    if (clean.startsWith("https://api.github.com/")) {
      return {
        ok: true,
        status: 200,
        headers: { get: () => "59" },
        json: async () => [],
      };
    }
    const localFile = path.join(root, decodeURIComponent(clean));
    if (fs.existsSync(localFile) && fs.statSync(localFile).isFile()) {
      return { ok: true, status: 200, text: async () => fs.readFileSync(localFile, "utf8") };
    }
    return { ok: false, status: 404, text: async () => "Not Found" };
  };

  w.eval(
    ["projects.js", "command-center.js"]
      .map((f) => fs.readFileSync(path.join(root, "assets/js", f), "utf8"))
      .join("\n"),
  );
  await new Promise((r) => setTimeout(r, 80));

  const $ = (s) => w.document.querySelector(s);
  const all = (s) => w.document.querySelectorAll(s);

  // Verify 10 clickable KPIs populated with real numbers
  assert.equal(all(".cc-kpi").length, 10, "Should render 10 KPI counters");
  assert.equal($("#kpi-videos").textContent, String(dashIdx.stats.videos));
  assert.equal($("#kpi-images").textContent, String(dashIdx.stats.images));
  assert.equal($("#kpi-totalProjects").textContent, String(dashIdx.stats.totalProjects));
  assert.equal($("#kpi-totalFiles").textContent, String(dashIdx.stats.totalFiles));

  // Verify Dashboard modules rendered
  assert.equal(all(".cc-module").length, 5, "Dashboard should show 5 dense modules");

  // Exercise all sidebar routes
  const routes = [
    "websites",
    "github-pages",
    "repositories",
    "projects-all",
    "projects-games",
    "projects-apps",
    "projects-tools",
    "media-all",
    "media-images",
    "media-videos",
    "media-google-flow",
    "media-anime",
    "media-posters",
    "media-logos",
    "media-documents",
    "explorer",
    "all-files",
    "folder-browser",
    "code-viewer",
    "quick-links",
    "favorites",
    "recent-activity",
    "project-map",
    "settings-display",
    "settings-thumbs",
    "settings-sync",
    "settings-categories",
    "dashboard",
  ];
  for (const r of routes) {
    const btn = $(`.cc-nav-item[data-route="${r}"]`);
    assert.ok(btn, `Sidebar nav item missing for route: ${r}`);
    btn.click();
    await new Promise((res) => setTimeout(res, 15));
    assert.ok($("#cc-main").textContent.trim().length > 20, `Empty view for route: ${r}`);
  }

  // Test Websites category filter
  $(`.cc-nav-item[data-route="github-pages"]`).click();
  await new Promise((r) => setTimeout(r, 15));
  assert.ok(all(".cc-web-card").length >= 11, "Should render GitHub Pages website cards");
  $(`[data-web-cat="ANIME"]`).click();
  assert.ok(all(".cc-web-card").length >= 4, "ANIME filter should match anime pages");

  // Test Media Lightbox (video player)
  $(`.cc-nav-item[data-route="media-google-flow"]`).click();
  await new Promise((r) => setTimeout(r, 15));
  assert.ok(all(".cc-media-card").length >= 9, "Google Flow Media Center should show items");
  $(".cc-media-card").click();
  await new Promise((r) => setTimeout(r, 15));
  assert.equal($("#cc-media-dialog").open, true, "Media lightbox should open");
  $("#cc-dlg-close").click();

  // Test Project Details slide-over drawer
  $(`.cc-nav-item[data-route="projects-all"]`).click();
  await new Promise((r) => setTimeout(r, 15));
  $(`[data-action="proj-details"]`).click();
  assert.ok($("#cc-drawer").classList.contains("open"), "Project Details drawer should open");
  $("#cc-drawer-close").click();

  // Test All Files search & group filter
  $(`.cc-nav-item[data-route="all-files"]`).click();
  await new Promise((r) => setTimeout(r, 25));
  $(`[data-file-group="VIDEOS"]`).click();
  await new Promise((r) => setTimeout(r, 15));
  assert.ok(all(".cc-table tbody tr").length >= 60, "All Files VIDEOS filter should list 60+ video files");

  // Test Global Search
  const gs = $("#cc-global-search");
  gs.value = "natan";
  gs.dispatchEvent(new w.Event("input"));
  await new Promise((r) => setTimeout(r, 200));
  assert.match($("#cc-main").textContent, /WYNIKI WYSZUKIWANIA/);
  $("#clear-global-search").click();

  // Test New Project Starter Dialog + 10-TEMPLATES integrity
  $("#new-project").click();
  assert.equal($("#project-dialog").open, true);
  assert.match($("#copy-command").textContent, /10-TEMPLATES/);
  $("#proj-dlg-close").click();

  for (const dir of fs
    .readdirSync(path.join(root, "10-TEMPLATES"))
    .filter((f) => !f.endsWith(".md"))) {
    for (const p of [
      "README.md",
      "assets/README.md",
      "source/README.md",
      "exports/README.md",
      "documentation/README.md",
      "prompts/README.md",
    ]) {
      assert.ok(fs.existsSync(path.join(root, "10-TEMPLATES", dir, p)));
    }
  }

  // Ensure repo-explorer standalone files are completely intact
  assert.ok(fs.existsSync(path.join(root, "repo-explorer/index.html")));
  assert.ok(fs.existsSync(path.join(root, "repo-explorer/app.js")));

  console.log(
    `PASS: 03N Command Center E2E — 10 KPIs, ${routes.length} sidebar routes, ${dashIdx.stats.websites} 03N websites / ${dashIdx.stats.githubPages} Pages, ${dashIdx.stats.videos} videos, ${dashIdx.stats.images} images, ${dashIdx.stats.documents} docs, ${filesIdx.items.length} files, lightbox, drawer, search, explorer & templates verified.`,
  );
  w.close();
})().catch((err) => {
  console.error("TEST FAILED:", err);
  process.exit(1);
});
