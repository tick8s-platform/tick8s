import { z } from "zod";
import type { FastifyPluginAsync, FastifyRequest } from "fastify";
import {
  artistSlugSchema,
  clientKeySchema,
  followArtistSchema,
  rateArtistSchema,
  type ArtistDto,
  type ArtistPastAppearanceDto,
  type DiscoveryEventDto,
  type DiscoveryTierDto,
} from "@tick8s/types";
import { resolveOrCreateDbUser } from "../services/ticket-minting.js";

const listArtistsQuerySchema = z.object({
  district: z.string().trim().max(100).optional(),
  q: z.string().trim().max(100).optional(),
  featured: z.enum(["true", "false"]).optional(),
});

const artistEngagementQuerySchema = z.object({
  clientKey: clientKeySchema.optional(),
});

interface ArtistDbRow {
  id: string;
  slug: string;
  name: string;
  role_title: string;
  genre: string;
  initials: string;
  district: string;
  state: string;
  bio: string;
  expertise: unknown;
  languages: unknown;
  set_duration: string;
  instagram_handle: string | null;
  image_url: string | null;
  tone: "mint" | "amber" | "blue";
  featured_carousel: boolean;
  past_appearances: unknown;
  star_average: string | number;
  star_count: string | number;
  follower_count: string | number;
  user_stars?: number | null;
  is_following?: boolean;
}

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

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}

function toPastAppearances(value: unknown): ArtistPastAppearanceDto[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item): item is ArtistPastAppearanceDto =>
      typeof item === "object" &&
      item !== null &&
      "id" in item &&
      "title" in item &&
      "venue" in item,
  );
}

function toIso(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function mapArtistDto(row: ArtistDbRow): ArtistDto {
  const starCount = Number(row.star_count ?? 0);
  const starAverage =
    starCount > 0 ? Math.round(Number(row.star_average ?? 0) * 10) / 10 : 0;

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    roleTitle: row.role_title,
    genre: row.genre,
    initials: row.initials,
    district: row.district,
    state: row.state,
    bio: row.bio ?? "",
    expertise: toStringArray(row.expertise),
    languages: toStringArray(row.languages),
    setDuration: row.set_duration ?? "60 min live set",
    instagramHandle: row.instagram_handle ?? null,
    imageUrl: row.image_url ?? null,
    tone: row.tone,
    featuredCarousel: Boolean(row.featured_carousel),
    starAverage,
    starCount,
    followerCount: Number(row.follower_count ?? 0),
    userStars:
      typeof row.user_stars === "number" ? Number(row.user_stars) : null,
    isFollowing: Boolean(row.is_following),
    pastAppearances: toPastAppearances(row.past_appearances),
  };
}

function mapEventDto(
  row: EventDbRow,
  tiers: DiscoveryTierDto[],
): DiscoveryEventDto {
  const minPriceInr =
    tiers.length > 0 ? Math.min(...tiers.map((tier) => tier.priceInr)) : 0;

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
  };
}

async function resolveOptionalUserId(
  fastify: Parameters<FastifyPluginAsync>[0],
  request: FastifyRequest,
): Promise<string | null> {
  if (!request.headers.authorization?.startsWith("Bearer ")) return null;
  try {
    await fastify.authenticate(request);
    if (!request.user) return null;
    const dbUser = await resolveOrCreateDbUser(fastify.db, request.user);
    return dbUser.id;
  } catch {
    return null;
  }
}

