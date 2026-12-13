export type AmenityIconKey =
  | "pool"
  | "fitness"
  | "hall"
  | "lounge"
  | "garden"
  | "security";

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
  amenities: { icon: AmenityIconKey; name: string }[];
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
  uuid?: string;
  id: string;
  floor: string;
  type: string;
  areaSqm: number;
  priceDisplay: string;
  priceNumeric: number;
  orientation: string;
  status: "Available" | "Reserved" | "Sold";
}

export interface InventoryGroup {
  id: string;
  prefix: string;
  label: string;
}

export interface FinancingOptions {
  downpaymentPct?: number;
  termYears?: number;
  annualRatePct?: number;
}

export const PROPERTIES: PropertyItem[] = [
  {
    slug: "the-florence",
    name: "The Florence",
    location: "McKinley Hill · Taguig City",
    cityTag: "Taguig City",
    townshipSlug: "mckinley-west",
    developer: "Megaworld Premier",
    type: "Condominium",
    status: "Ready for Occupancy",
    badge: "Featured",
    unitsRange: "1–3 BR",
    areaRange: "40–95 sqm",
    highlight: "Gated Enclave",
    startingPrice: "₱11.2M",
    startingPriceValue: 11.2,
    description:
      "A three-tower gated condominium community adjacent to Venice Grand Canal Mall inside 50-hectare McKinley Hill.",
    overviewParagraphs: [
      "The Florence brings contemporary biophilic living together with direct access to embassies, multinational offices, international schools, and open piazzas in Fort Bonifacio.",
      "Move-in ready residences balance lush courtyard podiums with proximity to C-5 and Bonifacio Global City.",
    ],
    locationSummary:
      "Located in Fort Bonifacio, Taguig City beside McKinley West with rapid links to BGC High Street, C-5, and NAIA Terminal 3.",
    image: "/assets/001f05be9a132270.png",
    catalogImage: "/assets/mw-mckinley-hill.webp",
    heroImage: "/assets/mw-mckinley-hill.webp",
    summaryImage: "/assets/9b26aec2201e946a.png",
    amenities: [
      { icon: "pool", name: "Swimming Pool" },
      { icon: "fitness", name: "Fitness Center" },
      { icon: "pool", name: "Function Hall" },
      { icon: "lounge", name: "Residents' Lounge" },
      { icon: "garden", name: "Biophilic Garden Deck" },
      { icon: "security", name: "24/7 Concierge" },
    ],
  },
  {
    slug: "the-albany",
    name: "The Albany",
    location: "McKinley West · Taguig City",
    cityTag: "Taguig City",
    townshipSlug: "mckinley-west",
    developer: "Megaworld Premier",
    type: "Condominium",
    status: "Pre-selling",
    badge: "64 Exclusive Units",
    unitsRange: "2–3 BR Suites",
    areaRange: "112–210 sqm",
    highlight: "Smart Home",
    startingPrice: "₱28.5M",
    startingPriceValue: 28.5,
    description:
      "An ultra-low-density, 64-unit smart-home luxury residence featuring private elevator lobbies in McKinley West.",
    overviewParagraphs: [
      "Spanning the Kingsley Tower and Yorkshire Villa wings, The Albany delivers expansive two-bedroom balcony suites at 112 sqm and bi-level penthouses overlooking Manila Polo Club.",
      "Every residence integrates keycard elevator access, smart home automation, and European kitchen appointments.",
    ],
    locationSummary:
      "Positioned along Lawton Avenue inside 34.5-hectare McKinley West adjacent to Forbes Park and Manila Polo Club in Fort Bonifacio, Taguig.",
    image: "/assets/mw-the-albany.webp",
    catalogImage: "/assets/mw-the-albany.webp",
    heroImage: "/assets/mw-the-albany.webp",
    summaryImage: "/assets/mw-the-albany.webp",
    amenities: [
      { icon: "pool", name: "Heated Infinity Pool" },
      { icon: "fitness", name: "Private Fitness Studio" },
      { icon: "pool", name: "Spa & Sauna" },
      { icon: "lounge", name: "Keycard Elevator Lobby" },
      { icon: "garden", name: "Cabana Deck" },
      { icon: "security", name: "24/7 Butler Security" },
    ],
  },
  {
    slug: "uptown-modern",
    name: "Uptown Modern",
    location: "Uptown Bonifacio · Taguig City",
    cityTag: "Taguig City",
    townshipSlug: "uptown-bonifacio",
    developer: "Megaworld Corporation",
    type: "Condominium",
    status: "Newly Launched",
    badge: "New Launch",
    unitsRange: "Studio–3 BR",
    areaRange: "38–135 sqm",
    highlight: "Cosmopolitan BGC",
    startingPrice: "₱14.8M",
    startingPriceValue: 14.8,
    description:
      "An all-in-one smart cosmopolitan address along 9th Avenue & 40th Street inside 15.4-hectare Uptown Bonifacio.",
    overviewParagraphs: [
      "Designed for modern BGC dwellers, Uptown Modern integrates wireless smart-home controls, EV charging provision, and expansive co-working lounges.",
      "Steps from Uptown Mall, Uptown Parade, British School Manila, and International School Manila.",
    ],
    locationSummary:
      "Set at the corner of 9th Avenue and 40th Street in Uptown Bonifacio, Fort Bonifacio, Taguig City.",
    image: "/assets/mw-uptown-modern.webp",
    catalogImage: "/assets/mw-uptown-modern.webp",
    heroImage: "/assets/mw-uptown-modern.webp",
    summaryImage: "/assets/mw-uptown-modern.webp",
    amenities: [
      { icon: "pool", name: "Lap Pool & Jacuzzi" },
      { icon: "fitness", name: "Co-Working Library" },
      { icon: "pool", name: "Sky Lounge" },
      { icon: "lounge", name: "Fitness & Yoga Deck" },
      { icon: "garden", name: "Sky Garden" },
      { icon: "security", name: "EV Parking Provision" },
    ],
  },
  {
    slug: "arcovia-palazzo",
    name: "ArcoVia Palazzo",
    location: "ArcoVia City · Pasig City",
    cityTag: "Pasig City",
    townshipSlug: "arcovia-city",
    developer: "Megaworld Corporation",
    type: "Condominium",
    status: "Pre-selling",
    badge: "Pre-selling",
    unitsRange: "1–3 BR",
    areaRange: "36–108 sqm",
    highlight: "Multi-Level Amenities",
    startingPrice: "₱9.4M",
    startingPriceValue: 9.4,
    description:
      "Two Neo-Classical residential towers inside 12.4-hectare ArcoVia City framed by green promenades along C-5.",
    overviewParagraphs: [
      "ArcoVia Palazzo brings elevated vertical living beside ArcoVia Parade, bike lanes, and open-air dining plazas along the C-5 corridor.",
      "Spacious one-to-three bedroom configurations feature scenic views toward Ortigas, BGC, and the Sierra Madre foothills.",
    ],
    locationSummary:
      "Located along C-5 Road (E. Rodriguez Jr. Avenue) in Pasig City with quick access to Ortigas CBD and BGC.",
    image: "/assets/mw-arcovia-palazzo.webp",
    catalogImage: "/assets/mw-arcovia-palazzo.webp",
    heroImage: "/assets/mw-arcovia-palazzo.webp",
    summaryImage: "/assets/mw-arcovia-palazzo.webp",
    amenities: [
      { icon: "pool", name: "Horizon Pool" },
      { icon: "fitness", name: "Wellness Gym" },
      { icon: "pool", name: "Banquet Room" },
      { icon: "lounge", name: "Daycare & Study Lounge" },
      { icon: "garden", name: "Treelined Podium" },
      { icon: "security", name: "24/7 Security" },
    ],
  },
  {
    slug: "18-avenue-de-triomphe",
    name: "18 Avenue de Triomphe",
    location: "ArcoVia City · Pasig City",
    cityTag: "Pasig City",
    townshipSlug: "arcovia-city",
    developer: "Megaworld Corporation",
    type: "Condominium",
    status: "Pre-selling",
    badge: "37 Storeys",
    unitsRange: "Studio–3 BR",
    areaRange: "32–115 sqm",
    highlight: "Boulevard View",
    startingPrice: "₱8.9M",
    startingPriceValue: 8.9,
    description:
      "A 37-storey Neo-Classical condominium rising beside the ArcoVia City monument and green C-5 boulevard.",
    overviewParagraphs: [
      "Modeled after Parisian civic avenues, 18 Avenue de Triomphe frames wide residential layouts overlooking the landmark Arco de Emperador.",
      "Designed for professionals and families seeking walkable retail, office hubs, and landscaped green spaces.",
    ],
    locationSummary:
      "Positioned inside ArcoVia City along E. Rodriguez Jr. Avenue (C-5), Pasig City.",
    image: "/assets/mw-18-avenue.webp",
    catalogImage: "/assets/mw-18-avenue.webp",
    heroImage: "/assets/mw-18-avenue.webp",
    summaryImage: "/assets/mw-18-avenue.webp",
    amenities: [
      { icon: "pool", name: "Outdoor Lap Pool" },
      { icon: "fitness", name: "Fitness Center" },
      { icon: "pool", name: "Function Hall" },
      { icon: "lounge", name: "Clubhouse Lounge" },
      { icon: "garden", name: "Podium Park" },
      { icon: "security", name: "24/7 Security" },
    ],
  },
  {
    slug: "eastwood-global-plaza",
    name: "Eastwood Global Plaza",
    location: "Eastwood City · Quezon City",
    cityTag: "Quezon City",
    townshipSlug: "eastwood-city",
    developer: "Megaworld Corporation",
    type: "Condominium",
    status: "Ready for Occupancy",
    badge: "Live · Work · Play Pioneer",
    unitsRange: "Studio–3 BR",
    areaRange: "34–120 sqm",
    highlight: "Libis Cyberpark",
    startingPrice: "₱8.6M",
    startingPriceValue: 8.6,
    description:
      "Signature high-rise residences inside 18.5-hectare Eastwood City, the Philippines' first integrated cyberpark and township.",
    overviewParagraphs: [
      "Eastwood Global Plaza places residents footsteps away from Eastwood Mall, IT-BPO corporate towers, St. Pio Chapel, and 24/7 lifestyle strips.",
      "Move-in ready units command panoramic views across the Marikina Valley and Quezon City skyline.",
    ],
    locationSummary:
      "Located in Eastwood City, Bagumbayan (Libis), Quezon City along E. Rodriguez Jr. Avenue (C-5).",
    image: "/assets/92e87c5b8cfebae3.png",
    catalogImage: "/assets/mw-eastwood-city.webp",
    heroImage: "/assets/mw-eastwood-city.webp",
    summaryImage: "/assets/92e87c5b8cfebae3.png",
    amenities: [
      { icon: "pool", name: "Horizon Lap Pool" },
      { icon: "fitness", name: "Fitness & Aerobic Center" },
      { icon: "pool", name: "Social Function Room" },
      { icon: "lounge", name: "Cyberpark Connectivity" },
      { icon: "garden", name: "Landscaped Gardens" },
      { icon: "security", name: "24/7 Security" },
    ],
  },
  {
    slug: "saint-marcel-residences",
    name: "Saint-Marcel Residences",
    location: "Capital Town · San Fernando, Pampanga",
    cityTag: "Pampanga",
    townshipSlug: "capital-town",
    developer: "Megaworld Corporation",
    type: "Condominium",
    status: "Newly Launched",
    badge: "Central Luzon",
    unitsRange: "Studio–2 BR",
    areaRange: "30–78 sqm",
    highlight: "Parisian Architecture",
    startingPrice: "₱6.2M",
    startingPriceValue: 6.2,
    description:
      "A Parisian-inspired condominium inside 35.6-hectare Capital Town on the historic PASUDECO estate near the Provincial Capitol.",
    overviewParagraphs: [
      "Saint-Marcel Residences anchors Central Luzon's rising urban enclave with Neo-Classical detailing and direct views of Capital Town's rainwater park and Shophouse District.",
      "Designed for executives, families, and Kapampangan investors seeking integrated business, retail, and heritage grounds.",
    ],
    locationSummary:
      "Set along Capitol Boulevard inside Capital Town, City of San Fernando, Pampanga, minutes from NLEX.",
    image: "/assets/mw-saint-marcel.webp",
    catalogImage: "/assets/mw-saint-marcel.webp",
    heroImage: "/assets/mw-saint-marcel.webp",
    summaryImage: "/assets/mw-saint-marcel.webp",
    amenities: [
      { icon: "pool", name: "Pool Deck & Sun Loungers" },
      { icon: "fitness", name: "Fitness Room" },
      { icon: "pool", name: "Game & Viewing Room" },
      { icon: "lounge", name: "Rainwater Park Access" },
      { icon: "garden", name: "Sunken Courtyard" },
      { icon: "security", name: "24/7 Security" },
    ],
  },
  {
    slug: "firenze-residences",
    name: "Firenze Residences",
    location: "Iloilo Business Park · Iloilo City",
    cityTag: "Iloilo City",
    townshipSlug: "iloilo-business-park",
    developer: "Megaworld Corporation",
    type: "Condominium",
    status: "Pre-selling",
    badge: "22 Storeys",
    unitsRange: "Studio–2 BR",
    areaRange: "32–84 sqm",
    highlight: "Festive Walk District",
    startingPrice: "₱6.8M",
    startingPriceValue: 6.8,
    description:
      "A 22-storey residential tower inside award-winning 72-hectare Iloilo Business Park beside Festive Walk and Marriott.",
    overviewParagraphs: [
      "Firenze Residences places homeowners steps away from the 1.1-kilometer Festive Walk Parade, Richmonde Hotel Iloilo, ILOMOCA museum, and BPO office towers.",
      "Crafted with generous balcony layouts and Italian-inspired amenity decks in Western Visayas' premier CBD.",
    ],
    locationSummary:
      "Located in Mandurriao, Iloilo City inside Megaworld Boulevard and Iloilo Business Park.",
    image: "/assets/mw-firenze-iloilo.webp",
    catalogImage: "/assets/mw-firenze-iloilo.webp",
    heroImage: "/assets/mw-firenze-iloilo.webp",
    summaryImage: "/assets/mw-firenze-iloilo.webp",
    amenities: [
      { icon: "pool", name: "Lap Pool & Pool Deck" },
      { icon: "fitness", name: "Fitness Studio" },
      { icon: "pool", name: "Executive Lounge" },
      { icon: "lounge", name: "Walkable Retail Parade" },
      { icon: "garden", name: "Garden Terrace" },
      { icon: "security", name: "24/7 Security" },
    ],
  },
  {
    slug: "costavida-residential-resort",
    name: "CostaVida Residential Resort",
    location: "The Mactan Newtown · Lapu-Lapu City, Cebu",
    cityTag: "Cebu",
    townshipSlug: "the-mactan-newtown",
    developer: "Megaworld Corporation",
    type: "Condominium",
    status: "Pre-selling",
    badge: "10 Storeys · Coastal",
    unitsRange: "1–2 BR Suites",
    areaRange: "38–82 sqm",
    highlight: "Beachfront Township",
    startingPrice: "₱8.4M",
    startingPriceValue: 8.4,
    description:
      "A 10-storey smart-home residential resort designed for active adults steps from The Mactan Newtown Beach.",
    overviewParagraphs: [
      "CostaVida Residential Resort pairs coastal tranquility with dedicated health-care readiness, wide corridors, and curated social clubs.",
      "Minutes from Mactan-Cebu International Airport, Newtown School of Excellence, and Mactan Expo.",
    ],
    locationSummary:
      "Situated inside 30-hectare The Mactan Newtown in Lapu-Lapu City, Mactan Island, Cebu.",
    image: "/assets/mw-costavida-mactan.webp",
    catalogImage: "/assets/mw-costavida-mactan.webp",
    heroImage: "/assets/mw-costavida-mactan.webp",
    summaryImage: "/assets/mw-costavida-mactan.webp",
    amenities: [
      { icon: "pool", name: "Coastal Resort Pool" },
      { icon: "fitness", name: "Wellness Clinic & Lounge" },
      { icon: "pool", name: "Active Adult Clubhouse" },
      { icon: "lounge", name: "Mactan Beach Access" },
      { icon: "garden", name: "Tropical Courtyard" },
      { icon: "security", name: "24/7 Smart Security" },
    ],
  },
  {
    slug: "herald-parksuites",
    name: "Herald Parksuites",
    location: "The Upper East · Bacolod City",
    cityTag: "Bacolod City",
    townshipSlug: "the-upper-east",
    developer: "Megaworld Corporation",
    type: "Condominium",
    status: "Ready for Occupancy",
    badge: "246 Smart Units",
    unitsRange: "Studio–2 BR",
    areaRange: "31–79 sqm",
    highlight: "12-Storey Smart Condo",
    startingPrice: "₱6.4M",
    startingPriceValue: 6.4,
    description:
      "A 12-storey ready-for-occupancy tower featuring 246 wireless smart-home suites inside The Upper East, Bacolod City.",
    overviewParagraphs: [
      "Inspired by Upper East Side loft culture, Herald Parksuites stands right beside Bacolod's iconic Upper East House and central park plaza.",
      "Move-in ready units come outfitted with wireless home automation and direct links to Negros Occidental's commercial strip.",
    ],
    locationSummary:
      "Located along Upper East Avenue in Bacolod City, Negros Occidental, on the historic former Bacolod-Murcia Milling site.",
    image: "/assets/mw-herald-parksuites.webp",
    catalogImage: "/assets/mw-herald-parksuites.webp",
    heroImage: "/assets/mw-herald-parksuites.webp",
    summaryImage: "/assets/mw-herald-parksuites.webp",
    amenities: [
      { icon: "pool", name: "Kiddie & Lap Pool" },
      { icon: "fitness", name: "Reading Nook & Gym" },
      { icon: "pool", name: "Outdoor Dining Pavilion" },
      { icon: "lounge", name: "Smart Home Controls" },
      { icon: "garden", name: "Park Plaza View" },
      { icon: "security", name: "24/7 Security" },
    ],
  },
  {
    slug: "maple-grove",
    name: "Maple Grove Park Village",
    location: "Maple Grove · General Trias, Cavite",
    cityTag: "Cavite",
    townshipSlug: "maple-grove",
    developer: "Megaworld Corporation",
    type: "House & Lot",
    status: "Pre-selling",
    badge: "Featured",
    unitsRange: "Residential Lots",
    areaRange: "280–520 sqm",
    highlight: "140-ha Eco CBD",
    startingPrice: "₱12.5M",
    startingPriceValue: 12.5,
    description:
      "An exclusive gated residential village surrounded by landscaped central parks and a 35-hectare Makati-inspired Cavite CBD.",
    overviewParagraphs: [
      "Maple Grove Park Village combines sprawling residential lots with tree-lined bike lanes, pocket parks, and a sustainable township center.",
      "Accessible from Metro Manila via CAVITEX and Centennial Road in General Trias, Cavite.",
    ],
    locationSummary:
      "Inside 140-hectare Maple Grove along Antero Soriano Highway in General Trias City, Cavite.",
    image: "/assets/mw-maple-village.webp",
    catalogImage: "/assets/mw-maple-village.webp",
    heroImage: "/assets/mw-maple-village.webp",
    summaryImage: "/assets/mw-maple-village.webp",
    amenities: [
      { icon: "pool", name: "Village Clubhouse Pool" },
      { icon: "fitness", name: "Multi-Purpose Pavilion" },
      { icon: "pool", name: "Basketball & Fitness Court" },
      { icon: "lounge", name: "Tree-Lined Promenade" },
      { icon: "garden", name: "2-Hectare Central Park" },
      { icon: "security", name: "Gated 24/7 Perimeter" },
    ],
  },
  {
    slug: "arden-botanical-village",
    name: "Arden Botanical Village",
    location: "Arden Botanical Estate · Trece Martires, Cavite",
    cityTag: "Cavite",
    townshipSlug: "arden-botanical-estate",
    developer: "Global-Estate Resorts, Inc. (GERI)",
    type: "House & Lot",
    status: "Pre-selling",
    badge: "329 Lots · 18 ha",
    unitsRange: "Residential Lots",
    areaRange: "280–609 sqm",
    highlight: "Botanical Estate",
    startingPrice: "₱10.8M",
    startingPriceValue: 10.8,
    description:
      "An 18-hectare exclusive botanical village offering 329 lots ranging from 280 to 609 sqm across sculpted gardens and organic trails.",
    overviewParagraphs: [
      "Framed by curated flower gardens, tree-shaded lotus ponds, and expansive greenways, Arden Botanical Village prioritizes low-density family sanctuaries.",
      "Developed alongside sister enclave Arden Westpark Village along Governor's Drive in Trece Martires.",
    ],
    locationSummary:
      "Located along Governor's Drive inside Arden Botanical Estate, Trece Martires and Tanza, Cavite.",
    image: "/assets/mw-arden-village.webp",
    catalogImage: "/assets/mw-arden-village.webp",
    heroImage: "/assets/mw-arden-village.webp",
    summaryImage: "/assets/mw-arden-village.webp",
    amenities: [
      { icon: "pool", name: "Botanical Clubhouse Pool" },
      { icon: "fitness", name: "Fitness Pavilion" },
      { icon: "pool", name: "Lotus Pond & Gardens" },
      { icon: "lounge", name: "Breathing Trails" },
      { icon: "garden", name: "Flower Terraces" },
      { icon: "security", name: "Gated Estate Security" },
    ],
  },
  {
    slug: "10-west-campus",
    name: "10 West Campus",
    location: "McKinley West · Taguig City",
    cityTag: "Taguig City",
    townshipSlug: "mckinley-west",
    developer: "Megaworld Premier Offices",
    type: "Commercial",
    status: "Ready for Occupancy",
    badge: "Gold LEED Certified",
    unitsRange: "Office Floors",
    areaRange: "9,473 sqm Total",
    highlight: "PEZA Grade-A",
    startingPrice: "₱24.0M",
    startingPriceValue: 24.0,
    description:
      "A Gold LEED-certified PEZA premier office tower offering 9,473 sqm of grade-A leasable floorplates inside McKinley West.",
    overviewParagraphs: [
      "Part of Megaworld's 22 LEED-certified buildings across 7 townships, 10 West Campus hosts global technology leaders along Lawton Avenue.",
      "Features 100% backup power, dual-feed fiber redundancy, and walkable access to McKinley West residences and retail.",
    ],
    locationSummary:
      "Positioned in 34.5-hectare McKinley West beside Fort Bonifacio and Lawton Avenue, Taguig City.",
    image: "/assets/mw-10-west-campus.webp",
    catalogImage: "/assets/mw-10-west-campus.webp",
    heroImage: "/assets/mw-10-west-campus.webp",
    summaryImage: "/assets/mw-10-west-campus.webp",
    amenities: [
      { icon: "pool", name: "Gold LEED Certified" },
      { icon: "fitness", name: "PEZA Zone Accreditation" },
      { icon: "pool", name: "100% Backup Power" },
      { icon: "lounge", name: "Executive Retail Ground" },
      { icon: "garden", name: "Lawton Corridor Transit" },
      { icon: "security", name: "Biometric Turnstiles" },
    ],
  },
  {
    slug: "one-pasudeco-tower",
    name: "One Pasudeco Tower",
    location: "Capital Town · San Fernando, Pampanga",
    cityTag: "Pampanga",
    townshipSlug: "capital-town",
    developer: "Megaworld Premier Offices",
    type: "Commercial",
    status: "Pre-selling",
    badge: "Premier BPO Tower",
    unitsRange: "Office & Retail",
    areaRange: "45–1,200 sqm",
    highlight: "Central Luzon CBD",
    startingPrice: "₱11.9M",
    startingPriceValue: 11.9,
    description:
      "A signature premier office and commercial hub rising along Capital Town's heritage rainwater park in Pampanga.",
    overviewParagraphs: [
      "Honoring the historic Pampanga Sugar Development Company site, One Pasudeco Tower anchors IT-BPO firms, regional headquarters, and ground-level dining.",
      "Designed to Megaworld Premier Offices' iTownship fiber-ready and green building standards.",
    ],
    locationSummary:
      "Located inside 35.6-hectare Capital Town near the Pampanga Provincial Capitol, City of San Fernando.",
    image: "/assets/mw-one-pasudeco.webp",
    catalogImage: "/assets/mw-one-pasudeco.webp",
    heroImage: "/assets/mw-one-pasudeco.webp",
    summaryImage: "/assets/mw-one-pasudeco.webp",
    amenities: [
      { icon: "pool", name: "Redundant Fiber Optics" },
      { icon: "fitness", name: "Flexible Office Floorplates" },
      { icon: "pool", name: "Commercial Strip Base" },
      { icon: "lounge", name: "Heritage Courtyard" },
      { icon: "garden", name: "Rainwater Park View" },
      { icon: "security", name: "24/7 Command Security" },
    ],
  },
];

