"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Tick8sSkeleton } from "./tick8s-skeleton";
import "../lib/boneyard";
import {
  ArrowLeft,
  ArrowUpRight,
  Bell,
  BellRinging,
  CalendarBlank,
  Check,
  Clock,
  InstagramLogo,
  Lightning,
  MapPin,
  MicrophoneStage,
  ShareNetwork,
  ShieldCheck,
  Star,
} from "@phosphor-icons/react";
import type { ArtistPastAppearance, DistrictArtist, DiscoveryEvent } from "../lib/demo-data";
import { Button } from "@/components/ui/button";
import { useClerkSession } from "../lib/clerk-session-context";
import {
  getArtistDetail,
  submitArtistStars,
  toggleArtistFollow,
} from "../lib/api";
import {
  getOrCreateArtistClientKey,
  readLocalArtistInteraction,
  saveLocalArtistFollow,
  saveLocalArtistStars,
} from "../lib/artist-interactions";

function StageArtwork({
  src,
  alt,
  priority = false,
  sizes,
}: {
  src: string;
  alt: string;
  priority?: boolean;
  sizes: string;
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
        priority={priority}
        fetchPriority={priority ? "high" : "auto"}
        className="tick8s-slot-real ap-stage-img"
        style={{ objectFit: "cover", objectPosition: "center 30%" }}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
      />
    </div>
  );
}

function getLineupRole(artistName: string, performers: string[]): string {
  const lower = artistName.trim().toLowerCase();
  const idx = performers.findIndex((p) => p.trim().toLowerCase() === lower);
  if (idx === 0) return "Headliner";
  if (idx === 1) return "Live set";
  return "Special guest";
}