async function readEngagementStats(
  fastify: Parameters<FastifyPluginAsync>[0],
  artistId: string,
  clientKey?: string,
) {
  const statsRes = await fastify.db.query<{
    star_average: string | number;
    star_count: string | number;
    follower_count: string | number;
    user_stars: number | null;
    is_following: boolean;
  }>(
    `SELECT
       COALESCE((SELECT AVG(stars)::numeric(4,2) FROM public.artist_stars WHERE artist_id = $1), 0) AS star_average,
       (SELECT COUNT(*)::int FROM public.artist_stars WHERE artist_id = $1) AS star_count,
       (SELECT COUNT(*)::int FROM public.artist_follows WHERE artist_id = $1) AS follower_count,
       (SELECT stars FROM public.artist_stars WHERE artist_id = $1 AND client_key = $2 LIMIT 1) AS user_stars,
       EXISTS(SELECT 1 FROM public.artist_follows WHERE artist_id = $1 AND client_key = $2) AS is_following`,
    [artistId, clientKey ?? ""],
  );
  const row = statsRes.rows[0];
  const starCount = Number(row?.star_count ?? 0);
  return {
    starAverage:
      starCount > 0 ? Math.round(Number(row?.star_average ?? 0) * 10) / 10 : 0,
    starCount,
    followerCount: Number(row?.follower_count ?? 0),
    userStars:
      typeof row?.user_stars === "number" ? Number(row.user_stars) : null,
    isFollowing: Boolean(row?.is_following),
  };
}

