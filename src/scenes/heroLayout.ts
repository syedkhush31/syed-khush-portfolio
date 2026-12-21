/** Shared by the scene, the DOM controls and the static fallback so all agree where the composition sits. */

/** World-space radius that encloses the outer orbit plus its logo plates. */
export const COMPOSITION_RADIUS = 4.1;

/** Side-by-side layout from this width; below it the composition stacks above the type. */
export const SIDE_BY_SIDE = 1200;

export type HeroLayout = {
  /** Composition centre in CSS px from the hero's top-left. */
  x: number;
  y: number;
  /** On-screen radius of the composition (COMPOSITION_RADIUS), in CSS px. */
  r: number;
  /** Logo plate diameter in world units (bigger when stacked, for touch targets). */
  disc: number;
  stacked: boolean;
};

/**
 * Stacked: centred under the nav. The rings are tilted, so their vertical extent is ~0.6r;
 * `.hero-copy` in globals.css reserves exactly `72 + 1.2r + 52` px above the type (keep in sync).
 */
export function layoutFor(w: number, h: number): HeroLayout {
  if (w >= SIDE_BY_SIDE) {
    const r = Math.min(0.25 * w, 0.4 * h);
    return { x: 0.71 * w, y: 0.47 * h, r, disc: 0.64, stacked: false };
  }
  const r = Math.min(0.45 * w, 240);
  return { x: w / 2, y: 72 + 0.6 * r, r, disc: 0.84, stacked: true };
}

/** Mutable interaction state shared between DOM listeners and the render loop. */
export type HeroControls = {
  yaw: number;
  pitch: number;
  vYaw: number;
  vPitch: number;
  zoom: number;
  dragging: boolean;
  /** True once a press has travelled far enough to count as a drag (suppresses logo clicks). */
  moved: boolean;
  resetting: boolean;
  overLogo: boolean;
  invalidate: () => void;
};

export const PITCH_LIMIT = 0.45;
export const ZOOM_MIN = 0.85;
export const ZOOM_MAX = 1.18;
