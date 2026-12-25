// loader.js: runs the logo loading screen, then removes it. Used by every page.
// The script in each page head adds .has-loader on the first page of a visit only.
(() => {
  const root = document.documentElement;
  if (!root.classList.contains("has-loader")) return;
  const ROUND_MS = 3000;  // one full round of the plane (matches css/loader.css)
  const WAIT_MS = 1200;   // if the plane pictures are slower than this, skip the flight
  const loader = document.querySelector("#kte-loader");
  try { sessionStorage.setItem("kte-loaded", "1"); } catch (error) { /* private mode: it shows again */ }

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    root.classList.add("loader-done");
    window.setTimeout(() => { loader?.remove(); root.classList.remove("has-loader", "loader-done"); }, 400);
  };
  if (!loader) { finish(); return; }

  const giveUp = window.setTimeout(finish, WAIT_MS);
  const load = (selector) => {
    const picture = new Image();
    picture.src = getComputedStyle(loader.querySelector(selector)).backgroundImage.slice(5, -2);
    return picture.decode();
  };
  Promise.all([".kte-logo", ".kte-rest", ".kte-turn"].map(load)).then(() => {
    if (finished) return;
    window.clearTimeout(giveUp);
    loader.classList.add("is-flying");
    window.setTimeout(finish, ROUND_MS);
  }).catch(finish);

  // A tap, click or key press skips it.
  loader.addEventListener("pointerdown", finish);
  document.addEventListener("keydown", finish, { once: true });
})();
