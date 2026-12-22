// holiday-honeymoon.js: one-time reveal and looping rose petals for #honeymoon (holidays.html only).
// The petals fall for as long as the section intro is on screen, and start again on every visit.
// Must load before animations.js: it takes over the .reveal effect inside this section.

(() => {
  // Petal counts. Set both to 0 to turn the petals off and keep the reveal.
  const PETALS = { desktop: 14, phone: 7 };

  const section = document.querySelector("#honeymoon");
  const intro = section?.querySelector(".hz-honey-intro");
  const photo = intro?.querySelector(".hz-honey-photo");
  if (!photo || !("IntersectionObserver" in window) || !photo.animate) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  intro.querySelectorAll(".reveal").forEach((item) => item.classList.remove("reveal"));
  section.classList.add("hm-ready");

  // Three uneven, slightly cupped petal outlines, each with a fold and a highlight.
  const SHAPES = [
    ["M20 38C11 35 3 27 4 17C5 8 12 3 18 5C20 5.6 21 7 22 6C28 2 36 8 36 17C36 28 28 36 20 38Z", "M20 37C15 28 14 17 18 7C19 19 21 29 20 37Z", "M9 14C11 8 15 7 18 8C14 10 11 13 10 19Z"],
    ["M17 38C8 32 3 22 7 13C11 4 23 1 31 6C38 11 37 20 32 26C28 32 23 37 17 38Z", "M17 37C19 28 25 19 34 12C32 23 26 32 17 37Z", "M11 13C15 7 21 5 26 6C20 8 15 11 12 18Z"],
    ["M22 38C13 36 7 29 8 20C9 14 7 10 12 6C18 1 30 4 33 13C36 23 31 35 22 38Z", "M22 37C17 29 13 20 12 8C18 17 23 27 22 37Z", "M20 6C26 5 30 9 31 15C28 11 24 9 19 9Z"]
  ];
  let gradientId = 0;
  const petalSvg = (shape, size) => {
    const [outline, fold, shine] = SHAPES[shape];
    const id = `hm-red-${gradientId += 1}`;
    return `<svg class="hm-petal" width="${size}" height="${size}" viewBox="0 0 40 40" focusable="false"><defs><radialGradient id="${id}" cx="42%" cy="34%" r="72%"><stop offset="0" stop-color="#e82020"/><stop offset=".65" stop-color="#cc1822"/><stop offset="1" stop-color="#8f1020"/></radialGradient></defs><path d="${outline}" fill="url(#${id})" stroke="#ff6b5e" stroke-width="1" stroke-opacity=".5"/><path d="${fold}" fill="#8f1020" opacity=".55"/><path d="${shine}" fill="#ff6b5e" opacity=".6"/></svg>`;
  };

  const rand = (min, max) => min + Math.random() * (max - min);

  let layers = []; // the two petal layers while petals are falling

  const stopPetals = () => {
    layers.forEach((layer) => layer.remove());
    layers = [];
  };

  const dropPetals = () => {
    const phone = window.matchMedia("(max-width: 650px)").matches;
    const count = phone ? PETALS.phone : PETALS.desktop;
    if (!count) return;

    const box = section.getBoundingClientRect();
    const frame = photo.getBoundingClientRect();
    const cards = section.querySelector(".hz-row-head") || section.querySelector("#honeymoon-row");
    const floor = (cards ? cards.getBoundingClientRect().top - box.top : box.height * 0.6) - 30;
    const inPhoto = phone ? 2 : 3; // only these may pass in front of the photo

    const layer = (name) => {
      const element = document.createElement("div");
      element.className = `hm-petals ${name}`;
      element.setAttribute("aria-hidden", "true");
      section.append(element);
      return element;
    };
    const back = layer("hm-petals--back");
    const front = layer("hm-petals--front");
    layers = [back, front];
    // The front layer is cut to the photo, so it can never cover the text or the cards.
    const radius = getComputedStyle(photo).borderTopLeftRadius;
    front.style.clipPath = `inset(${frame.top - box.top}px ${box.right - frame.right}px ${box.bottom - frame.bottom}px ${frame.left - box.left}px round ${radius})`;

    for (let i = 0; i < count; i += 1) {
      const near = i / Math.max(1, count - 1); // 0 = far, 1 = near
      const size = Math.round(12 + near * 14);
      const overPhoto = i >= count - inPhoto;
      const x = overPhoto
        ? frame.left - box.left + frame.width * ((i - (count - inPhoto)) + rand(0.2, 0.8)) / inPhoto
        : box.width * (i + rand(0.15, 0.85)) / (count - inPhoto);
      const sway = rand(14, phone ? 30 : 55) * (Math.random() < 0.5 ? -1 : 1);
      const drift = rand(-40, 40);
      const phase = rand(0, Math.PI * 2);
      const waves = rand(1, 2.2);
      const end = floor * rand(0.72, 1) - size;
      // Tilt stays within 55 degrees, so a petal never turns edge-on and vanishes into a line.
      const tiltPhase = rand(0, Math.PI * 2);
      const tilt = rand(30, 55);
      const spin = rand(0, 360);
      const turn = rand(-160, 160);
      const peak = 0.65 + near * 0.35;

      const frames = [];
      for (let step = 0; step <= 10; step += 1) {
        const t = step / 10;
        const left = Math.min(box.width - size, Math.max(0, x + drift * t + sway * Math.sin(phase + t * waves * Math.PI * 2)));
        const top = -40 + (end + 40) * (t * 0.82 + t * t * 0.18);
        frames.push({
          offset: t,
          opacity: t === 0 || t === 1 ? 0 : t < 0.7 ? peak : peak * (1 - t) / 0.3,
          transform: `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0) perspective(420px) rotateX(${(tilt * Math.sin(tiltPhase + t * 4)).toFixed(0)}deg) rotateY(${(tilt * Math.cos(tiltPhase + t * 5)).toFixed(0)}deg) rotateZ(${(spin + turn * t).toFixed(0)}deg)`
        });
      }
      // Endless loop. The first fall of each petal starts at a different moment, so they never come in waves.
      const duration = rand(3200, 4800);
      const timing = { delay: 300 + rand(0, duration * 0.8), duration, iterations: Infinity, fill: "backwards" };
      const shape = i % SHAPES.length;
      (overPhoto ? [back, front] : [back]).forEach((host) => {
        host.insertAdjacentHTML("beforeend", petalSvg(shape, size));
        host.lastElementChild.animate(frames, timing);
      });
    }
  };

  // Start when 30% of the intro is visible; stop once it has left the screen.
  const observer = new IntersectionObserver((entries) => {
    const entry = entries[entries.length - 1];
    if (!entry.isIntersecting) {
      stopPetals();
      return;
    }
    if (entry.intersectionRatio < 0.3) return;
    section.classList.add("hm-play"); // the reveal itself happens only once
    if (!layers.length) dropPetals();
  }, { threshold: [0, 0.3] });
  observer.observe(intro);

  // A new width moves the photo, so the petals are laid out again.
  let width = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth === width || !layers.length) return;
    width = window.innerWidth;
    stopPetals();
    dropPetals();
  });

  // ---- Auto scroll for the trip row ----
  // One card at a time, back to the first after the last. Waits while anyone is using the row.
  const STEP_EVERY = 3000;  // milliseconds between cards
  const REST_AFTER = 6000;  // quiet time after a swipe, click, wheel or key press
  const row = section.querySelector("#honeymoon-row");
  if (!row) return;

  let hovering = false;
  let onScreen = false;
  let restUntil = 0;
  const controls = [row, section.querySelector(".hz-arrows")].filter(Boolean);
  controls.forEach((control) => {
    control.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") hovering = true; });
    control.addEventListener("pointerleave", () => { hovering = false; });
    ["pointerdown", "touchstart", "touchmove", "wheel", "keydown", "click"].forEach((type) => {
      control.addEventListener(type, () => { restUntil = Date.now() + REST_AFTER; }, { passive: true });
    });
  });
  new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].intersectionRatio >= 0.5;
  }, { threshold: [0, 0.5] }).observe(row);

  window.setInterval(() => {
    const busy = hovering || !onScreen || document.hidden || Date.now() < restUntil
      || controls.some((control) => control.querySelector(":focus-visible"))
      || document.querySelector("dialog:modal");
    if (busy) return;
    const end = row.scrollWidth - row.clientWidth;
    if (end <= 0) return;
    const start = row.getBoundingClientRect().left + parseFloat(getComputedStyle(row).paddingLeft);
    const next = [...row.children].map((card) => card.getBoundingClientRect().left - start + row.scrollLeft)
      .find((left) => left > row.scrollLeft + 8);
    const target = row.scrollLeft >= end - 8 || next === undefined ? 0 : Math.min(next, end);
    row.scrollTo({ left: target, behavior: "smooth" });
  }, STEP_EVERY);
})();
