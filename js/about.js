// about.js: figures, office cards with a map of all offices, the banner plane and the story plane.
// Used by about.html only. Loads before animations.js (which watches .reveal items).

(() => {
  const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canObserve = "IntersectionObserver" in window;

  // ---- Banner plane: flies along the dotted line again and again ----
  const path = document.querySelector("#flight-path");
  const plane = document.querySelector("#flight-plane");
  if (path && plane) {
    const length = path.getTotalLength();
    // Puts the plane at a point along the line, pointing the way it travels.
    const place = (progress) => {
      const here = path.getPointAtLength(length * progress);
      const before = path.getPointAtLength(length * Math.max(0, progress - 0.01));
      const after = path.getPointAtLength(length * Math.min(1, progress + 0.01));
      const angle = Math.atan2(after.y - before.y, after.x - before.x) * 180 / Math.PI;
      plane.setAttribute("transform", `translate(${here.x} ${here.y}) rotate(${angle})`);
    };
    if (reduce) {
      place(1);
    } else {
      const FLIGHT_MS = 3600; // one flight
      const PAUSE_MS = 900;   // rest before the next take-off
      let start;
      const fly = (time) => {
        start ??= time;
        const elapsed = (time - start) % (FLIGHT_MS + PAUSE_MS);
        const t = Math.min(1, elapsed / FLIGHT_MS);
        place(1 - Math.pow(1 - t, 3));
        // Fades in after take-off and out as it lands, so the restart is smooth.
        plane.style.opacity = String(Math.min(1, t * 8, (1 - t) * 6));
        window.requestAnimationFrame(fly);
      };
      place(0);
      window.requestAnimationFrame(fly);
    }
  }

  // ---- Our story: the plane flies from 2009 to Next as you scroll ----
  const route = document.querySelector(".about-route");
  if (route && !reduce) {
    const fly = () => {
      // Takes off when the route is near the bottom of the screen, lands when it is near the middle.
      const progress = (window.innerHeight * 0.9 - route.getBoundingClientRect().top) / (window.innerHeight * 0.4);
      const p = Math.min(1, Math.max(0, progress));
      route.style.setProperty("--p", p.toFixed(3));
      // A stop lights up once the plane reaches it (stops sit at 0, 0.5 and 1).
      route.querySelectorAll("li").forEach((stop, index) => stop.classList.toggle("is-reached", p >= index / 2));
    };
    window.addEventListener("scroll", fly, { passive: true });
    window.addEventListener("resize", fly, { passive: true });
    fly();
  }

  // ---- Moving strip of place names ----
  const ticker = document.querySelector("#about-ticker");
  const data = window.TRAVEL_DATA;
  if (ticker && data) {
    // The strip skips two duplicate names; "Maldives / Mini-Maldives" and "Gangtok / Darjeeling" stay.
    const skip = new Set(["Maldives", "Darjeeling-Gangtok"]);
    const names = [...data.domesticTours, ...data.internationalTours].filter((place) => !skip.has(place.name)).map((place) => `<span>${escapeHtml(place.name)}</span>`).join("");
    // Written twice so the loop has no gap.
    ticker.innerHTML = names + names;
  }

  // ---- Figures from about-data.js, counted up once when seen ----
  const statsHost = document.querySelector("#about-stats");
  const about = window.ABOUT_DATA;
  if (statsHost && about) {
    statsHost.innerHTML = about.stats.map((stat) => {
      const final = escapeHtml(`${stat.value}${stat.suffix}`);
      return `<li><strong><span aria-hidden="true" data-count="${Number(stat.value)}" data-suffix="${escapeHtml(stat.suffix)}" style="min-width:${final.length}ch">${final}</span><span class="visually-hidden">${final}</span></strong><span>${escapeHtml(stat.label)}</span></li>`;
    }).join("");
    const tag = document.querySelector("#about-demo-tag");
    if (tag) tag.hidden = !about.isDemo;

    if (!reduce && canObserve) {
      const count = (node) => {
        let start;
        const step = (time) => {
          start ??= time;
          const t = Math.min(1, (time - start) / 1400);
          node.textContent = `${Math.round(node.dataset.count * (1 - Math.pow(1 - t, 3)))}${node.dataset.suffix}`;
          if (t < 1) window.requestAnimationFrame(step);
        };
        window.requestAnimationFrame(step);
      };
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        // The band fades up first, then the numbers count.
        window.setTimeout(() => statsHost.querySelectorAll("[data-count]").forEach(count), 350);
      }, { threshold: 0.5 });
      observer.observe(statsHost);
    }
  }

  // ---- Office cards and map, from config.js ----
  // Choosing an office (or its button) points the map at that office.
  const officeHost = document.querySelector("#about-offices");
  const mapEl = document.querySelector("#office-map");
  const allButton = document.querySelector("#map-all");
  const offices = window.SITE_CONFIG?.offices;
  if (officeHost && offices) {
    officeHost.innerHTML = offices.map((office, index) => `
      <li class="office-slot reveal" style="--reveal-delay:${200 + index * 100}ms">
        <article class="office-tile" data-office="${index}">
          <h3><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.4 7-12a7 7 0 0 0-14 0c0 5.6 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/></svg>${escapeHtml(office.city)}</h3>
          <address>${escapeHtml(office.address)}</address>
          <div class="office-actions">
            <button type="button" class="office-show" aria-pressed="false" aria-label="Show the ${escapeHtml(office.city)} office on the map">Show on map</button>
            <a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(office.mapQuery)}" target="_blank" rel="noopener noreferrer" aria-label="Get directions to the ${escapeHtml(office.city)} office (opens in a new tab)">Get directions <span aria-hidden="true">↗</span></a>
          </div>
        </article>
      </li>`).join("");
    const tiles = [...officeHost.querySelectorAll(".office-tile")];

    // ---- Map: every office pinned at once; choosing one flies in to it ----
    let map = null;
    const markers = [];
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pinIcon = () => window.L.divIcon({
      className: "office-pin",
      html: '<svg viewBox="0 0 24 32" aria-hidden="true"><path d="M12 31S2 20.6 2 12a10 10 0 0 1 20 0c0 8.6-10 19-10 19z"/><circle cx="12" cy="12" r="4"/></svg>',
      iconSize: [38, 50], iconAnchor: [19, 48], tooltipAnchor: [0, -46]
    });
    if (mapEl && window.L) {
      mapEl.innerHTML = "";
      map = window.L.map(mapEl, { zoomControl: false, scrollWheelZoom: false, dragging: !window.L.Browser.mobile, zoomSnap: 0.5, attributionControl: true });
      window.L.control.zoom({ position: "bottomright" }).addTo(map);
      window.L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map);
      // Labels sit on different sides so the two Odisha pins never hide each other's name when zoomed out.
      const byLng = offices.map((office, index) => [office.lng, index]).sort((a, b) => a[0] - b[0]).map((pair) => pair[1]);
      const side = (index) => (index === byLng[0] ? "left" : index === byLng[byLng.length - 1] ? "top" : "right");
      offices.forEach((office, index) => {
        const marker = window.L.marker([office.lat, office.lng], { icon: pinIcon(), title: `${office.city} office`, alt: `${office.city} office`, riseOnHover: true }).addTo(map);
        marker.bindTooltip(office.city, { permanent: true, direction: side(index), className: "office-label", offset: side(index) === "top" ? [0, 0] : [side(index) === "left" ? -14 : 14, -22] });
        marker.on("click", () => showOffice(index));
        markers.push(marker);
      });
    }
    // Keep each name label exactly on its pin after the map moves or zooms.
    if (map) map.on("zoomend moveend", () => markers.forEach((marker) => marker.getTooltip()?.update()));
    const bounds = () => window.L.latLngBounds(offices.map((office) => [office.lat, office.lng]));
    const showAll = (animate = true) => {
      if (!map) return;
      const options = { paddingTopLeft: [60, 90], paddingBottomRight: [60, 50] };
      if (animate && !calm) map.flyToBounds(bounds(), { ...options, duration: 1.2 });
      else map.fitBounds(bounds(), { ...options, animate: false });
    };
    const showOffice = (index, moveMap = true) => {
      const office = offices[index];
      tiles.forEach((tile, n) => {
        tile.classList.toggle("is-selected", n === index);
        tile.querySelector(".office-show").setAttribute("aria-pressed", String(n === index));
      });
      markers.forEach((marker, n) => { marker.getElement()?.classList.toggle("is-selected", n === index); marker.setZIndexOffset(n === index ? 1000 : 0); });
      if (allButton) allButton.setAttribute("aria-pressed", "false");
      if (map && moveMap) {
        if (calm) map.setView([office.lat, office.lng], 15, { animate: false });
        else map.flyTo([office.lat, office.lng], 15, { duration: 1.4 });
      }
    };
    const clearSelection = () => {
      tiles.forEach((tile) => {
        tile.classList.remove("is-selected");
        tile.querySelector(".office-show").setAttribute("aria-pressed", "false");
      });
      markers.forEach((marker) => marker.getElement()?.classList.remove("is-selected"));
      if (allButton) allButton.setAttribute("aria-pressed", "true");
      showAll();
    };
    if (allButton) allButton.addEventListener("click", clearSelection);
    if (map) {
      showAll(false);
      window.addEventListener("resize", () => { map.invalidateSize(); if (allButton?.getAttribute("aria-pressed") === "true") showAll(false); });
      // The map sits inside a reveal that moves it, so measure again once it has settled.
      window.setTimeout(() => { map.invalidateSize(); if (allButton?.getAttribute("aria-pressed") === "true") showAll(false); }, 1200);
    }
    officeHost.addEventListener("click", (event) => {
      if (event.target.closest("a")) return;
      const tile = event.target.closest(".office-tile");
      if (tile) showOffice(Number(tile.dataset.office));
    });
  }
  // ---- Reveal backup ----
  // After a very fast scroll, anything already passed or on screen is shown, so nothing stays hidden.
  const pending = () => [...document.querySelectorAll(".reveal:not(.is-visible)")];
  let revealTick = 0;
  const revealPassed = () => {
    revealTick = 0;
    pending().forEach((item) => {
      if (item.getBoundingClientRect().top < window.innerHeight * 0.85) item.classList.add("is-visible");
    });
  };
  window.addEventListener("scroll", () => { if (!revealTick) revealTick = window.requestAnimationFrame(revealPassed); }, { passive: true });
})();
