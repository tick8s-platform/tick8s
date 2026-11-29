export interface InkParams {
  duration: number;
  fadeOutDuration: number;
  tendril: number;
  noiseScale: number;
  softness: number;
  drift: number;
  timeScale: number;
}

export const DEFAULT_INK_PARAMS: InkParams = {
  duration: 1.5,
  fadeOutDuration: 0.12,
  tendril: 1.0,
  noiseScale: 1.0,
  softness: 1.4,
  drift: 1.0,
  timeScale: 1.0,
};

export interface InkPoint {
  x: number;
  y: number;
}
