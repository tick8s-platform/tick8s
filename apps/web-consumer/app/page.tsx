import { ArtistsDistrictCarousel } from "../components/artists-district-carousel";
import { ExploreEventsGrid } from "../components/explore-events-grid";
import { Hero3DCoverflow } from "../components/hero-3d-coverflow";
import { HomeEventsSection } from "../components/home-events-section";
import { HostBannerStrip } from "../components/host-banner-strip";
import { PlatformBentoGrid } from "../components/platform-bento-grid";
import { TrendingSpotlightRail } from "../components/trending-spotlight-rail";
import { getEvents } from "../lib/api";

export const revalidate = 30;

export default async function HomePage() {
  const events = await getEvents();
  return (
    <>
      <Hero3DCoverflow events={events} />
      <TrendingSpotlightRail events={events} />
      <ExploreEventsGrid />
      <ArtistsDistrictCarousel />
      <HomeEventsSection events={events} />
      <PlatformBentoGrid />
      <HostBannerStrip />
    </>
  );
}
