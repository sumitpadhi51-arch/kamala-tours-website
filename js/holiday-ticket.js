// holiday-ticket.js: interactive trip ticket -> flight window -> place animation.
// Reads trip data from window.HOLIDAY_TRIPS (js/holiday-trips.js).

(() => {
  "use strict";

  const data = window.HOLIDAY_TRIPS;
  const stage = document.getElementById("holiday-ticket-stage");
  if (!data || !Array.isArray(data.trips) || !stage) return;

  const byId = new Map(data.trips.map((trip) => [trip.id, trip]));
  const SPECS = [
    { id: "golden-triangle", label: "Odisha" },
    { id: "kashmir", label: "Kashmir" },
    { id: "dubai", label: "Dubai" }
  ];
  const CAT_LABEL = {
    odisha: "Odisha",
    domestic: "Domestic",
    international: "International",
    "eco-retreat": "Eco Retreat"
  };

  const items = SPECS.map((spec) => {
    const trip = byId.get(spec.id);
    if (!trip) return null;
    const route = Array.isArray(trip.route) ? trip.route : [];
    const dur = trip.days
      ? (trip.nights != null ? `${trip.nights}N / ${trip.days}D` : `${trip.days}D`)
      : "On request";
    return {
      id: trip.id,
      name: trip.name,
      place: spec.label,
      firstStop: route[0] || spec.label,
      lastStop: route[route.length - 1] || spec.label,
      stopsCount: `${route.length || 1} ${route.length === 1 ? "stop" : "stops"}`,
      duration: dur,
      type: CAT_LABEL[trip.category] || "Holiday",
      image: trip.image || ""
    };
  }).filter(Boolean);

  if (!items.length) return;

  const ticket = stage.querySelector(".ht-ticket");
  const tiltEl = stage.querySelector(".ht-tilt");
  const placeEl = stage.querySelector("[data-ht-place]");
  const fromEl = stage.querySelector("[data-ht-from]");
  const toEl = stage.querySelector("[data-ht-to]");
  const durEl = stage.querySelector("[data-ht-duration]");
  const stopsEl = stage.querySelector("[data-ht-stops]");
  const typeEl = stage.querySelector("[data-ht-type]");
  const stubDurEl = stage.querySelector("[data-ht-stub-duration]");
  const photoEl = stage.querySelector("[data-ht-photo]");
  const winPhotoEl = stage.querySelector("[data-ht-win-photo]");
  const winPlaceEl = stage.querySelector("[data-ht-win-place]");
  const winRouteEl = stage.querySelector("[data-ht-win-route]");
  const boardEl = stage.querySelector(".ht-board");
  const pillButtons = [...stage.querySelectorAll(".ht-pill")];

  if (boardEl) {
    const boardTrips = data.trips.slice(0, 7);
    boardEl.innerHTML = boardTrips.map((trip) => {
      const cat = CAT_LABEL[trip.category] || "Tour";
      const dur = trip.days ? (trip.nights != null ? `${trip.nights}N/${trip.days}D` : `${trip.days}D`) : "OPEN";
      return `<div class="ht-board-row"><span>${trip.name}</span><span>${cat} · ${dur}</span></div>`;
    }).join("");
  }

  const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mouseQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
  const mobileQuery = window.matchMedia("(max-width: 520px)");

  let currentIndex = 0;
  let hovered = false;
  let focused = false;
  let inView = true;
  let timers = [];

  const clearTimers = () => {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
  };

  const preloadImage = (src) => new Promise((resolve) => {
    if (!src) { resolve(); return; }
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
  });

  const applyItem = (item) => {
    if (placeEl) placeEl.textContent = item.place;
    if (fromEl) fromEl.textContent = item.firstStop;
    if (toEl) toEl.textContent = item.lastStop;
    if (durEl) durEl.textContent = item.duration;
    if (stopsEl) stopsEl.textContent = item.stopsCount;
    if (typeEl) typeEl.textContent = item.type;
    if (stubDurEl) stubDurEl.textContent = item.duration;
    if (winPlaceEl) winPlaceEl.textContent = item.place;
    if (winRouteEl) winRouteEl.textContent = `${item.firstStop} → ${item.lastStop}`;
    if (photoEl && item.image) {
      photoEl.src = item.image;
      photoEl.alt = item.name;
    }
    if (winPhotoEl && item.image) {
      winPhotoEl.src = item.image;
    }
    if (ticket) {
      ticket.dataset.tripId = item.id;
      ticket.setAttribute("aria-label", `View ${item.name} details`);
    }
    pillButtons.forEach((btn, idx) => {
      btn.setAttribute("aria-pressed", String(idx === currentIndex));
    });
  };

  const isPaused = () => (
    reduceMotionQuery.matches ||
    hovered ||
    focused ||
    !inView ||
    document.visibilityState === "hidden"
  );

  // Sequence: 1) Show ticket -> 2) Flip to flight window -> 3) Move to place -> 4) Place name appears -> 5) Next trip
  const runSequence = () => {
    clearTimers();
    ticket?.classList.remove("is-window", "is-arriving", "is-arrived");
    if (isPaused()) return;

    timers.push(window.setTimeout(() => {
      if (isPaused()) return;
      ticket?.classList.add("is-window");
    }, 2000));

    timers.push(window.setTimeout(() => {
      if (isPaused()) return;
      ticket?.classList.add("is-arriving");
    }, 2600));

    timers.push(window.setTimeout(() => {
      if (isPaused()) return;
      ticket?.classList.add("is-arrived");
    }, 3600));

    timers.push(window.setTimeout(async () => {
      if (isPaused()) return;
      const nextIndex = (currentIndex + 1) % items.length;
      await preloadImage(items[nextIndex].image);
      ticket?.classList.remove("is-window", "is-arriving", "is-arrived");
      timers.push(window.setTimeout(() => {
        currentIndex = nextIndex;
        applyItem(items[currentIndex]);
        runSequence();
      }, 450));
    }, 6200));
  };

  const selectTrip = async (index) => {
    const nextIndex = (index + items.length) % items.length;
    clearTimers();
    await preloadImage(items[nextIndex].image);
    currentIndex = nextIndex;
    applyItem(items[currentIndex]);
    runSequence();
  };

  applyItem(items[0]);

  ticket?.addEventListener("click", () => {
    const item = items[currentIndex];
    if (item) window.location.hash = `trip-${item.id}`;
  });

  pillButtons.forEach((btn, idx) => {
    btn.addEventListener("click", () => selectTrip(idx));
  });

  stage.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") { hovered = true; clearTimers(); }
  });
  stage.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse") {
      hovered = false;
      if (tiltEl) {
        tiltEl.classList.remove("is-tilting");
        tiltEl.style.transform = "";
      }
      runSequence();
    }
  });
  stage.addEventListener("focusin", () => { focused = true; clearTimers(); });
  stage.addEventListener("focusout", (e) => {
    if (!stage.contains(e.relatedTarget)) { focused = false; runSequence(); }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") clearTimers();
    else runSequence();
  });

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      inView = Boolean(entries[0]?.isIntersecting);
      if (inView) runSequence();
      else clearTimers();
    }, { threshold: 0.1 });
    io.observe(stage);
  }

  ticket?.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || !mouseQuery.matches || reduceMotionQuery.matches || mobileQuery.matches || !tiltEl) return;
    const rect = ticket.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const rx = (-py * 12).toFixed(2);
    const ry = (px * 12).toFixed(2);
    tiltEl.classList.add("is-tilting");
    tiltEl.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
  });

  let touchStart = null;
  ticket?.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1) return;
    touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });
  ticket?.addEventListener("touchend", (e) => {
    if (!touchStart || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStart.x;
    const dy = e.changedTouches[0].clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      selectTrip(dx < 0 ? currentIndex + 1 : currentIndex - 1);
    }
  }, { passive: true });

  items.forEach((item) => preloadImage(item.image));
  runSequence();
})();
