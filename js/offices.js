// offices.js: office cards with a map of all offices. Used by contact.html only.
// Loads before animations.js (which watches .reveal items).

(() => {
  const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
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
    // Tap-to-call numbers, the same two as in the footer. A tap should dial, not move the map.
    tiles.forEach((tile) => {
      const phones = document.createElement("p");
      phones.className = "p-office-phones";
      phones.innerHTML = '<a href="tel:+919090135915">+91 90901 35915</a><a href="tel:+919090132915">+91 90901 32915</a>';
      phones.addEventListener("click", (event) => event.stopPropagation());
      tile.querySelector("address").after(phones);
    });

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
      // OpenStreetMap refuses requests with no referrer, which is all a page opened from disk can send.
      // shortcut: Esri serves that local view only; check its terms before using it on the live site.
      const fromDisk = window.location.protocol === "file:";
      window.L.tileLayer(fromDisk ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}" : "https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: fromDisk ? 'Tiles &copy; <a href="https://www.esri.com">Esri</a>' : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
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
})();
