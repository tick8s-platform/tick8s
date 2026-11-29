import {
  artistByName,
  type DiscoveryEvent,
  type EventTierOption,
} from "./demo-data";

export interface EventHighlight {
  id: string;
  label: string;
  detail: string;
}

export interface EventFacility {
  id: string;
  title: string;
  note?: string;
}

export interface EventFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface EventScheduleStep {
  label: string;
  time: string;
  detail: string;
}

export function getEventGallery(event: DiscoveryEvent): string[] {
  const seen = new Set<string>();
  const images: string[] = [];
  for (const src of [
    event.heroImage,
    event.cardImage,
    ...(event.galleryUrls ?? []),
  ]) {
    const trimmed = src?.trim();
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed);
      images.push(trimmed);
    }
  }
  return images;
}

export function formatDurationLabel(
  startsAt: string,
  endsAt: string,
): string | null {
  const startMs = Date.parse(startsAt);
  const endMs = Date.parse(endsAt);
  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
    return null;
  }
  const totalMinutes = Math.round((endMs - startMs) / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours === 0) return `${mins} mins`;
  if (mins === 0) return `${hours} ${hours === 1 ? "hr" : "hrs"}`;
  return `${hours} ${hours === 1 ? "hr" : "hrs"} ${mins} mins`;
}

function formatClockTime(ms: number): string {
  return new Date(ms).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });
}

export function formatGatesOpenLabel(startsAt: string): string | null {
  const startMs = Date.parse(startsAt);
  if (Number.isNaN(startMs)) return null;
  return formatClockTime(startMs - 45 * 60000);
}

export function deriveScheduleSteps(event: DiscoveryEvent): EventScheduleStep[] {
  if (event.scheduleSteps && event.scheduleSteps.length > 0) {
    return event.scheduleSteps.map((s) => ({
      label: s.label,
      time: s.time,
      detail: s.detail,
    }));
  }

  const startMs = Date.parse(event.startsAt);
  const endMs = Date.parse(event.endsAt);
  if (Number.isNaN(startMs)) {
    return [
      {
        label: "Showtime",
        time: event.dateLabel,
        detail: `Entry opens 45 mins prior at ${event.venue}.`,
      },
    ];
  }

  const gatesMs = startMs - 45 * 60000;
  const steps: EventScheduleStep[] = [
    {
      label: "Gates open & QR check-in",
      time: formatClockTime(gatesMs),
      detail: "Keep your M-Ticket open in the Pass Vault before reaching the gate.",
    },
    {
      label: `${event.category} stage begins`,
      time: formatClockTime(startMs),
      detail:
        event.performers.length > 0
          ? `Featuring ${event.performers.join(", ")}.`
          : `Main programme starts at ${event.venue}.`,
    },
  ];

  if (!Number.isNaN(endMs) && endMs > startMs) {
    steps.push({
      label: "Curfew & wrap-up",
      time: formatClockTime(endMs),
      detail: "Last gate re-entry closes 30 mins before curfew.",
    });
  }

  return steps;
}

export function deriveEventLanguages(performers: string[]): string | null {
  const langs = new Set<string>();
  for (const name of performers) {
    const artist = artistByName(name);
    if (!artist) continue;
    for (const lang of artist.languages) {
      langs.add(lang);
    }
  }
  if (langs.size === 0) return null;
  return Array.from(langs).slice(0, 3).join(", ");
}

export function deriveEventHighlights(
  event: DiscoveryEvent,
  tiers: EventTierOption[],
): EventHighlight[] {
  const items: EventHighlight[] = [];
  const topSquadTier = tiers.find(
    (t) => (t.squadDiscountPct ?? 0) > 0 && (t.squadMinQty ?? 0) > 0,
  );

  if (topSquadTier) {
    items.push({
      id: "squad",
      label: `${topSquadTier.squadDiscountPct}% squad savings`,
      detail: `Book ${topSquadTier.squadMinQty}+ passes together on eligible tiers.`,
    });
  }

  if (event.offerLabel) {
    items.push({
      id: "offer",
      label: event.offerLabel,
      detail: "Applied automatically during checkout when eligible.",
    });
  }

  items.push({
    id: "offline-gate",
    label: "Works offline at the gate",
    detail: "Opens without mobile data once saved in your Pass Vault.",
  });

  if (items.length < 3 && event.nocVerified) {
    items.push({
      id: "noc",
      label: "District NOC cleared",
      detail: `Venue capacity and safety filed for ${event.district}.`,
    });
  }

  return items.slice(0, 3);
}

