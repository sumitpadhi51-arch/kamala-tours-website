// config.js: site settings. Used by all pages.
// Scripts read companyName, whatsappNumber, facebook, instagram and offices (About page).
// Email and phone numbers shown on the site, and the other addresses, are typed into the HTML.

// ---- Site settings ----
window.SITE_CONFIG = Object.freeze({
  companyName: "Kamala Tours And Event",
  email: "kamalatravelsanjit27@gmail.com",
  personalPhone: "+919090135915",
  officePhone: "+919090132915",
  whatsappNumber: "919090132915",
  facebook: "https://www.facebook.com/",
  instagram: "https://www.instagram.com/kamalatoursandevent/",
  offices: [
    { city: "Bhubaneswar", address: "Jharedpada, Bhubaneswar – 751006", mapQuery: "Jharedpada, Bhubaneswar 751006" },
    { city: "Cuttack", address: "Banki Main Road, Cuttack", mapQuery: "Banki Main Road, Cuttack" },
    { city: "Kolkata", address: "Motilal Gupta Road, Behala, Kolkata – 700082", mapQuery: "Motilal Gupta Road, Behala, Kolkata 700082" }
  ]
});
