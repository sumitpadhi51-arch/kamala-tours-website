// reviews.js: traveller reviews on Home (a slow row) and Testimonials (a grid), and the "Write a review" form.
// Reviews come from js/reviews-data.js (approved ones with text) and from api/reviews.js (reviews visitors send with the form).
// With the api working, a review sent with the form shows on the page straight away. Without it (not set up yet, or offline), the form opens WhatsApp instead.
// Review text is always inserted with textContent, never innerHTML.

(() => {
  "use strict";

  const all = window.REVIEWS_DATA || [];
  const isShown = (review) => review && review.approved === true && String(review.text || "").trim();
  const visible = all.filter(isShown);
  let rebuildHome = () => {};
  let renderGrid = () => {};
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const phone = window.matchMedia("(max-width: 760px)");

  // ---- One review card ----
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };

  const buildCard = (review) => {
    const card = el("article", "review-card");
    card.append(el("span", "review-quote", "\u201C"));
    const rating = Number(review.rating);
    if (rating >= 1 && rating <= 5) {
      const stars = el("p", "review-stars", "\u2605".repeat(rating) + "\u2606".repeat(5 - rating));
      stars.setAttribute("aria-label", `${rating} out of 5 stars`);
      card.append(stars);
    }
    const text = el("p", "review-text", String(review.text).trim());
    card.append(text);
    const more = el("button", "review-more", "Read more");
    more.type = "button";
    more.hidden = true;
    more.setAttribute("aria-expanded", "false");
    more.addEventListener("click", () => {
      const open = card.classList.toggle("is-expanded");
      more.textContent = open ? "Show less" : "Read more";
      more.setAttribute("aria-expanded", String(open));
    });
    card.append(more);
    const foot = el("footer", "review-foot");
    foot.append(el("span", "review-avatar", String(review.name || "?").trim().charAt(0).toUpperCase()));
    const who = el("p", "review-who");
    who.append(el("strong", "", String(review.name || "")));
    const detail = [review.trip].map((part) => String(part || "").trim()).filter(Boolean).join(" \u00B7 ");
    if (detail) who.append(el("span", "", detail));
    foot.append(who);
    card.append(foot);
    return card;
  };

  // Shows "Read more" only on cards whose text is longer than five lines.
  const markLongCards = (root) => root.querySelectorAll(".review-card:not(.is-expanded)").forEach((card) => {
    const text = card.querySelector(".review-text");
    const more = card.querySelector(".review-more");
    if (text && more) more.hidden = text.scrollHeight <= text.clientHeight + 1;
  });

  // ---- Home: the row of cards ----
  const marquee = document.querySelector("#reviews-marquee");
  const emptyHome = document.querySelector("#reviews-empty");
  if (marquee) {
    {
      const track = el("div", "reviews-track");
      track.setAttribute("role", "list");
      let hold = 0;

      const build = () => {
        if (!visible.length) { marquee.hidden = true; if (emptyHome) emptyHome.hidden = false; return; }
        if (emptyHome) emptyHome.hidden = true;
        marquee.hidden = false;
        track.innerHTML = "";
        track.style.removeProperty("--duration");
        marquee.classList.remove("is-static", "is-swipe");
        visible.forEach((review) => {
          const item = buildCard(review);
          item.setAttribute("role", "listitem");
          track.append(item);
        });
        if (!track.isConnected) marquee.append(track);
        const edge = document.querySelector("#testimonials .container")?.getBoundingClientRect().left || 0;
        marquee.style.setProperty("--edge", `${Math.round(edge)}px`);
        const swipe = reduceMotion.matches;
        markLongCards(track);
        if (swipe) { marquee.classList.add("is-swipe"); return; }
        const setWidth = track.scrollWidth;
        if (setWidth <= marquee.clientWidth) { marquee.classList.add("is-static"); return; }
        // A second copy makes the loop seamless. It is hidden from screen readers and the keyboard.
        [...track.children].forEach((card) => {
          const copy = card.cloneNode(true);
          copy.setAttribute("aria-hidden", "true");
          copy.setAttribute("inert", "");
          copy.classList.add("is-clone");
          copy.querySelectorAll("button").forEach((button) => { button.tabIndex = -1; });
          track.append(copy);
        });
        track.style.setProperty("--duration", `${Math.round(setWidth / 40)}s`);
      };

      const setPaused = (value) => { track.classList.toggle("is-paused", value); };
      const applyPause = () => setPaused(false);
      // Hovering a card, keyboard focus and touch hold the row still; letting go resumes it.
      marquee.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") setPaused(true); });
      marquee.addEventListener("pointerleave", () => { if (!marquee.querySelector(":focus-within")) applyPause(); });
      marquee.addEventListener("focusin", () => setPaused(true));
      marquee.addEventListener("focusout", () => window.setTimeout(() => { if (!marquee.contains(document.activeElement)) applyPause(); }, 0));
      marquee.addEventListener("pointerdown", (event) => {
        if (event.pointerType === "mouse") return;
        window.clearTimeout(hold);
        setPaused(true);
      });
      const release = (event) => { if (event.pointerType !== "mouse") hold = window.setTimeout(applyPause, 2500); };
      marquee.addEventListener("pointerup", release);
      marquee.addEventListener("pointercancel", release);
      marquee.addEventListener("click", (event) => { if (event.target.closest(".review-more")) setPaused(true); });

      rebuildHome = build;
      build();
      let resizeTimer = 0;
      window.addEventListener("resize", () => { window.clearTimeout(resizeTimer); resizeTimer = window.setTimeout(build, 200); });
      phone.addEventListener?.("change", build);
      reduceMotion.addEventListener?.("change", build);
    }
  }

  // ---- Testimonials: the card grid ----
  const grid = document.querySelector("#reviews-grid");
  const emptyPage = document.querySelector("#reviews-grid-empty");
  if (grid) {
    // The first draw fades the cards in with the rest of the page; later draws (new reviews arriving) show them at once.
    renderGrid = (first) => {
      if (!visible.length) { grid.hidden = true; if (emptyPage) emptyPage.hidden = false; return; }
      if (emptyPage) emptyPage.hidden = true;
      grid.hidden = false;
      grid.replaceChildren(...visible.map((review, index) => {
        const card = buildCard(review);
        if (first) {
          card.classList.add("reveal");
          card.style.setProperty("--reveal-delay", `${(index % 3) * 100}ms`);
        }
        return card;
      }));
      markLongCards(grid);
    };
    renderGrid(true);
    window.addEventListener("resize", () => markLongCards(grid));
  }

  // ---- Reviews other visitors have sent: added in front of the approved ones ----
  const refresh = () => { rebuildHome(); renderGrid(false); };
  let apiReady = false;
  if (marquee || grid) {
    fetch("/api/reviews", { headers: { Accept: "application/json" } })
      .then((response) => {
        apiReady = response.ok;
        if (apiReady) showInstantCopy();
        return response.ok ? response.json() : [];
      })
      .then((list) => {
        const sent = (Array.isArray(list) ? list : []).filter(isShown);
        if (!sent.length) return;
        visible.unshift(...sent);
        refresh();
      })
      .catch(() => {});
  }

  // ---- Write a review: saved by api/reviews.js and shown at once (WhatsApp is the fallback) ----
  const form = document.querySelector("#review-form");
  if (!form) return;
  const number = window.SITE_CONFIG?.whatsappNumber || "919090132915";
  const company = window.SITE_CONFIG?.companyName || "Kamala Tours And Event";
  const fields = {
    name: form.elements.name,
    trip: form.elements.trip,
    review: form.elements.review,
    consent: form.elements.consent
  };
  const ratingInputs = [...form.querySelectorAll("input[name='rating']")];
  const counter = form.querySelector("#review-count");
  const status = form.querySelector("#review-status");

  // The page text describes the WhatsApp way. Once the api answers, it is changed to describe the instant way.
  function showInstantCopy() {
    const intro = document.querySelector("#write-review .review-write-copy p:not(.eyebrow)");
    const button = form.querySelector(".review-submit");
    const note = form.querySelector(".review-note");
    if (intro) intro.textContent = "Tell us how your journey went. Your review appears on this page as soon as you send it.";
    if (button) button.firstChild.textContent = "Send review ";
    if (note) note.textContent = "Your review is saved and shown on this page straight away.";
  }

  const showError = (key, message) => {
    const holder = form.querySelector(`[data-error-for="${key}"]`);
    if (holder) holder.textContent = message;
    const control = key === "rating" ? form.querySelector("#review-rating") : fields[key];
    if (control) control.setAttribute("aria-invalid", message ? "true" : "false");
  };
  const checks = {
    name: () => { const value = fields.name.value.trim(); return value.length >= 2 && value.length <= 60 ? "" : "Please enter your name (2 to 60 characters)."; },
    trip: () => (fields.trip.value.trim().length <= 80 ? "" : "Please keep this to 80 characters or fewer."),
    rating: () => (ratingInputs.some((input) => input.checked) ? "" : "Please choose a rating from 1 to 5."),
    review: () => { const value = fields.review.value.trim(); return value.length >= 20 && value.length <= 600 ? "" : "Please write between 20 and 600 characters."; },
    consent: () => (fields.consent.checked ? "" : "Please tick the box to confirm.")
  };
  const validate = (key) => { const message = checks[key](); showError(key, message); return !message; };

  const updateCounter = () => { counter.textContent = `${fields.review.value.length} / 600`; };
  fields.review.addEventListener("input", updateCounter);
  updateCounter();
  Object.keys(fields).forEach((key) => fields[key].addEventListener("blur", () => validate(key)));
  ratingInputs.forEach((input) => input.addEventListener("change", () => validate("rating")));
  fields.consent.addEventListener("change", () => validate("consent"));

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const keys = ["name", "trip", "rating", "review", "consent"];
    const failed = keys.filter((key) => !validate(key));
    status.replaceChildren();
    if (failed.length) {
      const first = failed[0] === "rating" ? ratingInputs[0] : fields[failed[0]];
      first.focus();
      return;
    }
    const rating = ratingInputs.find((input) => input.checked).value;
    const name = fields.name.value.trim();
    const trip = fields.trip.value.trim();
    const text = fields.review.value.trim();

    // The fallback: the same review typed into a WhatsApp message.
    const whatsappUrl = () => {
      const message = [
        `Hello ${company},`,
        "",
        "I would like to share a review.",
        "",
        `Name: ${name}`,
        `Trip or service: ${trip || "Not given"}`,
        `Rating: ${rating} out of 5`,
        "Review:",
        text,
        "",
        "I confirm: This is my own experience and I agree to it being published on this website."
      ].join("\n");
      return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
    };

    const whatsappLink = (label) => {
      const link = el("a", "", label);
      link.href = whatsappUrl();
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      return link;
    };

    if (!apiReady) {
      // Opened straight from the tap, so phones do not block the tab.
      const popup = window.open(whatsappUrl(), "_blank");
      if (popup) popup.opener = null;
      else status.append(el("span", "", "Your browser blocked the WhatsApp tab. "), whatsappLink("Open WhatsApp with my review"));
      return;
    }

    const send = form.querySelector("button[type='submit']");
    if (send) send.disabled = true;
    status.replaceChildren(el("span", "", "Sending your review..."));
    fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ name, trip, rating: Number(rating), text })
    })
      .then((response) => response.json().catch(() => ({})).then((data) => {
        if (!response.ok) { const error = new Error(data.error || "failed"); error.status = response.status; throw error; }
        return data;
      }))
      .then((data) => {
        visible.unshift(data.review);
        refresh();
        form.reset();
        updateCounter();
        status.replaceChildren(el("span", "", "Thank you! Your review is now on this website."));
        if (grid) grid.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
      })
      .catch((error) => {
        status.replaceChildren();
        if (error.status === 429) { status.append(el("span", "", "You have sent a few reviews already. Please try again in an hour.")); return; }
        if (error.message === "links") { status.append(el("span", "", "Please remove web links from your review and send it again.")); return; }
        // A server problem: send it by WhatsApp instead.
        status.append(el("span", "", "We could not post your review just now. "), whatsappLink("Send my review on WhatsApp"));
      })
      .finally(() => { if (send) send.disabled = false; });
  });
})();
