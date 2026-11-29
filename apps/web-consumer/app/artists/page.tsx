import type { Metadata } from "next";
import { allArtists, demoEvents } from "../../lib/demo-data";
import { ArtistsDirectoryView } from "../../components/artists-directory-view";

export const revalidate = 30;

export const metadata: Metadata = {
  title: "Bihar Artists Roster | Tick8's",
  description:
    "Discover performers, folk vocalists, DJs, and cultural artists performing across Bihar's events. Follow your favourites and get notified when they perform near you.",
  openGraph: {
    title: "Bihar Artists Roster | Tick8's",
    description:
      "Performers, folk vocalists, DJs, and cultural artists across Bihar events.",
    type: "website",
  },
};

export default function ArtistsPage() {
  return <ArtistsDirectoryView artists={allArtists} events={demoEvents} />;
}