export const TOWNSHIPS: TownshipItem[] = [
  {
    slug: "mckinley-west",
    name: "McKinley West",
    location: "Fort Bonifacio · Taguig City",
    region: "Metro Manila",
    subtitle: "34.5 HECTARES · FORT BONIFACIO",
    description:
      "An ultra-exclusive 34.5-hectare mixed-use township beside Forbes Park and Manila Polo Club, blending European-inspired residences with Gold LEED offices.",
    address: "Lawton Avenue · Fort Bonifacio, Taguig City",
    communityType: "Ultra-Luxury Mixed-Use",
    lifestyleTag: "Live · Work · Play · Learn",
    residencesCount: "4+ Enclaves",
    image: "/assets/mw-mckinley-west.webp",
    dashboardImage: "/assets/mw-mckinley-west.webp",
    bentoImage: "/assets/mw-mckinley-west.webp",
    heroImage: "/assets/mw-mckinley-west.webp",
    aboutText:
      "Adjacent to Forbes Park and bordering McKinley Hill, 34.5-hectare McKinley West unites ultra-low-density smart-home residences like The Albany with multinational Gold LEED-certified campus offices along Lawton Avenue.",
    collection: [
      {
        tier: "ULTRA-LUXURY RESIDENCE",
        name: "The Albany",
        description: "64 exclusive smart-home suites featuring private elevator lobbies.",
        propertySlug: "the-albany",
        image: "/assets/mw-the-albany.webp",
      },
      {
        tier: "GATED ENCLAVE NEARBY",
        name: "The Florence",
        description: "Modern Italian-inspired courtyard towers next door at McKinley Hill.",
        propertySlug: "the-florence",
        image: "/assets/mw-mckinley-hill.webp",
      },
      {
        tier: "LEED OFFICE TOWER",
        name: "10 West Campus",
        description: "Gold LEED-certified corporate headquarters spanning 9,473 sqm.",
        propertySlug: "10-west-campus",
        image: "/assets/mw-10-west-campus.webp",
      },
    ],
  },
  {
    slug: "uptown-bonifacio",
    name: "Uptown Bonifacio",
    location: "Fort Bonifacio · Taguig City",
    region: "Metro Manila",
    subtitle: "15.4 HECTARES · NORTHERN BGC",
    description:
      "A 15.4-hectare cosmopolitan flagship in northern BGC uniting high-rise luxury condominiums, Uptown Mall, corporate towers, and international schools.",
    address: "9th Avenue cor. 36th St. · Bonifacio Global City",
    communityType: "Cosmopolitan Township",
    lifestyleTag: "Live · Work · Play · Learn",
    residencesCount: "3,500+ Units",
    image: "/assets/mw-uptown-bonifacio.webp",
    dashboardImage: "/assets/mw-uptown-bonifacio.webp",
    bentoImage: "/assets/mw-uptown-bonifacio.webp",
    heroImage: "/assets/mw-uptown-bonifacio.webp",
    aboutText:
      "Home to Megaworld's headquarters at Alliance Global Tower, Uptown Bonifacio integrates Uptown Mall, Uptown Parade, multinational offices, and walkable access to British School Manila and International School Manila.",
    collection: [
      {
        tier: "NEW LAUNCH RESIDENCE",
        name: "Uptown Modern",
        description: "Smart cosmopolitan tower rising at 9th Avenue and 40th Street.",
        propertySlug: "uptown-modern",
        image: "/assets/mw-uptown-modern.webp",
      },
      {
        tier: "MCKINLEY NEIGHBOR",
        name: "The Albany",
        description: "Bespoke two-bedroom and penthouse living along Lawton Avenue.",
        propertySlug: "the-albany",
        image: "/assets/mw-the-albany.webp",
      },
      {
        tier: "READY FOR OCCUPANCY",
        name: "The Florence",
        description: "Established Fort Bonifacio enclave across BGC's southern gateway.",
        propertySlug: "the-florence",
        image: "/assets/mw-mckinley-hill.webp",
      },
    ],
  },
  {
    slug: "eastwood-city",
    name: "Eastwood City",
    location: "Libis · Quezon City",
    region: "Metro Manila",
    subtitle: "18.5 HECTARES · PIONEER CYBERPARK",
    description:
      "Megaworld's first-ever master-planned township and the Philippines' pioneering cyberpark, uniting towers, offices, Eastwood Mall, and St. Pio Chapel.",
    address: "E. Rodriguez Jr. Avenue (C-5) · Libis, Quezon City",
    communityType: "Live-Work-Play Pioneer",
    lifestyleTag: "Live · Work · Play · Learn",
    residencesCount: "18.5 Hectares",
    image: "/assets/mw-eastwood-city.webp",
    dashboardImage: "/assets/mw-eastwood-city.webp",
    bentoImage: "/assets/mw-eastwood-city.webp",
    heroImage: "/assets/mw-eastwood-city.webp",
    aboutText:
      "Launched as Megaworld's flagship proof of the integrated live-work-play model, 18.5-hectare Eastwood City seamlessly weaves residential high-rises around PEZA BPO towers, Eastwood Mall, a hotel, schools, and 24/7 dining.",
    collection: [
      {
        tier: "SIGNATURE RESIDENCE",
        name: "Eastwood Global Plaza",
        description: "Move-in ready cosmopolitan suites steps from Eastwood Mall.",
        propertySlug: "eastwood-global-plaza",
        image: "/assets/mw-eastwood-city.webp",
      },
      {
        tier: "C-5 NEIGHBORHOOD",
        name: "ArcoVia Palazzo",
        description: "Modern Neo-Classical towers southbound along C-5 Pasig.",
        propertySlug: "arcovia-palazzo",
        image: "/assets/mw-arcovia-palazzo.webp",
      },
      {
        tier: "URBAN TOWER",
        name: "18 Avenue de Triomphe",
        description: "37-storey boulevard condominium in nearby ArcoVia City.",
        propertySlug: "18-avenue-de-triomphe",
        image: "/assets/mw-18-avenue.webp",
      },
    ],
  },
  {
    slug: "arcovia-city",
    name: "ArcoVia City",
    location: "C-5 Corridor · Pasig City",
    region: "Metro Manila",
    subtitle: "12.4 HECTARES · PASIG CITY",
    description:
      "A 12.4-hectare green urban township anchored by the landmark Arco de Emperador monument, bike-friendly boulevards, and European-style towers.",
    address: "E. Rodriguez Jr. Avenue (C-5) · Ugong, Pasig City",
    communityType: "Green Urban Township",
    lifestyleTag: "Live · Work · Play · Learn",
    residencesCount: "12.4 Hectares",
    image: "/assets/mw-arcovia-city.webp",
    dashboardImage: "/assets/mw-arcovia-city.webp",
    bentoImage: "/assets/mw-arcovia-city.webp",
    heroImage: "/assets/mw-arcovia-city.webp",
    aboutText:
      "Strategically linking Ortigas, Quezon City, and BGC along C-5, ArcoVia City devotes generous acreage to open parks, bicycle lanes, ArcoVia Parade dining strips, and signature condominiums.",
    collection: [
      {
        tier: "TWIN TOWER RESIDENCE",
        name: "ArcoVia Palazzo",
        description: "Pre-selling Neo-Classical towers overlooking green promenades.",
        propertySlug: "arcovia-palazzo",
        image: "/assets/mw-arcovia-palazzo.webp",
      },
      {
        tier: "37-STOREY LANDMARK",
        name: "18 Avenue de Triomphe",
        description: "High-rise suites framing the Arco de Emperador civic plaza.",
        propertySlug: "18-avenue-de-triomphe",
        image: "/assets/mw-18-avenue.webp",
      },
      {
        tier: "NORTHERN C-5 ACCESS",
        name: "Eastwood Global Plaza",
        description: "Established residences in neighboring Eastwood City.",
        propertySlug: "eastwood-global-plaza",
        image: "/assets/mw-eastwood-city.webp",
      },
    ],
  },
  {
    slug: "newport-city",
    name: "Newport City",
    location: "Pasay City · NAIA Terminal 3",
    region: "Metro Manila",
    subtitle: "25 HECTARES · PASAY CITY",
    description:
      "A 25-hectare integrated hospitality and entertainment township directly across NAIA Terminal 3 and home to Newport World Resorts.",
    address: "Newport Boulevard · Pasay City",
    communityType: "Resort & Aviation Gateway",
    lifestyleTag: "Live · Work · Play · Learn",
    residencesCount: "25 Hectares",
    image: "/assets/mw-newport-city.jpg",
    dashboardImage: "/assets/mw-newport-city.jpg",
    bentoImage: "/assets/mw-newport-city.jpg",
    heroImage: "/assets/mw-newport-city.jpg",
    aboutText:
      "Connected to NAIA Terminal 3 via the Runway Manila skybridge and Skyway ramps, 25-hectare Newport City blends international hotel brands, Newport Performing Arts Theater, luxury shopping, and residential clusters.",
    collection: [
      {
        tier: "FORT BONIFACIO LINK",
        name: "The Florence",
        description: "Gated Fort Bonifacio enclave 15 minutes via Lawton Avenue.",
        propertySlug: "the-florence",
        image: "/assets/mw-mckinley-hill.webp",
      },
      {
        tier: "ULTRA-LUXURY",
        name: "The Albany",
        description: "64 private-lift suites across nearby McKinley West.",
        propertySlug: "the-albany",
        image: "/assets/mw-the-albany.webp",
      },
      {
        tier: "BGC FLAGSHIP",
        name: "Uptown Modern",
        description: "Smart urban residences inside Uptown Bonifacio.",
        propertySlug: "uptown-modern",
        image: "/assets/mw-uptown-modern.webp",
      },
    ],
  },
  {
    slug: "maple-grove",
    name: "Maple Grove",
    location: "General Trias City · Cavite",
    region: "Luzon",
    subtitle: "140 HECTARES · CAVITE",
    description:
      "A 140-hectare eco-lifestyle CBD in General Trias featuring a sprawling Central Park, McDonald's green flagship, and a 35-hectare commercial district.",
    address: "Antero Soriano Highway · General Trias, Cavite",
    communityType: "Green Business Township",
    lifestyleTag: "Live · Work · Play · Learn",
    residencesCount: "140 Hectares",
    image: "/assets/mw-maple-grove.webp",
    dashboardImage: "/assets/mw-maple-grove.webp",
    bentoImage: "/assets/mw-maple-grove.webp",
    heroImage: "/assets/mw-maple-grove.webp",
    aboutText:
      "Accessible from Metro Manila via CAVITEX, Maple Grove is Cavite's modern green business district, combining a 35-hectare Makati-inspired commercial core, multi-hectare Central Park, and gated residential enclaves.",
    collection: [
      {
        tier: "RESIDENTIAL VILLAGE",
        name: "Maple Grove Park Village",
        description: "Exclusive gated residential lots framed by pocket parks.",
        propertySlug: "maple-grove",
        image: "/assets/mw-maple-village.webp",
      },
      {
        tier: "SISTER CAVITE ESTATE",
        name: "Arden Botanical Village",
        description: "18-hectare botanical sanctuary nearby in Trece Martires.",
        propertySlug: "arden-botanical-village",
        image: "/assets/mw-arden-village.webp",
      },
      {
        tier: "PAMPANGA CBD",
        name: "Saint-Marcel Residences",
        description: "Parisian-inspired suites in northern Luzon's Capital Town.",
        propertySlug: "saint-marcel-residences",
        image: "/assets/mw-saint-marcel.webp",
      },
    ],
  },
  {
    slug: "arden-botanical-estate",
    name: "Arden Botanical Estate",
    location: "Trece Martires · Cavite",
    region: "Luzon",
    subtitle: "BOTANICAL TOWNSHIP · CAVITE",
    description:
      "A nature-focused township celebrating sculpted gardens, tree-lined walkways, Lotus ponds, and low-density horizontal villages along Governor's Drive.",
    address: "Governor's Drive · Trece Martires & Tanza, Cavite",
    communityType: "Eco-Botanical Township",
    lifestyleTag: "Live · Work · Play · Learn",
    residencesCount: "550+ Estate Lots",
    image: "/assets/mw-arden-estate.webp",
    dashboardImage: "/assets/mw-arden-estate.webp",
    bentoImage: "/assets/mw-arden-estate.webp",
    heroImage: "/assets/mw-arden-estate.webp",
    aboutText:
      "Co-developed with subsidiary Global-Estate Resorts, Inc. (GERI), Arden Botanical Estate reserves generous breathing space for flower gardens, meditation trails, and low-density residential villages.",
    collection: [
      {
        tier: "329 VILLAGE LOTS",
        name: "Arden Botanical Village",
        description: "18-hectare residential enclave offering 280 to 609 sqm lots.",
        propertySlug: "arden-botanical-village",
        image: "/assets/mw-arden-village.webp",
      },
      {
        tier: "221 WESTPARK LOTS",
        name: "Arden Westpark Village",
        description: "15.2-hectare sanctuary dedicating 40% to landscaped open parks.",
        propertySlug: "arden-botanical-village",
        image: "/assets/mw-arden-westpark.webp",
      },
      {
        tier: "CAVITE ECO CBD",
        name: "Maple Grove Park Village",
        description: "Gated lots inside 140-hectare Maple Grove commercial hub.",
        propertySlug: "maple-grove",
        image: "/assets/mw-maple-village.webp",
      },
    ],
  },
  {
    slug: "capital-town",
    name: "Capital Town",
    location: "City of San Fernando · Pampanga",
    region: "Luzon",
    subtitle: "35.6 HECTARES · PAMPANGA",
    description:
      "Built on the historic 35.6-hectare PASUDECO sugar mill site near the Capitol, combining residential towers, a Neo-Classical Shophouse District, and offices.",
    address: "Capitol Boulevard · City of San Fernando, Pampanga",
    communityType: "Central Luzon Growth CBD",
    lifestyleTag: "Live · Work · Play · Learn",
    residencesCount: "35.6 Hectares",
    image: "/assets/mw-capital-town.webp",
    dashboardImage: "/assets/mw-capital-town.webp",
    bentoImage: "/assets/mw-capital-town.webp",
    heroImage: "/assets/mw-capital-town.webp",
    aboutText:
      "Preserving Pampanga's sugar-central heritage, 35.6-hectare Capital Town integrates Parisian-inspired residences, a bustling Shophouse District, One Pasudeco Tower BPO offices, and a central rainwater park.",
    collection: [
      {
        tier: "PARISIAN CONDOMINIUM",
        name: "Saint-Marcel Residences",
        description: "Resort-style residences overlooking the Capital Town rainwater park.",
        propertySlug: "saint-marcel-residences",
        image: "/assets/mw-saint-marcel.webp",
      },
      {
        tier: "PREMIER OFFICE HUB",
        name: "One Pasudeco Tower",
        description: "IT-BPO workspace and commercial base for Central Luzon firms.",
        propertySlug: "one-pasudeco-tower",
        image: "/assets/mw-one-pasudeco.webp",
      },
      {
        tier: "CAVITE ECO VILLAGE",
        name: "Maple Grove Park Village",
        description: "Sister regional estate south of Metro Manila.",
        propertySlug: "maple-grove",
        image: "/assets/mw-maple-village.webp",
      },
    ],
  },
  {
    slug: "iloilo-business-park",
    name: "Iloilo Business Park",
    location: "Mandurriao · Iloilo City",
    region: "Visayas",
    subtitle: "72 HECTARES · ILOILO CITY",
    description:
      "Awarded 'Best Township Development in Asia', this 72-hectare Iloilo CBD hosts Festive Walk, Richmonde & Courtyard hotels, ILOMOCA, and modern towers.",
    address: "Megaworld Boulevard · Mandurriao, Iloilo City",
    communityType: "Award-Winning Visayas CBD",
    lifestyleTag: "Live · Work · Play · Learn",
    residencesCount: "72 Hectares",
    image: "/assets/mw-iloilo-business-park.jpg",
    dashboardImage: "/assets/mw-iloilo-business-park.jpg",
    bentoImage: "/assets/mw-iloilo-business-park.jpg",
    heroImage: "/assets/mw-iloilo-business-park.jpg",
    aboutText:
      "Transforming the former Mandurriao airport into Western Visayas' flagship modern CBD, 72-hectare Iloilo Business Park combines the 1.7-hectare Iloilo Convention Center, museums, malls, and upscale towers.",
    collection: [
      {
        tier: "22-STOREY RESIDENCE",
        name: "Firenze Residences",
        description: "Modern vertical sanctuary beside Festive Walk Parade.",
        propertySlug: "firenze-residences",
        image: "/assets/mw-firenze-iloilo.webp",
      },
      {
        tier: "BACOLOD SMART CONDOS",
        name: "Herald Parksuites",
        description: "Ready-for-occupancy smart-home suites in nearby Negros Occidental.",
        propertySlug: "herald-parksuites",
        image: "/assets/mw-herald-parksuites.webp",
      },
      {
        tier: "CEBU COASTAL LIVING",
        name: "CostaVida Residential Resort",
        description: "Beachfront smart resort residences in Lapu-Lapu City.",
        propertySlug: "costavida-residential-resort",
        image: "/assets/mw-costavida-mactan.webp",
      },
    ],
  },
  {
    slug: "the-mactan-newtown",
    name: "The Mactan Newtown",
    location: "Lapu-Lapu City · Cebu",
    region: "Visayas",
    subtitle: "30 HECTARES · BEACHFRONT CEBU",
    description:
      "Megaworld's pioneering 30-hectare beachfront township outside Metro Manila, pairing resort condos, BPO offices, Mactan Expo, and private beach access.",
    address: "Mactan Circumferential Road · Lapu-Lapu City, Cebu",
    communityType: "Beachfront Cyberpark",
    lifestyleTag: "Live · Work · Play · Learn",
    residencesCount: "30 Hectares",
    image: "/assets/mw-mactan-newtown.webp",
    dashboardImage: "/assets/mw-mactan-newtown.webp",
    bentoImage: "/assets/mw-mactan-newtown.webp",
    heroImage: "/assets/mw-mactan-newtown.webp",
    aboutText:
      "Minutes from Mactan-Cebu International Airport, 30-hectare The Mactan Newtown integrates beachfront living, Newtown School of Excellence, Savoy and Belmont hotels, Mactan World Museum, and resort-style residences.",
    collection: [
      {
        tier: "RESIDENTIAL RESORT",
        name: "CostaVida Residential Resort",
        description: "10-storey smart-home retreat steps from Mactan Newtown Beach.",
        propertySlug: "costavida-residential-resort",
        image: "/assets/mw-costavida-mactan.webp",
      },
      {
        tier: "ILOILO FLAGSHIP",
        name: "Firenze Residences",
        description: "22-storey tower inside award-winning Iloilo Business Park.",
        propertySlug: "firenze-residences",
        image: "/assets/mw-firenze-iloilo.webp",
      },
      {
        tier: "BACOLOD ENCLAVE",
        name: "Herald Parksuites",
        description: "Ready-for-occupancy smart-home condos at The Upper East.",
        propertySlug: "herald-parksuites",
        image: "/assets/mw-herald-parksuites.webp",
      },
    ],
  },
  {
    slug: "the-upper-east",
    name: "The Upper East",
    location: "Bacolod City · Negros Occidental",
    region: "Visayas",
    subtitle: "BACOLOD CITY · NEGROS OCCIDENTAL",
    description:
      "A landmark master-planned township on the historic Bacolod-Murcia Milling estate inspired by New York's Upper East Side.",
    address: "Upper East Avenue · Bacolod City, Negros Occidental",
    communityType: "Modern Lifestyle CBD",
    lifestyleTag: "Live · Work · Play · Learn",
    residencesCount: "3+ Smart Towers",
    image: "/assets/mw-upper-east.webp",
    dashboardImage: "/assets/mw-upper-east.webp",
    bentoImage: "/assets/mw-upper-east.webp",
    heroImage: "/assets/mw-upper-east.webp",
    aboutText:
      "Reimagining eastern Bacolod with iconic civic landmarks like The Upper East House, green central plazas, boutique malls, and wireless smart-home condominiums across Negros Occidental's urban heart.",
    collection: [
      {
        tier: "READY FOR OCCUPANCY",
        name: "Herald Parksuites",
        description: "12-storey building featuring 246 smart-home suites in Bacolod.",
        propertySlug: "herald-parksuites",
        image: "/assets/mw-herald-parksuites.webp",
      },
      {
        tier: "26-STOREY SKYSCRAPER",
        name: "Kensington Sky Garden",
        description: "643 smart-home units rising beside The Upper East plaza.",
        propertySlug: "herald-parksuites",
        image: "/assets/mw-kensington-sky.webp",
      },
      {
        tier: "ILOILO SISTER CBD",
        name: "Firenze Residences",
        description: "22-storey residential landmark across Guimaras Strait in Iloilo.",
        propertySlug: "firenze-residences",
        image: "/assets/mw-firenze-iloilo.webp",
      },
    ],
  },
  {
    slug: "davao-park-district",
    name: "Davao Park District",
    location: "Lanang · Davao City",
    region: "Mindanao",
    subtitle: "11 HECTARES · DAVAO CITY",
    description:
      "Megaworld's 11-hectare IT-BPO hub and lifestyle CBD along S.P. Dakudao Loop in Lanang, pairing themed condos, Davao Whisky Park, and office towers.",
    address: "S.P. Dakudao Loop · Lanang, Davao City",
    communityType: "Mindanao IT-BPO Center",
    lifestyleTag: "Live · Work · Play · Learn",
    residencesCount: "11 Hectares",
    image: "/assets/mw-davao-park-district.webp",
    dashboardImage: "/assets/mw-davao-park-district.webp",
    bentoImage: "/assets/mw-davao-park-district.webp",
    heroImage: "/assets/mw-davao-park-district.webp",
    aboutText:
      "Situated on the historic Lanang Golf and Country Club grounds, 11-hectare Davao Park District serves as Mindanao's premier BPO hub integrated with themed condominium clusters, retail strips, and Davao Whisky Park.",
    collection: [
      {
        tier: "REGIONAL SMART CONDO",
        name: "CostaVida Residential Resort",
        description: "Southern island resort living inside The Mactan Newtown.",
        propertySlug: "costavida-residential-resort",
        image: "/assets/mw-costavida-mactan.webp",
      },
      {
        tier: "BACOLOD SMART LIVING",
        name: "Herald Parksuites",
        description: "246 wireless smart-home suites ready for occupancy.",
        propertySlug: "herald-parksuites",
        image: "/assets/mw-herald-parksuites.webp",
      },
      {
        tier: "VISAYAS FLAGSHIP",
        name: "Firenze Residences",
        description: "Integrated live-work-play suites in Iloilo Business Park.",
        propertySlug: "firenze-residences",
        image: "/assets/mw-firenze-iloilo.webp",
      },
    ],
  },
  {
    slug: "the-upper-central",
    name: "The Upper Central",
    location: "Gusa Highlands · Cagayan de Oro City",
    region: "Mindanao",
    subtitle: "117 HECTARES · CAGAYAN DE ORO",
    description:
      "A 117-hectare highlands integrated lifestyle estate overlooking Downtown Cagayan de Oro, Macajalar Bay, and the Malasag Mountain Range.",
    address: "J.R. Borja Road · Barangays Gusa & Indahag, Cagayan de Oro",
    communityType: "Highlands Township",
    lifestyleTag: "Live · Work · Play · Learn",
    residencesCount: "117 Hectares",
    image: "/assets/mw-upper-central.webp",
    dashboardImage: "/assets/mw-upper-central.webp",
    bentoImage: "/assets/mw-upper-central.webp",
    heroImage: "/assets/mw-upper-central.webp",
    aboutText:
      "Developed by Global-Estate Resorts, Inc. (GERI), 117-hectare The Upper Central unites elevated residential villages with a pedestrianized commercial shophouse district and panoramic views over Macajalar Bay.",
    collection: [
      {
        tier: "GERI ECO VILLAGE",
        name: "Arden Botanical Village",
        description: "Sibling GERI low-density estate centered around botanical parks.",
        propertySlug: "arden-botanical-village",
        image: "/assets/mw-arden-village.webp",
      },
      {
        tier: "COASTAL RESORT CONDO",
        name: "CostaVida Residential Resort",
        description: "Beachfront smart-home sanctuary in The Mactan Newtown.",
        propertySlug: "costavida-residential-resort",
        image: "/assets/mw-costavida-mactan.webp",
      },
      {
        tier: "CAVITE ECO VILLAGE",
        name: "Maple Grove Park Village",
        description: "Expansive gated lots surrounded by multi-hectare central parks.",
        propertySlug: "maple-grove",
        image: "/assets/mw-maple-village.webp",
      },
    ],
  },
];

