# Kamala Tours And Event Website

A responsive, static travel website for Kamala Tours And Event. It is built with HTML, CSS and vanilla JavaScript and can be hosted from any static site provider.

## Run locally

Open a terminal in this folder and start a small static server:

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000). You can also use another static server or editor preview. A local server gives a consistent preview across browsers.

## Pages

- `index.html` — destination slider, company introduction, featured destinations and packages, services, travel inspiration, testimonial placeholder and inquiry calls to action.
- `about.html` — company introduction, figures (demo), how planning works, Odisha places and offices.
- `holidays.html` — domestic destinations, international destinations, Odisha packages, corporate tours and honeymoon holidays.
- `services.html` — the listed travel services.
- `testimonials.html` — an honest empty state ready for genuine customer stories.
- `contact.html` — contact methods, office map links and the validated WhatsApp inquiry form.

## Folder structure

```text
kamala-tours-website/
├── index.html
├── about.html
├── holidays.html
├── services.html
├── testimonials.html
├── contact.html
├── css/
│   ├── style.css
│   ├── responsive.css
│   └── animations.css
├── js/
│   ├── config.js
│   ├── main.js
│   ├── navigation.js
│   ├── destinations.js
│   ├── inquiry.js
│   └── animations.js
└── assets/
    ├── logo/company-logo.jpeg
    └── icons/icons.svg
```

The `assets/images/` subfolders are available for locally hosted images. The current editorial and destination photography uses remote Unsplash image URLs in `js/destinations.js` and CSS. Replace these with locally hosted, appropriately licensed images if you want the site to work without an internet connection.

The icon sprite in `assets/icons/icons.svg` is included as a reusable asset; the current page controls render their icons inline.

## Editing the site

### Replace the company logo

Replace `assets/logo/company-logo.png` with the updated official logo. The header, footer, and favicon on every page use this file. The image uses `object-fit: contain`, so it keeps its aspect ratio. Do not crop it to fill the box.

### Replace destination images and text

Edit the `window.TRAVEL_DATA` object in `js/destinations.js`. Destination records include their names, descriptions, image URLs and inquiry topics. The ten hero entries are in `heroDestinations`; the home groups, domestic/international destinations and Odisha packages have separate arrays.

To use a local photo, place it under `assets/images/` and set its record's `image` value to a relative path such as `assets/images/domestic/kashmir.jpg`. For hero thumbnails, update both `image` and `thumb` paths.

### Edit company contact details and social links

Change company name, email, phone numbers, WhatsApp number, social links or office address data in `js/config.js`. The static email and phone links in page headers and footers should be kept in sync with that configuration. Social links are placeholders (`#`) until real profiles are supplied.

### Edit holiday packages and services

Update the `odishaPackages`, `featuredPackages`, `domesticTours`, `internationalTours` and `services` arrays in `js/destinations.js`. Package prices are intentionally omitted; the site displays “Contact Us For Package Details.”

### Add genuine testimonials

Only add customer quotes, names or photos after receiving authentic content and permission to publish it. The testimonial page currently shows a placeholder. You can replace the empty-state section in `testimonials.html` and the note in `index.html` with the approved testimonial presentation.

### Modify navigation

The shared navigation is repeated in each HTML page. When adding or renaming a page, update every `.primary-navigation` block, its `data-nav` key, footer links, and the active-page handling in `js/navigation.js`.

## Inquiry behavior

The form validates required fields in the browser and opens WhatsApp at the office number with an encoded message containing the submitted trip details. The visitor reviews and sends the message in WhatsApp. The form does not confirm or reserve a booking. Buttons with `data-inquiry` create reusable destination, service or general inquiries.

## Images and external dependencies

Destination photography currently comes from Unsplash's image CDN and the display font is loaded from Google Fonts. The site has no JavaScript library or backend dependency. For an offline or fully self-hosted deployment, download appropriately licensed image assets and fonts, store them under `assets/`, and update the relevant paths.

## Deploy

Upload the contents of this folder to a static host such as Netlify, Vercel or GitHub Pages. No build step is required. Set the publish/root directory to `kamala-tours-website` if deploying from the parent project folder.
