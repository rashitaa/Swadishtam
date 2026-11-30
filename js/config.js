/* =====================================================================
   SWADISHTAM — BUSINESS CONFIGURATION (single source of truth)
   Edit this file to change anything on the site. No HTML changes needed.

   SOURCES (checked 26 Nov 2026)
   [SIGN]   Owner-supplied shop photos: name, "Since 2007", categories,
            phones 98103 28024 / 99106 28024, logo, former name
            "New Aggarwal Sweets Corner".
   [ZOMATO] zomato.com/ncr/swadishtam-indirapuram-ghaziabad
            Address "06, Shop GC, Ground Floor, Ahinsa Khand-2, Mall Road",
            phone +91 98103 28024, "Delivery only", 4.1★ (106 delivery
            ratings), cuisines North Indian · Chinese · Rolls · Fast Food.
            Its order page showed NO menu at the time of checking, so the
            prices below could not be cross-checked → flagged below.
   [MAGICPIN] magicpin.in/…/Swadishtam/store/16cab3a  "Verified listing",
            GF 06 G.C. Shopics, hours 9:00 AM – 9:30 PM, 3.7★ (56).
   [INSTA]  instagram.com/swadishtam.india: a post gives +91 9810328024
            and "previously New Aggarwal Sweets", matching the signboard.
   [MENU]   Menu names & prices supplied by the project owner from the
            business's menu listing (Nov 2026).
   [FSSAI]  Licence number supplied by the project owner.
   ===================================================================== */

