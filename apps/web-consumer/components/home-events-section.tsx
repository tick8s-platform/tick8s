"use client";

import { useMemo, useState } from "react";
import { Tick8sSkeleton } from "./tick8s-skeleton";
import "../lib/boneyard";
import type { DiscoveryEvent } from "../lib/demo-data";
import { useDistrict } from "../lib/district-context";
import { EventCardGrid } from "./event-card-grid";
import {
  FilterChipsBar,
  type HomeChipFilter,
  type HomePriceFilter,
  type HomeSortOrder,
} from "./filter-chips-bar";
import { LoadMoreButton } from "./load-more-button";

const PAGE_SIZE = 8;

export function HomeEventsSection({
  events,
  loading = false,
}: {
  events: DiscoveryEvent[];
  loading?: boolean;
}) {
  const { district } = useDistrict();
  const [activeChip, setActiveChip] = useState<HomeChipFilter>("All");
  const [priceFilter, setPriceFilter] = useState<HomePriceFilter>("all");
  const [districtOnly, setDistrictOnly] = useState(false);
  const [sortOrder, setSortOrder] = useState<HomeSortOrder>("soonest");
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);

  const handleResetAll = () => {
    setActiveChip("All");
    setPriceFilter("all");
    setDistrictOnly(false);
    setSortOrder("soonest");
    setVisibleLimit(PAGE_SIZE);
  };

  const handleSelectChip = (chip: HomeChipFilter) => {
    setActiveChip(chip);
    setVisibleLimit(PAGE_SIZE);
  };

  const filteredEvents = useMemo(() => {
    const activeDistrictLower = district.toLowerCase();

    const filtered = events.filter((event) => {
      if (
        districtOnly &&
        event.district.toLowerCase() !== activeDistrictLower
      ) {
        return false;
      }

      if (priceFilter === "under-499" && event.priceInr >= 499) {
        return false;
      }
      if (priceFilter === "500-plus" && event.priceInr < 500) {
        return false;
      }

      if (activeChip === "All") return true;

      const label = event.dateLabel.toUpperCase();
      const cat = event.category.toLowerCase();
      const tags = event.tags ?? [];
      const dayOfWeek = new Date(event.startsAt).getDay();

      switch (activeChip) {
        case "Today":
          return (
            tags.includes("today") ||
            label.includes("16 DEC") ||
            label.includes("TODAY")
          );
        case "Tomorrow":
          return (
            tags.includes("tomorrow") ||
            label.includes("18 DEC") ||
            label.includes("TOMORROW")
          );
        case "This Weekend":
          return (
            tags.includes("weekend") ||
            dayOfWeek === 0 ||
            dayOfWeek === 5 ||
            dayOfWeek === 6
          );
        case "Under 10 km":
          return (
            (typeof event.distanceKm === "number" && event.distanceKm <= 10) ||
            event.district.toLowerCase() === activeDistrictLower
          );
        case "Comedy":
          return cat === "comedy" || tags.includes("standups");
        case "Music":
          return cat === "music" || cat === "nightlife";
        case "Fests":
          return cat === "fests" || tags.includes("dandiya");
        default:
          return true;
      }
    });

    return [...filtered].sort((a, b) => {
      if (sortOrder === "price-asc") {
        return a.priceInr - b.priceInr;
      }
      // Prioritize events in the user's selected district, then sort chronologically.
      const aLocal = a.district.toLowerCase() === activeDistrictLower ? 0 : 1;
      const bLocal = b.district.toLowerCase() === activeDistrictLower ? 0 : 1;
      if (aLocal !== bLocal) return aLocal - bLocal;
      return new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime();
    });
  }, [events, district, districtOnly, priceFilter, activeChip, sortOrder]);

  const visibleEvents = filteredEvents.slice(0, visibleLimit);
  const hasMore = visibleEvents.length < filteredEvents.length;

  return (
    <Tick8sSkeleton
      name="home-events-section"
      loading={loading}
      select="viewport"
      snapshotConfig={{
        excludeSelectors: [
          ".event-poster-scrim",
          ".event-card-offer-chip",
          ".event-card-district-chip",
          "[data-no-skeleton]",
        ],
      }}
    >
      <section className="section" style={{ paddingTop: 20 }}>
        <div className="page-frame">
          <FilterChipsBar
            activeChip={activeChip}
            onSelectChip={handleSelectChip}
            priceFilter={priceFilter}
            onPriceChange={(price) => {
              setPriceFilter(price);
              setVisibleLimit(PAGE_SIZE);
            }}
            districtOnly={districtOnly}
            onToggleDistrictOnly={() => {
              setDistrictOnly((prev) => !prev);
              setVisibleLimit(PAGE_SIZE);
            }}
            sortOrder={sortOrder}
            onSortChange={setSortOrder}
            district={district}
            totalMatching={filteredEvents.length}
            onResetAll={handleResetAll}
          />
          <EventCardGrid
            events={visibleEvents}
            onResetFilters={handleResetAll}
            {...(districtOnly
              ? {
                  emptyMessage: `No ${activeChip === "All" ? "" : `${activeChip} `}events in ${district} right now.`,
                }
              : {})}
          />
          <LoadMoreButton
            visibleCount={visibleEvents.length}
            totalCount={filteredEvents.length}
            hasMore={hasMore}
            onLoadMore={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
          />
        </div>
      </section>
    </Tick8sSkeleton>
  );
}
