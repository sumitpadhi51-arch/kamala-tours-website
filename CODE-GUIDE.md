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
| Logo loading screen | The plane flies around the logo; the cover fades 1.5s after the page has loaded (at least one 3s round, at most 7s). Every page load; a tap, click or key skips it. Not shown with reduced motion or without JavaScript. To switch it off, remove the `has-loader` script line from the page heads | `.kte-loader`, `html.has-loader` | `loader.css`, pictures in `assets/logo/loader/` | the one-line script and the loader markup in every page, `loader.js` |
| Floating buttons | Back to top, WhatsApp, status message | `.back-to-top`, `.floating-whatsapp`, `#inquiry-status` | `chrome.css`, `style.css` | `animations.js`, `inquiry.js` |

The header and footer are copied into all 7 HTML files. **If you change one, change all 7.**

## Home (`index.html`)

| Section name | What it does | HTML id/class | CSS file | JS file |
|---|---|---|---|---|
| Hero | Destination slideshow | `.hero` | `style.css`, `home-premium.css`, `responsive.css`, `animations.css` | `main.js`, `destinations.js` |
| Discover | Story card (heading, text, two buttons, figures 41 Tours / 8 Eco Retreats / 2 Offices) over a photo mosaic (Konark, Kashmir, Kerala, Dubai, "Since 2009" tile); the figures count up | `#about-preview` | `home-sections.css` | `home-motion.js` |
| Destinations | Odisha / India / Abroad tabs. Desktop: a list of 6 places controls one large photo with route, highlights and a "View trip" button. Phones: swipeable photo cards. Details come from `js/holiday-trips.js`. | `#destinations` | `home-sections.css` | `holiday-trips.js`, `home-sections.js` |
| Holiday experiences | Four panels (Odisha Tour, Corporate Trip, Honeymoon Package, Eco Retreat Odisha): one open, three narrow, with four dots. The featured-packages block was removed from the homepage only (all three packages stay on `holidays.html`) | `#packages` | `home-sections.css` | `home-sections.js`, `inquiry.js` |
| Why travel with us | Photo ("Puri Beach, Odisha") and four numbered points joined by a line that draws as each appears | `#why-kamala` | `home-sections.css`, `home-motion.css` | `home-motion.js` |
| Services | Grid of services | `#services` | `home-sections.css`, `home-motion.css` | `main.js`, `home-motion.js` |
| Stories from our travellers | One row of approved review cards moving right to left (pause button; swipe on phones), "Write a review" button and "Read all reviews" link. Shows "Be the first to share your story" while no review is approved | `#testimonials`, `#reviews-marquee` | `reviews.css` | `reviews-data.js`, `reviews.js` |
| Closing call to action | Final invitation. The photo stays still while the page scrolls over it (`chrome.css` block 06) | `.home-final-cta` | `style.css`, `home-sections.css`, `chrome.css` | none |

## About (`about.html`)

| Section name | What it does | HTML id/class | CSS file | JS file |
|---|---|---|---|---|
| Page banner | Heading, two buttons (Explore holidays, Plan your trip), Konark photo, plane that flies again and again, moving strip of place names (skips "Maldives" and "Darjeeling-Gangtok") | `.about-hero`, `.about-ticker` | `about.css` | `about.js` |
| Who we are | Circle photos, text, two cards (mission, vision), four figures | `#who-we-are` | `about.css` | `about.js`, `about-data.js` |
| Our story | Company history and a journey route | `#our-story` | `about.css` | `animations.js` |
| Our values | Four value cards and the "Our commitment" line, between Our story and How it works | `#our-values` | `about.css` (CLIENT CONTENT) | `animations.js` |
| How it works | Three steps joined by a line that draws itself | `#how-it-works` | `about.css` | `animations.js` |
| Closing call to action | Invitation to inquire. Photo stays still on scroll; change it with `--cta-photo` in `chrome.css` block 06 | `.closing-cta` | `style.css`, `chrome.css` | `inquiry.js` |

## Holidays (`holidays.html`)

The whole page is built from one data file, `js/holiday-trips.js` (`window.HOLIDAY_TRIPS`). Styles are in `css/holidays.css` and `css/holidays-hero-eco.css`; code is in `js/holidays.js` and `js/holidays-hero-eco.js`. They load only on this page. `holidays-hero-eco.*` run after `holidays.*` and handle the banner's popular searches and section jumps.