window.SWADISHTAM = {
  /* DEMO MODE: while the owner's permission is pending, no phone, call or WhatsApp
     action is live, and ordering ends in a clear "demo, nothing placed" step that
     points to the shop's own Zomato page. Set on: false to restore the real contacts. */
  demo: { on: false },

  business: {
    name: "Swadishtam",
    since: 2007,
    formerly: "New Aggarwal Sweets Corner",
    fssai: "22724692000781", // ⚠ verify against the physical licence before publishing
  },

  contact: {
    phones: [
      { display: "98103 28024", tel: "+919810328024" },
      { display: "99106 28024", tel: "+919910628024" },
    ],
    // Orders are sent here. 98103 28024 is the number on Zomato, Instagram
    // and the signboard. ⚠ Confirm with the owner that it is on WhatsApp.
    whatsapp: "919810328024",
  },

  location: {
    line1: "GF 06, G.C. Shopics, Mall Road",
    line2: "Ahinsa Khand 2, Indirapuram",
    city: "Ghaziabad, UP 201014",
    mapsQuery: "Swadishtam, GF 06, G.C. Shopics, Mall Road, Ahinsa Khand 2, Indirapuram, Ghaziabad 201014",
    // pin of the Google Maps listing ("SAWADISHTAM SWEETS", Shop No. 6, G.C. Shopics), checked 27 Nov 2026
    lat: 28.64184, lng: 77.3834603,
    googleUrl: "https://maps.google.com/?cid=17753296924849792370",
  },

  // ⚠ Listings disagree: magicpin 9:00–21:30, Google/Justdial 8:00–22:00.
  hours: { open: "09:00", close: "21:30", days: [0, 1, 2, 3, 4, 5, 6], verified: false },

  social: [
    { id: "instagram", label: "Instagram", handle: "@swadishtam.india", url: "https://www.instagram.com/swadishtam.india/" },
    { id: "zomato", label: "Zomato", handle: "Order on Zomato", url: "https://www.zomato.com/ncr/swadishtam-indirapuram-ghaziabad" },
    { id: "magicpin", label: "magicpin", handle: "Find us on magicpin", url: "https://magicpin.in/Ghaziabad/Ahinsa-Khand-2/Restaurant/Swadishtam/store/16cab3a/" },
  ],

  /* Delivery: leave unknowns as null. They are never invented on the site.
     areas: e.g. ["Ahinsa Khand 1", "Ahinsa Khand 2"]; null = not published
     fee / minOrder: numbers in ₹ once the owner confirms them            */
  delivery: { areas: null, fee: null, minOrder: null },

  /* -------------------------------------------------------------------
     MENU — [MENU] prices. ⚠ Not yet cross-checked with live Zomato menu.
     img: optional photo or cutout path (assets/images/menu/…)
     ------------------------------------------------------------------- */
  // hi = Hindi name shown beside the English one · img = cutout shown in the section header
  categories: [
    { id: "quick",   label: "Quick bites",   hi: "झटपट",        img: "assets/images/food/samosa-board-560.webp" },
    { id: "main",    label: "North Indian mains", hi: "उत्तर भारतीय" },
    { id: "breads",  label: "Indian breads", hi: "रोटी · नान" },
    { id: "thalis",  label: "Thalis & mini meals", hi: "थाली" },
    { id: "rice",    label: "Rice & raita",  hi: "चावल · रायता" },
    { id: "fried-rice", label: "Fried rice", hi: "फ्राइड राइस", brand: "Chinese Hut" },
    { id: "noodles", label: "Noodles",       hi: "नूडल्स", brand: "Chinese Hut" },
    { id: "rolls",   label: "Roomali rolls", hi: "रोल", brand: "Tandoori Junction" },
    { id: "tikka",   label: "Paneer tikka",  hi: "पनीर टिक्का", brand: "Tandoori Junction" },
  ],

  menu: [
    { id: "aloo-samosa", cat: "quick", name: "Aloo Samosa (1 Piece)", price: 19, desc: "Served with chutney, subject to availability." },

    { id: "special-malai-kofta", cat: "main", name: "Special Malai Kofta", price: 235 },
    { id: "matar-paneer", cat: "main", name: "Matar Paneer", price: 195 },
    { id: "tawa-paneer", cat: "main", name: "Tawa Paneer", price: 195 },
    { id: "dal-makhani", cat: "main", name: "Dal Makhani", price: 140 },
    { id: "shahi-paneer", cat: "main", name: "Shahi Paneer", price: 180 },
    { id: "aloo-jeera", cat: "main", name: "Aloo Jeera (500 mL)", price: 180 },
    { id: "paneer-butter-masala", cat: "main", name: "Paneer Butter Masala", price: 210 },
    { id: "paneer-do-pyaaza", cat: "main", name: "Paneer Do Pyaaza", price: 210 },
    { id: "matar-mushroom", cat: "main", name: "Matar Mushroom", price: 195 },
    { id: "kashmiri-dum-aloo", cat: "main", name: "Kashmiri Dum Aloo", price: 210 },
    { id: "kadhai-paneer", cat: "main", name: "Kadhai Paneer", price: 210 },
    { id: "tawa-chaap", cat: "main", name: "Tawa Chaap", price: 150 },
    { id: "kadhai-chaap", cat: "main", name: "Kadhai Chaap", price: 195 },

    { id: "plain-tandoori-roti", cat: "breads", name: "Plain Tandoori Roti", price: 20 },
    { id: "butter-roti", cat: "breads", name: "Butter Roti", price: 23 },
    { id: "butter-naan", cat: "breads", name: "Butter Naan", price: 45 },
    { id: "laccha-paratha", cat: "breads", name: "Laccha Paratha", price: 45 },
    { id: "aloo-naan", cat: "breads", name: "Aloo Naan", price: 55 },
    { id: "garlic-naan", cat: "breads", name: "Garlic Naan", price: 60 },
    { id: "chur-chur-naan", cat: "breads", name: "Chur Chur Naan", price: 65 },
    { id: "stuffed-mix-veg-naan", cat: "breads", name: "Stuffed Mix Veg Naan", price: 55 },
    { id: "stuffed-paneer-naan", cat: "breads", name: "Stuffed Paneer Naan", price: 60 },
    { id: "onion-missi-roti", cat: "breads", name: "Onion Missi Roti", price: 55 },
    { id: "rumali-roti", cat: "breads", name: "Rumali Roti", price: 15 },

    { id: "dal-makhani-rice", cat: "thalis", name: "Dal Makhani Rice", price: 169 },
    { id: "shahi-paneer-rice", cat: "thalis", name: "Shahi Paneer with Rice", price: 179 },
    { id: "butter-naan-thali", cat: "thalis", name: "Butter Naan Thali", price: 169, desc: "Dal Makhani + Shahi Paneer + 1 Butter Naan + Onion Salad + Green Chutney." },
    { id: "laccha-paratha-thali", cat: "thalis", name: "Laccha Paratha Thali", price: 169, desc: "Dal Makhani + Shahi Paneer + 1 Laccha Paratha + Onion Salad + Green Chutney." },
    { id: "aloo-naan-thali", cat: "thalis", name: "Aloo Naan Thali", price: 189, desc: "Dal Makhani + Shahi Paneer + 1 Aloo Naan + Onion Salad + Green Chutney." },
    { id: "missi-roti-thali", cat: "thalis", name: "Missi Roti Thali", price: 179, desc: "Dal Makhani + Shahi Paneer + 1 Missi Roti + Onion Salad + Green Chutney." },
    { id: "paneer-naan-thali", cat: "thalis", name: "Paneer Naan Thali", price: 199, desc: "Dal Makhani + Shahi Paneer + 1 Paneer Naan + Onion Salad + Green Chutney." },
    { id: "mixed-naan-thali", cat: "thalis", name: "Mixed Naan Thali", price: 199, desc: "Dal Makhani + Shahi Paneer + 1 Mixed Naan + Onion Salad + Green Chutney." },
    { id: "special-corporate-thali", cat: "thalis", name: "Special Corporate Thali", price: 235, options: { label: "Bread", choices: ["Butter Naan", "Laccha Paratha"] }, desc: "Dal Makhani + Shahi Paneer + 1 Butter Naan/Laccha Paratha + Boondi Raita + Jeera Rice + Papad + Onion Salad + Green Chutney." },

    { id: "mix-raita", cat: "rice", name: "Mix Raita", price: 140 },
    { id: "plain-rice", cat: "rice", name: "Plain Rice", price: 140 },
    { id: "veg-pulao", cat: "rice", name: "Veg Pulao", price: 220 },
    { id: "jeera-rice", cat: "rice", name: "Jeera Rice", price: 160 },

    { id: "veg-fried-rice", cat: "fried-rice", name: "Veg Fried Rice", price: 95 },
    { id: "chilli-garlic-fried-rice", cat: "fried-rice", name: "Chilli Garlic Fried Rice", price: 125 },
    { id: "paneer-fried-rice", cat: "fried-rice", name: "Paneer Fried Rice", price: 125 },

    { id: "street-style-noodles", cat: "noodles", name: "Street Style Noodles", price: 70 },
    { id: "chilli-garlic-noodles", cat: "noodles", name: "Chilli Garlic Noodles", price: 95 },
    { id: "paneer-noodles", cat: "noodles", name: "Paneer Noodles", price: 125 },
    { id: "singapuri-noodles", cat: "noodles", name: "Singapuri Noodles", price: 125 },
    { id: "hakka-noodles", cat: "noodles", name: "Hakka Noodles", price: 125 },
    { id: "butter-garlic-noodles", cat: "noodles", name: "Butter Garlic Noodles", price: 135 },

    { id: "malai-paneer-tikka-roll", cat: "rolls", name: "Malai Paneer Tikka Roll", price: 220 },
    { id: "pudina-paneer-tikka-roll", cat: "rolls", name: "Pudina Paneer Tikka Roll", price: 195 },
    { id: "achari-paneer-tikka-roll", cat: "rolls", name: "Achari Paneer Tikka Roll", price: 195 },
    { id: "paneer-tikka-roll", cat: "rolls", name: "Paneer Tikka Roll", price: 195 },
    { id: "afghani-chaap-roll", cat: "rolls", name: "Afghani Chaap Roll", price: 165 },
    { id: "malai-chaap-roll", cat: "rolls", name: "Malai Chaap Roll", price: 165 },
    { id: "achari-chaap-roll", cat: "rolls", name: "Achari Chaap Roll", price: 140 },
    { id: "masala-chaap-roll", cat: "rolls", name: "Masala Chaap Roll", price: 125 },

    { id: "afghani-paneer-tikka", cat: "tikka", name: "Afghani Paneer Tikka", price: 220 },
    { id: "achari-paneer-tikka", cat: "tikka", name: "Achari Paneer Tikka", price: 195 },
  ],

  /* Category plates (the full-screen switcher). Images are illustrative stock
     cutouts (see assets/images/food/SOURCES.md), not photos of Swadishtam's food. */
  slides: [
    { en: "Namkeen", hi: "नमकीन", tone: "#c4562c", desc: "Samosa and savoury snacks from the front counter.", jump: "quick", cta: "See quick bites",
      img: "assets/images/food/samosa-board-1100.webp", alt: "Samosas on a wooden board with onion rings and green chillies", w: 831, h: 730 },
    { en: "North Indian", hi: "उत्तर भारतीय", tone: "#7a6a2c", desc: "Paneer curries, dal makhani, breads and thalis.", jump: "main", cta: "See mains & thalis",
      img: "assets/images/food/paneer-curry-kadai-1100.webp", alt: "A paneer curry in a brass-handled kadai", w: 1100, h: 671 },
    { en: "Chinese", hi: "चाइनीज़", tone: "#33515e", desc: "Chinese Hut: noodles and fried rice, from street-style to butter garlic.", jump: "noodles", cta: "See noodles & rice",
      img: "assets/images/food/veg-noodles-plate-1100.webp", alt: "Vegetable noodles on a white plate", w: 1100, h: 829 },
    { en: "Tandoori", hi: "तंदूरी", tone: "#7d3326", desc: "Tandoori Junction: paneer tikka starters and roomali rolls.", jump: "tikka", cta: "See tikka & rolls",
      img: "assets/images/food/paneer-tikka-skewers-1100.webp", alt: "Skewers of paneer tikka with onion and capsicum", w: 1100, h: 919 },
  ],

  /* Ratings exactly as shown on each platform when checked on 27 Nov 2026.
     ⚠ These change over time: update the numbers (and `checked`) before each submission. */
  ratings: {
    checked: "27 Nov 2026",
    list: [
      { id: "google",   name: "Google Maps", score: 4.0, count: 121, unit: "reviews", url: "https://maps.google.com/?cid=17753296924849792370" },
      { id: "zomato",   name: "Zomato",      score: 4.1, count: 106, unit: "delivery ratings", url: "https://www.zomato.com/ncr/swadishtam-indirapuram-ghaziabad/reviews" },
      { id: "magicpin", name: "magicpin",    score: 3.7, count: 56,  unit: "ratings", url: "https://magicpin.in/Ghaziabad/Ahinsa-Khand-2/Restaurant/Swadishtam/store/16cab3a/" },
    ],
    // Google's own "mentioned in N reviews" topics for the listing
    mentions: [["Samosa", 10], ["Kalakand", 3], ["Patisa", 3], ["North Indian food", 3], ["Quality sweets", 3], ["Ghewar", 2], ["Jalebi", 2], ["Rasmalai", 2], ["Jammu chocolate", 2]],
  },

  /* Real Google reviews of this shop. Only short excerpts are quoted, word for word;
     names are shortened to first name + initial. Items are the ones each reviewer named. */
  reviews: [
    { name: "Vaibhav G.", stars: 5, when: "3 years ago", source: "Google review",
      quote: "One of the best sweet shops in the area.",
      items: [["Kalakand", "must try"], ["Patisa", "must try"], ["Ghewar", "must try"], ["Malai roll", "must try"], ["Chur Chur Naan Thali", "5/5"]] },
    { name: "Balaji S.", stars: 5, when: "7 years ago", source: "Google review",
      quote: "Their desserts have staple unmatched Indian flavours, wickedly irresistible!",
      items: [["Indian desserts", "loved"]] },
    { name: "Neema J.", stars: 4, when: "3 months ago", source: "Google review",
      quote: "The staff is cordial. Quality of packed item is nice",
      items: [["Staff", "cordial"], ["Packed items", "nice"]] },
  ],

  /* Gift boxes in the mithai deck: Swadishtam's own photos, cut out from the originals. */
  mithaiBoxes: [
    { name: "Kaju katli", note: "Silver-leaf diamonds, packed in rows", src: "assets/images/food/box-kaju-katli-1000.webp", srcSm: "assets/images/food/box-kaju-katli-600.webp", w: 994, h: 851 },
    { name: "Mewa bites", note: "Individually wrapped dry-fruit sweets", src: "assets/images/food/box-mewa-bites-1200.webp", srcSm: "assets/images/food/box-mewa-bites-700.webp", w: 1200, h: 773 },
    { name: "Dry-fruit baklava", note: "Rolls and nests topped with nuts", src: "assets/images/food/box-baklava-1200.webp", srcSm: "assets/images/food/box-baklava-700.webp", w: 1200, h: 795 },
  ],

};
