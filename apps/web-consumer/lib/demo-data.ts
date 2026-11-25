import type { Event, TicketTier } from "@tick8s/types";

export interface DiscoveryEvent extends Event {
  venue: string;
  category: string;
  priceInr: number;
  dateLabel: string;
  accent: string;
  description: string;
  performers: string[];
  heroImage: string;
  cardImage: string;
  bigLetters?: string;
  featured?: boolean;
  offerLabel?: string;
  tags?: string[];
  distanceKm?: number;
  nocVerified?: boolean;
  tiers?: EventTierOption[];
}

export interface DistrictArtist {
  id: string;
  name: string;
  genre: string;
  initials: string;
  district: string;
  image?: string;
  tone: "mint" | "amber" | "blue";
}

export const demoEvents: DiscoveryEvent[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    organizationId: "22222222-2222-4222-8222-222222222222",
    title: "Genesis Fest: Rohtas After Dark",
    slug: "genesis-fest-rohtas-after-dark",
    district: "Sasaram",
    state: "Bihar",
    venueName: "Sasaram Sports Stadium",
    venue: "Sasaram Sports Stadium",
    startsAt: "2026-12-16T18:30:00+05:30",
    endsAt: "2026-12-16T23:30:00+05:30",
    status: "upcoming",
    category: "Music",
    priceInr: 499,
    dateLabel: "16 DEC · 6:30 PM",
    accent: "mint",
    description:
      "A full-volume district night with folk roots, electronic edges, and one open-air stage.",
    performers: ["Aarav Collective", "Sukhvinder Folk Lab", "DJ Riya Rao"],
    heroImage: "/assets/hero/genesis.png",
    cardImage: "/assets/events/genesis.png",
    bigLetters: "LIVE",
    featured: true,
    offerLabel: "Early Bird 20% Off",
    tags: ["local", "featured", "today"],
    distanceKm: 2.4,
    nocVerified: true,
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    organizationId: "22222222-2222-4222-8222-222222222222",
    title: "Campus Laugh Circuit",
    slug: "campus-laugh-circuit",
    district: "Sasaram",
    state: "Bihar",
    venueName: "R-Mall Pocket Amphitheatre",
    venue: "R-Mall Pocket Amphitheatre",
    startsAt: "2026-12-18T19:00:00+05:30",
    endsAt: "2026-12-18T21:30:00+05:30",
    status: "upcoming",
    category: "Comedy",
    priceInr: 299,
    dateLabel: "18 DEC · 7:00 PM",
    accent: "amber",
    description:
      "Three comics, a student crowd, and an amphitheatre built for loud punchlines.",
    performers: ["Nisha Singh", "Kunal Verma", "The Hostel Roommates"],
    heroImage: "/assets/hero/lmf.png",
    cardImage: "/assets/events/lmf.png",
    bigLetters: "COM",
    featured: true,
    offerLabel: "Student ID ₹50 Off",
    tags: ["local", "college", "campus", "standups", "tomorrow"],
    distanceKm: 1.8,
    nocVerified: true,
  },
  {
    id: "44444444-4444-4444-8444-444444444444",
    organizationId: "22222222-2222-4222-8222-222222222222",
    title: "Dandiya On The Maidan",
    slug: "dandiya-on-the-maidan",
    district: "Dehri-on-Sone",
    state: "Bihar",
    venueName: "Mali Ram Ground, Ward 5",
    venue: "Mali Ram Ground, Ward 5",
    startsAt: "2026-10-20T18:00:00+05:30",
    endsAt: "2026-10-20T22:00:00+05:30",
    status: "upcoming",
    category: "Fests",
    priceInr: 199,
    dateLabel: "20 OCT · 6:00 PM",
    accent: "crimson",
    description:
      "Local colour, live percussion, and a wide-open dance floor for the whole family.",
    performers: ["Maa Beats", "Rang Rasiya Crew"],
    heroImage: "/assets/hero/metamorphosis.png",
    cardImage: "/assets/events/unifyd.png",
    bigLetters: "FES",
    featured: true,
    tags: ["local", "dandiya", "weekend"],
    distanceKm: 18,
    nocVerified: true,
  },
  {
    id: "55555555-5555-4555-8555-555555555555",
    organizationId: "22222222-2222-4222-8222-222222222222",
    title: "Rohtas Night Run",
    slug: "rohtas-night-run",
    district: "Sasaram",
    state: "Bihar",
    venueName: "5KM Start: Bus Stand Road, Sasaram",
    venue: "5KM Start: Bus Stand Road, Sasaram",
    startsAt: "2026-12-22T21:00:00+05:30",
    endsAt: "2026-12-22T23:30:00+05:30",
    status: "upcoming",
    category: "Sports",
    priceInr: 349,
    dateLabel: "22 DEC · 9:00 PM",
    accent: "blue",
    description:
      "A lit 5K through the old city, timed for first-timers and fast finishers alike.",
    performers: ["Rohtas Runners", "Sasaram Athletics Club"],
    heroImage: "/assets/hero/unifyd.png",
    cardImage: "/assets/hero/throne.png",
    bigLetters: "SPO",
    featured: true,
    tags: ["local", "weekend"],
    distanceKm: 6.5,
    nocVerified: true,
  },
  {
    id: "66666666-6666-4666-8666-666666666666",
    organizationId: "22222222-2222-4222-8222-222222222222",
    title: "The Lost Monsoon Play",
    slug: "the-last-monsoon-play",
    district: "Gaya",
    state: "Bihar",
    venueName: "Raidas Rangmanch",
    venue: "Raidas Rangmanch",
    startsAt: "2026-12-24T17:00:00+05:30",
    endsAt: "2026-12-24T20:00:00+05:30",
    status: "upcoming",
    category: "Theatre",
    priceInr: 199,
    dateLabel: "24 DEC · 5:00 PM",
    accent: "violet",
    description:
      "A new Hindi play about a railway platform, a missed train, and a promise kept late.",
    performers: ["Rang Sutra Ensemble", "Meera Prasad"],
    heroImage: "/assets/hero/world-tour.png",
    cardImage: "/assets/events/world-tour.png",
    bigLetters: "THE",
    featured: true,
    tags: ["local", "theatre"],
    distanceKm: 82,
  },
  {
    id: "77777777-7777-4777-8777-777777777777",
    organizationId: "22222222-2222-4222-8222-222222222222",
    title: "Chai, Vinyl & Open Decks",
    slug: "chai-vinyl-open-decks",
    district: "Patna",
    state: "Bihar",
    venueName: "The Courtyard, Boring Road",
    venue: "The Courtyard, Boring Road",
    startsAt: "2026-12-18T17:00:00+05:30",
    endsAt: "2026-12-18T22:00:00+05:30",
    status: "upcoming",
    category: "Social Mixers",
    priceInr: 99,
    dateLabel: "18 DEC · 5:00 PM",
    accent: "orange",
    description:
      "Small-batch food, old records, and a low-pressure Saturday for new city friends.",
    performers: ["Kettle Club", "Vinyl Bihar"],
    heroImage: "/assets/hero/gemini-s0ms.png",
    cardImage: "/assets/hero/gemini-s0ms.png",
    bigLetters: "SOC",
    featured: true,
    offerLabel: "First Chai Included",
    tags: ["local", "tomorrow", "food"],
    distanceKm: 148,
  },
  {
    id: "88888888-8888-4888-8888-888888888888",
    organizationId: "22222222-2222-4222-8222-222222222222",
    title: "Electro Dusk: Bassline Yard",
    slug: "electro-dusk-bassline-yard",
    district: "Sasaram",
    state: "Bihar",
    venueName: "Sher Shah Maidan Annex",
    venue: "Sher Shah Maidan Annex",
    startsAt: "2026-12-26T20:00:00+05:30",
    endsAt: "2026-12-27T01:00:00+05:30",
    status: "upcoming",
    category: "Nightlife",
    priceInr: 449,
    dateLabel: "26 DEC · 8:00 PM",
    accent: "mint",
    description:
      "Sub-bass, live visuals, and strictly capped capacity with instant offline gate passes.",
    performers: ["VJ Aryan", "DJ Riya Rao"],
    heroImage: "/assets/hero/gemini-1tee.png",
    cardImage: "/assets/hero/gemini-1tee.png",
    bigLetters: "NGT",
    offerLabel: "Group 4-Pack ₹1,499",
    tags: ["local", "nightlife", "weekend"],
    distanceKm: 3.1,
  },
  {
    id: "99999999-9999-4999-8999-999999999999",
    organizationId: "22222222-2222-4222-8222-222222222222",
    title: "Sone River Street Food & Acoustic Jam",
    slug: "sone-river-food-acoustic-jam",
    district: "Dehri-on-Sone",
    state: "Bihar",
    venueName: "Anicut Promenade",
    venue: "Anicut Promenade",
    startsAt: "2026-12-19T16:30:00+05:30",
    endsAt: "2026-12-19T22:00:00+05:30",
    status: "upcoming",
    category: "Food & Drinks",
    priceInr: 149,
    dateLabel: "19 DEC · 4:30 PM",
    accent: "amber",
    description:
      "Twenty regional food stalls, litti-chokha counters, and acoustic sets by the water.",
    performers: ["Adit Sen", "Sukhvinder Folk Lab"],
    heroImage: "/assets/hero/metamorphosis.png",
    cardImage: "/assets/hero/metamorphosis.png",
    bigLetters: "FOD",
    tags: ["local", "weekend", "food"],
    distanceKm: 19,
  },
  {
    id: "12121212-1212-4121-8121-121212121212",
    organizationId: "22222222-2222-4222-8222-222222222222",
    title: "Aurangabad Youth Carnival & NYE Drop",
    slug: "aurangabad-youth-carnival-nye",
    district: "Aurangabad",
    state: "Bihar",
    venueName: "Gandhi Maidan Pavilion",
    venue: "Gandhi Maidan Pavilion",
    startsAt: "2026-12-31T19:00:00+05:30",
    endsAt: "2027-01-01T00:30:00+05:30",
    status: "upcoming",
    category: "Fests",
    priceInr: 599,
    dateLabel: "31 DEC · 7:00 PM",
    accent: "mint",
    description:
      "Countdown stage, campus bands, and food trucks ringing in 2027 under one roof.",
    performers: ["Kabir Mehta", "Aarav Collective"],
    heroImage: "/assets/hero/world-tour-crop.png",
    cardImage: "/assets/hero/world-tour-crop.png",
    bigLetters: "NYE",
    offerLabel: "Zero Convenience Fee",
    tags: ["new-year", "college", "campus", "weekend"],
    distanceKm: 54,
    nocVerified: true,
  },
  {
    id: "13131313-1313-4131-8131-131313131313",
    organizationId: "22222222-2222-4222-8222-222222222222",
    title: "Sasaram Open Mic: Raw Standup",
    slug: "sasaram-open-mic-raw-standup",
    district: "Sasaram",
    state: "Bihar",
    venueName: "Kaimur Brew House",
    venue: "Kaimur Brew House",
    startsAt: "2026-12-17T19:30:00+05:30",
    endsAt: "2026-12-17T21:30:00+05:30",
    status: "upcoming",
    category: "Comedy",
    priceInr: 149,
    dateLabel: "17 DEC · 7:30 PM",
    accent: "amber",
    description:
      "Eight local comics testing brand-new Bhojpuri and Hindi sets live on the mic.",
    performers: ["Rohit Roy", "Nisha Singh"],
    heroImage: "/assets/hero/lmf.png",
    cardImage: "/assets/events/lmf.png",
    bigLetters: "MIC",
    tags: ["local", "standups", "today"],
    distanceKm: 1.2,
  },
];

