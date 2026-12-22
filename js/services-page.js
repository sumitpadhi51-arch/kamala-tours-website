// services-page.js: the "Ask about ..." buttons on services.html.
// Each service has its own WhatsApp message with blanks to fill in, and an optional form (a dialog)
// that fills the same details in for the visitor. Both are built from the one SERVICES list below.
// To change a service's questions, edit its `fields`. Never add passport or Aadhaar number fields.

(() => {
  const config = window.SITE_CONFIG;
  if (!config) return;

  const text = (name, label, placeholder) => ({ name, label, placeholder, type: "text" });
  const date = (name, label) => ({ name, label, type: "date" });
  const number = (name, label) => ({ name, label, placeholder: "1", type: "number" });
  const choice = (name, label, options) => ({ name, label, options, type: "select" });

  const SERVICES = {
    flight: { name: "Flight Booking", topic: "a flight booking", fields: [text("from", "From", "City or airport"), text("to", "To", "City or airport"), date("date", "Travel date"), number("passengers", "Passengers")] },
    train: { name: "Train Booking", topic: "a train booking", fields: [text("from", "From", "Departure station"), text("to", "To", "Arrival station"), date("date", "Travel date"), number("passengers", "Passengers")] },
    hotel: { name: "Hotel Booking", topic: "a hotel booking", fields: [text("city", "City", "Where do you want to stay?"), date("checkin", "Check-in"), date("checkout", "Check-out"), number("guests", "Guests"), number("rooms", "Rooms")] },
    cruise: { name: "Cruise Booking", topic: "a cruise booking", fields: [text("route", "Route or destination", "Where would you like to sail?"), text("dates", "Dates", "Preferred dates"), number("guests", "Guests")] },
    passport: { name: "Passport Assistance", topic: "passport assistance", fields: [choice("type", "New or renewal", ["New passport", "Renewal"]), text("city", "Applicant's city", "City")] },
    visa: { name: "Visa Assistance", topic: "visa assistance", fields: [text("country", "Country", "Country you plan to visit"), date("date", "Travel date"), choice("purpose", "Purpose of travel", ["Tourism", "Business", "Visiting family", "Other"]), number("applicants", "Applicants")] }
  };

  const BLANK = "________";
  const status = document.querySelector("#inquiry-status");
  let statusTimer;
  const showStatus = (html, isError = false) => {
    if (!status) return;
    window.clearTimeout(statusTimer);
    status.innerHTML = html;
    status.classList.add("is-visible");
    status.dataset.state = isError ? "error" : "success";
    statusTimer = window.setTimeout(() => status.classList.remove("is-visible"), 9500);
  };
  const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  // Opens WhatsApp in a new tab (or offers a link if the tab is blocked). Returns true if it opened.
  const openWhatsApp = (message) => {
    const url = `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(message)}`;
    const popup = window.open(url, "_blank");
    if (popup) {
      popup.opener = null;
      showStatus("WhatsApp opened in a new tab. Review and send your message there.");
      return true;
    }
    showStatus(`Your browser blocked the WhatsApp tab. <a href="${url}" target="_blank" rel="noopener">Open WhatsApp</a>`, true);
    return false;
  };

  const compose = (service, values) => {
    const lines = service.fields.map((field) => `${field.label}: ${values?.[field.name] || BLANK}`);
    return `Hello ${config.companyName},\n\nI would like help with ${service.topic}.\n\n${lines.join("\n")}\n\nPlease share the options and details. I understand this is an inquiry and not a confirmed booking.\n\nThank you.`;
  };

  // ---- Form dialog ----
  const dialog = document.createElement("dialog");
  dialog.className = "service-dialog";
  dialog.setAttribute("aria-labelledby", "service-dialog-title");
  document.body.append(dialog);
  let current = null;
  const today = (() => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); })();

  const fieldHtml = (field, id) => {
    let control;
    if (field.type === "select") control = `<select id="${id}" name="${field.name}" required><option value="" selected disabled>Select</option>${field.options.map((o) => `<option>${esc(o)}</option>`).join("")}</select>`;
    else if (field.type === "date") control = `<input id="${id}" name="${field.name}" type="date" min="${today}" required>`;
    else if (field.type === "number") control = `<input id="${id}" name="${field.name}" type="number" inputmode="numeric" min="1" max="99" step="1" placeholder="1" required>`;
    else control = `<input id="${id}" name="${field.name}" type="text" placeholder="${esc(field.placeholder)}" required>`;
    return `<div class="form-field"><label for="${id}">${esc(field.label)} <span>*</span></label>${control}</div>`;
  };

  const openForm = (key) => {
    const service = SERVICES[key];
    if (!service) return;
    current = service;
    dialog.innerHTML = `
      <form class="service-form" novalidate>
        <button class="service-dialog-close" type="button" aria-label="Close form">×</button>
        <p class="eyebrow">Service inquiry</p>
        <h2 id="service-dialog-title">${esc(service.name)} Form</h2>
        <div class="form-grid">
          <div class="form-field"><label for="sf-name">Name <span>*</span></label><input id="sf-name" name="fullName" type="text" autocomplete="name" required minlength="2" placeholder="Enter name"></div>
          <div class="form-field"><label for="sf-mobile">Mobile no. <span>*</span></label><input id="sf-mobile" name="mobile" type="tel" inputmode="tel" autocomplete="tel" required pattern="[+]?[0-9\\(\\) .\\-]{8,18}" placeholder="Enter mobile no."></div>
          <div class="form-field form-field-wide"><label for="sf-email">Email ID</label><input id="sf-email" name="email" type="email" autocomplete="email" placeholder="you@example.com"></div>
          ${service.fields.map((field, i) => fieldHtml(field, `sf-f${i}`)).join("")}
          <div class="form-field form-field-wide"><label for="sf-notes">Additional details</label><textarea id="sf-notes" name="notes" rows="3" placeholder="Anything else we should know"></textarea></div>
        </div>
        <button class="button button-accent form-submit" type="submit">Submit <span aria-hidden="true">↗</span></button>
        <p class="form-footnote">Submitting opens WhatsApp with your details so you can review and send them to our office. This is an inquiry, not a confirmed booking.</p>
        <div class="form-message" role="status" aria-live="polite"></div>
      </form>`;
    dialog.showModal();
    dialog.querySelector("input")?.focus();
  };

  dialog.addEventListener("click", (event) => {
    if (event.target.closest(".service-dialog-close") || event.target === dialog) dialog.close();
  });

  dialog.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target;
    const message = form.querySelector(".form-message");
    message.className = "form-message";
    if (!form.checkValidity()) {
      form.classList.add("was-submitted");
      form.reportValidity();
      message.textContent = "Please complete the required fields with valid details.";
      message.classList.add("is-error");
      return;
    }
    const data = new FormData(form);
    const values = {};
    current.fields.forEach((field) => { values[field.name] = String(data.get(field.name) || "").trim(); });
    const extra = [`Name: ${String(data.get("fullName")).trim()}`, `Mobile: ${String(data.get("mobile")).trim()}`];
    const email = String(data.get("email") || "").trim();
    if (email) extra.push(`Email: ${email}`);
    const notes = String(data.get("notes") || "").trim();
    if (notes) extra.push(`Additional details: ${notes}`);
    const base = compose(current, values).replace("\n\nPlease share", `\n${extra.join("\n")}\n\nPlease share`);
    if (openWhatsApp(base)) {
      message.textContent = "WhatsApp opened in a new tab. Review and send your message there.";
      message.classList.add("is-success");
    } else {
      message.textContent = "Your browser blocked the WhatsApp tab. Please allow pop-ups and try again.";
      message.classList.add("is-error");
    }
  });

  // ---- Buttons on the page ----
  document.addEventListener("click", (event) => {
    const ask = event.target.closest("[data-whatsapp]");
    if (ask && SERVICES[ask.dataset.whatsapp]) { openWhatsApp(compose(SERVICES[ask.dataset.whatsapp])); return; }
    const formButton = event.target.closest("[data-form]");
    if (formButton) openForm(formButton.dataset.form);
  });

  // services.html?form=flight opens that form straight away.
  const requested = new URLSearchParams(location.search).get("form");
  if (requested) openForm(requested);
})();