| Section name | What it does | HTML id/class | CSS file | JS file |
|---|---|---|---|---|
| Page banner | Heading, trip search, popular-search buttons and three photo panels that jump to Odisha, Domestic and International | `.hz-hero`, `#hz-search`, `.hz-panel`, `[data-popular]` | `holidays-hero-eco.css`, `holidays.css`, `style.css` | `holidays.js` (search, counts), `holidays-hero-eco.js` (popular buttons) |
| Search results | Result count, "Clear all"; matches from all categories in one grid while the hero search is used | `#trip-count`, `#trip-results` | `holidays.css` | `holidays.js` |
| Odisha | One picture tile per place, six at first and the rest behind "View all places"; names and photos are the `odishaPlaces` list in `js/holiday-trips.js` (add a place there to add a tile) | `#odisha-places` | `holidays.css` | `holidays.js` |
| Domestic | 15 trips | `#domestic` | `holidays.css` | `holidays.js` |
| International | 13 trips | `#international` | `holidays.css` | `holidays.js` |
| Honeymoon | Feature section and a swipeable row of honeymoon-tagged trips | `#honeymoon` | `holidays.css` | `holidays.js`, `inquiry.js` |
| Corporate | Four options, three steps, WhatsApp button | `#corporate` | `holidays.css` | `inquiry.js` |
| Eco Retreat tiles | Eight 3D picture tiles in the Eco Retreat section, `#eco-retreat` (the same tile design is used in Honeymoon). Only `.tilt-card` rotates (max 8°, mouse only); `.tilt-wrap` holds the grid position, reveal and perspective | `#eco-tiles`, `.tilt-wrap`, `.tilt-card` | `holidays.css` (section 11B) | `holidays.js` (`renderEcoTiles`, section 08 tilt) |
| Closing call to action | Invitation to inquire. Photo stays still on scroll; change it with `--cta-photo` in `chrome.css` block 06 | `.closing-cta` | `style.css`, `chrome.css` | `inquiry.js` |
| Trip details panel | `<dialog>` with overview, itineraries, notes, WhatsApp and form buttons. Opens from a card or from `holidays.html#trip-<id>` | `#trip-dialog` | `holidays.css` | `holidays.js` |

- **Banner film**: `js/holiday-flight.js` and `css/holiday-flight.css` (section 08) draw the flight film across the whole banner. It loops through Kashmir, Dubai and Singapore with no pause button; visitors who turn on "reduce motion" see a still arrival photo.
- **View details panel**: content comes from `detailsHtml` in `js/holidays.js`; its look is in `css/holiday-details.css` and the photo tilt in `js/holiday-details.js`.

### Holidays: section backgrounds

