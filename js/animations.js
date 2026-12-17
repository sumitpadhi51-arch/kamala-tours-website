// ========================================
// 07. REVEAL ON SCROLL AND REDUCED MOTION
// ========================================
(() => {
  const revealItems = document.querySelectorAll(".reveal");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = document.querySelector(".hero");
  const footer = document.querySelector(".site-footer");
  const floatingWhatsApp = document.querySelector(".floating-whatsapp");

  if (hero && floatingWhatsApp && "IntersectionObserver" in window) {
    const heroObserver = new IntersectionObserver(([entry]) => {
      floatingWhatsApp.classList.toggle("is-hero-visible", entry.isIntersecting);
    }, { threshold: 0.05 });
    heroObserver.observe(hero);
  }

  if (footer && floatingWhatsApp && "IntersectionObserver" in window) {
    const footerObserver = new IntersectionObserver(([entry]) => {
      floatingWhatsApp.classList.toggle("is-footer-visible", entry.isIntersecting);
    }, { threshold: 0.04 });
    footerObserver.observe(footer);
  }

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });

  revealItems.forEach((item) => observer.observe(item));
})();
