import { z } from "zod";
import type { FastifyPluginAsync } from "fastify";
import type { DiscoveryEventDto, DiscoveryTierDto } from "@tick8s/types";

const querySchema = z.object({
  q: z.string().trim().max(100).optional(),
  district: z.string().trim().max(100).optional(),
  category: z.string().trim().max(80).optional(),
  date: z.enum(["today", "tomorrow", "weekend"]).optional(),
  maxPrice: z.coerce.number().int().min(0).max(100000).optional(),
  featured: z.enum(["true", "false"]).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  cursor: z.coerce.number().int().min(0).default(0),
});

interface EventDbRow {
  id: string;
  organization_id: string;
  slug: string;
  title: string;
  description: string;
  district: string;
  state: string;
  venue_name: string;
  venue_address: string;
  doors_open_at: string | Date;
  starts_at: string | Date;
  ends_at: string | Date;
  status: string;
  entry_mode?: "mticket_totp" | "eticket_pdf" | "hybrid";
  category: string;
  poster_url: string | null;
  hero_url: string | null;
  offer_label: string | null;
  is_featured: boolean;
  performers: unknown;
  tags: unknown;
  noc_verified: boolean;
  faqs?: unknown;
  terms_and_conditions?: string | null;
  gate_rules?: unknown;
  facilities?: unknown;
  gallery_urls?: unknown;
  languages?: unknown;
  age_restriction?: string | null;
  highlight_notes?: unknown;
  schedule_steps?: unknown;
}

interface TierDbRow {
  id: string;
  event_id: string;
  name: string;
  description: string;
  price_inr: string | number;
  total_capacity: number;
  seats_sold: number;
  max_per_order: number;
  squad_min_qty: number;
  squad_discount_pct: string | number;
}

function toIso(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function toTypedArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}

function mapEventDto(
  row: EventDbRow,
  tiers: DiscoveryTierDto[],
): DiscoveryEventDto {
  const minPriceInr =
    tiers.length > 0
      ? Math.min(...tiers.map((tier) => tier.priceInr))
      : 0;

  return {
    id: row.id,
    organizationId: row.organization_id,
    slug: row.slug,
    title: row.title,
    description: row.description ?? "",
    district: row.district,
    state: row.state,
    venueName: row.venue_name,
    venueAddress: row.venue_address ?? "",
    doorsOpenAt: toIso(row.doors_open_at),
    startsAt: toIso(row.starts_at),
    endsAt: toIso(row.ends_at),
    status: row.status,
    category: row.category ?? "Music",
    posterUrl: row.poster_url ?? null,
    heroUrl: row.hero_url ?? null,
    offerLabel: row.offer_label ?? null,
    isFeatured: Boolean(row.is_featured),
    performers: toStringArray(row.performers),
    tags: toStringArray(row.tags),
    minPriceInr,
    nocVerified: Boolean(row.noc_verified),
    entryMode: row.entry_mode ?? "mticket_totp",
    tiers,
    faqs: toTypedArray(row.faqs),
    termsAndConditions: row.terms_and_conditions ?? "",
    gateRules: toStringArray(row.gate_rules),
    facilities: toTypedArray(row.facilities),
    galleryUrls: toStringArray(row.gallery_urls),
    languages: toStringArray(row.languages),
    ageRestriction: row.age_restriction ?? "All Ages",
    highlightNotes: toTypedArray(row.highlight_notes),
    scheduleSteps: toTypedArray(row.schedule_steps),
  };
}

function mapTierDto(row: TierDbRow): DiscoveryTierDto {
  const priceInr = Number(row.price_inr);
  return {
    id: row.id,
    eventId: row.event_id,
    name: row.name,
    description: row.description ?? "",
    priceInr,
    pricePaise: Math.round(priceInr * 100),
    totalCapacity: row.total_capacity,
    seatsSold: row.seats_sold,
    remaining: Math.max(0, row.total_capacity - row.seats_sold),
    maxPerOrder: row.max_per_order,
    squadMinQty: row.squad_min_qty ?? 4,
    squadDiscountPct: Number(row.squad_discount_pct ?? 15),
  };
}

async function loadTiersByEventIds(
  db: Parameters<FastifyPluginAsync>[0]["db"],
  eventIds: string[],
): Promise<Map<string, DiscoveryTierDto[]>> {
  const map = new Map<string, DiscoveryTierDto[]>();
  if (eventIds.length === 0) return map;

  const result = await db.query<TierDbRow>(
    `SELECT id, event_id, name, description, price_inr, total_capacity, seats_sold,
            max_per_order, squad_min_qty, squad_discount_pct
     FROM public.ticket_tiers
     WHERE event_id = ANY($1::uuid[]) AND is_active = true
     ORDER BY price_inr ASC`,
    [eventIds],
  );

  for (const row of result.rows) {
    const list = map.get(row.event_id) ?? [];
    list.push(mapTierDto(row));
    map.set(row.event_id, list);
  }
  return map;
}

