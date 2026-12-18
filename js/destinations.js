// ========================================
// 01. DESTINATION AND SERVICE CONTENT
// ========================================
const imageUrl = (photoId, width = 900) => `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=${width}&q=84`;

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
    { name: "Odisha packages", tag: "Closer to home", href: "holidays.html#odisha", image: imageUrl("photo-1582510003544-4d00b7f74220", 700) },
    { name: "Corporate tours", tag: "Travel together", href: "holidays.html#corporate", image: imageUrl("photo-1542744173-8e7e53415bb0", 700) },
    { name: "Honeymoon tours", tag: "A journey for two", href: "holidays.html#honeymoon", image: imageUrl("photo-1519046904884-53103b34b206", 700) }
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
    { name: "Kashmir", description: "Explore a Himalayan holiday shaped around your dates and interests.", image: imageUrl("photo-1598091383021-15ddea10925d"), inquiry: "Kashmir tour" },
    { name: "Kullu-Manali", description: "Plan a mountain escape and ask about available travel arrangements.", image: imageUrl("photo-1506905925346-21bda4d32df4"), inquiry: "Kullu-Manali tour" },
    { name: "Rajasthan", description: "Ask about a journey through Rajasthan's cities and landscapes.", image: imageUrl("photo-1477587458883-47145ed94245"), inquiry: "Rajasthan tour" },
    { name: "Meghalaya", description: "Make time for green hills and a change of pace in Meghalaya.", image: imageUrl("photo-1470071459604-3b5ec3a7fe05"), inquiry: "Meghalaya tour" },
    { name: "Darjeeling-Gangtok", description: "Discuss a hill-station itinerary across Darjeeling and Gangtok.", image: imageUrl("photo-1469474968028-56623f02e42e"), inquiry: "Darjeeling-Gangtok tour" },
    { name: "Goa", description: "Plan a break by the coast with time for your preferred experiences.", image: imageUrl("photo-1519046904884-53103b34b206"), inquiry: "Goa tour" },
    { name: "Kerala", description: "Ask about a Kerala itinerary for your travel dates and group.", image: imageUrl("photo-1602216056096-3b40cc0c9944"), inquiry: "Kerala tour" },
    { name: "Gujarat", description: "Share the places you hope to see on a trip through Gujarat.", image: imageUrl("photo-1588416936097-41850ab3d86d"), inquiry: "Gujarat tour" }
  ],
  internationalTours: [
    { name: "Dubai", description: "Ask about a city holiday and travel options for your dates.", image: imageUrl("photo-1512453979798-5ea266f8880c"), inquiry: "Dubai tour" },
    { name: "Singapore", description: "Plan a city break around your interests and preferred pace.", image: imageUrl("photo-1525625293386-3f8f99389edd"), inquiry: "Singapore tour" },
    { name: "Maldives", description: "Ask about an island escape and package details.", image: imageUrl("photo-1514282401047-d79a71a590e8"), inquiry: "Maldives tour" },
    { name: "Mauritius", description: "Start planning a tropical island holiday for your group.", image: imageUrl("photo-1507525428034-b723cf961d3e"), inquiry: "Mauritius tour" },
    { name: "Thailand", description: "Tell us what you would like from a Thailand holiday.", image: imageUrl("photo-1528181304800-259b08848526"), inquiry: "Thailand tour" },
    { name: "Vietnam", description: "Ask about travel options for a journey through Vietnam.", image: imageUrl("photo-1528127269322-539801943592"), inquiry: "Vietnam tour" },
    { name: "Spain", description: "Share your dates and ask about a trip to Spain.", image: imageUrl("photo-1516483638261-f4dbaf036963"), inquiry: "Spain tour" },
    { name: "Italy", description: "Plan an Italian holiday around the places you hope to see.", image: imageUrl("photo-1523906834658-6e24ef2386f9"), inquiry: "Italy tour" },
    { name: "Switzerland", description: "Ask about an alpine holiday for your preferred dates.", image: imageUrl("photo-1470770841072-f978cf4d019e"), inquiry: "Switzerland tour" }
  ],
  odishaPackages: [
    { name: "Golden Triangle of Odisha", duration: "3N / 4D", description: "Ask about the Golden Triangle route and package details.", image: imageUrl("photo-1582510003544-4d00b7f74220"), inquiry: "Golden Triangle of Odisha package" },
    { name: "Odisha Tour", duration: "2N / 3D", description: "Share your interests and ask about this Odisha tour.", image: imageUrl("photo-1507525428034-b723cf961d3e"), inquiry: "Odisha Tour package" },
    { name: "Buddhist Tour", duration: "5N / 6D", description: "Ask us for itinerary and travel details for the Buddhist Tour.", image: imageUrl("photo-1544735716-392fe2489ffa"), inquiry: "Buddhist Tour package" },
    { name: "Koraput Tour", duration: "3N / 4D", description: "Plan a Koraput journey around your preferred dates.", image: imageUrl("photo-1470071459604-3b5ec3a7fe05"), inquiry: "Koraput Tour package" },
    { name: "Odisha & Vizag", duration: "6N / 7D", description: "Ask about the route and arrangements for Odisha and Vizag.", image: imageUrl("photo-1512343879784-a960bf40e7f2"), inquiry: "Odisha & Vizag package" },
    { name: "Puri & Bhubaneswar", duration: "2N / 3D", description: "Explore this short Odisha tour and ask for package details.", image: imageUrl("photo-1519046904884-53103b34b206"), inquiry: "Puri & Bhubaneswar package" },
    { name: "Puri, Konark & Satapada", duration: "5N / 6D", description: "Ask us about the itinerary and travel options for this route.", image: imageUrl("photo-1588416936097-41850ab3d86d"), inquiry: "Puri, Konark & Satapada package" }
  ],
  featuredPackages: [
    { name: "Golden Triangle of Odisha", destination: "Odisha", duration: "3N / 4D", description: "A named Odisha tour package. Ask us for the itinerary and details.", image: imageUrl("photo-1582510003544-4d00b7f74220"), inquiry: "Golden Triangle of Odisha package" },
    { name: "Puri & Bhubaneswar", destination: "Odisha", duration: "2N / 3D", description: "A short Odisha package to discuss around your travel plans.", image: imageUrl("photo-1519046904884-53103b34b206"), inquiry: "Puri & Bhubaneswar package" },
    { name: "Koraput Tour", destination: "Odisha", duration: "3N / 4D", description: "Ask about this Koraput route, dates and package details.", image: imageUrl("photo-1470071459604-3b5ec3a7fe05"), inquiry: "Koraput Tour package" }
  ],
  services: [
    { name: "Tour & Travels", icon: "compass", description: "Travel planning and arrangements for individual and group journeys.", image: imageUrl("photo-1503220317375-aaad61436b1b") },
    { name: "Passport Service", icon: "passport", description: "Ask about assistance with passport-related travel service needs.", image: imageUrl("photo-1578894381163-e72c17f2d45f") },
    { name: "Hotel Booking", icon: "hotel", description: "Share your destination and dates to inquire about hotel bookings.", image: imageUrl("photo-1566073771259-6a8506099945") },
    { name: "International Packages", icon: "globe", description: "Explore international package options for your planned journey.", image: imageUrl("photo-1523906834658-6e24ef2386f9") },
    { name: "Domestic Packages", icon: "map", description: "Ask about holiday packages across destinations in India.", image: imageUrl("photo-1501785888041-af3ef285b470") },
    { name: "MICE Group", icon: "group", description: "Discuss travel arrangements for meetings, incentives, conferences and groups.", image: imageUrl("photo-1521737604893-d14cc237f11d") },
    { name: "Study Tours", icon: "study", description: "Share your group and destination details for a study tour inquiry.", image: imageUrl("photo-1523240795612-9a054b0db644") },
    { name: "Corporate Conferences", icon: "briefcase", description: "Ask about travel arrangements for corporate conferences.", image: imageUrl("photo-1542744173-8e7e53415bb0") },
    { name: "Cruise Booking", icon: "ship", description: "Ask about cruise booking options for your travel dates.", image: imageUrl("photo-1599640842225-85d111c60e6b") },
    { name: "Car Rental", icon: "car", description: "Share the route and dates for a car rental inquiry.", image: imageUrl("photo-1503376780353-7e6692767b70") },
    { name: "Flight Booking", icon: "plane", description: "Ask about flight booking for your domestic or international trip.", image: imageUrl("photo-1488085061387-422e29b40080") },
    { name: "Visa Service", icon: "document", description: "Ask about visa-related service for your intended destination.", image: imageUrl("photo-1450101499163-c8848c66ca85") }
  ]
};
