/* ============================================================
   NATAN STUDIO ANIME — video gallery with category filters
   Videos lazy-load via IntersectionObserver; hover previews
   play muted on desktop. Click opens the cinematic modal.
   ============================================================ */
(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var videosById = {};

  function isVideoFile(src) {
    return /\.(mp4|webm|mov|ogg)$/i.test(src || "");
  }

  function mediaElement(src, poster, alt) {
    if (isVideoFile(src)) {
      var v = document.createElement("video");
      v.muted = true; v.loop = true; v.playsInline = true;
      v.preload = "none"; v.setAttribute("data-src", src);
      if (poster) v.poster = poster;
      v.setAttribute("aria-label", alt || "");
      return v;
    }
    var img = document.createElement("img");
    img.src = src; img.alt = alt || ""; img.loading = "lazy";
    return img;
  }

  function categoryLabel(categories, id) {
    for (var i = 0; i < categories.length; i++) if (categories[i].id === id) return categories[i].label;
    return id.toUpperCase();
  }

  function matchesFilter(video, filter) {
    if (filter === "all") return true;
    if (filter === "trailers") return video.trailer === true;
    return video.category === filter;
  }

  function render(content) {
    var section = document.getElementById("videos");
    var filtersEl = document.getElementById("video-filters");
    var galleryEl = document.getElementById("video-gallery");
    var emptyEl = document.getElementById("gallery-empty");
    if (!section || !galleryEl) return;

    section.querySelector(".kicker").textContent = content.videosSection.kicker;
    section.querySelector(".section-title").textContent = content.videosSection.title;
    section.querySelector(".section-desc").textContent = content.videosSection.description;
    emptyEl.textContent = content.videosSection.emptyMessage;

    videosById = {};
    content.videos.forEach(function (v) { videosById[v.id] = v; });

    // filters
    filtersEl.innerHTML = "";
    content.videoCategories.forEach(function (cat, i) {
      var b = document.createElement("button");
      b.className = "filter-btn" + (i === 0 ? " active" : "");
      b.textContent = cat.label;
      b.setAttribute("data-filter", cat.id);
      b.addEventListener("click", function () {
        filtersEl.querySelectorAll(".filter-btn").forEach(function (x) { x.classList.remove("active"); });
        b.classList.add("active");
        applyFilter(cat.id);
      });
      filtersEl.appendChild(b);
    });

    // cards
    galleryEl.innerHTML = "";
    content.videos.forEach(function (v, i) {
      var card = document.createElement("button");
      card.className = "video-card reveal";
      card.setAttribute("data-category", v.category);
      card.setAttribute("data-video-id", v.id);
      card.style.animationDelay = (i * 0.07) + "s";

      var thumb = document.createElement("span");
      thumb.className = "video-thumb";
      thumb.appendChild(mediaElement(v.src, v.poster, v.title));
      var badge = document.createElement("span");
      badge.className = "play-badge";
      badge.innerHTML = '<img src="assets/icons/play.svg" alt="">';
      thumb.appendChild(badge);
      var cat = document.createElement("span");
      cat.className = "cat-badge";
      cat.textContent = categoryLabel(content.videoCategories, v.category);
      thumb.appendChild(cat);
      card.appendChild(thumb);

      var info = document.createElement("span");
      info.className = "video-info";
      var h = document.createElement("h3"); h.textContent = v.title;
      var p = document.createElement("p"); p.textContent = v.description;
      info.appendChild(h); info.appendChild(p);
      card.appendChild(info);

      card.addEventListener("click", function () { window.VideoPlayer.open(v); });

      if (!reducedMotion && window.matchMedia("(hover: hover)").matches) {
        card.addEventListener("mouseenter", function () {
          var vid = card.querySelector("video");
          if (vid && vid.getAttribute("data-src")) { vid.src = vid.getAttribute("data-src"); var hp = vid.play(); if (hp && hp.catch) hp.catch(function () {}); }
        });
        card.addEventListener("mouseleave", function () {
          var vid = card.querySelector("video");
          if (vid) vid.pause();
        });
      }
      galleryEl.appendChild(card);
    });

    // lazy-load video sources when near viewport
    if (!("IntersectionObserver" in window)) {
      galleryEl.querySelectorAll("video[data-src]").forEach(function (vid) { vid.src = vid.getAttribute("data-src"); });
      return;
    }
    var lazyObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var vid = entry.target.querySelector("video[data-src]");
        if (vid) { vid.src = vid.getAttribute("data-src"); vid.preload = "metadata"; }
        lazyObserver.unobserve(entry.target);
      });
    }, { rootMargin: "300px" });
    galleryEl.querySelectorAll(".video-card").forEach(function (c) { lazyObserver.observe(c); });
  }

  function applyFilter(filter) {
    var galleryEl = document.getElementById("video-gallery");
    var emptyEl = document.getElementById("gallery-empty");
    var visible = 0;
    galleryEl.querySelectorAll(".video-card").forEach(function (card) {
      var v = videosById[card.getAttribute("data-video-id")];
      var show = v && matchesFilter(v, filter);
      card.classList.toggle("hide", !show);
      if (show) {
        visible++;
        card.style.animation = "none";
        void card.offsetWidth; // restart animation
        card.style.animation = "";
      }
    });
    emptyEl.style.display = visible === 0 ? "block" : "none";
  }

  window.Gallery = { render: render, applyFilter: applyFilter, videosById: function () { return videosById; } };
})();
