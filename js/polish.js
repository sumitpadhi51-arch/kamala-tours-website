// polish.js: final polish for the Home and About pages only (loaded last on index.html and about.html).
// Nothing in the older scripts was edited. To undo any block, delete it; to undo everything, remove the
// <script> tag for this file from both pages. Styles for every block are in css/polish.css (same numbers).
//
// Contents
//   01. Reveals: start earlier, show at once what is already on screen
//   02. Photos: navy placeholder while loading, then a fade-in; Discover photos load early
//   03. Scroll progress bar
//   04. Gentle parallax (desktop only)
//   05. About: connecting line in "How It Works" draws as you scroll
//   06. About: tap-to-call numbers on the office cards
//
// Everything here is switched off for visitors who ask for reduced motion (blocks 01 to 05).

(() => {
  "use strict";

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
      // Items whose only transitions are the standard fade-up get the quicker 0.55s timing (see css/polish.css, block 05).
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

  // ---- 03. Scroll progress bar ----
  if (!reduce) {
    const bar = document.createElement("div");
    bar.className = "p-progress";
    bar.setAttribute("aria-hidden", "true");
    bar.innerHTML = "<span></span>";
    document.body.prepend(bar);
    const fill = bar.firstElementChild;
    let waiting = false;
    const draw = () => {
      waiting = false;
      const room = document.documentElement.scrollHeight - window.innerHeight;
      fill.style.transform = `scaleX(${room > 0 ? clamp(window.scrollY / room) : 0})`;
    };
    const ask = () => { if (!waiting) { waiting = true; window.requestAnimationFrame(draw); } };
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask, { passive: true });
    draw();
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

  // ---- 06. About: office cards show the two phone numbers as tap-to-call links ----
  // The cards are built by js/about.js, so wait for them. The numbers are the ones already shown in the footer.
  const officeList = $("#about-offices");
  if (officeList) {
    const addPhones = () => {
      $$(".office-tile", officeList).forEach((tile) => {
        if (tile.querySelector(".p-office-phones")) return;
        const phones = document.createElement("p");
        phones.className = "p-office-phones";
        phones.innerHTML = '<a href="tel:+919090135915">+91 90901 35915</a><a href="tel:+919090132915">+91 90901 32915</a>';
        // A tap on a number should dial, not move the map.
        phones.addEventListener("click", (event) => event.stopPropagation());
        const address = $("address", tile);
        if (address) address.after(phones);
      });
    };
    if (officeList.children.length) addPhones();
    else new MutationObserver((records, observer) => { if (officeList.children.length) { observer.disconnect(); addPhones(); } }).observe(officeList, { childList: true });
  }
})();
