"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/** Site-wide smooth scrolling. Lenis runs its own frame loop (only while scrolling). Off for reduced motion. */
export default function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.09, anchors: { offset: -80 }, autoRaf: true });
    return () => lenis.destroy();
  }, []);
  return null;
}
