export interface PropertyItem {
  slug: string;
  name: string;
  location: string;
  cityTag: string;
  townshipSlug: string;
  developer: string;
  type: "Condominium" | "House & Lot" | "Commercial";
  status: "Pre-selling" | "Ready for Occupancy" | "Newly Launched";
  badge: string;
  unitsRange: string;
  areaRange: string;
  highlight: string;
  startingPrice: string;
  startingPriceValue: number;
  description: string;
  overviewParagraphs: string[];
  locationSummary: string;
  image: string;
  catalogImage: string;
  heroImage: string;
  summaryImage: string;
  reviewImage: string;
  confirmImage: string;
  amenities: { icon: string; name: string }[];
}

export interface TownshipItem {
  slug: string;
  name: string;
  location: string;
  region: "Metro Manila" | "Luzon" | "Visayas" | "Mindanao";
  subtitle: string;
  description: string;
  address: string;
  communityType: string;
  lifestyleTag: string;
  residencesCount: string;
  image: string;
  dashboardImage: string;
  bentoImage: string;
  heroImage: string;
  heroOverlayImage: string;
  aboutText: string;
  collection: {
    tier: string;
    name: string;
    description: string;
    propertySlug: string;
    image: string;
  }[];
}

export interface UnitItem {
  id: string;
  floor: string;
  type: "Studio" | "1 Bedroom" | "2 Bedroom";
  areaSqm: number;
  priceDisplay: string;
  priceNumeric: number;
  orientation: string;
  status: "Available" | "Sold";
}

