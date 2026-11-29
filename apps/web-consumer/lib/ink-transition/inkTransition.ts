import gsap from "gsap";
import { captureThemeSnapshot, type CapturedSnapshot, type ThemeMode } from "./capture";
import { DEFAULT_INK_PARAMS, type InkParams, type InkPoint } from "./params";
import { InkWebGLRenderer } from "./renderer";
import { animateThemeIcon } from "./themeIcon";

export interface InkTransitionController {
  toggle: (point?: InkPoint, targetTheme?: ThemeMode) => Promise<void>;
  refresh: () => void;
  setTimeScale: (n: number) => void;
  destroy: () => void;
}

function getFallbackOrigin(): InkPoint {
  if (typeof document !== "undefined") {
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      const rect = btn.getBoundingClientRect();
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    }
  }
  return {
    x: typeof window !== "undefined" ? window.innerWidth - 64 : 600,
    y: 36,
  };
}

function maxCornerDistance(pt: InkPoint, w: number, h: number): number {
  return Math.max(
    Math.hypot(pt.x, pt.y),
    Math.hypot(w - pt.x, pt.y),
    Math.hypot(pt.x, h - pt.y),
    Math.hypot(w - pt.x, h - pt.y),
  );
}

function randomSeedAndRot(): {
  seed: [number, number];
  seedRot: [number, number, number, number];
} {
  const seed: [number, number] = [Math.random() * 100, Math.random() * 100];
  const angle = Math.random() * Math.PI * 2;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return { seed, seedRot: [c, -s, s, c] };
}

