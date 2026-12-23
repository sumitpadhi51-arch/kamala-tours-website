// holidays.js: builds the Holidays page from js/holiday-trips.js (window.HOLIDAY_TRIPS).
// Used by holidays.html only. Everything on the page (cards, counts, filters, trip details)
// comes from that data file, so add or change a trip there, not here.
//
// Contents
//   01. SMALL HELPERS
//   02. CARD AND DETAILS MARKUP
//   03. FILTER STATE (search, duration, style, Odisha place)
//   04. RENDERING THE SECTIONS AND RESULTS
//   05. HONEYMOON ROW AND ECO RETREAT TILES
//   06. STICKY TRIP BAR
//   07. TRIP DETAILS PANEL (dialog, links, Back button)
//   08. 3D TILT FOR PICTURE TILES
//   09. START UP

(() => {
  "use strict";

  const data = window.HOLIDAY_TRIPS;
  if (!data || !Array.isArray(data.trips)) return;
  const trips = data.trips;
  const byId = new Map(trips.map((trip) => [trip.id, trip]));

  // How many cards each category shows before "View all".
  const PER_CATEGORY = 6;
  const CATEGORIES = ["odisha", "domestic", "international", "eco-retreat"];
  const CATEGORY_LABEL = { odisha: "Odisha", domestic: "Domestic", international: "International", "eco-retreat": "Eco Retreat" };
  const DURATIONS = [
    { id: "d3", label: "Up to 3 days", test: (days) => days <= 3 },
    { id: "d5", label: "4–5 days", test: (days) => days >= 4 && days <= 5 },
    { id: "d7", label: "6–7 days", test: (days) => days >= 6 && days <= 7 },
    { id: "d8", label: "8 days or more", test: (days) => days >= 8 }
  ];

  // =========================================
  // 01. SMALL HELPERS
  // =========================================
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
  // Lower case, no accents, hyphens as spaces: used to compare search words.
  const norm = (value) => String(value ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[–—-]/g, " ").replace(/\s+/g, " ").trim();
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const supportsObserver = "IntersectionObserver" in window;

  const ICON = {
    whatsapp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.52 3.48A11.86 11.86 0 0 0 12.08 0C5.5 0 .14 5.36.14 11.94c0 2.1.55 4.16 1.6 5.98L0 24l6.25-1.64a11.9 11.9 0 0 0 5.83 1.52h.01c6.58 0 11.94-5.36 11.94-11.94 0-3.19-1.24-6.19-3.51-8.46ZM12.09 21.85a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.71.97.99-3.62-.24-.37a9.87 9.87 0 0 1-1.52-5.3c0-5.45 4.44-9.89 9.9-9.89a9.82 9.82 0 0 1 7 2.9 9.82 9.82 0 0 1 2.9 7c0 5.46-4.44 9.9-9.92 9.9Zm5.43-7.41c-.3-.15-1.78-.88-2.06-.98-.28-.1-.48-.15-.68.15-.2.3-.78.98-.95 1.18-.18.2-.35.23-.65.08-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.67-2.08-.18-.3-.02-.46.13-.61.13-.13.3-.35.45-.53.15-.18.2-.3.3-.5.1-.2.05-.38-.03-.53-.08-.15-.68-1.63-.93-2.23-.24-.58-.49-.5-.68-.51h-.58c-.2 0-.53.08-.8.38-.28.3-1.05 1.03-1.05 2.5 0 1.48 1.08 2.9 1.23 3.1.15.2 2.12 3.23 5.14 4.53.72.31 1.28.5 1.72.64.72.23 1.37.2 1.89.12.58-.09 1.78-.73 2.03-1.43.25-.7.25-1.3.18-1.43-.08-.13-.28-.2-.58-.35Z"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-6-6 6 6-6 6"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m6 9 6 6 6-6"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M6 6l12 12M18 6 6 18"/></svg>',
    compass: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8 4.8-2.2Z"/></g></svg>',
    moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z"/></svg>'
  };

  // ---- Trip facts ----
  const durationShort = (trip) => (trip.days ? (trip.nights != null ? `${trip.nights}N / ${trip.days}D` : `${trip.days}D`) : "");
  const durationLong = (trip) => (trip.days ? (trip.nights != null ? `${plural(trip.nights, "night")} / ${plural(trip.days, "day")}` : plural(trip.days, "day")) : "");
  const placeName = (trip) => (trip.route && trip.route[0]) || trip.name;
  const hasRoute = (trip) => Array.isArray(trip.route) && trip.route.length > 1;
  const tagLabel = (tag) => { const text = String(tag).replace(/-/g, " "); return text.charAt(0).toUpperCase() + text.slice(1); };
  // Trips with a full day-by-day plan come first. The sort is stable, so the data order is kept otherwise.
  const ordered = (list) => [...list].sort((a, b) => (b.status === "itinerary") - (a.status === "itinerary"));
  const categoryRank = (trip) => CATEGORIES.indexOf(trip.category);
  // The text after "I am interested in your ..." in a WhatsApp message. Never contains a price.
  const inquiryTopic = (trip) => `${trip.name} trip${durationShort(trip) ? ` (${durationShort(trip)})` : ""}`;
  const formHref = (trip) => `contact.html?destination=${encodeURIComponent(trip.name)}#inquiry`;

  // "From ₹10,500 per person", with the right label for the price type.
  const priceLabel = (trip) => {
    if (trip.priceType === "demo" && data.showDemoLabel) return { text: "Demo rate", kind: "demo" };
    if (trip.priceType === "previous-site") return { text: "Rate to be confirmed", kind: "tbc" };
    return null;
  };
  const priceHtml = (trip) => {
    if (typeof trip.price !== "number") return "";
    const label = priceLabel(trip);
    return `<div class="trip-price"><span class="trip-price-line"><span class="trip-price-from">From</span> <strong>₹${trip.price.toLocaleString("en-IN")}</strong>${trip.unit ? ` <span class="trip-price-unit">${esc(trip.unit)}</span>` : ""}</span>${label ? `<span class="trip-price-tag trip-price-tag--${label.kind}">${label.text}</span>` : ""}</div>`;
  };

  // A photo, or a clean branded block when the trip has no photo yet.
  const placeholderHtml = (trip) => `<div class="trip-ph" aria-hidden="true">${ICON.compass}<span>${esc(placeName(trip))}</span></div>`;
  const mediaHtml = (trip, eager = false) => trip.image
    ? `<img src="${esc(trip.image)}" alt="" width="900" height="600" loading="${eager ? "eager" : "lazy"}" decoding="async">`
    : placeholderHtml(trip);
  // A photo that fails to load is swapped for the same block, so no card shows a broken image.
  document.addEventListener("error", (event) => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement) || !image.closest(".trip-media, .trip-hero-media, .tilt-photo")) return;
    const trip = byId.get(image.closest("[data-trip]")?.dataset.trip) || byId.get(image.dataset.tripId);
    image.outerHTML = trip ? placeholderHtml(trip) : "";
  }, true);

  // =========================================
  // 02. CARD AND DETAILS MARKUP
  // =========================================
  // options: tile (vertical card in the Honeymoon row), showCat (category label), reveal, delay
  const cardHtml = (trip, options = {}) => {
    const dur = durationShort(trip);
    const badge = dur ? `<span class="trip-badge">${esc(dur)}</span>` : '<span class="trip-badge trip-badge--soft">Plan on request</span>';
    const route = hasRoute(trip) ? `<p class="trip-route">${trip.route.map(esc).join('<span class="trip-route-sep" aria-hidden="true"> → </span><span class="sr-only">, </span>')}</p>` : "";
    const detail = Array.isArray(trip.highlights) && trip.highlights.length
      ? `<ul class="trip-points">${trip.highlights.slice(0, 3).map((item) => `<li>${esc(item)}</li>`).join("")}</ul>`
      : (trip.summary ? `<p class="trip-summary">${esc(trip.summary)}</p>` : "");
    const delay = options.reveal ? ` style="--d:${options.delay || 0}ms"` : "";
    // Picture tile: the outer wrapper holds the grid position, the reveal and the perspective.
    // Only .tilt-card rotates (js section 08). The arrow and the bottom button use the same
    // "View details" action as the other cards, in the same tab.
    if (options.tile) {
      const place = hasRoute(trip) ? trip.route.map(esc).join(" → ") : (trip.district ? `${esc(trip.district)} district` : "");
      return `<div class="tilt-wrap${options.reveal ? " hz-reveal" : ""}"${delay}>
      <article class="trip-card trip-card--tile tilt-card" data-trip="${esc(trip.id)}">
        <div class="tilt-photo">${trip.image ? `<img src="${esc(trip.image)}" alt="${esc(trip.name)}${trip.route && trip.route[0] && trip.route[0] !== trip.name ? `, ${esc(trip.route[0])}` : ""}" width="900" height="600" loading="lazy" decoding="async">` : placeholderHtml(trip)}</div>
        <div class="tilt-shade" aria-hidden="true"></div>
        <div class="tilt-glow" aria-hidden="true"></div>
        <div class="tilt-top">
          <div class="tilt-title"><h3>${esc(trip.name)}</h3>${place ? `<p class="tilt-place">${place}</p>` : ""}${dur ? `<span class="tilt-badge">${esc(dur)}</span>` : ""}</div>
          <a class="tilt-arrow" href="#trip-${esc(trip.id)}" data-trip-open="${esc(trip.id)}" aria-label="View details for ${esc(trip.name)}">${ICON.arrow}</a>
        </div>
        <a class="tilt-cta" href="#trip-${esc(trip.id)}" data-trip-open="${esc(trip.id)}">View details<span class="sr-only"> for ${esc(trip.name)}</span></a>
      </article>
    </div>`;
    }
    const classes = ["trip-card", options.reveal ? "hz-reveal" : ""].filter(Boolean).join(" ");
    return `<article class="${classes}" data-trip="${esc(trip.id)}"${delay}>
      <div class="trip-media">${mediaHtml(trip)}${badge}</div>
      <div class="trip-body">
        ${options.showCat ? `<p class="trip-cat">${esc(CATEGORY_LABEL[trip.category] || "")}</p>` : ""}
        <h3>${esc(trip.name)}</h3>
        ${route}
        ${detail}
        <div class="trip-foot">
          ${priceHtml(trip)}
          <div class="trip-actions">
            <a class="trip-cta" href="#trip-${esc(trip.id)}" data-trip-open="${esc(trip.id)}">View details<span class="sr-only"> for ${esc(trip.name)}</span>${ICON.arrow}</a>
            <button class="trip-wa" type="button" data-inquiry="${esc(inquiryTopic(trip))}" aria-label="WhatsApp inquiry about ${esc(trip.name)}">${ICON.whatsapp}</button>
          </div>
        </div>
      </div>
    </article>`;
  };

  const listHtml = (items, className) => `<ul class="${className}">${items.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>`;

  // The full details shown inside the panel.
  const detailsHtml = (trip) => {
    const dur = durationLong(trip);
    const hasPlan = trip.status === "itinerary" && Array.isArray(trip.itinerary) && trip.itinerary.length > 0;
    const parts = [];
    parts.push(`<header class="trip-hero" data-trip="${esc(trip.id)}">
      <div class="trip-hero-media">${trip.image ? `<img src="${esc(trip.image)}" alt="" width="1200" height="600" data-trip-id="${esc(trip.id)}">` : placeholderHtml(trip)}</div>
      <div class="trip-hero-copy">
        <p class="trip-hero-cat">${esc(CATEGORY_LABEL[trip.category] || "")}</p>
        <h2 id="trip-dialog-title">${esc(trip.name)}</h2>
        ${hasRoute(trip) ? `<p class="trip-hero-route">${trip.route.map(esc).join('<span aria-hidden="true"> → </span><span class="sr-only">, </span>')}</p>` : ""}
      </div>
    </header>
    <div class="trip-meta">
      <p class="trip-fact"><span>Duration</span><strong>${dur ? esc(dur) : "Plan on request"}</strong></p>
      <p class="trip-fact"><span>Trip type</span><strong>${esc(CATEGORY_LABEL[trip.category] || "Holiday")}</strong></p>
      ${hasRoute(trip) && trip.route.length > 1 ? `<p class="trip-fact"><span>Stops</span><strong>${trip.route.length} places</strong></p>` : ""}
      ${priceHtml(trip)}
    </div>`);

    const body = [];
    if (trip.summary) body.push(`<section class="trip-block"><h3>Overview</h3><p>${esc(trip.summary)}</p></section>`);
    if (Array.isArray(trip.highlights) && trip.highlights.length) body.push(`<section class="trip-block"><h3>Highlights</h3>${listHtml(trip.highlights, "trip-hl")}</section>`);

    if (hasPlan) {
      const days = trip.itinerary.map((day, index) => {
        const open = index === 0;
        const id = `trip-day-${index}`;
        return `<li class="trip-day">
          <h4><button class="trip-day-toggle" type="button" aria-expanded="${open}" aria-controls="${id}"><span class="trip-day-n">Day ${index + 1}</span><span class="trip-day-t">${esc(day.title)}</span>${ICON.chevron}</button></h4>
          <div class="trip-day-panel" id="${id}" role="region" aria-label="Day ${index + 1}: ${esc(day.title)}"${open ? "" : " hidden"}>
            <p>${esc(day.text)}</p>
            ${day.stay ? `<p class="trip-stay">${ICON.moon}<span>Overnight: ${esc(day.stay)}</span></p>` : ""}
          </div>
        </li>`;
      }).join("");
      body.push(`<section class="trip-block"><h3>Day by day</h3><ol class="trip-days">${days}</ol></section>`);
    } else {
      body.push('<section class="trip-block trip-plan-note"><h3>Plan on request</h3><p>Tell us your dates and we\'ll prepare a plan for you.</p></section>');
    }

    const hasInc = Array.isArray(trip.inclusions) && trip.inclusions.length;
    const hasExc = Array.isArray(trip.exclusions) && trip.exclusions.length;
    if (hasInc || hasExc) {
      body.push(`<section class="trip-block trip-incexc${hasInc && hasExc ? "" : " trip-incexc--one"}">
        ${hasInc ? `<div><h3>Inclusions</h3>${listHtml(trip.inclusions, "trip-inc")}</div>` : ""}
        ${hasExc ? `<div><h3>Exclusions</h3>${listHtml(trip.exclusions, "trip-exc")}</div>` : ""}
      </section>`);
    }
    if (Array.isArray(trip.notes) && trip.notes.length) body.push(`<section class="trip-block"><h3>Good to know</h3>${listHtml(trip.notes, "trip-notes")}</section>`);

    parts.push(`<div class="trip-detail-body">${body.join("")}</div>`);
    return parts.join("");
  };

  const barHtml = (trip) => `<button class="button button-accent" type="button" data-inquiry="${esc(inquiryTopic(trip))}">WhatsApp inquiry <span aria-hidden="true">↗</span></button>
    <a class="button hz-btn-ghost" href="${esc(formHref(trip))}">Send inquiry form</a>`;

  // =========================================
  // 03. FILTER STATE
  // =========================================
  const state = { query: "", duration: "", style: "", place: "" };
  const expanded = { odisha: false, domestic: false, international: false, "eco-retreat": false };
  const searchText = new Map(trips.map((trip) => [trip.id, norm([trip.name, (trip.route || []).join(" "), (trip.highlights || []).join(" "), (trip.tags || []).join(" ")].join(" "))]));
  const places = (Array.isArray(data.odishaPlaces) ? data.odishaPlaces : []).map((place) => ({ name: place.name, trips: (place.trips || []).filter((id) => byId.has(id)) }));

  const isFiltering = () => Boolean(norm(state.query) || state.duration || state.style);

  const matchesFilters = (trip) => {
    const words = norm(state.query).split(" ").filter(Boolean);
    if (words.length && !words.every((word) => searchText.get(trip.id).includes(word))) return false;
    if (state.duration) {
      const range = DURATIONS.find((item) => item.id === state.duration);
      if (!trip.days || !range || !range.test(trip.days)) return false;   // trips with no days only show with no duration chosen
    }
    if (state.style && !(trip.tags || []).includes(state.style)) return false;
    return true;
  };
  const filteredTrips = () => trips.filter(matchesFilters).sort((a, b) => categoryRank(a) - categoryRank(b) || (b.status === "itinerary") - (a.status === "itinerary"));

  // =========================================
  // 04. RENDERING THE SECTIONS AND RESULTS
  // =========================================
  const searchForm = $("#hz-search-form");
  const searchInput = $("#hz-search");
  const searchHint = $("#hz-search-hint");
  const durationHost = $("#filter-duration");
  const styleHost = $("#filter-style");
  const countEl = $("#trip-count");
  const clearButton = $("#clear-all");
  const resultsSection = $("#trip-results");
  const resultsGrid = $("#results-grid");
  const resultsEmpty = $("#results-empty");
  const emptyWhatsApp = $("#empty-whatsapp");
  const placesHost = $("#odisha-places");
  const placeNote = $("#odisha-place-note");

  // ---- Scroll reveal for the first render (own observer, because cards are drawn by script) ----
  const revealObserver = (!reduceMotion && supportsObserver)
    ? new IntersectionObserver((entries, observer) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-in");
      observer.unobserve(entry.target);
    }), { threshold: 0.08, rootMargin: "0px 0px -30px 0px" })
    : null;
  if (revealObserver) document.documentElement.classList.add("hz-motion");
  const observeReveals = (root) => $$(".hz-reveal", root).forEach((item) => (revealObserver ? revealObserver.observe(item) : item.classList.add("is-in")));

  // Style chips come from the tags in the data, most common first.
  const styleOptions = (() => {
    const counts = new Map();
    trips.forEach((trip) => (trip.tags || []).forEach((tag) => counts.set(tag, (counts.get(tag) || 0) + 1)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([tag]) => ({ id: tag, label: tagLabel(tag) }));
  })();

  const buildChips = (host, key, items) => {
    host.innerHTML = items.map((item) => `<button class="hz-chip" type="button" aria-pressed="false" data-filter="${key}" data-value="${esc(item.id)}">${esc(item.label)}</button>`).join("");
  };
  const buildPlaceChips = () => {
    if (!placesHost || !places.length) return;
    const all = `<button class="hz-chip" type="button" aria-pressed="true" data-place="">All Odisha</button>`;
    placesHost.innerHTML = all + places.map((place) => `<button class="hz-chip" type="button" aria-pressed="false" data-place="${esc(place.name)}">${esc(place.name)} <span class="hz-chip-n">${place.trips.length}</span></button>`).join("");
  };

  // Keeps every control in step with the state.
  const syncControls = () => {
    $$("[data-filter]").forEach((chip) => chip.setAttribute("aria-pressed", String(state[chip.dataset.filter] === chip.dataset.value)));
    $$("[data-place]").forEach((chip) => chip.setAttribute("aria-pressed", String(state.place === chip.dataset.place)));
    if (searchInput && searchInput.value !== state.query) searchInput.value = state.query;
  };

  const categoryTrips = (category) => {
    let list = ordered(trips.filter((trip) => trip.category === category));
    if (category === "odisha" && state.place) {
      const place = places.find((item) => item.name === state.place);
      if (place) list = list.filter((trip) => place.trips.includes(trip.id));
    }
    return list;
  };

  const renderCategory = (category, initial = false) => {
    const grid = $(`#${category}-grid`);
    const more = $(`#${category}-more`);
    if (!grid) return;
    const list = categoryTrips(category);
    const shown = expanded[category] ? list : list.slice(0, PER_CATEGORY);
    grid.innerHTML = shown.map((trip, index) => cardHtml(trip, { tile: true, reveal: initial, delay: (index % 3) * 90 })).join("");
    if (initial) observeReveals(grid);
    if (more) {
      more.hidden = list.length <= PER_CATEGORY;
      more.setAttribute("aria-expanded", String(Boolean(expanded[category])));
      more.querySelector("span").textContent = expanded[category] ? "Show less" : `View all ${list.length} trips`;
    }
  };

  const renderResults = () => {
    const list = filteredTrips();
    resultsGrid.innerHTML = list.map((trip) => cardHtml(trip, { tile: true, showCat: true })).join("");
    resultsGrid.hidden = list.length === 0;
    resultsEmpty.hidden = list.length !== 0;
    if (!list.length && emptyWhatsApp) {
      const q = state.query.trim();
      emptyWhatsApp.dataset.inquiry = q ? `custom trip plan around "${q}"` : "custom trip plan";
    }
    return list.length;
  };

  const describeFilters = () => {
    const bits = [];
    if (norm(state.query)) bits.push(`“${state.query.trim()}”`);
    const range = DURATIONS.find((item) => item.id === state.duration);
    if (range) bits.push(range.label.toLowerCase());
    if (state.style) bits.push(tagLabel(state.style).toLowerCase());
    return bits.join(" · ");
  };

  const update = (options = {}) => {
    const filtering = isFiltering();
    if (filtering) state.place = "";           // place chips only work inside the Odisha section
    syncControls();

    CATEGORIES.forEach((category) => { const section = $(`#${category}`); if (section) section.hidden = filtering; });
    resultsSection.hidden = !filtering;
    clearButton.hidden = !filtering;

    if (filtering) {
      if (placeNote) placeNote.textContent = "";
      const count = renderResults();
      countEl.textContent = count ? `${plural(count, "trip")} match · ${describeFilters()}` : `No trips match · ${describeFilters()}`;
      if (searchHint) {
        const hasQuery = Boolean(norm(state.query));
        searchHint.innerHTML = hasQuery ? `${count ? plural(count, "trip") + " found." : "No trips found."} <button type="button" class="hz-link" data-action="to-results">${count ? "See results" : "See suggestions"} ↓</button>` : "";
      }
    } else {
      CATEGORIES.forEach((category) => renderCategory(category, options.initial));
      countEl.textContent = "";
      if (searchHint) searchHint.textContent = "";
      if (placeNote) {
        const n = categoryTrips("odisha").length;
        placeNote.textContent = state.place ? `Showing ${plural(n, "Odisha trip")} for ${state.place}.` : "";
      }
    }
    updateBarActive();
  };

  const clearAll = () => {
    state.query = ""; state.duration = ""; state.style = ""; state.place = "";
    update();
  };

  const scrollToResults = () => {
    const target = $("#trip-count");
    (target || resultsSection).scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" });
  };

  // =========================================
  // 05. HONEYMOON ROW
  // =========================================
  const renderHoneymoon = () => {
    const row = $("#honeymoon-row");
    if (!row) return;
    const list = ordered(trips.filter((trip) => (trip.tags || []).includes("honeymoon")));
    row.innerHTML = list.map((trip) => `<div class="hz-row-item">${cardHtml(trip, { tile: true })}</div>`).join("");
    const prev = $("#honeymoon-prev");
    const next = $("#honeymoon-next");
    const sync = () => {
      const max = row.scrollWidth - row.clientWidth - 2;
      prev.disabled = row.scrollLeft <= 2;
      next.disabled = row.scrollLeft >= max;
    };
    const step = (direction) => row.scrollBy({ left: direction * Math.max(280, row.clientWidth * 0.8), behavior: reduceMotion ? "auto" : "smooth" });
    prev.addEventListener("click", () => step(-1));
    next.addEventListener("click", () => step(1));
    row.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync, { passive: true });
    sync();
  };

  // Eco Retreat: one picture tile for each of the eight retreats (the detailed list is drawn by holidays-hero-eco.js).
  const renderEcoTiles = () => {
    const host = $("#eco-tiles");
    if (!host) return;
    host.innerHTML = trips.filter((trip) => trip.category === "eco-retreat").map((trip, index) => cardHtml(trip, { tile: true, reveal: true, delay: (index % 4) * 80 })).join("");
    observeReveals(host);
  };

  // =========================================
  // 06. STICKY TRIP BAR
  // =========================================
  const tripBar = $("#trip-bar");
  const barLinks = tripBar ? $$("a[href^='#']", tripBar) : [];
  let barFrame = 0;
  let activeId = "";

  function updateBarActive() {
    if (!tripBar) return;
    tripBar.classList.toggle("is-stuck", window.scrollY > 0 && tripBar.getBoundingClientRect().top <= 0);
    const line = tripBar.offsetHeight + 40;
    let current = "";
    barLinks.forEach((link) => {
      const section = document.getElementById(link.getAttribute("href").slice(1));
      if (!section || section.hidden) return;
      const rect = section.getBoundingClientRect();
      if (rect.top <= line && rect.bottom > line) current = section.id;
    });
    if (current === activeId) return;
    activeId = current;
    barLinks.forEach((link) => {
      const on = link.getAttribute("href") === `#${current}`;
      link.classList.toggle("is-active", on);
      if (on) link.setAttribute("aria-current", "location"); else link.removeAttribute("aria-current");
      // Keep the active link visible inside the bar on phones, without moving the page.
      if (on) {
        const nav = link.parentElement;
        const target = link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2;
        if (nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: Math.max(0, target), behavior: reduceMotion ? "auto" : "smooth" });
      }
    });
  }
  const requestBarUpdate = () => {
    if (barFrame) return;
    barFrame = window.requestAnimationFrame(() => { barFrame = 0; updateBarActive(); });
  };

  // =========================================
  // 07. TRIP DETAILS PANEL
  // =========================================
  const dialog = $("#trip-dialog");
  const dialogContent = $("#trip-dialog-content");
  const dialogBar = $("#trip-dialog-bar");
  const statusBox = $("#inquiry-status");
  let statusHome = null;
  let lastFocus = null;
  let openPushed = false;      // true when opening added a history entry (so closing can go Back)

  const tripIdFromHash = () => {
    try {
      const match = /^#trip-(.+)$/.exec(decodeURIComponent(window.location.hash));
      return match ? match[1] : null;
    } catch (error) { return null; }
  };

  const lockScroll = () => {
    const bar = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.setProperty("--hz-sbw", `${Math.max(0, bar)}px`);
    document.documentElement.classList.add("hz-lock");
  };
  const unlockScroll = () => document.documentElement.classList.remove("hz-lock");

  // The WhatsApp message notice sits on the page, which a modal covers, so it moves into the panel while it is open.
  const statusIntoDialog = () => {
    if (!statusBox || statusHome) return;
    statusHome = { parent: statusBox.parentNode, next: statusBox.nextSibling };
    dialog.appendChild(statusBox);
  };
  const statusBackHome = () => {
    if (!statusBox || !statusHome) return;
    statusHome.parent.insertBefore(statusBox, statusHome.next);
    statusHome = null;
  };

  const openTrip = (trip) => {
    dialogContent.innerHTML = detailsHtml(trip);
    dialogBar.innerHTML = barHtml(trip);
    if (!dialog.open) {
      lockScroll();
      statusIntoDialog();
      dialog.showModal();
    }
    dialogContent.scrollTop = 0;
  };

  // The address bar and the panel stay in step: #trip-<id> opens it, anything else closes it.
  const syncFromHash = (initial = false) => {
    const id = tripIdFromHash();
    const trip = id ? byId.get(id) : null;
    if (trip) {
      openPushed = !initial;
      openTrip(trip);
    } else if (dialog.open) {
      dialog.close();
    }
  };

  // Runs for every way of closing: X, Esc, a click outside, or the browser Back button.
  dialog.addEventListener("close", () => {
    unlockScroll();
    statusBackHome();
    if (tripIdFromHash()) {
      if (openPushed) window.history.back();
      else window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    openPushed = false;
    if (lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true });
    lastFocus = null;
  });
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  $(".trip-close", dialog).addEventListener("click", () => dialog.close());

  // Day accordion.
  dialogContent.addEventListener("click", (event) => {
    const toggle = event.target.closest(".trip-day-toggle");
    if (!toggle) return;
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    document.getElementById(toggle.getAttribute("aria-controls")).hidden = open;
  });

  // =========================================
  // 08. 3D TILT FOR PICTURE TILES
  // =========================================
  // One pointer listener on the page content, so tiles added later (search, filters, "View all") tilt too.
  // Only a mouse tilts. Phones, tablets, the keyboard and reduced motion get flat cards.
  // The pointer is measured against the outer wrapper (.tilt-wrap), which never rotates.
  const tiltQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
  const tiltState = new Map();
  let tiltFrame = 0;
  let tiltCurrent = null;

  const tiltStep = () => {
    tiltFrame = 0;
    let moving = false;
    tiltState.forEach((state, wrap) => {
      state.current.x += (state.target.x - state.current.x) * 0.12;
      state.current.y += (state.target.y - state.current.y) * 0.12;
      const rest = Math.abs(state.target.x - state.current.x) < 0.02 && Math.abs(state.target.y - state.current.y) < 0.02;
      if (rest && state.leaving) {
        state.card.style.transform = "";
        tiltState.delete(wrap);
        return;
      }
      state.card.style.transform = `rotateX(${state.current.y}deg) rotateY(${state.current.x}deg)`;
      if (!rest) moving = true;
    });
    if (moving) tiltFrame = window.requestAnimationFrame(tiltStep);
  };
  const tiltWake = () => { if (!tiltFrame) tiltFrame = window.requestAnimationFrame(tiltStep); };
  const tiltLeave = (wrap) => {
    const state = tiltState.get(wrap);
    if (!state) return;
    state.target.x = 0;
    state.target.y = 0;
    state.leaving = true;
    tiltWake();
  };

  const tiltRoot = $("#main-content") || document.body;
  tiltRoot.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || !tiltQuery.matches || reduceMotion) return;
    const wrap = event.target.closest(".tilt-wrap");
    if (tiltCurrent && tiltCurrent !== wrap) tiltLeave(tiltCurrent);
    tiltCurrent = wrap;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    let state = tiltState.get(wrap);
    if (!state) {
      state = { card: wrap.querySelector(".tilt-card"), current: { x: 0, y: 0 }, target: { x: 0, y: 0 }, leaving: false };
      tiltState.set(wrap, state);
    }
    state.leaving = false;
    state.target.x = ((event.clientX - rect.left) / rect.width - 0.5) * 16;
    state.target.y = ((event.clientY - rect.top) / rect.height - 0.5) * -16;
    // The soft light follows the pointer.
    state.card.style.setProperty("--mx", `${((event.clientX - rect.left) / rect.width) * 100}%`);
    state.card.style.setProperty("--my", `${((event.clientY - rect.top) / rect.height) * 100}%`);
    tiltWake();
  });
  tiltRoot.addEventListener("pointerleave", () => { if (tiltCurrent) tiltLeave(tiltCurrent); tiltCurrent = null; });
  // Tiles redrawn by search or filters: forget the ones that no longer exist.
  document.addEventListener("scroll", () => tiltState.forEach((state, wrap) => { if (!wrap.isConnected) tiltState.delete(wrap); }), { passive: true });

  // =========================================
  // 09. START UP
  // =========================================
  let pressedAt = null;
  document.addEventListener("pointerdown", (event) => { pressedAt = { x: event.clientX, y: event.clientY }; }, true);

  document.addEventListener("click", (event) => {
    // "View details" link: let the browser add #trip-<id>; remember where to return focus.
    const link = event.target.closest("[data-trip-open]");
    if (link) { lastFocus = link; return; }

    // A click anywhere else on a card opens it too (not on buttons, and not at the end of a swipe).
    const card = event.target.closest(".trip-card");
    if (card && !event.target.closest("a, button")) {
      if (pressedAt && Math.hypot(event.clientX - pressedAt.x, event.clientY - pressedAt.y) > 10) return;
      lastFocus = card.querySelector("[data-trip-open]");
      window.location.hash = `trip-${card.dataset.trip}`;
      return;
    }

    // Filter chips.
    const chip = event.target.closest("[data-filter]");
    if (chip) {
      const key = chip.dataset.filter;
      state[key] = state[key] === chip.dataset.value ? "" : chip.dataset.value;
      update();
      return;
    }
    const placeChip = event.target.closest("[data-place]");
    if (placeChip) {
      const value = placeChip.dataset.place;
      state.place = state.place === value ? "" : value;
      expanded.odisha = false;
      update();
      return;
    }

    // Other buttons.
    const more = event.target.closest(".hz-more");
    if (more) {
      const category = more.dataset.category;
      expanded[category] = !expanded[category];
      renderCategory(category);
      if (!expanded[category]) {
        const section = document.getElementById(category);
        if (section && section.getBoundingClientRect().top < 0) section.scrollIntoView({ block: "start" });
      }
      return;
    }
    if (event.target.closest("#clear-all, #empty-clear")) { clearAll(); searchInput?.focus({ preventScroll: true }); return; }
    if (event.target.closest("[data-action='to-results']")) { scrollToResults(); return; }

    // A bar link to a section that is hidden by an active search first clears the search.
    const barLink = event.target.closest("#trip-bar a");
    if (barLink && isFiltering()) clearAll();
  });

  searchInput?.addEventListener("input", () => { state.query = searchInput.value; update(); });
  searchForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (isFiltering()) scrollToResults();
  });
  window.addEventListener("hashchange", () => syncFromHash(false));
  window.addEventListener("scroll", requestBarUpdate, { passive: true });
  window.addEventListener("resize", requestBarUpdate, { passive: true });

  // Counts that come from the data.
  $$("[data-count]").forEach((node) => {
    const key = node.dataset.count;
    node.textContent = String(key === "honeymoon" ? trips.filter((trip) => (trip.tags || []).includes("honeymoon")).length : trips.filter((trip) => trip.category === key).length);
  });

  buildChips(durationHost, "duration", DURATIONS);
  buildChips(styleHost, "style", styleOptions);
  buildPlaceChips();
  renderHoneymoon();
  renderEcoTiles();
  update({ initial: true });

  // The cards are drawn by script, so land on the section or trip named in the address once they exist.
  const hashId = decodeURIComponent(window.location.hash.slice(1) || "");
  if (tripIdFromHash()) {
    syncFromHash(true);
  } else if (hashId) {
    const target = document.getElementById(hashId);
    if (target) window.requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
  }
  updateBarActive();
})();
