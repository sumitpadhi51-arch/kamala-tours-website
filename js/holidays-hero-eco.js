// holidays-hero-eco.js: the banner's popular searches and section jumps on holidays.html.
// Loaded after js/holidays.js, which runs the search itself and the trip details panel.

(() => {
  "use strict";

  // ---- Start at the top after a refresh, and keep section jumps out of the address ----
  // A jump to a section used to leave "#international" in the address, so a refresh landed there.
  const cleanUrl = () => window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
  document.addEventListener("click", (event) => {
    const link = event.target.closest(".hz-panel[href^='#'], #trip-bar a[href^='#']");
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const target = document.getElementById(link.getAttribute("href").slice(1));
    if (!target) return;
    event.preventDefault();
    // Wait a frame so a search or filter that this click clears has been redrawn first.
    window.requestAnimationFrame(() => {
      target.scrollIntoView({ block: "start" });
      if (window.location.hash) cleanUrl();
    });
  });

  // ---- Popular searches: fill in the search box and run it ----
  const input = document.querySelector("#hz-search");
  const form = document.querySelector("#hz-search-form");
  document.querySelectorAll("[data-popular]").forEach((button) => button.addEventListener("click", () => {
    if (!input || !form) return;
    input.value = button.dataset.popular;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    form.requestSubmit();
  }));
})();
