"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Tick8sSkeleton } from "./tick8s-skeleton";
import "../lib/boneyard";
import {
  MagnifyingGlass,
  CalendarBlank,
  CaretDown,
  Check,
  MapPin,
  CurrencyInr,
  SlidersHorizontal,
  XCircle,
  X,
  ArrowsCounterClockwise,
  ArrowRight,
  SquaresFour,
  Rows,
} from "@phosphor-icons/react";
import type { DiscoveryEvent } from "../lib/demo-data";
import { Button } from "@/components/ui/button";
import { allArtists } from "../lib/demo-data";
import { DISTRICTS } from "../lib/district-context";

const categories = [
  "All",
  "Music",
  "Parties",
  "Nightlife",
  "Comedy",
  "Workshops",
  "Activities",
  "Theatre",
  "Food & Drinks",
  "Social Mixers",
  "Fests",
  "Sports",
] as const;

const dates = ["Any Date", "Today", "Tomorrow", "This Weekend"] as const;
const prices = ["All Prices", "Under ₹499", "₹500–₹999", "VIP ₹1,000+"] as const;

type CategoryFilter = (typeof categories)[number];
type DateFilter = (typeof dates)[number];
type PriceFilter = (typeof prices)[number];
type ViewMode = "grid" | "list";
type OpenFilterMenu = null | "date" | "price" | "district" | "mobile-sheet";

function SearchPosterImage({
  src,
  alt,
  sizes,
  className,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
}) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div
      className="tick8s-slot"
      data-ready={loaded || undefined}
      style={{ position: "absolute", inset: 0 }}
    >
      <div
        className="tick8s-sk-bar tick8s-sk-bar--surface tick8s-slot-sk"
        style={{ width: "100%", height: "100%" }}
        aria-hidden="true"
      />
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        style={{ objectFit: "cover" }}
        className={`tick8s-slot-real ${className ?? ""}`.trim()}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
      />
    </div>
  );
}