export const FLOORS = ["05", "06", "07", "08", "09", "10", "11", "12"] as const;

export const FLOOR_08_UNITS: UnitItem[] = [
  { id: "08-01", floor: "08", type: "1 Bedroom", areaSqm: 42, priceDisplay: "₱11.2M", priceNumeric: 11200000, orientation: "Garden Courtyard", status: "Available" },
  { id: "08-02", floor: "08", type: "1 Bedroom", areaSqm: 45, priceDisplay: "₱11.8M", priceNumeric: 11800000, orientation: "Fort Bonifacio View", status: "Available" },
  { id: "08-03", floor: "08", type: "2 Bedroom", areaSqm: 68, priceDisplay: "₱15.6M", priceNumeric: 15600000, orientation: "BGC Skyline View", status: "Available" },
  { id: "08-04", floor: "08", type: "1 Bedroom", areaSqm: 44, priceDisplay: "₱11.5M", priceNumeric: 11500000, orientation: "Courtyard Deck", status: "Available" },
  { id: "08-05", floor: "08", type: "2 Bedroom", areaSqm: 70, priceDisplay: "SOLD", priceNumeric: 16000000, orientation: "City View", status: "Sold" },
  { id: "08-06", floor: "08", type: "2 Bedroom", areaSqm: 66, priceDisplay: "₱14.9M", priceNumeric: 14900000, orientation: "Biophilic Pool View", status: "Available" },
  { id: "08-07", floor: "08", type: "Studio", areaSqm: 32, priceDisplay: "₱8.9M", priceNumeric: 8900000, orientation: "East Wing", status: "Available" },
  { id: "08-08", floor: "08", type: "1 Bedroom", areaSqm: 43, priceDisplay: "SOLD", priceNumeric: 11400000, orientation: "City View", status: "Sold" },
  { id: "08-09", floor: "08", type: "1 Bedroom", areaSqm: 46, priceDisplay: "₱11.9M", priceNumeric: 11900000, orientation: "Garden Courtyard", status: "Available" },
  { id: "08-10", floor: "08", type: "2 Bedroom", areaSqm: 72, priceDisplay: "₱16.2M", priceNumeric: 16200000, orientation: "Corner Suite", status: "Available" },
  { id: "08-11", floor: "08", type: "1 Bedroom", areaSqm: 45, priceDisplay: "₱11.8M", priceNumeric: 11800000, orientation: "Pool Deck View", status: "Available" },
  { id: "08-12", floor: "08", type: "2 Bedroom", areaSqm: 69, priceDisplay: "SOLD", priceNumeric: 15800000, orientation: "Corner Suite", status: "Sold" },
];

