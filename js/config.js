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
  // lat and lng place the pins on the About page map. Bhubaneswar and Cuttack are area-level (the
  // Jharpada and Banki areas): replace them with the exact shop coordinates (right-click the spot in Google Maps).
  offices: [
    { city: "Bhubaneswar", address: "Jharedpada, Bhubaneswar – 751006", mapQuery: "Jharedpada, Bhubaneswar 751006", lat: 20.2882, lng: 85.8628 },
    { city: "Cuttack", address: "Banki Main Road, Cuttack", mapQuery: "Banki Main Road, Cuttack", lat: 20.3785, lng: 85.5304 },
    { city: "Kolkata", address: "Motilal Gupta Road, Behala, Kolkata – 700082", mapQuery: "Motilal Gupta Road, Behala, Kolkata 700082", lat: 22.4866, lng: 88.3317 }
  ]
});
