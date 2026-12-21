// animations.js: back-to-top button, scroll reveals, header hide/show and photo parallax.
// Used by all pages.

(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const supportsObserver = "IntersectionObserver" in window;
  const revealItems = [...document.querySelectorAll(".reveal, .reveal-text, .reveal-clip")];
  revealItems.forEach((item) => {
    const delay = item.dataset.revealDelay;
    if (delay && !item.style.getPropertyValue("--reveal-delay")) {
      item.style.setProperty("--reveal-delay", `${delay}ms`);
    }
  });
  const siteHeader = document.querySelector(".site-header");
  // ---- Back-to-top button ----
  const backToTop = document.querySelector(".back-to-top");

  if (backToTop) {
    const updateBackToTop = () => backToTop.classList.toggle("is-visible", window.scrollY > 420);
    updateBackToTop();
    window.addEventListener("scroll", updateBackToTop, { passive: true });
    backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));
  }

  if (!reduceMotion && supportsObserver) {
    document.documentElement.classList.add("motion-ready");
  }

  // ---- Scroll reveals ----
  // Reveal content as it enters the viewport.
  if (reduceMotion || !supportsObserver) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -34px 0px" });
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  // ---- Refresh starts at the top ----
  // After a refresh the page opens at the hero, not at the old scroll spot or a section named in the address.
  const navType = (performance.getEntriesByType("navigation")[0] || {}).type;
  if (navType === "reload") {
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
    if (window.location.hash) window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    // "instant" so the page's smooth scrolling cannot be interrupted by the browser restoring its old position.
    const toTop = () => window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    toTop();
    window.addEventListener("load", () => { toTop(); window.setTimeout(toTop, 150); });
  }

  // ---- Header hide and show ----
  // Header: shown at the very top of the page only. After a small scroll it
  // hides, and stays hidden when scrolling back up until the top is reached.
  const HIDE_AFTER = 40; // pixels scrolled before the header hides
  if (siteHeader) {
    // Never hide an open menu or a bar the keyboard is in.
    const busy = () => siteHeader.classList.contains("is-menu-open") || siteHeader.querySelector(":focus-visible");
    const update = () => siteHeader.classList.toggle("is-hidden", window.scrollY > HIDE_AFTER && !busy());
    update();

    // Hides a bar that was kept open by the menu or the keyboard.
    window.addEventListener("scroll", update, { passive: true });

    // After an in-page link, move focus to the section (out of the header).
    document.addEventListener("click", (event) => {
      const link = event.target.closest("a[href*='#']");
      if (!link || link.pathname !== window.location.pathname) return;
      const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
      if (!target) return;
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      window.setTimeout(() => target.focus({ preventScroll: true }), 0);
    });
  }

  // ---- Photo parallax ----
  // Lightweight parallax for editorial photography. Disabled on small screens
  // and for visitors who prefer reduced motion.
  const parallaxItems = [...document.querySelectorAll("[data-parallax]")];
  if (!reduceMotion && supportsObserver && parallaxItems.length && window.matchMedia("(min-width: 700px)").matches) {
    let parallaxTicking = false;
    const visible = new Set();
    const parallaxObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      });
    }, { rootMargin: "12% 0px 12% 0px", threshold: 0 });

    parallaxItems.forEach((item) => parallaxObserver.observe(item));

    const updateParallax = () => {
      const viewportHeight = window.innerHeight;
      visible.forEach((item) => {
        const speed = Number.parseFloat(item.dataset.parallax) || 0.08;
        const rect = item.getBoundingClientRect();
        const distanceFromCenter = rect.top + rect.height / 2 - viewportHeight / 2;
        const offset = Math.max(-22, Math.min(22, (distanceFromCenter / viewportHeight) * speed * 160));
        item.style.setProperty("--parallax-y", `${offset.toFixed(1)}px`);
      });
      parallaxTicking = false;
    };
    const requestParallax = () => {
      if (parallaxTicking) return;
      parallaxTicking = true;
      window.requestAnimationFrame(updateParallax);
    };
    requestParallax();
    window.addEventListener("scroll", requestParallax, { passive: true });
    window.addEventListener("resize", requestParallax, { passive: true });
  }
})();