const LOT_BLOCKS: InventoryGroup[] = [
  { id: "B1", prefix: "Block", label: "01" },
  { id: "B2", prefix: "Block", label: "02" },
  { id: "B3", prefix: "Block", label: "03" },
  { id: "B4", prefix: "Block", label: "04" },
];

const COMMERCIAL_ZONES: InventoryGroup[] = [
  { id: "LZ", prefix: "Zone", label: "Low" },
  { id: "MZ", prefix: "Zone", label: "Mid" },
  { id: "HZ", prefix: "Zone", label: "High" },
];

export function getInventoryGroups(property?: PropertyItem): InventoryGroup[] {
  if (property?.type === "House & Lot") return LOT_BLOCKS;
  if (property?.type === "Commercial") return COMMERCIAL_ZONES;
  return FLOORS.map((f) => ({ id: f, prefix: "Floor", label: f }));
}

export function getInventoryItems(groupId: string, property?: PropertyItem): UnitItem[] {
  if (property?.type === "House & Lot") {
    const blockIdx = Math.max(0, LOT_BLOCKS.findIndex((b) => b.id === groupId));
    const baseMillions = property.startingPriceValue;
    const lotTemplates = [
      { type: "Inner Lot", sqm: 280, mult: 1.0, orientation: "Pocket Park" },
      { type: "Inner Lot", sqm: 310, mult: 1.08, orientation: "Tree Avenue" },
      { type: "Park Lot", sqm: 360, mult: 1.24, orientation: "Central Park" },
      { type: "Inner Lot", sqm: 295, mult: 1.04, orientation: "Garden Walk" },
      { type: "Corner Lot", sqm: 440, mult: 1.48, orientation: "Boulevard Corner" },
      { type: "Park Lot", sqm: 390, mult: 1.32, orientation: "Clubhouse View" },
      { type: "Inner Lot", sqm: 325, mult: 1.12, orientation: "East Spine" },
      { type: "Corner Lot", sqm: 520, mult: 1.72, orientation: "Grand Corner" },
    ];
    return lotTemplates.map((tpl, idx) => {
      const lotNo = String(idx + 1).padStart(2, "0");
      const millions =
        Math.round((baseMillions * tpl.mult + blockIdx * 0.4) * 10) / 10;
      const isSold = (idx + blockIdx) % 4 === 3;
      return {
        id: `${groupId}-L${lotNo}`,
        floor: groupId,
        type: tpl.type,
        areaSqm: tpl.sqm,
        orientation: tpl.orientation,
        status: isSold ? "Sold" : "Available",
        priceNumeric: Math.round(millions * 1_000_000),
        priceDisplay: isSold ? "SOLD" : `₱${millions.toFixed(1)}M`,
      };
    });
  }

  if (property?.type === "Commercial") {
    const zoneIdx = Math.max(
      0,
      COMMERCIAL_ZONES.findIndex((z) => z.id === groupId)
    );
    const baseMillions = property.startingPriceValue;
    const suiteTemplates = [
      { type: "Retail Suite", sqm: 85, mult: 1.0, orientation: "Ground Arcade" },
      { type: "Office Suite", sqm: 160, mult: 1.55, orientation: "North Facade" },
      { type: "Office Suite", sqm: 240, mult: 2.15, orientation: "Avenue View" },
      { type: "Corner Suite", sqm: 320, mult: 2.75, orientation: "Skyline Corner" },
      { type: "Half Floorplate", sqm: 620, mult: 4.8, orientation: "PEZA Ready" },
      { type: "Full Floorplate", sqm: 1180, mult: 8.6, orientation: "360 Panorama" },
    ];
    return suiteTemplates.map((tpl, idx) => {
      const suiteNo = String(idx + 1).padStart(2, "0");
      const millions =
        Math.round((baseMillions * tpl.mult + zoneIdx * 1.2) * 10) / 10;
      const isSold = (idx + zoneIdx) % 3 === 2;
      return {
        id: `${groupId}-S${suiteNo}`,
        floor: groupId,
        type: tpl.type,
        areaSqm: tpl.sqm,
        orientation: tpl.orientation,
        status: isSold ? "Sold" : "Available",
        priceNumeric: Math.round(millions * 1_000_000),
        priceDisplay: isSold ? "SOLD" : `₱${millions.toFixed(1)}M`,
      };
    });
  }

  return getUnitsForFloor(groupId, property);
}

