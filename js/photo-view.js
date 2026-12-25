// photo-view.js: Testimonials "Moments from our trips". A photo opens large; a tap anywhere or Escape closes it.
(() => {
  const photos = [...document.querySelectorAll(".moments-grid img")];
  if (!photos.length || !window.HTMLDialogElement) return;

  const dialog = document.createElement("dialog");
  dialog.className = "photo-view";
  dialog.setAttribute("aria-label", "Photo");
  dialog.setAttribute("aria-describedby", "photo-view-hint");
  dialog.innerHTML = '<img alt=""><p id="photo-view-hint">Press Escape to close</p>';
  document.body.append(dialog);
  const large = dialog.querySelector("img");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let opener = null;
  let closing = 0;

  const open = (button) => {
    const photo = button.querySelector("img");
    window.clearTimeout(closing);
    opener = button;
    large.alt = photo.alt;
    // The small copy shows at once; the original (the src) replaces it when it arrives.
    large.src = photo.currentSrc || photo.src;
    const original = new Image();
    original.onload = () => { if (opener === button) large.src = original.src; };
    original.src = photo.src;
    dialog.showModal();
    void dialog.offsetWidth; // so the fade starts from the closed state
    dialog.classList.add("is-open");
  };

  const close = () => {
    if (!dialog.classList.contains("is-open")) return;
    dialog.classList.remove("is-open");
    closing = window.setTimeout(() => dialog.close(), motion.matches ? 0 : 200);
  };

  dialog.addEventListener("click", close);
  dialog.addEventListener("cancel", (event) => { event.preventDefault(); close(); });
  dialog.addEventListener("close", () => {
    dialog.classList.remove("is-open");
    opener?.focus({ preventScroll: true });
    opener = null;
  });
  // The page behind stays where it is, with its scrollbar, so nothing shifts sideways. Two fingers can still zoom.
  dialog.addEventListener("wheel", (event) => { if (!event.ctrlKey) event.preventDefault(); }, { passive: false });
  dialog.addEventListener("touchmove", (event) => { if (event.touches.length === 1) event.preventDefault(); }, { passive: false });
  dialog.addEventListener("keydown", (event) => {
    if ([" ", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(event.key)) event.preventDefault();
  });

  photos.forEach((photo) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "photo-open";
    button.setAttribute("aria-haspopup", "dialog");
    photo.replaceWith(button);
    button.append(photo);
    button.addEventListener("click", () => open(button));
  });
})();
