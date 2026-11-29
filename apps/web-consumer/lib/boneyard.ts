"use client";

import type { ResponsiveBones, SkeletonResult } from "boneyard-js";
import { configureBoneyard } from "boneyard-js/react";
import _hero_3d_coverflow from "../bones/hero-3d-coverflow.bones.json";
import _trending_spotlight_rail from "../bones/trending-spotlight-rail.bones.json";
import _explore_events_grid from "../bones/explore-events-grid.bones.json";
import _artists_district_carousel from "../bones/artists-district-carousel.bones.json";
import _home_events_section from "../bones/home-events-section.bones.json";
import _host_banner_strip from "../bones/host-banner-strip.bones.json";
import _search_matrix from "../bones/search-matrix.bones.json";
import _artists_directory_view from "../bones/artists-directory-view.bones.json";
import _artist_profile_view from "../bones/artist-profile-view.bones.json";
import _event_detail_view from "../bones/event-detail-view.bones.json";
import _checkout_engine from "../bones/checkout-engine.bones.json";
import _profile_ledger from "../bones/profile-ledger.bones.json";
import _profile_passes_list from "../bones/profile-passes-list.bones.json";
import _pass_vault_view from "../bones/pass-vault-view.bones.json";
import _auth_shell from "../bones/auth-shell.bones.json";
import "../bones/registry";

const BONEYARD_BONES_MAP: Record<string, ResponsiveBones | SkeletonResult> = {
  "hero-3d-coverflow": _hero_3d_coverflow,
  "trending-spotlight-rail": _trending_spotlight_rail,
  "explore-events-grid": _explore_events_grid,
  "artists-district-carousel": _artists_district_carousel,
  "home-events-section": _home_events_section,
  "host-banner-strip": _host_banner_strip,
  "search-matrix": _search_matrix,
  "artists-directory-view": _artists_directory_view,
  "artist-profile-view": _artist_profile_view,
  "event-detail-view": _event_detail_view,
  "checkout-engine": _checkout_engine,
  "profile-ledger": _profile_ledger,
  "profile-passes-list": _profile_passes_list,
  "pass-vault-view": _pass_vault_view,
  "auth-shell": _auth_shell,
};

let configured = false;

/** Applies Tick8's global boneyard-js shimmer and viewport selection settings once. */
export function ensureBoneyardConfigured(): void {
  if (configured) return;
  configured = true;
  configureBoneyard({
    color: "#141D2E",
    darkColor: "#141D2E",
    animate: "shimmer",
    shimmerColor: "#202E48",
    darkShimmerColor: "#202E48",
    speed: "1.65s",
    shimmerAngle: 110,
    stagger: false,
    transition: 260,
    boneClass: "tick8s-bone",
    select: "viewport",
  });
}

ensureBoneyardConfigured();

/** Looks up pre-captured responsive boneyard bones synchronously on SSR and client. */
export function getTick8sBones(
  name: string,
): ResponsiveBones | SkeletonResult | undefined {
  return BONEYARD_BONES_MAP[name];
}

/** Returns true when boneyard-js CLI is actively snapshotting the DOM. */
export function isBoneyardBuildMode(): boolean {
  return (
    typeof window !== "undefined" &&
    (window as Window & { __BONEYARD_BUILD?: boolean }).__BONEYARD_BUILD === true
  );
}