export const artistRoutes: FastifyPluginAsync = async (fastify) => {
  const handleListArtists = async (
    request: FastifyRequest,
  ) => {
    const query = listArtistsQuerySchema.parse(request.query);
    const values: unknown[] = [];
    const clauses: string[] = [];

    if (query.district && query.district.toLowerCase() !== "all") {
      values.push(query.district);
      clauses.push(`LOWER(a.district) = LOWER($${values.length})`);
    }
    if (query.featured === "true") {
      clauses.push("a.featured_carousel = true");
    }
    if (query.q) {
      values.push(query.q);
      const qIdx = values.length;
      values.push(escapeLikePattern(query.q));
      const likeIdx = values.length;
      clauses.push(
        `(a.name ILIKE '%' || $${likeIdx} || '%' ESCAPE '\\' OR a.genre ILIKE '%' || $${likeIdx} || '%' ESCAPE '\\' OR a.role_title ILIKE '%' || $${likeIdx} || '%' ESCAPE '\\' OR similarity(a.name, $${qIdx}) >= 0.2)`,
      );
    }

    const whereClause =
      clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";

    const result = await fastify.db.query<ArtistDbRow>(
      `SELECT a.id, a.slug, a.name, a.role_title, a.genre, a.initials, a.district, a.state,
              a.bio, a.expertise, a.languages, a.set_duration, a.instagram_handle, a.image_url,
              a.tone, a.featured_carousel, a.past_appearances,
              COALESCE(AVG(s.stars), 0)::numeric(4,2) AS star_average,
              COUNT(DISTINCT s.id)::int AS star_count,
              COUNT(DISTINCT f.id)::int AS follower_count
       FROM public.artists a
       LEFT JOIN public.artist_stars s ON s.artist_id = a.id
       LEFT JOIN public.artist_follows f ON f.artist_id = a.id
       ${whereClause}
       GROUP BY a.id
       ORDER BY a.featured_carousel DESC, a.name ASC`,
      values,
    );

    return {
      status: "SUCCESS",
      data: result.rows.map(mapArtistDto),
    };
  };

  fastify.get(
    "/api/v1/artists",
    { schema: { querystring: listArtistsQuerySchema } },
    handleListArtists,
  );

  fastify.get(
    "/api/v1/artists/district",
    { schema: { querystring: listArtistsQuerySchema } },
    handleListArtists,
  );

  fastify.get(
    "/api/v1/artists/:slug",
    {
      schema: {
        params: z.object({ slug: artistSlugSchema }),
        querystring: artistEngagementQuerySchema,
      },
    },
    async (request, reply) => {
      const { slug } = request.params as { slug: string };
      const { clientKey } = artistEngagementQuerySchema.parse(request.query);

      const artistResult = await fastify.db.query<ArtistDbRow>(
        `SELECT a.id, a.slug, a.name, a.role_title, a.genre, a.initials, a.district, a.state,
                a.bio, a.expertise, a.languages, a.set_duration, a.instagram_handle, a.image_url,
                a.tone, a.featured_carousel, a.past_appearances,
                COALESCE((SELECT AVG(s.stars)::numeric(4,2) FROM public.artist_stars s WHERE s.artist_id = a.id), 0) AS star_average,
                (SELECT COUNT(*)::int FROM public.artist_stars s WHERE s.artist_id = a.id) AS star_count,
                (SELECT COUNT(*)::int FROM public.artist_follows f WHERE f.artist_id = a.id) AS follower_count,
                (SELECT s.stars FROM public.artist_stars s WHERE s.artist_id = a.id AND s.client_key = $2 LIMIT 1) AS user_stars,
                EXISTS(SELECT 1 FROM public.artist_follows f WHERE f.artist_id = a.id AND f.client_key = $2) AS is_following
         FROM public.artists a
         WHERE LOWER(a.slug) = LOWER($1)
         LIMIT 1`,
        [slug, clientKey ?? ""],
      );

      const artistRow = artistResult.rows[0];
      if (!artistRow) {
        return reply.code(404).send({
          status: "ERROR",
          error: {
            code: "NOT_FOUND",
            message: "Artist not found",
            requestId: request.id,
          },
        });
      }

      const eventsResult = await fastify.db.query<EventDbRow>(
        `SELECT e.id, e.organization_id, e.slug, e.title, e.description, e.district, e.state,
                e.venue_name, e.venue_address, e.doors_open_at, e.starts_at, e.ends_at, e.status, e.entry_mode,
                e.category, e.poster_url, e.hero_url, e.offer_label, e.is_featured, e.performers, e.tags,
                EXISTS (
                  SELECT 1 FROM public.noc_clearances nc
                  WHERE nc.event_id = e.id AND nc.status = 'approved'
                ) AS noc_verified
         FROM public.events e
         WHERE e.status IN ('upcoming', 'doors_open', 'live', 'completed')
           AND e.performers @> jsonb_build_array($1::text)
         ORDER BY e.starts_at ASC`,
        [artistRow.name],
      );

      const eventIds = eventsResult.rows.map((row) => row.id);
      const tiersByEvent = new Map<string, DiscoveryTierDto[]>();
      if (eventIds.length > 0) {
        const tiersResult = await fastify.db.query<TierDbRow>(
          `SELECT id, event_id, name, description, price_inr, total_capacity, seats_sold,
                  max_per_order, squad_min_qty, squad_discount_pct
           FROM public.ticket_tiers
           WHERE event_id = ANY($1::uuid[]) AND is_active = true
           ORDER BY price_inr ASC`,
          [eventIds],
        );
        for (const tier of tiersResult.rows) {
          const priceInr = Number(tier.price_inr);
          const list = tiersByEvent.get(tier.event_id) ?? [];
          list.push({
            id: tier.id,
            eventId: tier.event_id,
            name: tier.name,
            description: tier.description ?? "",
            priceInr,
            pricePaise: Math.round(priceInr * 100),
            totalCapacity: tier.total_capacity,
            seatsSold: tier.seats_sold,
            remaining: Math.max(0, tier.total_capacity - tier.seats_sold),
            maxPerOrder: tier.max_per_order,
            squadMinQty: tier.squad_min_qty ?? 4,
            squadDiscountPct: Number(tier.squad_discount_pct ?? 15),
          });
          tiersByEvent.set(tier.event_id, list);
        }
      }

      return {
        status: "SUCCESS",
        data: {
          artist: mapArtistDto(artistRow),
          events: eventsResult.rows.map((row) =>
            mapEventDto(row, tiersByEvent.get(row.id) ?? []),
          ),
        },
      };
    },
  );

  fastify.post(
    "/api/v1/artists/:slug/star",
    {
      config: { rateLimit: { max: 20, timeWindow: "1 minute" } },
      schema: {
        params: z.object({ slug: artistSlugSchema }),
        body: rateArtistSchema,
      },
    },
    async (request, reply) => {
      const { slug } = request.params as { slug: string };
      const body = rateArtistSchema.parse(request.body);
      const userId = await resolveOptionalUserId(fastify, request);

      const artistResult = await fastify.db.query<{ id: string; slug: string }>(
        "SELECT id, slug FROM public.artists WHERE LOWER(slug) = LOWER($1) LIMIT 1",
        [slug],
      );
      const artist = artistResult.rows[0];
      if (!artist) {
        return reply.code(404).send({
          status: "ERROR",
          error: {
            code: "NOT_FOUND",
            message: "Artist not found",
            requestId: request.id,
          },
        });
      }

      await fastify.db.query(
        `INSERT INTO public.artist_stars (artist_id, user_id, client_key, stars)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (artist_id, client_key)
         DO UPDATE SET stars = EXCLUDED.stars,
                       user_id = COALESCE(public.artist_stars.user_id, EXCLUDED.user_id)
         WHERE public.artist_stars.user_id IS NULL
            OR public.artist_stars.user_id = $2`,
        [artist.id, userId, body.clientKey, body.stars],
      );

      const stats = await readEngagementStats(fastify, artist.id, body.clientKey);
      return {
        status: "SUCCESS",
        data: {
          slug: artist.slug,
          ...stats,
        },
      };
    },
  );

  fastify.delete(
    "/api/v1/artists/:slug/star",
    {
      config: { rateLimit: { max: 20, timeWindow: "1 minute" } },
      schema: {
        params: z.object({ slug: artistSlugSchema }),
        querystring: z.object({ clientKey: clientKeySchema }),
      },
    },
    async (request, reply) => {
      const { slug } = request.params as { slug: string };
      const { clientKey } = request.query as { clientKey: string };
      const userId = await resolveOptionalUserId(fastify, request);

      const artistResult = await fastify.db.query<{ id: string; slug: string }>(
        "SELECT id, slug FROM public.artists WHERE LOWER(slug) = LOWER($1) LIMIT 1",
        [slug],
      );
      const artist = artistResult.rows[0];
      if (!artist) {
        return reply.code(404).send({
          status: "ERROR",
          error: {
            code: "NOT_FOUND",
            message: "Artist not found",
            requestId: request.id,
          },
        });
      }

      await fastify.db.query(
        `DELETE FROM public.artist_stars
         WHERE artist_id = $1 AND client_key = $2
           AND (user_id IS NULL OR user_id = $3)`,
        [artist.id, clientKey, userId],
      );

      const stats = await readEngagementStats(fastify, artist.id, clientKey);
      return {
        status: "SUCCESS",
        data: {
          slug: artist.slug,
          ...stats,
        },
      };
    },
  );

  fastify.post(
    "/api/v1/artists/:slug/follow",
    {
      config: { rateLimit: { max: 20, timeWindow: "1 minute" } },
      schema: {
        params: z.object({ slug: artistSlugSchema }),
        body: followArtistSchema,
      },
    },
    async (request, reply) => {
      const { slug } = request.params as { slug: string };
      const body = followArtistSchema.parse(request.body);
      const userId = await resolveOptionalUserId(fastify, request);

      const artistResult = await fastify.db.query<{ id: string; slug: string }>(
        "SELECT id, slug FROM public.artists WHERE LOWER(slug) = LOWER($1) LIMIT 1",
        [slug],
      );
      const artist = artistResult.rows[0];
      if (!artist) {
        return reply.code(404).send({
          status: "ERROR",
          error: {
            code: "NOT_FOUND",
            message: "Artist not found",
            requestId: request.id,
          },
        });
      }

      if (body.following) {
        await fastify.db.query(
          `INSERT INTO public.artist_follows (artist_id, user_id, client_key)
           VALUES ($1, $2, $3)
           ON CONFLICT (artist_id, client_key) DO NOTHING`,
          [artist.id, userId, body.clientKey],
        );
      } else {
        await fastify.db.query(
          `DELETE FROM public.artist_follows
           WHERE artist_id = $1 AND client_key = $2
             AND (user_id IS NULL OR user_id = $3)`,
          [artist.id, body.clientKey, userId],
        );
      }

      const stats = await readEngagementStats(fastify, artist.id, body.clientKey);
      return {
        status: "SUCCESS",
        data: {
          slug: artist.slug,
          ...stats,
        },
      };
    },
  );
};
