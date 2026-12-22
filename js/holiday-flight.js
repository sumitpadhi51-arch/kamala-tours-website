// holiday-flight.js
// The Holidays banner: a 10-second flight film (ticket, globe, plane window, destination) that plays by itself
// when the page opens, then starts the next trip, in a loop.
// Loaded on holidays.html only, after holiday-trips.js (trip details are read from window.HOLIDAY_TRIPS).
//
// 01 Film settings (map points and photos only)   02 Helpers   03 Trip choices   04 Loading
// 05 Film clock and loop   06 Scenes   07 Start and controls
(function () {
  "use strict";

  const data = window.HOLIDAY_TRIPS;
  const stage = document.getElementById("hf-stage");
  const dialog = document.getElementById("hf-film");   // the film window: a non-modal <dialog> inside the banner
  if (!data || !Array.isArray(data.trips) || !stage || !dialog) return;

  // =========================================
  // 01. FILM SETTINGS
  // Only map coordinates and a larger photo. Names, nights, days, routes and itineraries come from HOLIDAY_TRIPS.
  // =========================================
  const START = { name: "Bhubaneswar", lat: 20.25, lon: 85.82 };
  const FILM = {
    kashmir: { to: { name: "Srinagar", lat: 33.99, lon: 74.77 }, photo: "https://images.unsplash.com/photo-1598091383021-15ddea10925d?auto=format&fit=crop&w=1900&q=80" },
    dubai: { to: { name: "Dubai", lat: 25.25, lon: 55.36 }, photo: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1900&q=80" },
    singapore: { to: { name: "Singapore", lat: 1.36, lon: 103.99 }, photo: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1900&q=80" }
  };
  const KEYS = Object.keys(FILM);
  const LAND_URL = "assets/data/world-land.json";
  const LENGTH = 10;                       // seconds
  const CUTS = [1.6, 4.4, 7.2];            // scene boundaries; every scene blends into the next over 0.4s

  // =========================================
  // 02. HELPERS
  // =========================================
  const $ = (selector, root = document) => root.querySelector(selector);
  const byId = new Map(data.trips.map((trip) => [trip.id, trip]));
  const tripOf = (key) => byId.get(key);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const smallDevice = window.matchMedia("(max-width: 760px), (pointer: coarse)");

  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
  const durationShort = (trip) => (trip.days ? (trip.nights != null ? `${trip.nights}N / ${trip.days}D` : `${trip.days}D`) : "");
  const durationLong = (trip) => (trip.days ? (trip.nights != null ? `${plural(trip.nights, "night")} / ${plural(trip.days, "day")}` : plural(trip.days, "day")) : "");
  const typeOf = (trip) => (trip.category === "international" ? "International" : trip.category === "domestic" ? "Domestic" : "Odisha");
  const inquiryTopic = (trip) => `${trip.name} trip${durationShort(trip) ? ` (${durationShort(trip)})` : ""}`;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ramp = (t, a, b) => clamp((t - a) / (b - a));
  const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const easeOut = (k) => 1 - Math.pow(1 - k, 3);

  // Fills a ticket (the one in the banner, or its copy in the film) from the trip data.
  const fillTicket = (root, key) => {
    const trip = tripOf(key);
    const film = FILM[key];
    if (!trip || !film) return;
    const set = (name, text) => { const node = $(`[data-hf="${name}"]`, root); if (node) node.textContent = text; };
    set("place", trip.name);
    set("to", film.to.name);
    set("duration", durationShort(trip));
    set("stops", plural((trip.route || []).length || 1, "stop"));
    set("type", typeOf(trip));
    set("stub-d", trip.days ? `${trip.days}D` : "");
    set("stub-n", trip.nights != null ? `${trip.nights} ${trip.nights === 1 ? "NIGHT" : "NIGHTS"}` : "");
    const img = $('[data-hf="photo"]', root);
    if (img) img.src = trip.image;
  };

  // =========================================
  // 03. TRIP CHOICES
  // The ticket in the banner is the first scene of the film (and what shows without JavaScript).
  // =========================================
  const ticket = $("#hf-ticket");
  const pills = [...stage.querySelectorAll("[data-hf-trip]")];
  const liveNote = $("#hf-live");
  const tripDialog = document.getElementById("trip-dialog");
  const HOLD = 4;   // seconds the arrival stays on screen before the next trip starts

  // Departure-board rows behind the film: existing trip names only.
  const board = $(".hf-board", stage);
  if (board) {
    const rows = data.trips.filter((_, index) => index % 4 === 0).slice(0, 10);
    board.innerHTML = rows.map((trip) => `<span>${trip.name} ···· ${durationShort(trip)} ···· ${typeOf(trip)}</span>`).join("");
  }

  // =========================================
  // 04. LOADING
  // The film plays when the page opens, so the map and the photos start loading with the page.
  // =========================================
  const cache = { land: [], landState: "idle", photos: {} };
  const loadLand = () => {
    if (cache.landState !== "idle") return;
    cache.landState = "loading";
    fetch(LAND_URL).then((response) => { if (!response.ok) throw new Error("land"); return response.json(); })
      .then((json) => { cache.land = json.rings || []; cache.landState = "ok"; })
      .catch(() => { cache.landState = "fail"; });
  };
  const loadPhoto = (key) => {
    if (cache.photos[key]) return cache.photos[key];
    const entry = { img: new Image(), state: "loading" };
    entry.img.decoding = "async";
    entry.img.onload = () => { entry.state = "ok"; };
    entry.img.onerror = () => { entry.state = "fail"; };
    entry.img.src = FILM[key].photo;
    cache.photos[key] = entry;
    return entry;
  };

  // =========================================
  // 05. FILM CLOCK AND LOOP
  // One clock (film.t, 0 to 10 seconds) drives every scene. When it reaches 10 the arrival stays for HOLD seconds,
  // then the next trip starts. Everything stops while the film is paused, off screen, in a hidden tab,
  // or while the trip details panel is open.
  // =========================================
  const film = { built: false, el: {}, key: null, t: 0, speed: 1, playing: false, raf: 0, last: 0, noPhoto: false, photoLate: false, ended: false, frames: 0, elapsed: 0, W: 0, H: 0, dpr: 1, sheet: false, stars: [], route: null, photoTimer: 0, holdTimer: 0, userPaused: false, offscreen: false, hovering: false };

  const stopWork = () => {
    if (film.raf) window.cancelAnimationFrame(film.raf);
    film.raf = 0;
    film.playing = false;
    window.clearTimeout(film.holdTimer);
    film.holdTimer = 0;
  };
  const recordFps = () => { if (film.elapsed > 0.5) dialog.dataset.fps = String(Math.round(film.frames / film.elapsed)); };
  const nextKey = () => KEYS[(KEYS.indexOf(film.key) + 1) % KEYS.length];
  const advance = () => { film.holdTimer = 0; startFilm(nextKey()); };

  const loop = (now) => {
    film.raf = window.requestAnimationFrame(loop);
    const dt = Math.min(0.1, (now - film.last) / 1000);
    film.last = now;
    film.frames += 1;
    film.elapsed += dt;
    film.t = Math.min(LENGTH, film.t + dt * film.speed);
    render(film.t);
    if (film.t >= LENGTH) { recordFps(); stopWork(); sync(); }
  };

  // Decides what should be running right now.
  const sync = () => {
    const active = dialog.open && !reduceMotion.matches && !film.userPaused && !film.offscreen && !document.hidden && !(tripDialog && tripDialog.open);
    if (!active) { if (film.raf || film.holdTimer) { recordFps(); stopWork(); } return; }
    if (film.t < LENGTH) {
      if (!film.raf) { film.last = performance.now(); film.playing = true; film.raf = window.requestAnimationFrame(loop); }
    } else if (film.hovering) {
      window.clearTimeout(film.holdTimer); film.holdTimer = 0;       // someone is reading the arrival: stay on it
    } else if (!film.holdTimer) {
      film.holdTimer = window.setTimeout(advance, HOLD * 1000);
    }
  };

  document.addEventListener("visibilitychange", sync);
  if (tripDialog) tripDialog.addEventListener("close", sync);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => { film.offscreen = !entry.isIntersecting; sync(); }, { threshold: 0.15 }).observe(stage);
  }
  stage.addEventListener("pointerenter", () => { film.hovering = true; sync(); });
  stage.addEventListener("pointerleave", () => { film.hovering = false; sync(); });
  stage.addEventListener("focusin", () => { film.hovering = true; sync(); });
  stage.addEventListener("focusout", (event) => { if (!stage.contains(event.relatedTarget)) { film.hovering = false; sync(); } });

  // =========================================
  // 06. SCENES
  // 1 Departure 0-1.6   2 Globe 1.6-4.4   3 Window seat 4.4-7.2   4 Arrival 7.2-10
  // =========================================
  const NS = "http://www.w3.org/2000/svg";
  const PLANE_PATH = "M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5Z";
  const PLANE_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${PLANE_PATH}"/></svg>`;
  const planePath = typeof Path2D === "function" ? new Path2D(PLANE_PATH) : null;
  const D = Math.PI / 180;

  const make = (tag, className, html) => { const node = document.createElement(tag); if (className) node.className = className; if (html != null) node.innerHTML = html; return node; };

  const build = () => {
    if (film.built) return;
    const el = film.el;
    dialog.textContent = "";
    el.title = make("h2", "sr-only"); el.title.id = "hf-film-title";

    el.s1 = make("div", "hf-scene hf-s1"); el.s1.setAttribute("aria-hidden", "true");
    el.s1board = make("div", "hf-s1-board");
    el.s1stack = make("div", "hf-s1-stack");
    el.s1plane = make("div", "hf-s1-plane", PLANE_SVG);
    el.s1.append(el.s1board, el.s1stack, el.s1plane);

    el.s2 = make("div", "hf-scene hf-s2"); el.s2.setAttribute("aria-hidden", "true");
    el.globe = make("canvas");
    el.note = make("p", "hf-note", "Illustrative route");
    el.s2.append(el.globe, el.note);

    el.s3 = make("div", "hf-scene hf-s3"); el.s3.setAttribute("aria-hidden", "true");
    el.sky = make("div", "hf-sky");
    el.photo = make("div", "hf-photo-full");
    el.photoImg = make("img"); el.photoImg.alt = ""; el.photoImg.decoding = "async";
    el.photo.append(el.photoImg);
    el.skyfade = make("div", "hf-skyfade");
    el.clouds = [0, 1, 2].map(() => make("div", "hf-clouds"));
    el.wing = make("div", "hf-s3-wing", `<svg viewBox="0 0 600 220"><defs><linearGradient id="hf-wing-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4e9f1"/><stop offset="0.55" stop-color="#9aa8bf"/><stop offset="1" stop-color="#5b6980"/></linearGradient></defs><path d="M610 66 C470 76 330 118 120 194 L92 216 L150 216 C330 180 470 158 610 152 Z" fill="url(#hf-wing-g)" stroke="#4b586d" stroke-width="3" stroke-linejoin="round"/><path d="M120 194 L92 216 L96 186 Z" fill="#6b7a92" stroke="#4b586d" stroke-width="3" stroke-linejoin="round"/><path d="M610 92 C470 100 340 138 170 200" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="4" stroke-linecap="round"/></svg>`);
    el.cabin = make("canvas");
    el.vignette = make("div", "hf-vignette");
    el.s3.append(el.sky, el.photo, el.skyfade, ...el.clouds, el.wing, el.cabin, el.vignette);

    el.caption = make("div", "hf-caption");
    el.captionType = make("p");
    el.captionName = make("h3");
    el.caption.append(el.captionType, el.captionName);

    el.panel = make("aside", "hf-panel");
    el.panel.setAttribute("aria-label", "Trip preview");

    el.bar = make("div", "hf-bar");
    el.play = make("button", "hf-btn"); el.play.type = "button";
    el.bar.append(el.play);
    el.progress = make("div", "hf-progress"); el.progress.setAttribute("aria-hidden", "true");
    el.progressBar = make("i");
    el.progress.append(el.progressBar);

    dialog.append(el.title, el.s1, el.s2, el.s3, el.caption, el.panel, el.bar, el.progress);

    // Cloud blobs: one half is repeated, so each layer loops without a seam.
    const small = smallDevice.matches;
    const layout = [
      { top: 10, count: small ? 3 : 4, speed: 70 },
      { top: 34, count: small ? 3 : 5, speed: 150 },
      { top: 58, count: small ? 3 : 5, speed: 290 }
    ];
    el.clouds.forEach((layer, index) => {
      const cfg = layout[index];
      layer.style.top = `${cfg.top}%`;
      layer.dataset.speed = String(cfg.speed);
      for (let n = 0; n < cfg.count; n += 1) {
        const left = (n / cfg.count) * 50 + ((index * 7 + n * 5) % 6);
        const width = 14 + ((n * 7 + index * 3) % 9);
        [left, left + 50].forEach((x) => {
          const blob = make("i");
          blob.style.cssText = `left:${x}%;width:${width}%;top:${(n * 23 + index * 11) % 38}%;height:${55 + ((n * 17) % 40)}%`;
          layer.append(blob);
        });
      }
    });

    // Controls (set once). Pause stops the film and the loop; Play carries on (from the arrival it starts the next trip).
    el.play.addEventListener("click", () => {
      if (film.userPaused) {
        film.userPaused = false;
        setPlayState("playing");
        if (film.t >= LENGTH) advance(); else sync();
      } else {
        film.userPaused = true;
        setPlayState("paused");
        sync();
      }
    });
    // "View trip details" opens the existing details panel; the film waits behind it.
    el.panel.addEventListener("click", (event) => { if (event.target.closest('[data-hf-action="details"]')) window.setTimeout(sync, 120); });
    dialog.addEventListener("hf-seek", (event) => { film.userPaused = true; stopWork(); film.t = clamp(event.detail, 0, LENGTH); render(film.t); }); // used by the test script
    if ("ResizeObserver" in window) new ResizeObserver(() => { if (dialog.open) { sizeCanvases(); render(film.t); } }).observe(dialog);
    film.built = true;
  };

  const setPlayState = (state) => {
    const el = film.el;
    if (!el.play) return;
    const icons = {
      playing: ["Pause", '<path d="M8 5v14M16 5v14"/>'],
      paused: ["Play", '<path d="M7 4l13 8-13 8z"/>']
    };
    const [label, path] = icons[state] || icons.playing;
    el.play.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg><span>${label}</span>`;
    el.play.setAttribute("aria-label", state === "paused" ? "Play the flight preview" : "Pause the flight preview");
  };

  const sizeCanvases = () => {
    const rect = dialog.getBoundingClientRect();
    film.W = Math.max(1, Math.round(rect.width));
    film.H = Math.max(1, Math.round(rect.height));
    film.sheet = film.W <= 520;
    film.dpr = Math.min(window.devicePixelRatio || 1, smallDevice.matches ? 1.5 : 2);
    [film.el.globe, film.el.cabin].forEach((canvas) => {
      canvas.width = Math.round(film.W * film.dpr);
      canvas.height = Math.round(film.H * film.dpr);
    });
    film.cabinStill = false;
    // The wing enters the window from the right, low down.
    const box = windowBox();
    const wing = film.el.wing;
    const wingW = box.w * 1.75;
    wing.style.width = `${wingW}px`;
    wing.style.left = `${box.x + box.w * 0.5 + box.w * 0.18 - wingW}px`;
    wing.style.top = `${box.y + box.h * 0.12}px`;
  };

  // ---- Route and globe maths (orthographic projection, written out in plain JS) ----
  const vec = (lon, lat) => [Math.cos(lat * D) * Math.cos(lon * D), Math.cos(lat * D) * Math.sin(lon * D), Math.sin(lat * D)];
  const toLonLat = (v) => [Math.atan2(v[1], v[0]) / D, Math.asin(clamp(v[2], -1, 1)) / D];
  const makeRoute = (to) => {
    const a = vec(START.lon, START.lat);
    const b = vec(to.lon, to.lat);
    const omega = Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1));
    const at = (f) => {
      const k1 = Math.sin((1 - f) * omega) / Math.sin(omega);
      const k2 = Math.sin(f * omega) / Math.sin(omega);
      return toLonLat([a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2]);
    };
    const mid = at(0.5);
    return { omega, at, mid, to };
  };
  const project = (lon, lat, view) => {
    const l = (lon - view.lon0) * D;
    const p = lat * D;
    const cosP = Math.cos(p);
    const s0 = Math.sin(view.lat0 * D);
    const c0 = Math.cos(view.lat0 * D);
    return { x: view.cx + view.R * cosP * Math.sin(l), y: view.cy - view.R * (c0 * Math.sin(p) - s0 * cosP * Math.cos(l)), z: s0 * Math.sin(p) + c0 * cosP * Math.cos(l) };
  };
  const lonDelta = (from, to) => ((((to - from) % 360) + 540) % 360) - 180;
  const viewAt = (t) => {
    const route = film.route;
    const min = Math.min(film.W, film.H);
    const k = easeInOut(ramp(t, CUTS[0], 3.1));
    const near = clamp((0.27 * min) / Math.sin(route.omega / 2), 0.4 * min, 1.7 * min);   // closer for short routes such as Kashmir
    return { lon0: START.lon + lonDelta(START.lon, route.mid[0]) * k, lat0: lerp(START.lat, route.mid[1], k), R: lerp(0.4 * min, near, k), cx: film.W / 2, cy: film.H / 2 };
  };
  const progressAt = (t) => easeInOut(ramp(t, 2.2, 3.9));

  const rounded = (ctx, x, y, w, h, r) => {
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  const drawGlobe = (t) => {
    const canvas = film.el.globe;
    const ctx = canvas.getContext("2d");
    const { W, H, dpr } = film;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#050d2b"); sky.addColorStop(1, "#0a1a45");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#fff";
    film.stars.forEach((s) => { ctx.globalAlpha = s.a; ctx.fillRect(s.x * W, s.y * H, s.r, s.r); });
    ctx.globalAlpha = 1;

    const view = viewAt(t);
    const { cx, cy, R } = view;
    // Glow, then sea.
    const glow = ctx.createRadialGradient(cx, cy, R * 0.97, cx, cy, R * 1.16);
    glow.addColorStop(0, "rgba(80,160,255,.55)"); glow.addColorStop(1, "rgba(80,160,255,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, R * 1.16, 0, 6.2832); ctx.fill();
    const sea = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
    sea.addColorStop(0, "#1c3f8f"); sea.addColorStop(1, "#0b1f4d");
    ctx.fillStyle = sea; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.fill();

    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.clip();
    // Land: points on the far side are pressed onto the edge, so nothing from the back shows.
    ctx.fillStyle = "#3b73c9";
    ctx.beginPath();
    cache.land.forEach((ring) => {
      for (let i = 0; i < ring.length; i += 2) {
        const p = project(ring[i], ring[i + 1], view);
        let x = p.x, y = p.y;
        if (p.z < 0) { const dx = x - cx, dy = y - cy, len = Math.hypot(dx, dy) || 1; x = cx + (dx / len) * R; y = cy + (dy / len) * R; }
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
    });
    ctx.fill();
    // Grid lines every 30 degrees (front side only).
    ctx.strokeStyle = "rgba(190,220,255,.2)"; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let lon = -180; lon < 180; lon += 30) {
      let pen = false;
      for (let lat = -90; lat <= 90; lat += 3) { const p = project(lon, lat, view); if (p.z > 0) { if (pen) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); pen = true; } else pen = false; }
    }
    for (let lat = -60; lat <= 60; lat += 30) {
      let pen = false;
      for (let lon = -180; lon <= 180; lon += 3) { const p = project(lon, lat, view); if (p.z > 0) { if (pen) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); pen = true; } else pen = false; }
    }
    ctx.stroke();
    ctx.restore();

    // Route, plane and the two places.
    const route = film.route;
    const A = project(START.lon, START.lat, view);
    const B = project(route.to.lon, route.to.lat, view);
    const prog = progressAt(t);
    const STEPS = 90;
    const pts = [];
    for (let i = 0; i <= STEPS; i += 1) { const ll = route.at(i / STEPS); pts.push(project(ll[0], ll[1], view)); }
    const upTo = prog * STEPS;
    ctx.strokeStyle = "#9bd3ff"; ctx.lineWidth = 2.5; ctx.lineCap = "round";
    ctx.setLineDash([7, 8]);
    ctx.beginPath();
    let pen = false;
    for (let i = 0; i <= Math.floor(upTo); i += 1) {
      const p = pts[i];
      if (p.z > 0) { if (pen) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); pen = true; } else pen = false;
    }
    if (upTo < STEPS && pts[Math.floor(upTo) + 1] && pts[Math.floor(upTo)].z > 0) {
      const f = upTo - Math.floor(upTo), p0 = pts[Math.floor(upTo)], p1 = pts[Math.floor(upTo) + 1];
      ctx.lineTo(lerp(p0.x, p1.x, f), lerp(p0.y, p1.y, f));
    }
    ctx.stroke();
    ctx.setLineDash([]);

    const dot = (p, color) => {
      ctx.fillStyle = "rgba(255,255,255,.28)"; ctx.beginPath(); ctx.arc(p.x, p.y, 11, 0, 6.2832); ctx.fill();
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(p.x, p.y, 5.5, 0, 6.2832); ctx.fill();
    };
    if (A.z > 0) dot(A, "#ffffff");
    if (B.z > 0) dot(B, "#4db3ff");

    // Plane: on the route, facing the way it flies.
    const idx = clamp(upTo, 0, STEPS - 1);
    const i0 = Math.floor(idx), f0 = idx - i0;
    const q0 = pts[i0], q1 = pts[i0 + 1];
    const px = lerp(q0.x, q1.x, f0), py = lerp(q0.y, q1.y, f0);
    const angle = Math.atan2(q1.y - q0.y, q1.x - q0.x);
    if (planePath) {
      ctx.save();
      ctx.translate(px, py); ctx.rotate(angle + Math.PI / 2); ctx.scale(34 / 24, 34 / 24); ctx.translate(-12, -12);
      ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 8;
      ctx.fillStyle = "#fff"; ctx.fill(planePath);
      ctx.restore();
    }

    // Labels: the higher place gets its label above, the lower one below, so they never overlap.
    const label = (p, text, above) => {
      if (p.z <= 0) return;
      ctx.font = '600 15px Manrope, "DM Sans", sans-serif';
      const w = ctx.measureText(text).width + 22, h = 28;
      let x = clamp(p.x - w / 2, 8, W - w - 8);
      let y = above ? p.y - 22 - h : p.y + 22;
      y = clamp(y, 64, H - h - 80);
      ctx.fillStyle = "rgba(6,16,44,.82)"; ctx.beginPath(); rounded(ctx, x, y, w, h, 14); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.textBaseline = "middle"; ctx.fillText(text, x + 11, y + h / 2 + 1);
    };
    const aboveIsA = A.y < B.y;
    label(A, START.name, aboveIsA);
    label(B, route.to.name, !aboveIsA);
  };

  // Heading of the plane on screen at the start of the globe scene, so the paper plane lands on it without a jump.
  const startHeading = () => {
    const view = viewAt(CUTS[0]);
    const a = project(START.lon, START.lat, view);
    const ll = film.route.at(1 / 90);
    const b = project(ll[0], ll[1], view);
    return Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2;
  };

  // The window opening (portrait, rounded), shared by the wall drawing and the wing placement.
  const windowBox = () => {
    const { W, H } = film;
    let wh = Math.min(H * 0.64, 600), ww = wh * 0.74;
    if (ww > W * 0.72) { ww = W * 0.72; wh = ww / 0.74; }
    return { w: ww, h: wh, x: W / 2, y: H / 2 };
  };

  const drawCabin = (t) => {
    const canvas = film.el.cabin;
    const ctx = canvas.getContext("2d");
    const { W, H, dpr } = film;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // Window opening (portrait, rounded). Camera push scales it about the centre until the picture fills the screen.
    const box = windowBox();
    const ww = box.w, wh = box.h;
    const end = Math.max(W / ww, H / wh) * 1.45;
    const push = easeInOut(ramp(t, CUTS[2], 8.7));
    const sc = lerp(1, end, push);
    const x = W / 2, y = H / 2;
    const w = ww * sc, h = wh * sc, r = w * 0.42;
    // Wall with the window cut out.
    const wall = ctx.createLinearGradient(0, 0, 0, H);
    wall.addColorStop(0, "#d8d3c8"); wall.addColorStop(1, "#b9b3a6");
    ctx.beginPath();
    ctx.rect(-20, -20, W + 40, H + 40);
    rounded(ctx, x - w / 2, y - h / 2, w, h, r);
    ctx.fillStyle = wall; ctx.fill("evenodd");
    const dark = ctx.createRadialGradient(x, y, Math.min(W, H) * 0.3, x, y, Math.max(W, H) * 0.8);
    dark.addColorStop(0, "rgba(0,0,0,0)"); dark.addColorStop(1, "rgba(30,26,20,.38)");
    ctx.fillStyle = dark; ctx.fill("evenodd");
    // Frame (bezel) around the opening.
    ctx.lineWidth = 16 * sc; ctx.strokeStyle = "#a8a296";
    ctx.beginPath(); rounded(ctx, x - w / 2 - 8 * sc, y - h / 2 - 8 * sc, w + 16 * sc, h + 16 * sc, r + 8 * sc); ctx.stroke();
    ctx.lineWidth = 3 * sc; ctx.strokeStyle = "rgba(255,255,255,.55)";
    ctx.beginPath(); rounded(ctx, x - w / 2 - 17 * sc, y - h / 2 - 17 * sc, w + 34 * sc, h + 34 * sc, r + 17 * sc); ctx.stroke();
    ctx.lineWidth = 2.5 * sc; ctx.strokeStyle = "rgba(40,36,30,.55)";
    ctx.beginPath(); rounded(ctx, x - w / 2, y - h / 2, w, h, r); ctx.stroke();
    // Window shade, partly raised.
    ctx.save();
    ctx.beginPath(); rounded(ctx, x - w / 2, y - h / 2, w, h, r); ctx.clip();
    const shade = ctx.createLinearGradient(0, y - h / 2, 0, y - h / 2 + h * 0.2);
    shade.addColorStop(0, "#c9c3b6"); shade.addColorStop(1, "#b2ac9e");
    ctx.fillStyle = shade; ctx.fillRect(x - w / 2, y - h / 2, w, h * 0.17);
    ctx.fillStyle = "rgba(60,54,44,.5)"; ctx.fillRect(x - w / 2, y - h / 2 + h * 0.17, w, 3 * sc);
    ctx.restore();
  };

  const render = (t) => {
    const el = film.el;
    const photo = cache.photos[film.key];
    const photoOk = photo && photo.state === "ok";
    // Photo rule: never wait. If it is not ready when the destination arrives, carry on with a navy background.
    if (!film.noPhoto && !photoOk && t >= CUTS[1] && (film.elapsed >= 4 || film.photoLate)) {
      film.noPhoto = true;
      dialog.classList.add("hf-nophoto");
    }
    const a2 = ramp(t, CUTS[0] - 0.2, CUTS[0] + 0.2);
    const a3 = ramp(t, CUTS[1] - 0.2, CUTS[1] + 0.2);

    el.s1.hidden = a2 >= 1;
    el.s2.hidden = !(a2 > 0 && a3 < 1);
    el.s3.hidden = a3 <= 0;
    el.s2.style.opacity = String(a2);
    el.s3.style.opacity = String(a3);

    // --- Scene 1: the stub tears away, the ticket folds and shrinks into a small plane ---
    if (!el.s1.hidden) {
      const enter = easeOut(ramp(t, 0, 0.5));
      const tear = easeInOut(ramp(t, 0.5, 1.0));
      const fold = easeInOut(ramp(t, 1.0, 1.45));
      const scale = (0.94 + 0.06 * enter) * (1 - 0.82 * fold);
      el.s1stack.style.opacity = String(enter * (1 - ramp(t, 1.2, 1.5)));
      el.s1stack.style.transform = `translate(-50%, -50%) perspective(900px) rotateX(${(-78 * fold).toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      const stub = $(".hf-stub", el.s1stack);
      if (stub) {
        stub.style.transform = `translate(${(tear * 70).toFixed(1)}px, ${(tear * 30).toFixed(1)}px) rotate(${(tear * 14).toFixed(2)}deg)`;
        stub.style.opacity = String(1 - tear);
      }
      const planeIn = easeOut(ramp(t, 1.15, 1.45));
      const heading = film.heading || 0;
      el.s1plane.style.opacity = String(planeIn * (1 - ramp(t, 1.5, 1.8)));
      el.s1plane.style.transform = `rotate(${lerp(-40 * D, heading, planeIn).toFixed(4)}rad) scale(${(0.5 + 0.5 * planeIn).toFixed(3)})`;
    }

    // --- Scene 2: the globe ---
    if (!el.s2.hidden) {
      drawGlobe(t);
      const zoom = easeInOut(ramp(t, CUTS[1] - 0.5, CUTS[1] + 0.2));
      el.globe.style.transform = `scale(${(1 + 0.45 * zoom).toFixed(4)})`;
      el.note.style.opacity = String(ramp(t, 2.0, 2.4) * (1 - ramp(t, 4.0, 4.3)));
    }

    // --- Scenes 3 and 4: window seat, then arrival ---
    if (!el.s3.hidden) {
      const W = film.W;
      const outsideZoom = lerp(1.04, 1, easeOut(ramp(t, CUTS[1] - 0.2, CUTS[2])));
      el.sky.style.transform = `scale(${outsideZoom.toFixed(4)})`;
      const photoFade = film.noPhoto ? 0 : ramp(t, 4.6, 6.8) * (photoOk ? 1 : 0);
      const settle = lerp(1.12, 1, easeOut(ramp(t, CUTS[2], LENGTH)));
      el.photo.style.opacity = String(photoFade);
      el.photo.style.transform = `scale(${settle.toFixed(4)})`;
      el.skyfade.style.opacity = String(1 - ramp(t, 5.2, 8.4));
      const cloudAlpha = ramp(t, 4.3, 5.0) * (1 - ramp(t, 7.4, 9.0));
      el.clouds.forEach((layer) => {
        const speed = Number(layer.dataset.speed) * (W / 1000) * (1 + 1.8 * ramp(t, CUTS[2], 8.8));
        const period = W * 1.1;
        const shift = (t * speed) % period;
        layer.style.opacity = String(cloudAlpha);
        layer.style.transform = `translate3d(${(-shift).toFixed(2)}px, 0, 0)`;
      });
      const wingAlpha = ramp(t, 4.6, 5.2) * (1 - ramp(t, 7.0, 8.0));
      el.wing.style.opacity = String(wingAlpha);
      el.wing.style.transform = `translate3d(${(-(t - 4.4) * 7).toFixed(2)}px, ${(Math.sin(t * 1.3) * 1.5).toFixed(2)}px, 0)`;
      const cabinAlpha = 1 - ramp(t, 8.3, 8.8);
      // The wall is drawn once while the camera is still, and redrawn each frame only during the push.
      if (t >= CUTS[2] || !film.cabinStill) { drawCabin(t); film.cabinStill = t < CUTS[2]; }
      // Cabin movement: 1.2px at most.
      const sway = 1 - ramp(t, CUTS[2], CUTS[2] + 0.6);
      el.cabin.style.transform = `translate3d(${(Math.sin(t * 1.7) * 1.2 * sway).toFixed(2)}px, ${(Math.cos(t * 2.3) * 0.9 * sway).toFixed(2)}px, 0) scale(1.01)`;
      el.cabin.style.opacity = String(cabinAlpha);
      el.cabin.style.visibility = cabinAlpha <= 0.001 ? "hidden" : "visible";
      el.vignette.style.opacity = String(cabinAlpha);
    }

    // --- Scene 4 text ---
    const cap = ramp(t, 8.5, 9.2);
    el.caption.style.opacity = String(cap);
    el.caption.style.transform = `translate3d(0, ${((1 - cap) * 14).toFixed(2)}px, 0)`;
    const pan = ramp(t, 8.9, 9.6);
    el.panel.style.opacity = String(pan);
    el.panel.style.transform = film.sheet ? `translate3d(0, ${((1 - pan) * 24).toFixed(2)}px, 0)` : `translate3d(${((1 - pan) * 18).toFixed(2)}px, 0, 0)`;
    el.panel.classList.toggle("is-on", pan > 0.02);
    el.panel.inert = pan < 0.5;
    if (pan > 0.02 && film.sheet) dialog.style.setProperty("--hf-sheet", `${el.panel.offsetHeight}px`);
    el.progressBar.style.transform = `scaleX(${(t / LENGTH).toFixed(4)})`;
  };

  // =========================================
  // 07. START AND CONTROLS
  // =========================================
  const fillPanel = (key) => {
    const trip = tripOf(key);
    const el = film.el;
    el.panel.innerHTML = `<dl><div><dt>Duration</dt><dd></dd></div><div><dt>Route</dt><dd></dd></div></dl>` +
      `<div class="hf-actions"><a class="button button-accent" data-hf-action="details" data-trip-open="" href="#"></a><button class="button hf-light" type="button" data-inquiry=""></button></div>`;
    el.panel.setAttribute("aria-label", `${trip.name} trip preview`);
    const dds = el.panel.querySelectorAll("dd");
    dds[0].textContent = durationLong(trip);
    dds[1].textContent = (trip.route || []).join(" → ");
    const details = $('[data-hf-action="details"]', el.panel);
    details.setAttribute("href", `#trip-${trip.id}`);
    details.dataset.tripOpen = trip.id;
    details.innerHTML = 'View trip details <span aria-hidden="true">↗</span>';
    const ask = $("[data-inquiry]", el.panel);
    ask.dataset.inquiry = inquiryTopic(trip);
    ask.textContent = "Ask on WhatsApp";
    el.caption.hidden = false;
    el.captionType.textContent = typeOf(trip);
    el.captionName.textContent = trip.name;
  };

  // Starts the film for one trip from 0 seconds (also used for the next trip in the loop).
  const startFilm = (key) => {
    const trip = tripOf(key);
    if (!trip || !FILM[key]) return;
    build();
    stopWork();
    const el = film.el;
    film.key = key;
    film.route = makeRoute(FILM[key].to);
    film.noPhoto = false; film.photoLate = false; film.ended = false;
    film.t = 0; film.speed = 1; film.frames = 0; film.elapsed = 0;
    dialog.classList.remove("hf-nophoto");
    dialog.removeAttribute("data-fps");
    pills.forEach((pill) => pill.setAttribute("aria-pressed", String(pill.dataset.hfTrip === key)));

    // The map and this trip's photo are needed now; the next trip's photo is fetched in the background.
    loadLand();
    loadPhoto(key);
    loadPhoto(nextKey());

    // Content for this trip.
    el.title.textContent = `Flight preview: ${START.name} to ${FILM[key].to.name}`;
    el.s1stack.textContent = "";
    const copy = ticket.cloneNode(true);
    copy.removeAttribute("id");
    copy.removeAttribute("aria-label");
    copy.style.removeProperty("--sep");
    fillTicket(copy, key);
    el.s1stack.append(copy);
    el.s1board.innerHTML = board ? board.innerHTML : "";
    el.photoImg.src = FILM[key].photo;
    fillPanel(key);

    // Stars: fewer on phones.
    const count = smallDevice.matches ? 50 : 110;
    film.stars = Array.from({ length: count }, (_, i) => ({ x: ((i * 9301 + 49297) % 233280) / 233280, y: ((i * 7919 + 12345) % 104729) / 104729, r: 1 + (i % 3 === 0 ? 1 : 0), a: 0.35 + ((i * 37) % 60) / 100 }));

    if (!dialog.open) dialog.show();
    stage.classList.add("is-film");
    sizeCanvases();
    film.heading = startHeading();

    // A photo that is still loading is drawn as soon as it arrives; after 4 seconds the film carries on without it.
    const pending = cache.photos[key];
    window.clearTimeout(film.photoTimer);
    if (pending && pending.state === "loading") {
      film.photoTimer = window.setTimeout(() => {
        if (film.key !== key) return;
        film.photoLate = true;
        render(film.t);
      }, 4000);
      pending.img.addEventListener("load", () => { if (film.key === key) render(film.t); }, { once: true });
    }

    if (reduceMotion.matches) {
      // No motion: show the arrival straight away and do not loop.
      film.t = LENGTH;
      film.el.bar.hidden = true;
      render(LENGTH);
      return;
    }
    film.el.bar.hidden = false;
    setPlayState(film.userPaused ? "paused" : "playing");
    render(0);
    sync();
  };

  pills.forEach((pill) => pill.addEventListener("click", () => {
    const key = pill.dataset.hfTrip;
    film.userPaused = false;
    startFilm(key);
    if (liveNote) liveNote.textContent = `Showing the ${tripOf(key).name} flight preview.`;
  }));

  startFilm(pills.find((pill) => pill.getAttribute("aria-pressed") === "true")?.dataset.hfTrip || KEYS[0]);
})();
