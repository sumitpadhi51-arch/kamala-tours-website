// ========================================
// 02. NAVIGATION
// ========================================
(() => {
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".primary-navigation");
  const siteHeader = document.querySelector(".site-header");
  const dropdowns = [...document.querySelectorAll("[data-dropdown]")];
  const page = document.body.dataset.page;

  document.querySelector(`[data-nav="${page}"]`)?.classList.add("is-current");
  if (page === "holidays") document.querySelector("[data-dropdown]")?.classList.add("is-current");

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
    toggle?.addEventListener("click", () => {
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
    if (event.key === "Escape") {
      closeDropdowns();
      closeMenu();
    }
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
