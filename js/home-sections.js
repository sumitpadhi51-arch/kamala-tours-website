// Homepage-only section rendering. The hero and its destination controller live in main.js.
(() => {
  const data = window.TRAVEL_DATA;
  if (!data || document.body.dataset.page !== "home") return;

  const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  const domesticNames = ["Leh-Ladakh", "Gangtok / Darjeeling", "Shimla / Manali", "Lakshadweep", "Andaman", "Odisha", "Sikkim", "Ooty / Mysore", "Goa", "Visakhapatnam", "Sundarban"];
  const internationalNames = ["Singapore", "Phuket", "Vietnam", "Bali", "Dubai", "Maldives / Mini-Maldives", "Thailand", "Bangkok / Pattaya", "Japan", "Europe"];
  const byName = (items, name) => items.find((item) => item.name === name);
  const destinationGroups = [
    { key: "international", title: "International destinations", items: internationalNames.map((name) => byName(data.internationalTours, name)).filter(Boolean) },
    { key: "domestic", title: "Domestic destinations", items: domesticNames.map((name) => byName(data.domesticTours, name)).filter(Boolean) }
  ];

  const destinationHost = document.querySelector("#home-destination-groups");
  if (destinationHost) {
    destinationHost.innerHTML = destinationGroups.map((group) => `
      <section class="destination-mosaic-group" data-destination-group="${group.key}" aria-labelledby="${group.key}-destination-title">
        <div class="destination-mosaic-heading"><p class="eyebrow">${group.key === "international" ? "Beyond borders" : "Across India"}</p><h3 id="${group.key}-destination-title">${group.title}</h3><span>${String(group.items.length).padStart(2, "0")} destinations</span></div>
        <div class="destination-mosaic-grid">
          ${group.items.map((item, index) => `
            <article class="destination-mosaic-card reveal${index === 0 ? " destination-mosaic-feature" : ""}" style="--mosaic-order:${index}">
              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)} destination" width="1000" height="760" loading="lazy" decoding="async">
              <span class="destination-mosaic-index">${String(index + 1).padStart(2, "0")}</span>
              <div class="destination-mosaic-copy"><span>${group.key === "international" ? "International" : "Domestic"}</span><h4>${escapeHtml(item.name)}</h4><p>${escapeHtml(item.description)}</p><button class="text-link text-link-light" type="button" data-inquiry="${escapeHtml(item.inquiry)}">Ask about this place <span aria-hidden="true">→</span></button></div>
            </article>`).join("")}
        </div>
      </section>`).join("");
  }

  document.querySelectorAll("[data-destination-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      const selected = button.dataset.destinationFilter;
      document.querySelectorAll("[data-destination-filter]").forEach((filter) => {
        const active = filter === button;
        filter.classList.toggle("is-active", active);
        filter.setAttribute("aria-pressed", String(active));
      });
      document.querySelectorAll("[data-destination-group]").forEach((group) => {
        group.hidden = group.dataset.destinationGroup !== selected;
      });
    });
  });
  document.querySelectorAll("[data-destination-group]").forEach((group) => {
    group.hidden = group.dataset.destinationGroup !== "international";
  });

  const packageCategory = (name) => data.packageCategories.find((category) => category.name === name);
  const ecoLeadImage = data.ecoRetreatTours.find((place) => place.name === "Satkosia")?.image;
  const experiences = [
    { name: "Odisha Tour", tag: "Culture & coast", image: packageCategory("Odisha packages")?.image, description: "Explore Konark, Chilika, Bhubaneswar, Puri and Koraput.", inquiry: "Odisha Tour" },
    { name: "Corporate Trip", tag: "Travel together", image: packageCategory("Corporate tours")?.image, description: "Discuss group travel plans, dates and arrangements for your team.", inquiry: "Corporate Trip" },
    { name: "Honeymoon Package", tag: "A journey for two", image: packageCategory("Honeymoon tours")?.image, description: "Share the destination and travel dates you have in mind.", inquiry: "Honeymoon Package" },
    { name: "Eco Retreat Odisha", tag: "Nature & retreat", image: ecoLeadImage, description: "Find nature-focused escapes among Odisha’s retreat destinations.", inquiry: "Eco Retreat Odisha" }
  ];
  const experienceHost = document.querySelector("#home-package-categories");
  if (experienceHost) {
    experienceHost.innerHTML = experiences.map((experience, index) => `
      <article class="holiday-experience-card reveal holiday-experience-card-${index + 1}">
        <img src="${escapeHtml(experience.image || "")}" alt="${escapeHtml(experience.name)} experience" width="1100" height="850" loading="lazy" decoding="async">
        <div class="holiday-experience-copy"><span>${escapeHtml(experience.tag)}</span><h3>${escapeHtml(experience.name)}</h3><p>${escapeHtml(experience.description)}</p><button class="text-link text-link-light" type="button" data-inquiry="${escapeHtml(experience.inquiry)}">Enquire <span aria-hidden="true">↗</span></button></div>
      </article>`).join("");
  }

  const ecoHost = document.querySelector("#eco-retreat-destinations");
  if (ecoHost) {
    ecoHost.innerHTML = data.ecoRetreatTours.map((place, index) => `
      <article class="eco-destination reveal${index === 0 ? " eco-destination-first" : ""}">
        <img src="${escapeHtml(place.image)}" alt="${escapeHtml(place.name)} in Odisha" width="720" height="560" loading="lazy" decoding="async">
        <div><span>${String(index + 1).padStart(2, "0")}</span><h3>${escapeHtml(place.name)}</h3><button type="button" data-inquiry="${escapeHtml(place.inquiry)}" aria-label="Ask about ${escapeHtml(place.name)} Eco Retreat">Ask about this destination <span aria-hidden="true">↗</span></button></div>
      </article>`).join("");
  }
})();
