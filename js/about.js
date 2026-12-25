// about.js: figures, the banner plane and the story plane.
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
      // Each landing shows the next photo.
      const figure = document.querySelector(".about-hero-photo");
      const slides = figure ? [...figure.querySelectorAll("img")] : [];
      let shown = 0;
      const fly = (time) => {
        start ??= time;
        const landed = Math.floor((time - start + PAUSE_MS) / (FLIGHT_MS + PAUSE_MS));
        if (slides.length > 1 && landed % slides.length !== shown) {
          shown = landed % slides.length;
          figure.classList.add("has-slides");
          slides.forEach((img, index) => img.classList.toggle("is-on", index === shown));
        }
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
