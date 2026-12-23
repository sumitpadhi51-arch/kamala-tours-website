// destinations.js: the content lists (places, packages, services and photos).
// Used by every page that builds cards: index, about, holidays and services.

const imageUrl = (photoId, width = 900) => `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=${width}&q=84`;

// Place-accurate photos from Wikimedia Commons, stored locally. Credits: photo-credits.html
const PHOTOS = {
  konark: "assets/images/places/konark.jpg",
  konarkWheel: "assets/images/places/konark-wheel.jpg",
  bhubaneswar: "assets/images/places/bhubaneswar.jpg",
  puri: "assets/images/places/puri-temple.jpg",
  chilika: "assets/images/places/chilika.jpg",
  koraput: "assets/images/places/koraput-temple.jpg",
  koraput2: "assets/images/places/koraput-2.jpg",
  sunabeda: "assets/images/places/sunabeda.jpg",
  satkosia: "assets/images/places/satkosia.jpg",
  sundarban: "assets/images/places/sundarban.jpg",
  meghalaya: "assets/images/places/meghalaya.jpg",
  sikkim: "assets/images/places/sikkim.jpg",
  daringbadi: "assets/images/places/daringbadi.jpg",
  hirakud: "assets/images/places/hirakud.jpg",
  kolab: "assets/images/places/kolab.jpg",
  gopalpur: "assets/images/places/gopalpur.jpg",
  similipal: "assets/images/places/similipal.jpg",
  darjeeling: "assets/images/places/darjeeling.jpg",
  phuket: "assets/images/places/phuket.jpg",
  bangkok: "assets/images/places/bangkok.jpg",
  thailand: "assets/images/places/thailand.jpg",
  lakshadweep: "assets/images/places/lakshadweep.jpg",
  andaman: "assets/images/places/andaman.jpg",
  ooty: "assets/images/places/ooty.jpg",
  vizag: "assets/images/places/vizag.jpg",
  europe: "assets/images/places/europe.jpg",
  houseboat: "assets/images/places/houseboat.jpg",
  honeymoon: "assets/images/places/honeymoon.jpg",
  corporate: "assets/images/places/corporate-trip.jpeg"
};
const photo = (key) => PHOTOS[key];

