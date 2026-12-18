// ========================================
// 01. PAGE CONTENT RENDERING
// ========================================
(() => {
  const data = window.TRAVEL_DATA;
  if (!data) return;

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);

  const delayStyle = (ms) => `--reveal-delay:${ms}ms`;
  const slugify = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  const renderDestinationCard = (destination, index) => `
    <article class="destination-card reveal" style="${delayStyle((index % 3) * 90)}">
      <img class="destination-card-image" src="${escapeHtml(destination.image)}" alt="${escapeHtml(destination.name)} destination" loading="lazy" decoding="async" width="900" height="1125">
      <span class="destination-card-index" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>
      <div class="destination-card-content"><span>${escapeHtml(destination.category)}</span><h4>${escapeHtml(destination.name)}</h4><p>${escapeHtml(destination.description)}</p><button class="text-link text-link-light" type="button" data-inquiry="${escapeHtml(destination.inquiry)}">Ask about this place <span aria-hidden="true">→</span></button></div>
    </article>`;

  const renderTourCard = (tour, index) => `
    <article class="tour-card reveal" style="${delayStyle((index % 3) * 90)}">
      <div class="tour-card-media"><img class="tour-card-image" src="${escapeHtml(tour.image)}" alt="${escapeHtml(tour.name)}" loading="lazy" decoding="async" width="900" height="620"><span class="tour-region">Travel idea</span></div>
      <div class="tour-card-body"><h3>${escapeHtml(tour.name)}</h3><p>${escapeHtml(tour.description)}</p><button class="text-link" type="button" data-inquiry="${escapeHtml(tour.inquiry)}">Ask for details <span aria-hidden="true">→</span></button></div>
    </article>`;

  const renderPackageCard = (item, index) => `
    <article class="package-card reveal" style="${delayStyle((index % 3) * 90)}">
      <div class="package-card-media"><img class="package-card-image" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy" decoding="async" width="900" height="590"><span class="package-duration">${escapeHtml(item.duration)}${item.destination ? ` · ${escapeHtml(item.destination)}` : ""}</span></div>
      <div class="package-card-body"><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.description)}</p><div class="package-card-foot"><span class="package-price">Contact Us For Package Details</span><button class="text-link" type="button" data-inquiry="${escapeHtml(item.inquiry)}">Inquire about this package <span aria-hidden="true">→</span></button></div></div>
    </article>`;

  const renderPackageCategory = (category, index) => `
    <a class="package-category reveal" style="${delayStyle(index * 70)}" href="${escapeHtml(category.href)}">
      <img src="${escapeHtml(category.image)}" alt="" loading="lazy" decoding="async" width="700" height="880">
      <span class="package-category-shade" aria-hidden="true"></span>
      <span class="package-category-copy"><small>${escapeHtml(category.tag)}</small><strong>${escapeHtml(category.name)}</strong><span class="package-category-link">Explore <span aria-hidden="true">↗</span></span></span>
    </a>`;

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
    plane: '<path d="m21 3-7 18-3-8-8-3 18-7ZM11 13l5-5"></path>',
    document: '<path d="M6 3h9l4 4v14H6zM15 3v5h4M9 12h7m-7 4h7"></path>',
    train: '<rect x="5" y="3" width="14" height="15" rx="3"></rect><path d="M8 7h8m-8 4h8M5 15h14M8 21l2-3m6 3-2-3"></path>'
  };

  const renderServiceCard = (service, index) => `
    <article class="service-card reveal" id="service-${slugify(service.name)}" style="${delayStyle((index % 3) * 70)}">
      <div class="service-card-media"><img src="${escapeHtml(service.image)}" alt="" loading="lazy" decoding="async" width="900" height="560"><span class="service-icon"><svg viewBox="0 0 24 24" aria-hidden="true">${serviceIconMarkup[service.icon] || serviceIconMarkup.compass}</svg></span></div>
      <div class="service-card-body"><h3>${escapeHtml(service.name)}</h3><p>${escapeHtml(service.description)}</p><button class="text-link" type="button" data-inquiry="${escapeHtml(service.name)}">Ask about this service <span aria-hidden="true">→</span></button></div>
    </article>`;

  const populate = (selector, html) => {
    const element = document.querySelector(selector);
    if (element) element.innerHTML = html;
  };

  populate("#home-package-categories", data.packageCategories ? data.packageCategories.map(renderPackageCategory).join("") : "");
  populate("#home-destination-groups", data.homeDestinationGroups.map((group) => `
    <section class="destination-group" aria-label="${escapeHtml(group.title)}"><div class="destination-group-head"><h3>${escapeHtml(group.title)}</h3><a href="${escapeHtml(group.href)}">View all →</a></div><div class="destination-grid">${group.items.map(renderDestinationCard).join("")}</div></section>`).join(""));
  populate("#home-packages", data.featuredPackages.map(renderPackageCard).join(""));
  populate("#odisha-packages", data.odishaPackages.map(renderPackageCard).join(""));
  populate("#odisha-tours", data.odishaTourDestinations.map(renderTourCard).join(""));
  populate("#eco-retreat-tours", data.ecoRetreatTours.map(renderTourCard).join(""));
  populate("#domestic-tours", data.domesticTours.map(renderTourCard).join(""));
  populate("#international-tours", data.internationalTours.map(renderTourCard).join(""));
  populate("#home-services", data.services.map(renderServiceCard).join(""));
  populate("#about-services", data.services.map(renderServiceCard).join(""));
  populate("#all-services", data.services.map(renderServiceCard).join(""));
  if (location.hash.startsWith("#service-")) {
    const targetService = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (targetService) requestAnimationFrame(() => targetService.scrollIntoView({ block: "start" }));
  }

  // ========================================
  // 02. HERO DESTINATION SLIDER
  // ========================================
  const hero = document.querySelector(".hero");
  const backdropLayers = [document.querySelector("#hero-backdrop-a"), document.querySelector("#hero-backdrop-b")];
  const title = document.querySelector("#hero-destination");
  const outlineTitle = document.querySelector("#hero-destination-outline");
  const description = document.querySelector("#hero-description");
  const heroActions = document.querySelector(".hero-actions");
  const counter = document.querySelector("#hero-counter-current");
  const planTrip = document.querySelector("#hero-plan-trip");
  const thumbnailRail = document.querySelector("#hero-thumbnails");
  if (!hero || backdropLayers.some((layer) => !layer) || !title || !thumbnailRail) return;

  const destinations = data.heroDestinations;
  if (!Array.isArray(destinations) || destinations.length === 0) return;

  const ROTATION_MS = 6800;
  hero.style.setProperty("--hero-interval", `${ROTATION_MS}ms`);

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
    const maxByVw = window.innerWidth * (compact ? 0.2 : 0.158);
    const maxByVh = window.innerHeight * (compact ? 0.19 : 0.3);
    const maxSize = Math.min(maxByVw, maxByVh, 238);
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
  let paused = false;
  let hovering = false;
  let focusWithin = false;
  const preloaded = new Set();

  const preloadImage = (destination) => {
    if (!destination || preloaded.has(destination.image)) return;
    preloaded.add(destination.image);
    const image = new Image();
    image.src = destination.image;
  };

  const showBackdrop = (destination) => {
    const nextBackdropIndex = activeBackdropIndex < 0 ? 0 : 1 - activeBackdropIndex;
    const nextBackdrop = backdropLayers[nextBackdropIndex];
    nextBackdrop.style.backgroundImage = `url("${destination.image}")`;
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

  const scrollThumbIntoRail = (thumb) => {
    if (!thumb) return;
    const railWidth = thumbnailRail.clientWidth;
    const targetLeft = thumb.offsetLeft - (railWidth - thumb.offsetWidth) / 2;
    const maxLeft = thumbnailRail.scrollWidth - railWidth;
    const left = Math.max(0, Math.min(targetLeft, maxLeft));
    if (Math.abs(left - thumbnailRail.scrollLeft) < 2) return;
    thumbnailRail.scrollTo({ left, behavior: reduceMotion ? "auto" : "smooth" });
  };

  const setDestination = (index, options = {}) => {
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
    preloadImage(destinations[(activeIndex + 1) % destinations.length]);
    if (counter) counter.textContent = String(activeIndex + 1).padStart(2, "0");
    if (planTrip) planTrip.href = `contact.html?destination=${encodeURIComponent(destination.name)}#inquiry`;
    thumbnailRail.querySelectorAll(".hero-thumb").forEach((button, buttonIndex) => {
      const isActive = buttonIndex === activeIndex;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
      if (isActive) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
    const activeThumb = thumbnailRail.querySelector(`[data-hero-index="${activeIndex}"]`);
    if (activeThumb && options.scroll !== false) scrollThumbIntoRail(activeThumb);
  };

  thumbnailRail.innerHTML = destinations.map((destination, index) => `
    <button class="hero-thumb${index === 0 ? " is-active" : ""}" type="button" aria-label="Show ${escapeHtml(destination.name)}, destination ${index + 1} of ${destinations.length}" aria-pressed="${index === 0}"${index === 0 ? ' aria-current="true"' : ""} data-hero-index="${index}"><img src="${escapeHtml(destination.thumb)}" alt="" loading="lazy" decoding="async" width="220" height="165"><span class="hero-thumb-label">${escapeHtml(destination.name)}</span></button>`).join("");

  const clearRotationTimer = () => {
    if (rotationTimer) {
      window.clearTimeout(rotationTimer);
      rotationTimer = null;
    }
  };

  const runRotationTimer = (duration) => {
    clearRotationTimer();
    if (reduceMotion) return;
    remaining = duration;
    startedAt = Date.now();
    rotationTimer = window.setTimeout(() => {
      setDestination(activeIndex + 1);
      runRotationTimer(ROTATION_MS);
    }, duration);
  };

  const resetRotation = () => {
    clearRotationTimer();
    remaining = ROTATION_MS;
    startedAt = Date.now();
    if (!paused && !reduceMotion) runRotationTimer(ROTATION_MS);
  };

  const updatePauseState = () => {
    const shouldPause = hovering || focusWithin || document.hidden;
    if (shouldPause && !paused) {
      paused = true;
      if (rotationTimer) {
        clearRotationTimer();
        remaining = Math.max(0, remaining - (Date.now() - startedAt));
      }
      thumbnailRail.classList.add("is-paused");
    } else if (!shouldPause && paused) {
      paused = false;
      thumbnailRail.classList.remove("is-paused");
      if (!reduceMotion) runRotationTimer(remaining > 0 ? remaining : ROTATION_MS);
    }
  };

  thumbnailRail.addEventListener("click", (event) => {
    const button = event.target.closest("[data-hero-index]");
    if (!button) return;
    setDestination(Number(button.dataset.heroIndex));
    resetRotation();
  });

  thumbnailRail.addEventListener("keydown", (event) => {
    const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
    if (!keys.includes(event.key)) return;
    const button = event.target.closest("[data-hero-index]");
    if (!button) return;
    event.preventDefault();
    let nextIndex = activeIndex;
    if (event.key === "ArrowLeft") nextIndex = activeIndex - 1;
    if (event.key === "ArrowRight") nextIndex = activeIndex + 1;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = destinations.length - 1;
    setDestination(nextIndex);
    resetRotation();
    thumbnailRail.querySelector(`[data-hero-index="${activeIndex}"]`)?.focus();
  });

  thumbnailRail.addEventListener("pointerenter", () => { hovering = true; updatePauseState(); });
  thumbnailRail.addEventListener("pointerleave", () => { hovering = false; updatePauseState(); });
  thumbnailRail.addEventListener("focusin", (event) => {
    if (!event.target.matches?.(":focus-visible")) return;
    focusWithin = true;
    updatePauseState();
  });
  thumbnailRail.addEventListener("focusout", (event) => {
    if (thumbnailRail.contains(event.relatedTarget)) return;
    focusWithin = false;
    updatePauseState();
  });
  document.addEventListener("visibilitychange", updatePauseState);
  motionQuery.addEventListener?.("change", (event) => {
    reduceMotion = event.matches;
    buildRain();
    if (reduceMotion) {
      clearRotationTimer();
      thumbnailRail.classList.remove("is-paused");
      paused = false;
    } else {
      updatePauseState();
      resetRotation();
    }
  });

  preloadImage(destinations[0]);
  setDestination(0, { scroll: false });
  if (document.fonts?.ready) document.fonts.ready.then(fitHeroTitle);
  window.requestAnimationFrame(() => {
    hero.classList.add("is-ready");
    fitHeroTitle();
  });
  runRotationTimer(ROTATION_MS);
})();
