"use client";

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  normalizeBone,
  type Bone,
  type ResponsiveBones,
  type SkeletonResult,
  type SnapshotConfig,
} from "boneyard-js";
import { Skeleton } from "boneyard-js/react";
import { getTick8sBones, isBoneyardBuildMode } from "../lib/boneyard";

const BREAKPOINTS = [375, 640, 768, 769, 1024, 1121, 1280, 1536] as const;

interface RenderBone extends Bone {
  clippedX: boolean;
}

interface BreakpointGroup {
  classNames: string[];
  snapshot: SkeletonResult;
  surfaces: RenderBone[];
  leaves: RenderBone[];
}

function resolveSnapshotForBp(
  source: ResponsiveBones | SkeletonResult,
  bp: number,
): SkeletonResult | null {
  if (!("breakpoints" in source)) return source;
  const available = Object.keys(source.breakpoints)
    .map(Number)
    .sort((a, b) => a - b);
  if (available.length === 0) return null;
  const matched = [...available].reverse().find((b) => bp >= b) ?? available[0]!;
  return source.breakpoints[matched] ?? null;
}

function isFullRootSurface(bone: Bone, snap: SkeletonResult): boolean {
  return (
    Boolean(bone.c) &&
    bone.x <= 0.5 &&
    bone.w >= 99 &&
    bone.y <= 1 &&
    bone.h >= snap.height - 2
  );
}

function isFocalContainer(name: string | undefined, bone: Bone): boolean {
  if (name === "hero-3d-coverflow") {
    return bone.w > 45 && bone.h > 130;
  }
  if (name === "host-banner-strip" || name === "event-detail-view") {
    return bone.w > 70 && bone.h > 130;
  }
  return false;
}

function isCircleBone(bone: RenderBone, snapWidth: number): boolean {
  if (bone.clippedX || bone.r !== "50%") return false;
  const capturedPxW = (bone.w / 100) * snapWidth;
  return Math.abs(capturedPxW - bone.h) < 4;
}

function clipBoneToBounds(bone: Bone, snapHeight: number): RenderBone | null {
  if (bone.w <= 0 || bone.h <= 0 || snapHeight <= 0) return null;
  const rawLeft = bone.x;
  const rawRight = bone.x + bone.w;
  if (rawRight <= 0.1 || rawLeft >= 99.9) return null;

  const rawTop = bone.y;
  const rawBottom = bone.y + bone.h;
  if (rawBottom <= 0 || rawTop >= snapHeight) return null;

  const left = Math.max(0, rawLeft);
  const right = Math.min(100, rawRight);
  const w = right - left;
  if (w < 0.25) return null;

  const top = Math.max(0, rawTop);
  const bottom = Math.min(snapHeight, rawBottom);
  const h = bottom - top;
  if (h < 1) return null;

  return {
    ...bone,
    x: Number(left.toFixed(4)),
    y: top,
    w: Number(w.toFixed(4)),
    h,
    clippedX: left !== rawLeft || right !== rawRight,
  };
}

function buildBreakpointGroups(
  source: ResponsiveBones | SkeletonResult,
): BreakpointGroup[] {
  const bySignature = new Map<string, BreakpointGroup>();

  for (const bp of BREAKPOINTS) {
    const snap = resolveSnapshotForBp(source, bp);
    if (!snap) continue;
    const bpClass = `t8-bp-${bp}`;
    const signature = `${snap.width}x${snap.height}:${JSON.stringify(snap.bones)}`;
    const existing = bySignature.get(signature);
    if (existing) {
      existing.classNames.push(bpClass);
      continue;
    }

    const surfaces: RenderBone[] = [];
    const leaves: RenderBone[] = [];
    for (const raw of snap.bones) {
      const normalized = normalizeBone(raw);
      const clipped = clipBoneToBounds(normalized, snap.height);
      if (!clipped) continue;
      if (clipped.c) {
        if (!isFullRootSurface(clipped, snap)) {
          surfaces.push(clipped);
        }
      } else {
        leaves.push(clipped);
      }
    }

    bySignature.set(signature, {
      classNames: [bpClass],
      snapshot: snap,
      surfaces,
      leaves,
    });
  }

  return Array.from(bySignature.values());
}

export interface Tick8sSkeletonProps {
  name?: string | undefined;
  loading: boolean;
  children: ReactNode;
  className?: string | undefined;
  fallback?: ReactNode;
  fixture?: ReactNode;
  snapshotConfig?: SnapshotConfig | undefined;
  select?: "container" | "viewport" | undefined;
}

