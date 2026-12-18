// about.js: figures, Odisha slider, office cards and the banner plane.
// Used by about.html only. Loads before animations.js (which watches .reveal items).

(() => {
  const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canObserve = "IntersectionObserver" in window;

  // ---- Banner plane: flies along the dotted line once, then stays ----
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
      let start;
      const fly = (time) => {
        start ??= time;
        const t = Math.min(1, (time - start) / 3200);
        place(1 - Math.pow(1 - t, 3));
        if (t < 1) window.requestAnimationFrame(fly);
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

  // ---- Odisha places ----
  // Wide screens with a mouse: a gallery where one panel is open.
  // Smaller and touch screens: a swipe slider. Sizes are in css/about.css.
  const track = document.querySelector("#odisha-track");
  const places = window.TRAVEL_DATA?.odishaTourDestinations;
  if (track && places) {
    track.innerHTML = places.map((place) => `
      <li><article class="odisha-card" data-inquiry="${escapeHtml(place.inquiry)}">
        <img src="${escapeHtml(place.image)}" alt="${escapeHtml(place.name)}, Odisha" width="960" height="720" loading="lazy" decoding="async">
        <div><h3>${escapeHtml(place.name)}</h3><p>${escapeHtml(place.description)}</p><button type="button" aria-label="Ask on WhatsApp about ${escapeHtml(place.name)}">Ask on WhatsApp <span aria-hidden="true">↗</span></button></div>
      </article></li>`).join("");

    const [previous, next] = [document.querySelector("#odisha-prev"), document.querySelector("#odisha-next")];
    // Width of one card plus the gap.
    const step = () => track.children[0].offsetWidth + parseFloat(window.getComputedStyle(track).columnGap);
    const gallery = window.matchMedia("(min-width: 981px) and (hover: hover)");
    const items = [...track.children];
    let active = 0;
    const sync = () => {
      if (gallery.matches) {
        previous.disabled = active === 0;
        next.disabled = active === items.length - 1;
        return;
      }
      previous.disabled = track.scrollLeft < 5;
      next.disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 5;
    };
    const setActive = (index) => {
      active = Math.max(0, Math.min(items.length - 1, index));
      items.forEach((item, i) => item.classList.toggle("is-active", i === active));
      sync();
    };
    const move = (direction) => {
      if (gallery.matches) setActive(active + direction);
      else track.scrollBy({ left: direction * step(), behavior: reduce ? "auto" : "smooth" });
    };
    items.forEach((item, i) => {
      item.addEventListener("mouseenter", () => setActive(i));
      item.addEventListener("focusin", () => setActive(i));
    });
    previous.addEventListener("click", () => move(-1));
    next.addEventListener("click", () => move(1));
    track.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      move(event.key === "ArrowLeft" ? -1 : 1);
      // Keep keyboard focus on the open panel.
      if (gallery.matches && event.target !== track) items[active].querySelector("button").focus();
    });
    track.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync, { passive: true });
    setActive(0);

    // A drag across a card is not a click, so it must not open WhatsApp.
    let pressedAt;
    track.addEventListener("pointerdown", (event) => { pressedAt = { x: event.clientX, y: event.clientY }; });
    track.addEventListener("click", (event) => {
      if (event.detail && pressedAt && Math.hypot(event.clientX - pressedAt.x, event.clientY - pressedAt.y) > 10) event.stopPropagation();
    });
  }

  // ---- Office cards from config.js ----
  const officeHost = document.querySelector("#about-offices");
  const offices = window.SITE_CONFIG?.offices;
  if (officeHost && offices) {
    officeHost.innerHTML = offices.map((office) => `
      <li class="office-tile reveal"><h3>${escapeHtml(office.city)}</h3><address>${escapeHtml(office.address)}</address><a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(office.mapQuery)}" target="_blank" rel="noopener noreferrer" aria-label="Get directions to the ${escapeHtml(office.city)} office (opens in a new tab)">Get directions <span aria-hidden="true">↗</span></a></li>`).join("");
  }
})();
