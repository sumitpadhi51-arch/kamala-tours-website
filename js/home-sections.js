// home-sections.js: builds the homepage destinations and holiday experience cards.
// Used by index.html only.

(() => {
  const data = window.TRAVEL_DATA;
  if (!data || document.body.dataset.page !== "home") return;

  const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  // ---- Automatic slides ----
  // Time each card stays open, in milliseconds.
  const SLIDE_MS = 4000;
  const swipeQuery = window.matchMedia("(max-width: 760px)");
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Opens the cards of a row in turn and adds a dot for each one.
  // swipes: the row scrolls sideways now. plays: it may move by itself now.
  const autoSlide = ({ row, names, watch, swipes, plays }) => {
    const cards = [...row.children];
    const controls = document.createElement("div");
    controls.className = "slide-controls";
    controls.innerHTML = names.map((name) => `<button type="button" class="slide-dot" aria-label="Show ${escapeHtml(name)}"></button>`).join("");
    row.after(controls);
    const dots = [...controls.children];

    let active = 0;
    let timer;
    let hovering = false;
    let touching = false;
    let onScreen = false;
    let ownScrollUntil = 0;

    // Desktop positions (see css/home-sections.css). Widths are read only when the row is resized.
    const GAP = 14;
    const OPEN = 2.6; // the open panel is this many narrow panels wide
    let narrow = 0;
    const place = () => {
      let left = 0;
      cards.forEach((card, i) => {
        const cut = i === active ? 0 : (narrow * (OPEN - 1)) / 2;
        card.style.setProperty("--x", `${left - cut}px`);
        card.style.setProperty("--cut", `${cut}px`);
        left += narrow * (i === active ? OPEN : 1) + GAP;
      });
    };
    // Sizes change without animating.
    const measure = () => {
      narrow = Math.max(0, (row.clientWidth - GAP * (cards.length - 1)) / (OPEN + cards.length - 1));
      row.classList.add("no-anim");
      row.style.setProperty("--open", `${narrow * OPEN}px`);
      row.style.setProperty("--narrow", `${Math.max(0, narrow - 36)}px`);
      place();
      cards.forEach((card) => card.style.setProperty("--drop", `${card.querySelector(".experience-panel-more").offsetHeight}px`));
      void row.offsetWidth;
      requestAnimationFrame(() => row.classList.remove("no-anim"));
    };

    const open = (index) => {
      active = index;
      cards.forEach((card, i) => card.classList.toggle("is-open", i === index));
      dots.forEach((dot, i) => dot.setAttribute("aria-current", String(i === index)));
      place();
    };

    // Opens a card. On a swipe row only the row scrolls, never the page.
    const show = (index) => {
      open(index);
      if (!swipes()) return;
      ownScrollUntil = Date.now() + 900;
      row.scrollTo({ left: cards[index].offsetLeft - cards[0].offsetLeft, behavior: motionQuery.matches ? "auto" : "smooth" });
    };

    // The card nearest the left edge of a swipe row.
    const nearest = () => {
      const distance = cards.map((card) => Math.abs(card.offsetLeft - cards[0].offsetLeft - row.scrollLeft));
      return distance.indexOf(Math.min(...distance));
    };

    const canPlay = () => onScreen && !document.hidden && !hovering && !touching
      && plays() && !motionQuery.matches && !row.querySelector(":focus-visible");

    // One timer per row: every change of state restarts the four-second wait.
    const schedule = () => {
      window.clearTimeout(timer);
      if (canPlay()) timer = window.setTimeout(() => { show((active + 1) % cards.length); schedule(); }, SLIDE_MS);
    };

    cards.forEach((card, index) => {
      // A short wait for the mouse, so crossing the row does not make the panels jump.
      let wait;
      card.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "mouse") wait = window.setTimeout(() => open(index), 100);
        else if (!swipes()) open(index);
      });
      card.addEventListener("pointerleave", () => window.clearTimeout(wait));
      card.addEventListener("focusin", () => open(index));
    });
    dots.forEach((dot, index) => dot.addEventListener("click", () => { show(index); schedule(); }));

    row.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") { hovering = true; schedule(); } });
    row.addEventListener("pointerleave", () => { hovering = false; schedule(); });
    row.addEventListener("focusin", schedule);
    row.addEventListener("focusout", () => window.setTimeout(schedule, 0));
    row.addEventListener("touchstart", () => { touching = true; ownScrollUntil = 0; schedule(); }, { passive: true });
    ["touchend", "touchcancel"].forEach((type) => row.addEventListener(type, () => { touching = false; schedule(); }, { passive: true }));
    // A visitor's own swipe or wheel scroll picks the current card, once, when it stops.
    let settleTimer;
    const ownSwipe = () => swipes() && Date.now() >= ownScrollUntil;
    const settle = () => {
      window.clearTimeout(settleTimer);
      if (!ownSwipe()) return;
      open(nearest());
      schedule();
    };
    row.addEventListener("scroll", () => {
      if (!ownSwipe()) return;
      window.clearTimeout(timer);
      if (!("onscrollend" in window)) {
        window.clearTimeout(settleTimer);
        settleTimer = window.setTimeout(settle, 120);
      }
    }, { passive: true });
    row.addEventListener("scrollend", settle);

    document.addEventListener("visibilitychange", schedule);
    [swipeQuery, motionQuery].forEach((query) => query.addEventListener("change", schedule));
    window.addEventListener("resize", schedule, { passive: true });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen && swipes()) open(nearest());
        schedule();
      }).observe(watch);
    }

    open(0);
    measure();
    if ("ResizeObserver" in window) new ResizeObserver(measure).observe(row);
    document.fonts?.ready.then(measure);
    schedule();
  };

  // ---- Explore destinations ----
  // CHANGE PLACES HERE: one short list of trip ids per tab (ids are in js/holiday-trips.js).
  // An id that is not in that file is skipped. Prices are never shown here (they are still demo rates).
  const destinationTabs = [
    { key: "odisha", label: "Odisha", category: "odisha", allLabel: "Odisha", href: "holidays.html#odisha",
      ids: ["golden-triangle", "puri-konark-satapada", "koraput-tour", "buddhist-tour", "odisha-tour-5-days", "odisha-vizag"] },
    { key: "india", label: "India", category: "domestic", allLabel: "India", href: "holidays.html#domestic",
      ids: ["kashmir", "leh-ladakh", "kerala", "rajasthan", "meghalaya", "gangtok-darjeeling"] },
    { key: "abroad", label: "Abroad", category: "international", allLabel: "international", href: "holidays.html#international",
      ids: ["dubai", "singapore", "thailand", "mauritius", "maldives", "bali"] }
  ];

  const explorer = document.querySelector("#dest-explorer");
  const holidayTrips = window.HOLIDAY_TRIPS?.trips || [];
  const tabs = destinationTabs.map((tab) => ({
    ...tab,
    trips: tab.ids.map((id) => holidayTrips.find((trip) => trip.id === id && trip.image)).filter(Boolean),
    total: holidayTrips.filter((trip) => trip.category === tab.category).length
  })).filter((tab) => tab.trips.length);

  if (explorer && tabs.length) {
    const find = (selector) => explorer.querySelector(selector);
    const tabBar = find(".dest-tabs");
    const panel = find(".dest-panel");
    const list = find(".dest-list");
    const cards = find(".dest-cards");
    const viewAll = find(".dest-all");
    const stage = find(".dest-stage");
    const info = find(".dest-info");

    const durationOf = (trip) => (trip.days ? `${trip.nights}N / ${trip.days}D` : "Plan on request");
    const routeOf = (trip) => trip.route.join(" \u2192 ");
    const altOf = (trip) => `${trip.name}: ${trip.days ? trip.route.slice(0, 4).join(", ") : trip.summary}`;
    const hrefOf = (trip) => `holidays.html#trip-${trip.id}`;
    // Plans that are not ready yet show their summary and "Plan on request" instead of days, route and highlights.
    const detailsOf = (trip) => (trip.days
      ? `<p class="dest-route">${escapeHtml(routeOf(trip))}</p><ul class="dest-highlights">${trip.highlights.slice(0, 3).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`
      : `<p class="dest-route">${escapeHtml(trip.summary)}</p><p class="dest-request">Plan on request</p>`);

    // Loads a photo; the old one stays on screen until the new one is ready.
    const preload = (src) => new Promise((resolve) => {
      const image = new Image();
      image.onload = image.onerror = () => resolve();
      image.src = src;
    });

    let tabIndex = -1;
    let shownId = "";
    let request = 0;
    let position = 0;

    const showTrip = (index, instant = false) => {
      position = index;
      const trip = tabs[tabIndex].trips[index];
      list.querySelectorAll(".dest-place").forEach((button, n) => {
        button.classList.toggle("is-active", n === index);
        button.setAttribute("aria-pressed", String(n === index));
      });
      schedule();
      if (trip.id === shownId) return;
      shownId = trip.id;
      const mine = ++request;
      preload(trip.image).then(() => {
        if (mine !== request) return;
        const photo = document.createElement("img");
        photo.className = "dest-photo";
        photo.src = trip.image;
        photo.alt = altOf(trip);
        photo.width = 1200;
        photo.height = 800;
        photo.decoding = "async";
        const quick = instant || motionQuery.matches;
        if (quick) photo.classList.add("is-in");
        stage.insertBefore(photo, info);
        if (!quick) window.requestAnimationFrame(() => window.requestAnimationFrame(() => photo.classList.add("is-in")));
        // Once the newest photo is fully in, drop every older one.
        window.setTimeout(() => {
          if (mine === request) stage.querySelectorAll(".dest-photo").forEach((old) => { if (old !== photo) old.remove(); });
        }, quick ? 0 : 520);
        info.innerHTML = `<div class="dest-info-text"><h3>${escapeHtml(trip.name)}</h3>${detailsOf(trip)}</div>
          <a class="button button-accent" href="${hrefOf(trip)}" aria-label="View trip: ${escapeHtml(trip.name)}">View trip <span aria-hidden="true">\u2197</span></a>`;
        info.classList.remove("is-changing");
        if (!quick) { void info.offsetWidth; info.classList.add("is-changing"); }
      });
    };

    const selectTab = (index, instant = false) => {
      const tab = tabs[index];
      tabIndex = index;
      shownId = "";
      tabBar.querySelectorAll(".dest-tab").forEach((button, n) => {
        button.setAttribute("aria-selected", String(n === index));
        button.tabIndex = n === index ? 0 : -1;
      });
      panel.setAttribute("aria-labelledby", `dest-tab-${tab.key}`);
      list.innerHTML = tab.trips.map((trip, n) => `<li><button type="button" class="dest-place" data-position="${n}" aria-pressed="false"><span class="dest-name">${escapeHtml(trip.name)}</span><span class="dest-days">${escapeHtml(durationOf(trip))}</span></button></li>`).join("");
      cards.innerHTML = tab.trips.map((trip, n) => `
        <a class="dest-card" href="${hrefOf(trip)}">
          <img src="${escapeHtml(trip.image)}" alt="${escapeHtml(altOf(trip))}" width="900" height="1100" ${n === 0 ? 'loading="eager"' : 'loading="lazy"'} decoding="async">
          <span class="dest-badge">${escapeHtml(durationOf(trip))}</span>
          <span class="dest-card-copy"><strong>${escapeHtml(trip.name)}</strong><span class="dest-route">${escapeHtml(trip.days ? routeOf(trip) : trip.summary)}</span><span class="button button-accent button-small">View trip <span aria-hidden="true">\u2197</span></span></span>
        </a>`).join("");
      cards.scrollLeft = 0;
      viewAll.innerHTML = `View all ${tab.total} ${escapeHtml(tab.allLabel)} trips <span aria-hidden="true">\u2192</span>`;
      viewAll.href = tab.href;
      showTrip(0, instant);
    };

    tabBar.innerHTML = tabs.map((tab, n) => `<button type="button" role="tab" class="dest-tab" id="dest-tab-${tab.key}" aria-controls="dest-panel" aria-selected="false" tabindex="-1" data-tab="${n}">${escapeHtml(tab.label)}</button>`).join("");
    tabBar.addEventListener("click", (event) => {
      const button = event.target.closest(".dest-tab");
      if (button) selectTab(Number(button.dataset.tab));
    });
    tabBar.addEventListener("keydown", (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      let next = tabIndex;
      if (step) next = (tabIndex + step + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      else return;
      event.preventDefault();
      selectTab(next);
      tabBar.querySelectorAll(".dest-tab")[next].focus();
    });

    // Pointing at, focusing or tapping a place makes it the open one. Nothing leaves the page.
    const pick = (event) => {
      const button = event.target.closest(".dest-place");
      if (button) showTrip(Number(button.dataset.position));
    };
    list.addEventListener("pointerover", (event) => { if (event.pointerType === "mouse") pick(event); });
    list.addEventListener("focusin", pick);
    list.addEventListener("click", pick);

    // ---- Gentle auto-advance ----
    // Moves to the next place (desktop and tablet) or the next card (phones) every AUTO_MS.
    // It waits while the visitor points at, touches or focuses the section, while it is off screen,
    // and never runs with reduced motion.
    const AUTO_MS = 5000;
    const cardsQuery = window.matchMedia("(max-width: 650px)");
    let autoTimer;
    let resumeTimer;
    let paused = false;
    let onScreen = false;
    const advance = () => {
      if (cardsQuery.matches) {
        const first = cards.firstElementChild;
        if (!first) return;
        const end = cards.scrollWidth - cards.clientWidth;
        const step = first.offsetWidth + 12;
        cards.scrollTo({ left: cards.scrollLeft >= end - 4 ? 0 : cards.scrollLeft + step, behavior: "smooth" });
      } else {
        showTrip((position + 1) % tabs[tabIndex].trips.length);
      }
    };
    function schedule() {
      window.clearTimeout(autoTimer);
      if (motionQuery.matches || paused || !onScreen || document.hidden) return;
      autoTimer = window.setTimeout(() => { advance(); schedule(); }, AUTO_MS);
    }
    const hold = () => { paused = true; window.clearTimeout(resumeTimer); schedule(); };
    const release = (delay = 0) => {
      window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => { paused = false; schedule(); }, delay);
    };
    explorer.addEventListener("mouseenter", hold);
    explorer.addEventListener("mouseleave", () => release(600));
    explorer.addEventListener("focusin", hold);
    explorer.addEventListener("focusout", () => release(600));
    explorer.addEventListener("touchstart", hold, { passive: true });
    explorer.addEventListener("touchend", () => release(7000), { passive: true });
    document.addEventListener("visibilitychange", schedule);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; schedule(); }, { threshold: 0.35 }).observe(explorer);
    }

    selectTab(0, true);
    explorer.classList.add("is-ready");
    document.querySelector(".dest-fallback")?.setAttribute("hidden", "");
    // The first photo of every tab loads early; the others load when they are chosen.
    window.setTimeout(() => tabs.slice(1).forEach((tab) => preload(tab.trips[0].image)), 900);
  }

  // ---- Holiday experience cards ----
  const packageCategory = (name) => data.packageCategories.find((category) => category.name === name);
  // The first three keep their enquiry link; Eco Retreat Odisha links to its section on the Holidays page.
  const experiences = [
    { name: "Odisha Tour", tag: "Culture & coast", image: packageCategory("Odisha packages")?.image, description: "Explore Konark, Chilika, Bhubaneswar, Puri and Koraput." },
    { name: "Corporate Trip", tag: "Travel together", image: "assets/images/places/team-at-big-buddha.jpg", description: "Discuss group travel plans, dates and arrangements for your team." },
    { name: "Honeymoon Package", tag: "A journey for two", image: packageCategory("Honeymoon tours")?.image, description: "Share the destination and travel dates you have in mind." },
    { name: "Eco Retreat Odisha", tag: "Nature-led stays", image: "assets/images/places/eco-konark-beach.jpg", description: "Find nature-focused stays across Odisha.", href: "holidays.html#eco-retreat", linkText: "View retreats", label: "View Eco Retreat Odisha stays" }
  ];
  const tripHref = (name) => `contact.html?destination=${encodeURIComponent(name)}#inquiry`;
  const experienceHost = document.querySelector("#home-package-categories");
  if (experienceHost) {
    experienceHost.innerHTML = experiences.map((experience, index) => {
      const href = experience.href || tripHref(experience.name);
      return `
      <article class="experience-panel reveal${index === 0 ? " is-open" : ""}" style="--reveal-delay:${index * 100}ms" data-card-href="${href}">
        <img src="${escapeHtml(experience.image || "")}"${window.photoAttrs(experience.image, "(max-width: 760px) 80vw, 600px")} alt="${escapeHtml(experience.name)} experience" width="1100" height="850" loading="lazy" decoding="async">
        <div class="experience-panel-copy">
          <span class="experience-tag">${escapeHtml(experience.tag)}</span>
          <div class="experience-panel-more"><p>${escapeHtml(experience.description)}</p></div>
          <div class="experience-panel-row"><h3>${escapeHtml(experience.name)}</h3><a class="text-link text-link-light experience-link" href="${href}" aria-label="${escapeHtml(experience.label || `Enquire about ${experience.name}`)}">${escapeHtml(experience.linkText || "Enquire")} <span aria-hidden="true">↗</span></a></div>
        </div>
      </article>`;
    }).join("");

    // Automatic slides: a row on desktop, a swipe row on phones, none for the 2x2 grid.
    const gridQuery = window.matchMedia("(min-width: 761px) and (max-width: 980px)");
    autoSlide({
      row: experienceHost,
      names: experiences.map((experience) => experience.name),
      watch: experienceHost.closest("section"),
      swipes: () => swipeQuery.matches,
      plays: () => !gridQuery.matches
    });
  }
})();
