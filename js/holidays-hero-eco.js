// holidays-hero-eco.js: the banner's popular searches and the Eco Retreat section of holidays.html.
// Loaded after js/holidays.js, which runs the search itself and the trip details panel.
// Retreats, places and photos come from js/holiday-trips.js.

(() => {
  "use strict";

  // ---- Start at the top after a refresh, and keep section jumps out of the address ----
  // A jump to a section used to leave "#international" in the address, so a refresh landed there.
  const cleanUrl = () => window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
  document.addEventListener("click", (event) => {
    const link = event.target.closest(".hz-panel[href^='#'], #trip-bar a[href^='#'], #eco-index a[href^='#']");
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const target = document.getElementById(link.getAttribute("href").slice(1));
    if (!target) return;
    event.preventDefault();
    // Wait a frame so a search or filter that this click clears has been redrawn first.
    window.requestAnimationFrame(() => {
      target.scrollIntoView({ block: "start" });
      if (window.location.hash) cleanUrl();
    });
  });

  // ---- Popular searches: fill in the search box and run it ----
  const input = document.querySelector("#hz-search");
  const form = document.querySelector("#hz-search-form");
  document.querySelectorAll("[data-popular]").forEach((button) => button.addEventListener("click", () => {
    if (!input || !form) return;
    input.value = button.dataset.popular;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    form.requestSubmit();
  }));

  // ---- Eco Retreat cards ----
  const data = window.HOLIDAY_TRIPS;
  const list = document.querySelector("#eco-list");
  const index = document.querySelector("#eco-index");
  if (!data || !list) return;

  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const retreats = data.trips.filter((trip) => trip.category === "eco-retreat");
  const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-6-6 6 6-6 6"/></svg>';
  // The same WhatsApp icon as the floating button on this page.
  const whatsapp = document.querySelector(".floating-whatsapp svg")?.outerHTML || "";

  const price = (trip) => {
    if (typeof trip.price !== "number") return "";
    const demo = trip.priceType === "demo" && data.showDemoLabel;
    return `<div class="trip-price"><span class="trip-price-line"><span class="trip-price-from">From</span> <strong>₹${trip.price.toLocaleString("en-IN")}</strong> <span class="trip-price-unit">${esc(trip.unit)}</span></span>${demo ? '<span class="trip-price-tag trip-price-tag--demo">Demo rate</span>' : ""}</div>`;
  };

  if (index) index.innerHTML = retreats.map((trip) => `<a href="#${esc(trip.id)}">${esc(trip.route[0])}</a>`).join("");

  list.innerHTML = retreats.map((trip) => `
    <article class="eco-card" id="${esc(trip.id)}" data-trip="${esc(trip.id)}">
      <div class="trip-media eco-photo"><img src="${esc(trip.image)}" alt="${esc(trip.photoNote)}" width="960" height="640" loading="lazy" decoding="async"><span class="eco-photo-note" aria-hidden="true">${esc(trip.photoNote)}</span></div>
      <div class="eco-body">
        <h3>${esc(trip.name)}</h3>
        <p class="eco-district">${esc(trip.district)} district</p>
        <p class="eco-summary">${esc(trip.summary)}</p>
        <h4>Places to visit from here</h4>
        <ul class="eco-places">${(trip.places || []).map(([name, distance]) => `<li><span>${esc(name)}</span><span class="eco-km">${esc(distance)}</span></li>`).join("")}</ul>
        <div class="trip-foot">
          ${price(trip)}
          <div class="trip-actions">
            <a class="trip-cta" href="#trip-${esc(trip.id)}" data-trip-open="${esc(trip.id)}">View details<span class="sr-only"> for ${esc(trip.name)}</span>${arrow}</a>
            <button class="trip-wa" type="button" data-inquiry="${esc(trip.name)} stay" aria-label="WhatsApp inquiry about ${esc(trip.name)}">${whatsapp}</button>
          </div>
        </div>
      </div>
    </article>`).join("");

  // The cards are drawn by script, so go to the retreat named in the address once they exist.
  const target = /^#eco-[a-z]+$/.test(location.hash) && document.getElementById(location.hash.slice(1));
  if (target) requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
})();
