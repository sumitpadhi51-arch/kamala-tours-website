// navigation.js: mobile menu, dropdowns, current-page mark, social links and footer year.
// Used by all pages.

(() => {
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".primary-navigation");
  const siteHeader = document.querySelector(".site-header");
  const dropdowns = [...document.querySelectorAll("[data-dropdown]")];
  const page = document.body.dataset.page;
  let keyboardNavigation = false;

  // ---- Mark the current page ----
  const currentNavigationItem = document.querySelector(`[data-nav="${page}"]`);
  currentNavigationItem?.classList.add("is-current");
  currentNavigationItem?.closest("[data-dropdown]")?.classList.add("is-current");

  // ---- Open and close the menus ----
  // Closes the mobile menu.
  const closeMenu = () => {
    if (!menuButton || !navigation) return;
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
    navigation.classList.remove("is-open");
    siteHeader?.classList.remove("is-menu-open");
  };
  // Closes every dropdown except the one given.
  const closeDropdowns = (except = null) => dropdowns.forEach((dropdown) => {
    if (dropdown === except) return;
    dropdown.classList.remove("is-open");
    dropdown.querySelector(".dropdown-toggle")?.setAttribute("aria-expanded", "false");
  });

  menuButton?.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    navigation?.classList.toggle("is-open", !isOpen);
    siteHeader?.classList.toggle("is-menu-open", !isOpen);
    if (isOpen) closeDropdowns();
  });

  // ---- Dropdowns: hover and focus on desktop, tap on mobile ----
  dropdowns.forEach((dropdown) => {
    const toggle = dropdown.querySelector(".dropdown-toggle");
    dropdown.addEventListener("pointerenter", (event) => {
      if (!window.matchMedia("(min-width: 901px)").matches || event.pointerType === "touch") return;
      dropdown.classList.remove("is-dismissed");
      toggle?.setAttribute("aria-expanded", "true");
    });
    dropdown.addEventListener("pointerleave", (event) => {
      if (!window.matchMedia("(min-width: 901px)").matches || event.pointerType === "touch" || keyboardNavigation) return;
      dropdown.classList.remove("is-open");
      toggle?.setAttribute("aria-expanded", "false");
      if (document.activeElement === toggle) toggle.blur();
    });
    dropdown.addEventListener("focusin", () => {
      dropdown.classList.remove("is-dismissed");
      if (window.matchMedia("(min-width: 901px)").matches) toggle?.setAttribute("aria-expanded", "true");
    });
    dropdown.addEventListener("focusout", (event) => {
      if (dropdown.contains(event.relatedTarget)) return;
      dropdown.classList.remove("is-open");
      toggle?.setAttribute("aria-expanded", "false");
    });
    toggle?.addEventListener("click", () => {
      if (window.matchMedia("(min-width: 901px)").matches && !dropdown.querySelector(".nav-dropdown-link")) return;
      dropdown.classList.remove("is-dismissed");
      const willOpen = !dropdown.classList.contains("is-open");
      closeDropdowns(dropdown);
      dropdown.classList.toggle("is-open", willOpen);
      toggle.setAttribute("aria-expanded", String(willOpen));
    });
  });

  // ---- Close on outside click or Escape ----
  document.addEventListener("click", (event) => {
    if (!event.target.closest("[data-dropdown]")) closeDropdowns();
    if (!event.target.closest(".site-header")) closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Tab" || event.key.startsWith("Arrow")) keyboardNavigation = true;
    if (event.key === "Escape") {
      const activeDropdown = event.target.closest?.("[data-dropdown]");
      closeDropdowns();
      closeMenu();
      if (window.matchMedia("(max-width: 900px)").matches) {
        menuButton?.focus();
      } else if (activeDropdown) {
        const toggle = activeDropdown.querySelector(".dropdown-toggle");
        const focusTarget = (toggle && toggle.offsetParent !== null) ? toggle : (activeDropdown.querySelector(".nav-dropdown-link") || toggle);
        focusTarget?.focus();
        activeDropdown.classList.add("is-dismissed");
        toggle?.setAttribute("aria-expanded", "false");
      }
    }
  });
  document.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "touch") keyboardNavigation = false;
  });
  navigation?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    closeMenu();
    closeDropdowns();
  }));

  // ---- Email links ----
  // Many computers have no mail app, so a mailto link does nothing there: open Gmail instead. Phones keep mailto.
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll('a[href^="mailto:"]').forEach((link) => {
      link.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${link.getAttribute("href").slice(7)}`;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    });
  }

  // ---- Social links and current year ----
  const config = window.SITE_CONFIG;
  if (config) {
    document.querySelectorAll('[data-social="facebook"]').forEach((link) => { link.href = config.facebook; });
    document.querySelectorAll('[data-social="instagram"]').forEach((link) => { link.href = config.instagram; });
    document.querySelectorAll('[data-social="youtube"]').forEach((link) => { link.href = config.youtube; });
    document.querySelectorAll("[data-current-year]").forEach((node) => { node.textContent = String(new Date().getFullYear()); });
  }
})();
