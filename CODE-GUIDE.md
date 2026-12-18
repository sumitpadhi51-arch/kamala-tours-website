# Code guide

This website is plain HTML, CSS and JavaScript. There is nothing to build or install.

- Each page has comments that mark where every section starts and ends. Search a page for `SECTION` to jump between them.
- Each CSS file has a numbered list of contents at the top.
- To preview on your computer, run `python -m http.server 8000` in this folder and open `http://localhost:8000`.

## Sections on every page

| Section name | What it does | HTML id/class | CSS file | JS file |
|---|---|---|---|---|
| Header | Logo, menu, dropdowns, "Plan a trip" button, social icons | `.site-header` | `chrome.css` | `navigation.js`, `animations.js` |
| Footer | Logo, page links, services, contact details, credits | `.site-footer` | `chrome.css` | `navigation.js` (year) |
| Floating buttons | Back to top, WhatsApp, status message | `.back-to-top`, `.floating-whatsapp`, `#inquiry-status` | `chrome.css`, `style.css` | `animations.js`, `inquiry.js` |

The header and footer are copied into all 7 HTML files. **If you change one, change all 7.**

## Home (`index.html`)

| Section name | What it does | HTML id/class | CSS file | JS file |
|---|---|---|---|---|
| Hero | Destination slideshow | `.hero` | `style.css`, `home-premium.css`, `responsive.css`, `animations.css` | `main.js`, `destinations.js` |
| Discover | Two photos, introduction, three facts | `#about-preview` | `home-sections.css` | `home-motion.js` |
| Destinations | International / Domestic photo mosaic; auto-slides on phones | `#destinations` | `home-sections.css` | `home-sections.js`, `inquiry.js` |
| Holiday experiences | Auto-sliding trip cards and featured packages | `#packages` | `home-sections.css`, `style.css` | `home-sections.js`, `main.js`, `inquiry.js` |
| Why Kamala | Photo and four points | `#why-kamala` | `home-sections.css`, `home-motion.css` | `home-motion.js` |
| Services | Grid of services | `#services` | `home-sections.css`, `home-motion.css` | `main.js`, `home-motion.js` |
| Eco Retreat | Swipe row of retreats | `#eco-retreat` | `home-sections.css`, `home-motion.css` | `home-sections.js`, `home-motion.js` |
| Testimonials strip | Link to the testimonials page | `#testimonials` | `home-motion.css` | none |
| Closing call to action | Final invitation | `.home-final-cta` | `style.css`, `home-sections.css`, `home-motion.css` | `home-motion.js` |

## About (`about.html`)

| Section name | What it does | HTML id/class | CSS file | JS file |
|---|---|---|---|---|
| Page banner | Heading, Konark photo, flying plane | `.about-hero` | `about.css` | `about.js` |
| Who we are | Circle photos, text, two cards, four figures | `#who-we-are` | `about.css` | `about.js`, `about-data.js` |
| How it works | Three steps | `#how-it-works` | `about.css` | `animations.js` |
| Explore Odisha | Expanding gallery on wide screens, swipe slider on small and touch screens; a card opens WhatsApp | `#explore-odisha` | `about.css` | `about.js`, `destinations.js`, `inquiry.js` |
| Meet us | Team photo placeholder, three office cards | `#meet-us` | `about.css` | `about.js`, `config.js` |
| Closing call to action | Invitation to inquire | `.closing-cta` | `style.css` | `inquiry.js` |

## Holidays (`holidays.html`)

| Section name | What it does | HTML id/class | CSS file | JS file |
|---|---|---|---|---|
| Page banner | Top banner and heading | `.page-hero-holidays` | `style.css`, `responsive.css` | `animations.js` |
| Quick links | Jump links | `.holiday-jump` | `style.css` | none |
| Domestic tours | Places in India | `#domestic` | `style.css` | `main.js` |
| International | Places abroad | `#international` | `style.css` | `main.js` |
| Odisha tours | Places and packages | `#odisha` | `style.css` | `main.js`, `inquiry.js` |
| Eco Retreat | Retreat cards | `#eco-retreat` | `style.css` | `main.js` |
| Corporate tour | Corporate trip panel | `#corporate` | `style.css` | `inquiry.js` |
| Honeymoon | Honeymoon panel | `#honeymoon` | `style.css` | `inquiry.js` |
| Closing call to action | Invitation to inquire | `.closing-cta` | `style.css` | `inquiry.js` |

## Services (`services.html`)