export const PROPERTIES: PropertyItem[] = [
  {
    slug: "the-florence",
    name: "The Florence",
    location: "McKinley West · Taguig City",
    cityTag: "Taguig City",
    townshipSlug: "mckinley-west",
    developer: "Megaworld Premier",
    type: "Condominium",
    status: "Ready for Occupancy",
    badge: "Featured",
    unitsRange: "1–3 BR",
    areaRange: "40–95 sqm",
    highlight: "Pool",
    startingPrice: "₱9.8M",
    startingPriceValue: 9.8,
    description:
      "A refined urban residence designed around contemporary living, convenience, and the energy of a vibrant township.",
    overviewParagraphs: [
      "The Florence offers a thoughtfully planned residential environment within a connected urban community. Residents have access to lifestyle amenities, dining, retail, offices, and transportation options nearby.",
      "Choose from a range of residences designed for individuals, couples, and growing families.",
    ],
    locationSummary:
      "Strategically located within a master-planned township with access to business districts, lifestyle destinations, retail, and major transport routes.",
    image: "/assets/001f05be9a132270.png",
    catalogImage: "/assets/c940ffc6ce169f3f.png",
    heroImage: "/assets/844241f3d7828b37.png",
    summaryImage: "/assets/9b26aec2201e946a.png",
    reviewImage: "/assets/23860cfa433e4491.png",
    confirmImage: "/assets/2afeedf0971022bd.png",
    amenities: [
      { icon: "◇", name: "Swimming Pool" },
      { icon: "◫", name: "Fitness Center" },
      { icon: "◇", name: "Function Room" },
      { icon: "⌂", name: "Residents' Lounge" },
      { icon: "♧", name: "Landscaped Areas" },
      { icon: "◉", name: "24/7 Security" },
    ],
  },
  {
    slug: "arcovia-city",
    name: "ArcoVia City",
    location: "Pasig City",
    cityTag: "Pasig City",
    townshipSlug: "arcovia-city",
    developer: "Megaworld Corporation",
    type: "Condominium",
    status: "Pre-selling",
    badge: "Pre-selling",
    unitsRange: "1–3 BR",
    areaRange: "35–88 sqm",
    highlight: "Amenity Deck",
    startingPrice: "₱8.9M",
    startingPriceValue: 8.9,
    description:
      "A vibrant integrated community combining residences, offices, retail, dining, and entertainment.",
    overviewParagraphs: [
      "ArcoVia City brings together modern residential towers, green open parks, and bustling lifestyle destinations along the C-5 corridor.",
      "Thoughtfully proportioned condominium layouts make everyday urban living effortless.",
    ],
    locationSummary:
      "Positioned along C-5 Road in Pasig City with seamless connectivity to Ortigas, BGC, and major Metro Manila thoroughfares.",
    image: "/assets/9f0745c6286a1480.png",
    catalogImage: "/assets/7ebf66a08d490570.png",
    heroImage: "/assets/844241f3d7828b37.png",
    summaryImage: "/assets/9b26aec2201e946a.png",
    reviewImage: "/assets/23860cfa433e4491.png",
    confirmImage: "/assets/2afeedf0971022bd.png",
    amenities: [
      { icon: "◇", name: "Swimming Pool" },
      { icon: "◫", name: "Fitness Center" },
      { icon: "◇", name: "Function Room" },
      { icon: "⌂", name: "Residents' Lounge" },
      { icon: "♧", name: "Landscaped Areas" },
      { icon: "◉", name: "24/7 Security" },
    ],
  },
  {
    slug: "eastwood-global-plaza",
    name: "Eastwood Global Plaza",
    location: "Quezon City",
    cityTag: "Quezon City",
    townshipSlug: "eastwood-city",
    developer: "Megaworld Corporation",
    type: "Condominium",
    status: "Newly Launched",
    badge: "New Launch",
    unitsRange: "Studio–3 BR",
    areaRange: "28–120 sqm",
    highlight: "City View",
    startingPrice: "₱7.2M",
    startingPriceValue: 7.2,
    description:
      "An elevated residential tower inside Megaworld's pioneering live-work-play township in Quezon City.",
    overviewParagraphs: [
      "Eastwood Global Plaza places residents steps away from corporate hubs, Eastwood Mall, and vibrant dining plazas.",
      "Designed with panoramic city views and dedicated lifestyle floors.",
    ],
    locationSummary:
      "Located in Eastwood City, Quezon City with direct access to E. Rodriguez Jr. Avenue (C-5).",
    image: "/assets/42a29ac796f1dec5.png",
    catalogImage: "/assets/92e87c5b8cfebae3.png",
    heroImage: "/assets/844241f3d7828b37.png",
    summaryImage: "/assets/9b26aec2201e946a.png",
    reviewImage: "/assets/23860cfa433e4491.png",
    confirmImage: "/assets/2afeedf0971022bd.png",
    amenities: [
      { icon: "◇", name: "Swimming Pool" },
      { icon: "◫", name: "Fitness Center" },
      { icon: "◇", name: "Function Room" },
      { icon: "⌂", name: "Residents' Lounge" },
      { icon: "♧", name: "Landscaped Areas" },
      { icon: "◉", name: "24/7 Security" },
    ],
  },
  {
    slug: "maple-grove",
    name: "Maple Grove Park Village",
    location: "General Trias, Cavite",
    cityTag: "Cavite",
    townshipSlug: "maple-grove",
    developer: "Megaworld Corporation",
    type: "House & Lot",
    status: "Pre-selling",
    badge: "Featured",
    unitsRange: "2–4 BR",
    areaRange: "80–180 sqm",
    highlight: "Green Space",
    startingPrice: "₱11.5M",
    startingPriceValue: 11.5,
    description:
      "A modern residential community within Maple Grove, surrounded by parks and lifestyle destinations.",
    overviewParagraphs: [
      "Maple Grove Park Village offers expansive residential lots and contemporary homes framed by tree-lined avenues and pocket parks.",
      "Ideal for families seeking breathing room with direct access to Cavite's emerging business district.",
    ],
    locationSummary:
      "Set within Maple Grove in General Trias, Cavite, minutes from CAVITEX and major southern Luzon gateways.",
    image: "/assets/001f05be9a132270.png",
    catalogImage: "/assets/bc4a3a6691978051.png",
    heroImage: "/assets/844241f3d7828b37.png",
    summaryImage: "/assets/9b26aec2201e946a.png",
    reviewImage: "/assets/23860cfa433e4491.png",
    confirmImage: "/assets/2afeedf0971022bd.png",
    amenities: [
      { icon: "◇", name: "Swimming Pool" },
      { icon: "◫", name: "Clubhouse" },
      { icon: "◇", name: "Function Hall" },
      { icon: "⌂", name: "Residents' Lounge" },
      { icon: "♧", name: "Tree-Lined Parks" },
      { icon: "◉", name: "24/7 Security" },
    ],
  },
  {
    slug: "forbes-town-residences",
    name: "Forbes Town Residences",
    location: "Taguig City",
    cityTag: "Taguig City",
    townshipSlug: "forbes-town",
    developer: "Megaworld Premier",
    type: "Condominium",
    status: "Ready for Occupancy",
    badge: "Ready for Occupancy",
    unitsRange: "1–3 BR",
    areaRange: "48–150 sqm",
    highlight: "Premium",
    startingPrice: "₱14.2M",
    startingPriceValue: 14.2,
    description:
      "Luxury residences overlooking Burgos Circle and Manila Golf Club in the heart of Bonifacio Global City.",
    overviewParagraphs: [
      "Forbes Town Residences pairs cosmopolitan convenience with quiet residential privacy right beside BGC's premier dining promenade.",
      "Move-in ready units feature generous living areas and private balconies.",
    ],
    locationSummary:
      "Situated in Forbes Town, Bonifacio Global City, Taguig with direct pedestrian access to Burgos Circle.",
    image: "/assets/42a29ac796f1dec5.png",
    catalogImage: "/assets/bb5a8d5762847405.png",
    heroImage: "/assets/844241f3d7828b37.png",
    summaryImage: "/assets/9b26aec2201e946a.png",
    reviewImage: "/assets/23860cfa433e4491.png",
    confirmImage: "/assets/2afeedf0971022bd.png",
    amenities: [
      { icon: "◇", name: "Swimming Pool" },
      { icon: "◫", name: "Fitness Center" },
      { icon: "◇", name: "Function Room" },
      { icon: "⌂", name: "Private Lounge" },
      { icon: "♧", name: "Golf View Deck" },
      { icon: "◉", name: "24/7 Concierge" },
    ],
  },
  {
    slug: "the-upper-east",
    name: "The Upper East",
    location: "Iloilo City",
    cityTag: "Iloilo City",
    townshipSlug: "mckinley-west",
    developer: "Megaworld Corporation",
    type: "Condominium",
    status: "Pre-selling",
    badge: "Featured",
    unitsRange: "1–2 BR",
    areaRange: "32–72 sqm",
    highlight: "Township",
    startingPrice: "₱6.4M",
    startingPriceValue: 6.4,
    description:
      "A contemporary township residence inspired by New York's Upper East Side.",
    overviewParagraphs: [
      "The Upper East introduces modern condominium living integrated with commercial strips, lifestyle parks, and office hubs.",
      "Thoughtfully crafted suites suited for both end-users and long-term investors.",
    ],
    locationSummary:
      "Located in a master-planned regional growth district with convenient airport and city-center access.",
    image: "/assets/fae884e2af3e7667.png",
    catalogImage: "/assets/b0847ab33f806051.png",
    heroImage: "/assets/844241f3d7828b37.png",
    summaryImage: "/assets/9b26aec2201e946a.png",
    reviewImage: "/assets/23860cfa433e4491.png",
    confirmImage: "/assets/2afeedf0971022bd.png",
    amenities: [
      { icon: "◇", name: "Swimming Pool" },
      { icon: "◫", name: "Fitness Center" },
      { icon: "◇", name: "Function Room" },
      { icon: "⌂", name: "Residents' Lounge" },
      { icon: "♧", name: "Landscaped Areas" },
      { icon: "◉", name: "24/7 Security" },
    ],
  },
  {
    slug: "arden-botanical-village",
    name: "Arden Botanical Village",
    location: "Trece Martires, Cavite",
    cityTag: "Trece Martires, Cavite",
    townshipSlug: "maple-grove",
    developer: "Megaworld Corporation",
    type: "House & Lot",
    status: "Pre-selling",
    badge: "Featured",
    unitsRange: "2–4 BR",
    areaRange: "90–210 sqm",
    highlight: "Botanical Estate",
    startingPrice: "₱10.4M",
    startingPriceValue: 10.4,
    description:
      "A nature-oriented residential destination within the Arden Botanical Estate township.",
    overviewParagraphs: [
      "Arden Botanical Village celebrates sustainable living surrounded by curated flower gardens, organic trails, and tranquil waterways.",
      "Spacious residential enclaves built for multi-generational living.",
    ],
    locationSummary:
      "Nestled in Trece Martires, Cavite along Governor's Drive with quick links to Tagaytay and Metro Manila.",
    image: "/assets/fae884e2af3e7667.png",
    catalogImage: "/assets/bc4a3a6691978051.png",
    heroImage: "/assets/844241f3d7828b37.png",
    summaryImage: "/assets/9b26aec2201e946a.png",
    reviewImage: "/assets/23860cfa433e4491.png",
    confirmImage: "/assets/2afeedf0971022bd.png",
    amenities: [
      { icon: "◇", name: "Swimming Pool" },
      { icon: "◫", name: "Fitness Pavilion" },
      { icon: "◇", name: "Garden Hall" },
      { icon: "⌂", name: "Residents' Lounge" },
      { icon: "♧", name: "Botanical Gardens" },
      { icon: "◉", name: "24/7 Security" },
    ],
  },
];