/**
 * Unified SSR + client skeleton renderer backed by `boneyard-js` captures.
 * Renders identical responsive CSS-switched bone geometry on server and client
 * to eliminate SSR fallback flashes while preserving container card frames.
 */
export function Tick8sSkeleton({
  name,
  loading,
  children,
  className,
  fallback,
  fixture,
  snapshotConfig,
  select = "viewport",
}: Tick8sSkeletonProps) {
  const [buildMode, setBuildMode] = useState(false);
  const [prevLoading, setPrevLoading] = useState(loading);
  const [transitioning, setTransitioning] = useState(false);

  const registered = name ? getTick8sBones(name) : undefined;
  const groups = useMemo(
    () => (registered ? buildBreakpointGroups(registered) : null),
    [registered],
  );

  // Sync transition state during render so the overlay stays mounted in the same
  // commit where `loading` flips to false, avoiding a 1-frame unhidden flash.
  if (loading !== prevLoading) {
    setPrevLoading(loading);
    setTransitioning(
      prevLoading && !loading && !buildMode && Boolean(groups && groups.length > 0),
    );
  }

  useLayoutEffect(() => {
    if (isBoneyardBuildMode()) {
      setBuildMode(true);
    }
  }, []);

  useEffect(() => {
    if (!transitioning) return undefined;
    const timer = window.setTimeout(() => setTransitioning(false), 260);
    return () => window.clearTimeout(timer);
  }, [transitioning]);

  if (buildMode) {
    return (
      <Skeleton
        loading={loading}
        select={select}
        {...(name !== undefined ? { name } : {})}
        {...(className !== undefined ? { className } : {})}
        {...(fallback !== undefined ? { fallback } : {})}
        {...(fixture !== undefined ? { fixture } : {})}
        {...(snapshotConfig !== undefined ? { snapshotConfig } : {})}
      >
        {children}
      </Skeleton>
    );
  }

  if (!loading && !transitioning) {
    return (
      <div className={className} style={{ position: "relative" }}>
        {children}
      </div>
    );
  }

  if (!groups || groups.length === 0) {
    return (
      <div
        className={className}
        style={{ position: "relative" }}
        aria-busy={loading || undefined}
      >
        {loading ? (fallback ?? children) : children}
      </div>
    );
  }

  const isOverlayFading = !loading && transitioning;

  return (
    <div
      className={className}
      style={{ position: "relative" }}
      aria-busy={loading || undefined}
    >
      <div
        data-boneyard-content="true"
        style={
          isOverlayFading
            ? undefined
            : {
                position: "absolute",
                inset: 0,
                visibility: "hidden",
                overflow: "hidden",
                pointerEvents: "none",
              }
        }
      >
        {children}
      </div>

      <div
        data-boneyard-overlay="true"
        className={isOverlayFading ? "t8-overlay-fade-out" : undefined}
        style={
          isOverlayFading
            ? {
                position: "absolute",
                inset: 0,
                overflow: "hidden",
                pointerEvents: "none",
                zIndex: 20,
              }
            : {
                position: "relative",
                width: "100%",
                pointerEvents: "none",
              }
        }
      >
        {groups.map((group) => (
          <div
            key={group.classNames.join("-")}
            className={`t8-bp-layer ${group.classNames.join(" ")}`}
            style={{ height: group.snapshot.height }}
          >
            {group.surfaces.map((bone, idx) => (
              <div
                key={`s-${idx}`}
                className={
                  isFocalContainer(name, bone)
                    ? "tick8s-bone-surface tick8s-bone-surface--focal"
                    : "tick8s-bone-surface"
                }
                style={{
                  left: `${bone.x}%`,
                  top: bone.y,
                  width: `${bone.w}%`,
                  height: bone.h,
                  borderRadius:
                    typeof bone.r === "string" ? bone.r : `${bone.r}px`,
                }}
              />
            ))}

            {group.leaves.map((bone, idx) => {
              const circle = isCircleBone(bone, group.snapshot.width || 1);
              return (
                <div
                  key={`l-${idx}`}
                  data-boneyard-bone="true"
                  className="tick8s-bone-leaf tick8s-bone"
                  style={{
                    left: `${bone.x}%`,
                    top: bone.y,
                    width: circle ? bone.h : `${bone.w}%`,
                    height: bone.h,
                    borderRadius:
                      typeof bone.r === "string" ? bone.r : `${bone.r}px`,
                  }}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
