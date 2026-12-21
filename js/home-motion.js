// home-motion.js: homepage scroll effects below the hero.
// Used by index.html only. Loads after home-sections.js (which renders the cards)
// and before animations.js (which watches .reveal items).

(() => {
  if (document.body.dataset.page !== "home") return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const all = (selector) => [...document.querySelectorAll(selector)];
  const clamp = (value) => Math.max(0, Math.min(1, value));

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

  // Service icons draw themselves when the card appears.
  // ---- Service icons ----
  all("#home-services svg > *").forEach((shape) => shape.setAttribute("pathLength", "1"));

  // ---- Scroll-linked effects: Why Kamala line and closing photo zoom ----
  const values = document.querySelector(".why-values");
  const points = all(".why-value");
  if (reduce) {
    points.forEach((point) => point.classList.add("is-lit"));
    values?.style.setProperty("--line", "1");
    return;
  }
  document.documentElement.classList.add("home-motion");

  const cta = document.querySelector(".home-final-cta");
  let ticking = false;

  // Recalculates the effects for the current scroll position.
  const update = () => {
    ticking = false;
    const vh = window.innerHeight;
    // -1 (entering from below) to 1 (leaving at the top).
    const travel = (element) => {
      const box = element.getBoundingClientRect();
      return Math.max(-1, Math.min(1, (vh / 2 - (box.top + box.height / 2)) / vh));
    };

    if (values) {
      const box = values.getBoundingClientRect();
      const line = clamp((vh * 0.72 - box.top) / box.height);
      values.style.setProperty("--line", line.toFixed(3));
      points.forEach((point) => point.classList.toggle("is-lit", point.getBoundingClientRect().top < vh * 0.72));
    }

    if (cta) cta.style.setProperty("--zoom", (1 + clamp((travel(cta) + 0.6) / 1.2) * 0.14).toFixed(3));
  };

  const request = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  };
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request, { passive: true });
  update();
})();