export function getDefaultInventoryItem(property?: PropertyItem): UnitItem {
  const groups = getInventoryGroups(property);
  const initialGroup =
    property?.type === "Condominium" || !property ? "08" : groups[0].id;
  const items = getInventoryItems(initialGroup, property);
  if (items[2]?.status === "Available") return items[2];
  return items.find((item) => item.status === "Available") ?? items[0];
}

export function buildStarterUnitsForProperty(property: PropertyItem) {
  const groups = getInventoryGroups(property);
  return groups.flatMap((group) =>
    getInventoryItems(group.id, property).map((item) => ({
      property_slug: property.slug,
      unit_code: item.id,
      section_label: group.label,
      unit_type: item.type,
      area_sqm: item.areaSqm,
      price_numeric: item.priceNumeric,
      orientation: item.orientation,
      status: item.status,
    }))
  );
}

export function getUnitsForFloor(floor: string, property?: PropertyItem): UnitItem[] {
  const scale = (property?.startingPriceValue ?? 11.2) / 11.2;
  if (floor === "08" && scale === 1) return FLOOR_08_UNITS;
  const floorOffset = (parseInt(floor, 10) - 8) * 0.15;
  return FLOOR_08_UNITS.map((unit, idx) => {
    const suffix = String(idx + 1).padStart(2, "0");
    const scaledMillions = (unit.priceNumeric / 1_000_000) * scale + floorOffset;
    const adjustedMillions = Math.max(
      3.5,
      Math.round(scaledMillions * 10) / 10
    );
    const areaSqm = Math.max(24, Math.round(unit.areaSqm * Math.sqrt(scale)));
    const isSold =
      floor === "08"
        ? unit.status === "Sold"
        : (idx + parseInt(floor, 10)) % 5 === 0;
    return {
      ...unit,
      id: `${floor}-${suffix}`,
      floor,
      areaSqm,
      status: isSold ? "Sold" : "Available",
      priceNumeric: Math.round(adjustedMillions * 1_000_000),
      priceDisplay: isSold ? "SOLD" : `₱${adjustedMillions.toFixed(1)}M`,
    };
  });
}

