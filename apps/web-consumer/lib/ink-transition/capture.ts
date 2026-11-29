export type ThemeMode = "light" | "dark";

export interface CapturedSnapshot {
  key: string;
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  scale: number;
}

const THEME_BG: Record<ThemeMode, string> = {
  light: "#f4f6f4",
  dark: "#0c0f10",
};

function computeScale(width: number, height: number, maxTexSize: number): number {
  let scale = 1;
  const maxDim = Math.max(width, height, 1);
  if (maxDim * scale > maxTexSize) {
    scale = Math.max(0.5, (maxTexSize - 16) / maxDim);
  }
  return scale;
}

async function waitForAssetsReady(): Promise<void> {
  if (typeof document === "undefined") return;
  try {
    await document.fonts.ready;
  } catch {
    // Ignore font readiness errors
  }
  const imgs = Array.from(document.images);
  await Promise.all(
    imgs.slice(0, 40).map((img) => {
      if (img.complete) {
        return typeof img.decode === "function"
          ? img.decode().catch(() => undefined)
          : Promise.resolve();
      }
      return Promise.resolve();
    }),
  );
}

const TRANSPARENT_PIXEL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

export async function captureThemeSnapshot(
  theme: ThemeMode,
  revision: number,
  maxTextureSize: number,
): Promise<CapturedSnapshot | null> {
  if (typeof window === "undefined" || typeof document === "undefined") return null;

  await waitForAssetsReady();

  const { domToCanvas } = await import("modern-screenshot");

  const width = document.documentElement.clientWidth || window.innerWidth;
  const height = document.documentElement.clientHeight || window.innerHeight;
  const scale = computeScale(width, height, maxTextureSize);

  const targetEl =
    document.querySelector<HTMLElement>(".host-os-shell") ?? document.body;
  const computedBg = window.getComputedStyle(targetEl).backgroundColor;
  const bg =
    computedBg && computedBg !== "rgba(0, 0, 0, 0)" && computedBg !== "transparent"
      ? computedBg
      : THEME_BG[theme];

  const canvas = await domToCanvas(targetEl, {
    width,
    height,
    scale,
    backgroundColor: bg,
    timeout: 6000,
    fetch: {
      placeholderImage: TRANSPARENT_PIXEL,
    },
    features: {
      restoreScrollPosition: true,
    },
    filter: (node) => {
      if (node instanceof Element) {
        if (
          node.hasAttribute("data-html2canvas-ignore") ||
          node.classList.contains("ink-canvas") ||
          node.tagName === "SCRIPT" ||
          node.tagName === "NOSCRIPT"
        ) {
          return false;
        }
      }
      return true;
    },
    onCloneNode: (cloned) => {
      if (cloned instanceof HTMLElement) {
        cloned.classList.add("ink-snapshot");
        cloned.style.width = `${width}px`;
        cloned.style.height = `${height}px`;
        const liveEls = cloned.querySelectorAll<HTMLElement>("[data-ink-live]");
        liveEls.forEach((el) => {
          el.style.visibility = "hidden";
        });
      }
    },
  });

  return {
    key: `${width}x${height}@${scale.toFixed(2)}+${revision}`,
    canvas,
    width,
    height,
    scale,
  };
}
