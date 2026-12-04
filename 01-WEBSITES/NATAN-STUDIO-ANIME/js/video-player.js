/* ============================================================
   NATAN STUDIO ANIME — cinematic video modal player
   Single reusable <video>: only one video ever plays at a time.
   ============================================================ */
(function () {
  "use strict";

  var backdrop, video, titleEl, descEl, closeBtn, fsBtn, modalBox;
  var lastFocus = null;

  function init() {
    backdrop = document.getElementById("video-modal");
    if (!backdrop) return;
    video = backdrop.querySelector("video");
    titleEl = backdrop.querySelector(".modal-title");
    descEl = backdrop.querySelector(".modal-desc");
    closeBtn = backdrop.querySelector(".modal-close");
    fsBtn = backdrop.querySelector(".modal-fs");
    modalBox = backdrop.querySelector(".modal");

    closeBtn.addEventListener("click", close);
    backdrop.addEventListener("click", function (e) { if (e.target === backdrop) close(); });
    fsBtn.addEventListener("click", function () {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (modalBox.requestFullscreen) modalBox.requestFullscreen();
    });
    document.addEventListener("keydown", function (e) {
      if (!backdrop.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === " " && document.activeElement !== closeBtn && document.activeElement !== fsBtn) {
        e.preventDefault();
        if (video.paused) video.play(); else video.pause();
      }
    });
  }

  function open(videoData) {
    if (!backdrop || !videoData || !videoData.src) return;
    lastFocus = document.activeElement;
    titleEl.textContent = videoData.title || "";
    descEl.textContent = videoData.description || "";
    video.pause();
    video.removeAttribute("src");
    video.load();
    video.src = videoData.src;
    if (videoData.poster) video.poster = videoData.poster;
    backdrop.classList.add("open");
    document.body.style.overflow = "hidden";
    var p = video.play();
    if (p && p.catch) p.catch(function () { /* autoplay blocked: user can press play */ });
    closeBtn.focus();
  }

  function close() {
    if (!backdrop) return;
    video.pause();
    video.removeAttribute("src");
    video.load();
    backdrop.classList.remove("open");
    document.body.style.overflow = "";
    if (document.fullscreenElement) document.exitFullscreen();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  window.VideoPlayer = { init: init, open: open, close: close };
})();