export function createInkTransitionController(opts: {
  getTheme: () => ThemeMode;
  applyTheme: (next: ThemeMode) => void;
}): InkTransitionController {
  const params: InkParams = { ...DEFAULT_INK_PARAMS };
  let canvas: HTMLCanvasElement | null = null;
  let renderer: InkWebGLRenderer | null = null;
  const snapshots: Partial<Record<ThemeMode, CapturedSnapshot>> = {};
  const textures: Partial<Record<ThemeMode, WebGLTexture>> = {};
  let frozenTex: WebGLTexture | null = null;

  let revision = 0;
  let animating = false;
  let capturing = false;
  let capturePromise: Promise<void> | null = null;
  let captureQueued = false;
  let activeTimeline: gsap.core.Timeline | null = null;
  let resizeTimer: number | null = null;
  let resizeObserver: ResizeObserver | null = null;
  let destroyed = false;

  const ensureCanvasAndRenderer = (): InkWebGLRenderer | null => {
    if (typeof window === "undefined" || typeof document === "undefined") return null;
    if (window.location.search.includes("gl=0")) return null;

    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.className = "ink-canvas";
      canvas.setAttribute("aria-hidden", "true");
      canvas.setAttribute("data-html2canvas-ignore", "");
      Object.assign(canvas.style, {
        position: "fixed",
        inset: "0",
        width: "100vw",
        height: "100vh",
        zIndex: "1000",
        pointerEvents: "none",
        visibility: "hidden",
        opacity: "1",
      });
      document.body.appendChild(canvas);
    }

    if (!renderer) {
      try {
        renderer = new InkWebGLRenderer(canvas);
      } catch {
        return null;
      }
    }
    return renderer;
  };

  const syncCanvasSize = () => {
    if (!canvas || !renderer) return;
    const w = document.documentElement.clientWidth || window.innerWidth;
    const h = document.documentElement.clientHeight || window.innerHeight;
    if (canvas.width !== Math.round(w) || canvas.height !== Math.round(h)) {
      canvas.width = Math.round(w);
      canvas.height = Math.round(h);
    }
  };

  const runCapture = async (): Promise<void> => {
    if (destroyed) return;
    if (animating) {
      captureQueued = true;
      return;
    }
    if (capturing && capturePromise) {
      await capturePromise;
      return;
    }
    const r = ensureCanvasAndRenderer();
    if (!r) return;

    const currentRev = revision;
    const currentTheme = opts.getTheme();
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = document.documentElement.clientHeight || window.innerHeight;
    const existing = snapshots[currentTheme];
    if (
      existing &&
      textures[currentTheme] &&
      existing.width === vw &&
      existing.height === vh &&
      existing.key.endsWith(`+${currentRev}`)
    ) {
      return;
    }

    capturing = true;
    capturePromise = (async () => {
      try {
        const snap = await captureThemeSnapshot(currentTheme, currentRev, r.maxTextureSize);
        if (destroyed || currentRev !== revision) return;
        if (snap && snap.canvas.width > 0 && snap.canvas.height > 0) {
          r.deleteTexture(textures[currentTheme] ?? null);
          snapshots[currentTheme] = snap;
          textures[currentTheme] = r.uploadCanvasTexture(snap.canvas);
        }
      } catch (err) {
        if (process.env.NODE_ENV !== "production") {
          console.warn("[ink-transition] snapshot capture failed, using CSS fallback:", err);
        }
      } finally {
        capturing = false;
        capturePromise = null;
        if (captureQueued && !animating && !destroyed) {
          captureQueued = false;
          void runCapture();
        }
      }
    })();
    await capturePromise;
  };

  const scheduleCapture = (delayMs: number) => {
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      const win = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      };
      if (typeof win.requestIdleCallback === "function") {
        win.requestIdleCallback(() => void runCapture(), { timeout: 500 });
      } else {
        void runCapture();
      }
    }, delayMs);
  };

  const refresh = () => {
    revision += 1;
    scheduleCapture(300);
  };

  const cssCrossFade = (nextTheme: ThemeMode) => {
    const html = document.documentElement;
    html.classList.add("theme-fade");
    opts.applyTheme(nextTheme);
    window.setTimeout(() => {
      html.classList.remove("theme-fade");
    }, 480);
  };

  const toggle = async (point?: InkPoint, targetTheme?: ThemeMode) => {
    const fromTheme = opts.getTheme();
    const toTheme: ThemeMode = targetTheme ?? (fromTheme === "dark" ? "light" : "dark");
    if (fromTheme === toTheme) return;

    const clickPt = point ?? getFallbackOrigin();
    const r = ensureCanvasAndRenderer();

    // If clicked mid-animation, cancel the current timeline cleanly instead of
    // copying an alpha-cutout framebuffer (which would bake transparent pixels as black).
    if (animating && activeTimeline) {
      activeTimeline.kill();
      activeTimeline = null;
      animating = false;
      if (canvas) {
        canvas.style.visibility = "hidden";
        canvas.style.opacity = "1";
      }
    }

    // If not yet captured for the current theme, capture before starting
    if (r && (!snapshots[fromTheme] || !textures[fromTheme])) {
      await runCapture();
    }

    const fromSnap = snapshots[fromTheme];
    const fromTex = textures[fromTheme];

    if (!r || !canvas || !fromSnap || !fromTex) {
      cssCrossFade(toTheme);
      scheduleCapture(200);
      return;
    }

    syncCanvasSize();
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = document.documentElement.clientHeight || window.innerHeight;
    const maxDist = maxCornerDistance(clickPt, vw, vh);
    const { seed, seedRot } = randomSeedAndRot();
    const rimColor: [number, number, number] =
      toTheme === "dark" ? [0.05, 0.06, 0.06] : [0.96, 0.97, 0.96];

    r.setActiveTextures(fromTex, fromTex);
    animating = true;

    // Render frame 0 (100% old theme) before making canvas visible & switching underlying DOM
    r.render({
      viewportWidth: vw,
      viewportHeight: vh,
      texWidth: fromSnap.width,
      texHeight: fromSnap.height,
      scrollX: window.scrollX || 0,
      scrollY: window.scrollY || 0,
      click: clickPt,
      progress: 0,
      elapsed: 0,
      maxDist,
      seed,
      seedRot,
      rimColor,
      params,
    });
    canvas.style.opacity = "1";
    canvas.style.visibility = "visible";

    // Switch real page theme immediately underneath the frozen snapshot canvas
    const html = document.documentElement;
    html.classList.add("ink-instant-theme");
    opts.applyTheme(toTheme);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        html.classList.remove("ink-instant-theme");
      });
    });

    const btnCenter = getFallbackOrigin();
    const btnDist = Math.hypot(btnCenter.x - clickPt.x, btnCenter.y - clickPt.y);
    const ratio = maxDist > 0 ? Math.min(0.95, btnDist / (0.7 * maxDist)) : 0;
    const arrivalDelay = Math.max(0, ratio * 0.45 * params.duration) / params.timeScale;
    animateThemeIcon(toTheme, arrivalDelay, 0.45 / params.timeScale);

    const state = { progress: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        animating = false;
        activeTimeline = null;
        if (canvas) {
          canvas.style.visibility = "hidden";
          canvas.style.opacity = "1";
        }
        r.deleteTexture(frozenTex);
        frozenTex = null;
        if (captureQueued) {
          captureQueued = false;
          void runCapture();
        } else {
          scheduleCapture(150);
        }
      },
    });
    tl.timeScale(params.timeScale);
    activeTimeline = tl;

    tl.to(state, {
      progress: 1,
      duration: params.duration,
      ease: "power3.out",
      onUpdate: () => {
        const elapsed = tl.time();
        r.render({
          viewportWidth: vw,
          viewportHeight: vh,
          texWidth: fromSnap.width,
          texHeight: fromSnap.height,
          scrollX: window.scrollX || 0,
          scrollY: window.scrollY || 0,
          click: clickPt,
          progress: state.progress,
          elapsed,
          maxDist,
          seed,
          seedRot,
          rimColor,
          params,
        });
      },
    });

    tl.to(canvas, {
      opacity: 0,
      duration: params.fadeOutDuration,
      ease: "none",
    });
  };

  if (typeof window !== "undefined") {
    const onResize = () => scheduleCapture(350);
    window.addEventListener("resize", onResize);

    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => scheduleCapture(450));
      resizeObserver.observe(document.body);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      if (e.key.toLowerCase() !== "t") return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      void toggle();
    };
    window.addEventListener("keydown", onKeyDown);

    window.requestAnimationFrame(() => {
      scheduleCapture(750);
    });

    return {
      toggle,
      refresh,
      setTimeScale: (n: number) => {
        params.timeScale = Math.max(0.05, n);
      },
      destroy: () => {
        destroyed = true;
        activeTimeline?.kill();
        window.removeEventListener("resize", onResize);
        window.removeEventListener("keydown", onKeyDown);
        resizeObserver?.disconnect();
        if (resizeTimer) window.clearTimeout(resizeTimer);
        if (renderer) {
          renderer.deleteTexture(textures.light ?? null);
          renderer.deleteTexture(textures.dark ?? null);
          renderer.deleteTexture(frozenTex);
          renderer.destroy();
        }
        canvas?.remove();
      },
    };
  }

  return {
    toggle,
    refresh,
    setTimeScale: () => undefined,
    destroy: () => undefined,
  };
}
