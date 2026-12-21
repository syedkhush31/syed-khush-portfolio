"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { layoutFor, type HeroLayout } from "@/scenes/heroLayout";

// three.js only loads in the browser, after the hero text has rendered.
const HeroScene = dynamic(() => import("@/scenes/HeroScene"), { ssr: false });

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function HeroCanvas() {
  const [env, setEnv] = useState<{ mobile: boolean; reduced: boolean } | null>(null);
  const [active, setActive] = useState(true);
  const [ready, setReady] = useState(false);
  const [layout, setLayout] = useState<HeroLayout | null>(null);
  const source = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = document.getElementById("home");
    if (!section) return;
    source.current = section;

    const ro = new ResizeObserver(() => setLayout(layoutFor(section.clientWidth, section.clientHeight)));
    ro.observe(section);
    if (!hasWebGL()) return () => ro.disconnect();

    // Mount the canvas when the browser is idle so it never competes with first paint.
    const start = () =>
      setEnv({
        mobile: matchMedia("(max-width: 767px)").matches,
        reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
      });
    const idle = "requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 1200 }) : setTimeout(start, 300);

    // Stop rendering entirely while the hero is off-screen.
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "100px" });
    io.observe(section);

    return () => {
      if ("cancelIdleCallback" in window) cancelIdleCallback(idle as number);
      else clearTimeout(idle as ReturnType<typeof setTimeout>);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return (
    <div aria-hidden className="absolute inset-0">
      <StaticCore layout={layout} className={`transition-opacity duration-1000 ${ready ? "opacity-0" : "opacity-100"}`} />
      {env && (
        <div className={`absolute inset-0 transition-opacity duration-[1400ms] ease-out ${ready ? "opacity-100" : "opacity-0"}`}>
          <HeroScene mobile={env.mobile} reduced={env.reduced} active={active} eventSource={source} onReady={() => setReady(true)} />
        </div>
      )}
    </div>
  );
}

/** Static fallback (no WebGL) and loading state: a line drawing of the same core and rings, placed like the 3D. */
function StaticCore({ layout, className = "" }: { layout: HeroLayout | null; className?: string }) {
  if (!layout) return null;
  const d = layout.r * 2;
  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`}>
      <svg
        viewBox="-205 -205 410 410"
        className="absolute -translate-x-1/2 -translate-y-1/2"
        style={{ left: layout.x, top: layout.y, width: d, height: d }}
      >
        <g fill="none" stroke="#65a5ff">
          <ellipse rx="115" ry="54" transform="rotate(7)" strokeOpacity="0.16" />
          <ellipse rx="147" ry="52" transform="rotate(-10)" strokeOpacity="0.14" />
          <ellipse rx="178" ry="40" transform="rotate(-18)" strokeOpacity="0.12" />
          <polygon points="0,-58 50,-29 50,29 0,58 -50,29 -50,-29" strokeOpacity="0.7" />
          <path d="M0-58V0M50-29 0 0M50 29 0 0M0 58V0M-50 29 0 0M-50-29 0 0" strokeOpacity="0.3" />
        </g>
        <circle cx="50" cy="-29" r="3" fill="#e88745" />
      </svg>
    </div>
  );
}
