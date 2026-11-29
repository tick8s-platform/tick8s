"use client";

export interface LocalArtistStore {
  stars: Record<string, number>;
  follows: string[];
}

const CLIENT_KEY_STORAGE = "tick8s_artist_client_key";
const INTERACTION_STORAGE = "tick8s_artist_interactions_v1";
export const ARTIST_UPDATED_EVENT = "tick8s:artist-updated";

function safeParseStore(raw: string | null): LocalArtistStore {
  if (!raw) return { stars: {}, follows: [] };
  try {
    const parsed = JSON.parse(raw) as Partial<LocalArtistStore>;
    const stars: Record<string, number> = {};
    if (parsed.stars && typeof parsed.stars === "object") {
      for (const [slug, val] of Object.entries(parsed.stars)) {
        if (typeof val === "number" && val >= 1 && val <= 5) {
          stars[slug] = Math.round(val);
        }
      }
    }
    const follows = Array.isArray(parsed.follows)
      ? parsed.follows.filter((item): item is string => typeof item === "string")
      : [];
    return { stars, follows: [...new Set(follows)] };
  } catch {
    return { stars: {}, follows: [] };
  }
}

export function getOrCreateArtistClientKey(): string {
  if (typeof window === "undefined") return "server_render_key";
  try {
    const existing = window.localStorage.getItem(CLIENT_KEY_STORAGE);
    if (existing && /^[A-Za-z0-9_-]{8,80}$/.test(existing)) {
      return existing;
    }
    const bytes = new Uint8Array(12);
    window.crypto.getRandomValues(bytes);
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    const generated = `t8c_${hex}`;
    window.localStorage.setItem(CLIENT_KEY_STORAGE, generated);
    return generated;
  } catch {
    return "t8c_local_session_default";
  }
}

export function readLocalArtistStore(): LocalArtistStore {
  if (typeof window === "undefined") return { stars: {}, follows: [] };
  try {
    return safeParseStore(window.localStorage.getItem(INTERACTION_STORAGE));
  } catch {
    return { stars: {}, follows: [] };
  }
}

function writeLocalArtistStore(next: LocalArtistStore): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(INTERACTION_STORAGE, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(ARTIST_UPDATED_EVENT));
  } catch {
    // Ignore storage write errors in restricted browsing modes
  }
}

export function readLocalArtistInteraction(slug: string): {
  userStars: number | null;
  isFollowing: boolean;
} {
  const store = readLocalArtistStore();
  const key = slug.trim().toLowerCase();
  return {
    userStars: store.stars[key] ?? null,
    isFollowing: store.follows.includes(key),
  };
}

export function saveLocalArtistStars(slug: string, stars: number | null): void {
  const store = readLocalArtistStore();
  const key = slug.trim().toLowerCase();
  const nextStars = { ...store.stars };
  if (stars === null) {
    delete nextStars[key];
  } else {
    nextStars[key] = Math.min(5, Math.max(1, Math.round(stars)));
  }
  writeLocalArtistStore({ ...store, stars: nextStars });
}

export function saveLocalArtistFollow(slug: string, following: boolean): void {
  const store = readLocalArtistStore();
  const key = slug.trim().toLowerCase();
  const set = new Set(store.follows);
  if (following) {
    set.add(key);
  } else {
    set.delete(key);
  }
  writeLocalArtistStore({ ...store, follows: [...set] });
}
