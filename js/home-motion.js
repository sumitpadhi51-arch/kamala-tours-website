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

  const update = () => {
    ticking = false;
    const vh = window.innerHeight;
    lightPoints((point) => point.getBoundingClientRect().top < vh * 0.78);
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
})();
