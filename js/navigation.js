// ========================================
// 02. NAVIGATION
// ========================================
(() => {
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".primary-navigation");
  const siteHeader = document.querySelector(".site-header");
  const dropdowns = [...document.querySelectorAll("[data-dropdown]")];
  const page = document.body.dataset.page;
  let keyboardNavigation = false;

  const currentNavigationItem = document.querySelector(`[data-nav="${page}"]`);
  currentNavigationItem?.classList.add("is-current");
  currentNavigationItem?.closest("[data-dropdown]")?.classList.add("is-current");

  const closeMenu = () => {
    if (!menuButton || !navigation) return;
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
    navigation.classList.remove("is-open");
    siteHeader?.classList.remove("is-menu-open");
  };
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
      if (window.matchMedia("(min-width: 901px)").matches) return;
      dropdown.classList.remove("is-dismissed");
      const willOpen = !dropdown.classList.contains("is-open");
      closeDropdowns(dropdown);
      dropdown.classList.toggle("is-open", willOpen);
      toggle.setAttribute("aria-expanded", String(willOpen));
    });
  });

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
        toggle?.focus();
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

  // ========================================
  // 03. HEADER AND SOCIAL CONFIGURATION
  // ========================================
  const config = window.SITE_CONFIG;
  if (config) {
    document.querySelectorAll('[data-social="facebook"]').forEach((link) => { link.href = config.facebook; });
    document.querySelectorAll('[data-social="instagram"]').forEach((link) => { link.href = config.instagram; });
    document.querySelectorAll("[data-current-year]").forEach((node) => { node.textContent = String(new Date().getFullYear()); });
  }
})();
