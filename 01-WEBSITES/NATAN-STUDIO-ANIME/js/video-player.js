import { mediaUrl } from "./content-loader.js";
export function initPlayer(content) {
  const dialog = document.querySelector("#film-dialog");
  const player = dialog.querySelector("video");
  const background = document.querySelector("#hero-film");
  let returnFocus = null;
  let resumeBackground = false;
  function close() {
    dialog.close();
  }
  function cleanup() {
    player.pause();
    player.removeAttribute("src");
    player.load();
    document.body.classList.remove("overlay-open");
    if (
      resumeBackground &&
      !document.hidden &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      background?.play().catch(() => {});
    returnFocus?.focus();
  }
  dialog.querySelector("[data-close-film]").addEventListener("click", close);
  dialog.addEventListener("close", cleanup);
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        close();
    }
  });
  player.addEventListener("error", () => {
    dialog.querySelector('[role="status"]').textContent = content.ui.videoError;
  });
  document.addEventListener("click", (e) => {
    const button = e.target.closest("[data-video]");
    if (!button) return;
    const film = content.videos.find((v) => v.id === button.dataset.video);
    if (!film || !mediaUrl(film.src)) return;
    returnFocus = button;
    resumeBackground = background && !background.paused;
    background?.pause();
    dialog.querySelector("h2").textContent = film.title;
    dialog.querySelector(".film-description").textContent = film.description;
    dialog.querySelector('[role="status"]').textContent = "";
    player.poster = mediaUrl(film.thumbnail);
    player.src = mediaUrl(film.src);
    dialog.showModal();
    document.body.classList.add("overlay-open");
    // No automatic audible playback. Native controls include play/pause and fullscreen.
    player.load();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      player.pause();
      background?.pause();
    }
  });
  return { close };
}
