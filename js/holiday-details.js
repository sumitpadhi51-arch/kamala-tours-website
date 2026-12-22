// holiday-details.js
// The photo in the "View details" panel leans towards the pointer, like the 3D picture tiles.
// Loaded on holidays.html only. Styles: css/holiday-details.css.
(() => {
  "use strict";
  const dialog = document.querySelector("#trip-dialog");
  if (!dialog || !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
  const tilt = (hero, x, y) => {
    hero.style.setProperty("--rx", `${(-y * 7).toFixed(2)}deg`);
    hero.style.setProperty("--ry", `${(x * 9).toFixed(2)}deg`);
  };
  dialog.addEventListener("pointermove", (event) => {
    const hero = dialog.querySelector(".trip-hero");
    if (!hero) return;
    const box = hero.getBoundingClientRect();
    const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
    tilt(hero, inside ? (event.clientX - box.left) / box.width - 0.5 : 0, inside ? (event.clientY - box.top) / box.height - 0.5 : 0);
  });
})();
