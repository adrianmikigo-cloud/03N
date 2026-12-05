/* ============================================================
   NATAN STUDIO ANIME — 21 Cinematic Environments (Google Flow)
   Single source of truth: content/environments.json
   (generated from NATAN_STUDIO/ENVIRONMENTS/*.txt by
   scripts/build_environments.py).

   The page used to hardcode all 21 prompts in environments.html and
   drifted out of sync with the source TXT files (20/21 differed).
   Now the JSON is fetched; nothing is duplicated here except UI strings
   and the offline fallback for `file://` previews.

   If fetch fails (opened via file://), a built-in minimal fallback is
   used so the page still shows all 21 cards, with a visible notice.
   ============================================================ */
(function () {
  "use strict";

  var DATA_URL = "content/environments.json";
  var STORAGE_KEY = "natan_env_lang_v1";

  var UI = {
    pl: {
      back: "← Strona główna",
      heroTitle: "21 Filmowych Scenerii Anime",
      heroSub:
        "Kompletna biblioteka teł 16:9 przygotowana do produkcji serialu NATAN STUDIO ANIME oraz animacji w Google Flow.",
      lpaLabel: "Oświetlenie, perspektywa i atmosfera",
      copy: "Kopiuj prompt Google Flow",
      copied: "Skopiowano!",
      copyFail: "Zaznacz i skopiuj ręcznie",
      filterLabel: "Szukaj scenerii",
      filterPlaceholder: "np. noc, deszcz, szkoła…",
      empty: "Brak scenerii dla tego zapytania.",
      loadError:
        "Nie udało się wczytać content/environments.json — pokazuję wersję zapasową. Otwórz stronę przez serwer HTTP (patrz README).",
      count: function (shown, total) {
        return shown + " / " + total + " scenerii";
      },
      source: "Źródło promptu:",
    },
    en: {
      back: "← Home",
      heroTitle: "21 Cinematic Anime Environments",
      heroSub:
        "Complete 16:9 background library crafted for the NATAN STUDIO ANIME series and Google Flow animation.",
      lpaLabel: "Lighting, perspective & atmosphere",
      copy: "Copy Google Flow prompt",
      copied: "Copied!",
      copyFail: "Select and copy manually",
      filterLabel: "Search environments",
      filterPlaceholder: "e.g. night, rain, school…",
      empty: "No environments match this query.",
      loadError:
        "content/environments.json could not be loaded — showing the offline fallback. Serve the page over HTTP (see README).",
      count: function (shown, total) {
        return shown + " / " + total + " environments";
      },
      source: "Prompt source:",
    },
    de: {
      back: "← Startseite",
      heroTitle: "21 Filmische Anime-Szenerien",
      heroSub:
        "Komplette 16:9-Hintergrundbibliothek für die Serie NATAN STUDIO ANIME und Google Flow Animationen.",
      lpaLabel: "Beleuchtung, Perspektive & Atmosphäre",
      copy: "Google Flow Prompt kopieren",
      copied: "Kopiert!",
      copyFail: "Manuell markieren und kopieren",
      filterLabel: "Szenerien durchsuchen",
      filterPlaceholder: "z. B. Nacht, Regen, Schule…",
      empty: "Keine Szenerie passt zu dieser Suche.",
      loadError:
        "content/environments.json konnte nicht geladen werden — Offline-Ersatz wird angezeigt. Seite über HTTP ausliefern (siehe README).",
      count: function (shown, total) {
        return shown + " / " + total + " Szenerien";
      },
      source: "Prompt-Quelle:",
    },
  };

  // Minimal offline fallback (ids + image + titles only). Descriptions and
  // prompts come from the JSON; without a server the page stays navigable.
  var FALLBACK = {
    count: 21,
    environments: [
      ["ENV_001_BEDROOM", "01 – Japońska Sypialnia", "01 – Japanese Bedroom", "01 – Japanisches Schlafzimmer"],
      ["ENV_002_LIVING_ROOM", "02 – Nowoczesny Salon", "02 – Modern Living Room", "02 – Modernes Wohnzimmer"],
      ["ENV_003_KITCHEN", "03 – Kuchnia Anime", "03 – Anime Kitchen", "03 – Anime-Küche"],
      ["ENV_004_SCHOOL_CLASS", "04 – Japońska Klasa Szkolna", "04 – Japanese High School", "04 – Japanisches Klassenzimmer"],
      ["ENV_005_SCHOOL_CORRIDOR", "05 – Szkolny Korytarz", "05 – School Corridor", "05 – Schulkorridor"],
      ["ENV_006_SCHOOL_ROOFTOP", "06 – Dach Szkoły", "06 – School Rooftop", "06 – Schuldach"],
      ["ENV_007_LIBRARY", "07 – Biblioteka Anime", "07 – Anime Library", "07 – Anime-Bibliothek"],
      ["ENV_008_JAPANESE_STREET", "08 – Japońska Ulica", "08 – Japanese Street", "08 – Japanische Straße"],
      ["ENV_009_SHOPPING_DISTRICT", "09 – Dzielnica Handlowa Tokio", "09 – Tokyo Shopping District", "09 – Einkaufsviertel Tokio"],
      ["ENV_010_CAFE", "10 – Kawiarnia Anime", "10 – Anime Café", "10 – Anime-Café"],
      ["ENV_011_PARK", "11 – Japoński Park", "11 – Japanese Park", "11 – Japanischer Park"],
      ["ENV_012_CHERRY_GARDEN", "12 – Ogród Kwitnących Wiśni", "12 – Cherry Blossom Garden", "12 – Kirschblütengarten"],
      ["ENV_013_TRAIN_STATION", "13 – Stacja Kolejowa", "13 – Train Station", "13 – Bahnhof"],
      ["ENV_014_BEACH", "14 – Plaża o Zachodzie Słońca", "14 – Beach at Sunset", "14 – Strand bei Sonnenuntergang"],
      ["ENV_015_SUMMER_FESTIVAL", "15 – Letni Festiwal", "15 – Summer Festival", "15 – Sommerfest"],
      ["ENV_016_RAINY_CITY", "16 – Deszczowe Miasto", "16 – Rainy City Street", "16 – Verregnete Stadtstraße"],
      ["ENV_017_NIGHT_BEDROOM", "17 – Sypialnia Nocą", "17 – Cozy Bedroom at Night", "17 – Schlafzimmer bei Nacht"],
      ["ENV_018_CITY_ROOFTOP", "18 – Dach Miasta Nocą", "18 – Rooftop City Night", "18 – Stadtdach bei Nacht"],
      ["ENV_019_ART_STUDIO", "19 – Studio Artystyczne Anime", "19 – Anime Art Studio", "19 – Anime-Kunststudio"],
      ["ENV_020_DREAM_WORLD", "20 – Magiczna Kraina Snów", "20 – Magical Dream World", "20 – Magische Traumwelt"],
      ["ENV_021_NIGHT_LIVING_ROOM", "21 – Nocny Nowoczesny Salon (Tokyo Loft)", "21 – Night Modern Living Room (Tokyo Loft)", "21 – Modernes Wohnzimmer bei Nacht (Tokio-Loft)"],
    ],
  };

  var state = { lang: "pl", query: "", data: null, usedFallback: false };

  function $(sel) {
    return document.querySelector(sel);
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function safeGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function safeSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (e) {
      /* localStorage can be disabled — language still works per session */
    }
  }

  function fallbackToData() {
    return {
      count: FALLBACK.count,
      environments: FALLBACK.environments.map(function (row, i) {
        var langs = {};
        ["pl", "en", "de"].forEach(function (lang, idx) {
          langs[lang] = {
            title: row[idx + 1],
            desc: "",
            lpa: { lighting: "", perspective: "", atmosphere: "" },
          };
        });
        return {
          id: row[0],
          num: i + 1,
          image: "assets/environments/" + row[0] + "/main.png",
          preview: "assets/environments/" + row[0] + "/preview.png",
          flow: "",
          languages: langs,
        };
      }),
    };
  }

  function loadData() {
    return fetch(DATA_URL, { cache: "no-cache" })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(function (json) {
        if (!json || !Array.isArray(json.environments) || !json.environments.length) {
          throw new Error("empty environments.json");
        }
        return json;
      })
      .catch(function (err) {
        state.usedFallback = true;
        var notice = document.getElementById("env-notice");
        if (notice) {
          notice.hidden = false;
          notice.textContent = UI[state.lang].loadError;
        }
        if (window.console) {
          console.warn("[environments] falling back to built-in list:", err.message);
        }
        return fallbackToData();
      });
  }

  function itemMatches(env, q) {
    if (!q) return true;
    var hay = [env.id, env.num];
    ["pl", "en", "de"].forEach(function (lang) {
      var l = (env.languages && env.languages[lang]) || {};
      hay.push(l.title, l.desc);
      if (l.lpa) hay.push(l.lpa.lighting, l.lpa.perspective, l.lpa.atmosphere);
    });
    hay.push(env.flow);
    return hay.join(" ").toLowerCase().indexOf(q) !== -1;
  }

  function render() {
    var t = UI[state.lang];
    var grid = document.getElementById("env-grid");
    var all = (state.data && state.data.environments) || [];
    var q = state.query.trim().toLowerCase();
    var list = all.filter(function (env) {
      return itemMatches(env, q);
    });

    document.documentElement.lang = state.lang;
    document.querySelectorAll(".lang-btn").forEach(function (b) {
      var on = b.getAttribute("data-lang") === state.lang;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    var back = document.getElementById("back-link");
    if (back) back.textContent = t.back;
    var title = document.getElementById("hero-title");
    if (title) title.textContent = t.heroTitle;
    var sub = document.getElementById("hero-sub");
    if (sub) sub.textContent = t.heroSub;

    var countEl = document.getElementById("env-count");
    if (countEl) countEl.textContent = t.count(list.length, all.length);

    var search = document.getElementById("env-search");
    if (search) {
      search.placeholder = t.filterPlaceholder;
      search.setAttribute("aria-label", t.filterLabel);
    }

    if (!grid) return;

    if (!list.length) {
      grid.innerHTML = '<p class="env-empty">' + esc(t.empty) + "</p>";
      return;
    }

    grid.innerHTML = list
      .map(function (env) {
        var l = (env.languages && env.languages[state.lang]) || {};
        var lpa = l.lpa || {};
        var hasLpa = lpa.lighting || lpa.perspective || lpa.atmosphere;
        var lpaRows = [
          ["lighting", "Oświetlenie", "Lighting", "Beleuchtung"],
          ["perspective", "Perspektywa", "Perspective", "Perspektive"],
          ["atmosphere", "Atmosfera", "Atmosphere", "Atmosphäre"],
        ]
          .filter(function (r) {
            return lpa[r[0]];
          })
          .map(function (r) {
            var label = state.lang === "pl" ? r[1] : state.lang === "de" ? r[3] : r[2];
            return (
              '<div class="lpa-row"><span class="lpa-key">' +
              esc(label) +
              "</span> <span>" +
              esc(lpa[r[0]]) +
              "</span></div>"
            );
          })
          .join("");

        return (
          '<article class="card" data-env="' +
          esc(env.id) +
          '">' +
          '<img src="' +
          esc(env.image) +
          '" alt="' +
          esc(l.title || env.id) +
          '" loading="lazy" decoding="async" width="1280" height="720" />' +
          '<div class="card-body">' +
          '<div class="card-id">' +
          esc(env.id) +
          "</div>" +
          '<h3 class="card-title">' +
          esc(l.title || env.id) +
          "</h3>" +
          '<p class="card-desc">' +
          esc(l.desc || "") +
          "</p>" +
          (hasLpa
            ? '<details class="meta-box"><summary>' +
              esc(t.lpaLabel) +
              "</summary>" +
              lpaRows +
              "</details>"
            : "") +
          (env.flow
            ? '<div class="prompt-box"><code class="prompt-text" id="flow-' +
              esc(env.id) +
              '">' +
              esc(env.flow) +
              "</code>" +
              '<button type="button" class="copy-btn" data-flow="' +
              esc(env.id) +
              '" aria-describedby="flow-' +
              esc(env.id) +
              '">' +
              esc(t.copy) +
              "</button></div>"
            : "") +
          "</div></article>"
        );
      })
      .join("");
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    // Fallback for http:// previews and older browsers.
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        var ok = document.execCommand("copy");
        document.body.removeChild(ta);
        ok ? resolve() : reject(new Error("execCommand failed"));
      } catch (e) {
        document.body.removeChild(ta);
        reject(e);
      }
    });
  }

  function onCopyClick(ev) {
    var btn = ev.target.closest(".copy-btn");
    if (!btn) return;
    var id = btn.getAttribute("data-flow");
    var env = (state.data.environments || []).filter(function (e) {
      return e.id === id;
    })[0];
    if (!env || !env.flow) return;
    var t = UI[state.lang];
    copyText(env.flow)
      .then(function () {
        flash(btn, t.copied);
      })
      .catch(function () {
        flash(btn, t.copyFail);
      });
  }

  function flash(btn, msg) {
    if (btn.dataset.busy) return;
    btn.dataset.busy = "1";
    var orig = btn.textContent;
    btn.textContent = msg;
    window.setTimeout(function () {
      btn.textContent = orig;
      delete btn.dataset.busy;
    }, 1600);
  }

  function setLang(lang) {
    if (!UI[lang]) return;
    state.lang = lang;
    safeSet(STORAGE_KEY, lang);
    render();
  }

  function init() {
    var saved = safeGet(STORAGE_KEY);
    if (saved && UI[saved]) state.lang = saved;

    document.querySelectorAll(".lang-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        setLang(b.getAttribute("data-lang"));
      });
    });

    var search = document.getElementById("env-search");
    if (search) {
      search.addEventListener("input", function () {
        state.query = search.value;
        render();
      });
    }

    var grid = document.getElementById("env-grid");
    if (grid) grid.addEventListener("click", onCopyClick);

    loadData().then(function (data) {
      state.data = data;
      render();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
