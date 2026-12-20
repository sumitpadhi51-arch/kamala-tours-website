// about-data.js: the figures shown on about.html. Used by about.html only.
//
// HOW TO EDIT: change "value" and "label" below. Only add real numbers.
// "Happy travellers" and "Trips arranged" are minimums the owner confirmed;
// update them when exact figures are available.
// Years of experience is counted from 2009.
// isDemo: true shows a "Demo data" tag beside the figures.

window.ABOUT_DATA = {
  isDemo: false,
  stats: [
    { value: new Date().getFullYear() - 2009, suffix: "+", label: "Years of experience" },
    { value: 500, suffix: "+", label: "Happy travellers" },
    { value: 50, suffix: "+", label: "Trips arranged" },
    { value: 3, suffix: "", label: "Offices" }
  ]
};
