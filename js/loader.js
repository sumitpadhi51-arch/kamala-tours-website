// loader.js: runs the logo loading screen, then removes it. Used by every page.
// The script in each page head adds .has-loader on the first page of a visit only.
(() => {
  const root = document.documentElement;
  if (!root.classList.contains("has-loader")) return;
  const ROUND_MS = 3000;  // one full round of the plane (matches css/loader.css)
  const HOLD_MS = 1500;   // how long it stays after the page has finished loading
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

  const load = (selector) => {
    const picture = new Image();
    picture.src = getComputedStyle(loader.querySelector(selector)).backgroundImage.slice(5, -2);
    return picture.decode();
  };
  // Leaves when both are done: one full round, and HOLD_MS after the page has loaded.
  // If the page never finishes, css/loader.css still hides it after 7s.
  const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
  const round = Promise.all([".kte-logo", ".kte-rest", ".kte-turn"].map(load)).then(() => {
    loader.classList.add("is-flying");
    return wait(ROUND_MS);
  }).catch(() => {}); // a missing picture: no flight, the page wait below still applies
  const loaded = new Promise((resolve) => window.addEventListener("load", resolve, { once: true })).then(() => wait(HOLD_MS));
  Promise.all([round, loaded]).then(finish);

  // A tap, click or key press skips it.
  loader.addEventListener("pointerdown", finish);
  document.addEventListener("keydown", finish, { once: true });
})();