export const ticketTiers: TicketTier[] = [
  {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    eventId: demoEvents[0]!.id,
    name: "Early Bird",
    pricePaise: 49900,
    totalCapacity: 500,
    seatsSold: 172,
    maxPerOrder: 10,
  },
  {
    id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    eventId: demoEvents[0]!.id,
    name: "GA Floor",
    pricePaise: 99900,
    totalCapacity: 1200,
    seatsSold: 648,
    maxPerOrder: 10,
  },
  {
    id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    eventId: demoEvents[0]!.id,
    name: "VIP Pit Pass",
    pricePaise: 249900,
    totalCapacity: 120,
    seatsSold: 71,
    maxPerOrder: 6,
  },
];

export const artists: DistrictArtist[] = [
  {
    id: "artist-aarav",
    name: "Aarav Collective",
    genre: "Folk & Fusion",
    initials: "AC",
    district: "Sasaram",
    tone: "mint",
  },
  {
    id: "artist-sukhvinder",
    name: "Sukhvinder Folk Lab",
    genre: "Live Percussion",
    initials: "SF",
    district: "Dehri-on-Sone",
    tone: "amber",
  },
  {
    id: "artist-riya",
    name: "DJ Riya Rao",
    genre: "DJ / Electronic",
    initials: "RR",
    district: "Sasaram",
    tone: "blue",
  },
  {
    id: "artist-nisha",
    name: "Nisha Singh",
    genre: "Stand-up",
    initials: "NS",
    district: "Sasaram",
    tone: "mint",
  },
  {
    id: "artist-meera",
    name: "Meera Prasad",
    genre: "Theatre Artist",
    initials: "MP",
    district: "Gaya",
    tone: "amber",
  },
  {
    id: "artist-aryan",
    name: "VJ Aryan",
    genre: "Visuals & Bass",
    initials: "VA",
    district: "Patna",
    tone: "blue",
  },
];

