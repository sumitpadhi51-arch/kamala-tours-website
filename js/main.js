// main.js: builds the Home package cards and the service cards, and runs the homepage hero slideshow.
// Used by index and services. (The Holidays page has its own script, holidays.js.)

(() => {
  const data = window.TRAVEL_DATA;
  if (!data) return;

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);

  // The homepage states the pricing note once, under the grid.
  const isHome = document.body.dataset.page === "home";
  const delayStyle = (ms) => `--reveal-delay:${ms}ms`;
  const slugify = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  // ---- Card templates ----
  const tripHref = (name) => `contact.html?destination=${encodeURIComponent(name)}#inquiry`;

  // Package card; a click opens the contact form for that package.
  const renderPackageCard = (item, index) => `
    <article data-card-href="${tripHref(item.name)}" class="package-card reveal" style="${delayStyle((index % 3) * 90)}">
      <div class="package-card-media"><img class="package-card-image" src="${escapeHtml(item.image)}"${window.photoAttrs(item.image, "(max-width: 760px) 92vw, 420px")} alt="${escapeHtml(item.name)}" loading="lazy" decoding="async" width="900" height="590"><span class="package-duration">${escapeHtml(item.duration)}${item.destination ? ` · ${escapeHtml(item.destination)}` : ""}</span></div>
      <div class="package-card-body"><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.description)}</p><div class="package-card-foot">${isHome ? "" : '<span class="package-price">Contact Us For Package Details</span>'}<a class="text-link" href="${tripHref(item.name)}" aria-label="Inquire about this package: ${escapeHtml(item.name)}">Inquire about this package <span aria-hidden="true">→</span></a></div></div>
    </article>`;

  const serviceIconMarkup = {
    compass: '<circle cx="12" cy="12" r="9"></circle><path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8 4.8-2.2Z"></path>',
    passport: '<rect x="5" y="3" width="14" height="18" rx="2"></rect><circle cx="12" cy="11" r="3.5"></circle><path d="M8.7 11h6.6M12 7.5c1.1 1 1.1 6 0 7M8 17h8"></path>',
    hotel: '<path d="M4 20V5h16v15M4 14h16M8 9h2m4 0h2M8 12h2m4 0h2M2 20h20"></path>',
    globe: '<circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"></path>',
    map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z"></path><path d="M9 3v15m6-12v15"></path>',
    group: '<circle cx="9" cy="8" r="3"></circle><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v2"></path>',
    study: '<path d="m2 9 10-5 10 5-10 5L2 9Z"></path><path d="M6 11v5c3 3 9 3 12 0v-5m4-2v7"></path>',
    briefcase: '<rect x="3" y="7" width="18" height="14" rx="2"></rect><path d="M8 7V4h8v3M3 12h18m-11 0v2h4v-2"></path>',
    ship: '<path d="M3 14h18l-2 5H5l-2-5Zm4 0V5h10v9M7 8h10M12 5V2"></path><path d="M3 21c2 1 3 1 5 0s3-1 5 0 3 1 5 0 2-1 3-1"></path>',
    car: '<path d="m4 11 2-5h12l2 5M3 11h18v7H3zM6 18v2m12-2v2M6 14h2m8 0h2"></path>',
    plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2Z"></path>',
    document: '<path d="M6 3h9l4 4v14H6zM15 3v5h4M9 12h7m-7 4h7"></path>',
    train: '<rect x="5" y="3" width="14" height="15" rx="3"></rect><path d="M8 7h8m-8 4h8M5 15h14M8 21l2-3m6 3-2-3"></path>'
  };

  // Service card with its icon.
  const renderServiceCard = (service, index) => `
    <article class="service-card reveal" id="service-${slugify(service.name)}" style="${delayStyle((index % 3) * 70)}">
      <div class="service-card-media"><img src="${escapeHtml(service.image)}"${window.photoAttrs(service.image, "(max-width: 760px) 92vw, 420px")} alt="" loading="lazy" decoding="async" width="900" height="560"><span class="service-icon"><svg viewBox="0 0 24 24" aria-hidden="true">${serviceIconMarkup[service.icon] || serviceIconMarkup.compass}</svg></span></div>
      <div class="service-card-body"><h3>${escapeHtml(service.name)}</h3><p>${escapeHtml(service.description)}</p><button class="text-link" type="button" data-inquiry="${escapeHtml(service.name)}">Ask about this service <span aria-hidden="true">→</span></button></div>
    </article>`;

  // ---- Put the cards into the page ----
  const populate = (selector, html) => {
    const element = document.querySelector(selector);
    if (element) element.innerHTML = html;
  };

  populate("#home-packages", data.featuredPackages.map(renderPackageCard).join(""));
  populate("#home-services", data.services.map(renderServiceCard).join(""));
  populate("#all-services", data.services.map(renderServiceCard).join(""));
  if (location.hash.startsWith("#service-")) {
    const targetService = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (targetService) requestAnimationFrame(() => targetService.scrollIntoView({ block: "start" }));
  }

  // ---- Hero slideshow (homepage only) ----
  const hero = document.querySelector(".hero");
  const backdropLayers = [document.querySelector("#hero-backdrop-a"), document.querySelector("#hero-backdrop-b")];
  const title = document.querySelector("#hero-destination");
  const outlineTitle = document.querySelector("#hero-destination-outline");
  const description = document.querySelector("#hero-description");
  const heroActions = document.querySelector(".hero-actions");
  const planTrip = document.querySelector("#hero-plan-trip");
  if (!hero || backdropLayers.some((layer) => !layer) || !title) return;

  const destinations = data.heroDestinations;
  if (!Array.isArray(destinations) || destinations.length === 0) return;

  // Time each hero slide stays, in milliseconds.
  const ROTATION_MS = 6800;

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduceMotion = motionQuery.matches;

  // Fit the oversized script title to its editorial column so long names such as
  // "Switzerland" never clip. Width is measured on a hidden probe so the live title
  // never has to be resized twice.
  const heroTitle = hero.querySelector(".hero-title");
  const heroContent = hero.querySelector(".hero-content");
  const titleProbe = document.createElement("span");
  titleProbe.setAttribute("aria-hidden", "true");
  titleProbe.style.cssText = "position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;pointer-events:none;font-family:var(--font-script);font-weight:400;font-style:normal;letter-spacing:0;line-height:1;font-size:100px;";
  document.body.appendChild(titleProbe);
  const fitHeroTitle = () => {
    if (!heroTitle || !heroContent) return;
    const styles = window.getComputedStyle(heroContent);
    const gridTracks = styles.display === "grid" ? styles.gridTemplateColumns.match(/[\d.]+px/g) : null;
    const available = gridTracks?.length > 1
      ? parseFloat(gridTracks[0])
      : heroContent.clientWidth - parseFloat(styles.paddingLeft) - parseFloat(styles.paddingRight);
    if (available <= 0) return;
    const compact = window.innerWidth <= 760;
    const maxByVw = window.innerWidth * (compact ? 0.22 : 0.18);
    const maxByVh = window.innerHeight * (compact ? 0.22 : 0.34);
    const maxSize = Math.min(maxByVw, maxByVh, 300);
    const minSize = window.innerWidth <= 380 ? 42 : 48;
    titleProbe.textContent = title.textContent;
    const widthAt100 = titleProbe.getBoundingClientRect().width || title.offsetWidth || 1;
    const usable = available - Math.max(14, available * 0.04);
    const fitted = Math.min(maxSize, Math.max(minSize, (usable / widthAt100) * 100));
    heroTitle.style.fontSize = `${Math.floor(fitted)}px`;
  };

  // Decorative rain streaks for the hero backdrop (not rendered with reduced motion).
  const rainHost = hero.querySelector("#hero-rain");
  const buildRain = () => {
    if (!rainHost) return;
    if (reduceMotion) {
      rainHost.innerHTML = "";
      return;
    }
    const count = window.matchMedia("(max-width: 760px)").matches ? 5 : 12;
    let markup = "";
    for (let index = 0; index < count; index += 1) {
      const x = ((index / count) * 104 + Math.random() * 7 - 2).toFixed(1);
      const len = 44 + Math.round(Math.random() * 70);
      const dur = (1.15 + Math.random() * 0.95).toFixed(2);
      const delay = (-Math.random() * 2.6).toFixed(2);
      const opacity = (0.08 + Math.random() * 0.15).toFixed(2);
      markup += `<span class="hero-rain-drop" style="--x:${x}%;--len:${len}px;--dur:${dur}s;--delay:${delay}s;--op:${opacity}"></span>`;
    }
    rainHost.innerHTML = markup;
  };
  buildRain();
  let titleResizeFrame = 0;
  window.addEventListener("resize", () => {
    if (titleResizeFrame) return;
    titleResizeFrame = window.requestAnimationFrame(() => {
      fitHeroTitle();
      titleResizeFrame = 0;
    });
  }, { passive: true });
  let activeIndex = 0;
  let activeBackdropIndex = -1;
  let rotationTimer = null;
  let remaining = ROTATION_MS;
  let startedAt = 0;
  let hiddenPaused = false;
  const preloaded = new Map();
  // The same file the CSS and the preload tags name, so the first photo downloads once.
  const photoOf = (destination) => destination.image.replace(/\.jpg$/, window.matchMedia("(max-width: 760px)").matches ? "-phone.webp" : "-1600w.webp");

  // Resolves when the photo has arrived (or failed, so the slideshow never sticks on a broken file).
  const preloadImage = (destination) => {
    const src = photoOf(destination);
    if (!preloaded.has(src)) {
      preloaded.set(src, new Promise((resolve) => {
        const image = new Image();
        image.onload = image.onerror = resolve;
        image.src = src;
      }));
    }
    return preloaded.get(src);
  };
  const pageLoaded = document.readyState === "complete" ? Promise.resolve()
    : new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));
  let preloadTimer = null;

  const showBackdrop = (destination) => {
    const nextBackdropIndex = activeBackdropIndex < 0 ? 0 : 1 - activeBackdropIndex;
    const nextBackdrop = backdropLayers[nextBackdropIndex];
    nextBackdrop.style.backgroundImage = `url("${photoOf(destination)}")`;
    nextBackdrop.style.backgroundPosition = destination.imagePosition || "center center";

    if (activeBackdropIndex < 0) {
      nextBackdrop.classList.add("is-visible");
      activeBackdropIndex = nextBackdropIndex;
      return;
    }

    const previousBackdrop = backdropLayers[activeBackdropIndex];
    window.requestAnimationFrame(() => {
      nextBackdrop.classList.add("is-visible");
      previousBackdrop.classList.remove("is-visible");
      activeBackdropIndex = nextBackdropIndex;
    });
  };

  const restartAnimation = (element) => {
    if (!element) return;
    element.classList.remove("is-changing");
    void element.offsetWidth;
    element.classList.add("is-changing");
  };

  // Shows one hero destination: title, text and photo.
  const setDestination = (index) => {
    activeIndex = ((index % destinations.length) + destinations.length) % destinations.length;
    const destination = destinations[activeIndex];
    title.textContent = destination.name;
    if (outlineTitle) outlineTitle.textContent = destination.name;
    fitHeroTitle();
    restartAnimation(title);
    if (outlineTitle) restartAnimation(outlineTitle);
    if (description) {
      description.textContent = destination.description;
      restartAnimation(description);
    }
    if (heroActions) restartAnimation(heroActions);
    showBackdrop(destination);
    if (planTrip) planTrip.href = `contact.html?destination=${encodeURIComponent(destination.name)}#inquiry`;
  };

  const clearRotationTimer = () => {
    window.clearTimeout(preloadTimer);
    if (rotationTimer) {
      window.clearTimeout(rotationTimer);
      rotationTimer = null;
    }
  };

  // Waits, then moves to the next hero slide.
  const runRotationTimer = (duration) => {
    clearRotationTimer();
    if (reduceMotion || hiddenPaused) return;
    remaining = duration;
    startedAt = Date.now();
    const next = destinations[(activeIndex + 1) % destinations.length];
    // The next photo is fetched about 2 seconds before its turn, and never before the page has loaded.
    preloadTimer = window.setTimeout(() => pageLoaded.then(() => preloadImage(next)), Math.max(0, duration - 2000));
    const timer = window.setTimeout(() => {
      // Keep the current slide until the next photo is here.
      pageLoaded.then(() => preloadImage(next)).then(() => {
        if (rotationTimer !== timer) return;
        setDestination(activeIndex + 1);
        runRotationTimer(ROTATION_MS);
      });
    }, duration);
    rotationTimer = timer;
  };

  const resetRotation = () => {
    clearRotationTimer();
    remaining = ROTATION_MS;
    startedAt = Date.now();
    if (!hiddenPaused && !reduceMotion) runRotationTimer(ROTATION_MS);
  };

  // Pauses the slideshow while the browser tab is hidden.
  const updateVisibilityPause = () => {
    if (document.hidden && !hiddenPaused) {
      hiddenPaused = true;
      if (rotationTimer) {
        clearRotationTimer();
        remaining = Math.max(0, remaining - (Date.now() - startedAt));
      }
    } else if (!document.hidden && hiddenPaused) {
      hiddenPaused = false;
      if (!reduceMotion) runRotationTimer(remaining > 0 ? remaining : ROTATION_MS);
    }
  };
  document.addEventListener("visibilitychange", updateVisibilityPause);
  motionQuery.addEventListener?.("change", (event) => {
    reduceMotion = event.matches;
    buildRain();
    if (reduceMotion) {
      clearRotationTimer();
      hiddenPaused = false;
    } else {
      updateVisibilityPause();
      resetRotation();
    }
  });

  setDestination(0);
  if (document.fonts?.ready) document.fonts.ready.then(fitHeroTitle);
  window.requestAnimationFrame(() => {
    hero.classList.add("is-ready");
    fitHeroTitle();
  });
  runRotationTimer(ROTATION_MS);
})();
