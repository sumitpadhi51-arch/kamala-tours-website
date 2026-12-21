// about.js: figures, office cards with map, and the banner plane.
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

  // ---- Moving strip of place names ----
  const ticker = document.querySelector("#about-ticker");
  const data = window.TRAVEL_DATA;
  if (ticker && data) {
    const names = [...data.domesticTours, ...data.internationalTours].map((place) => `<span>${escapeHtml(place.name)}</span>`).join("");
    // Written twice so the loop has no gap.
    ticker.innerHTML = names + names;
  }

  // ---- Figures from about-data.js, counted up once when seen ----
  const statsHost = document.querySelector("#about-stats");
  const about = window.ABOUT_DATA;
  if (statsHost && about) {
    statsHost.innerHTML = about.stats.map((stat) => {
      const final = escapeHtml(`${stat.value}${stat.suffix}`);
      return `<li><strong><span aria-hidden="true" data-count="${Number(stat.value)}" data-suffix="${escapeHtml(stat.suffix)}">${final}</span><span class="visually-hidden">${final}</span></strong><span>${escapeHtml(stat.label)}</span></li>`;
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
        statsHost.querySelectorAll("[data-count]").forEach(count);
      }, { threshold: 0.5 });
      observer.observe(statsHost);
    }
  }

  // ---- Office cards and map, from config.js ----
  // Choosing an office (or its button) points the map at that office.
  const officeHost = document.querySelector("#about-offices");
  const mapFrame = document.querySelector("#office-map");
  const offices = window.SITE_CONFIG?.offices;
  if (officeHost && offices) {
    officeHost.innerHTML = offices.map((office, index) => `
      <li class="office-tile reveal" data-office="${index}">
        <h3><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.4 7-12a7 7 0 0 0-14 0c0 5.6 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/></svg>${escapeHtml(office.city)}</h3>
        <address>${escapeHtml(office.address)}</address>
        <div class="office-actions">
          <button type="button" class="office-show" aria-pressed="false" aria-label="Show the ${escapeHtml(office.city)} office on the map">Show on map</button>
          <a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(office.mapQuery)}" target="_blank" rel="noopener noreferrer" aria-label="Get directions to the ${escapeHtml(office.city)} office (opens in a new tab)">Get directions <span aria-hidden="true">↗</span></a>
        </div>
      </li>`).join("");
    const tiles = [...officeHost.children];
    const showOffice = (index, moveMap = true) => {
      const office = offices[index];
      tiles.forEach((tile, n) => {
        tile.classList.toggle("is-selected", n === index);
        tile.querySelector(".office-show").setAttribute("aria-pressed", String(n === index));
      });
      if (mapFrame && moveMap) {
        mapFrame.title = `Map showing the ${office.city} office`;
        mapFrame.src = `https://www.google.com/maps?q=${encodeURIComponent(office.mapQuery)}&output=embed`;
      }
    };
    officeHost.addEventListener("click", (event) => {
      if (event.target.closest("a")) return;
      const tile = event.target.closest(".office-tile");
      if (tile) showOffice(Number(tile.dataset.office));
    });
    showOffice(0, false);
  }
})();