export function ArtistProfileView({
  artist,
  upcomingEvents,
  pastEvents,
  peerArtists,
  loading = false,
}: {
  artist: DistrictArtist;
  upcomingEvents: DiscoveryEvent[];
  pastEvents: ArtistPastAppearance[];
  peerArtists: DistrictArtist[];
  loading?: boolean;
}) {
  const session = useClerkSession();
  const [clientKey, setClientKey] = useState<string>("t8c_local_session_default");
  const [userStars, setUserStars] = useState<number | null>(null);
  const [hoverStars, setHoverStars] = useState<number | null>(null);
  const [isFollowing, setIsFollowing] = useState<boolean>(false);
  const [communityAvg, setCommunityAvg] = useState<number>(artist.starAverage ?? 0);
  const [communityCount, setCommunityCount] = useState<number>(artist.starCount ?? 0);
  const [followerCount, setFollowerCount] = useState<number>(artist.followerCount ?? 0);
  const [statusNote, setStatusNote] = useState<string>("");
  const [copiedShare, setCopiedShare] = useState<boolean>(false);
  const [busyAction, setBusyAction] = useState<"star" | "follow" | null>(null);

  useEffect(() => {
    const key = getOrCreateArtistClientKey();
    setClientKey(key);

    const local = readLocalArtistInteraction(artist.slug);
    if (local.userStars !== null) setUserStars(local.userStars);
    if (local.isFollowing) setIsFollowing(true);

    let active = true;
    void getArtistDetail(artist.slug, key).then((remote) => {
      if (!active || !remote) return;
      if (typeof remote.artist.starAverage === "number") {
        setCommunityAvg(remote.artist.starAverage);
      }
      if (typeof remote.artist.starCount === "number") {
        setCommunityCount(remote.artist.starCount);
      }
      if (typeof remote.artist.followerCount === "number") {
        setFollowerCount(remote.artist.followerCount);
      }
      if (remote.userStars !== null) {
        setUserStars(remote.userStars);
        saveLocalArtistStars(artist.slug, remote.userStars);
      }
      if (remote.isFollowing) {
        setIsFollowing(true);
        saveLocalArtistFollow(artist.slug, true);
      }
    });

    return () => {
      active = false;
    };
  }, [artist.slug]);

  const activeStarDisplay = hoverStars ?? userStars ?? 0;

  const handleStarSelect = useCallback(
    async (value: number) => {
      if (session.clerkEnabled && !session.isSignedIn) {
        setStatusNote("Sign in to rate artists and save preferences to your profile.");
        session.openSignIn(`/artists/${artist.slug}`);
        return;
      }
      if (busyAction === "star") return;
      const nextValue = userStars === value ? null : value;
      const prevValue = userStars;
      setUserStars(nextValue);
      saveLocalArtistStars(artist.slug, nextValue);
      setStatusNote(
        nextValue === null
          ? "Rating cleared."
          : `You gave ${nextValue} of 5 stars to ${artist.name}.`,
      );
      setBusyAction("star");

      try {
        const token = session.isSignedIn ? await session.getToken().catch(() => null) : null;
        const result = await submitArtistStars(artist.slug, nextValue, clientKey, token);
        if (result) {
          setCommunityAvg(result.starAverage);
          setCommunityCount(result.starCount);
          setFollowerCount(result.followerCount);
          setUserStars(result.userStars);
        }
      } catch {
        setUserStars(prevValue);
        saveLocalArtistStars(artist.slug, prevValue);
      } finally {
        setBusyAction(null);
      }
    },
    [artist.name, artist.slug, busyAction, clientKey, session, userStars],
  );

  const handleToggleFollow = useCallback(async () => {
    if (session.clerkEnabled && !session.isSignedIn) {
      setStatusNote("Sign in to follow artists and sync them to your account.");
      session.openSignIn(`/artists/${artist.slug}`);
      return;
    }
    if (busyAction === "follow") return;
    const nextFollowing = !isFollowing;
    setIsFollowing(nextFollowing);
    saveLocalArtistFollow(artist.slug, nextFollowing);
    setStatusNote(
      nextFollowing
        ? `Following ${artist.name}. Saved to your profile.`
        : `Unfollowed ${artist.name}.`,
    );
    setBusyAction("follow");

    try {
      const token = session.isSignedIn ? await session.getToken().catch(() => null) : null;
      const result = await toggleArtistFollow(artist.slug, nextFollowing, clientKey, token);
      if (result) {
        setFollowerCount(result.followerCount);
        setIsFollowing(result.isFollowing);
      }
    } finally {
      setBusyAction(null);
    }
  }, [artist.name, artist.slug, busyAction, clientKey, isFollowing, session]);

  const handleShare = async () => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${artist.name} · tick8's`,
          text: `${artist.name} (${artist.roleTitle}) performing around ${artist.district}`,
          url: shareUrl,
        });
        return;
      }
      if (navigator.clipboard && shareUrl) {
        await navigator.clipboard.writeText(shareUrl);
        setCopiedShare(true);
        window.setTimeout(() => setCopiedShare(false), 2200);
      }
    } catch {
      // User dismissed share sheet
    }
  };

  const featuredShow = upcomingEvents[0] ?? null;

  // Honest rating summary: only display community numbers when real server ratings exist,
  // or show the visitor's own saved rating without fabricating statistics.
  const ratingSummary = useMemo(() => {
    if (communityCount > 0) {
      const countLabel = communityCount === 1 ? "rating" : "ratings";
      return `${communityAvg.toFixed(1)} / 5 (${communityCount} ${countLabel})`;
    }
    if (userStars !== null) {
      return `Your rating: ${userStars} / 5`;
    }
    return "Tap a star to rate";
  }, [communityAvg, communityCount, userStars]);

  return (
    <Tick8sSkeleton
      name="artist-profile-view"
      loading={loading}
      select="viewport"
      snapshotConfig={{
        excludeSelectors: [".ap-poster-scrim", ".ap-spotlight-badges", "[data-no-skeleton]"],
      }}
    >
      <div className="ap-root">
        <section className="page-top section ap-hero-section">
          <div className="page-frame">
            {/* Mobile Back & Share Row */}
            <div className="ap-mobile-nav show-mobile-flex">
              <Link href="/artists" className="ap-mobile-back touch-target">
                <ArrowLeft size={18} weight="bold" />
                <span>Artists</span>
              </Link>
              <button
                type="button"
                onClick={handleShare}
                className="ap-icon-btn touch-target"
                aria-label={`Share ${artist.name} profile`}
              >
                {copiedShare ? (
                  <Check size={18} weight="bold" style={{ color: "var(--mint)" }} />
                ) : (
                  <ShareNetwork size={18} weight="bold" />
                )}
              </button>
            </div>

            {/* Desktop Breadcrumb & Share Row */}
            <div className="ap-desktop-bar hide-mobile">
              <nav aria-label="Breadcrumb" className="ap-breadcrumb">
                <Link href="/" className="ap-crumb-link">
                  Home
                </Link>
                <span aria-hidden="true">/</span>
                <Link href="/artists" className="ap-crumb-link">
                  Artists
                </Link>
                <span aria-hidden="true">/</span>
                <span className="ap-crumb-current">{artist.name}</span>
              </nav>

              <Button
                type="button"
                variant="secondary"
                size="lg"
                onClick={handleShare}
              >
                {copiedShare ? (
                  <>
                    <Check size={15} weight="bold" style={{ color: "var(--mint)" }} />
                    <span style={{ color: "var(--mint)" }}>Link copied</span>
                  </>
                ) : (
                  <>
                    <ShareNetwork size={15} weight="bold" />
                    <span>Share profile</span>
                  </>
                )}
              </Button>
            </div>

            {/* Asymmetric Split Dossier Hero */}
            <div className="ap-dossier-grid">
              {/* Left Column: Artist Identity, Bio, Stage Sheet & Live Rating/Follow */}
              <div className="ap-dossier-card">
                <div className="ap-identity-row">
                  <div className="ap-avatar-ring">
                    <div className={`ap-avatar-inner ap-tone-${artist.tone}`}>
                      {artist.image ? (
                        <Image
                          src={artist.image}
                          alt={`${artist.name} portrait`}
                          width={104}
                          height={104}
                          priority
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      ) : (
                        <span className="ap-initials display" aria-hidden="true">
                          {artist.initials}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="ap-title-stack">
                    <h1 className="ap-name display">{artist.name}</h1>
                    <p className="ap-role-line">
                      <span>{artist.roleTitle}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {artist.district}, {artist.state}
                      </span>
                    </p>
                    {artist.instagramHandle && (
                      <p className="ap-handle tabular">
                        <InstagramLogo size={14} weight="bold" aria-hidden="true" />
                        <span>{artist.instagramHandle}</span>
                      </p>
                    )}
                  </div>
                </div>

                <p className="ap-bio">{artist.bio}</p>

                {/* Stage Sheet Specifications */}
                <dl className="ap-spec-strip">
                  <div className="ap-spec-item">
                    <dt className="ap-spec-label">Genre</dt>
                    <dd className="ap-spec-val">{artist.genre}</dd>
                  </div>
                  <div className="ap-spec-item">
                    <dt className="ap-spec-label">Typical set</dt>
                    <dd className="ap-spec-val tabular">{artist.setDuration}</dd>
                  </div>
                  <div className="ap-spec-item">
                    <dt className="ap-spec-label">Languages</dt>
                    <dd className="ap-spec-val">{artist.languages.join(", ")}</dd>
                  </div>
                  <div className="ap-spec-item">
                    <dt className="ap-spec-label">Upcoming</dt>
                    <dd className="ap-spec-val tabular">
                      {upcomingEvents.length}{" "}
                      {upcomingEvents.length === 1 ? "show" : "shows"}
                    </dd>
                  </div>
                </dl>

                {artist.expertise.length > 0 && (
                  <div className="ap-expertise-list" aria-label="Performance specialties">
                    {artist.expertise.map((item) => (
                      <span key={item} className="ap-expertise-tag">
                        {item}
                      </span>
                    ))}
                  </div>
                )}

                {/* One Live Thing: Interactive Give Stars + Follow Artist */}
                <div className="ap-actions-bar">
                  <div className="ap-stars-panel">
                    <div className="ap-stars-header">
                      <span className="ap-stars-title">Give stars</span>
                      <span className="ap-stars-meta tabular">{ratingSummary}</span>
                    </div>

                    <div
                      className="ap-stars-row"
                      role="radiogroup"
                      aria-label={`Rate ${artist.name} out of 5 stars`}
                      onMouseLeave={() => setHoverStars(null)}
                    >
                      {[1, 2, 3, 4, 5].map((starValue) => {
                        const filled = starValue <= activeStarDisplay;
                        const isChecked = userStars === starValue;
                        return (
                          <button
                            key={starValue}
                            type="button"
                            role="radio"
                            aria-checked={isChecked}
                            aria-label={
                              isChecked
                                ? `Clear ${starValue} star rating`
                                : `Give ${starValue} ${starValue === 1 ? "star" : "stars"}`
                            }
                            onMouseEnter={() => setHoverStars(starValue)}
                            onClick={() => void handleStarSelect(starValue)}
                            onKeyDown={(e) => {
                              if (e.key === "ArrowRight" || e.key === "ArrowUp") {
                                e.preventDefault();
                                void handleStarSelect(Math.min(5, (userStars ?? 0) + 1));
                              } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
                                e.preventDefault();
                                void handleStarSelect(Math.max(1, (userStars ?? 2) - 1));
                              }
                            }}
                            className={`ap-star-btn ${filled ? "ap-star-filled" : ""}`}
                          >
                            <Star
                              size={20}
                              weight={filled ? "fill" : "regular"}
                              aria-hidden="true"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="ap-follow-wrap">
                    <Button
                      type="button"
                      variant={isFollowing ? "secondary" : "default"}
                      size="lg"
                      onClick={() => void handleToggleFollow()}
                      aria-pressed={isFollowing}
                    >
                      {isFollowing ? (
                        <>
                          <BellRinging size={16} weight="fill" aria-hidden="true" />
                          <span>Following</span>
                        </>
                      ) : (
                        <>
                          <Bell size={16} weight="bold" aria-hidden="true" />
                          <span>Follow artist</span>
                        </>
                      )}
                    </Button>
                    {followerCount > 0 && (
                      <span className="ap-follower-count tabular">
                        {followerCount} {followerCount === 1 ? "follower" : "followers"}
                      </span>
                    )}
                  </div>
                </div>

                {statusNote && (
                  <p className="ap-live-feedback" role="status" aria-live="polite">
                    {statusNote}
                  </p>
                )}
              </div>

              {/* Right Column: Featured Next Stage Appearance or District Booking Card */}
              {featuredShow ? (
                <article className="ap-spotlight-card">
                  <div className="ap-spotlight-media">
                    <StageArtwork
                      src={featuredShow.heroImage || featuredShow.cardImage}
                      alt={`${featuredShow.title} stage artwork`}
                      priority
                      sizes="(max-width: 960px) 100vw, 46vw"
                    />
                    <div className="ap-poster-scrim" aria-hidden="true" />
                    <div className="ap-spotlight-badges">
                      <span className="ap-badge-dark tabular">
                        Next live show · {getLineupRole(artist.name, featuredShow.performers)}
                      </span>
                    </div>
                  </div>

                  <div className="ap-spotlight-body">
                    <div className="ap-spotlight-date tabular">
                      <CalendarBlank size={14} weight="bold" aria-hidden="true" />
                      <span>{featuredShow.dateLabel}</span>
                    </div>

                    <h2 className="ap-spotlight-title display">{featuredShow.title}</h2>

                    <div className="ap-spotlight-venue">
                      <MapPin size={14} weight="fill" style={{ color: "var(--mint)", flexShrink: 0 }} aria-hidden="true" />
                      <span>
                        {featuredShow.venue}, {featuredShow.district}
                      </span>
                    </div>

                    {featuredShow.nocVerified && (
                      <div className="ap-noc-inline">
                        <ShieldCheck size={14} weight="fill" style={{ color: "var(--mint)" }} aria-hidden="true" />
                        <span>SDO / Police NOC verified · 0 kbps QR pass</span>
                      </div>
                    )}

                    <div className="ap-spotlight-footer">
                      <div>
                        <div className="ap-price-label">Passes from</div>
                        <div className="ap-price-value tabular">
                          ₹{featuredShow.priceInr}
                          <span className="ap-price-onwards"> onwards</span>
                        </div>
                      </div>

                      <Button
                        variant="default"
                        size="lg"
                        render={<Link href={`/events/${featuredShow.slug}`} />}
                      >
                        <span>View passes</span>
                        <Lightning size={15} weight="fill" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </article>
              ) : (
                <aside className="ap-spotlight-empty">
                  <div className="ap-empty-icon-box" aria-hidden="true">
                    <MicrophoneStage size={24} weight="fill" style={{ color: "var(--mint)" }} />
                  </div>
                  <h2 className="ap-spotlight-title display">
                    No live dates on sale yet
                  </h2>
                  <p className="ap-empty-copy">
                    {artist.name} is registered on the {artist.district} district roster. Follow this profile to keep track of their next stage announcement, or explore live shows happening nearby.
                  </p>
                  <div className="ap-empty-actions">
                    <Button
                      variant="default"
                      size="lg"
                      render={
                        <Link
                          href={`/search?district=${encodeURIComponent(artist.district)}`}
                        />
                      }
                    >
                      <span>Browse {artist.district} events</span>
                    </Button>
                    <Button
                      variant="secondary"
                      size="lg"
                      render={<Link href="/artists" />}
                    >
                      All artists
                    </Button>
                  </div>
                </aside>
              )}
            </div>
          </div>
        </section>

        {/* Section 2: Live & Upcoming Events (Wide Ticket-Stub Showcase Rows) */}
        <section className="section ap-section-band" aria-labelledby="upcoming-shows-heading">
          <div className="page-frame">
            <div className="ap-section-head">
              <h2 id="upcoming-shows-heading" className="ap-section-heading display">
                Live &amp; upcoming shows
              </h2>
              <span className="ap-section-count tabular">
                {upcomingEvents.length} {upcomingEvents.length === 1 ? "event" : "events"}
              </span>
            </div>

            {upcomingEvents.length === 0 ? (
              <div className="ap-band-empty">
                <p className="ap-empty-copy" style={{ margin: 0 }}>
                  No upcoming events featuring {artist.name} are listed right now. Follow the artist above or check all live lineups in {artist.district}.
                </p>
                <Button
                  variant="secondary"
                  size="lg"
                  render={
                    <Link
                      href={`/search?district=${encodeURIComponent(artist.district)}`}
                    />
                  }
                >
                  Explore {artist.district} events
                </Button>
              </div>
            ) : (
              <div
                className={
                  upcomingEvents.length === 1
                    ? "ap-upcoming-single"
                    : "ap-upcoming-grid"
                }
              >
                {upcomingEvents.map((event) => {
                  const billingRole = getLineupRole(artist.name, event.performers);
                  return (
                    <Link
                      key={event.id}
                      href={`/events/${event.slug}`}
                      className="ap-show-card"
                      aria-label={`${event.title} at ${event.venue}`}
                    >
                      <div className="ap-show-poster">
                        <StageArtwork
                          src={event.cardImage || event.heroImage}
                          alt={`${event.title} poster`}
                          sizes="(max-width: 768px) 100vw, 320px"
                        />
                        <div className="ap-poster-scrim" aria-hidden="true" />
                        <span className="ap-show-role tabular">{billingRole}</span>
                      </div>

                      <div className="ap-show-body">
                        <div className="ap-show-date tabular">
                          <CalendarBlank size={13} weight="bold" aria-hidden="true" />
                          <span>{event.dateLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{event.category}</span>
                        </div>

                        <h3 className="ap-show-title display">{event.title}</h3>

                        <div className="ap-show-venue">
                          <MapPin size={13} weight="fill" style={{ flexShrink: 0 }} aria-hidden="true" />
                          <span>
                            {event.venue}, {event.district}
                          </span>
                        </div>

                        <div className="ap-show-footer">
                          <span className="ap-show-price tabular">
                            ₹{event.priceInr}{" "}
                            <span className="ap-price-onwards">onwards</span>
                          </span>
                          <span className="ap-show-cta">
                            <span>Book passes</span>
                            <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Section 3: Past Events & Stage Archive (Chronological Ledger Layout) */}
        <section className="section ap-section-band" aria-labelledby="past-shows-heading">
          <div className="page-frame">
            <div className="ap-section-head">
              <h2 id="past-shows-heading" className="ap-section-heading display">
                Past events
              </h2>
              <span className="ap-section-count tabular">
                {pastEvents.length} {pastEvents.length === 1 ? "archived" : "archived"}
              </span>
            </div>

            {pastEvents.length === 0 ? (
              <div className="ap-band-empty">
                <p className="ap-empty-copy" style={{ margin: 0 }}>
                  No completed Tick8&apos;s shows archived for {artist.name} yet. Finished performances move here automatically once gates close.
                </p>
                <Button variant="secondary" size="lg" render={<Link href="/artists" />}>
                  Browse district roster
                </Button>
              </div>
            ) : (
              <div className="ap-archive-list">
                {pastEvents.map((past) => {
                  const rowBody = (
                    <>
                      <div className="ap-archive-thumb">
                        <Image
                          src={past.posterUrl}
                          alt={`${past.title} archive poster`}
                          fill
                          sizes="88px"
                          style={{ objectFit: "cover" }}
                        />
                      </div>

                      <div className="ap-archive-main">
                        <div className="ap-archive-date tabular">
                          <Clock size={12} weight="bold" aria-hidden="true" />
                          <span>{past.dateLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{past.roleInLineup}</span>
                        </div>
                        <h3 className="ap-archive-title display">{past.title}</h3>
                        <p className="ap-archive-venue">
                          {past.venue}, {past.district}
                        </p>
                      </div>

                      <div className="ap-archive-right">
                        <span className="ap-archive-cat tabular">{past.category}</span>
                        {past.eventSlug ? (
                          <span className="ap-archive-link">
                            <span>Event details</span>
                            <ArrowUpRight size={13} weight="bold" aria-hidden="true" />
                          </span>
                        ) : (
                          <span className="ap-archive-ended tabular">Completed</span>
                        )}
                      </div>
                    </>
                  );

                  return past.eventSlug ? (
                    <Link
                      key={past.id}
                      href={`/events/${past.eventSlug}`}
                      className="ap-archive-row ap-archive-row-interactive"
                    >
                      {rowBody}
                    </Link>
                  ) : (
                    <div key={past.id} className="ap-archive-row">
                      {rowBody}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Section 4: Peer Artists in District */}
        {peerArtists.length > 0 && (
          <section className="section ap-section-band ap-peers-band" aria-labelledby="peer-artists-heading">
            <div className="page-frame">
              <div className="ap-section-head">
                <h2 id="peer-artists-heading" className="ap-section-heading display">
                  More district artists
                </h2>
                <Link href="/artists" className="ap-view-all-link">
                  <span>All artists</span>
                  <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
                </Link>
              </div>

              <div className="ap-peers-grid">
                {peerArtists.map((peer) => (
                  <Link
                    key={peer.id}
                    href={`/artists/${peer.slug}`}
                    className="ap-peer-card"
                    aria-label={`Open artist profile for ${peer.name}`}
                  >
                    <div className="ap-peer-ring">
                      <div className={`ap-peer-inner ap-tone-${peer.tone}`}>
                        {peer.image ? (
                          <Image
                            src={peer.image}
                            alt={peer.name}
                            width={56}
                            height={56}
                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          />
                        ) : (
                          <span className="ap-peer-initials display" aria-hidden="true">
                            {peer.initials}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="ap-peer-meta">
                      <div className="ap-peer-name display">{peer.name}</div>
                      <div className="ap-peer-sub">
                        {peer.genre} · {peer.district}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        <style>{`
          .ap-root {
            width: 100%;
            overflow-x: clip;
          }

          .ap-hero-section {
            padding-bottom: 28px;
          }

          .ap-section-band {
            padding: 28px 0;
          }

          .ap-peers-band {
            padding-bottom: 56px;
          }

          .ap-mobile-nav {
            align-items: center;
            justify-content: space-between;
            margin-bottom: 14px;
          }

          .ap-mobile-back {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            min-height: 48px;
            padding: 0 12px 0 8px;
            border-radius: 8px;
            background: rgba(14, 22, 36, 0.85);
            border: 1px solid rgba(255, 255, 255, 0.12);
            color: var(--ink);
            font-size: 13.5px;
            font-weight: 600;
          }

          .ap-icon-btn {
            width: 48px;
            height: 48px;
            border-radius: 8px;
            background: rgba(14, 22, 36, 0.85);
            border: 1px solid rgba(255, 255, 255, 0.12);
            color: var(--ink);
            display: inline-flex;
            align-items: center;
            justify-content: center;
          }

          .ap-desktop-bar {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
            margin-bottom: 20px;
          }

          .ap-breadcrumb {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 13px;
            color: var(--muted);
            min-width: 0;
          }

          .ap-crumb-link {
            color: var(--muted);
            white-space: nowrap;
            transition: color 150ms ease;
          }

          .ap-crumb-link:hover {
            color: var(--mint);
          }

          .ap-crumb-current {
            color: var(--ink);
            font-weight: 500;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }

          .ap-share-btn {
            min-height: 44px;
            padding: 0 14px;
            border-radius: 8px;
            background: rgba(14, 22, 36, 0.85);
            border: 1px solid rgba(255, 255, 255, 0.12);
            color: var(--ink);
            display: inline-flex;
            align-items: center;
            gap: 7px;
            font-size: 13px;
            font-weight: 500;
            flex-shrink: 0;
            transition: border-color 150ms ease;
          }

          .ap-share-btn:hover {
            border-color: rgba(255, 255, 255, 0.28);
          }

          .ap-dossier-grid {
            display: grid;
            grid-template-columns: 1.2fr 0.95fr;
            gap: 24px;
            align-items: stretch;
          }

          .ap-dossier-card {
            background: rgba(14, 22, 36, 0.88);
            border: 1px solid rgba(255, 255, 255, 0.09);
            border-radius: 12px;
            padding: 26px;
            display: flex;
            flex-direction: column;
            gap: 18px;
          }

          .ap-identity-row {
            display: flex;
            align-items: center;
            gap: 20px;
          }

          .ap-avatar-ring {
            width: 108px;
            height: 108px;
            border-radius: 50%;
            padding: 3px;
            border: 2px solid rgba(0, 255, 163, 0.55);
            background: #090d16;
            flex-shrink: 0;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .ap-avatar-inner {
            width: 100%;
            height: 100%;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
          }

          .ap-tone-mint {
            background: #0d231e;
          }

          .ap-tone-amber {
            background: #231b0e;
          }

          .ap-tone-blue {
            background: #0d1c2e;
          }

          .ap-initials {
            font-size: 28px;
            font-weight: 700;
            color: #f0f4f8;
            letter-spacing: -0.02em;
          }

          .ap-title-stack {
            min-width: 0;
          }

          .ap-name {
            font-size: clamp(1.85rem, 3.6vw, 2.75rem);
            font-weight: 700;
            line-height: 1.08;
            letter-spacing: -0.03em;
            color: #ffffff;
            margin: 0 0 6px;
          }

          .ap-role-line {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 8px;
            font-size: 14.5px;
            font-weight: 500;
            color: var(--secondary);
            margin: 0;
          }

          .ap-handle {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            font-size: 12.5px;
            color: var(--mint);
            margin: 6px 0 0;
          }

          .ap-bio {
            font-size: 15.5px;
            line-height: 1.65;
            color: var(--secondary);
            max-width: 62ch;
            margin: 0;
            text-wrap: pretty;
          }

          .ap-spec-strip {
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 12px;
            padding: 14px 16px;
            border-radius: 10px;
            background: rgba(9, 13, 22, 0.65);
            border: 1px solid rgba(255, 255, 255, 0.07);
            margin: 0;
          }

          .ap-spec-item {
            min-width: 0;
          }

          .ap-spec-label {
            font-size: 11px;
            font-weight: 600;
            color: var(--muted);
            margin-bottom: 3px;
          }

          .ap-spec-val {
            font-size: 13.5px;
            font-weight: 600;
            color: var(--ink);
            margin: 0;
            word-break: break-word;
          }

          .ap-expertise-list {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
          }

          .ap-expertise-tag {
            padding: 5px 11px;
            border-radius: 6px;
            background: rgba(255, 255, 255, 0.04);
            border: 1px solid rgba(255, 255, 255, 0.08);
            font-size: 12px;
            font-weight: 500;
            color: var(--secondary);
          }

          .ap-actions-bar {
            margin-top: auto;
            padding-top: 20px;
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
          }

          .ap-stars-panel {
            display: grid;
            gap: 6px;
          }

          .ap-stars-header {
            display: flex;
            align-items: baseline;
            gap: 10px;
            flex-wrap: wrap;
          }

          .ap-stars-title {
            font-size: 13px;
            font-weight: 600;
            color: var(--ink);
          }

          .ap-stars-meta {
            font-size: 12px;
            color: var(--muted);
          }

          .ap-stars-row {
            display: inline-flex;
            align-items: center;
            gap: 4px;
          }

          .ap-star-btn {
            width: 44px;
            height: 44px;
            border-radius: 8px;
            background: rgba(9, 13, 22, 0.72);
            border: 1px solid rgba(255, 255, 255, 0.1);
            color: var(--muted);
            display: inline-flex;
            align-items: center;
            justify-content: center;
            transition: border-color 140ms ease, color 140ms ease, background 140ms ease;
          }

          .ap-star-btn:hover {
            border-color: rgba(255, 184, 0, 0.55);
            color: var(--amber);
          }

          .ap-star-filled {
            color: var(--amber);
            background: rgba(255, 184, 0, 0.12);
            border-color: rgba(255, 184, 0, 0.4);
          }

          .ap-follow-wrap {
            display: flex;
            align-items: center;
            gap: 12px;
            flex-wrap: wrap;
          }

          .ap-follow-btn {
            min-height: 48px;
            padding: 0 20px;
          }

          .ap-following-btn {
            min-height: 48px;
            padding: 0 20px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            background: rgba(0, 255, 163, 0.14);
            border: 1px solid rgba(0, 255, 163, 0.45);
            color: var(--mint);
            font-family: var(--font-display), sans-serif;
            font-size: 14px;
            font-weight: 700;
            border-radius: 8px;
            transition: background 150ms ease;
          }

          .ap-following-btn:hover {
            background: rgba(0, 255, 163, 0.22);
          }

          .ap-follower-count {
            font-size: 12.5px;
            color: var(--muted);
          }

          .ap-live-feedback {
            font-size: 12.5px;
            color: var(--mint);
            margin: 0;
          }

          .ap-spotlight-card {
            background: rgba(14, 22, 36, 0.88);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 12px;
            overflow: hidden;
            display: flex;
            flex-direction: column;
          }

          .ap-spotlight-media {
            position: relative;
            width: 100%;
            aspect-ratio: 16 / 10;
            background: #0d1424;
            overflow: hidden;
          }

          .ap-poster-scrim {
            position: absolute;
            inset: 0;
            background: /* taste-skill-ignore */ linear-gradient(180deg, rgba(9, 13, 22, 0.14) 0%, rgba(9, 13, 22, 0.68) 100%);
          }

          .ap-spotlight-badges {
            position: absolute;
            top: 12px;
            left: 12px;
            z-index: 2;
          }

          .ap-badge-dark {
            display: inline-flex;
            align-items: center;
            padding: 4px 10px;
            border-radius: 6px;
            background: rgba(9, 13, 22, 0.9);
            border: 1px solid rgba(255, 255, 255, 0.14);
            color: #ffffff;
            font-size: 11px;
            font-weight: 600;
          }

          .ap-spotlight-body {
            padding: 20px 22px 22px;
            display: flex;
            flex-direction: column;
            flex: 1;
            gap: 10px;
          }

          .ap-spotlight-date {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            font-size: 12.5px;
            font-weight: 600;
            color: var(--amber);
          }

          .ap-spotlight-title {
            font-size: clamp(1.25rem, 2.2vw, 1.6rem);
            font-weight: 700;
            line-height: 1.2;
            color: #ffffff;
            margin: 0;
          }

          .ap-spotlight-venue {
            display: flex;
            align-items: center;
            gap: 6px;
            font-size: 13.5px;
            color: var(--secondary);
          }

          .ap-noc-inline {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            font-size: 12.5px;
            color: var(--muted);
          }

          .ap-spotlight-footer {
            margin-top: auto;
            padding-top: 16px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            flex-wrap: wrap;
          }

          .ap-price-label {
            font-size: 11.5px;
            color: var(--muted);
          }

          .ap-price-value {
            font-size: 22px;
            font-weight: 800;
            color: var(--mint);
          }

          .ap-price-onwards {
            font-size: 12px;
            font-weight: 500;
            color: var(--muted);
          }

          .ap-spotlight-empty {
            background: rgba(14, 22, 36, 0.88);
            border: 1px solid rgba(255, 255, 255, 0.09);
            border-radius: 12px;
            padding: 26px;
            display: flex;
            flex-direction: column;
            justify-content: center;
            gap: 14px;
          }

          .ap-empty-icon-box {
            width: 48px;
            height: 48px;
            border-radius: 10px;
            background: rgba(0, 255, 163, 0.12);
            border: 1px solid rgba(0, 255, 163, 0.28);
            display: grid;
            place-items: center;
          }

          .ap-empty-copy {
            font-size: 14px;
            line-height: 1.6;
            color: var(--secondary);
            margin: 0;
          }

          .ap-empty-actions {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            margin-top: 4px;
          }

          .ap-section-head {
            display: flex;
            align-items: baseline;
            justify-content: space-between;
            gap: 12px;
            margin-bottom: 18px;
          }

          .ap-section-heading {
            font-size: clamp(1.45rem, 2.6vw, 1.95rem);
            font-weight: 700;
            color: #ffffff;
            letter-spacing: -0.025em;
            margin: 0;
          }

          .ap-section-count {
            font-size: 12.5px;
            color: var(--muted);
          }

          .ap-view-all-link {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            font-size: 13px;
            font-weight: 600;
            color: var(--mint);
            min-height: 44px;
          }

          .ap-band-empty {
            background: rgba(14, 22, 36, 0.82);
            border: 1px solid rgba(255, 255, 255, 0.08);
            border-radius: 12px;
            padding: 22px 24px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
            flex-wrap: wrap;
          }

          .ap-upcoming-single {
            display: grid;
            grid-template-columns: 1fr;
            gap: 16px;
          }

          .ap-upcoming-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 18px;
          }

          .ap-show-card {
            display: grid;
            grid-template-columns: 220px 1fr;
            background: rgba(14, 22, 36, 0.88);
            border: 1px solid rgba(255, 255, 255, 0.08);
            border-radius: 12px;
            overflow: hidden;
            text-decoration: none;
            transition: transform 200ms var(--ease-settle, ease), border-color 160ms ease;
          }

          .ap-show-card:hover {
            transform: translateY(-2px);
            border-color: rgba(0, 255, 163, 0.35);
          }

          .ap-show-poster {
            position: relative;
            min-height: 170px;
            background: #0d1424;
            overflow: hidden;
          }

          .ap-show-role {
            position: absolute;
            bottom: 10px;
            left: 10px;
            z-index: 2;
            padding: 3px 8px;
            border-radius: 4px;
            background: rgba(9, 13, 22, 0.9);
            border: 1px solid rgba(255, 255, 255, 0.14);
            color: var(--mint);
            font-size: 11px;
            font-weight: 600;
          }

          .ap-show-body {
            padding: 18px 20px;
            display: flex;
            flex-direction: column;
            gap: 8px;
            min-width: 0;
          }

          .ap-show-date {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            font-size: 12px;
            font-weight: 600;
            color: var(--amber);
            flex-wrap: wrap;
          }

          .ap-show-title {
            font-size: 18px;
            font-weight: 700;
            line-height: 1.25;
            color: #ffffff;
            margin: 0;
          }

          .ap-show-venue {
            display: flex;
            align-items: center;
            gap: 5px;
            font-size: 13px;
            color: var(--muted);
          }

          .ap-show-footer {
            margin-top: auto;
            padding-top: 10px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
          }

          .ap-show-price {
            font-size: 16px;
            font-weight: 700;
            color: var(--mint);
          }

          .ap-show-cta {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            font-size: 13px;
            font-weight: 600;
            color: var(--ink);
          }

          .ap-archive-list {
            display: grid;
            gap: 10px;
          }

          .ap-archive-row {
            display: grid;
            grid-template-columns: 76px 1fr auto;
            align-items: center;
            gap: 16px;
            padding: 14px 18px;
            border-radius: 10px;
            background: rgba(14, 22, 36, 0.72);
            border: 1px solid rgba(255, 255, 255, 0.07);
          }

          .ap-archive-row-interactive {
            text-decoration: none;
            transition: border-color 150ms ease, background 150ms ease;
          }

          .ap-archive-row-interactive:hover {
            border-color: rgba(0, 255, 163, 0.35);
            background: rgba(18, 28, 46, 0.9);
          }

          .ap-archive-thumb {
            position: relative;
            width: 76px;
            height: 54px;
            border-radius: 6px;
            overflow: hidden;
            background: #0d1424;
          }

          .ap-archive-main {
            min-width: 0;
          }

          .ap-archive-date {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            font-size: 11.5px;
            color: var(--muted);
            margin-bottom: 3px;
            flex-wrap: wrap;
          }

          .ap-archive-title {
            font-size: 16px;
            font-weight: 700;
            color: var(--ink);
            margin: 0 0 2px;
          }

          .ap-archive-venue {
            font-size: 13px;
            color: var(--muted);
            margin: 0;
          }

          .ap-archive-right {
            display: flex;
            flex-direction: column;
            align-items: flex-end;
            gap: 4px;
            text-align: right;
          }

          .ap-archive-cat {
            font-size: 11px;
            font-weight: 600;
            color: var(--secondary);
            text-transform: uppercase;
          }

          .ap-archive-link {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            font-size: 12.5px;
            font-weight: 600;
            color: var(--mint);
          }

          .ap-archive-ended {
            font-size: 11.5px;
            color: var(--muted);
          }

          .ap-peers-grid {
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 14px;
          }

          .ap-peer-card {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 14px;
            border-radius: 10px;
            background: rgba(14, 22, 36, 0.82);
            border: 1px solid rgba(255, 255, 255, 0.08);
            text-decoration: none;
            min-height: 76px;
            transition: border-color 150ms ease, transform 150ms ease;
          }

          .ap-peer-card:hover {
            border-color: rgba(0, 255, 163, 0.35);
            transform: translateY(-2px);
          }

          .ap-peer-ring {
            width: 52px;
            height: 52px;
            border-radius: 50%;
            padding: 2px;
            border: 1.5px solid rgba(0, 255, 163, 0.5);
            background: #090d16;
            flex-shrink: 0;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .ap-peer-inner {
            width: 100%;
            height: 100%;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
          }

          .ap-peer-initials {
            font-size: 14px;
            font-weight: 700;
            color: #f0f4f8;
          }

          .ap-peer-meta {
            min-width: 0;
          }

          .ap-peer-name {
            font-size: 14px;
            font-weight: 700;
            color: #ffffff;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }

          .ap-peer-sub {
            font-size: 12px;
            color: var(--muted);
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            margin-top: 2px;
          }

          @media (max-width: 1040px) {
            .ap-dossier-grid {
              grid-template-columns: 1fr;
            }
            .ap-upcoming-grid {
              grid-template-columns: 1fr;
            }
            .ap-peers-grid {
              grid-template-columns: repeat(2, minmax(0, 1fr));
            }
          }

          @media (max-width: 768px) {
            .ap-spec-strip {
              grid-template-columns: repeat(2, minmax(0, 1fr));
            }
            .ap-star-btn {
              width: 48px;
              height: 48px;
            }
          }

          @media (max-width: 640px) {
            .ap-dossier-card {
              padding: 20px 18px;
            }
            .ap-identity-row {
              align-items: flex-start;
              gap: 14px;
            }
            .ap-avatar-ring {
              width: 78px;
              height: 78px;
            }
            .ap-initials {
              font-size: 21px;
            }
            .ap-show-card {
              grid-template-columns: 1fr;
            }
            .ap-show-poster {
              aspect-ratio: 16 / 9;
              min-height: 0;
            }
            .ap-archive-row {
              grid-template-columns: 60px 1fr;
            }
            .ap-archive-thumb {
              width: 60px;
              height: 48px;
            }
            .ap-archive-right {
              grid-column: 1 / -1;
              flex-direction: row;
              align-items: center;
              justify-content: space-between;
              padding-top: 6px;
            }
            .ap-peers-grid {
              grid-template-columns: 1fr;
            }
          }

          @media (prefers-reduced-motion: reduce) {
            .ap-show-card,
            .ap-peer-card,
            .ap-star-btn,
            .ap-archive-row-interactive,
            .ap-crumb-link,
            .ap-share-btn,
            .ap-following-btn {
              transition: none;
              transform: none;
            }
          }
        `}</style>
      </div>
    </Tick8sSkeleton>
  );
}
