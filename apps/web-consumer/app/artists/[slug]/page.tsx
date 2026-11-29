import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  allArtists,
  artistBySlug,
  demoEvents,
  partitionArtistEvents,
} from "../../../lib/demo-data";
import { ArtistProfileView } from "../../../components/artist-profile-view";

export const revalidate = 30;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return allArtists.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const artist = artistBySlug(slug);
  if (!artist) return { title: "Artist not found | Tick8's" };
  return {
    title: `${artist.name} · ${artist.roleTitle} | Tick8's`,
    description: `${artist.bio ?? `${artist.name} performs across Bihar events.`} Follow ${artist.name} on Tick8's to get notified of upcoming shows.`,
    openGraph: {
      title: `${artist.name} | Tick8's Artists`,
      description: artist.bio ?? `${artist.name} performs across Bihar.`,
      type: "profile",
    },
  };
}

export default async function ArtistSlugPage({ params }: Props) {
  const { slug } = await params;
  const artist = artistBySlug(slug);
  if (!artist) notFound();

  const { upcomingEvents: upcoming, pastEvents: past } = partitionArtistEvents(artist.name, demoEvents, artist.pastAppearances ?? []);

  const peerArtists = allArtists
    .filter((a) => a.slug !== artist.slug && a.genre === artist.genre)
    .slice(0, 4);

  const fallbackPeers =
    peerArtists.length < 4
      ? [
          ...peerArtists,
          ...allArtists
            .filter(
              (a) =>
                a.slug !== artist.slug &&
                !peerArtists.some((p) => p.slug === a.slug)
            )
            .slice(0, 4 - peerArtists.length),
        ]
      : peerArtists;

  return (
    <ArtistProfileView
      artist={artist}
      upcomingEvents={upcoming}
      pastEvents={past}
      peerArtists={fallbackPeers}
    />
  );
}