export function SearchMatrix({
  events,
  loading = false,
}: {
  events: DiscoveryEvent[];
  loading?: boolean;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();

  // Input ref for keyboard shortcut focus
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Initialize state from search parameters
  const initialQuery = searchParams.get("q") ?? "";
  const initialCategoryParam = searchParams.get("category") ?? "";
  const initialDateParam = searchParams.get("date") ?? "";
  const initialPriceParam = searchParams.get("price") ?? "";
  const initialDistrictParam = searchParams.get("district") ?? "";
  const offersOnly = searchParams.get("offers") === "true";
  const activeTag = (searchParams.get("tag") ?? "").trim().toLowerCase();

  const resolveInitialCategory = (param: string): CategoryFilter => {
    if (!param) return "All";
    const cleaned = param.toLowerCase().replace(/[-_]/g, " ").trim();
    if (cleaned === "music" || cleaned.includes("concert")) return "Music";
    if (cleaned === "parties" || cleaned === "party") return "Parties";
    if (cleaned === "nightlife" || cleaned.includes("club")) return "Nightlife";
    if (cleaned === "comedy" || cleaned.includes("standup")) return "Comedy";
    if (cleaned === "workshops" || cleaned.includes("workshop") || cleaned.includes("meetup")) return "Workshops";
    if (cleaned === "activities" || cleaned === "activity") return "Activities";
    if (cleaned === "theatre" || cleaned === "theater") return "Theatre";
    if (cleaned.includes("food") || cleaned.includes("drink")) return "Food & Drinks";
    if (cleaned.includes("social") || cleaned.includes("mixer")) return "Social Mixers";
    if (cleaned.includes("fest") || cleaned.includes("dandiya") || cleaned.includes("garba")) return "Fests";
    if (cleaned.includes("sport") || cleaned.includes("fitness")) return "Sports";
    return "All";
  };

  const resolveInitialDate = (param: string): DateFilter => {
    const found = dates.find((d) => d.toLowerCase() === param.toLowerCase());
    return found ?? "Any Date";
  };

  const resolveInitialPrice = (param: string): PriceFilter => {
    const found = prices.find((p) => p.toLowerCase() === param.toLowerCase());
    return found ?? "All Prices";
  };

  const [query, setQuery] = useState(initialQuery);
  const [debounced, setDebounced] = useState(initialQuery.trim().toLowerCase());
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>(
    resolveInitialCategory(initialCategoryParam)
  );
  const [activeDate, setActiveDate] = useState<DateFilter>(
    resolveInitialDate(initialDateParam)
  );
  const [activePrice, setActivePrice] = useState<PriceFilter>(
    resolveInitialPrice(initialPriceParam)
  );
  // District comes from the navbar picker (?district=) and acts as a hard location filter.
  const activeDistrict = initialDistrictParam
    ? initialDistrictParam.trim()
    : "";
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [sortBy, setSortBy] = useState<"soonest" | "price-asc">("soonest");
  const [isTyping, setIsTyping] = useState(false);
  const [openMenu, setOpenMenu] = useState<OpenFilterMenu>(null);
  const filterBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openMenu) return;
    const prevOverflow =
      openMenu === "mobile-sheet" ? document.body.style.overflow : "";
    if (openMenu === "mobile-sheet") {
      document.body.style.overflow = "hidden";
    }

    const handleClickOutside = (e: MouseEvent) => {
      if (
        openMenu !== "mobile-sheet" &&
        filterBarRef.current &&
        !filterBarRef.current.contains(e.target as Node)
      ) {
        setOpenMenu(null);
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      if (openMenu === "mobile-sheet") {
        document.body.style.overflow = prevOverflow;
      }
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [openMenu]);

  // Global Command+K / Ctrl+K and '/' shortcut listener to focus search input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeElement = document.activeElement;
      const isInputActive =
        activeElement instanceof HTMLInputElement ||
        activeElement instanceof HTMLTextAreaElement;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "/" && !isInputActive) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Sync external search params changes (e.g. back/forward navigation or subnav links)
  useEffect(() => {
    const urlQuery = searchParams.get("q") ?? "";
    setQuery(urlQuery);
    setDebounced(urlQuery.trim().toLowerCase());

    const catParam = searchParams.get("category") ?? "";
    setActiveCategory(resolveInitialCategory(catParam));

    const dateParam = searchParams.get("date") ?? "";
    setActiveDate(resolveInitialDate(dateParam));

    const priceParam = searchParams.get("price") ?? "";
    setActivePrice(resolveInitialPrice(priceParam));
  }, [searchParams]);

  // Debounce query and sync state with URL query parameters
  useEffect(() => {
    setIsTyping(true);
    const timer = window.setTimeout(() => {
      const trimmed = query.trim().toLowerCase();
      setDebounced(trimmed);
      setIsTyping(false);

      startTransition(() => {
        const currentSearch =
          typeof window !== "undefined"
            ? window.location.search
            : searchParams.toString();
        const nextParams = new URLSearchParams(currentSearch);

        if (trimmed) {
          nextParams.set("q", trimmed);
        } else {
          nextParams.delete("q");
        }

        if (activeCategory !== "All") {
          nextParams.set(
            "category",
            activeCategory.toLowerCase().replace(/\s+/g, "-")
          );
        } else {
          nextParams.delete("category");
        }

        if (activeDate !== "Any Date") {
          nextParams.set("date", activeDate.toLowerCase());
        } else {
          nextParams.delete("date");
        }

        if (activePrice !== "All Prices") {
          nextParams.set("price", activePrice.toLowerCase());
        } else {
          nextParams.delete("price");
        }

        const queryString = nextParams.toString();
        const currentNormalized = new URLSearchParams(currentSearch).toString();
        if (queryString !== currentNormalized) {
          const nextUrl = queryString ? `${pathname}?${queryString}` : pathname;
          router.replace(nextUrl, { scroll: false });
        }
      });
    }, 180);

    return () => window.clearTimeout(timer);
  }, [query, activeCategory, activeDate, activePrice, pathname, router]);

  // Reset all filters and search query
  const handleResetAll = () => {
    setQuery("");
    setDebounced("");
    setActiveCategory("All");
    setActiveDate("Any Date");
    setActivePrice("All Prices");
    setSortBy("soonest");
    startTransition(() => {
      const cleared = new URLSearchParams();
      if (activeDistrict) cleared.set("district", activeDistrict);
      const qs = cleared.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
    searchInputRef.current?.focus();
  };

  const setDistrictFilter = (nextDistrict: string) => {
    startTransition(() => {
      const nextParams = new URLSearchParams(searchParams.toString());
      if (nextDistrict) {
        nextParams.set("district", nextDistrict);
      } else {
        nextParams.delete("district");
      }
      const qs = nextParams.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  };

  const clearDistrictFilter = () => {
    setDistrictFilter("");
  };

  const activeRefineCount =
    (activeDate !== "Any Date" ? 1 : 0) +
    (activePrice !== "All Prices" ? 1 : 0) +
    (activeDistrict ? 1 : 0);

  const handleClearToolbarFilters = () => {
    setActiveDate("Any Date");
    setActivePrice("All Prices");
    setSortBy("soonest");
    if (activeDistrict) {
      setDistrictFilter("");
    }
    setOpenMenu(null);
  };

  const hasActiveFilters =
    Boolean(debounced) ||
    activeCategory !== "All" ||
    activeDate !== "Any Date" ||
    activePrice !== "All Prices" ||
    offersOnly ||
    Boolean(activeTag);

  // Filter calculation
  const filtered = useMemo(() => {
    const result = events.filter((event) => {
      // 1. Text Search matching
      const haystack = `${event.title} ${event.category} ${event.venue} ${event.district} ${event.description} ${event.performers.join(" ")}`.toLowerCase();
      const matchesText = !debounced || haystack.includes(debounced);

      // 2. Category matching
      let matchesCat = true;
      if (activeCategory !== "All") {
        const eventCat = event.category.toLowerCase();
        if (activeCategory === "Music") {
          matchesCat = eventCat.includes("music");
        } else if (activeCategory === "Parties") {
          matchesCat =
            eventCat.includes("part") ||
            eventCat === "nightlife" ||
            eventCat.includes("club") ||
            event.slug.includes("after-dark") ||
            event.slug.includes("dandiya") ||
            event.title.toLowerCase().includes("night");
        } else if (activeCategory === "Nightlife") {
          matchesCat =
            eventCat === "nightlife" ||
            eventCat.includes("club") ||
            event.slug.includes("after-dark") ||
            event.title.toLowerCase().includes("night");
        } else if (activeCategory === "Comedy") {
          matchesCat = eventCat.includes("comedy");
        } else if (activeCategory === "Workshops") {
          matchesCat =
            eventCat.includes("workshop") ||
            eventCat.includes("meetup") ||
            eventCat.includes("social") ||
            eventCat.includes("theat");
        } else if (activeCategory === "Activities") {
          matchesCat =
            eventCat.includes("activit") ||
            eventCat.includes("sport") ||
            eventCat.includes("social") ||
            eventCat.includes("fest");
        } else if (activeCategory === "Theatre") {
          matchesCat = eventCat.includes("theat");
        } else if (activeCategory === "Food & Drinks") {
          matchesCat =
            eventCat.includes("food") ||
            eventCat.includes("drink") ||
            event.title.toLowerCase().includes("chai");
        } else if (activeCategory === "Social Mixers") {
          matchesCat = eventCat.includes("social") || eventCat.includes("mixer");
        } else if (activeCategory === "Fests") {
          matchesCat = eventCat.includes("fest") || event.slug.includes("dandiya");
        } else if (activeCategory === "Sports") {
          matchesCat = eventCat.includes("sport");
        }
      }

      // 3. Price matching
      let matchesPrice = true;
      if (activePrice === "Under ₹499") {
        matchesPrice = event.priceInr < 499;
      } else if (activePrice === "₹500–₹999") {
        matchesPrice = event.priceInr >= 499 && event.priceInr <= 999;
      } else if (activePrice === "VIP ₹1,000+") {
        matchesPrice = event.priceInr >= 1000;
      }

      // 4. District matching (set via the navbar district picker)
      const matchesDistrict =
        !activeDistrict ||
        event.district.toLowerCase() === activeDistrict.toLowerCase();

      // 5. Date matching (supports live dates & robust demo calendar events)
      let matchesDate = true;
      if (activeDate !== "Any Date") {
        const eventDate = new Date(event.startsAt);
        const dayOfWeek = eventDate.getDay(); // 0 = Sun, 5 = Fri, 6 = Sat
        const label = event.dateLabel.toUpperCase();

        if (activeDate === "Today") {
          matchesDate =
            label.includes("16 DEC") ||
            label.includes("TODAY") ||
            label.includes("18 DEC");
        } else if (activeDate === "Tomorrow") {
          matchesDate =
            label.includes("18 DEC") ||
            label.includes("20 OCT") ||
            label.includes("TOMORROW");
        } else if (activeDate === "This Weekend") {
          matchesDate =
            dayOfWeek === 0 ||
            dayOfWeek === 5 ||
            dayOfWeek === 6 ||
            label.includes("18 DEC") ||
            label.includes("WEEKEND");
        }
      }

      // 6. Offers & Tag matching (from subnav / footer links)
      const matchesOffers = !offersOnly || Boolean(event.offerLabel);
      const matchesTag =
        !activeTag ||
        (event.tags ?? []).some((t) => t.toLowerCase() === activeTag) ||
        event.category.toLowerCase().includes(activeTag) ||
        event.title.toLowerCase().includes(activeTag);

      return (
        matchesText &&
        matchesCat &&
        matchesPrice &&
        matchesDate &&
        matchesDistrict &&
        matchesOffers &&
        matchesTag
      );
    });

    if (sortBy === "price-asc") {
      return [...result].sort((a, b) => a.priceInr - b.priceInr);
    }
    return result;
  }, [events, debounced, activeCategory, activePrice, activeDate, activeDistrict, offersOnly, activeTag, sortBy]);

  return (
    <Tick8sSkeleton
      name="search-matrix"
      loading={loading}
      select="viewport"
      snapshotConfig={{
        excludeSelectors: [
          ".poster-gradient-scrim",
          ".card-category-badge",
          ".card-district-chip",
          "[data-no-skeleton]",
        ],
      }}
    >
      <div className="search-matrix-root">
      {/* ----------------- Search Header & Hero Section ----------------- */}
      <div className="search-hero-header">
        {/* Dynamic Display Heading */}
        <div className="search-title-row">
          <h1 className="search-main-heading display">
            {debounced ? (
              <>
                Results for <span className="query-highlight">“{query.trim()}”</span>
              </>
            ) : offersOnly ? (
              <>Pass Offers &amp; Deals</>
            ) : activeTag ? (
              <>#{activeTag} Events</>
            ) : activeCategory !== "All" ? (
              <>{activeCategory} Events</>
            ) : activeDistrict ? (
              <>Explore {activeDistrict} Events</>
            ) : (
              <>Explore Live Events</>
            )}
          </h1>

          <div className="search-header-meta">
            {activeDistrict && (
              <div className="district-location-badge">
                <MapPin size={14} weight="fill" className="district-pin-icon" aria-hidden="true" />
                <span className="district-name">{activeDistrict}, BR</span>
                <button
                  type="button"
                  onClick={clearDistrictFilter}
                  className="district-clear-btn"
                  aria-label={`Clear district filter ${activeDistrict}`}
                >
                  <X size={12} weight="bold" aria-hidden="true" />
                </button>
              </div>
            )}

            <span className="result-count-badge tabular">
              {filtered.length} {filtered.length === 1 ? "event" : "events"}
            </span>

            {hasActiveFilters && (
              <Button
                type="button"
                variant="destructive-outline"
                size="sm"
                onClick={handleResetAll}
                aria-label="Clear all search filters and query"
              >
                <XCircle size={16} weight="bold" aria-hidden="true" />
                <span>Clear all</span>
              </Button>
            )}
          </div>
        </div>

        <p className="search-hero-subtitle">
          Hyperlocal live music, nightlife, campus fests & standup comedy. Zero markup, 100% verified access.
        </p>
      </div>

      {/* ----------------- Search Input Capsule (High-Gloss Dark Capsule) ----------------- */}
      <div className="search-input-capsule-wrapper">
        <div
          className="search-input-capsule"
          onClick={() => searchInputRef.current?.focus()}
        >
          <div className="search-input-left-addon">
            <MagnifyingGlass
              size={20}
              weight="bold"
              className="search-lens-icon"
            />
          </div>

          <input
            ref={searchInputRef}
            suppressHydrationWarning
            type="search"
            inputMode="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events, artists, or venues"
            aria-label="Search events by artist, title, venue, or district"
            className="search-core-input"
          />

          <div className="search-input-right-addons">
            {/* Active search pulse indicator */}
            {isTyping && (
              <span
                className="search-typing-indicator"
                title="Searching..."
                aria-label="Filtering events"
              />
            )}

            {/* Clear Query Button */}
            {query.length > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setQuery("");
                  searchInputRef.current?.focus();
                }}
                className="search-clear-input-btn"
                aria-label="Clear search text"
              >
                <X size={16} weight="bold" />
              </button>
            )}

            {/* Subtle Command+K / Ctrl+K Shortcut Badge */}
            <div className="search-kbd-badge tabular hide-mobile" title="Keyboard shortcut">
              <span>⌘</span>
              <span>K</span>
            </div>
          </div>
        </div>
      </div>

      {/* ----------------- Minimalist Filter System ----------------- */}
      <div className="filters-container" ref={filterBarRef}>
        {/* Row 1: Clean Borderless Category Strip */}
        <div
          className="sm-cat-rail"
          role="tablist"
          aria-label="Filter events by category"
        >
          {categories.map((cat) => {
            const isActive = cat === activeCategory;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(cat)}
                className={`sm-cat-tab ${isActive ? "is-active" : ""}`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Row 2 (Desktop): Single Quiet Toolbar with Popover Dropdowns */}
        <div className="sm-toolbar-desktop">
          <div className="sm-toolbar-left">
            {/* Date Dropdown */}
            <div className="sm-dropdown-wrap">
              <button
                type="button"
                aria-expanded={openMenu === "date"}
                aria-haspopup="menu"
                onClick={() => setOpenMenu((m) => (m === "date" ? null : "date"))}
                className={`sm-trigger-btn ${activeDate !== "Any Date" ? "is-filtered" : ""}`}
              >
                <CalendarBlank size={15} weight="regular" aria-hidden="true" />
                <span>{activeDate === "Any Date" ? "Date" : activeDate}</span>
                <CaretDown
                  size={13}
                  weight="bold"
                  className={`sm-caret ${openMenu === "date" ? "is-open" : ""}`}
                  aria-hidden="true"
                />
              </button>

              {openMenu === "date" && (
                <div className="sm-popover-menu" role="menu" aria-label="Filter by date">
                  {dates.map((d) => {
                    const selected = d === activeDate;
                    return (
                      <button
                        key={d}
                        type="button"
                        role="menuitemradio"
                        aria-checked={selected}
                        onClick={() => {
                          setActiveDate(d);
                          setOpenMenu(null);
                        }}
                        className={`sm-menu-opt ${selected ? "is-selected" : ""}`}
                      >
                        <span>{d}</span>
                        {selected && <Check size={14} weight="bold" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Price Dropdown */}
            <div className="sm-dropdown-wrap">
              <button
                type="button"
                aria-expanded={openMenu === "price"}
                aria-haspopup="menu"
                onClick={() => setOpenMenu((m) => (m === "price" ? null : "price"))}
                className={`sm-trigger-btn ${activePrice !== "All Prices" ? "is-filtered" : ""}`}
              >
                <CurrencyInr size={15} weight="regular" aria-hidden="true" />
                <span>{activePrice === "All Prices" ? "Price" : activePrice}</span>
                <CaretDown
                  size={13}
                  weight="bold"
                  className={`sm-caret ${openMenu === "price" ? "is-open" : ""}`}
                  aria-hidden="true"
                />
              </button>

              {openMenu === "price" && (
                <div className="sm-popover-menu" role="menu" aria-label="Filter by price">
                  {prices.map((p) => {
                    const selected = p === activePrice;
                    return (
                      <button
                        key={p}
                        type="button"
                        role="menuitemradio"
                        aria-checked={selected}
                        onClick={() => {
                          setActivePrice(p);
                          setOpenMenu(null);
                        }}
                        className={`sm-menu-opt ${selected ? "is-selected" : ""}`}
                      >
                        <span>{p}</span>
                        {selected && <Check size={14} weight="bold" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* District Dropdown */}
            <div className="sm-dropdown-wrap">
              <button
                type="button"
                aria-expanded={openMenu === "district"}
                aria-haspopup="menu"
                onClick={() => setOpenMenu((m) => (m === "district" ? null : "district"))}
                className={`sm-trigger-btn ${activeDistrict ? "is-filtered" : ""}`}
              >
                <MapPin size={15} weight="regular" aria-hidden="true" />
                <span>{activeDistrict || "All Bihar"}</span>
                <CaretDown
                  size={13}
                  weight="bold"
                  className={`sm-caret ${openMenu === "district" ? "is-open" : ""}`}
                  aria-hidden="true"
                />
              </button>

              {openMenu === "district" && (
                <div className="sm-popover-menu" role="menu" aria-label="Filter by district">
                  <button
                    type="button"
                    role="menuitemradio"
                    aria-checked={!activeDistrict}
                    onClick={() => {
                      setDistrictFilter("");
                      setOpenMenu(null);
                    }}
                    className={`sm-menu-opt ${!activeDistrict ? "is-selected" : ""}`}
                  >
                    <span>All Bihar</span>
                    {!activeDistrict && <Check size={14} weight="bold" aria-hidden="true" />}
                  </button>
                  {DISTRICTS.map((d) => {
                    const selected =
                      activeDistrict.toLowerCase() === d.name.toLowerCase();
                    return (
                      <button
                        key={d.name}
                        type="button"
                        role="menuitemradio"
                        aria-checked={selected}
                        onClick={() => {
                          setDistrictFilter(selected ? "" : d.name);
                          setOpenMenu(null);
                        }}
                        className={`sm-menu-opt ${selected ? "is-selected" : ""}`}
                      >
                        <span>{d.name}</span>
                        {selected && <Check size={14} weight="bold" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {(activeRefineCount > 0 || sortBy !== "soonest") && (
              <button
                type="button"
                onClick={handleClearToolbarFilters}
                className="sm-clear-link"
              >
                Reset
              </button>
            )}
          </div>

          <div className="sm-toolbar-right">
            <button
              type="button"
              onClick={() =>
                setSortBy((prev) => (prev === "soonest" ? "price-asc" : "soonest"))
              }
              className={`sm-trigger-btn ${sortBy === "price-asc" ? "is-filtered" : ""}`}
              aria-label="Toggle sort order"
            >
              <span>{sortBy === "price-asc" ? "Price: Low ↑" : "Sort: Soonest"}</span>
            </button>

            <div
              className="view-mode-toggle-group"
              aria-label="Change presentation layout"
            >
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`view-toggle-btn ${viewMode === "grid" ? "view-toggle-active" : ""}`}
                aria-label="Grid layout"
                title="Grid view"
              >
                <SquaresFour
                  size={18}
                  weight={viewMode === "grid" ? "fill" : "regular"}
                  aria-hidden="true"
                />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`view-toggle-btn ${viewMode === "list" ? "view-toggle-active" : ""}`}
                aria-label="List layout"
                title="List view"
              >
                <Rows
                  size={18}
                  weight={viewMode === "list" ? "fill" : "regular"}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>

        {/* Row 2 (Mobile): Clean Single-Row Toolbar + Bottom Sheet */}
        <div className="sm-toolbar-mobile">
          <div className="sm-mobile-scroll">
            <button
              type="button"
              aria-expanded={openMenu === "mobile-sheet"}
              aria-haspopup="dialog"
              onClick={() => setOpenMenu("mobile-sheet")}
              className={`sm-trigger-btn ${activeRefineCount > 0 || sortBy !== "soonest" ? "is-filtered" : ""}`}
            >
              <SlidersHorizontal size={15} weight="bold" aria-hidden="true" />
              <span>Filters</span>
              {(activeRefineCount > 0 || sortBy !== "soonest") && (
                <span className="sm-count-badge tabular">
                  {activeRefineCount + (sortBy !== "soonest" ? 1 : 0)}
                </span>
              )}
            </button>

            {activeDate !== "Any Date" ? (
              <button
                type="button"
                onClick={() => setActiveDate("Any Date")}
                className="sm-active-chip"
                aria-label={`Remove date filter ${activeDate}`}
              >
                <span>{activeDate}</span>
                <X size={12} weight="bold" aria-hidden="true" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setActiveDate("Today")}
                  className="sm-trigger-btn sm-quick-chip"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDate("This Weekend")}
                  className="sm-trigger-btn sm-quick-chip"
                >
                  This Weekend
                </button>
              </>
            )}

            {activePrice !== "All Prices" && (
              <button
                type="button"
                onClick={() => setActivePrice("All Prices")}
                className="sm-active-chip"
                aria-label={`Remove price filter ${activePrice}`}
              >
                <span>{activePrice}</span>
                <X size={12} weight="bold" aria-hidden="true" />
              </button>
            )}

            {activeDistrict && (
              <button
                type="button"
                onClick={() => setDistrictFilter("")}
                className="sm-active-chip"
                aria-label={`Remove district filter ${activeDistrict}`}
              >
                <span>{activeDistrict}</span>
                <X size={12} weight="bold" aria-hidden="true" />
              </button>
            )}

            {sortBy === "price-asc" && (
              <button
                type="button"
                onClick={() => setSortBy("soonest")}
                className="sm-active-chip"
                aria-label="Reset sort to soonest"
              >
                <span>Price: Low ↑</span>
                <X size={12} weight="bold" aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            className="view-mode-toggle-group sm-mobile-view-group"
            aria-label="Change presentation layout"
          >
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`view-toggle-btn ${viewMode === "grid" ? "view-toggle-active" : ""}`}
              aria-label="Grid layout"
            >
              <SquaresFour
                size={18}
                weight={viewMode === "grid" ? "fill" : "regular"}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`view-toggle-btn ${viewMode === "list" ? "view-toggle-active" : ""}`}
              aria-label="List layout"
            >
              <Rows
                size={18}
                weight={viewMode === "list" ? "fill" : "regular"}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Refine Filters Bottom Sheet */}
      {openMenu === "mobile-sheet" && (
        <div
          className="sm-sheet-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpenMenu(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filter and sort events"
            className="sm-sheet-panel"
          >
            <div className="sm-sheet-head">
              <h2 className="display sm-sheet-title">Filters &amp; sort</h2>
              <button
                type="button"
                onClick={() => setOpenMenu(null)}
                className="sm-sheet-close"
                aria-label="Close filters"
              >
                <X size={18} weight="bold" aria-hidden="true" />
              </button>
            </div>

            <div className="sm-sheet-body">
              <div className="sm-sheet-group">
                <div className="sm-sheet-label">Date</div>
                <div className="sm-sheet-options">
                  {dates.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setActiveDate(d)}
                      className={`sm-sheet-pill ${activeDate === d ? "is-selected" : ""}`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div className="sm-sheet-group">
                <div className="sm-sheet-label">Price</div>
                <div className="sm-sheet-options">
                  {prices.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setActivePrice(p)}
                      className={`sm-sheet-pill ${activePrice === p ? "is-selected" : ""}`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="sm-sheet-group">
                <div className="sm-sheet-label">District</div>
                <div className="sm-sheet-options">
                  <button
                    type="button"
                    onClick={() => setDistrictFilter("")}
                    className={`sm-sheet-pill ${!activeDistrict ? "is-selected" : ""}`}
                  >
                    All Bihar
                  </button>
                  {DISTRICTS.map((d) => {
                    const selected =
                      activeDistrict.toLowerCase() === d.name.toLowerCase();
                    return (
                      <button
                        key={d.name}
                        type="button"
                        onClick={() => setDistrictFilter(selected ? "" : d.name)}
                        className={`sm-sheet-pill ${selected ? "is-selected" : ""}`}
                      >
                        {d.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="sm-sheet-group">
                <div className="sm-sheet-label">Sort by</div>
                <div className="sm-sheet-options">
                  <button
                    type="button"
                    onClick={() => setSortBy("soonest")}
                    className={`sm-sheet-pill ${sortBy === "soonest" ? "is-selected" : ""}`}
                  >
                    Soonest
                  </button>
                  <button
                    type="button"
                    onClick={() => setSortBy("price-asc")}
                    className={`sm-sheet-pill ${sortBy === "price-asc" ? "is-selected" : ""}`}
                  >
                    Lowest price
                  </button>
                </div>
              </div>
            </div>

            <div className="sm-sheet-foot">
              <Button
                type="button"
                variant="secondary"
                size="xl"
                onClick={handleClearToolbarFilters}
              >
                Reset
              </Button>
              <Button
                type="button"
                variant="default"
                size="xl"
                className="flex-1"
                onClick={() => setOpenMenu(null)}
              >
                Show {filtered.length} {filtered.length === 1 ? "event" : "events"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- Event Results Display (Grid / List Dual Presentation) ----------------- */}
      <div className="search-results-section">
        {/* Artist quick-match strip: only shown when query matches at least one performer */}
        {(() => {
          if (!debounced) return null;
          const q = debounced.toLowerCase();
          const matchedArtists = allArtists.filter(
            (a) =>
              a.name.toLowerCase().includes(q) ||
              (a.genre?.toLowerCase().includes(q) ?? false) ||
              (a.roleTitle?.toLowerCase().includes(q) ?? false)
          );
          if (matchedArtists.length === 0) return null;
          return (
            <div className="artist-match-strip">
              <div className="artist-match-label">Matching artists</div>
              <div className="artist-match-row">
                {matchedArtists.slice(0, 6).map((artist) => {
                  const initials = artist.name
                    .split(" ")
                    .map((w) => w[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();
                  return (
                    <Link
                      key={artist.id}
                      href={`/artists/${artist.slug}`}
                      className="artist-match-chip"
                      aria-label={`Open ${artist.name} artist page`}
                    >
                      <div className="artist-match-avatar" aria-hidden="true">
                        {initials}
                      </div>
                      <div>
                        <div className="artist-match-name">{artist.name}</div>
                        <div className="artist-match-role">{artist.roleTitle ?? artist.genre}</div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })()}
        {filtered.length > 0 ? (
          viewMode === "grid" ? (
            /* =================== GRID VIEW =================== */
            <div className="events-cyber-grid">
              {filtered.map((event, idx) => (
                <Link
                  key={event.id}
                  href={`/events/${event.slug}`}
                  className="cyber-event-card"
                  style={{ animationDelay: `${Math.min(idx, 7) * 55}ms` }}
                  aria-label={`${event.title} in ${event.venue}`}
                >
                  {/* Poster Image Container */}
                  <div className="card-poster-wrapper">
                    <SearchPosterImage
                      src={event.cardImage}
                      alt={`${event.title} poster`}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="card-poster-img"
                    />

                    {/* Dark gradient scrim */}
                    <div className="poster-gradient-scrim" aria-hidden="true" />

                    {/* Top-Left Category Badge */}
                    <div className="card-category-badge tabular">
                      <span>{event.category}</span>
                    </div>

                    {/* Top-Right District Badge */}
                    <div className="card-district-chip hide-mobile">
                      <MapPin size={11} weight="fill" />
                      <span>{event.district}</span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="card-content-body">
                    {/* Date & Time with Phosphor CalendarBlank */}
                    <div className="card-date-row">
                      <CalendarBlank size={13} weight="bold" className="date-icon" />
                      <span className="card-date-label tabular">{event.dateLabel}</span>
                    </div>

                    {/* Event Title in Plus Jakarta Sans */}
                    <h3 className="card-title display">{event.title}</h3>

                    {/* Venue & District with MapPin */}
                    <div className="card-venue-row">
                      <MapPin size={13} weight="fill" className="venue-icon" />
                      <span className="venue-text">{event.venue}</span>
                    </div>

                    {/* Footer Row: Ticket Price & Book Arrow CTA */}
                    <div className="card-footer-row">
                      <div className="card-price-group">
                        <span className="price-label">Starts at</span>
                        <span className="card-price-value tabular">
                          ₹{event.priceInr}
                          <span className="price-plus">+</span>
                        </span>
                      </div>

                      <div className="card-book-cta">
                        <span className="book-text">Book</span>
                        <ArrowRight size={14} weight="bold" className="book-arrow" />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            /* =================== LIST VIEW =================== */
            <div className="events-cyber-list">
              {filtered.map((event, idx) => (
                <Link
                  key={event.id}
                  href={`/events/${event.slug}`}
                  className="cyber-event-list-row"
                  style={{ animationDelay: `${Math.min(idx, 7) * 55}ms` }}
                  aria-label={`${event.title} in ${event.venue}`}
                >
                  {/* Poster Thumbnail */}
                  <div className="list-poster-wrapper">
                    <SearchPosterImage
                      src={event.cardImage}
                      alt={`${event.title} poster`}
                      sizes="180px"
                    />
                    <div className="poster-gradient-scrim" aria-hidden="true" />
                    <div className="list-category-tag tabular">
                      {event.category}
                    </div>
                  </div>

                  {/* Center Details */}
                  <div className="list-details-col">
                    <div className="card-date-row">
                      <CalendarBlank size={13} weight="bold" className="date-icon" />
                      <span className="card-date-label tabular">{event.dateLabel}</span>
                      <span className="list-divider-bullet" aria-hidden="true" />
                      <span className="list-district-label tabular">{event.district}</span>
                    </div>

                    <h3 className="list-title display">{event.title}</h3>

                    <div className="card-venue-row">
                      <MapPin size={13} weight="fill" className="venue-icon" />
                      <span className="venue-text">{event.venue}</span>
                    </div>
                  </div>

                  {/* Right Pricing & Action (ALWAYS visible, never truncated on mobile) */}
                  <div className="list-pricing-col">
                    <div className="card-price-group list-price-align">
                      <span className="price-label">Starts at</span>
                      <span className="card-price-value tabular">
                        ₹{event.priceInr}
                        <span className="price-plus">+</span>
                      </span>
                    </div>

                    <div className="card-book-cta">
                      <span className="book-text">Book</span>
                      <ArrowRight size={14} weight="bold" className="book-arrow" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )
        ) : (
          /* =================== EMPTY STATE =================== */
          <div className="cyber-empty-state-wrapper">
            <div className="cyber-radar-viewport">
              <svg
                viewBox="0 0 160 160"
                className="radar-svg"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                {/* Concentric Radar Rings */}
                <circle
                  cx="80"
                  cy="80"
                  r="74"
                  stroke="rgba(0, 255, 163, 0.16)"
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="52"
                  stroke="rgba(0, 255, 163, 0.28)"
                  strokeWidth="1"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="30"
                  stroke="rgba(0, 255, 163, 0.45)"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="12"
                  stroke="rgba(0, 255, 163, 0.75)"
                  strokeWidth="1"
                />

                {/* Radar Crosshairs */}
                <line
                  x1="80"
                  y1="6"
                  x2="80"
                  y2="154"
                  stroke="rgba(0, 255, 163, 0.25)"
                  strokeWidth="1"
                />
                <line
                  x1="6"
                  y1="80"
                  x2="154"
                  y2="80"
                  stroke="rgba(0, 255, 163, 0.25)"
                  strokeWidth="1"
                />

                {/* Radar Rotating Beam Sweep */}
                <g className="radar-sweep-beam">
                  <path
                    d="M80 80 L80 6 A74 74 0 0 1 154 80 Z"
                    fill="url(#radarGradient)"
                  />
                  <line
                    x1="80"
                    y1="80"
                    x2="80"
                    y2="6"
                    stroke="#00FFA3"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </g>

                {/* Center Pulse Point */}
                <circle
                  cx="80"
                  cy="80"
                  r="4"
                  fill="#00FFA3"
                  className="radar-center-blip"
                />

                {/* Faint Signal Blips in Orbit */}
                <circle cx="118" cy="46" r="3" fill="#FFB800" opacity="0.8" />
                <circle cx="44" cy="116" r="2.5" fill="#FF3366" opacity="0.65" />

                <defs>
                  <radialGradient id="radarGradient" cx="80" cy="80" r="74" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#00FFA3" stopOpacity="0.45" />
                    <stop offset="60%" stopColor="#00FFA3" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="#00FFA3" stopOpacity="0" />
                  </radialGradient>
                </defs>
              </svg>
            </div>

            <h3 className="empty-state-headline display">
              No matching events found
            </h3>

            <p className="empty-state-copy">
              Try searching with a broader keyword, adjusting your price band, or clearing active filters.
            </p>

            <Button
              type="button"
              variant="default"
              size="xl"
              onClick={handleResetAll}
              className="tabular"
            >
              <ArrowsCounterClockwise size={18} weight="bold" />
              <span>Reset all filters</span>
            </Button>
          </div>
        )}
      </div>

      {/* ----------------- Styles & Cyber-Hyperlocal Design Tokens ----------------- */}
      <style>{`
        /* Root container */
        .search-matrix-root {
          width: 100%;
        }

        /* Hero Header */
        .search-hero-header {
          margin-bottom: 24px;
        }

        .district-location-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          min-height: 30px;
          padding: 4px 10px;
          border-radius: 6px;
          background: rgba(14, 22, 36, 0.85);
          border: 1px solid rgba(255, 255, 255, 0.12);
        }

        .district-pin-icon {
          color: #00FFA3;
          flex-shrink: 0;
        }

        .district-name {
          font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
          font-size: 12px;
          font-weight: 700;
          letter-spacing: -0.01em;
          color: #F0F4F8;
        }

        .district-clear-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 44px;
          height: 44px;
          margin: -11px -10px -11px -4px;
          border-radius: 50%;
          background: transparent;
          border: none;
          color: #8B9BB4;
          cursor: pointer;
          transition: background 150ms ease, color 150ms ease;
        }

        .district-clear-btn:hover {
          background: rgba(255, 51, 102, 0.2);
          color: #FF3366;
        }

        .search-title-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px 16px;
          flex-wrap: wrap;
          margin-bottom: 8px;
        }

        .search-main-heading {
          font-size: clamp(1.85rem, 3.8vw, 2.9rem);
          font-weight: 800;
          line-height: 1.1;
          letter-spacing: -0.035em;
          color: #FFFFFF;
          margin: 0;
        }

        .query-highlight {
          color: #00FFA3;
        }

        .search-header-meta {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          flex-shrink: 0;
        }

        .result-count-badge {
          display: inline-flex;
          align-items: center;
          min-height: 30px;
          padding: 4px 10px;
          border-radius: 6px;
          background: rgba(18, 26, 43, 0.85);
          border: 1px solid rgba(255, 255, 255, 0.12);
          color: #00FFA3;
          font-size: 12px;
          font-weight: 600;
        }

        .fast-clear-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 0 14px;
          border-radius: 8px;
          background: rgba(255, 51, 102, 0.12);
          border: 1px solid rgba(255, 51, 102, 0.35);
          color: #FF3366;
          font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: background 160ms ease, border-color 160ms ease;
          min-height: 40px;
        }

        .fast-clear-btn:hover {
          background: rgba(255, 51, 102, 0.22);
          border-color: #FF3366;
        }

        .search-hero-subtitle {
          font-family: var(--font-body, "Inter", sans-serif);
          font-size: 14px;
          color: #8B9BB4;
          margin: 0;
          line-height: 1.5;
        }

        /* Search Input Capsule */
        .search-input-capsule-wrapper {
          margin-bottom: 20px;
        }

        .search-input-capsule {
          position: relative;
          display: flex;
          align-items: center;
          height: 54px;
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.14);
          background: #0e1626;
          padding: 0 16px;
          box-sizing: border-box;
          transition: border-color 180ms ease, box-shadow 180ms ease;
          cursor: text;
        }

        .search-input-capsule:focus-within {
          border-color: var(--mint, #00FFA3) !important;
          box-shadow: 0 0 0 3px rgba(0, 255, 163, 0.14);
        }

        .search-input-capsule:hover {
          border-color: rgba(255, 255, 255, 0.28);
        }

        .search-input-left-addon {
          display: flex;
          align-items: center;
          margin-right: 12px;
          flex-shrink: 0;
        }

        .search-lens-icon {
          color: #8B9BB4;
          transition: color 180ms ease;
        }

        .search-input-capsule:focus-within .search-lens-icon {
          color: #00FFA3;
        }

        .search-core-input,
        .search-core-input:focus,
        .search-core-input:focus-visible {
          flex: 1;
          min-width: 0;
          height: 100%;
          border: none !important;
          outline: none !important;
          box-shadow: none !important;
          background: transparent;
          color: #F0F4F8;
          font-family: var(--font-body, "Inter", sans-serif);
          font-size: 15px;
          padding: 0;
          box-sizing: border-box;
        }

        .search-core-input::placeholder {
          color: #8B9BB4;
          opacity: 1;
        }

        .search-input-right-addons {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
          margin-left: 12px;
        }

        .search-typing-indicator {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #00FFA3;
          opacity: 0.85;
        }

        .search-clear-input-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 44px;
          height: 44px;
          margin-right: -8px;
          border-radius: 8px;
          background: transparent;
          color: #8B9BB4;
          border: none;
          cursor: pointer;
          transition: background 160ms ease, color 160ms ease;
        }

        .search-clear-input-btn:hover {
          background: rgba(255, 51, 102, 0.2);
          color: #FF3366;
        }

        .search-kbd-badge {
          display: inline-flex;
          align-items: center;
          gap: 3px;
          padding: 3px 6px;
          border-radius: 5px;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.16);
          color: #8B9BB4;
          font-size: 11px;
          font-weight: 600;
          user-select: none;
          pointer-events: none;
        }

        /* Minimalist Filter Container */
        .filters-container {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 24px;
        }

        /* Row 1: Clean Borderless Category Strip */
        .sm-cat-rail {
          display: flex;
          align-items: center;
          gap: 4px;
          overflow-x: auto;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          scrollbar-width: none;
          -webkit-overflow-scrolling: touch;
          overscroll-behavior-x: contain;
        }

        .sm-cat-rail::-webkit-scrollbar {
          display: none;
        }

        .sm-cat-tab {
          position: relative;
          min-height: 44px;
          padding: 0 12px;
          border: 0;
          border-bottom: 2px solid transparent;
          background: transparent;
          color: #8B9BB4;
          font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
          font-size: 13.5px;
          font-weight: 500;
          white-space: nowrap;
          flex-shrink: 0;
          cursor: pointer;
          transition: color 150ms ease, border-color 150ms ease;
        }

        .sm-cat-tab:hover {
          color: #F0F4F8;
        }

        .sm-cat-tab.is-active {
          color: #F0F4F8;
          font-weight: 700;
          border-bottom-color: #00FFA3;
        }

        /* Row 2 (Desktop): Single Quiet Toolbar */
        .sm-toolbar-desktop {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
        }

        .sm-toolbar-left {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }

        .sm-toolbar-right {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-left: auto;
        }

        .sm-dropdown-wrap {
          position: relative;
        }

        .sm-trigger-btn {
          min-height: 40px;
          padding: 0 12px;
          border-radius: 8px;
          background: #0e1626;
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: #CBD5E1;
          font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
          font-size: 12.5px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          white-space: nowrap;
          flex-shrink: 0;
          cursor: pointer;
          transition: border-color 150ms ease, background 150ms ease, color 150ms ease;
        }

        .sm-trigger-btn:hover {
          border-color: rgba(255, 255, 255, 0.24);
          color: #F0F4F8;
        }

        .sm-trigger-btn.is-filtered {
          background: rgba(0, 255, 163, 0.1);
          border-color: rgba(0, 255, 163, 0.45);
          color: #00FFA3;
        }

        .sm-caret {
          color: #8B9BB4;
          transition: transform 150ms ease;
        }

        .sm-caret.is-open {
          transform: rotate(180deg);
        }

        .sm-popover-menu {
          position: absolute;
          top: calc(100% + 6px);
          left: 0;
          z-index: 80;
          min-width: 204px;
          padding: 6px;
          border-radius: 12px;
          background: #10192B;
          border: 1px solid rgba(255, 255, 255, 0.14);
          box-shadow: 0 16px 40px rgba(3, 6, 12, 0.65);
          display: grid;
          gap: 2px;
        }

        .sm-menu-opt {
          width: 100%;
          min-height: 40px;
          padding: 0 10px;
          border-radius: 8px;
          border: 0;
          background: transparent;
          color: #CBD5E1;
          font-size: 13px;
          font-weight: 500;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          text-align: left;
          cursor: pointer;
          transition: background 120ms ease, color 120ms ease;
        }

        .sm-menu-opt:hover {
          background: rgba(255, 255, 255, 0.06);
          color: #F0F4F8;
        }

        .sm-menu-opt.is-selected {
          background: rgba(0, 255, 163, 0.1);
          color: #00FFA3;
          font-weight: 600;
        }

        .sm-clear-link {
          min-height: 40px;
          padding: 0 10px;
          border: 0;
          background: transparent;
          color: #8B9BB4;
          font-size: 12.5px;
          font-weight: 600;
          cursor: pointer;
          transition: color 140ms ease;
        }

        .sm-clear-link:hover {
          color: #F0F4F8;
        }

        /* Row 2 (Mobile): Single-Row Clean Toolbar */
        .sm-toolbar-mobile {
          display: none;
        }

        .sm-mobile-scroll {
          display: flex;
          align-items: center;
          gap: 8px;
          flex: 1;
          min-width: 0;
          overflow-x: auto;
          scrollbar-width: none;
          -webkit-overflow-scrolling: touch;
        }

        .sm-mobile-scroll::-webkit-scrollbar {
          display: none;
        }

        .sm-count-badge {
          min-width: 18px;
          height: 18px;
          padding: 0 5px;
          border-radius: 999px;
          background: #00FFA3;
          color: #07110d;
          font-size: 11px;
          font-weight: 800;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .sm-active-chip {
          min-height: 44px;
          padding: 0 12px;
          border-radius: 8px;
          background: rgba(0, 255, 163, 0.12);
          border: 1px solid rgba(0, 255, 163, 0.45);
          color: #00FFA3;
          font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
          font-size: 12.5px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          white-space: nowrap;
          flex-shrink: 0;
          cursor: pointer;
        }

        /* Mobile Bottom Sheet Modal */
        .sm-sheet-backdrop {
          position: fixed;
          inset: 0;
          z-index: 300;
          background: rgba(4, 7, 13, 0.84);
          display: flex;
          align-items: flex-end;
          justify-content: center;
        }

        .sm-sheet-panel {
          width: 100%;
          max-width: 560px;
          max-height: 86dvh;
          display: flex;
          flex-direction: column;
          background: #10192B;
          border-top: 1px solid rgba(255, 255, 255, 0.14);
          border-radius: 20px 20px 0 0;
          overflow: hidden;
        }

        .sm-sheet-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 18px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }

        .sm-sheet-title {
          font-size: 17px;
          font-weight: 700;
          color: #F0F4F8;
          margin: 0;
        }

        .sm-sheet-close {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          background: #090D16;
          border: 1px solid rgba(255, 255, 255, 0.12);
          color: #F0F4F8;
          display: grid;
          place-items: center;
          cursor: pointer;
        }

        .sm-sheet-body {
          padding: 18px;
          overflow-y: auto;
          display: grid;
          gap: 20px;
        }

        .sm-sheet-group {
          display: grid;
          gap: 10px;
        }

        .sm-sheet-label {
          font-size: 12px;
          font-weight: 600;
          color: #8B9BB4;
        }

        .sm-sheet-options {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .sm-sheet-pill {
          min-height: 44px;
          padding: 0 14px;
          border-radius: 8px;
          background: #090D16;
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: #CBD5E1;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: border-color 140ms ease, background 140ms ease, color 140ms ease;
        }

        .sm-sheet-pill.is-selected {
          background: rgba(0, 255, 163, 0.12);
          border-color: #00FFA3;
          color: #00FFA3;
        }

        .sm-sheet-foot {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 14px 18px max(16px, env(safe-area-inset-bottom, 0px));
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          background: #0C1322;
        }

        @media (max-width: 768px) {
          .search-core-input,
          .search-core-input:focus,
          .search-core-input:focus-visible {
            font-size: 16px;
          }
          .filters-container {
            gap: 10px;
            margin-bottom: 20px;
          }
          .sm-cat-rail {
            margin: 0 -16px;
            padding: 0 16px;
            scroll-padding-left: 16px;
          }
          .sm-toolbar-desktop {
            display: none;
          }
          .sm-toolbar-mobile {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
          }
          .sm-trigger-btn {
            min-height: 44px;
            padding: 0 12px;
          }
          .sm-mobile-view-group {
            margin-left: 0;
            flex-shrink: 0;
          }
          .view-toggle-btn {
            width: 44px;
            height: 44px;
          }
        }

        /* View Mode Toggle */
        .view-mode-toggle-group {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 3px;
          border-radius: 8px;
          background: rgba(18, 26, 43, 0.8);
          border: 1px solid rgba(255, 255, 255, 0.1);
          margin-left: auto;
        }

        .view-toggle-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border-radius: 6px;
          background: transparent;
          color: #8B9BB4;
          border: none;
          cursor: pointer;
          transition: background 150ms ease, color 150ms ease;
        }

        .view-toggle-btn:hover {
          color: #F0F4F8;
        }

        .view-toggle-btn.view-toggle-active {
          background: rgba(0, 255, 163, 0.15);
          color: #00FFA3;
        }

        /* =================== RESULTS: GRID VIEW =================== */
        .events-cyber-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 20px;
        }

        @media (max-width: 1200px) {
          .events-cyber-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }

        @media (max-width: 860px) {
          .events-cyber-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 16px;
          }
        }

        @media (max-width: 580px) {
          .events-cyber-grid {
            grid-template-columns: minmax(0, 1fr);
            gap: 18px;
          }
        }

        .cyber-event-card {
          position: relative;
          background: #0e1626;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 12px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          transition: border-color 180ms ease, background 180ms ease;
          text-decoration: none;
          content-visibility: auto;
          contain-intrinsic-size: 0 420px;
          touch-action: manipulation;
          animation: tick8s-slot-enter 440ms var(--ease-settle, cubic-bezier(0.25, 0.8, 0.25, 1)) both;
        }

        .cyber-event-card:hover {
          border-color: rgba(0, 255, 163, 0.35);
          background: #121a2b;
        }

        @media (prefers-reduced-motion: reduce) {
          .cyber-event-card {
            animation: none;
          }
        }

        .card-poster-wrapper {
          position: relative;
          width: 100%;
          aspect-ratio: 4 / 3.2;
          overflow: hidden;
          background: #0D1424;
        }

        @media (max-width: 640px) {
          .card-poster-wrapper {
            aspect-ratio: 16 / 9;
          }
          .card-book-cta {
            min-height: 44px;
            padding: 0 16px;
            display: inline-flex;
            align-items: center;
          }
        }

        .card-poster-img {
          transition: opacity 220ms ease;
        }

        .poster-gradient-scrim {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            180deg,
            rgba(9, 13, 22, 0.2) 0%,
            rgba(9, 13, 22, 0.85) 100%
          );
          pointer-events: none;
        }

        .card-category-badge {
          position: absolute;
          top: 10px;
          left: 10px;
          z-index: 2;
          padding: 4px 9px;
          border-radius: 6px;
          background: rgba(9, 13, 22, 0.92);
          border: 1px solid rgba(255, 255, 255, 0.14);
          color: #00FFA3;
          font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
          font-size: 11px;
          font-weight: 600;
        }

        .card-district-chip {
          position: absolute;
          top: 10px;
          right: 10px;
          z-index: 2;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 4px 8px;
          border-radius: 6px;
          background: rgba(9, 13, 22, 0.92);
          border: 1px solid rgba(255, 255, 255, 0.14);
          color: #CBD5E1;
          font-size: 11px;
          font-weight: 600;
        }

        .card-content-body {
          padding: 16px 18px 18px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .card-date-row {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 6px;
        }

        .date-icon {
          color: #FBBF24;
          flex-shrink: 0;
        }

        .card-date-label {
          color: #FBBF24;
          font-family: var(--font-body, "Inter", sans-serif);
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.02em;
        }

        .card-title {
          font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
          font-size: 16px;
          font-weight: 700;
          color: #FFFFFF;
          margin: 0 0 6px;
          line-height: 1.35;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          transition: color 180ms ease;
        }

        .cyber-event-card:hover .card-title,
        .cyber-event-list-row:hover .list-title {
          color: #00FFA3;
        }

        .card-venue-row {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: #8B9BB4;
          margin-bottom: 14px;
          overflow: hidden;
        }

        .venue-icon {
          color: #8B9BB4;
          flex-shrink: 0;
        }

        .venue-text {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .card-footer-row {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          margin-top: auto;
          padding-top: 12px;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
        }

        .card-price-group {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .price-label {
          font-size: 11px;
          font-weight: 500;
          color: #8B9BB4;
        }

        .card-price-value {
          color: #00FFA3;
          font-family: var(--font-mono, monospace);
          font-size: 16px;
          font-weight: 700;
          letter-spacing: -0.02em;
        }

        .price-plus {
          font-size: 13px;
          margin-left: 1px;
        }

        .card-book-cta {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          min-height: 40px;
          padding: 0 14px;
          border-radius: 8px;
          background: rgba(0, 255, 163, 0.12);
          border: 1px solid rgba(0, 255, 163, 0.35);
          color: #00FFA3;
          font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
          font-size: 12px;
          font-weight: 600;
          transition: background 160ms ease, border-color 160ms ease, color 160ms ease;
        }

        .cyber-event-card:hover .card-book-cta,
        .cyber-event-list-row:hover .card-book-cta {
          background: #00FFA3;
          color: #090D16;
        }

        .book-arrow {
          transition: transform 160ms ease;
        }

        .cyber-event-card:hover .book-arrow,
        .cyber-event-list-row:hover .book-arrow {
          transform: translateX(2px);
        }

        /* =================== RESULTS: LIST VIEW =================== */
        .events-cyber-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .cyber-event-list-row {
          position: relative;
          display: grid;
          grid-template-columns: 140px 1fr auto;
          gap: 20px;
          align-items: center;
          padding: 12px;
          background: #0e1626;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 12px;
          text-decoration: none;
          transition: border-color 180ms ease, background 180ms ease;
        }

        .cyber-event-list-row:hover {
          border-color: rgba(255, 255, 255, 0.18);
          background: #121a2b;
        }

        .list-poster-wrapper {
          position: relative;
          width: 100%;
          height: 100px;
          overflow: hidden;
          background: #0D1424;
          border-radius: 4px;
        }

        .list-category-tag {
          position: absolute;
          bottom: 6px;
          left: 6px;
          z-index: 2;
          padding: 2px 6px;
          border-radius: 3px;
          background: rgba(9, 13, 22, 0.9);
          border: 1px solid rgba(255, 255, 255, 0.12);
          color: #00FFA3;
          font-size: 9px;
          font-weight: 600;
          letter-spacing: 0.04em;
        }

        .list-details-col {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .list-title {
          font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
          font-size: 17px;
          font-weight: 700;
          color: #FFFFFF;
          margin: 4px 0 6px;
          line-height: 1.3;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .list-divider-bullet {
          width: 3px;
          height: 3px;
          border-radius: 50%;
          background: #8B9BB4;
          display: inline-block;
        }

        .list-district-label {
          color: #8B9BB4;
          font-size: 12px;
          font-weight: 600;
        }

        .list-pricing-col {
          display: flex;
          align-items: center;
          gap: 20px;
          padding-right: 8px;
        }

        .list-price-align {
          align-items: flex-end;
          min-width: 90px;
        }

        @media (max-width: 700px) {
          .cyber-event-list-row {
            grid-template-columns: 100px 1fr !important;
            gap: 12px;
          }
          .list-poster-wrapper {
            height: 90px;
          }
          .list-pricing-col {
            grid-column: 1 / -1;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 8px 4px 0;
            border-top: 1px solid rgba(255, 255, 255, 0.08);
          }
          .list-price-align {
            align-items: flex-start;
          }
        }

        /* =================== EMPTY STATE (RADAR) =================== */
        .cyber-empty-state-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 64px 24px;
          background: rgba(14, 22, 36, 0.7);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 12px;
          margin-top: 12px;
        }

        .cyber-radar-viewport {
          width: 140px;
          height: 140px;
          margin-bottom: 24px;
        }

        .radar-svg {
          width: 100%;
          height: 100%;
        }

        .radar-sweep-beam {
          transform-origin: 80px 80px;
          opacity: 0.75;
        }

        @keyframes radarSweepRotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .radar-center-blip {
          opacity: 0.95;
        }

        @keyframes radarBlipPulse {
          0% { r: 3px; fill-opacity: 0.7; }
          100% { r: 5px; fill-opacity: 1; }
        }

        .empty-state-headline {
          font-size: clamp(1.2rem, 2.5vw, 1.55rem);
          font-weight: 700;
          color: #FFFFFF;
          margin: 0 0 10px;
          max-width: 520px;
          line-height: 1.3;
        }

        .empty-state-copy {
          font-family: var(--font-body, "Inter", sans-serif);
          font-size: 14px;
          color: #8B9BB4;
          margin: 0 0 24px;
          max-width: 460px;
          line-height: 1.5;
        }

        .empty-reset-cta-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          min-height: 44px;
          padding: 0 24px;
          background: var(--mint);
          color: var(--void);
          border: none;
          font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
          font-size: 13px;
          font-weight: 700;
          border-radius: 0;
          clip-path: var(--chamfer);
          cursor: pointer;
          white-space: nowrap;
          transition: background 160ms ease;
        }

        .empty-reset-cta-btn:hover {
          background: #33ffb5;
        }

        .artist-match-strip {
          margin-bottom: 20px;
          padding: 16px 0 4px;
        }
        .artist-match-label {
          font-family: var(--font-display, 'Plus Jakarta Sans', sans-serif);
          font-size: 12px;
          font-weight: 600;
          color: var(--mint);
          margin-bottom: 10px;
        }
        .artist-match-row {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        .artist-match-chip {
          display: flex;
          align-items: center;
          gap: 10px;
          min-height: 44px;
          padding: 6px 14px 6px 8px;
          border-radius: 8px;
          background: #0e1626;
          border: 1px solid rgba(255, 255, 255, 0.1);
          text-decoration: none;
          transition: border-color 180ms ease, background 180ms ease;
        }
        .artist-match-chip:hover {
          border-color: rgba(0, 255, 163, 0.4);
          background: #121a2b;
        }
        .artist-match-avatar {
          width: 32px;
          height: 32px;
          border-radius: 6px;
          background: rgba(0, 255, 163, 0.16);
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: var(--font-display, 'Plus Jakarta Sans', sans-serif);
          font-weight: 800;
          font-size: 11px;
          color: #090D16;
          flex-shrink: 0;
        }
        .artist-match-name {
          font-family: var(--font-display, 'Plus Jakarta Sans', sans-serif);
          font-size: 13px;
          font-weight: 700;
          color: var(--text-primary, #F0F4F8);
          line-height: 1.2;
        }
        .artist-match-role {
          font-size: 11px;
          color: var(--muted, #8B9BB4);
          margin-top: 1px;
        }
      `}</style>
      </div>
    </Tick8sSkeleton>
  );
}