window.TRAVEL_DATA = {
  heroDestinations: [
    { name: "Kashmir", image: imageUrl("photo-1598091383021-15ddea10925d", 1900), thumb: imageUrl("photo-1598091383021-15ddea10925d", 220), imagePosition: "center 54%", description: "From mountain mornings to quiet lakeside evenings, begin with the places you dream about." },
    { name: "Goa", image: imageUrl("photo-1519046904884-53103b34b206", 1900), thumb: imageUrl("photo-1519046904884-53103b34b206", 220), imagePosition: "center 58%", description: "Slow down by the coast, find a favorite beach and let the days take their time." },
    { name: "Kerala", image: imageUrl("photo-1602216056096-3b40cc0c9944", 1900), thumb: imageUrl("photo-1602216056096-3b40cc0c9944", 220), imagePosition: "center 56%", description: "A little greenery, a little sea air and a journey planned at your own pace." },
    { name: "Leh-Ladakh", image: imageUrl("photo-1581793745862-99fde7fa73d2", 1900), thumb: imageUrl("photo-1581793745862-99fde7fa73d2", 220), imagePosition: "center 56%", description: "Make room for wide open mountain views and a road trip worth remembering." },
    { name: "Rajasthan", image: imageUrl("photo-1477587458883-47145ed94245", 1900), thumb: imageUrl("photo-1477587458883-47145ed94245", 220), imagePosition: "center 42%", description: "Discover desert color, storied architecture and the rhythm of Rajasthan." },
    { name: "Meghalaya", image: imageUrl("photo-1470071459604-3b5ec3a7fe05", 1900), thumb: imageUrl("photo-1470071459604-3b5ec3a7fe05", 220), imagePosition: "center 52%", description: "Follow green landscapes and winding roads into a quieter kind of escape." },
    { name: "Dubai", image: imageUrl("photo-1512453979798-5ea266f8880c", 1900), thumb: imageUrl("photo-1512453979798-5ea266f8880c", 220), imagePosition: "center 58%", description: "Pair striking city views with a holiday shaped around your interests." },
    { name: "Singapore", image: imageUrl("photo-1525625293386-3f8f99389edd", 1900), thumb: imageUrl("photo-1525625293386-3f8f99389edd", 220), imagePosition: "center 56%", description: "Find a city break full of neighborhoods, gardens and new things to try." },
    { name: "Maldives", image: imageUrl("photo-1514282401047-d79a71a590e8", 1900), thumb: imageUrl("photo-1514282401047-d79a71a590e8", 220), imagePosition: "center 52%", description: "Trade the everyday for ocean horizons and a slower island rhythm." },
    { name: "Switzerland", image: imageUrl("photo-1470770841072-f978cf4d019e", 1900), thumb: imageUrl("photo-1470770841072-f978cf4d019e", 220), imagePosition: "center 55%", description: "Picture crisp alpine air, lakeside towns and a memorable change of scene." }
  ],
  packageCategories: [
    { name: "Domestic packages", tag: "Across India", href: "holidays.html#domestic", image: imageUrl("photo-1598091383021-15ddea10925d", 700) },
    { name: "International packages", tag: "Beyond borders", href: "holidays.html#international", image: imageUrl("photo-1476514525535-07fb3b4ae5f1", 700) },
    { name: "Odisha packages", tag: "Closer to home", href: "holidays.html#odisha", image: photo("bhubaneswar") },
    { name: "Corporate tours", tag: "Travel together", href: "holidays.html#corporate", image: photo("corporate") },
    { name: "Honeymoon tours", tag: "A journey for two", href: "holidays.html#honeymoon", image: photo("honeymoon") }
  ],
  homeDestinationGroups: [
    { title: "Domestic destinations", href: "holidays.html#domestic", items: [
      { name: "Kashmir", category: "India", description: "Mountain landscapes and calm waters invite a slower kind of holiday.", image: imageUrl("photo-1598091383021-15ddea10925d"), inquiry: "Kashmir tour" },
      { name: "Goa", category: "India", description: "Plan a coastal break with time for the things you enjoy most.", image: imageUrl("photo-1519046904884-53103b34b206"), inquiry: "Goa tour" },
      { name: "Kerala", category: "India", description: "Green scenery and coastal stays make a lovely change of pace.", image: imageUrl("photo-1602216056096-3b40cc0c9944"), inquiry: "Kerala tour" }
    ]},
    { title: "International destinations", href: "holidays.html#international", items: [
      { name: "Dubai", category: "Beyond India", description: "A city escape to discuss around your dates and interests.", image: imageUrl("photo-1512453979798-5ea266f8880c"), inquiry: "Dubai tour" },
      { name: "Singapore", category: "Beyond India", description: "Explore a compact city break with room for your own itinerary.", image: imageUrl("photo-1525625293386-3f8f99389edd"), inquiry: "Singapore tour" },
      { name: "Maldives", category: "Beyond India", description: "Island views and ocean air for a holiday that feels far away.", image: imageUrl("photo-1514282401047-d79a71a590e8"), inquiry: "Maldives tour" }
    ]},
    { title: "Odisha destinations", href: "holidays.html#odisha", items: [
      { name: "Puri", category: "Odisha", description: "Ask us about a trip centered on Puri and the nearby coast.", image: imageUrl("photo-1507525428034-b723cf961d3e"), inquiry: "Puri tour" },
      { name: "Konark", category: "Odisha", description: "Include Konark in a cultural journey through Odisha.", image: imageUrl("photo-1582510003544-4d00b7f74220"), inquiry: "Konark tour" },
      { name: "Bhubaneswar", category: "Odisha", description: "A starting point for exploring the region and its tour routes.", image: imageUrl("photo-1588416936097-41850ab3d86d"), inquiry: "Bhubaneswar tour" }
    ]}
  ],
  domesticTours: [
    { name: "Leh-Ladakh", description: "Ask about a trip through the high mountain landscapes of Ladakh.", image: imageUrl("photo-1581793745862-99fde7fa73d2"), inquiry: "Leh-Ladakh tour" },
    { name: "Gangtok / Darjeeling", description: "Discuss a hill-station itinerary across Gangtok and Darjeeling.", image: photo("darjeeling"), inquiry: "Gangtok and Darjeeling tour" },
    { name: "Shimla / Manali", description: "Plan a mountain escape around Shimla and Manali.", image: imageUrl("photo-1506905925346-21bda4d32df4"), inquiry: "Shimla and Manali tour" },
    { name: "Lakshadweep", description: "Ask about an island holiday surrounded by clear water and quiet shores.", image: photo("lakshadweep"), inquiry: "Lakshadweep tour" },
    { name: "Andaman", description: "Explore a coastal escape across the Andaman islands.", image: photo("andaman"), inquiry: "Andaman tour" },
    { name: "Odisha", description: "Discover cultural landmarks and coastal journeys across Odisha.", image: photo("konark"), inquiry: "Odisha tour" },
    { name: "Sikkim", description: "Ask about a journey through Sikkim's mountain scenery.", image: photo("sikkim"), inquiry: "Sikkim tour" },
    { name: "Ooty / Mysore", description: "Plan a South India trip linking Ooty and Mysore.", image: photo("ooty"), inquiry: "Ooty and Mysore tour" },
    { name: "Goa", description: "Plan a break by the coast with time for your preferred experiences.", image: imageUrl("photo-1519046904884-53103b34b206"), inquiry: "Goa tour" },
    { name: "Visakhapatnam", description: "Ask about a coastal journey around Visakhapatnam.", image: photo("vizag"), inquiry: "Visakhapatnam tour" },
    { name: "Sundarban", description: "Explore a trip into the waterways and mangrove landscapes of Sundarban.", image: photo("sundarban"), inquiry: "Sundarban tour" },
    { name: "Kashmir", description: "Explore a Himalayan holiday shaped around your dates and interests.", image: imageUrl("photo-1598091383021-15ddea10925d"), inquiry: "Kashmir tour" },
    { name: "Kullu-Manali", description: "Plan a mountain escape and ask about available travel arrangements.", image: imageUrl("photo-1506905925346-21bda4d32df4"), inquiry: "Kullu-Manali tour" },
    { name: "Rajasthan", description: "Ask about a journey through Rajasthan's cities and landscapes.", image: imageUrl("photo-1477587458883-47145ed94245"), inquiry: "Rajasthan tour" },
    { name: "Meghalaya", description: "Make time for green hills and a change of pace in Meghalaya.", image: photo("meghalaya"), inquiry: "Meghalaya tour" },
    { name: "Darjeeling-Gangtok", description: "Discuss a hill-station itinerary across Darjeeling and Gangtok.", image: photo("darjeeling"), inquiry: "Darjeeling-Gangtok tour" },
    { name: "Kerala", description: "Ask about a Kerala itinerary for your travel dates and group.", image: imageUrl("photo-1602216056096-3b40cc0c9944"), inquiry: "Kerala tour" },
    { name: "Gujarat", description: "Share the places you hope to see on a trip through Gujarat.", image: imageUrl("photo-1588416936097-41850ab3d86d"), inquiry: "Gujarat tour" }
  ],
  internationalTours: [
    { name: "Singapore", description: "Plan a city break around your interests and preferred pace.", image: imageUrl("photo-1525625293386-3f8f99389edd"), inquiry: "Singapore tour" },
    { name: "Phuket", description: "Ask about a beach holiday on Thailand's Andaman coast.", image: photo("phuket"), inquiry: "Phuket tour" },
    { name: "Vietnam", description: "Ask about travel options for a journey through Vietnam.", image: imageUrl("photo-1528127269322-539801943592"), inquiry: "Vietnam tour" },
    { name: "Bali", description: "Plan an island escape shaped around the places you want to see.", image: imageUrl("photo-1537996194471-e657df975ab4"), inquiry: "Bali tour" },
    { name: "Dubai", description: "Ask about a city holiday and travel options for your dates.", image: imageUrl("photo-1512453979798-5ea266f8880c"), inquiry: "Dubai tour" },
    { name: "Maldives / Mini-Maldives", description: "Ask about island stays and coastal escapes to suit your plans.", image: imageUrl("photo-1514282401047-d79a71a590e8"), inquiry: "Maldives tour" },
    { name: "Thailand", description: "Tell us what you would like from a Thailand holiday.", image: photo("thailand"), inquiry: "Thailand tour" },
    { name: "Bangkok / Pattaya", description: "Discuss a city and coast itinerary for Bangkok and Pattaya.", image: photo("bangkok"), inquiry: "Bangkok and Pattaya tour" },
    { name: "Japan", description: "Share your dates and ask about a trip through Japan.", image: imageUrl("photo-1493976040374-85c8e12f0c0e"), inquiry: "Japan tour" },
    { name: "Europe", description: "Start planning a multi-stop journey through Europe.", image: photo("europe"), inquiry: "Europe tour" },
    { name: "Maldives", description: "Ask about an island escape and package details.", image: imageUrl("photo-1514282401047-d79a71a590e8"), inquiry: "Maldives tour" },
    { name: "Mauritius", description: "Start planning a tropical island holiday for your group.", image: imageUrl("photo-1507525428034-b723cf961d3e"), inquiry: "Mauritius tour" },
    { name: "Spain", description: "Share your dates and ask about a trip to Spain.", image: imageUrl("photo-1516483638261-f4dbaf036963"), inquiry: "Spain tour" },
    { name: "Italy", description: "Plan an Italian holiday around the places you hope to see.", image: imageUrl("photo-1523906834658-6e24ef2386f9"), inquiry: "Italy tour" },
    { name: "Switzerland", description: "Ask about an alpine holiday for your preferred dates.", image: imageUrl("photo-1470770841072-f978cf4d019e"), inquiry: "Switzerland tour" }
  ],
  odishaTourDestinations: [
    { name: "Konark", description: "Include Konark's landmark architecture in an Odisha journey.", image: photo("konark"), inquiry: "Konark tour" },
    { name: "Chilika", description: "Ask about a visit to Chilika and its coastal landscapes.", image: photo("chilika"), inquiry: "Chilika tour" },
    { name: "Bhubaneswar", description: "Explore Odisha's capital and its historic places.", image: photo("bhubaneswar"), inquiry: "Bhubaneswar tour" },
    { name: "Puri", description: "Plan a coastal stay and cultural visit in Puri.", image: photo("puri"), inquiry: "Puri tour" },
    { name: "Koraput", description: "Ask about a journey through Koraput's hills and valleys.", image: photo("koraput"), inquiry: "Koraput tour" }
  ],
  ecoRetreatTours: [
    { name: "Konark", description: "Ask about an Eco Retreat stay near Konark.", image: photo("konarkWheel"), inquiry: "Konark Eco Retreat" },
    { name: "Sonapur", description: "Plan a coastal retreat at Sonapur.", image: photo("gopalpur"), inquiry: "Sonapur Eco Retreat" },
    { name: "Talamali", description: "Explore a nature-focused stay around Talamali.", image: photo("sunabeda"), inquiry: "Talamali Eco Retreat" },
    { name: "Kolab", description: "Ask about a retreat near the Kolab reservoir.", image: photo("kolab"), inquiry: "Kolab Eco Retreat" },
    { name: "Kusumbandha", description: "Plan a quiet nature break at Kusumbandha.", image: photo("similipal"), inquiry: "Kusumbandha Eco Retreat" },
    { name: "Satkosia", description: "Explore the river and forest landscapes around Satkosia.", image: photo("satkosia"), inquiry: "Satkosia Eco Retreat" },
    { name: "Daringbadi", description: "Ask about a hill retreat in Daringbadi.", image: photo("daringbadi"), inquiry: "Daringbadi Eco Retreat" },
    { name: "Hirakud", description: "Plan a visit to the Hirakud reservoir and surrounding area.", image: photo("hirakud"), inquiry: "Hirakud Eco Retreat" }
  ],
  odishaPackages: [
    { name: "Golden Triangle of Odisha", duration: "3N / 4D", description: "Ask about the Golden Triangle route and package details.", image: photo("konark"), inquiry: "Golden Triangle of Odisha package" },
    { name: "Odisha Tour", duration: "2N / 3D", description: "Share your interests and ask about this Odisha tour.", image: imageUrl("photo-1507525428034-b723cf961d3e"), inquiry: "Odisha Tour package" },
    { name: "Buddhist Tour", duration: "5N / 6D", description: "Ask us for itinerary and travel details for the Buddhist Tour.", image: imageUrl("photo-1544735716-392fe2489ffa"), inquiry: "Buddhist Tour package" },
    { name: "Koraput Tour", duration: "3N / 4D", description: "Plan a Koraput journey around your preferred dates.", image: photo("koraput2"), inquiry: "Koraput Tour package" },
    { name: "Odisha & Vizag", duration: "6N / 7D", description: "Ask about the route and arrangements for Odisha and Vizag.", image: imageUrl("photo-1512343879784-a960bf40e7f2"), inquiry: "Odisha & Vizag package" },
    { name: "Puri & Bhubaneswar", duration: "2N / 3D", description: "Explore this short Odisha tour and ask for package details.", image: photo("puri"), inquiry: "Puri & Bhubaneswar package" },
    { name: "Puri, Konark & Satapada", duration: "5N / 6D", description: "Ask us about the itinerary and travel options for this route.", image: imageUrl("photo-1588416936097-41850ab3d86d"), inquiry: "Puri, Konark & Satapada package" }
  ],
  featuredPackages: [
    { name: "Golden Triangle of Odisha", destination: "Odisha", duration: "3N / 4D", description: "A named Odisha tour package. Ask us for the itinerary and details.", image: photo("konark"), inquiry: "Golden Triangle of Odisha package" },
    { name: "Puri & Bhubaneswar", destination: "Odisha", duration: "2N / 3D", description: "A short Odisha package to discuss around your travel plans.", image: photo("puri"), inquiry: "Puri & Bhubaneswar package" },
    { name: "Koraput Tour", destination: "Odisha", duration: "3N / 4D", description: "Ask about this Koraput route, dates and package details.", image: photo("koraput2"), inquiry: "Koraput Tour package" }
  ],
  services: [
    { name: "Flight Booking", icon: "plane", description: "Ask about flight booking for your domestic or international trip.", image: imageUrl("photo-1488085061387-422e29b40080") },
    { name: "Cruise Booking", icon: "ship", description: "Ask about cruise booking options for your travel dates.", image: imageUrl("photo-1599640842225-85d111c60e6b") },
    { name: "Hotel Booking", icon: "hotel", description: "Share your destination and dates to inquire about hotel bookings.", image: imageUrl("photo-1566073771259-6a8506099945") },
    { name: "Train Booking", icon: "train", description: "Ask about train booking for the route and dates you have in mind.", image: imageUrl("photo-1474487548417-781cb71495f3") },
    { name: "Passport Assistance", icon: "passport", description: "Ask about assistance with passport-related travel service needs.", image: imageUrl("photo-1578894381163-e72c17f2d45f") },
    { name: "Visa Assistance", icon: "document", description: "Ask about visa assistance for your intended destination.", image: imageUrl("photo-1450101499163-c8848c66ca85") }
  ]
};
