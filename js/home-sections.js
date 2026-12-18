// home-sections.js: builds the homepage destinations, holiday cards and eco retreat cards.
// Used by index.html only.

(() => {
  const data = window.TRAVEL_DATA;
  if (!data || document.body.dataset.page !== "home") return;

  const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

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
    // Time each holiday card stays open, in milliseconds.
    const SLIDE_MS = 4000;
    const panels = [...experienceHost.children];
    const swipeQuery = window.matchMedia("(max-width: 760px)");
    const gridQuery = window.matchMedia("(min-width: 761px) and (max-width: 980px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const controls = document.createElement("div");
    controls.className = "slide-controls";
    controls.innerHTML = experiences.map((experience) => `<button type="button" class="slide-dot" aria-label="Show ${escapeHtml(experience.name)}"></button>`).join("");
    experienceHost.after(controls);
    const dots = [...controls.querySelectorAll(".slide-dot")];

    let active = 0;
    let timer;
    let hovering = false;
    let touching = false;
    let onScreen = false;
    let ownScrollUntil = 0;

    const open = (index) => {
      active = index;
      panels.forEach((panel, i) => panel.classList.toggle("is-open", i === index));
      dots.forEach((dot, i) => dot.setAttribute("aria-current", String(i === index)));
    };

    // Opens a card. On the swipe row only the row scrolls, never the page.
    const show = (index) => {
      open(index);
      if (!swipeQuery.matches) return;
      ownScrollUntil = Date.now() + 900;
      experienceHost.scrollTo({ left: panels[index].offsetLeft - panels[0].offsetLeft, behavior: motionQuery.matches ? "auto" : "smooth" });
    };

    const canPlay = () => onScreen && !document.hidden && !hovering && !touching
      && !gridQuery.matches && !motionQuery.matches && !experienceHost.querySelector(":focus-visible");

    // The only timer: every change of state restarts the four-second wait.
    const schedule = () => {
      window.clearTimeout(timer);
      if (canPlay()) timer = window.setTimeout(() => { show((active + 1) % panels.length); schedule(); }, SLIDE_MS);
    };

    panels.forEach((panel, index) => {
      ["pointerenter", "focusin"].forEach((type) => panel.addEventListener(type, () => open(index)));
    });
    dots.forEach((dot, index) => dot.addEventListener("click", () => { show(index); schedule(); }));

    experienceHost.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") { hovering = true; schedule(); } });
    experienceHost.addEventListener("pointerleave", () => { hovering = false; schedule(); });
    experienceHost.addEventListener("focusin", schedule);
    experienceHost.addEventListener("focusout", () => window.setTimeout(schedule, 0));
    experienceHost.addEventListener("touchstart", () => { touching = true; ownScrollUntil = 0; schedule(); }, { passive: true });
    ["touchend", "touchcancel"].forEach((type) => experienceHost.addEventListener(type, () => { touching = false; schedule(); }, { passive: true }));
    // A visitor's own swipe or wheel scroll picks the card nearest the left edge.
    experienceHost.addEventListener("scroll", () => {
      if (!swipeQuery.matches || Date.now() < ownScrollUntil) return;
      const distance = panels.map((panel) => Math.abs(panel.offsetLeft - panels[0].offsetLeft - experienceHost.scrollLeft));
      open(distance.indexOf(Math.min(...distance)));
      schedule();
    }, { passive: true });

    document.addEventListener("visibilitychange", schedule);
    [swipeQuery, gridQuery, motionQuery].forEach((query) => query.addEventListener("change", schedule));
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; schedule(); })
        .observe(experienceHost.closest("section"));
    }

    open(0);
    schedule();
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
