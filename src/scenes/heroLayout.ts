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
 * `.hero-copy` in globals.css reserves `72 + 1.2r + 20` px above the type (keep in sync).
 */
export function layoutFor(w: number, h: number): HeroLayout {
  // Same test as the CSS `min-[1200px]` breakpoint, which counts the scrollbar that w (the section width) excludes.
  if (typeof window !== "undefined" ? matchMedia(`(min-width: ${SIDE_BY_SIDE}px)`).matches : w >= SIDE_BY_SIDE) {
    const r = Math.min(0.25 * w, 0.4 * h);
    return { x: 0.71 * w, y: 0.47 * h, r, disc: 0.64, stacked: false };
  }
  // Also capped by screen height (34svh, as in .hero-copy) so a phone in landscape still shows the name in the first screen.
  const vh = typeof window !== "undefined" ? document.documentElement.clientHeight : Infinity;
  const r = Math.min(0.45 * w, 240, 0.34 * vh);
  return { x: w / 2, y: 72 + 0.6 * r, r, disc: 0.84, stacked: true };
}

/** World radius of the central object (outer lattice) that visitors can grab and spin like a globe. */
export const GLOBE_RADIUS = 1.7;

/** Drag state shared between the DOM grab handle and the render loop (mutable, never triggers renders). */
export type GlobeSpin = {
  /** Rotation queued by the pointer since the last frame, in radians. */
  pendX: number;
  pendY: number;
  /** Angular velocity carried after release (radians per 60 fps frame). */
  vx: number;
  vy: number;
  dragging: boolean;
  /** The current press has moved enough to be a drag, so it must not count as a logo click. */
  moved: boolean;
  invalidate: () => void;
};