export const TOWNSHIPS: TownshipItem[] = [
  {
    slug: "mckinley-west",
    name: "McKinley West",
    location: "Taguig City · Metro Manila",
    region: "Metro Manila",
    subtitle: "TAGUIG CITY · METRO MANILA",
    description:
      "A distinguished mixed-use community inspired by European architecture, with residences, offices and lifestyle destinations.",
    address: "West McKinley Road · Fort Bonifacio",
    communityType: "Mixed-Use",
    lifestyleTag: "Live · Work · Play",
    residencesCount: "6 Communities",
    image: "/assets/cdca06db4d59ee39.png",
    dashboardImage: "/assets/d383e4bf03f9e88e.png",
    bentoImage: "/assets/1e2efb9bebe024b6.png",
    heroImage: "/assets/15c7ff781054698c.png",
    heroOverlayImage: "/assets/c934728ef123d829.png",
    aboutText:
      "McKinley West brings together the convenience of city living with a carefully planned environment. From elegant residential towers to offices, dining destinations and retail spaces, everything is designed to be within reach.",
    collection: [
      {
        tier: "LUXURY RESIDENCE",
        name: "The Florence",
        description: "European-inspired residences at the heart of McKinley West.",
        propertySlug: "the-florence",
        image: "/assets/905694b35ce350ce.png",
      },
      {
        tier: "PREMIUM RESIDENCE",
        name: "Uptown Ritz",
        description: "Contemporary residences designed around elevated city living.",
        propertySlug: "the-florence",
        image: "/assets/905694b35ce350ce.png",
      },
      {
        tier: "URBAN RESIDENCE",
        name: "The Venice",
        description: "A lifestyle residence inspired by the character of Venice.",
        propertySlug: "the-florence",
        image: "/assets/905694b35ce350ce.png",
      },
    ],
  },
  {
    slug: "uptown-bonifacio",
    name: "Uptown Bonifacio",
    location: "Bonifacio Global City",
    region: "Metro Manila",
    subtitle: "BONIFACIO GLOBAL CITY",
    description: "Elevated urban living in the heart of BGC.",
    address: "9th Avenue · Bonifacio Global City",
    communityType: "Cosmopolitan Township",
    lifestyleTag: "Live · Work · Play",
    residencesCount: "5 Communities",
    image: "/assets/4e71311f6bbf0fe0.png",
    dashboardImage: "/assets/86e405064a779d20.png",
    bentoImage: "/assets/0a21c4ca4299c2b7.png",
    heroImage: "/assets/15c7ff781054698c.png",
    heroOverlayImage: "/assets/c934728ef123d829.png",
    aboutText:
      "Uptown Bonifacio pairs flagship residential towers with Uptown Mall, international schools, and multinational headquarters in northern BGC.",
    collection: [
      {
        tier: "LUXURY RESIDENCE",
        name: "The Florence",
        description: "European-inspired residences minutes from Uptown Bonifacio.",
        propertySlug: "the-florence",
        image: "/assets/905694b35ce350ce.png",
      },
      {
        tier: "PREMIUM RESIDENCE",
        name: "Uptown Ritz",
        description: "All-suite residences across Uptown Parade.",
        propertySlug: "forbes-town-residences",
        image: "/assets/905694b35ce350ce.png",
      },
      {
        tier: "URBAN RESIDENCE",
        name: "One Uptown Residence",
        description: "Architectural icon with sky gardens and wellness decks.",
        propertySlug: "the-florence",
        image: "/assets/905694b35ce350ce.png",
      },
    ],
  },
  {
    slug: "newport-city",
    name: "Newport City",
    location: "Pasay City",
    region: "Metro Manila",
    subtitle: "PASAY CITY",
    description: "A vibrant resort and entertainment destination.",
    address: "Newport Boulevard · Pasay City",
    communityType: "Integrated Resort Township",
    lifestyleTag: "Live · Work · Play",
    residencesCount: "4 Communities",
    image: "/assets/ffa5b5aa13cc633a.png",
    dashboardImage: "/assets/c320b45a00f631db.png",
    bentoImage: "/assets/0a21c4ca4299c2b7.png",
    heroImage: "/assets/15c7ff781054698c.png",
    heroOverlayImage: "/assets/c934728ef123d829.png",
    aboutText:
      "Newport City blends world-class hospitality, theater, dining, and low-density residential clusters directly across NAIA Terminal 3.",
    collection: [
      {
        tier: "LUXURY RESIDENCE",
        name: "The Florence",
        description: "Refined urban living connected via Skyway to Newport City.",
        propertySlug: "the-florence",
        image: "/assets/905694b35ce350ce.png",
      },
      {
        tier: "PREMIUM RESIDENCE",
        name: "Montecito",
        description: "Resort-inspired residential clusters near Newport Mall.",
        propertySlug: "arcovia-city",
        image: "/assets/905694b35ce350ce.png",
      },
      {
        tier: "URBAN RESIDENCE",
        name: "101 Newport Boulevard",
        description: "Modern suites steps from international transit.",
        propertySlug: "eastwood-global-plaza",
        image: "/assets/905694b35ce350ce.png",
      },
    ],
  },
  {
    slug: "eastwood-city",
    name: "Eastwood City",
    location: "Quezon City",
    region: "Metro Manila",
    subtitle: "QUEZON CITY",
    description:
      "An integrated urban community bringing together residences, offices, dining, shopping and entertainment.",
    address: "E. Rodriguez Jr. Avenue · Quezon City",
    communityType: "Live-Work-Play Pioneer",
    lifestyleTag: "Live · Work · Play",
    residencesCount: "8 Communities",
    image: "/assets/cdca06db4d59ee39.png",
    dashboardImage: "/assets/d383e4bf03f9e88e.png",
    bentoImage: "/assets/0a21c4ca4299c2b7.png",
    heroImage: "/assets/15c7ff781054698c.png",
    heroOverlayImage: "/assets/c934728ef123d829.png",
    aboutText:
      "Eastwood City is the Philippines' pioneering live-work-play township, uniting residential towers, commercial malls, and 24/7 dining.",
    collection: [
      {
        tier: "LUXURY RESIDENCE",
        name: "Eastwood Global Plaza",
        description: "Elevated city living in the center of Eastwood.",
        propertySlug: "eastwood-global-plaza",
        image: "/assets/905694b35ce350ce.png",
      },
      {
        tier: "PREMIUM RESIDENCE",
        name: "One Eastwood Avenue",
        description: "Twin residential towers overlooking Eastwood Central Park.",
        propertySlug: "eastwood-global-plaza",
        image: "/assets/905694b35ce350ce.png",
      },
      {
        tier: "URBAN RESIDENCE",
        name: "Eastwood Le Grand",
        description: "Contemporary lofts and suites near Eastwood Mall.",
        propertySlug: "arcovia-city",
        image: "/assets/905694b35ce350ce.png",
      },
    ],
  },
  {
    slug: "arcovia-city",
    name: "ArcoVia City",
    location: "Pasig City",
    region: "Metro Manila",
    subtitle: "PASIG CITY",
    description: "A vibrant lifestyle destination along C-5.",
    address: "E. Rodriguez Jr. Avenue (C-5) · Pasig City",
    communityType: "Green Urban Township",
    lifestyleTag: "Live · Work · Play",
    residencesCount: "3 Communities",
    image: "/assets/4e71311f6bbf0fe0.png",
    dashboardImage: "/assets/c320b45a00f631db.png",
    bentoImage: "/assets/0a21c4ca4299c2b7.png",
    heroImage: "/assets/15c7ff781054698c.png",
    heroOverlayImage: "/assets/c934728ef123d829.png",
    aboutText:
      "ArcoVia City features expansive landscaped open spaces, bike-friendly boulevards, and iconic lifestyle architecture along C-5.",
    collection: [
      {
        tier: "PRE-SELLING RESIDENCE",
        name: "ArcoVia City",
        description: "Integrated residences framed by parks and dining.",
        propertySlug: "arcovia-city",
        image: "/assets/905694b35ce350ce.png",
      },
      {
        tier: "PREMIUM RESIDENCE",
        name: "18 Avenue de Triomphe",
        description: "Refined living overlooking ArcoVia Parade.",
        propertySlug: "arcovia-city",
        image: "/assets/905694b35ce350ce.png",
      },
      {
        tier: "URBAN RESIDENCE",
        name: "ArcoVia Palazzo",
        description: "Boutique residential towers with resort amenity decks.",
        propertySlug: "the-florence",
        image: "/assets/905694b35ce350ce.png",
      },
    ],
  },
  {
    slug: "forbes-town",
    name: "Forbes Town",
    location: "Taguig City",
    region: "Metro Manila",
    subtitle: "TAGUIG CITY",
    description: "A premium destination for dining, leisure and urban living.",
    address: "Burgos Circle · Bonifacio Global City",
    communityType: "Luxury Lifestyle Township",
    lifestyleTag: "Live · Work · Play",
    residencesCount: "4 Communities",
    image: "/assets/ffa5b5aa13cc633a.png",
    dashboardImage: "/assets/86e405064a779d20.png",
    bentoImage: "/assets/0a21c4ca4299c2b7.png",
    heroImage: "/assets/15c7ff781054698c.png",
    heroOverlayImage: "/assets/c934728ef123d829.png",
    aboutText:
      "Forbes Town centers around Burgos Circle, combining luxury residences with specialty restaurants and panoramic golf views.",
    collection: [
      {
        tier: "LUXURY RESIDENCE",
        name: "Forbes Town Residences",
        description: "Premier ready-for-occupancy suites in BGC.",
        propertySlug: "forbes-town-residences",
        image: "/assets/905694b35ce350ce.png",
      },
      {
        tier: "PREMIUM RESIDENCE",
        name: "8 Forbestown Road",
        description: "Iconic residential tower facing Manila Golf Club.",
        propertySlug: "forbes-town-residences",
        image: "/assets/905694b35ce350ce.png",
      },
      {
        tier: "URBAN RESIDENCE",
        name: "The Florence",
        description: "Quiet European-inspired enclave nearby in McKinley West.",
        propertySlug: "the-florence",
        image: "/assets/905694b35ce350ce.png",
      },
    ],
  },
  {
    slug: "southwoods-city",
    name: "Southwoods City",
    location: "Laguna · Cavite",
    region: "Luzon",
    subtitle: "LAGUNA · CAVITE",
    description: "Green spaces and modern city living beyond Metro Manila.",
    address: "Southwoods Exit · Biñan & Carmona",
    communityType: "Regional Growth Township",
    lifestyleTag: "Live · Work · Play",
    residencesCount: "5 Communities",
    image: "/assets/0a21c4ca4299c2b7.png",
    dashboardImage: "/assets/f31326a9a1ee294f.png",
    bentoImage: "/assets/0a21c4ca4299c2b7.png",
    heroImage: "/assets/15c7ff781054698c.png",
    heroOverlayImage: "/assets/c934728ef123d829.png",
    aboutText:
      "Southwoods City anchors southern Luzon with Southwoods Mall, championship golf courses, and serene residential communities.",
    collection: [
      {
        tier: "RESIDENTIAL VILLAGE",
        name: "Maple Grove Park Village",
        description: "Spacious modern homes surrounded by lush greenery.",
        propertySlug: "maple-grove",
        image: "/assets/905694b35ce350ce.png",
      },
      {
        tier: "BOTANICAL ESTATE",
        name: "Arden Botanical Village",
        description: "Nature-oriented residential destination in Cavite.",
        propertySlug: "arden-botanical-village",
        image: "/assets/905694b35ce350ce.png",
      },
      {
        tier: "URBAN RESIDENCE",
        name: "Holland Park",
        description: "Mid-rise residential suites in Southwoods City.",
        propertySlug: "the-florence",
        image: "/assets/905694b35ce350ce.png",
      },
    ],
  },
  {
    slug: "maple-grove",
    name: "Maple Grove",
    location: "General Trias, Cavite",
    region: "Luzon",
    subtitle: "CAVITE",
    description: "A modern eco-lifestyle township in Cavite.",
    address: "Antero Soriano Highway · General Trias, Cavite",
    communityType: "Green Business Township",
    lifestyleTag: "Live · Work · Play",
    residencesCount: "4 Communities",
    image: "/assets/f31326a9a1ee294f.png",
    dashboardImage: "/assets/f31326a9a1ee294f.png",
    bentoImage: "/assets/0a21c4ca4299c2b7.png",
    heroImage: "/assets/15c7ff781054698c.png",
    heroOverlayImage: "/assets/c934728ef123d829.png",
    aboutText:
      "Maple Grove is Cavite's modern central business and lifestyle district featuring sustainable architecture and lush green parks.",
    collection: [
      {
        tier: "RESIDENTIAL VILLAGE",
        name: "Maple Grove Park Village",
        description: "Modern residential community surrounded by parks.",
        propertySlug: "maple-grove",
        image: "/assets/905694b35ce350ce.png",
      },
      {
        tier: "BOTANICAL ESTATE",
        name: "Arden Botanical Village",
        description: "Nature-oriented living in Cavite.",
        propertySlug: "arden-botanical-village",
        image: "/assets/905694b35ce350ce.png",
      },
      {
        tier: "URBAN RESIDENCE",
        name: "The Verdin",
        description: "Boutique residential condominium in Maple Grove.",
        propertySlug: "the-florence",
        image: "/assets/905694b35ce350ce.png",
      },
    ],
  },
];

