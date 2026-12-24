// inquiry.js: WhatsApp messages, clickable trip cards and the contact form.
// Used by all pages; the form code only runs on contact.html.

(() => {
  const config = window.SITE_CONFIG;
  const status = document.querySelector("#inquiry-status");
  const form = document.querySelector("#booking-inquiry-form");
  const formMessage = document.querySelector("#form-message");
  let statusTimer;

  if (!config) return;

  // ---- Fill the destination field from ?destination= ----
  const destinationFromQuery = new URLSearchParams(window.location.search).get("destination");
  const destinationField = form?.elements.namedItem("destination");
  if (destinationFromQuery && destinationField instanceof HTMLInputElement && !destinationField.value) {
    destinationField.value = destinationFromQuery;
  }

  // Shows a short message at the bottom of the screen.
  const showStatus = (message, isError = false) => {
    if (!status) return;
    window.clearTimeout(statusTimer);
    status.innerHTML = message;
    status.classList.add("is-visible");
    status.dataset.state = isError ? "error" : "success";
    statusTimer = window.setTimeout(() => status.classList.remove("is-visible"), 9500);
  };

  const whatsappUrl = (message) => `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(message)}`;
  // Opens WhatsApp in a new tab, or offers a link if the tab is blocked.
  const openWhatsApp = (message) => {
    const url = whatsappUrl(message);
    const popup = window.open(url, "_blank");
    if (popup) {
      popup.opener = null;
      showStatus("WhatsApp opened in a new tab. Review and send your message there.");
      return true;
    }
    showStatus(`Your browser blocked the WhatsApp tab. <a href="${url}" target="_blank" rel="noopener">Open WhatsApp</a>`, true);
    return false;
  };

  // Builds the ready-made WhatsApp text for a topic.
  const inquiryMessage = (topic) => {
    const subject = topic && topic !== "general" ? `your ${topic}` : "travel plans";
    return `Hello ${config.companyName},\n\nI am interested in ${subject}.\n\nPlease share the itinerary, availability and package details.\n\nThank you.`;
  };

  // ---- Any element with data-inquiry opens WhatsApp ----
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-inquiry]");
    if (!trigger || trigger.closest("form")) return;
    openWhatsApp(inquiryMessage(trigger.dataset.inquiry));
  });

  // ---- Clickable trip cards ----
  // Trip cards: a click anywhere on the card opens the contact form for that trip.
  // The card's own link handles itself, and a drag or swipe is not a click.
  let pressedAt;
  document.addEventListener("pointerdown", (event) => { pressedAt = { x: event.clientX, y: event.clientY }; });
  document.addEventListener("click", (event) => {
    const card = event.target.closest("[data-card-href]");
    if (!card || event.target.closest("a, button")) return;
    if (pressedAt && Math.hypot(event.clientX - pressedAt.x, event.clientY - pressedAt.y) > 10) return;
    window.location.assign(card.dataset.cardHref);
  });

  // ---- Contact form validation and sending ----
  const dateInput = form?.querySelector('[name="travelDate"]');
  if (dateInput) {
    const localToday = new Date();
    const offset = localToday.getTimezoneOffset();
    dateInput.min = new Date(localToday.getTime() - offset * 60000).toISOString().slice(0, 10);
  }

  // Return date is optional, but cannot be before the start date (ISO dates compare as text).
  const returnInput = form?.querySelector('[name="returnDate"]');
  if (dateInput && returnInput) {
    const today = dateInput.min;
    returnInput.min = today;
    const checkReturn = () => {
      returnInput.min = dateInput.value || today;
      const early = returnInput.value && dateInput.value && returnInput.value < dateInput.value;
      returnInput.setCustomValidity(early ? "Return date cannot be earlier than the travel start date." : "");
      if (returnInput.checkValidity()) returnInput.removeAttribute("aria-invalid");
    };
    // Registered before the form's own input handler, so it sees the up-to-date validity.
    ["input", "change"].forEach((type) => form.addEventListener(type, checkReturn));
  }

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    formMessage?.classList.remove("is-error", "is-success");
    if (!form.checkValidity()) {
      form.classList.add("was-submitted");
      form.reportValidity();
      const invalidField = form.querySelector(":invalid");
      if (invalidField) {
        invalidField.setAttribute("aria-invalid", "true");
        invalidField.focus({ preventScroll: false });
      }
      if (formMessage) {
        formMessage.textContent = invalidField === returnInput ? returnInput.validationMessage : "Please complete the required fields with valid details before continuing.";
        formMessage.classList.add("is-error");
      }
      return;
    }

    form.classList.remove("was-submitted");
    form.querySelectorAll("[aria-invalid]").forEach((field) => field.removeAttribute("aria-invalid"));

    const values = new FormData(form);
    const details = [
      `Name: ${String(values.get("fullName")).trim()}`,
      `Mobile: ${String(values.get("mobile")).trim()}`,
      `Email: ${String(values.get("email")).trim()}`,
      `Destination: ${String(values.get("destination")).trim()}`,
      `Travel start date: ${String(values.get("travelDate"))}`,
      ...(values.get("returnDate") ? [`Return date: ${values.get("returnDate")}`] : []),
      `Travellers: ${String(values.get("travellers"))}`,
      `Travel category: ${String(values.get("category"))}`
    ];
    const requirements = String(values.get("requirements") || "").trim();
    if (requirements) details.push(`Additional requirements: ${requirements}`);
    const message = `Hello ${config.companyName},\n\nI would like to make a travel inquiry.\n\n${details.join("\n")}\n\nPlease share the relevant itinerary, availability and package details. I understand this is an inquiry and not a confirmed booking.\n\nThank you.`;
    if (formMessage) {
      formMessage.textContent = "Opening WhatsApp with your inquiry. Review the message there before sending; this does not confirm a booking.";
      formMessage.classList.add("is-success");
    }
    openWhatsApp(message);
  });

  // Keep field feedback in sync once the visitor has attempted to submit.
  form?.addEventListener("input", (event) => {
    const field = event.target;
    if (!(field instanceof HTMLElement) || !field.matches("input, select, textarea")) return;
    if (field.checkValidity()) field.removeAttribute("aria-invalid");
    if (form.classList.contains("was-submitted") && form.checkValidity()) {
      form.classList.remove("was-submitted");
      formMessage?.classList.remove("is-error");
      if (formMessage) formMessage.textContent = "";
    }
  });
})();