export const eventRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get(
    "/api/v1/events",
    { schema: { querystring: querySchema } },
    async (request) => {
      const query = querySchema.parse(request.query);
      const values: unknown[] = [query.limit, query.cursor];
      const clauses = ["e.status IN ('upcoming','doors_open','live')"];

      if (query.q) {
        values.push(query.q);
        const qIdx = values.length;
        values.push(escapeLikePattern(query.q));
        const likeIdx = values.length;
        clauses.push(
          `(e.search_document @@ plainto_tsquery('simple', $${qIdx}) OR e.title ILIKE '%' || $${likeIdx} || '%' ESCAPE '\\' OR e.venue_name ILIKE '%' || $${likeIdx} || '%' ESCAPE '\\' OR similarity(e.title, $${qIdx}) >= 0.2)`,
        );
      }

      if (query.district && query.district.toLowerCase() !== "all") {
        values.push(query.district);
        clauses.push(`LOWER(e.district) = LOWER($${values.length})`);
      }

      if (query.category && query.category.toLowerCase() !== "all") {
        values.push(escapeLikePattern(query.category.replace(/-/g, " ")));
        clauses.push(
          `LOWER(REPLACE(e.category, '&', '')) LIKE '%' || LOWER(REPLACE($${values.length}, '&', '')) || '%' ESCAPE '\\'`,
        );
      }

      if (query.featured === "true") {
        clauses.push("e.is_featured = true");
      }

      if (query.date === "today") {
        clauses.push(
          "(e.starts_at::date = (now() AT TIME ZONE 'Asia/Kolkata')::date OR 'today' = ANY(e.tags))",
        );
      } else if (query.date === "tomorrow") {
        clauses.push(
          "(e.starts_at::date = ((now() AT TIME ZONE 'Asia/Kolkata')::date + 1) OR 'tomorrow' = ANY(e.tags))",
        );
      } else if (query.date === "weekend") {
        clauses.push(
          "(EXTRACT(DOW FROM (e.starts_at AT TIME ZONE 'Asia/Kolkata')) IN (0, 5, 6) OR 'weekend' = ANY(e.tags))",
        );
      }

      if (query.maxPrice !== undefined) {
        values.push(query.maxPrice);
        clauses.push(
          `EXISTS (SELECT 1 FROM public.ticket_tiers tt WHERE tt.event_id = e.id AND tt.is_active = true AND tt.price_inr <= $${values.length})`,
        );
      }

      const result = await fastify.db.query<EventDbRow>(
        `SELECT e.id, e.organization_id, e.slug, e.title, e.description, e.district, e.state,
                e.venue_name, e.venue_address, e.doors_open_at, e.starts_at, e.ends_at, e.status, e.entry_mode,
                e.category, e.poster_url, e.hero_url, e.offer_label, e.is_featured, e.performers, e.tags,
                e.faqs, e.terms_and_conditions, e.gate_rules, e.facilities, e.gallery_urls,
                e.languages, e.age_restriction, e.highlight_notes, e.schedule_steps,
                EXISTS (
                  SELECT 1 FROM public.noc_clearances nc
                  WHERE nc.event_id = e.id AND nc.status = 'approved'
                ) AS noc_verified
         FROM public.events e
         WHERE ${clauses.join(" AND ")}
         ORDER BY e.is_featured DESC, e.starts_at ASC, e.id ASC
         OFFSET $2 LIMIT $1`,
        values,
      );

      const tiersByEvent = await loadTiersByEventIds(
        fastify.db,
        result.rows.map((row) => row.id),
      );

      return {
        status: "SUCCESS",
        data: result.rows.map((row) =>
          mapEventDto(row, tiersByEvent.get(row.id) ?? []),
        ),
      };
    },
  );

  fastify.get(
    "/api/v1/events/:slug",
    {
      schema: {
        params: z.object({
          slug: z
            .string()
            .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/i)
            .max(100),
        }),
      },
    },
    async (request, reply) => {
      const params = request.params as { slug: string };
      const isUuid =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          params.slug,
        );
      const result = await fastify.db.query<EventDbRow>(
        `SELECT e.id, e.organization_id, e.slug, e.title, e.description, e.district, e.state,
                e.venue_name, e.venue_address, e.doors_open_at, e.starts_at, e.ends_at, e.status, e.entry_mode,
                e.category, e.poster_url, e.hero_url, e.offer_label, e.is_featured, e.performers, e.tags,
                e.faqs, e.terms_and_conditions, e.gate_rules, e.facilities, e.gallery_urls,
                e.languages, e.age_restriction, e.highlight_notes, e.schedule_steps,
                EXISTS (
                  SELECT 1 FROM public.noc_clearances nc
                  WHERE nc.event_id = e.id AND nc.status = 'approved'
                ) AS noc_verified
         FROM public.events e
         WHERE ${isUuid ? "e.id::text = $1" : "e.slug = $1"} AND e.status IN ($2, $3, $4)`,
        [params.slug, "upcoming", "doors_open", "live"],
      );
      const event = result.rows[0];
      if (!event) {
        return reply.code(404).send({
          status: "ERROR",
          error: {
            code: "NOT_FOUND",
            message: "Event not found",
            requestId: request.id,
          },
        });
      }

      const tiersByEvent = await loadTiersByEventIds(fastify.db, [event.id]);
      return {
        status: "SUCCESS",
        data: mapEventDto(event, tiersByEvent.get(event.id) ?? []),
      };
    },
  );
};
