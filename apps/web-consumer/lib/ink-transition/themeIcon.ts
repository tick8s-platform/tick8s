import gsap from "gsap";
import type { ThemeMode } from "./capture";

export function animateThemeIcon(
  toTheme: ThemeMode,
  delaySeconds: number,
  durationSeconds: number,
): void {
  if (typeof document === "undefined") return;
  const btn = document.getElementById("theme-toggle");
  if (!btn) return;
  const svg = btn.querySelector("svg");
  if (!svg) return;

  const rays = svg.querySelectorAll<SVGElement>("[data-ink-ray]");
  const body = svg.querySelector<SVGElement>("[data-ink-body]");

  if (toTheme === "dark") {
    // Sun morphs into moon (rays scale & rotate away, body tilts into crescent)
    if (rays.length > 0) {
      gsap.to(rays, {
        scale: 0,
        rotation: 45,
        opacity: 0,
        transformOrigin: "50% 50%",
        duration: Math.max(0.25, durationSeconds * 0.45),
        delay: delaySeconds,
        stagger: 0.02,
        ease: "power3.out",
      });
    }
    if (body) {
      gsap.to(body, {
        rotation: -20,
        scale: 1.05,
        transformOrigin: "50% 50%",
        duration: Math.max(0.35, durationSeconds * 0.6),
        delay: delaySeconds,
        ease: "power3.out",
      });
    }
  } else {
    if (rays.length > 0) {
      gsap.to(rays, {
        scale: 1,
        rotation: 0,
        opacity: 1,
        transformOrigin: "50% 50%",
        duration: Math.max(0.3, durationSeconds * 0.5),
        delay: delaySeconds,
        stagger: 0.02,
        ease: "power3.out",
      });
    }
    if (body) {
      gsap.to(body, {
        rotation: 0,
        scale: 1,
        transformOrigin: "50% 50%",
        duration: Math.max(0.35, durationSeconds * 0.6),
        delay: delaySeconds,
        ease: "power3.out",
      });
    }
  }
}
