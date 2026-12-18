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

  // ---- Header hide and show ----
  // Header: shown over the hero; after it, hides on scroll down and returns,
  // solid, on scroll up.
  const hero = document.querySelector("main .hero, main .page-hero") || document.querySelector("main h1");
  if (siteHeader && hero) {
    let pastHero = false;
    let lastY = window.scrollY;
    let ticking = false;
    let jumping = false;
    let jumpTimer;

    // Never hide an open menu or a bar the keyboard is in.
    const busy = () => siteHeader.classList.contains("is-menu-open") || siteHeader.querySelector(":focus-visible");
    const setHidden = (hidden) => siteHeader.classList.toggle("is-hidden", hidden && !busy());

    if (supportsObserver) {
      new IntersectionObserver(([entry]) => {
        pastHero = !entry.isIntersecting && entry.boundingClientRect.top < 0;
        siteHeader.classList.toggle("is-solid", pastHero);
        setHidden(pastHero);
      }, { rootMargin: `-${siteHeader.offsetHeight}px 0px 0px 0px` }).observe(hero);
    }

    // An in-page jump must land on its target, not underneath the bar.
    const startJump = () => {
      jumping = true;
      window.clearTimeout(jumpTimer);
      jumpTimer = window.setTimeout(() => { jumping = false; lastY = window.scrollY; }, 200);
    };

    window.addEventListener("scroll", () => {
      if (jumping) startJump();
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        const y = window.scrollY;
        const change = y - lastY;
        if (Math.abs(change) < 6) return;
        lastY = y;
        setHidden(pastHero && (jumping || change > 0));
      });
    }, { passive: true });

    document.addEventListener("click", (event) => {
      const link = event.target.closest("a[href*='#']");
      if (!link || link.pathname !== window.location.pathname) return;
      const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
      if (!target) return;
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      // Wait for the browser's own jump, then move focus out of the header.
      window.setTimeout(() => target.focus({ preventScroll: true }), 0);
      startJump();
    });
    if (window.location.hash) startJump();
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
