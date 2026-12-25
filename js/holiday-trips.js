// holiday-trips.js: every trip shown on holidays.html.
// Content comes from the client's previous website, with spelling and layout cleaned up.
//
// PRICES: every rate with priceType "demo" is a placeholder, not a real price.
// To add a real price: change `price`, then change priceType to "final".
// When every price is final, set showDemoLabel to false.
//
// status "itinerary" = full day-by-day plan. status "enquiry" = no plan available yet.
// image null = a correct photo of that place still has to be added.

(() => {
  const P = "assets/images/places/";
  const U = (id) => `assets/images/stock/${id.replace("photo-", "")}-900.jpg`;
  const day = (title, text, stay = "") => ({ title, text, stay });
  const demo = (price, unit = "per person") => ({ price, unit, priceType: "demo" });

  // Eco Retreat stays share the same shape. `highlights` lets the search and the details panel use the place names.
  const ecoRetreat = (item) => ({ category: "eco-retreat", status: "enquiry", ...demo(5500, "per night"), highlights: item.places.map(([name]) => name), ...item });

  const CAR_INCLUDES = ["Accommodation in your chosen hotel category", "Breakfast", "Sightseeing as per the itinerary", "Transport by car as per the itinerary", "Interstate taxes, permits, parking, tolls and fuel"];
  const CAR_EXCLUDES = ["Air and train fares", "Meals not mentioned in the itinerary", "Monument entry fees", "Tips to the driver", "Anything not listed in the inclusions"];
  const INTL_EXCLUDES = ["Photo and video charges", "Beverages", "Tips and gratuities", "Personal expenses", "Services not included in the itinerary", "Domestic fares within India"];

  const trips = [
    /* ---------- ODISHA ---------- */
    {
      id: "golden-triangle", category: "odisha", status: "itinerary", name: "Golden Triangle of Odisha", nights: 3, days: 4, ...demo(10500),
      image: P + "konark.jpg", tags: ["heritage", "family"],
      route: ["Bhubaneswar", "Konark", "Puri"],
      summary: "Bhubaneswar's temples and caves, the Konark Sun Temple and Puri in four days.",
      highlights: ["Lingaraj and Mukteswar temples", "Khandagiri and Udayagiri caves", "Konark Sun Temple", "Puri beach", "Raghurajpur artisan village"],
      itinerary: [
        day("Arrival at Bhubaneswar", "Meet our representative at Bhubaneswar airport and transfer to the hotel. Later, a half-day visit to the Tribal Museum and the rock-cut Jain caves of Khandagiri and Udayagiri.", "Bhubaneswar"),
        day("Bhubaneswar sightseeing", "After breakfast, visit the Lingaraj, Parsurameswar, Mukteswar and Rajarani temples. Mukteswar is known as the gem of Odisha architecture. After lunch, visit Nandankanan Zoo, known for its white tiger safari and botanical garden.", "Bhubaneswar"),
        day("Bhubaneswar – Konark – Puri", "Drive to Puri, stopping at the Dhauli Peace Pagoda, the applique village of Pipli and the Konark Sun Temple. In the evening, visit the Jagannath Temple or relax on Puri's golden beach.", "Puri"),
        day("Puri – Raghurajpur – Bhubaneswar, departure", "Drive back to Bhubaneswar with a stop at the artisan village of Raghurajpur, then transfer to the airport or railway station.")
      ],
      notes: ["Entry to the Jagannath Temple is restricted to Hindus.", "Nandankanan Zoo is closed on Mondays."]
    },
    {
      id: "odisha-tour-3-days", category: "odisha", status: "itinerary", name: "Odisha Tour – Short Break", nights: 2, days: 3, ...demo(7500),
      image: P + "bhubaneswar.jpg", tags: ["heritage", "short-break"],
      route: ["Konark", "Puri", "Bhubaneswar"],
      summary: "One night in Puri and one in Bhubaneswar, with Konark on the way.",
      highlights: ["Dhauligiri", "Chandrabhaga beach", "Konark Sun Temple", "Jagannath Temple", "Nandankanan Zoo"],
      itinerary: [
        day("Bhubaneswar – Konark – Puri", "On arrival, take the marine drive towards Puri, visiting Dhauligiri, Chandrabhaga beach, Ramchandi temple and the 12th-century Sun Temple at Konark. In the evening, visit the Jagannath and Gundicha temples and Puri beach.", "Puri"),
        day("Puri – Bhubaneswar", "After breakfast, visit Pipli and Raghurajpur, then Bhubaneswar's Lingaraj and Mukteswar temples. After lunch, visit the Khandagiri and Udayagiri rock-cut caves.", "Bhubaneswar"),
        day("Nandankanan Zoo and departure", "After breakfast, visit Nandankanan Zoo, known for its white tiger safari and botanical garden, then transfer to Bhubaneswar airport.")
      ],
      notes: ["Entry to the Jagannath Temple is restricted to Hindus.", "Nandankanan Zoo is closed on Mondays."]
    },
    {
      id: "odisha-tour-5-days", category: "odisha", status: "itinerary", name: "Odisha Tour with Chilika", nights: 4, days: 5, ...demo(14000),
      image: P + "puri-beach-sunrise.jpg", tags: ["heritage", "nature", "family"],
      route: ["Bhubaneswar", "Puri", "Konark", "Chilika"],
      summary: "Temples, caves, craft villages and a dolphin-spotting boat ride on Chilika Lake.",
      highlights: ["Chausathi Yogini Temple", "Dhauli rock edicts", "Konark Sun Temple", "Irrawaddy dolphins at Chilika", "Raghurajpur Pattachitra village"],
      itinerary: [
        day("Bhubaneswar city tour", "Reach Bhubaneswar and check in. After lunch, visit the Parsurameswar, Mukteswar, Rajarani and Lingaraj temples.", "Bhubaneswar"),
        day("Bhubaneswar – Puri", "Visit the Khandagiri and Udayagiri caves, whose sculptures show the life of the period. Drive to Puri with stops at the Chausathi Yogini Temple, the Dhauli rock edicts and Pipli artisan village. Evening free for shopping and the beach.", "Puri"),
        day("Puri – Konark – Puri", "Visit the Jagannath Temple, then the Konark Sun Temple in the second half of the day. Return through the Chhaitana stone-carving village and Chandrabhaga beach.", "Puri"),
        day("Puri – Chilika Lake", "Take a boat ride on Chilika, a vast brackish-water lake, to look for Irrawaddy dolphins near the sea mouth. On the way back, visit the Alarnath Temple and Raghurajpur Pattachitra village.", "Puri"),
        day("Departure from Bhubaneswar", "After breakfast, check out and transfer to the airport or railway station at Bhubaneswar.")
      ],
      notes: ["Entry to the Jagannath Temple is restricted to Hindus."]
    },
    {
      id: "puri-konark-satapada", category: "odisha", status: "itinerary", name: "Puri, Konark & Satapada", nights: 5, days: 6, ...demo(16500),
      image: P + "chilika-satapada.jpg", tags: ["heritage", "nature", "family"],
      route: ["Puri", "Konark", "Satapada", "Bhubaneswar"],
      summary: "An unhurried stay in Puri with day trips to Konark and Chilika, ending in Bhubaneswar.",
      highlights: ["Puri's local temples", "Konark Sun Temple", "Chandrabhaga beach", "Dolphins at Satapada", "Pipli and Raghurajpur crafts"],
      itinerary: [
        day("Bhubaneswar – Puri", "Transfer from Bhubaneswar railway station or airport to Puri. After lunch, visit the Gundicha Temple, Puri Mata Matha, Lokanath Temple, Sonar Gouranga Temple and Bedi Hanuman Temple. In the evening, visit the Jagannath Temple or relax on the beach.", "Puri"),
        day("Puri – Konark – Puri", "After breakfast, visit the UNESCO-listed Sun Temple at Konark, with stops at Ramchandi temple and Chandrabhaga beach.", "Puri"),
        day("Puri – Satapada (Chilika) – Puri", "After temple darshan, leave for Satapada on Chilika Lake, home of the Irrawaddy dolphins, for a full day of sightseeing. Return to Puri and enjoy the beach in the evening.", "Puri"),
        day("Puri – Bhubaneswar", "Drive to Bhubaneswar, visiting Pipli for its applique work, Raghurajpur for Pattachitra painting and the Dhauli Peace Pagoda.", "Bhubaneswar"),
        day("Bhubaneswar sightseeing", "After breakfast, visit Nandankanan. After lunch, see the Khandagiri and Udayagiri caves, and Lingaraj Temple if time permits. Evening shopping at the local market.", "Bhubaneswar"),
        day("Departure", "After breakfast, check out and transfer to Bhubaneswar airport.")
      ],
      notes: ["Entry to the Jagannath Temple is restricted to Hindus.", "Nandankanan is closed on Mondays."]
    },
    {
      id: "buddhist-tour", category: "odisha", status: "itinerary", name: "Buddhist Tour of Odisha", nights: 5, days: 6, ...demo(17500),
      image: P + "buddhist-tour.jpg", tags: ["heritage"],
      route: ["Bhubaneswar", "Dhauli", "Lalitgiri", "Ratnagiri", "Udayagiri", "Langudi"],
      summary: "Odisha's Buddhist monasteries, stupas and excavation sites, based in Bhubaneswar.",
      highlights: ["Dhauli and the Ashokan edicts", "Lalitgiri monastery", "Ratnagiri monastery", "Udayagiri excavations", "Langudi and Kayama hills"],
      itinerary: [
        day("Arrival at Bhubaneswar", "Meet our tour manager and transfer to the hotel.", "Bhubaneswar"),
        day("Bhubaneswar city tour", "A full-day city tour of the temples, including Mukteswar, followed by the Odisha State Museum with its collection of Buddhist sculpture, and the Khandagiri and Udayagiri Jain caves.", "Bhubaneswar"),
        day("Dhauli, Pipli, Konark and Puri", "Visit Dhauli, known for its Ashokan rock edicts and linked to the Kalinga war that turned Ashoka towards Buddhism, and the Peace Pagoda. Continue to Pipli, the Sun Temple at Konark and the Jagannath Temple, then return to Bhubaneswar.", "Bhubaneswar"),
        day("Lalitgiri, Ratnagiri and Udayagiri", "A full-day excursion to Lalitgiri, with its monastery remains, votive stupas and large stupa where relic caskets were found. Continue to Ratnagiri, a large monastery with votive stupas and sculpture, and to the Udayagiri monastery site.", "Bhubaneswar"),
        day("Kayama Hill and Langudi", "A full day at the Kayama Hill Buddhist cave and Langudi hill, where excavation has revealed monastery ruins, stupas and Mahayana sculpture, including the five Dhyani Buddhas.", "Bhubaneswar"),
        day("Departure", "After breakfast, transfer to Bhubaneswar airport or railway station.")
      ],
      notes: ["Entry to the Jagannath Temple is restricted to Hindus."]
    },
    {
      id: "koraput-tour", category: "odisha", status: "itinerary", name: "Koraput Tour", nights: 3, days: 4, ...demo(11000),
      image: P + "koraput-deomali.jpg", tags: ["nature", "tribal"],
      route: ["Koraput", "Nandapur", "Deomali", "Damanjodi", "Gupteswar"],
      summary: "Waterfalls, hill views, temples and tribal heritage around Koraput.",
      highlights: ["Sabara Srikhetra temple", "Kolab reservoir", "Deomali peak", "Rani Duduma waterfall", "Gupteswar temple"],
      itinerary: [
        day("Koraput sightseeing", "Visit Sabara Srikhetra, Jagannath Sagar and the Tribal Museum. After lunch, continue to the Kolab reservoir and dam, and in the evening the Dumuriput Hanuman temple.", "Koraput"),
        day("Nandapur, Rani Duduma, Deomali and Damanjodi", "After breakfast, drive towards Nandapur and the Rani Duduma waterfall, then to Deomali, a peak in the Eastern Ghats. In the evening, visit the tall Hanuman statue and Sai Baba temple at Damanjodi.", "Koraput"),
        day("Punjisil and Gupteswar", "After breakfast, visit the natural water slide at Punjisil waterfall and the Gupteswar temple. Return to the hotel in the evening.", "Koraput"),
        day("Departure", "Check out in the morning, shop at the local market and transfer to the railway station in the evening.")
      ],
      notes: []
    },
    {
      id: "odisha-vizag", category: "odisha", status: "itinerary", name: "Odisha & Vizag", nights: 6, days: 7, ...demo(22500),
      image: P + "araku-valley.jpg", tags: ["heritage", "nature", "family"],
      route: ["Puri", "Chilika", "Konark", "Bhubaneswar", "Visakhapatnam", "Araku Valley"],
      summary: "Puri, Chilika and Bhubaneswar, then the coast and hills around Visakhapatnam.",
      highlights: ["Chilika boat cruise", "Konark Sun Temple", "Araku Valley train journey", "Borra Caves", "Simhachalam temple"],
      itinerary: [
        day("Bhubaneswar – Puri – Raghurajpur", "Transfer from Bhubaneswar airport to Puri. Visit Raghurajpur artisan village, Sakhigopal temple and Siruli Hanuman temple. After lunch, see the Gundicha, Lokanath, Sonar Gouranga and Bedi Hanuman temples. In the evening, visit the Jagannath Temple or relax on the beach.", "Puri"),
        day("Puri – Chilika (Satapada) – Puri", "Early morning darshan, then drive to Satapada on Chilika Lake. A boat cruise of around three hours covers the dolphins, the sea mouth and Red Crab Island. Visit the Alarnath Temple on the route.", "Puri"),
        day("Puri – Konark – Pipli – Bhubaneswar", "Visit Ramchandi temple, Chandrabhaga beach and the Konark Sun Temple. Continue to Bhubaneswar through Pipli, Dhauli, the 64 Yogini Temple, Rajarani Temple and the Khandagiri and Udayagiri caves.", "Bhubaneswar"),
        day("Bhubaneswar sightseeing and onward travel", "Visit the Lingaraj, Parsurameswar and Mukteswar temples. After lunch, visit Nandankanan Zoo, then transfer for the onward journey to Visakhapatnam."),
        day("Visakhapatnam city tour", "Pick-up at Visakhapatnam railway station and hotel check-in. Visit Bheemili, Thotlakonda, Rushikonda, Kailasagiri, the Visakha and Submarine museums, the fishing harbour and RK Beach.", "Visakhapatnam"),
        day("Araku Valley", "Travel to Araku Valley by train through tunnels, bridges and hill scenery. Visit the tribal museum and gardens, Borra Caves, Ananthagiri coffee plantations and the Galikonda viewpoint, then return to Visakhapatnam.", "Visakhapatnam"),
        day("Simhachalam and departure", "After breakfast, visit Tatipudi, Simhachalam and Yarada beach, then transfer to the railway station.")
      ],
      notes: ["Entry to the Jagannath Temple is restricted to Hindus.", "Nandankanan Zoo is closed on Mondays."]
    },
    { id: "puri-bhubaneswar", category: "odisha", status: "enquiry", name: "Puri & Bhubaneswar", nights: 2, days: 3, ...demo(7000), image: P + "puri-temple.jpg", tags: ["heritage", "short-break"], route: ["Puri", "Bhubaneswar"], summary: "A short temple-and-coast trip between Puri and Bhubaneswar." },
    { id: "odisha-wildlife", category: "odisha", status: "enquiry", name: "Odisha Wildlife Tour", nights: 8, days: 9, ...demo(28000), image: P + "odisha-wildlife.jpg", tags: ["nature", "wildlife"], route: ["Odisha"], summary: "A longer trip for forests and wildlife across Odisha." },
    { id: "tribal-tour", category: "odisha", status: "enquiry", name: "Tribal Tour of Odisha", nights: 11, days: 12, ...demo(36000), image: P + "tribal-dongria-kondh.jpg", tags: ["tribal"], route: ["Odisha"], summary: "A longer journey through Odisha's tribal regions." },
    { id: "olive-ridley", category: "odisha", status: "enquiry", name: "Olive Ridley Tour", nights: 5, days: 6, ...demo(18000), image: P + "olive-ridley-hatchlings.jpg", tags: ["nature", "wildlife"], route: ["Odisha coast"], summary: "A coastal trip planned around the Olive Ridley turtles." },
    { id: "jagannath-gangasagar", category: "odisha", status: "enquiry", name: "Jagannath Dham with Gangasagar", nights: 5, days: 6, ...demo(19500), image: P + "jagannath-gangasagar.jpg", tags: ["pilgrimage"], route: ["Puri", "Gangasagar"], summary: "A pilgrimage linking Puri's Jagannath Dham and Gangasagar." },
    { id: "odisha-chhattisgarh", category: "odisha", status: "enquiry", name: "Odisha & Chhattisgarh", nights: 13, days: 14, ...demo(42000), image: P + "odisha-chhattisgarh.jpg", tags: ["nature", "tribal"], route: ["Odisha", "Chhattisgarh"], summary: "A two-week journey across Odisha and neighbouring Chhattisgarh." },

    /* ---------- DOMESTIC ---------- */
    {
      id: "kashmir", category: "domestic", status: "itinerary", name: "Kashmir", nights: 4, days: 5, ...demo(21500),
      image: U("photo-1598091383021-15ddea10925d"), tags: ["mountains", "honeymoon", "family"],
      route: ["Srinagar", "Sonamarg", "Gulmarg"],
      summary: "Srinagar's lake and gardens with day trips to Sonamarg and Gulmarg.",
      highlights: ["Shikara ride", "Thajiwas glacier", "Gulmarg Gondola", "Nishat and Shalimar gardens"],
      itinerary: [
        day("Arrive in Srinagar", "Pick-up at Srinagar airport and a drive of about 35 minutes through the city. Local sightseeing and a shikara ride in the afternoon. Dinner at the hotel or houseboat.", "Srinagar"),
        day("Day trip to Sonamarg", "Drive through hills, forest and streams by way of Kangan, Mammar and Gagangir. At Sonamarg, take a walk or pony ride of around three hours to the Thajiwas glacier, then return to Srinagar.", "Srinagar"),
        day("Day trip to Gulmarg", "Drive to Gulmarg and take the Gondola cable car towards the Apharwat range for views of the valley. Later, an optional pony ride to Strawberry Valley. Dinner at the hotel.", "Srinagar"),
        day("Mughal gardens and shikara ride", "After a late breakfast, visit the Mughal gardens of Nishat and Shalimar, set against the Zabarwan hills, then enjoy a shikara ride of about two hours.", "Srinagar"),
        day("Departure", "After breakfast, transfer to the airport, with a brief shopping stop in the city centre on the way.")
      ],
      inclusions: ["Welcome drink on arrival", "4 breakfasts and 4 dinners", "Vehicle for pick-up, drop and sightseeing", "One complimentary shikara ride", "Driver allowances", "Toll and state taxes"],
      exclusions: ["Air and train fares", "Pony charges", "Gondola cable car tickets", "Optional activities", "Mughal garden entry fees", "Porterage, tips and laundry"],
      notes: []
    },
    {
      id: "leh-ladakh", category: "domestic", status: "itinerary", name: "Leh-Ladakh", nights: 4, days: 5, ...demo(24500),
      image: U("photo-1581793745862-99fde7fa73d2"), tags: ["mountains", "adventure"],
      route: ["Leh", "Pangong Lake"],
      summary: "Time to acclimatise in Leh, then a night by Pangong Lake.",
      highlights: ["Indus–Zanskar Sangam", "Shanti Stupa and Leh Palace", "Chang La pass", "Pangong Lake", "Thiksey monastery"],
      itinerary: [
        day("Arrive in Leh", "Transfer to the hotel and rest for the day to adjust to the altitude (about 3,505 m). An easy stroll to the local market in the late afternoon.", "Leh"),
        day("Leh and Sangam", "A half-day trip to the meeting point of the Indus and Zanskar rivers, visiting Gurudwara Pathar Sahib and the Hall of Fame. Later, visit Shanti Stupa and Leh Palace.", "Leh"),
        day("Leh to Pangong Lake", "Drive to Pangong Lake over the Chang La pass (about 200 km, 6–7 hours). Spend time along the shore, including the spot made famous by the film 3 Idiots.", "Pangong"),
        day("Pangong Lake to Leh", "Drive back to Leh (about 200 km, 6–7 hours) and visit the hilltop Thiksey monastery. If time permits, visit the Rancho school.", "Leh"),
        day("Departure", "Check out and transfer to the airport.")
      ],
      inclusions: ["Accommodation as per the itinerary", "Meal plan", "Pick-up and drop", "Exclusive vehicle for transfers and sightseeing, point to point", "Permit fees and hotel taxes as per the itinerary"],
      exclusions: ["Laundry, calls, tips, drinks and porterage", "Rafting, paragliding, rock climbing and other activities", "Sightseeing or vehicle use beyond the itinerary", "Entrance, parking and guide charges", "Room heater charges", "Costs from landslides, road blocks, strikes or natural calamities", "Fuel or tax increases before departure"],
      notes: ["Rates are for Indian nationals only.", "The vehicle runs point to point and is not at disposal."]
    },
    {
      id: "gangtok-darjeeling", category: "domestic", status: "itinerary", name: "Gangtok & Darjeeling", nights: 5, days: 6, price: 23000, unit: "per person + 5% GST", priceType: "previous-site",
      image: P + "darjeeling-batasia-loop.jpg", tags: ["mountains", "family"],
      route: ["Darjeeling", "Lamahatta", "Gangtok", "Tsomgo Lake"],
      summary: "Tea gardens and Himalayan views in Darjeeling, then Gangtok and Tsomgo Lake.",
      highlights: ["Tiger Hill sunrise (optional)", "Batasia Loop", "Peshok tea gardens", "Tsomgo (Changu) Lake", "Nathula Pass (optional)"],
      itinerary: [
        day("Arrival and transfer to Darjeeling", "Pick-up at Bagdogra airport or NJP railway station and drive to Darjeeling. Evening free to stroll around Mall Road.", "Darjeeling"),
        day("Darjeeling sightseeing", "Visit Tiger Hill (optional, subject to tickets), Ghoom Monastery, Batasia Loop, the War Memorial, Tenzing and Gombu Rocks, the Japanese Temple, Peace Pagoda, a tea garden, the Himalayan Mountaineering Institute and Padmaja Naidu Zoological Park.", "Darjeeling"),
        day("Darjeeling to Gangtok", "Drive to Gangtok through Lamahatta and the Peshok tea gardens, stopping at the garden viewpoint.", "Gangtok"),
        day("Tsomgo Lake and Baba Mandir", "An early start for Tsomgo (Changu) Lake and Baba Mandir, about 48 km and two hours each way. Nathula Pass can be added, subject to permits.", "Gangtok"),
        day("Gangtok sightseeing", "Visit Bakthang Falls, Gonjang Monastery, Tashi Viewpoint, Smriti Park, Ganesh Tok, the Flower Show and the Directorate of Handicrafts and Handloom.", "Gangtok"),
        day("Departure", "After breakfast, drive to Bagdogra airport or NJP station.")
      ],
      inclusions: ["Accommodation", "Meals as mentioned", "Point-to-point transport", "Sightseeing", "Permits and tolls"],
      exclusions: ["Air and train fares", "Nathula Pass visit (extra, per vehicle)", "Room heater charges", "Entry tickets", "Local taxi fares", "Optional activities and safari", "Personal expenses"],
      notes: ["Padmaja Naidu Zoological Park is closed on Thursdays.", "Nathula Pass is closed on Mondays and Tuesdays."]
    },
    {
      id: "kullu-manali", category: "domestic", status: "itinerary", name: "Shimla, Kullu & Manali", nights: 6, days: 7, ...demo(19500),
      image: P + "kullu-manali.jpg", tags: ["mountains", "family"],
      route: ["Delhi", "Shimla", "Manali", "Kullu", "Manikaran"],
      summary: "A Himachal circuit from Delhi through Shimla, Manali, Kullu and Manikaran.",
      highlights: ["Kufri and Jakhu Temple", "Shimla Mall Road", "Solang Valley", "Hadimba Temple", "Manikaran"],
      itinerary: [
        day("Delhi to Shimla", "Pick-up at Delhi airport and drive to Shimla.", "Shimla"),
        day("Shimla sightseeing", "After breakfast, an excursion to Kufri and Jakhu Temple. Evening at Mall Road. Dinner at the hotel.", "Shimla"),
        day("Shimla to Manali", "After breakfast, drive to Manali and check in.", "Manali"),
        day("Manali sightseeing", "Visit Solang Valley, then Hadimba Temple and Vashisht. Evening at Mall Road. Dinner at the hotel.", "Manali"),
        day("Kullu and Manikaran", "A full-day excursion to Kullu and Manikaran.", "Manali"),
        day("Manali to Delhi", "After breakfast, drive back to Delhi. Dinner at the hotel.", "Delhi"),
        day("Departure", "After breakfast, check out and transfer to Delhi airport.")
      ],
      inclusions: ["Accommodation on double sharing", "Breakfast and dinner as per the itinerary", "Transfers and sightseeing by Dzire or similar", "Tolls and parking"],
      exclusions: ["Air fare", "Rohtang Pass charges", "Hotel extras such as telephone and internet", "Photography and video fees", "Entry fees", "Accident insurance", "Tips", "5% GST"],
      notes: []
    },
    {
      id: "rajasthan", category: "domestic", status: "itinerary", name: "Rajasthan", nights: 5, days: 6, ...demo(22000),
      image: U("photo-1477587458883-47145ed94245"), tags: ["heritage", "family"],
      route: ["Jaipur", "Jodhpur", "Udaipur"],
      summary: "Palaces, forts and bazaars from Jaipur to Jodhpur and Udaipur.",
      highlights: ["City Palace and Jantar Mantar", "Amber Fort", "Hawa Mahal", "Sahelion-ki-Bari", "Lake Pichola boat ride"],
      itinerary: [
        day("Arrive in Jaipur", "Check in and relax. In the afternoon, visit the City Palace and museum, Chandra Mahal, Shri Govind Dev Temple and the Jantar Mantar observatory.", "Jaipur"),
        day("Jaipur sightseeing", "Visit Amber Fort, 11 km from Jaipur, with a stop at Hawa Mahal. In the afternoon, walk through the bazaars and see block printing. In the evening, visit the white-marble Laxmi Narayan temple.", "Jaipur"),
        day("Jaipur to Jodhpur", "After breakfast, check out and travel to Jodhpur. Ask us for the sightseeing plan for this day.", "Jodhpur"),
        day("Jodhpur to Udaipur", "Continue to Udaipur and visit Sahelion-ki-Bari, the folk art museum and the City Palace.", "Udaipur"),
        day("Udaipur", "Local sightseeing and shopping, with a boat ride on Lake Pichola in the evening.", "Udaipur"),
        day("Departure", "After breakfast, check out and transfer to the airport.")
      ],
      inclusions: CAR_INCLUDES, exclusions: CAR_EXCLUDES, notes: []
    },
    {
      id: "meghalaya", category: "domestic", status: "itinerary", name: "Meghalaya", nights: 5, days: 6, ...demo(23500),
      image: P + "meghalaya.jpg", tags: ["nature", "adventure"],
      route: ["Guwahati", "Shillong", "Cherrapunjee", "Mawlynnong"],
      summary: "Waterfalls, caves, living root bridges and Shillong's hill views.",
      highlights: ["Umiam Lake", "Nohkalikai Falls", "Mawsmai Cave", "Double Decker Living Root Bridge", "Mawlynnong village"],
      itinerary: [
        day("Guwahati to Shillong", "Drive to Shillong with a stop at Umiam Lake, also known as Barapani, where boat rides are available. Evening free for a walk.", "Shillong"),
        day("Shillong to Cherrapunjee", "After an early breakfast, drive to Cherrapunjee (Sohra). Visit Nohsngithiang Falls, Nohkalikai Falls and Mawsmai Cave.", "Cherrapunjee"),
        day("Double Decker Living Root Bridge", "An early start for a guided trek to the Double Decker Living Root Bridge. The trek takes about five hours. Return to the hotel for a quiet evening.", "Cherrapunjee"),
        day("Cherrapunjee – Mawlynnong – Shillong", "Visit Mawlynnong, a village known for its cleanliness, along with a living root bridge and a balancing boulder. Drive to Shillong in the afternoon.", "Shillong"),
        day("Shillong sightseeing", "Visit the Cathedral, Lady Hydari Park, the orchidarium, Elephant Falls, the golf course and Shillong Peak.", "Shillong"),
        day("Shillong to Guwahati, departure", "Drive to Guwahati. If time allows, visit the Kamakhya temple before the airport or railway station.")
      ],
      notes: ["The root bridge trek is demanding and takes about five hours."]
    },
    {
      id: "kerala", category: "domestic", status: "itinerary", name: "Kerala", nights: 5, days: 6, ...demo(24000),
      image: U("photo-1602216056096-3b40cc0c9944"), tags: ["nature", "honeymoon", "family"],
      route: ["Cochin", "Munnar", "Thekkady", "Alleppey"],
      summary: "Cochin's old quarter, Munnar's tea hills, Thekkady and the Alleppey backwaters.",
      highlights: ["Chinese fishing nets", "Munnar tea plantations", "Mattupetty Dam", "Thekkady spice gardens", "Alleppey backwaters"],
      itinerary: [
        day("Arrive in Cochin", "Check in, then visit the Chinese fishing nets, St Francis Church, the Dutch Palace, Jew Street and the synagogue.", "Cochin"),
        day("Cochin to Munnar", "Drive through tea plantations to Munnar, stopping at Adimali, Cheeyappara and Valara waterfalls, Pallivasal and Attukal waterfalls.", "Munnar"),
        day("Munnar sightseeing", "Visit Mattupetty Dam, Echo Point, Blossom Park and the Pothamedu viewpoint.", "Munnar"),
        day("Munnar to Thekkady", "Check in at Thekkady, an area rich in wildlife. Options include a spice garden visit and Kathakali and Kalaripayattu shows.", "Thekkady"),
        day("Thekkady to Alleppey", "Check in at a backwater resort on Vembanad Lake. The day is at leisure, with Alleppey beach, the Ravi Karunakaran Museum and a coir factory nearby.", "Alleppey"),
        day("Alleppey to Cochin, departure", "Transfer to Cochin airport for the onward journey.")
      ],
      inclusions: ["Hotel accommodation", "Welcome drinks", "Breakfast and dinner", "All meals when staying on a houseboat", "Airport or railway station transfers", "Sightseeing by AC vehicle", "Driver, toll, parking and permit charges"],
      exclusions: ["Air and train tickets", "New Year dinner", "Entry and monument fees", "Laundry, telephone, drinks, tips and porterage", "Accident insurance"],
      notes: []
    },
    {
      id: "gujarat", category: "domestic", status: "itinerary", name: "Gujarat", nights: 4, days: 5, ...demo(18500),
      image: P + "gujarat.jpg", tags: ["pilgrimage", "heritage", "family"],
      route: ["Ahmedabad", "Rajkot", "Somnath", "Porbandar", "Dwarka"],
      summary: "A temple route through Dakor, Somnath, Porbandar and Dwarka.",
      highlights: ["Dakor temple", "Somnath Jyotirlinga", "Gandhi's birthplace, Porbandar", "Dwarkadhish Temple", "Bet Dwarka and Nageshwar"],
      itinerary: [
        day("Ahmedabad – Dakor – Rajkot", "Pick-up at Ahmedabad airport or railway station and drive to Rajkot, visiting the temple at Dakor.", "Rajkot"),
        day("Rajkot to Somnath", "Drive to Somnath and visit the Somnath Mahadev Jyotirlinga temple. In the evening, see the sound and light show.", "Somnath"),
        day("Somnath – Porbandar – Dwarka", "Drive to Dwarka, visiting Mahatma Gandhi's house and the Sudama temple at Porbandar. Later, visit the Dwarkadhish Temple.", "Dwarka"),
        day("Dwarka – Bet Dwarka – Nageshwar – Rajkot", "Visit Bet Dwarka, the Nageshwar Jyotirlinga temple and the Rukmini Mata temple, then drive to Rajkot.", "Rajkot"),
        day("Rajkot to Ahmedabad, departure", "Drive to Ahmedabad. Shopping if time permits, then transfer to the airport or railway station.")
      ],
      inclusions: CAR_INCLUDES, exclusions: CAR_EXCLUDES, notes: []
    },
    { id: "goa", category: "domestic", status: "enquiry", name: "Goa", ...demo(14000), image: P + "goa-palolem.jpg", tags: ["beach", "honeymoon"], route: ["Goa"], summary: "A coastal break with time for beaches, markets and quiet evenings." },
    { id: "andaman", category: "domestic", status: "enquiry", name: "Andaman", ...demo(29000), image: P + "andaman.jpg", tags: ["beach"], route: ["Andaman Islands"], summary: "Clear water, forested islands and long beaches." },
    { id: "lakshadweep", category: "domestic", status: "enquiry", name: "Lakshadweep", ...demo(34000), image: P + "lakshadweep.jpg", tags: ["beach"], route: ["Lakshadweep"], summary: "Quiet coral islands surrounded by clear lagoons." },
    { id: "sikkim", category: "domestic", status: "enquiry", name: "Sikkim", ...demo(22500), image: P + "sikkim.jpg", tags: ["mountains"], route: ["Sikkim"], summary: "Mountain scenery, monasteries and high-altitude lakes." },
    { id: "ooty-mysore", category: "domestic", status: "enquiry", name: "Ooty & Mysore", ...demo(17500), image: P + "ooty.jpg", tags: ["mountains", "family"], route: ["Mysore", "Ooty"], summary: "Mysore's palace city paired with the Nilgiri hills." },
    { id: "visakhapatnam", category: "domestic", status: "enquiry", name: "Visakhapatnam", ...demo(12000), image: P + "visakhapatnam-rk-beach.jpg", tags: ["beach", "family"], route: ["Visakhapatnam"], summary: "Beaches and hill viewpoints on the Andhra coast." },
    { id: "sundarban", category: "domestic", status: "enquiry", name: "Sundarban", ...demo(11500), image: P + "sundarban.jpg", tags: ["nature", "wildlife"], route: ["Sundarban"], summary: "Boat journeys through mangrove waterways." },

    /* ---------- INTERNATIONAL ---------- */
    {
      id: "dubai", category: "international", status: "itinerary", name: "Dubai & Abu Dhabi", nights: 6, days: 7, ...demo(78000),
      image: U("photo-1512453979798-5ea266f8880c"), tags: ["city", "family", "honeymoon"],
      route: ["Dubai", "Abu Dhabi"],
      summary: "City landmarks, a desert safari and a day in Abu Dhabi.",
      highlights: ["Dhow cruise dinner", "Desert safari", "Burj Khalifa 124th floor", "Sheikh Zayed Grand Mosque", "Dubai Frame"],
      itinerary: [
        day("Dubai and dhow cruise", "Check in after lunch. In the evening, enjoy a dhow cruise with dinner.", "Dubai"),
        day("City tour and desert safari", "Drive through the Bur Dubai creek area with photo stops at Burj Al Arab, Palm Island, Atlantis and the Sheikh's Palace. After lunch at an Indian restaurant, leave for a desert safari with dinner.", "Dubai"),
        day("Burj Khalifa and Dubai Aquarium", "Visit the 124th floor of Burj Khalifa, the gold market and Meena Bazaar. After lunch, visit the Dubai Aquarium and Underwater Zoo. Dinner at an Indian restaurant.", "Dubai"),
        day("Abu Dhabi and Ferrari World", "A day trip to Abu Dhabi with a city tour, Ferrari World on Yas Island and the Sheikh Zayed Grand Mosque. Return to Dubai for dinner.", "Dubai"),
        day("Theme park day", "A day for a Dubai theme park, confirmed with you at the time of booking. Evening at leisure and dinner at an Indian restaurant.", "Dubai"),
        day("Snow park and Dubai Frame", "Visit the snow park at Ski Dubai. After lunch, visit the Dubai Frame in Zabeel Park. Dinner at an Indian restaurant.", "Dubai"),
        day("Departure", "After breakfast, check out and transfer to the airport.")
      ],
      notes: []
    },
    {
      id: "singapore", category: "international", status: "itinerary", name: "Singapore", nights: 3, days: 4, ...demo(62000),
      image: U("photo-1525625293386-3f8f99389edd"), tags: ["city", "family", "honeymoon"],
      route: ["Singapore", "Sentosa"],
      summary: "Night Safari, Sentosa and Universal Studios in a compact city break.",
      highlights: ["Panoramic city drive", "Night Safari", "Sentosa Island", "Wings of Time show", "Universal Studios"],
      itinerary: [
        day("City drive and Night Safari", "Meet our representatives at the airport for a half-day panoramic drive, then check in and rest. In the evening, visit the Night Safari. Lunch and dinner at Indian restaurants.", "Singapore"),
        day("Sentosa Island", "After breakfast and lunch at an Indian restaurant, visit Sentosa Island. Dinner at an Indian restaurant.", "Singapore"),
        day("Universal Studios", "A day of rides and shows at Universal Studios in Resorts World Sentosa, with lunch at the park. Dinner at an Indian restaurant.", "Singapore"),
        day("Departure", "After breakfast, check out, enjoy some shopping time and transfer to the airport.")
      ],
      inclusions: ["3 nights' accommodation with breakfast", "3 lunches and 3 dinners, without transfers", "Panoramic city drive", "Night Safari", "Universal Studios", "Sentosa: island admission, one-way cable car, one 4D AdventureLand attraction and Wings of Time (second show)", "Return airport transfers", "Private tours and transfers"],
      exclusions: INTL_EXCLUDES, notes: []
    },
    {
      id: "thailand", category: "international", status: "itinerary", name: "Thailand – Bangkok & Pattaya", nights: 4, days: 5, ...demo(42000),
      image: P + "bangkok.jpg", tags: ["city", "beach", "family", "honeymoon"],
      route: ["Pattaya", "Coral Island", "Bangkok"],
      summary: "Pattaya, Coral Island and Bangkok's temples and Safari World.",
      highlights: ["Alcazar Show", "Coral Island boat trip", "Nong Nooch garden", "Bangkok temple tour", "Safari World and Marine Park"],
      itinerary: [
        day("Bangkok to Pattaya", "Meet our representatives at Don Mueang airport, Bangkok, and transfer to Pattaya. In the evening, watch the Alcazar Show. Dinner at an Indian restaurant.", "Pattaya"),
        day("Coral Island", "After breakfast, a boat trip to Coral Island for beach activities, with lunch on the island. Dinner at an Indian restaurant.", "Pattaya"),
        day("Nong Nooch village", "After breakfast, visit Nong Nooch garden and village, with lunch there. Evening free. Dinner at an Indian restaurant.", "Pattaya"),
        day("Bangkok city tour", "Check out and travel to Bangkok for a city tour including the Golden Buddha and Marble Buddha temples. Lunch and dinner at Indian restaurants.", "Bangkok"),
        day("Safari World and departure", "After breakfast, check out and visit Safari World and Marine Park, then transfer to the airport.")
      ],
      inclusions: ["Private airport and hotel transfers", "Breakfast at the hotel", "Lunches and dinners as per the itinerary", "Alcazar Show", "Coral Island tour with lunch", "Nong Nooch garden", "Safari World and Marine Park with lunch", "Bangkok temple tour"],
      exclusions: INTL_EXCLUDES, notes: []
    },
    {
      id: "mauritius", category: "international", status: "itinerary", name: "Mauritius", nights: 4, days: 5, ...demo(72000),
      image: P + "mauritius.jpg", tags: ["beach"],
      route: ["Ile aux Cerfs", "Port Louis", "Grand Basin", "Chamarel"],
      summary: "A lagoon day at Ile aux Cerfs with tours of the north and south of the island.",
      highlights: ["Speedboat to Ile aux Cerfs", "Port Louis and Caudan Waterfront", "Trou aux Cerfs crater", "Grand Basin", "Chamarel coloured earth"],
      itinerary: [
        day("Arrive in Mauritius", "Meet our representatives and transfer to the hotel. Dinner at an Indian restaurant.", "Mauritius"),
        day("Ile aux Cerfs by speedboat", "Take a speedboat to Ile aux Cerfs, a lagoon island off the east coast, and spend the day at the beach. Water sports are available at your own expense.", "Mauritius"),
        day("North Island tour", "Explore the capital, Port Louis, including the Caudan Waterfront and French colonial buildings. Dinner at an Indian restaurant.", "Mauritius"),
        day("South Island tour", "Visit the Trou aux Cerfs crater, the sacred lake at Grand Basin, and Chamarel for its coloured earth and waterfall. Dinner at an Indian restaurant.", "Mauritius"),
        day("Departure", "After breakfast, transfer to the airport.")
      ],
      inclusions: ["Meet and assist at the airport", "Return airport transfers in an AC vehicle", "4 nights' accommodation with breakfast and dinner", "Full-day tour of Port Louis, Caudan Waterfront, Red Roof Church and Grand Bay", "Full-day Ile aux Cerfs tour with speedboat transfer", "All additional taxes"],
      exclusions: INTL_EXCLUDES, notes: []
    },
    { id: "maldives", category: "international", status: "enquiry", name: "Maldives", ...demo(85000), image: U("photo-1514282401047-d79a71a590e8"), tags: ["beach", "honeymoon"], route: ["Maldives"], summary: "Island stays, clear lagoons and slow days by the ocean." },
    { id: "bali", category: "international", status: "enquiry", name: "Bali", ...demo(55000), image: U("photo-1537996194471-e657df975ab4"), tags: ["beach", "honeymoon"], route: ["Bali"], summary: "Temples, rice terraces and beaches on one island." },
    { id: "phuket", category: "international", status: "enquiry", name: "Phuket", ...demo(46000), image: P + "phuket.jpg", tags: ["beach"], route: ["Phuket"], summary: "Beaches and island trips on Thailand's Andaman coast." },
    { id: "vietnam", category: "international", status: "enquiry", name: "Vietnam", ...demo(58000), image: U("photo-1528127269322-539801943592"), tags: ["nature", "city"], route: ["Vietnam"], summary: "Bays, old towns and lively cities." },
    { id: "japan", category: "international", status: "enquiry", name: "Japan", ...demo(145000), image: U("photo-1493976040374-85c8e12f0c0e"), tags: ["city", "heritage"], route: ["Japan"], summary: "Historic streets, temples and modern cities." },
    { id: "switzerland", category: "international", status: "enquiry", name: "Switzerland", ...demo(165000), image: P + "switzerland.jpg", tags: ["mountains"], route: ["Switzerland"], summary: "Alpine views, lakeside towns and scenic trains." },
    { id: "italy", category: "international", status: "enquiry", name: "Italy", ...demo(150000), image: U("photo-1523906834658-6e24ef2386f9"), tags: ["city", "heritage"], route: ["Italy"], summary: "Art, canals and historic cities." },
    { id: "spain", category: "international", status: "enquiry", name: "Spain", ...demo(148000), image: P + "spain.jpg", tags: ["city", "heritage"], route: ["Spain"], summary: "Architecture, coast and city evenings." },
    { id: "europe", category: "international", status: "enquiry", name: "Europe", ...demo(185000), image: P + "europe.jpg", tags: ["city"], route: ["Multi-country"], summary: "A multi-stop journey built around the countries you choose." },

    /* ---------- ECO RETREATS (demo rate is per night) ----------
       places: what to visit from each retreat, with the distance listed by Odisha Tourism (bookodisha.com).
       photoNote: what the photo shows. */
    ecoRetreat({
      id: "eco-konark", name: "Konark Eco Retreat", route: ["Konark"], district: "Puri", tags: ["nature", "beach"],
      image: P + "eco-konark-beach.jpg", photoNote: "Konark beach",
      summary: "Tented stays on Ramachandi beach, with the Sun Temple a short drive away.",
      places: [["Ramachandi Temple & Beach", "2.8 km"], ["Chandrabhaga Beach", "3.5 km"], ["Konark Sun Temple", "6 km"], ["Jagannath Dham, Puri", "30 km"], ["Raghurajpur Heritage Village", "35 km"]]
    }),
    ecoRetreat({
      id: "eco-sonapur", name: "Sonapur Eco Retreat", route: ["Sonapur"], district: "Ganjam", tags: ["nature", "beach"],
      image: P + "eco-sonapur-bahuda.jpg", photoNote: "Bahuda River",
      summary: "A quiet Blue Flag beach where the Bahuda River meets the Bay of Bengal.",
      places: [["Sonapur Beach", "At the retreat"], ["Gopalpur-on-Sea", "43 km"], ["Tampara Lake", "48 km"], ["Tara Tarini Temple", "61 km"], ["Rushikulya River Mouth", "61 km"], ["Taptapani Hot Springs", "75 km"]]
    }),
    ecoRetreat({
      id: "eco-talamali", name: "Talamali Eco Retreat", route: ["Talamali"], district: "Koraput", tags: ["nature", "mountains"],
      image: P + "eco-talamali-deomali.jpg", photoNote: "Deomali hills",
      summary: "Hill views and cool air in the high country of Koraput, close to Deomali.",
      places: [["Deomali Hill Peak", "12 km"], ["Galigabadar Waterfall", "15 km"], ["Putsil Valley Viewpoint", "18 km"], ["Sabara Srikhetra Temple", "45 km"], ["Duduma Waterfall", "85 km"]]
    }),
    ecoRetreat({
      id: "eco-kolab", name: "Kolab Eco Retreat", route: ["Kolab"], district: "Koraput", tags: ["nature"],
      image: P + "kolab.jpg", photoNote: "Kolab dam and garden",
      summary: "Reservoir views with boating, gardens and Koraput's hills all around.",
      places: [["Kolab Reservoir & Botanical Garden", "At the retreat"], ["Jeypore Royal Palace", "22 km"], ["Sabara Srikhetra Temple", "43 km"], ["Deomali Hill Peak", "52 km"], ["Gupteswar Cave Shrine", "78 km"]]
    }),
    ecoRetreat({
      id: "eco-kusumbandha", name: "Kusumbandha Eco Retreat", route: ["Kusumbandha"], district: "Mayurbhanj", tags: ["nature", "wildlife"],
      image: P + "eco-kusumbandha-palpala.jpg", photoNote: "Palpala River, Similipal",
      summary: "Forest and green valleys beside Similipal, home to tigers and elephants.",
      places: [["Similipal Tiger Reserve", "10 km"], ["Barehipani Waterfall", "55 km"], ["Joranda Waterfall", "60 km"], ["Kichakeswari Temple, Khiching", "65 km"]]
    }),
    ecoRetreat({
      id: "eco-satkosia", name: "Satkosia Eco Retreat", route: ["Satkosia"], district: "Angul", tags: ["nature", "wildlife"],
      image: P + "satkosia.jpg", photoNote: "Mahanadi at Satkosia",
      summary: "The Mahanadi flowing through a deep gorge between forested hills.",
      places: [["Satkosia Gorge Sanctuary", "2 km"], ["Nilamadhab Temple, Kantilo", "50 km"], ["Tikarapada Crocodile Sanctuary", "57 km"], ["Maniabandha Handloom Village", "64 km"], ["Ansupa Lake", "87 km"]]
    }),
    ecoRetreat({
      id: "eco-daringbadi", name: "Daringbadi Eco Retreat", route: ["Daringbadi"], district: "Kandhamal", tags: ["nature", "mountains"],
      image: P + "daringbadi.jpg", photoNote: "Daringbadi hills",
      summary: "Pine forest, coffee gardens and cool hill weather in the Eastern Ghats.",
      places: [["Hill View Park & Nature Park", "450 m"], ["Coffee & Spice Garden", "3 km"], ["Pine Forest", "3 km"], ["Midubanda Waterfall", "17 km"], ["Lovers Point (Ludubanda)", "18 km"], ["Mandasaru Gorge", "29 km"]]
    }),
    ecoRetreat({
      id: "eco-hirakud", name: "Hirakud Eco Retreat", route: ["Hirakud"], district: "Sambalpur", tags: ["nature"],
      image: P + "hirakud.jpg", photoNote: "Hirakud reservoir",
      summary: "Wide reservoir views and sunsets beside one of the longest earthen dams.",
      places: [["Samaleswari Temple, Sambalpur", "17 km"], ["Hirakud Dam", "19 km"], ["Ghanteswari Temple", "31 km"], ["Leaning Temple of Huma", "44 km"], ["Debrigarh Wildlife Sanctuary", "45 km"]]
    })
  ];

  window.HOLIDAY_TRIPS = {
    showDemoLabel: true,
    // Quick filters inside the Odisha section. Each one matches the trips listed.
    odishaPlaces: [
      { name: "Konark", image: P + "konark.jpg", trips: ["golden-triangle", "odisha-tour-3-days", "odisha-tour-5-days", "puri-konark-satapada", "buddhist-tour", "odisha-vizag"], overview: "Home of the 13th-century Sun Temple, built in the form of a giant stone chariot, with Chandrabhaga beach a short drive away." },
      { name: "Chilika", image: P + "chilika-kalijai.jpg", trips: ["odisha-tour-5-days", "puri-konark-satapada", "odisha-vizag"], overview: "A vast brackish-water lake with boat rides, island temples, winter birds and Irrawaddy dolphins near Satapada." },
      { name: "Bhubaneswar", image: P + "bhubaneswar-lingaraj.jpg", trips: ["golden-triangle", "odisha-tour-3-days", "odisha-tour-5-days", "puri-konark-satapada", "buddhist-tour", "odisha-vizag", "puri-bhubaneswar"], overview: "The temple city of Odisha, known for the Lingaraj and Mukteswar temples and the rock-cut Khandagiri and Udayagiri caves." },
      { name: "Puri", image: P + "puri.jpg", trips: ["golden-triangle", "odisha-tour-3-days", "odisha-tour-5-days", "puri-konark-satapada", "buddhist-tour", "odisha-vizag", "puri-bhubaneswar", "jagannath-gangasagar"], overview: "A seaside pilgrim town known for the Jagannath Temple, its golden beach and the craft village of Raghurajpur nearby." },
      { name: "Koraput", image: P + "koraput-temple.jpg", trips: ["koraput-tour"], includes: ["Talamali", "Kolab"], overview: "Green hills, waterfalls and tribal heritage in southern Odisha, with Deomali, Talamali and the Kolab reservoir to explore." },
      { name: "Sundarban", region: "West Bengal", image: P + "sundarban.jpg", overview: "Mangrove forests, tidal creeks and quiet river shores for travellers who enjoy nature." },
      { name: "Sonapur", image: P + "eco-sonapur-bahuda.jpg", overview: "A quiet beach where the Bahuda River meets the Bay of Bengal." },
      { name: "Kusumbandha", image: P + "eco-kusumbandha-palpala.jpg", overview: "Forest and green valleys beside Similipal in Mayurbhanj." },
      { name: "Daringbadi", image: P + "daringbadi.jpg", overview: "Pine forest, coffee gardens and cool hill weather in the Eastern Ghats." },
      { name: "Hirakud", image: P + "hirakud.jpg", overview: "Wide reservoir views and sunsets beside one of the longest earthen dams." },
      { name: "Gopalpur", image: P + "gopalpur.jpg", overview: "A relaxed beach town on the southern coast of Odisha, good for sea air and slow evenings." },
      { name: "Similipal", image: P + "similipal.jpg", overview: "A large forest reserve in Mayurbhanj with waterfalls, hills and wildlife including tigers and elephants." }
    ],
    trips
  };
})();
