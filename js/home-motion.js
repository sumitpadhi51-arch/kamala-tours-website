// home-motion.js: homepage scroll effects below the hero.
// Used by index.html only. Loads after home-sections.js (which renders the cards)
// and before animations.js (which watches .reveal items).

(() => {
  if (document.body.dataset.page !== "home") return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const all = (selector) => [...document.querySelectorAll(selector)];
  const clamp = (value) => Math.max(0, Math.min(1, value));

  // Discover heading: one reveal per line.
  // ---- Discover heading ----
  const heading = document.querySelector("#discover-title");
  if (heading) {
    heading.innerHTML = heading.innerHTML
      .split(/<br\s*\/?>/i)
      .map((line, i) => `<span class="line reveal" style="--reveal-delay:${i * 160}ms">${line.trim()}</span>`)
      .join(" ");
    heading.closest(".discover-copy")?.classList.remove("reveal");
  }

  // Destination cards arrive one after another.
  // ---- Destination cards ----
  all(".destination-mosaic-group").forEach((group) => {
    [...group.querySelectorAll(".destination-mosaic-card")].forEach((card, i) => {
      card.style.setProperty("--reveal-delay", `${(i % 4) * 110}ms`);
    });
  });

  // Service icons draw themselves when the card appears.
  // ---- Service icons ----
  all("#home-services svg > *").forEach((shape) => shape.setAttribute("pathLength", "1"));

  // Eco Retreat: swipeable row with previous / next buttons.
  // ---- Eco retreat swipe buttons ----
  const eco = document.querySelector("#eco-retreat-destinations");
  if (eco) {
    const controls = document.createElement("div");
    controls.className = "row-controls";
    controls.innerHTML = '<button type="button" data-step="-1" aria-label="Previous retreats">←</button><button type="button" data-step="1" aria-label="More retreats">→</button>';
    eco.after(controls);
    eco.setAttribute("tabindex", "0");
    const sync = () => {
      const [previous, next] = controls.children;
      previous.disabled = eco.scrollLeft < 5;
      next.disabled = eco.scrollLeft > eco.scrollWidth - eco.clientWidth - 5;
    };
    controls.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (button) eco.scrollBy({ left: button.dataset.step * eco.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
    });
    eco.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync, { passive: true });
    sync();
  }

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