- `css/holidays-backgrounds.css` (loaded last, on `holidays.html` only) draws the scene behind each section. It has a numbered contents list, one block per section.
- Artwork is in `assets/images/backgrounds/`: Konark wheel and waves (Odisha), mountain ridges (Domestic), dotted world map with arcs from Bhubaneswar (International), stars (Honeymoon), grid tile (Corporate), contour lines (Eco Retreat). All are plain SVG; keep each under 40 KB.
- The moon glow and section colours are gradients in the CSS, not files.
- To change a background, edit its SVG or its block in the CSS. To remove one, delete its block (Corporate's boarding-pass steps are in block 06). To remove them all, delete the `<link>` in `holidays.html`.
- Small blue text needs a background no darker than `#e6f1fc` behind it.

### Holidays: Honeymoon reveal and rose petals

- `js/holiday-honeymoon.js` and `css/holiday-honeymoon.css` (on `holidays.html` only). The photo opens from the centre, the text rises in, once per page load. Rose petals then fall in a loop while the section is on screen, and start again on each visit. The trip cards are not touched.
- The script tag must stay above `js/animations.js`: it removes `.reveal` inside the Honeymoon intro so nothing animates twice.
- Petal count: `const PETALS = { desktop: 14, phone: 7 };` at the top of the script. Set both to `0` to turn the petals off and keep the reveal.
- To turn off the reveal and petals together, delete the script tag in `holidays.html`.
- The honeymoon trip row also scrolls by itself, one card every 3s (`STEP_EVERY`), and waits while it is hovered, focused or being swiped. To turn that off, delete the "Auto scroll" block at the end of the script.
- With "reduce motion" on, or without the script, everything shows immediately.

### Holidays: common changes

- **Change the spacing**: block 14 at the end of `css/holidays.css` sets one scale for every section (`--hz-pad` for top and bottom, `--hz-gap` between blocks, `--hz-art` extra room for the Odisha waves and Domestic mountains).

- **Change a price**: in `js/holiday-trips.js` edit the trip's `price`. Set its `priceType` to `"final"` once confirmed (no label is shown). `"demo"` shows "Demo rate"; `"previous-site"` shows "Rate to be confirmed". When every price is final, set `showDemoLabel` to `false`.
- **Change an Eco Retreat's places**: in `js/holiday-trips.js`, find the retreat inside the `ecoRetreat({ ... })` list (for example `id: "eco-konark"`). Edit its `places` list, where each item is `["Place name", "distance"]`. The `summary`, `district` and photo caption (`photoNote`) are in the same entry. The places are no longer listed on the page; the names still feed search. Distances come from Odisha Tourism; do not add places or distances that are not confirmed.
- **Banner popular searches**: the buttons are in `holidays.html` (`data-popular="Puri"`). Use a word that matches a trip name, route or place.
- **Add or edit a trip**: edit its entry in `js/holiday-trips.js`. Trips with `status: "itinerary"` show the day-by-day plan; `"enquiry"` trips show the summary.
- **Add a photo**: put a JPEG (about 960px wide, under 250 KB) in `assets/images/places/`, set the trip's `image`, and add the credit to `photo-credits.html`. Trips with `image: null` show a branded placeholder. Do not reuse one photo on two cards. Photos are saved locally in `assets/images/places/`; a few banner and trip photos still load from Unsplash.
- **"Also ask us about" chips**: under the Odisha and International buttons in `holidays.html`, for places with no tour card yet. Each chip is a button with `data-inquiry="NAME tour"`, which opens WhatsApp. Styles are in the CLIENT CONTENT block of `css/holidays.css`. They do not count as trips.
- Menu links use the section ids (`#odisha`, `#domestic`, `#international`, `#honeymoon`, `#corporate`, `#eco-retreat`); keep them unchanged.
- `.holiday-jump` and `.special-tour-*` in `style.css` are no longer used by this page.

## Services (`services.html`)

The page is plain HTML. Its styles are in `css/services.css` (every rule starts with `body[data-page="services"]`) and its buttons are in `js/services-page.js`. It no longer uses `main.js` or `data.services`; the Home page still does.

| Section name | What it does | HTML id/class | CSS file | JS file |
|---|---|---|---|---|
| Page banner | Heading, "WhatsApp us" and "View services" buttons, Home / Services breadcrumb | `.page-hero-services` | `style.css`, `services.css` | `animations.js`, `inquiry.js` |
| Quick service bar | Icon links to each service; scrolls sideways on phones | `#service-bar` | `services.css` | none |
| Bookings | Flight, Train, Hotel, Cruise cards (ids `service-flight-booking` and so on) | `#bookings`, `.svc-card` | `services.css` | `services-page.js` |
| Documents | Passport and Visa panels, "Tell us" checklist, note about requirements | `#documents`, `.doc-panel` | `services.css` | `services-page.js` |
| How it works | Four steps | `#how-it-works` | `services.css` | none |
| Planning note | Taj Mahal photo beside text | `.services-editorial` | `style.css`, `services.css` | none |
| FAQ | Six questions (details/summary) | `#faq` | `services.css` | none |
| Closing call to action | WhatsApp, call and inquiry links | `.closing-cta` | `style.css`, `services.css` | `inquiry.js` |

- **WhatsApp messages and forms**: the `SERVICES` list at the top of `js/services-page.js` holds each service's questions. The "Ask about ..." button sends a message with blanks; "Use a form instead" opens a form with the same questions. Do not add passport or Aadhaar number fields.
- **Menu and footer links** use the card ids (`#service-flight-booking`, `#service-train-booking`, `#service-hotel-booking`, `#service-cruise-booking`, `#service-passport-assistance`, `#service-visa-assistance`). Keep them unchanged.
- **Photos**: Train, Passport and the planning note are local files in `assets/images/services/` (credits on `photo-credits.html`). Flight, Hotel, Cruise and Visa are local files in `assets/images/stock/`.

## Testimonials (`testimonials.html`)

| Section name | What it does | HTML id/class | CSS file | JS file |
|---|---|---|---|---|
| Page banner | Top banner and heading | `.page-hero-testimonials` | `style.css`, `responsive.css` | `animations.js` |
| Reviews | Grid of approved reviews (3, 2 or 1 columns), the empty message, and a link to the reviews on Justdial | `#reviews`, `#reviews-grid` | `reviews.css` | `reviews-data.js`, `reviews.js` |
| Moments from our trips | Photo grid. A click or tap opens a photo large; another click anywhere, or Escape, closes it. The large view uses the photo's `src` and `alt` | `.moments-grid`, `.photo-view` | `reviews.css` | `photo-view.js` |
| Write a review | Form (name, trip, rating, review, consent). The review is saved by `api/reviews.js` and shows on Home and Testimonials at once. If the api is not set up or cannot be reached, the form offers a WhatsApp message instead | `#write-review`, `#review-form` | `reviews.css` | `reviews.js`, `api/reviews.js` |
| Closing call to action | Invitation to inquire. Photo stays still on scroll; change it with `--cta-photo` in `chrome.css` block 06 | `.closing-cta` | `style.css`, `chrome.css` | `inquiry.js` |

## Contact (`contact.html`)

| Section name | What it does | HTML id/class | CSS file | JS file |
|---|---|---|---|---|
| Page banner | Top banner and heading | `.page-hero-contact` | `style.css`, `responsive.css` | `animations.js` |
| Inquiry form | Contact details (with GSTIN) and the form. The optional Return date cannot be before the start date and is added to the WhatsApp message only when filled in | `#inquiry`, `#booking-inquiry-form` | `style.css` | `inquiry.js` |
| Meet us | Light section: a map with both offices pinned and two equal office cards; choosing an office (or "Show on map") flies the map to it, "All offices" zooms back out | `#meet-us`, `#office-map` | `offices.css` | `offices.js`, `config.js` |

## Photo credits (`photo-credits.html`)

| Section name | What it does | HTML id/class | CSS file | JS file |
|---|---|---|---|---|
| Photo credits | Licences for the local photos | `.section-pad` | `style.css` | none |

### Ribbon and banner notes

- **Home ribbon** (`.tour-wave`, `css/home-sections.css` block 03b): it is the wavy top edge of the navy Holiday Experiences section. `.tw-ground` must stay the same navy as `.packages-section`. The words move along `#tw-path` (`js/home-motion.js`).
- **Closing banner**: `.closing-cta::before` is `position: fixed` and clipped by `clip-path: inset(0)`, so the photo stays still. This needs `<main>` to have no `transform` (see `css/animations.css`, `page-enter`). Do not use `background-attachment: fixed`: it fails on iPhones.

## Polish layer (end of `css/reviews.css`, `css/about.css` and `js/animations.js`; Home and About only)

The polish code has no files of its own. It sits at the end of the files below, under a "POLISH LAYER" comment, so it is read last and overrides the rules above it. In `css/reviews.css` (Home) every rule starts with `body[data-page="home"]`, so Testimonials is not affected. `css/about.css` loads on About only. The script at the end of `js/animations.js` returns at once on any page that is not Home or About. To undo one part, delete its numbered block; to undo everything, delete the three "POLISH LAYER" blocks (the extra head tags, footer icons in the HTML stay unless removed too).

| Part | What it does | Where |
|---|---|---|
| Footer logo edge | Soft white edge on the footer logo (the header logo sits on the white bar and needs none) | CSS block 01 (both files) |
| Footer | Facebook and Instagram icons (same links as the header, filled by `navigation.js`) | HTML footer, CSS block 02 |
| Readable grey | Inactive "Why Travel With Us" steps and other light-grey text raised to at least 4.5:1 | CSS block 03 |
| Phone tap targets | Text links and the developer credit are 44px tall on phones (footer links are 36px, set for every page in `chrome.css` block 08) | CSS block 04 |
| Reveals | Start 15% of the screen early, run about 0.55s, show at once if already on screen; long delays capped at 240ms | script block 01, CSS block 05 |
| Photos | Navy placeholder while loading, then a fade; the Discover photos load straight away | script block 02, CSS block 06 |
| Parallax | At most 20px, desktop 1024px and wider, Discover photos (Home) and hero and "Who we are" photos (About). Uses `translate` and `scale`, not `transform` | script block 04, CSS block 08 |
| Edge fades | Home reviews row and About destination strip fade at both ends | CSS block 09 |
| Home hero title (phones) | The place name fades up instead of being wiped in | CSS block 10 |
| Holiday Experiences | Lighter photo tint; slide dots hidden on desktop (kept on phones) | CSS block 11 |
| Why Travel With Us | Tighter spacing on desktop | CSS block 12 |
| Section texture | `contours.svg` behind Why Travel With Us, `world-map.svg` behind Stories From Our Travellers | CSS block 13 |
| About ticker | Slower (120s), smaller, lighter; pauses on hover and focus | CSS block 15 |
| About "How It Works" | Soft panel and texture; connecting line fills as you scroll (`--seg` set by script block 05) | CSS block 17 |
| Contact office cards | The two phone numbers as tap-to-call links (added by `js/offices.js`) | `css/offices.css` |
| Reduced motion | Parallax, fades, reveals and the ticker are off; everything shows at once | CSS block 20, script block |

Other facts: the About hero photo is now `puri-beach-sunrise.jpg` (Konark is already on Home and Holidays). The About figures already counted up in `js/about.js`, so nothing was added. The site address in the head of both pages (`og:url`, `og:image`, canonical and the JSON-LD block) is `https://www.kamalatoursandevents.in`.

## Visitor reviews (`api/reviews.js`)

Reviews sent with the form are stored in a free Upstash Redis database and shown straight away, with no approval step. The Vercel function `api/reviews.js` does this (`GET` lists, `POST` saves). It refuses links, limits one address to 3 reviews an hour and keeps the newest 200.

- **One-time setup**: Vercel dashboard > your project > Storage (or Marketplace) > add Upstash Redis (free) and connect it to the project, then redeploy. This adds the settings the function reads (`KV_REST_API_URL` and `KV_REST_API_TOKEN`, or the `UPSTASH_REDIS_REST_*` names). Until then the function answers 503 and the form opens WhatsApp as before. Once the database is connected, the page text and the form switch to the instant way by themselves (no edit needed).
- **Remove a review**: open the database in the Upstash console and delete it from the list `reviews:v1`.
- **Reviews you add yourself** still go in `js/reviews-data.js` (`approved: true`).
- The local preview (`python -m http.server`) has no api, so the form shows the WhatsApp fallback there.

## Handover checklist

- **Domain**: `www.kamalatoursandevents.in` must be attached to the Vercel project that deploys `main`. A check on 24 Dec 2026 found the domain still serving an older build than the `vercel.app` address. The addresses inside the pages (canonical links, share tags, `robots.txt`, `sitemap.xml`) already use `https://www.kamalatoursandevents.in`.
- **Reviews database**: not connected yet. Steps are in "Visitor reviews" above. Until then the review form falls back to WhatsApp.
- **Photos**: every photo is a local file. The Unsplash photos are in `assets/images/stock/` (named `<photo-id>-<width>.jpg`); `js/destinations.js` (`imageUrl`) and `js/holiday-trips.js` (`U`) build these names from the photo id. Credits stay on `photo-credits.html`.
- **Logo**: `assets/logo/company-logo.png` is the 480px web copy (25 KB), also used as the tab icon and by the loading screen. The full-size original is in `kamala-photo-originals`.
- **Search files**: `robots.txt` and `sitemap.xml` are in the root. Add a line to `sitemap.xml` when a new page is added.
- **Still outside the site**: the About map (Leaflet from unpkg and OpenStreetMap tiles).
- **Preview**: `python -m http.server 8000` in this folder, then open `http://localhost:8000`. The reviews api does not exist there, so the review form shows its WhatsApp fallback.

## Where do I change...?

| To change | Go to |
|---|---|
| Add or approve a review | `js/reviews-data.js`. Paste the customer's words into `text` and change `approved` to `true`. Reviews with `approved: false` or an empty `text` never show. Home and Testimonials update on their own |
| Phone numbers | The Footer section of all 7 HTML files, and the Inquiry form section of `contact.html`. Change both the visible number and the `tel:` link. |
| Email | Same places as phone numbers. Change both the visible address and the `mailto:` link. |
| WhatsApp number (where messages go) | `js/config.js`, `whatsappNumber` (country code, no `+` or spaces). Also update the number shown in the footers and on `contact.html`. |
| Social links | `js/config.js` (`facebook`, `instagram`). Also the `href` of the social icons in the Header section of all 7 HTML files. |
| Office addresses | `offices` in `js/config.js` (used by the Meet us section of the Contact page), the Footer section of all 7 HTML files. |

`js/config.js` also lists the email and phone numbers, but the website does not read those values. Editing them there changes nothing you can see.

| To change | Go to |
|---|---|
| Destinations (Home) | `destinationTabs` at the top of the "Explore destinations" block in `js/home-sections.js`: one list of trip ids per tab (Odisha, India, Abroad). To change a place, swap an id for another trip id from `js/holiday-trips.js`; an id that is not found is skipped. Days, routes, highlights and photos come from that file, so edit them there. Prices are never shown. A trip with `status: "enquiry"` shows its summary and "Plan on request". The "View all N trips" count is worked out from the trips in each category. The Hero and Odisha gallery still use `js/destinations.js`. |
| Holiday cards (Home) | `js/home-sections.js`, the `experiences` list. Their photos come from `packageCategories` in `js/destinations.js`. |
| Packages | `js/destinations.js` (`featuredPackages` for Home). The Holidays page uses `js/holiday-trips.js`. |
| Eco Retreats | `js/holiday-trips.js` (Holidays page). The Home page no longer has an Eco Retreat section. |
| About page figures | `js/about-data.js`. Experience is counted from 2009. Add only real numbers. |
| Office map | `offices` in `js/config.js`: city, address, `mapQuery` (used by "Get directions") and `lat` / `lng` (where the pin sits on the Contact page map). Bhubaneswar and Cuttack are area-level for now: replace them with exact coordinates (right-click the spot in Google Maps and copy the numbers). The map is Leaflet with OpenStreetMap tiles, built in `js/about.js`. |
| Services (Home) | `js/destinations.js` (`services`). The services page has its own text in `services.html`. The service names also appear in the Header dropdown and Footer of all 7 HTML files. |
| Hero images (Home) | `js/destinations.js` (`heroDestinations`). The first one is also preloaded at the top of `index.html` and set in `css/style.css` (Home hero). |
| Banner images (other pages) | `css/style.css`, Inner page banners (`.page-hero-holidays` and so on). The About banner is in `css/about.css`. |
| Discover photos and figures | The Discover section of `index.html`. The 41 Tours and 8 Eco Retreats figures must match `js/holiday-trips.js`; update them there if trips change. |
| Local photos | `assets/images/places/`, listed in `PHOTOS` in `js/destinations.js`. Add the licence to `photo-credits.html`. |
| Colours | `css/style.css` (Global styles holds the logo palette for every page). Some colours are typed directly into individual rules. |
| Fonts | Files in `assets/fonts/`, the `@font-face` lines at the top of `css/style.css`, two preload tags in every HTML file, and `--font-...` in `css/style.css` (Global styles). |
| Auto-advance speed (Explore destinations) | `AUTO_MS` in the "Gentle auto-advance" part of `js/home-sections.js` (5000 = 5 seconds). It pauses on hover, touch and focus, and is off with reduced motion. |
| Slide speed (Holiday experiences cards) | `SLIDE_MS` in `js/home-sections.js` (4000 = 4 seconds). On desktop the panels never change size: `css/home-sections.css` shows each as a slice with `clip-path`, and `OPEN` and `GAP` in the script set the open width and spacing. |
| Slide speed (hero) | `ROTATION_MS` in `js/main.js`. |

## Smaller photo copies

The pages load WebP copies that sit beside each photo: `name-600w.webp`, `name-900w.webp` and so on, plus `name-phone.webp` (a centre crop) for the Home hero and banner photos. The originals are kept.

- `window.PHOTO_COPIES` in `js/config.js` lists the widths of each copy. Scripts add `srcset` with `photoAttrs()`; the HTML files carry `srcset` and `sizes` directly.
- **A new or replaced photo needs a new file name.** A photo with no copies still works: use it without `srcset`.
- If you change a `src` in the HTML, change or remove its `srcset` too, or the old photo keeps showing.
- Banner photos are named twice, for wide screens and for 760px and below (`css/style.css`, `css/chrome.css`). The Home hero is also named in the two preload tags in `index.html`.

## Browser caching (`vercel.json`)

Browsers keep files in `assets/images/places`, `stock`, `services` and `assets/fonts` for 30 days without asking again. So **a replaced photo or font needs a new file name**, or visitors keep seeing the old one. HTML, CSS, JavaScript and the logo are not cached this way, so their updates show at once.