export function parsePaymentAmount(input: string): number | null {
  const cleaned = input.replace(/,/g, "").trim();
  if (!cleaned) return null;
  const value = Number(cleaned);
  return Number.isFinite(value) && value > 0 ? value : null;
}

export const RESERVATION_FEE = 100_000;

export interface FinancingBreakdown {
  propertyPrice: number;
  downpaymentPct: number;
  downpayment: number;
  principal: number;
  annualRatePct: number;
  monthlyRatePct: string;
  termYears: number;
  termMonths: number;
  monthlyPayment: number;
  totalLoanPayments: number;
  totalInterest: number;
  interestSharePct: string;
  totalOutlay: number;
}

export function calculateFinancing(
  priceNumeric: number,
  options?: FinancingOptions
): FinancingBreakdown {
  const propertyPrice = Math.max(0, Math.round(priceNumeric));
  const downpaymentPct = Math.min(80, Math.max(10, options?.downpaymentPct ?? 20));
  const termYears = Math.min(30, Math.max(1, Math.round(options?.termYears ?? 20)));
  const annualRatePct = Math.min(18, Math.max(1, options?.annualRatePct ?? 5));

  const downpayment = Math.round(propertyPrice * (downpaymentPct / 100));
  const principal = propertyPrice - downpayment;
  const annualRate = annualRatePct / 100;
  const termMonths = termYears * 12;
  const monthlyRate = annualRate / 12;
  const monthlyPayment =
    principal > 0
      ? Math.round(
          (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -termMonths))
        )
      : 0;
  const totalLoanPayments = monthlyPayment * termMonths;
  const totalInterest = totalLoanPayments - principal;
  const interestSharePct =
    principal > 0 ? ((totalInterest / principal) * 100).toFixed(2) : "0.00";
  return {
    propertyPrice,
    downpaymentPct,
    downpayment,
    principal,
    annualRatePct,
    monthlyRatePct: `${(monthlyRate * 100).toFixed(4)}%`,
    termYears,
    termMonths,
    monthlyPayment,
    totalLoanPayments,
    totalInterest,
    interestSharePct,
    totalOutlay: downpayment + totalLoanPayments,
  };
}

