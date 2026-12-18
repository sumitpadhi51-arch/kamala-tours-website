// home-sections.js: builds the homepage destinations, holiday cards and eco retreat cards.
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

    const open = (index) => {
      active = index;
      cards.forEach((card, i) => card.classList.toggle("is-open", i === index));
      dots.forEach((dot, i) => dot.setAttribute("aria-current", String(i === index)));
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
      ["pointerenter", "focusin"].forEach((type) => card.addEventListener(type, () => open(index)));
    });
    dots.forEach((dot, index) => dot.addEventListener("click", () => { show(index); schedule(); }));

    row.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") { hovering = true; schedule(); } });
    row.addEventListener("pointerleave", () => { hovering = false; schedule(); });
    row.addEventListener("focusin", schedule);
    row.addEventListener("focusout", () => window.setTimeout(schedule, 0));
    row.addEventListener("touchstart", () => { touching = true; ownScrollUntil = 0; schedule(); }, { passive: true });
    ["touchend", "touchcancel"].forEach((type) => row.addEventListener(type, () => { touching = false; schedule(); }, { passive: true }));
    // A visitor's own swipe or wheel scroll picks the current card.
    row.addEventListener("scroll", () => {
      if (!swipes() || Date.now() < ownScrollUntil) return;
      open(nearest());
      schedule();
    }, { passive: true });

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
    schedule();
  };

  // ---- Destinations mosaic ----
  const domesticNames = ["Leh-Ladakh", "Gangtok / Darjeeling", "Shimla / Manali", "Lakshadweep", "Andaman", "Odisha", "Sikkim", "Ooty / Mysore", "Goa", "Visakhapatnam", "Sundarban"];
  const internationalNames = ["Singapore", "Phuket", "Vietnam", "Bali", "Dubai", "Maldives / Mini-Maldives", "Thailand", "Bangkok / Pattaya", "Japan", "Europe"];
  const byName = (items, name) => items.find((item) => item.name === name);
  const destinationGroups = [
    { key: "international", title: "International destinations", items: internationalNames.map((name) => byName(data.internationalTours, name)).filter(Boolean) },
    { key: "domestic", title: "Domestic destinations", items: domesticNames.map((name) => byName(data.domesticTours, name)).filter(Boolean) }
  ];

  // Span each card so the 12-column grid has no holes: the feature card fills two
  // rows beside `beside` cards, then the rest split into evenly filled rows.
  const spans = (count, beside, perRow) => {
    const rest = count - 1 - beside;
    const rows = Math.ceil(rest / perRow);
    const sizes = Array.from({ length: rows }, (_, row) => Math.floor(rest / rows) + (row < rest % rows ? 1 : 0));
    return sizes.flatMap((size) => Array(size).fill(12 / size));
  };
  const destinationHost = document.querySelector("#home-destination-groups");
  if (destinationHost) {
    destinationHost.innerHTML = destinationGroups.map((group) => {
      const wide = spans(group.items.length, 4, 4);
      const medium = spans(group.items.length, 0, 3);
      return `
      <div class="destination-mosaic-group" data-destination-group="${group.key}" role="group" aria-label="${group.title}">
          ${group.items.map((item, index) => `
            <article class="destination-mosaic-card reveal${index === 0 ? " destination-mosaic-feature" : ""}" data-inquiry="${escapeHtml(item.inquiry)}" style="--span:${index > 4 ? wide[index - 5] : 3};--span-medium:${index ? medium[index - 1] : 12}">
              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)} destination" width="1000" height="760" loading="lazy" decoding="async">
              <span class="destination-mosaic-index">${String(index + 1).padStart(2, "0")}</span>
              <div class="destination-mosaic-copy"><h4>${escapeHtml(item.name)}</h4><p>${escapeHtml(item.description)}</p><button class="destination-mosaic-link" type="button" aria-label="Ask about this place: ${escapeHtml(item.name)}">Ask about this place <span aria-hidden="true">→</span></button></div>
            </article>`).join("")}
      </div>`;
    }).join("");
  }

  // Shows the International or Domestic group.
  // The destination rows slide by themselves on phones only.
  document.querySelectorAll("[data-destination-group]").forEach((row) => {
    autoSlide({
      row,
      names: destinationGroups.find((group) => group.key === row.dataset.destinationGroup).items.map((item) => item.name),
      watch: row,
      swipes: () => swipeQuery.matches,
      plays: () => swipeQuery.matches
    });
  });

  const showGroup = (selected) => {
    document.querySelectorAll("[data-destination-filter]").forEach((filter) => {
      const active = filter.dataset.destinationFilter === selected;
      filter.classList.toggle("is-active", active);
      filter.setAttribute("aria-pressed", String(active));
    });
    document.querySelectorAll("[data-destination-group]").forEach((group) => {
      group.hidden = group.dataset.destinationGroup !== selected;
    });
    const group = destinationGroups.find((item) => item.key === selected);
    document.querySelector("#destination-group-title").textContent = group.title;
    document.querySelector("#destination-count").textContent = `${group.items.length} destinations`;
  };
  document.querySelectorAll("[data-destination-filter]").forEach((button) => {
    button.addEventListener("click", () => showGroup(button.dataset.destinationFilter));
  });
  showGroup("international");

  // ---- Holiday experience cards ----
  const packageCategory = (name) => data.packageCategories.find((category) => category.name === name);
  const ecoLeadImage = data.ecoRetreatTours.find((place) => place.name === "Satkosia")?.image;
  const experiences = [
    { name: "Odisha Tour", tag: "Culture & coast", image: packageCategory("Odisha packages")?.image, description: "Explore Konark, Chilika, Bhubaneswar, Puri and Koraput." },
    { name: "Corporate Trip", tag: "Travel together", image: packageCategory("Corporate tours")?.image, description: "Discuss group travel plans, dates and arrangements for your team." },
    { name: "Honeymoon Package", tag: "A journey for two", image: packageCategory("Honeymoon tours")?.image, description: "Share the destination and travel dates you have in mind." },
    { name: "Eco Retreat Odisha", tag: "Nature & retreat", image: ecoLeadImage, description: "Find nature-focused escapes among Odisha’s retreat destinations." }
  ];
  const tripHref = (name) => `contact.html?destination=${encodeURIComponent(name)}#inquiry`;
  const experienceHost = document.querySelector("#home-package-categories");
  if (experienceHost) {
    experienceHost.innerHTML = experiences.map((experience, index) => `
      <article class="experience-panel${index === 0 ? " is-open" : ""}" data-card-href="${tripHref(experience.name)}">
        <img src="${escapeHtml(experience.image || "")}" alt="${escapeHtml(experience.name)} experience" width="1100" height="850" loading="lazy" decoding="async">
        <div class="experience-panel-copy"><span>${escapeHtml(experience.tag)}</span><h3>${escapeHtml(experience.name)}</h3><div class="experience-panel-more"><p>${escapeHtml(experience.description)}</p><a class="text-link text-link-light" href="${tripHref(experience.name)}" aria-label="Enquire about ${escapeHtml(experience.name)}">Enquire <span aria-hidden="true">↗</span></a></div></div>
      </article>`).join("");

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

  // ---- Eco retreat cards ----
  const ecoHost = document.querySelector("#eco-retreat-destinations");
  if (ecoHost) {
    ecoHost.innerHTML = data.ecoRetreatTours.map((place, index) => `
      <article class="eco-destination reveal${index === 0 ? " eco-destination-first" : ""}" data-card-href="${tripHref(place.inquiry)}">
        <img src="${escapeHtml(place.image)}" alt="${escapeHtml(place.name)} in Odisha" width="720" height="560" loading="lazy" decoding="async">
        <div><span>${String(index + 1).padStart(2, "0")}</span><h3>${escapeHtml(place.name)}</h3><a href="${tripHref(place.inquiry)}" aria-label="Ask about this destination: ${escapeHtml(place.inquiry)}">Ask about this destination <span aria-hidden="true">↗</span></a></div>
      </article>`).join("");
  }
})();
