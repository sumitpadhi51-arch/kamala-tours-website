// home-motion.js: homepage scroll effects below the hero (figures count-up, service delays, Why line, closing photo).
// Used by index.html only. Loads after home-sections.js (which renders the cards)
// and before animations.js (which watches .reveal items).

(() => {
  if (document.body.dataset.page !== "home") return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const all = (selector) => [...document.querySelectorAll(selector)];

  // ---- Discover figures: count up once when they come into view ----
  // The real numbers are in the HTML, so they still show without JavaScript or with reduced motion.
  const figures = document.querySelector(".discover-figures");
  if (figures && !reduce && "IntersectionObserver" in window) {
    const numbers = all(".discover-figures [data-count]");
    numbers.forEach((node) => { node.textContent = "0"; });
    const count = (node) => {
      const target = Number(node.dataset.count);
      let start;
      const step = (time) => {
        start ??= time;
        const t = Math.min(1, (time - start) / 1400);
        node.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
        if (t < 1) window.requestAnimationFrame(step);
      };
      window.requestAnimationFrame(step);
    };
    const figureObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      figureObserver.disconnect();
      numbers.forEach(count);
    }, { threshold: 0.6 });
    figureObserver.observe(figures);
  }

  // ---- Service cards: fade up row by row, 80ms apart ----
  const serviceGrid = document.querySelector("#home-services");
  const placeServiceDelays = () => {
    if (!serviceGrid) return;
    const columns = getComputedStyle(serviceGrid).gridTemplateColumns.split(" ").length || 1;
    [...serviceGrid.children].forEach((card, index) => card.style.setProperty("--reveal-delay", `${Math.floor(index / columns) * 80}ms`));
  };
  placeServiceDelays();

  // Service icons draw themselves when the card appears.
  all("#home-services svg > *").forEach((shape) => shape.setAttribute("pathLength", "1"));

  // ---- Why travel with us: numbers light up and the line draws as each point appears ----
  const points = all(".why-value");
  // The line below a point is drawn once the next point has appeared.
  const lightPoints = (limit) => points.forEach((point, index) => {
    const lit = limit(point);
    point.classList.toggle("is-lit", lit);
    if (index > 0) points[index - 1].classList.toggle("is-line-on", lit);
  });
  if (reduce) {
    points.forEach((point) => point.classList.add("is-lit", "is-line-on"));
    return;
  }
  document.documentElement.classList.add("home-motion");

  // ---- Closing banner: gentle photo parallax, desktop only ----
  const cta = document.querySelector(".home-final-cta");
  const desktop = window.matchMedia("(min-width: 981px)");
  let ticking = false;

  // ---- Why travel with us (desktop): sticky photo that follows the point being read ----
  // The photo changes with the active point, drifts in slowly with the scroll, and the line fills as you read down.
  const whyLayout = document.querySelector(".why-layout");
  const whyPhoto = document.querySelector(".why-photo");
  const whySlides = all(".why-slide");
  const whyLabel = document.querySelector(".why-photo-label");
  const whyCount = document.querySelector(".why-photo-count");
  const stickyMode = window.matchMedia("(min-width: 901px)");
  const clamp01 = (value) => Math.max(0, Math.min(1, value));
  let whyActive = -1;
  let whyPreloaded = false;
  let labelTimer = 0;

  const setWhyActive = (index) => {
    if (index === whyActive) return;
    whyActive = index;
    points.forEach((point, i) => point.classList.toggle("is-active", i === index));
    whySlides.forEach((slide, i) => slide.classList.toggle("is-active", i === index));
    const text = whySlides[index] ? whySlides[index].dataset.label : "";
    if (whyCount) whyCount.textContent = `${String(index + 1).padStart(2, "0")} / ${String(points.length).padStart(2, "0")}`;
    if (whyLabel && text) {
      whyLabel.classList.add("is-swapping");
      window.clearTimeout(labelTimer);
      labelTimer = window.setTimeout(() => { whyLabel.textContent = text; whyLabel.classList.remove("is-swapping"); }, 200);
    }
  };

  const updateWhy = (vh) => {
    if (!whyLayout || !whyPhoto || !whySlides.length) return;
    if (!stickyMode.matches) {
      // One column: the photo is not pinned, so it stays on its first picture.
      if (whyActive !== -1) { setWhyActive(0); whyActive = -1; whyPhoto.style.removeProperty("--why-zoom"); points.forEach((point) => { point.classList.remove("is-active"); point.style.removeProperty("--fill"); }); }
      return;
    }
    const box = whyLayout.getBoundingClientRect();
    if (box.top > vh * 1.6 || box.bottom < -vh * 0.6) return;
    if (!whyPreloaded) { whyPreloaded = true; whySlides.forEach((slide) => { slide.loading = "eager"; }); }
    const photoH = whyPhoto.offsetHeight;
    const pin = parseFloat(getComputedStyle(whyPhoto).top) || 0;
    const progress = clamp01((pin - box.top) / Math.max(1, box.height - photoH));
    whyPhoto.style.setProperty("--why-zoom", (1 + 0.08 * progress).toFixed(4));
    // The reading line sits in the middle of the pinned photo.
    const line = pin + photoH * 0.5;
    const centres = points.map((point) => point.getBoundingClientRect().top + 22);
    let best = 0;
    centres.forEach((centre, i) => { if (Math.abs(centre - line) < Math.abs(centres[best] - line)) best = i; });
    setWhyActive(best);
    points.forEach((point, i) => {
      point.classList.toggle("is-lit", centres[i] <= line + 4);
      if (i < points.length - 1) point.style.setProperty("--fill", clamp01((line - centres[i]) / (centres[i + 1] - centres[i])).toFixed(3));
    });
  };

  const update = () => {
    ticking = false;
    const vh = window.innerHeight;
    lightPoints((point) => point.getBoundingClientRect().top < vh * 0.78);
    updateWhy(vh);
    if (cta) {
      if (desktop.matches) {
        const box = cta.getBoundingClientRect();
        const travel = Math.max(-1, Math.min(1, (vh / 2 - (box.top + box.height / 2)) / vh));
        cta.style.setProperty("--py", `${(travel * 36).toFixed(1)}px`);
      } else {
        cta.style.removeProperty("--py");
      }
    }
  };

  const request = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  };
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", () => { placeServiceDelays(); request(); }, { passive: true });
  update();

  // ---- Wavy ribbon under the photos: the words slide along the wave without stopping ----
  // The words are written in the HTML (so they show without JavaScript). Here the unit is repeated to fill the wave
  // and the start point moves by exactly one unit, then jumps back, so the loop never shows a seam.
  const waveText = document.querySelector("#tw-textpath");
  const wavePath = document.querySelector("#tw-path");
  if (waveText && wavePath && !reduce) {
    const unit = waveText.dataset.unit || waveText.textContent;
    const SPEED = 70; // pixels per second along the wave
    let unitLength = 0;
    let started = 0;
    let visible = true;
    const measure = () => {
      waveText.textContent = unit;
      unitLength = waveText.getComputedTextLength();
      if (!unitLength) return false;
      const need = Math.ceil((wavePath.getTotalLength() + unitLength) / unitLength) + 1;
      waveText.textContent = unit.repeat(need);
      return true;
    };
    const tick = (now) => {
      if (!started) started = now;
      if (visible && unitLength) waveText.setAttribute("startOffset", String(-(((now - started) / 1000) * SPEED % unitLength)));
      window.requestAnimationFrame(tick);
    };
    const begin = () => { if (measure()) window.requestAnimationFrame(tick); };
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(begin);
    if ("IntersectionObserver" in window) new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; }).observe(waveText.closest(".tour-wave"));
  }
})();
