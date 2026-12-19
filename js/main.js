/*
  Shared page chrome: branding, header/footer, language toggle, page title.
  Page-specific scripts are loaded after this file and re-render on "langchange".
*/

(function () {
  const ICON_CALENDAR =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="3" y="4" width="18" height="18" rx="2"></rect>' +
    '<line x1="16" y1="2" x2="16" y2="6"></line>' +
    '<line x1="8" y1="2" x2="8" y2="6"></line>' +
    '<line x1="3" y1="10" x2="21" y2="10"></line>' +
    "</svg>";

  const THEME_VARIABLES = {
    primary: "--primary",
    accent: "--accent",
    background: "--bg",
    surface: "--surface",
    text: "--text",
    muted: "--muted",
    border: "--border"
  };

  function schoolName() {
    return (
      L(SCHOOL_CONFIG.shortName) ||
      L(SCHOOL_CONFIG.name) ||
      (getLang() === "zh" ? "你的学校" : "Your School")
    );
  }

  function contrastColor(value) {
    let hex = String(value || "").replace("#", "").trim();

    if (hex.length === 3) {
      hex = hex
        .split("")
        .map(function (char) {
          return char + char;
        })
        .join("");
    }
    if (hex.length === 8) {
      hex = hex.slice(0, 6);
    }
    if (!/^[0-9a-fA-F]{6}$/.test(hex)) {
      return "#ffffff";
    }

    const channels = [0, 2, 4].map(function (offset) {
      const channel = parseInt(hex.slice(offset, offset + 2), 16) / 255;
      return channel <= 0.03928
        ? channel / 12.92
        : Math.pow((channel + 0.055) / 1.055, 2.4);
    });

    const luminance =
      0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];

    return luminance > 0.55 ? "#0f172a" : "#ffffff";
  }

  function applyTheme() {
    const root = document.documentElement;
    const theme = SCHOOL_CONFIG.theme || {};

    Object.keys(THEME_VARIABLES).forEach(function (key) {
      if (theme[key]) {
        root.style.setProperty(THEME_VARIABLES[key], theme[key]);
      }
    });

    const primary = theme.primary || "#2563eb";
    root.style.setProperty("--on-primary", contrastColor(primary));

    const meta = document.getElementById("theme-color");
    if (meta) {
      meta.setAttribute("content", primary);
    }
  }

  function renderHeader() {
    const host = document.getElementById("site-header");
    if (!host) {
      return;
    }

    const logoMarkup = SCHOOL_CONFIG.logo
      ? '<img src="' + escapeHtml(SCHOOL_CONFIG.logo) + '" alt="" decoding="async">'
      : ICON_CALENDAR;

    host.innerHTML =
      '<div class="container header-inner">' +
      '<a class="brand" href="index.html">' +
      '<span class="brand-mark" aria-hidden="true">' +
      logoMarkup +
      "</span>" +
      '<span class="brand-text">' +
      '<span class="brand-name"></span>' +
      '<span class="brand-tagline"></span>' +
      "</span>" +
      "</a>" +
      '<div class="header-actions">' +
      '<nav class="nav" data-i18n-aria-label="primaryNav" aria-label="Primary navigation">' +
      '<div class="nav-links">' +
      '<a class="nav-link" href="index.html" data-nav="home" data-i18n="navHome">Home</a>' +
      '<a class="nav-link" href="assemblies.html" data-nav="assemblies" data-i18n="navAssemblies">Assemblies</a>' +
      '<a class="nav-link" href="events.html" data-nav="events" data-i18n="navEvents">Events</a>' +
      "</div>" +
      "</nav>" +
      '<button class="lang-toggle" type="button" data-i18n="langToggle">中文</button>' +
      "</div>" +
      "</div>";

    const logoImage = host.querySelector(".brand-mark img");
    if (logoImage) {
      logoImage.addEventListener("error", function () {
        if (logoImage.parentElement) {
          logoImage.parentElement.innerHTML = ICON_CALENDAR;
        }
      });
    }

    const page = document.body.dataset.page || "home";
    const active = host.querySelector('[data-nav="' + page + '"]');
    if (active) {
      active.setAttribute("aria-current", "page");
    }
  }

  function renderFooter() {
    const host = document.getElementById("site-footer");
    if (!host) {
      return;
    }

    host.innerHTML =
      '<div class="container footer-inner">' +
      '<p data-i18n="footerNote">Assemblies and events information.</p>' +
      "<p>© <span class=\"footer-year\"></span> " +
      '<span class="footer-name"></span> · ' +
      '<span data-i18n="footerRights">All rights reserved.</span></p>' +
      "</div>";

    const year = host.querySelector(".footer-year");
    if (year) {
      year.textContent = String(new Date().getFullYear());
    }
  }

  function updateBrandText() {
    const name = schoolName();

    document.querySelectorAll(".brand-name, .footer-name").forEach(function (el) {
      el.textContent = name;
    });

    const tagline = L(SCHOOL_CONFIG.tagline);
    document.querySelectorAll(".brand-tagline").forEach(function (el) {
      el.textContent = tagline;
      el.hidden = !tagline;
    });
  }

  function updateTitle() {
    const page = document.body.dataset.page || "home";
    const keys = {
      home: "navHome",
      assemblies: "navAssemblies",
      events: "navEvents"
    };
    const key = keys[page] || "navHome";
    document.title = t(key) + " · " + schoolName();
  }

  function preloadEventPosters() {
    const events = (window.SCHOOL_DATA && SCHOOL_DATA.events) || [];
    events.forEach(function (event) {
      const poster = event && event.poster;
      const src = poster && typeof safeUrl === "function" ? safeUrl(poster.src) : (poster && poster.src);
      if (!src) {
        return;
      }
      const links = document.head.querySelectorAll('link[rel="preload"][data-event-poster]');
      for (let i = 0; i < links.length; i += 1) {
        if (links[i].getAttribute("data-event-poster") === src) return;
      }
      const link = document.createElement("link");
      link.rel = "preload";
      link.as = "image";
      link.href = src;
      link.setAttribute("data-event-poster", src);
      document.head.appendChild(link);
    });
  }

  function refresh() {
    updateBrandText();
    updateTitle();
    applyI18n(document);
  }

  setLang(getLang());
  applyTheme();
  renderHeader();
  renderFooter();
  preloadEventPosters();
  refresh();

  document.addEventListener("click", function (event) {
    const target = event.target;
    if (!(target instanceof Element) || !target.closest(".lang-toggle")) {
      return;
    }

    const next = getLang() === "en" ? "zh" : "en";
    setLang(next);
    refresh();
    document.dispatchEvent(new CustomEvent("langchange", { detail: { lang: next } }));
  });
})();