export function deriveEventFacilities(event: DiscoveryEvent): EventFacility[] {
  const category = event.category.toLowerCase();
  const list: EventFacility[] = [
    {
      id: "mticket",
      title: "Contactless M-Ticket gate lanes",
      note: "Dynamic QR refreshes every 15s; works offline once loaded.",
    },
    {
      id: "id-check",
      title: "Security & photo ID verification",
      note: "Carry a government or college photo ID matching your booking.",
    },
  ];

  if (category.includes("music") || category.includes("fest") || category.includes("nightlife")) {
    list.push({
      id: "fb-zone",
      title: "On-ground food & water counters",
      note: "UPI and cash accepted at venue stalls.",
    });
  } else if (category.includes("sports")) {
    list.push({
      id: "hydration",
      title: "Hydration & medical desk on route",
      note: "First-aid support stationed near start and finish points.",
    });
  } else {
    list.push({
      id: "seating",
      title: "First-come zone entry within your tier",
      note: "Arrive 30-45 mins early for front-section placement.",
    });
  }

  if (event.nocVerified) {
    list.push({
      id: "noc-compliance",
      title: "SDO & Local Police NOC filed",
      note: `Approved venue capacity and sound window in ${event.district}.`,
    });
  }

  return list;
}

export function deriveGateRules(event: DiscoveryEvent): string[] {
  const rules = [
    "Carry a valid physical or DigiLocker photo ID matching the pass holder name.",
    "Gate QR codes refresh every 15 seconds. Screenshots and printed photos are rejected.",
    "Once opened in your Tick8's Pass Vault, entry passes scan reliably even with zero network signal.",
    "Outside alcohol, sharp objects, and professional detachable-lens cameras are not permitted unless cleared by the organizer.",
  ];
  if (event.category.toLowerCase().includes("sports")) {
    rules[3] = "Wear running footwear and follow marshal lane instructions along the route.";
  }
  return rules;
}

export function deriveEventFaqs(
  event: DiscoveryEvent,
  tiers: EventTierOption[],
): EventFaqItem[] {
  const firstTier = tiers[0];
  const squadPct = firstTier?.squadDiscountPct ?? 0;
  const squadMin = firstTier?.squadMinQty ?? 4;

  const faqs: EventFaqItem[] = [
    {
      id: "offline-entry",
      question: "What if mobile data is weak at the venue gate?",
      answer:
        "Open your pass inside the Tick8's Pass Vault once before leaving home. Your pass stays stored on your device and scans at the gate with zero internet.",
    },
    {
      id: "screenshots",
      question: "Can I forward a screenshot of my QR code to a friend?",
      answer:
        "No. For anti-fraud protection, gate QR codes rotate every 15 seconds. Use the Transfer Pass option inside your Pass Vault to send a pass securely to a friend's phone.",
    },
    {
      id: "holds",
      question: "How long are selected passes held during checkout?",
      answer:
        "Once you proceed to checkout, your selected pass quantity is locked for 15 minutes while you complete UPI or card payment.",
    },
  ];

  if (squadPct > 0) {
    faqs.push({
      id: "squad",
      question: "How does the squad discount work?",
      answer: `Selecting ${squadMin} or more passes on an eligible tier applies up to ${squadPct}% off automatically before checkout.`,
    });
  }

  if (event.nocVerified) {
    faqs.push({
      id: "noc",
      question: "Has this event received local administration clearance?",
      answer: `Yes. The organizer has filed SDO and local police NOC records for ${event.venue} in ${event.district}.`,
    });
  }

  return faqs;
}
