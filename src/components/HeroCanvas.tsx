"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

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
  const source = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = document.getElementById("home");
    source.current = section;
    if (!hasWebGL()) return;

    // Mount the canvas when the browser is idle so it never competes with first paint.
    const start = () =>
      setEnv({
        mobile: matchMedia("(max-width: 767px)").matches,
        reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
      });
    const idle = "requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 1200 }) : setTimeout(start, 300);

    // Stop rendering entirely while the hero is off-screen.
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "100px" });
    if (section) io.observe(section);
    return () => {
      if ("cancelIdleCallback" in window) cancelIdleCallback(idle as number);
      else clearTimeout(idle as ReturnType<typeof setTimeout>);
      io.disconnect();
    };
  }, []);

  return (
    <div aria-hidden className="absolute inset-0">
      <StaticCore className={`transition-opacity duration-1000 ${ready ? "opacity-0" : "opacity-100"}`} />
      {env && (
        <div className={`absolute inset-0 transition-opacity duration-[1400ms] ease-out ${ready ? "opacity-100" : "opacity-0"}`}>
          <HeroScene {...env} active={active} eventSource={source} onReady={() => setReady(true)} />
        </div>
      )}
    </div>
  );
}

/** Static fallback (no WebGL) and loading state: a line drawing of the same faceted core and orbits. */
function StaticCore({ className = "" }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`}>
      <svg
        viewBox="-200 -200 400 400"
        className="absolute left-1/2 top-[8%] h-[46%] -translate-x-1/2 md:left-auto md:right-[2%] md:top-1/2 md:h-[78%] md:-translate-x-0 md:-translate-y-1/2"
      >
        <g fill="none" stroke="#65a5ff">
          <ellipse rx="150" ry="40" transform="rotate(-12)" strokeOpacity="0.15" />
          <ellipse rx="185" ry="62" transform="rotate(16)" strokeOpacity="0.12" />
          <polygon points="0,-78 68,-39 68,39 0,78 -68,39 -68,-39" strokeOpacity="0.7" />
          <path d="M0-78 0 0M68-39 0 0M68 39 0 0M0 78 0 0M-68 39 0 0M-68-39 0 0M0-78 68 39M68-39 -68 39" strokeOpacity="0.3" />
        </g>
        <circle cx="68" cy="-39" r="3.5" fill="#e88745" />
      </svg>
    </div>
  );
}
