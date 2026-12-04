// Run with jsdom available on NODE_PATH. No runtime website dependencies.
const { JSDOM } = require("jsdom");
const fs = require("node:fs");
const assert = require("node:assert/strict");
const path = require("node:path");
const root = path.resolve(__dirname, "../..");
const dom = new JSDOM(fs.readFileSync(path.join(root, "index.html"), "utf8"), {
  url: "https://example.com/03N/",
  runScripts: "outside-only",
});
const w = dom.window;
w.scrollTo = () => {};
w.HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
w.HTMLDialogElement.prototype.close = function () {
  this.open = false;
};
w.eval(
  ["projects.js", "app.js"]
    .map((file) => fs.readFileSync(path.join(root, "assets/js", file), "utf8"))
    .join("\n"),
);
const $ = (s) => w.document.querySelector(s);
const all = (s) => w.document.querySelectorAll(s);
function route(id) {
  w.location.hash = id;
  w.dispatchEvent(new w.HashChangeEvent("hashchange"));
}
assert.equal(all("nav a").length, 11);
assert.equal(all(".area-card").length, 6);
assert.equal(all(".stat").length, 4);
for (const id of [
  "dashboard",
  "websites",
  "animation",
  "video",
  "ai",
  "games",
  "design",
  "software",
  "assets",
  "portfolio",
  "docs",
]) {
  route(id);
  assert.ok($("#view").textContent.trim());
  assert.equal($('nav a[aria-current="page"]').hash, "#" + id);
}
route("websites");
assert.equal(all(".project-card").length, 2);
$("#project-search").value = "no-such-project";
$("#project-search").dispatchEvent(new w.Event("input"));
assert.equal(all(".project-card").length, 0);
assert.ok($(".empty"));
$("#project-search").value = "natan";
$("#project-search").dispatchEvent(new w.Event("input"));
assert.equal(all(".project-card").length, 2);
$("#status-filter").value = "Completed";
$("#status-filter").dispatchEvent(new w.Event("input"));
assert.equal(all(".project-card").length, 0);
$("#status-filter").value = "In Progress";
$("#status-filter").dispatchEvent(new w.Event("input"));
assert.equal(all(".project-card").length, 2);
$("#category-filter").value = "Web Apps";
$("#category-filter").dispatchEvent(new w.Event("input"));
assert.equal(all(".project-card").length, 0);
route("assets");
assert.equal(all(".skill").length, 77);
$("#skill-search").value = "remotion";
$("#skill-search").dispatchEvent(new w.Event("input"));
assert.ok(all(".skill").length > 5);
assert.ok(all(".skill").length < 77);
route("docs");
assert.equal(all(".doc-card").length, 4);
assert.equal(all(".skill").length, 23);
$("#new-project").click();
assert.ok($("#project-dialog").open);
assert.match($("#copy-command").textContent, /01-WEBSITES/);
$("#template-select").value = "anime";
$("#template-select").dispatchEvent(new w.Event("change"));
assert.match($("#copy-command").textContent, /03-ANIMATION/);
$("#menu").click();
assert.equal($("#menu").getAttribute("aria-expanded"), "true");
w.document.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape" }));
assert.equal($("#menu").getAttribute("aria-expanded"), "false");
route("unknown");
assert.equal($("#crumb").textContent, "Dashboard");
assert.equal(all('a[href*="adrianmikigo-cloud.github.io"]').length, 0);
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
  ])
    assert.ok(fs.existsSync(path.join(root, "10-TEMPLATES", dir, p)));
}
console.log(
  "PASS: 11 routes, 77 skills, search, category/status filters, empty states, starter dialog, menu, fallback route, templates and unverified URL omission.",
);
w.close();
