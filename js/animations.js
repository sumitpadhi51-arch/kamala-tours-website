// ========================================
// 07. SCROLL REVEALS, HEADER STATE AND PARALLAX
// ========================================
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
  const hero = document.querySelector(".hero");
  const footer = document.querySelector(".site-footer");
  const siteHeader = document.querySelector(".site-header");
  const floatingWhatsApp = document.querySelector(".floating-whatsapp");

  if (!reduceMotion && supportsObserver) {
    document.documentElement.classList.add("motion-ready");
  }

  // Floating WhatsApp visibility: keep it out of the hero and footer.
  if (hero && floatingWhatsApp && supportsObserver) {
    const heroObserver = new IntersectionObserver(([entry]) => {
      floatingWhatsApp.classList.toggle("is-hero-visible", entry.isIntersecting);
    }, { threshold: 0.05 });
    heroObserver.observe(hero);
  }

  if (footer && floatingWhatsApp && supportsObserver) {
    const footerObserver = new IntersectionObserver(([entry]) => {
      floatingWhatsApp.classList.toggle("is-footer-visible", entry.isIntersecting);
    }, { threshold: 0.04 });
    footerObserver.observe(footer);
  }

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

  // Homepage: turn the transparent hero navigation into a solid sticky bar.
  if (siteHeader && document.body.dataset.page === "home") {
    let headerTicking = false;
    const updateHeader = () => {
      siteHeader.classList.toggle("is-stuck", window.scrollY > 90);
      headerTicking = false;
    };
    updateHeader();
    window.addEventListener("scroll", () => {
      if (headerTicking) return;
      headerTicking = true;
      window.requestAnimationFrame(updateHeader);
    }, { passive: true });
  }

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
