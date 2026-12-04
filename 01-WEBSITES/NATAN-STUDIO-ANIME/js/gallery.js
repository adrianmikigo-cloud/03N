import { escapeHtml as e, mediaUrl } from "./content-loader.js";
export function initGallery(content, onRender = () => {}) {
  const grid = document.querySelector("#film-grid");
  const categories = content.gallery.categories;
  const filters = document.querySelector("#film-filters");
  filters.innerHTML = categories
    .map(
      (c) =>
        `<button type="button" data-filter="${e(c.id)}" aria-pressed="${c.id === "all"}">${e(c.label)}</button>`,
    )
    .join("");
  function render(category = "all") {
    const videos = content.videos.filter(
      (v) => category === "all" || v.category === category,
    );
    grid.innerHTML = videos.length
      ? videos
          .map(
            (v, i) =>
              `<article class="film-card reveal" style="--i:${i}"><button class="film-thumb" type="button" data-video="${e(v.id)}" aria-label="${e(content.gallery.play + ": " + v.title)}"><img src="${e(mediaUrl(v.thumbnail))}" alt="${e(v.title)}" loading="lazy" width="1280" height="720"><span class="film-shade"></span><span class="play-symbol" aria-hidden="true">▷</span><span class="film-duration">${e(v.duration)}</span><span class="film-watch">${e(content.gallery.play)} ↗</span></button><div class="film-info"><span>${e(categories.find((c) => c.id === v.category)?.label || "")}</span><span>${e(v.format)}</span></div><h3><button type="button" data-video="${e(v.id)}">${e(v.title)} <span>↗</span></button></h3><p>${e(v.description)}</p></article>`,
          )
          .join("")
      : `<div class="empty-state"><span>◇</span><p>${e(content.gallery.empty)}</p></div>`;
    filters
      .querySelectorAll("button")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.filter === category)),
      );
    document.querySelector("#film-count").textContent =
      `${String(videos.length).padStart(2, "0")} ${content.ui.results}`;
    onRender();
  }
  filters.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-filter]");
    if (btn) render(btn.dataset.filter);
  });
  render();
}
