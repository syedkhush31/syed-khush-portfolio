"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// three.js loads only in the browser, after the hero text has painted.
const DataTerrain = dynamic(() => import("@/scenes/DataTerrain"), { ssr: false });

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Mounts the 3D data terrain when the browser is idle, pauses it off-screen, and shows a static chart until it is ready. */
export default function HeroCanvas() {
  const [env, setEnv] = useState<{ mobile: boolean; reduced: boolean } | null>(null);
  const [active, setActive] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const section = document.getElementById("home");
    if (!section) return;
    if (!hasWebGL()) return;

    const start = () =>
      setEnv({
        mobile: matchMedia("(max-width: 767px)").matches,
        reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
      });
    const idle = "requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 1200 }) : setTimeout(start, 300);
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "100px" });
    io.observe(section);

    return () => {
      if ("cancelIdleCallback" in window) cancelIdleCallback(idle as number);
      else clearTimeout(idle as ReturnType<typeof setTimeout>);
      io.disconnect();
    };
  }, []);

  return (
    <div aria-hidden className="absolute inset-0">
      <StaticBars className={`transition-opacity duration-700 ${ready ? "opacity-0" : "opacity-100"}`} />
      {env && (
        <div className={`absolute inset-0 transition-opacity duration-[1200ms] ease-out ${ready ? "opacity-100" : "opacity-0"}`}>
          <DataTerrain mobile={env.mobile} reduced={env.reduced} active={active} onReady={() => setReady(true)} />
        </div>
      )}
    </div>
  );
}

/** Before WebGL is ready (or without it): a quiet row of bars in the same colours. */
function StaticBars({ className = "" }: { className?: string }) {
  const h = [30, 46, 38, 62, 54, 80, 70, 96, 84, 66, 74, 52, 60, 40, 48, 34];
  return (
    <div className={`absolute inset-x-0 bottom-[12%] flex h-[55%] items-end justify-center gap-[1.2vw] px-[10vw] ${className}`}>
      {h.map((v, i) => (
        <span
          key={i}
          className="w-[3.2vw] max-w-9 rounded-t-[6px]"
          style={{ height: `${v}%`, background: i === 7 ? "#3b4ee8" : i === 11 ? "#ff8a65" : `rgb(169 184 255 / ${0.35 + v / 200})` }}
        />
      ))}
    </div>
  );
}