export const FLOORS = ["05", "06", "07", "08", "09", "10", "11", "12"] as const;

export const FLOOR_08_UNITS: UnitItem[] = [
  { id: "08-01", floor: "08", type: "1 Bedroom", areaSqm: 42, priceDisplay: "₱9.8M", priceNumeric: 9800000, orientation: "Garden View", status: "Available" },
  { id: "08-02", floor: "08", type: "1 Bedroom", areaSqm: 45, priceDisplay: "₱10.1M", priceNumeric: 10100000, orientation: "City View", status: "Available" },
  { id: "08-03", floor: "08", type: "2 Bedroom", areaSqm: 68, priceDisplay: "₱13.6M", priceNumeric: 13600000, orientation: "City View", status: "Available" },
  { id: "08-04", floor: "08", type: "1 Bedroom", areaSqm: 44, priceDisplay: "₱9.9M", priceNumeric: 9900000, orientation: "Courtyard", status: "Available" },
  { id: "08-05", floor: "08", type: "2 Bedroom", areaSqm: 70, priceDisplay: "SOLD", priceNumeric: 14000000, orientation: "City View", status: "Sold" },
  { id: "08-06", floor: "08", type: "2 Bedroom", areaSqm: 66, priceDisplay: "₱13.2M", priceNumeric: 13200000, orientation: "Pool View", status: "Available" },
  { id: "08-07", floor: "08", type: "Studio", areaSqm: 32, priceDisplay: "₱7.9M", priceNumeric: 7900000, orientation: "East Wing", status: "Available" },
  { id: "08-08", floor: "08", type: "1 Bedroom", areaSqm: 43, priceDisplay: "SOLD", priceNumeric: 9850000, orientation: "City View", status: "Sold" },
  { id: "08-09", floor: "08", type: "1 Bedroom", areaSqm: 46, priceDisplay: "₱10.2M", priceNumeric: 10200000, orientation: "Garden View", status: "Available" },
  { id: "08-10", floor: "08", type: "2 Bedroom", areaSqm: 72, priceDisplay: "₱14.1M", priceNumeric: 14100000, orientation: "Corner Suite", status: "Available" },
  { id: "08-11", floor: "08", type: "1 Bedroom", areaSqm: 45, priceDisplay: "₱10.1M", priceNumeric: 10100000, orientation: "Pool View", status: "Available" },
  { id: "08-12", floor: "08", type: "2 Bedroom", areaSqm: 69, priceDisplay: "SOLD", priceNumeric: 13800000, orientation: "Corner Suite", status: "Sold" },
];

export function getUnitsForFloor(floor: string): UnitItem[] {
  if (floor === "08") return FLOOR_08_UNITS;
  const floorOffset = (parseInt(floor, 10) - 8) * 0.15;
  return FLOOR_08_UNITS.map((unit, idx) => {
    const suffix = String(idx + 1).padStart(2, "0");
    const adjustedMillions = Math.max(
      7.4,
      Math.round((unit.priceNumeric / 1_000_000 + floorOffset) * 10) / 10
    );
    const isSold = (idx + parseInt(floor, 10)) % 5 === 0;
    return {
      ...unit,
      id: `${floor}-${suffix}`,
      floor,
      status: isSold ? "Sold" : "Available",
      priceNumeric: Math.round(adjustedMillions * 1_000_000),
      priceDisplay: isSold ? "SOLD" : `₱${adjustedMillions.toFixed(1)}M`,
    };
  });
}

export function formatPeso(amount: number): string {
  return `₱${Math.round(amount).toLocaleString("en-US")}`;
}
