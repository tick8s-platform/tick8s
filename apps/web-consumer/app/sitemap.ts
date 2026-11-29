import type { MetadataRoute } from "next";
import { allArtists, demoEvents } from "../lib/demo-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tick8s.in";
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${base}/search`, lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: `${base}/host`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/artists`, lastModified: now, changeFrequency: "daily", priority: 0.85 },
    { url: `${base}/offers`, lastModified: now, changeFrequency: "daily", priority: 0.75 },
    { url: `${base}/social`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/tickets`, lastModified: now, changeFrequency: "daily", priority: 0.7 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/profile`, lastModified: now, changeFrequency: "weekly", priority: 0.5 },
    { url: `${base}/help`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const eventRoutes: MetadataRoute.Sitemap = demoEvents.map((event) => ({
    url: `${base}/events/${event.slug}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.8,
  }));

  const artistRoutes: MetadataRoute.Sitemap = allArtists.map((artist) => ({
    url: `${base}/artists/${artist.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  return [...staticRoutes, ...eventRoutes, ...artistRoutes];
}
