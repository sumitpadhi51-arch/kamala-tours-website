// animations.js: back-to-top button, scroll reveals, header hide/show, photo parallax and the logo loading screen.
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

// POLISH LAYER: final polish for the Home and About pages only (it was js/polish.js; now merged here).
// To undo any block, delete it; to undo everything, remove the
// <script> tag for this file from both pages. Styles for these are in the "Polish layer" at the end of css/reviews.css (Home) and css/about.css (About).
//
// Contents
//   01. Reveals: start earlier, show at once what is already on screen
//   02. Photos: navy placeholder while loading, then a fade-in; Discover photos load early
//   04. Gentle parallax (desktop only)
//   05. About: connecting line in "How It Works" draws as you scroll
//
// Everything here is switched off for visitors who ask for reduced motion (blocks 01, 02 and 04 to 05).

(() => {
  "use strict";
  // The polish layer is for the Home and About pages only; animations.js is loaded by every page.
  if (!["home", "about"].includes(document.body.dataset.page)) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canObserve = "IntersectionObserver" in window;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

  // ---- 01. Reveals ----
  // js/animations.js reveals an item when 10% of it is on screen, 34px up from the bottom. That leaves a blank
  // band while scrolling, so the same "is-visible" class is added earlier (15% of the screen before it arrives).
  // Items already on screen at load show at once. Long delays are shortened so nothing waits.
  if (!reduce && canObserve) {
    const items = $$(".reveal, .reveal-text, .reveal-clip");
    const MAX_DELAY = 240;
    const early = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        early.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px 15% 0px", threshold: 0 });

    const screen = window.innerHeight;
    items.forEach((item) => {
      // Items whose only transitions are the standard fade-up get the quicker 0.55s timing (see block 05 of the polish layer in css/reviews.css and css/about.css).
      if (item.classList.contains("reveal")) {
        const style = window.getComputedStyle(item);
        if (style.transitionProperty === "opacity, transform" && /^0\.[78]s, 0\.[78]s$/.test(style.transitionDuration)) item.setAttribute("data-p-fast", "");
      }
      const delay = parseFloat(item.style.getPropertyValue("--reveal-delay")) || 0;
      if (delay > MAX_DELAY) item.style.setProperty("--reveal-delay", `${MAX_DELAY}ms`);

      const box = item.getBoundingClientRect();
      if (box.top < screen && box.bottom > 0) {
        item.classList.add("p-now", "is-visible");
        window.setTimeout(() => item.classList.remove("p-now"), 80);
      } else {
        early.observe(item);
      }
    });
  }

  // ---- 02. Photos ----
  // A navy block shows while a photo loads, then the photo fades in. The four Discover photos load straight away.
  $$(".d-tile img").forEach((img) => { img.loading = "eager"; img.decoding = "async"; });

  if (!reduce) {
    const photos = $$("main img").filter((img) => !img.closest(".hero") && !img.classList.contains("why-slide"));
    photos.forEach((img) => {
      if (img.complete && img.naturalWidth > 0) return;
      const frame = img.parentElement;
      const frameBackground = frame ? window.getComputedStyle(frame).backgroundColor : "";
      const plain = frameBackground === "rgba(0, 0, 0, 0)" || frameBackground === "transparent";
      img.classList.add("p-wait");
      if (frame && plain) frame.classList.add("p-loading");
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        img.classList.remove("p-wait");
        img.classList.add("p-ready");
        window.setTimeout(() => { img.classList.remove("p-ready"); if (frame) frame.classList.remove("p-loading"); }, 700);
      };
      img.addEventListener("load", finish, { once: true });
      img.addEventListener("error", finish, { once: true });
      window.setTimeout(finish, 9000);
    });
  }

  // ---- 04. Gentle parallax (desktop only, at most 20px) ----
  // Uses the separate "translate" and "scale" properties, so the photos' own hover zoom and reveal still work.
  if (!reduce && canObserve) {
    const wide = window.matchMedia("(min-width: 1024px)");
    const selectors = document.body.dataset.page === "home"
      ? [".d-konark img", ".d-kerala img", ".d-dubai img"]
      : [".about-hero-photo img", ".about-circle-large img"];
    const shifting = $$(selectors.join(","));
    const seen = new Set();
    let waiting = false;

    const draw = () => {
      waiting = false;
      if (!wide.matches) return;
      const screen = window.innerHeight;
      seen.forEach((img) => {
        const box = img.parentElement.getBoundingClientRect();
        const reach = Math.min(20, box.height * 0.03);
        const place = clamp((box.top + box.height / 2 - screen / 2) / (screen / 2 + box.height / 2), -1, 1);
        img.style.setProperty("--p-par-y", `${(place * reach).toFixed(1)}px`);
      });
    };
    const ask = () => { if (!waiting && wide.matches) { waiting = true; window.requestAnimationFrame(draw); } };
    const sync = () => {
      shifting.forEach((img) => {
        img.classList.toggle("p-par", wide.matches);
        if (!wide.matches) img.style.removeProperty("--p-par-y");
      });
      ask();
    };
    const watcher = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) seen.add(entry.target); else seen.delete(entry.target); });
      ask();
    }, { rootMargin: "10% 0px" });
    shifting.forEach((img) => watcher.observe(img));
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", sync, { passive: true });
    wide.addEventListener("change", sync);
    sync();
  }

  // ---- 05. About: "How It Works" line draws as you scroll ----
  const steps = $(".about-steps");
  if (steps && !reduce) {
    const stepItems = $$("li", steps);
    let waiting = false;
    const draw = () => {
      waiting = false;
      const screen = window.innerHeight;
      const stacked = stepItems.length > 1 && stepItems[1].offsetTop - stepItems[0].offsetTop > 20;
      if (stacked) {
        // Phones: one line down the side; each piece fills as the reading line passes its step.
        const reading = screen * 0.62;
        stepItems.forEach((item, index) => {
          const next = stepItems[index + 1];
          if (!next) return;
          const here = item.getBoundingClientRect().top + 28;
          const there = next.getBoundingClientRect().top + 28;
          item.style.setProperty("--seg", clamp((reading - here) / (there - here)).toFixed(3));
        });
      } else {
        // Wide screens: the two pieces of line fill one after the other.
        const box = steps.getBoundingClientRect();
        const progress = clamp((screen * 0.82 - box.top) / (screen * 0.38));
        stepItems.forEach((item, index) => item.style.setProperty("--seg", clamp(progress * 2 - index).toFixed(3)));
      }
    };
    const ask = () => { if (!waiting) { waiting = true; window.requestAnimationFrame(draw); } };
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask, { passive: true });
    draw();
  }

})();

// Logo loading screen: ends it when the page has loaded (never before 0.7s, so the logo can be seen) and remembers it for this visit.
// The CSS ends it by itself after 1.2s, so a slow page or a failed script never leaves it on screen.
(() => {
  const root = document.documentElement;
  if (!root.classList.contains("has-loader")) return;
  try { sessionStorage.setItem("kte-loaded", "1"); } catch (error) { /* private mode: it just shows again */ }
  const finish = () => window.setTimeout(() => root.classList.add("loader-done"), Math.max(0, 700 - performance.now()));
  if (document.readyState === "complete") finish();
  else window.addEventListener("load", finish, { once: true });
})();

// Closing banner: asks for its photo when the visitor is about one screen away.
(() => {
  const banners = document.querySelectorAll(".closing-cta");
  if (!("IntersectionObserver" in window)) { banners.forEach((banner) => banner.classList.add("is-near")); return; }
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("is-near");
    observer.unobserve(entry.target);
  }), { rootMargin: "100% 0px" });
  banners.forEach((banner) => observer.observe(banner));
})();

// Wavy ribbon (Home and About).
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