export function getSpecialistReply(
  property: PropertyItem,
  unit: UnitItem,
  message: string
): string {
  const lower = message.toLowerCase();
  if (lower.includes("visit") || lower.includes("viewing") || lower.includes("tour")) {
    return `We can arrange a private showroom or virtual tour for ${property.name} (${property.location}) this week. You can also lock in a preferred date directly on the property page under Schedule Viewing.`;
  }
  if (lower.includes("payment") || lower.includes("schedule") || lower.includes("loan") || lower.includes("price")) {
    const f = calculateFinancing(unit.priceNumeric);
    return `For ${property.name}, ${unit.id} (${unit.areaSqm} sqm, ${unit.priceDisplay}), a standard 20% downpayment is ${formatPeso(f.downpayment)} with an estimated 20-year monthly amortization of ${formatPeso(f.monthlyPayment)} at 5% interest. You can adjust downpayment and term live in the Financing Calculator.`;
  }
  if (lower.includes("turnover") || lower.includes("ready") || lower.includes("status")) {
    return `${property.name} is currently listed as ${property.status} (${property.unitsRange}, ${property.areaRange}). Our documentation desk will confirm exact turnover schedules upon unit reservation verification.`;
  }
  return `Thank you for your note regarding ${property.name} (${unit.id}). Our specialist desk has logged your inquiry and can assist via customerservice@megaworldcorp.com or +63 (02) 8888-6342 (Mon to Sat, 8:00 AM to 12:00 MN).`;
}

export function formatPeso(amount: number): string {
  return `₱${Math.round(amount).toLocaleString("en-US")}`;
}

export function getUpcomingManilaDateIso(
  daysAhead = 7,
  now: Date = new Date()
): string {
  const target = new Date(now.getTime() + daysAhead * 24 * 60 * 60 * 1000);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(target);
}

export function getManilaGreeting(now: Date = new Date()): string {
  const hourStr = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    hour: "numeric",
    hour12: false,
  }).format(now);
  const hour = Number(hourStr);
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 18) return "Good afternoon";
  return "Good evening";
}

export function formatDisplayDate(iso: string): string {
  if (!iso) return formatDisplayDate(getUpcomingManilaDateIso(7));
  const parsed = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}