export function eventBySlug(slug: string): DiscoveryEvent {
  return demoEvents.find((event) => event.slug === slug) ?? demoEvents[0]!;
}

export function eventById(id: string): DiscoveryEvent {
  return demoEvents.find((event) => event.id === id) ?? demoEvents[0]!;
}

export interface EventTierOption {
  id: string;
  name: string;
  price: number;
  note: string;
  seats: string;
  passesLeft: number;
  maxPerOrder?: number;
  squadMinQty?: number;
  squadDiscountPct?: number;
}

export function getEventTiers(event: DiscoveryEvent): EventTierOption[] {
  if (event.tiers && event.tiers.length > 0) {
    return event.tiers;
  }
  const base = Math.max(99, event.priceInr || 499);
  return [
    {
      id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      name: "Early Bird",
      price: base,
      note: "First wave entry · Offline QR pass",
      seats: "38 passes left",
      passesLeft: 38,
      maxPerOrder: 10,
      squadMinQty: 4,
      squadDiscountPct: 15,
    },
    {
      id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      name: "GA Floor",
      price: base + (base >= 400 ? 400 : 250),
      note: "Main arena standing + F&B access",
      seats: "142 passes left",
      passesLeft: 142,
      maxPerOrder: 10,
      squadMinQty: 4,
      squadDiscountPct: 15,
    },
    {
      id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
      name: "VIP Pit Pass",
      price: base + (base >= 400 ? 1500 : 800),
      note: "Front rail + express gate + lounge",
      seats: "19 passes left",
      passesLeft: 19,
      maxPerOrder: 6,
      squadMinQty: 4,
      squadDiscountPct: 10,
    },
  ];
}
