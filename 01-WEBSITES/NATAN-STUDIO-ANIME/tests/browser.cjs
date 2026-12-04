/* Development-only: npm install --prefix /tmp/anime-test playwright @sparticuz/chromium
 * NODE_PATH=/tmp/anime-test/node_modules node tests/browser.cjs
 * BASE_URL can point at a Pages-compatible static server. CHROMIUM_PATH is optional.
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");
const base =
  process.env.BASE_URL ||
  "http://127.0.0.1:8080/01-WEBSITES/NATAN-STUDIO-ANIME/";
(async () => {
  let options = { headless: true };
  if (process.env.CHROMIUM_PATH)
    options.executablePath = process.env.CHROMIUM_PATH;
  else {
    const binary = await import(require.resolve("@sparticuz/chromium"));
    options = {
      ...options,
      executablePath: await binary.default.executablePath(),
      args: binary.default.args,
    };
  }
  const browser = await chromium.launch(options);
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.goto(base);
  await page.locator("#hero-title").waitFor();
  assert.equal(await page.locator(".film-card").count(), 5);
  const content = await (
    await page.request.get(base + "content/content.json")
  ).json();
  const config = await (
    await page.request.get(base + "content/design-config.json")
  ).json();
  for (const v of content.videos) {
    const response = await page.request.get(new URL(v.src, base).href);
    assert.equal(response.status(), 200, v.src);
  }
  await page.locator("#portfolio").scrollIntoViewIfNeeded();
  await page.waitForFunction(() =>
    [...document.querySelectorAll("#portfolio img")].every(
      (i) => i.complete && i.naturalWidth > 0,
    ),
  );
  await page.locator("[data-open-design]").click();
  assert.equal(await page.locator("[data-layout-choice]").count(), 8);
  assert.equal(await page.locator("[data-theme-choice]").count(), 6);
  let count = 0;
  for (const layout of config.layouts) {
    await page.locator(`[data-layout-choice="${layout.id}"]`).click();
    for (const theme of config.themes) {
      await page.locator(`[data-theme-choice="${theme.id}"]`).click();
      assert.equal(
        await page.locator("html").getAttribute("data-layout"),
        layout.id,
      );
      assert.equal(
        await page.locator("html").getAttribute("data-theme"),
        theme.id,
      );
      for (const width of [1440, 768, 390, 320]) {
        await page.setViewportSize({ width, height: 950 });
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          `${layout.id}/${theme.id}/${width}: horizontal overflow`,
        );
      }
      count++;
    }
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.locator("[data-live-preview]").click();
    await page.locator(".film-thumb").first().click();
    await page.waitForFunction(
      () => document.querySelector("#film-dialog video").readyState >= 1,
    );
    await page.keyboard.press("Escape");
    await page.waitForFunction(
      () => !document.querySelector("#film-dialog").open,
    );
    await page.evaluate(() => scrollTo(0, 0));
    await page.locator("[data-open-design]").click();
  }
  await page.locator("[data-save]").click();
  await page.keyboard.press("Escape");
  await page.reload();
  await page.locator("#hero-title").waitFor();
  assert.equal(await page.locator("html").getAttribute("data-layout"), "grid");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "mono");
  await page.locator("[data-open-design]").click();
  await page.locator("[data-reset]").click();
  await page.locator("[data-live-preview]").click();
  assert.equal(
    await page.locator("html").getAttribute("data-layout"),
    "cinematic",
  );
  assert.equal(
    await page.locator("html").getAttribute("data-theme"),
    "midnight",
  );
  await page.locator("#portfolio").scrollIntoViewIfNeeded();
  for (const category of content.gallery.categories) {
    await page.locator(`[data-filter="${category.id}"]`).click();
    assert.equal(
      await page.locator(".film-card").count(),
      content.videos.filter(
        (v) => category.id === "all" || v.category === category.id,
      ).length,
    );
  }
  await page.locator('[data-filter="all"]').click();
  for (const v of content.videos) {
    await page.locator(`.film-thumb[data-video="${v.id}"]`).click();
    await page.waitForFunction(
      () => document.querySelector("#film-dialog video").readyState >= 1,
    );
    assert.equal(await page.locator("#film-title").textContent(), v.title);
    assert.ok(
      await page.locator("#film-dialog video").evaluate((v) => v.paused),
    );
    await page.locator("#film-dialog video").evaluate((v) => v.play());
    await page.waitForFunction(
      () => document.querySelector("#film-dialog video").currentTime > 0,
    );
    assert.ok(await page.locator("#hero-film").evaluate((v) => v.paused));
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => {
      const v = document.querySelector("#film-dialog video");
      return v.paused && !v.getAttribute("src");
    });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator("#menu-button").click();
  assert.equal(
    await page.locator("#menu-button").getAttribute("aria-expanded"),
    "true",
  );
  await page.keyboard.press("Escape");
  assert.equal(
    await page.locator("#menu-button").getAttribute("aria-expanded"),
    "false",
  );
  // All real images load when revealed.
  for (const id of ["series", "portfolio", "characters", "episodes", "about"])
    await page.locator("#" + id).scrollIntoViewIfNeeded();
  await page.waitForFunction(() =>
    [...document.querySelectorAll("main img")].every(
      (i) => i.complete && i.naturalWidth > 0,
    ),
  );
  assert.deepEqual(errors, []);
  const screenshots = process.env.SCREENSHOT_DIR;
  if (screenshots) {
    fs.mkdirSync(screenshots, { recursive: true });
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 950 });
      await page.evaluate(() => scrollTo(0, 0));
      await page.screenshot({
        path: path.join(screenshots, `anime-${width}.png`),
      });
    }
  }
  // Bad localStorage and unavailable JSON never produce a blank screen.
  await page.evaluate(() =>
    localStorage.setItem("natan-anime-design-v1", "{broken"),
  );
  await page.reload();
  await page.locator("#hero-title").waitFor();
  await page.route("**/content/content.json", (r) =>
    r.fulfill({ status: 404, body: "missing" }),
  );
  await page.reload();
  await page.locator(".fallback").waitFor();
  assert.ok(await page.locator(".fallback button").isVisible());
  await browser.close();
  console.log(
    `PASS: ${count} combinations at desktop/mobile widths, 7 filters, all 5 actual videos decoded and played, image loads, player Escape/cleanup, persistence/reset, menu, bad storage and JSON fallback.`,
  );
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
