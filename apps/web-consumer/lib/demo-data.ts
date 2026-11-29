import type {
  Event,
  EventFacilityEntry,
  EventFaqEntry,
  EventHighlightEntry,
  EventScheduleStepEntry,
  TicketTier,
} from "@tick8s/types";
import type { ProfileOrder, UserProfile } from "../components/profile/profile-types";
import type { OfflinePassRecord } from "./offline-db";

export interface DiscoveryEvent extends Event {
  venue: string;
  venueAddress?: string;
  doorsOpenAt?: string;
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
  faqs?: EventFaqEntry[];
  termsAndConditions?: string;
  gateRules?: string[];
  facilities?: EventFacilityEntry[];
  galleryUrls?: string[];
  languages?: string[];
  ageRestriction?: string;
  highlightNotes?: EventHighlightEntry[];
  scheduleSteps?: EventScheduleStepEntry[];
}

export interface ArtistPastAppearance {
  id: string;
  title: string;
  dateLabel: string;
  venue: string;
  district: string;
  category: string;
  roleInLineup: string;
  posterUrl: string;
  eventSlug?: string;
}

export interface DistrictArtist {
  id: string;
  slug: string;
  name: string;
  roleTitle: string;
  genre: string;
  initials: string;
  district: string;
  state: string;
  bio: string;
  expertise: string[];
  languages: string[];
  setDuration: string;
  instagramHandle?: string;
  image?: string;
  tone: "mint" | "amber" | "blue";
  featuredCarousel?: boolean;
  starAverage?: number;
  starCount?: number;
  followerCount?: number;
  pastAppearances: ArtistPastAppearance[];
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

export const allArtists: DistrictArtist[] = [
  {
    id: "artist-aarav",
    slug: "aarav-collective",
    name: "Aarav Collective",
    roleTitle: "Folk & Fusion Band",
    genre: "Folk & Fusion",
    initials: "AC",
    district: "Sasaram",
    state: "Bihar",
    bio: "Five-piece Sasaram band blending Bhojpuri dholak rhythms, acoustic guitars, and high-voltage stadium hooks built for open-air college nights.",
    expertise: ["Live 5-piece band", "Bhojpuri folk fusion", "Stadium headliner"],
    languages: ["Hindi", "Bhojpuri"],
    setDuration: "75 min full band set",
    instagramHandle: "@aaravcollective",
    image: "/assets/homepage/artists/aarav-collective.jpg",
    tone: "mint",
    featuredCarousel: true,
    pastAppearances: [
      {
        id: "past-aarav-1",
        title: "Rohtas Spring Campus Jam",
        dateLabel: "14 MAR · 7:00 PM",
        venue: "Sher Shah Engineering Ground",
        district: "Sasaram",
        category: "Music",
        roleInLineup: "Headliner",
        posterUrl: "/assets/events/genesis.png",
      },
    ],
  },
  {
    id: "artist-sukhvinder",
    slug: "sukhvinder-folk-lab",
    name: "Sukhvinder Folk Lab",
    roleTitle: "Live Percussion & Folk Ensemble",
    genre: "Live Percussion",
    initials: "SF",
    district: "Dehri-on-Sone",
    state: "Bihar",
    bio: "Acoustic folk and rhythm ensemble rooted along the Sone river belt, pairing traditional dhol, sarangi, and live percussive loops for dusk concerts.",
    expertise: ["Acoustic folk", "Dhol & live loops", "Festival percussion"],
    languages: ["Hindi", "Bhojpuri"],
    setDuration: "60 min live set",
    instagramHandle: "@sukhvinderfolklab",
    image: "/assets/homepage/artists/sukhvinder-folk-lab.jpg",
    tone: "amber",
    featuredCarousel: true,
    pastAppearances: [
      {
        id: "past-sukh-1",
        title: "Sone Mahotsav Cultural Eve",
        dateLabel: "08 FEB · 6:30 PM",
        venue: "Anicut Riverfront Stage",
        district: "Dehri-on-Sone",
        category: "Music",
        roleInLineup: "Co-Headliner",
        posterUrl: "/assets/events/unifyd.png",
      },
    ],
  },
  {
    id: "artist-riya",
    slug: "dj-riya-rao",
    name: "DJ Riya Rao",
    roleTitle: "Electronic & Bass Selector",
    genre: "DJ / Electronic",
    initials: "RR",
    district: "Sasaram",
    state: "Bihar",
    bio: "Club and festival DJ programming tight transitions across desi bass, house, and late-night stadium closers across Rohtas and Patna.",
    expertise: ["Open-format bass", "Desi house edits", "Closing festival decks"],
    languages: ["Hindi", "English"],
    setDuration: "90 min DJ set",
    instagramHandle: "@djriyarao",
    image: "/assets/homepage/artists/dj-riya-rao.jpg",
    tone: "blue",
    featuredCarousel: true,
    pastAppearances: [
      {
        id: "past-riya-1",
        title: "Neon Grounds Vol. 2",
        dateLabel: "22 AUG · 8:30 PM",
        venue: "Sasaram Sports Stadium",
        district: "Sasaram",
        category: "Nightlife",
        roleInLineup: "Closing Set",
        posterUrl: "/assets/hero/gemini-1tee.png",
      },
    ],
  },
  {
    id: "artist-nisha",
    slug: "nisha-singh",
    name: "Nisha Singh",
    roleTitle: "Stand-up Comedian",
    genre: "Stand-up",
    initials: "NS",
    district: "Sasaram",
    state: "Bihar",
    bio: "Observational comic writing sharp sets about coaching-batch hostels, family weddings, and small-town ambition across Bihar.",
    expertise: ["Observational stand-up", "Crowd work", "College amphitheatre"],
    languages: ["Hindi", "English"],
    setDuration: "45 min solo set",
    instagramHandle: "@nishasinghcomedy",
    image: "/assets/homepage/artists/nisha-singh.jpg",
    tone: "mint",
    featuredCarousel: true,
    pastAppearances: [
      {
        id: "past-nisha-1",
        title: "Boring Road Laugh House",
        dateLabel: "19 SEP · 7:30 PM",
        venue: "Kalidas Rangalaya Annex",
        district: "Patna",
        category: "Comedy",
        roleInLineup: "Headliner",
        posterUrl: "/assets/events/lmf.png",
      },
    ],
  },
  {
    id: "artist-meera",
    slug: "meera-prasad",
    name: "Meera Prasad",
    roleTitle: "Stage Actor & Playwright",
    genre: "Theatre Artist",
    initials: "MP",
    district: "Gaya",
    state: "Bihar",
    bio: "Director and lead performer working in intimate Hindi proscenium drama, railway-town storytelling, and ensemble stage productions.",
    expertise: ["Hindi drama", "Ensemble direction", "Stage monologue"],
    languages: ["Hindi", "Magahi"],
    setDuration: "95 min stage play",
    instagramHandle: "@meeraprasadstage",
    image: "/assets/homepage/artists/meera-prasad.jpg",
    tone: "amber",
    featuredCarousel: true,
    pastAppearances: [
      {
        id: "past-meera-1",
        title: "Magadh Natya Utsav",
        dateLabel: "11 APR · 5:30 PM",
        venue: "Raidas Rangmanch",
        district: "Gaya",
        category: "Theatre",
        roleInLineup: "Lead & Director",
        posterUrl: "/assets/events/world-tour.png",
      },
    ],
  },
  {
    id: "artist-aryan",
    slug: "vj-aryan",
    name: "VJ Aryan",
    roleTitle: "Live Visuals & Sub-Bass Producer",
    genre: "Visuals & Bass",
    initials: "VA",
    district: "Patna",
    state: "Bihar",
    bio: "Audio-visual live act syncing custom LED geometry and projection-mapped stage visuals with heavy electronic bass sets.",
    expertise: ["Live A/V sync", "LED stage visuals", "Sub-bass production"],
    languages: ["Hindi", "English"],
    setDuration: "75 min A/V set",
    instagramHandle: "@vjaryan.live",
    image: "/assets/homepage/artists/vj-aryan.webp",
    tone: "blue",
    featuredCarousel: true,
    pastAppearances: [
      {
        id: "past-aryan-1",
        title: "Patna Warehouse Pulse",
        dateLabel: "05 SEP · 9:00 PM",
        venue: "Pataliputra Industrial Yard",
        district: "Patna",
        category: "Nightlife",
        roleInLineup: "Headliner",
        posterUrl: "/assets/hero/gemini-1tee.png",
      },
    ],
  },
  {
    id: "artist-kunal",
    slug: "kunal-verma",
    name: "Kunal Verma",
    roleTitle: "Stand-up Comic & Host",
    genre: "Comedy",
    initials: "KV",
    district: "Sasaram",
    state: "Bihar",
    bio: "High-tempo Hindi stand-up comic and campus show emcee known for tight hostel stories and brisk crowd banter.",
    expertise: ["Hindi stand-up", "Show hosting", "Campus circuits"],
    languages: ["Hindi", "Bhojpuri"],
    setDuration: "35 min feature set",
    instagramHandle: "@kunalvermalive",
    image: "/assets/homepage/artists/kunal-verma.jpg",
    tone: "amber",
    featuredCarousel: false,
    pastAppearances: [],
  },
  {
    id: "artist-hostel-roommates",
    slug: "the-hostel-roommates",
    name: "The Hostel Roommates",
    roleTitle: "Sketch & Improv Duo",
    genre: "Comedy",
    initials: "HR",
    district: "Sasaram",
    state: "Bihar",
    bio: "Two-person sketch and musical improv team turning late-night coaching hostel life into rapid stage bits.",
    expertise: ["Sketch comedy", "Live improv", "Campus satire"],
    languages: ["Hindi", "Hinglish"],
    setDuration: "30 min duo set",
    instagramHandle: "@hostelroommates",
    image: "/assets/homepage/artists/the-hostel-roommates.webp",
    tone: "blue",
    featuredCarousel: false,
    pastAppearances: [],
  },
  {
    id: "artist-maa-beats",
    slug: "maa-beats",
    name: "Maa Beats",
    roleTitle: "Percussion & Dandiya Collective",
    genre: "Fests & Percussion",
    initials: "MB",
    district: "Dehri-on-Sone",
    state: "Bihar",
    bio: "Traditional dhol, nagada, and amplified folk percussion troupe powering full-ground Dandiya and community festive nights.",
    expertise: ["Dandiya percussion", "Live dhol ensemble", "Maidan acoustics"],
    languages: ["Hindi", "Bhojpuri"],
    setDuration: "120 min festive set",
    image: "/assets/homepage/artists/maa-beats.jpg",
    tone: "mint",
    featuredCarousel: false,
    pastAppearances: [],
  },
  {
    id: "artist-rang-rasiya",
    slug: "rang-rasiya-crew",
    name: "Rang Rasiya Crew",
    roleTitle: "Folk Dance & Stage Troupe",
    genre: "Dance & Fests",
    initials: "RR",
    district: "Dehri-on-Sone",
    state: "Bihar",
    bio: "Choreographed folk and Garba troupe leading ground circles, stage warmups, and family dance nights across Rohtas.",
    expertise: ["Garba choreography", "Stage animation", "Community dance"],
    languages: ["Hindi", "Bhojpuri"],
    setDuration: "90 min ground showcase",
    image: "/assets/homepage/artists/rang-rasiya-crew.jpg",
    tone: "amber",
    featuredCarousel: false,
    pastAppearances: [],
  },
  {
    id: "artist-rohtas-runners",
    slug: "rohtas-runners",
    name: "Rohtas Runners",
    roleTitle: "District Endurance Crew",
    genre: "Sports & Pacers",
    initials: "RR",
    district: "Sasaram",
    state: "Bihar",
    bio: "Community running collective organizing lit evening 5K routes, pace groups, and hydration checkpoints across Sasaram.",
    expertise: ["5K pace leads", "Night run safety", "Warmup drills"],
    languages: ["Hindi", "English"],
    setDuration: "Night run pacing",
    instagramHandle: "@rohtasrunners",
    image: "/assets/homepage/artists/rohtas-runners.jpg",
    tone: "blue",
    featuredCarousel: false,
    pastAppearances: [],
  },
  {
    id: "artist-sasaram-athletics",
    slug: "sasaram-athletics-club",
    name: "Sasaram Athletics Club",
    roleTitle: "Track & Timing Crew",
    genre: "Sports & Timing",
    initials: "SA",
    district: "Sasaram",
    state: "Bihar",
    bio: "Local track coaches and route marshals handling start-line briefings, split timing, and finish recovery at district runs.",
    expertise: ["Route marshals", "Split timing", "Cool-down clinics"],
    languages: ["Hindi", "English"],
    setDuration: "Full race operations",
    image: "/assets/homepage/artists/sasaram-athletics-club.webp",
    tone: "mint",
    featuredCarousel: false,
    pastAppearances: [],
  },
  {
    id: "artist-rang-sutra",
    slug: "rang-sutra-ensemble",
    name: "Rang Sutra Ensemble",
    roleTitle: "Repertory Theatre Group",
    genre: "Theatre",
    initials: "RS",
    district: "Gaya",
    state: "Bihar",
    bio: "Twelve-member Magadh repertory company staging original Hindi plays focused on small-town stations, letters, and memory.",
    expertise: ["Original Hindi plays", "Acoustic stage craft", "Ensemble theatre"],
    languages: ["Hindi", "Magahi"],
    setDuration: "95 min production",
    instagramHandle: "@rangsutragaya",
    image: "/assets/homepage/artists/rang-sutra-ensemble.jpg",
    tone: "mint",
    featuredCarousel: false,
    pastAppearances: [],
  },
  {
    id: "artist-kettle-club",
    slug: "kettle-club",
    name: "Kettle Club",
    roleTitle: "Food & Acoustic Session Collective",
    genre: "Social Mixers",
    initials: "KC",
    district: "Patna",
    state: "Bihar",
    bio: "Slow-evening community hosts pairing small-batch kulhad chai counters with unplugged living-room sets in Patna.",
    expertise: ["Chai tasting bar", "Unplugged hosting", "City mixers"],
    languages: ["Hindi", "English"],
    setDuration: "Evening mixer host",
    instagramHandle: "@kettleclubpatna",
    image: "/assets/homepage/artists/kettle-club.jpg",
    tone: "amber",
    featuredCarousel: false,
    pastAppearances: [],
  },
  {
    id: "artist-vinyl-bihar",
    slug: "vinyl-bihar",
    name: "Vinyl Bihar",
    roleTitle: "Crate Diggers & Open-Deck Selectors",
    genre: "Vinyl & Electronic",
    initials: "VB",
    district: "Patna",
    state: "Bihar",
    bio: "Independent record collectors spinning classic Hindi film grooves, soul pressings, and open-deck community sets.",
    expertise: ["All-vinyl sets", "Open-deck curation", "Crate listening"],
    languages: ["Hindi", "English"],
    setDuration: "120 min open decks",
    instagramHandle: "@vinylbihar",
    image: "/assets/homepage/artists/vinyl-bihar.jpg",
    tone: "blue",
    featuredCarousel: false,
    pastAppearances: [],
  },
  {
    id: "artist-adit-sen",
    slug: "adit-sen",
    name: "Adit Sen",
    roleTitle: "Indie Singer & Guitarist",
    genre: "Indie Singer",
    initials: "AS",
    district: "Dehri-on-Sone",
    state: "Bihar",
    bio: "Singer-songwriter performing stripped-back Hindi indie originals and riverside acoustic ballads along the Sone promenade.",
    expertise: ["Acoustic originals", "Hindi indie vocals", "Riverside unplugged"],
    languages: ["Hindi", "Bengali", "English"],
    setDuration: "50 min acoustic set",
    instagramHandle: "@aditsenmusic",
    image: "/assets/homepage/artists/adit-sen.jpg",
    tone: "mint",
    featuredCarousel: false,
    pastAppearances: [],
  },
  {
    id: "artist-kabir-mehta",
    slug: "kabir-mehta",
    name: "Kabir Mehta",
    roleTitle: "Rock Vocalist & Frontman",
    genre: "Rock Vocalist",
    initials: "KM",
    district: "Aurangabad",
    state: "Bihar",
    bio: "Arena rock vocalist leading high-gain campus festival sets and New Year countdown anthems across Magadh and Rohtas.",
    expertise: ["Live rock vocals", "Countdown sets", "Guitar-driven anthems"],
    languages: ["Hindi", "English"],
    setDuration: "70 min band set",
    instagramHandle: "@kabirmehtalive",
    image: "/assets/homepage/artists/kabir-mehta.webp",
    tone: "amber",
    featuredCarousel: false,
    pastAppearances: [],
  },
  {
    id: "artist-rohit-roy",
    slug: "rohit-roy",
    name: "Rohit Roy",
    roleTitle: "Stand-up Comedian",
    genre: "Comedian",
    initials: "RR",
    district: "Sasaram",
    state: "Bihar",
    bio: "Deadpan Bhojpuri and Hindi comic unpacking district bus rides, coaching rumors, and late-night chai stall debates.",
    expertise: ["Bhojpuri stand-up", "Open mic headliner", "Improv banter"],
    languages: ["Hindi", "Bhojpuri"],
    setDuration: "40 min comedy set",
    instagramHandle: "@rohitroycomic",
    image: "/assets/homepage/artists/rohit-roy.jpg",
    tone: "blue",
    featuredCarousel: false,
    pastAppearances: [],
  },
];

export const artists: DistrictArtist[] = allArtists.filter(
  (artist) => artist.featuredCarousel,
);

export function artistBySlug(slug: string): DistrictArtist | undefined {
  const lower = slug.trim().toLowerCase();
  return allArtists.find((artist) => artist.slug === lower);
}

export function artistByName(name: string): DistrictArtist | undefined {
  const lower = name.trim().toLowerCase();
  return allArtists.find((artist) => artist.name.toLowerCase() === lower);
}

export function resolveArtistSlug(nameOrSlug: string): string {
  const matched = artistBySlug(nameOrSlug) ?? artistByName(nameOrSlug);
  if (matched) return matched.slug;
  return nameOrSlug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function partitionArtistEvents(
  artistName: string,
  events: DiscoveryEvent[],
  pastAppearances: ArtistPastAppearance[] = [],
): {
  upcomingEvents: DiscoveryEvent[];
  pastEvents: ArtistPastAppearance[];
} {
  const lowerName = artistName.trim().toLowerCase();
  const nowMs = Date.now();
  const matching = events.filter((event) =>
    event.performers.some((performer) => performer.trim().toLowerCase() === lowerName),
  );

  const upcomingEvents: DiscoveryEvent[] = [];
  const pastFromCatalog: ArtistPastAppearance[] = [];

  for (const event of matching) {
    const endsMs = Date.parse(event.endsAt);
    const isPast =
      event.status === "completed" ||
      event.status === "cancelled" ||
      (!Number.isNaN(endsMs) && endsMs < nowMs);
    const idx = event.performers.findIndex(
      (performer) => performer.trim().toLowerCase() === lowerName,
    );
    const roleInLineup =
      idx === 0 ? "Headliner" : idx === 1 ? "Live set" : "Special guest";

    if (isPast) {
      pastFromCatalog.push({
        id: event.id,
        title: event.title,
        dateLabel: event.dateLabel,
        venue: event.venue,
        district: event.district,
        category: event.category,
        roleInLineup,
        posterUrl: event.cardImage || event.heroImage,
        eventSlug: event.slug,
      });
    } else {
      upcomingEvents.push(event);
    }
  }

  const seenTitles = new Set(pastFromCatalog.map((item) => item.title.toLowerCase()));
  const mergedPast = [
    ...pastFromCatalog,
    ...pastAppearances.filter((item) => !seenTitles.has(item.title.toLowerCase())),
  ];

  return { upcomingEvents, pastEvents: mergedPast };
}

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

export const demoUserProfile: UserProfile = {
  userId: "user-demo-sasaram-01",
  fullName: "Aarav Kumar",
  phone: "+919876543210",
  email: "aarav.sasaram@tick8s.in",
  homeDistrict: "Sasaram",
  institutionName: "Sher Shah Engineering College",
  studentRollNo: "SSEC-2026-104",
  studentVerificationStatus: "verified",
  memberSince: "Nov 2026",
  birthday: "2004-08-15",
  identity: "Man",
  married: "No",
  savedAddresses: [
    {
      id: "addr-demo-1",
      label: "Campus Hostel",
      line: "Sher Shah Engineering College, Karwandiya, Sasaram",
      pinCode: "821115",
    },
    {
      id: "addr-demo-2",
      label: "Home",
      line: "Takya Bazar, Near GT Road, Sasaram",
      pinCode: "821115",
    },
  ],
  preferredCategories: ["Music", "Comedy", "Fests"],
  notifications: {
    whatsappPassDelivery: true,
    smsFallbackAlerts: true,
    holdExpiryReminders: true,
    districtDropAlerts: true,
  },
};

export const demoSavedEventIds: string[] = [
  demoEvents[0]!.id,
  demoEvents[2]!.id,
];

export const demoOrders: ProfileOrder[] = [
  {
    id: "order-demo-001",
    eventId: demoEvents[0]!.id,
    eventSlug: demoEvents[0]!.slug,
    title: demoEvents[0]!.title,
    venueName: demoEvents[0]!.venue,
    district: demoEvents[0]!.district,
    eventDate: demoEvents[0]!.startsAt,
    orderedAt: "2026-11-24T14:20:00+05:30",
    tierName: "Early Bird",
    quantity: 2,
    grossInr: 998,
    discountInr: 200,
    platformFeeInr: 24,
    gstInr: 4,
    amountInr: 826,
    paymentMode: "UPI · Razorpay Route",
    status: "Paid",
    ticketId: "ticket-demo-001",
    serial: "TK8-GEN-0412",
    scanStatus: "valid",
    cardImage: demoEvents[0]!.cardImage,
  },
  {
    id: "order-demo-002",
    eventId: demoEvents[1]!.id,
    eventSlug: demoEvents[1]!.slug,
    title: demoEvents[1]!.title,
    venueName: demoEvents[1]!.venue,
    district: demoEvents[1]!.district,
    eventDate: demoEvents[1]!.startsAt,
    orderedAt: "2026-11-26T18:05:00+05:30",
    tierName: "GA Floor",
    quantity: 1,
    grossInr: 299,
    discountInr: 0,
    platformFeeInr: 9,
    gstInr: 2,
    amountInr: 310,
    paymentMode: "Promoter Cash POS",
    status: "Paid",
    ticketId: "ticket-demo-002",
    serial: "TK8-CLC-0198",
    scanStatus: "valid",
    cardImage: demoEvents[1]!.cardImage,
  },
  {
    id: "order-demo-003",
    eventId: demoEvents[7]!.id,
    eventSlug: demoEvents[7]!.slug,
    title: demoEvents[7]!.title,
    venueName: demoEvents[7]!.venue,
    district: demoEvents[7]!.district,
    eventDate: "2026-10-19T17:30:00+05:30",
    orderedAt: "2026-10-15T11:42:00+05:30",
    tierName: "Early Bird",
    quantity: 2,
    grossInr: 398,
    discountInr: 40,
    platformFeeInr: 11,
    gstInr: 2,
    amountInr: 371,
    paymentMode: "UPI · Razorpay Route",
    status: "Paid",
    ticketId: "ticket-demo-003",
    serial: "TK8-SRJ-0084",
    scanStatus: "scanned",
    scannedAtLabel: "19 Oct · 6:18 PM",
    gateLabel: "Main Gate B",
    cardImage: demoEvents[7]!.cardImage,
  },
  {
    id: "order-demo-004",
    eventId: demoEvents[4]!.id,
    eventSlug: demoEvents[4]!.slug,
    title: demoEvents[4]!.title,
    venueName: demoEvents[4]!.venue,
    district: demoEvents[4]!.district,
    eventDate: demoEvents[4]!.startsAt,
    orderedAt: "2026-11-20T09:15:00+05:30",
    tierName: "Early Bird",
    quantity: 1,
    grossInr: 199,
    discountInr: 0,
    platformFeeInr: 6,
    gstInr: 1,
    amountInr: 206,
    paymentMode: "UPI · Razorpay Route",
    status: "Refunded",
    ticketId: "ticket-demo-004",
    serial: "TK8-LMP-0031",
    scanStatus: "refunded",
    cardImage: demoEvents[4]!.cardImage,
  },
];

export const demoOfflinePasses: OfflinePassRecord[] = [
  {
    ticketId: "ticket-demo-001",
    orderId: "order-demo-001",
    eventId: demoEvents[0]!.id,
    serial: "TK8-GEN-0412",
    eventTitle: demoEvents[0]!.title,
    venue: demoEvents[0]!.venue,
    district: demoEvents[0]!.district,
    tierName: "Early Bird · Pass 1 of 2",
    startsAt: demoEvents[0]!.startsAt,
    attendeeName: demoUserProfile.fullName,
    attendeePhone: demoUserProfile.phone,
    totpSecret: "JBSWY3DPEHPK3PXP",
    scanStatus: "valid",
    serverTimeOffsetMs: 0,
    savedAt: 1732438200000,
  },
  {
    ticketId: "ticket-demo-001b",
    orderId: "order-demo-001",
    eventId: demoEvents[0]!.id,
    serial: "TK8-GEN-0413",
    eventTitle: demoEvents[0]!.title,
    venue: demoEvents[0]!.venue,
    district: demoEvents[0]!.district,
    tierName: "Early Bird · Pass 2 of 2",
    startsAt: demoEvents[0]!.startsAt,
    attendeeName: "Riya Verma",
    attendeePhone: "+919811223344",
    totpSecret: "KRSXG5CTMVRXEZLU",
    scanStatus: "valid",
    serverTimeOffsetMs: 0,
    savedAt: 1732438200000,
  },
  {
    ticketId: "ticket-demo-002",
    orderId: "order-demo-002",
    eventId: demoEvents[1]!.id,
    serial: "TK8-CLC-0198",
    eventTitle: demoEvents[1]!.title,
    venue: demoEvents[1]!.venue,
    district: demoEvents[1]!.district,
    tierName: "GA Floor",
    startsAt: demoEvents[1]!.startsAt,
    attendeeName: demoUserProfile.fullName,
    attendeePhone: demoUserProfile.phone,
    totpSecret: "MFRGGZDFMZTWQ2LK",
    scanStatus: "valid",
    serverTimeOffsetMs: 0,
    savedAt: 1732624500000,
  },
  {
    ticketId: "ticket-demo-003",
    orderId: "order-demo-003",
    eventId: demoEvents[7]!.id,
    serial: "TK8-SRJ-0084",
    eventTitle: demoEvents[7]!.title,
    venue: demoEvents[7]!.venue,
    district: demoEvents[7]!.district,
    tierName: "Early Bird",
    startsAt: "2026-10-19T17:30:00+05:30",
    attendeeName: demoUserProfile.fullName,
    attendeePhone: demoUserProfile.phone,
    totpSecret: "NB2W45DFOIZA",
    scanStatus: "scanned",
    serverTimeOffsetMs: 0,
    savedAt: 1729000000000,
  },
];