| Section name | What it does | HTML id/class | CSS file | JS file |
|---|---|---|---|---|
| Page banner | Top banner and heading | `.page-hero-services` | `style.css`, `responsive.css` | `animations.js` |
| Service list | All service cards | `#all-services` | `style.css` | `main.js`, `inquiry.js` |
| Planning note | Photo beside text | `.services-editorial` | `style.css` | none |
| Closing call to action | Invitation to inquire | `.closing-cta` | `style.css` | `inquiry.js` |

## Testimonials (`testimonials.html`)

| Section name | What it does | HTML id/class | CSS file | JS file |
|---|---|---|---|---|
| Page banner | Top banner and heading | `.page-hero-testimonials` | `style.css`, `responsive.css` | `animations.js` |
| Traveller stories | Placeholder until real reviews are added | `.section-pad` | `style.css` | `animations.js` |
| Closing call to action | Invitation to inquire | `.closing-cta` | `style.css` | `inquiry.js` |

## Contact (`contact.html`)

| Section name | What it does | HTML id/class | CSS file | JS file |
|---|---|---|---|---|
| Page banner | Top banner and heading | `.page-hero-contact` | `style.css`, `responsive.css` | `animations.js` |
| Inquiry form | Contact details and the form | `#inquiry`, `#booking-inquiry-form` | `style.css` | `inquiry.js` |
| Offices | Addresses and map links | `.office-section` | `style.css` | none |

## Photo credits (`photo-credits.html`)

| Section name | What it does | HTML id/class | CSS file | JS file |
|---|---|---|---|---|
| Photo credits | Licences for the local photos | `.section-pad` | `style.css` | none |

## Where do I change...?

| To change | Go to |
|---|---|
| Phone numbers | The Footer section of all 7 HTML files, and the Inquiry form section of `contact.html`. Change both the visible number and the `tel:` link. |
| Email | Same places as phone numbers. Change both the visible address and the `mailto:` link. |
| WhatsApp number (where messages go) | `js/config.js`, `whatsappNumber` (country code, no `+` or spaces). Also update the number shown in the footers and on `contact.html`. |
| Social links | `js/config.js` (`facebook`, `instagram`). Also the `href` of the social icons in the Header section of all 7 HTML files. |
| Office addresses | `offices` in `js/config.js` (used by the About page), the Footer section of all 7 HTML files, and the Offices section of `contact.html` (including the map links). |

`js/config.js` also lists the email and phone numbers, but the website does not read those values. Editing them there changes nothing you can see.

| To change | Go to |
|---|---|
| Destinations | `js/destinations.js` (`domesticTours`, `internationalTours`). The Home mosaic also has its own name lists, `domesticNames` and `internationalNames`, in `js/home-sections.js`. |
| Holiday cards (Home) | `js/home-sections.js`, the `experiences` list. Their photos come from `packageCategories` and `ecoRetreatTours` in `js/destinations.js`. |
| Packages | `js/destinations.js` (`featuredPackages` for Home, `odishaPackages` for Holidays). |
| Eco Retreats | `js/destinations.js` (`ecoRetreatTours`). |
| About page figures | `js/about-data.js`. The first three are demo numbers: replace them before setting `isDemo` to `false` (which only removes the "Demo data" tag). |
| Team photo | Put the photo in `assets/images/` (8:3, about 1600x600), then change the image in the Meet us section of `about.html`. |
| Odisha places (About gallery) | `odishaTourDestinations` in `js/destinations.js`. |
| Services | `js/destinations.js` (`services`). The service names also appear in the Header dropdown and Footer of all 7 HTML files. |
| Hero images (Home) | `js/destinations.js` (`heroDestinations`). The first one is also preloaded at the top of `index.html` and set in `css/style.css` (Home hero). |
| Banner images (other pages) | `css/style.css`, Inner page banners (`.page-hero-holidays` and so on). The About banner is in `css/about.css`. |
| Discover photos | The Discover section of `index.html`. |
| Local photos | `assets/images/places/`, listed in `PHOTOS` in `js/destinations.js`. Add the licence to `photo-credits.html`. |
| Colours | `css/style.css` (Global styles holds the logo palette for every page). Some colours are typed directly into individual rules. |
| Fonts | The Google Fonts link at the top of every HTML file, and `--font-...` in `css/style.css` (Global styles). |
| Slide speed (holiday cards, and destinations on phones) | `SLIDE_MS` in `js/home-sections.js` (4000 = 4 seconds). |
| Slide speed (hero) | `ROTATION_MS` in `js/main.js`. |
