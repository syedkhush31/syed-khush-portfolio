"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// three.js loads only in the browser, after the hero text has painted.
const DataMorph = dynamic(() => import("@/scenes/DataMorph"), { ssr: false });
const SHAPES = ["Raw data", "Bar chart", "Trend", "Share"]; // same order as the scene's forms

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Shows a static chart first, then mounts the 3D data cloud once the intro has finished and the visitor interacts
 * (pointer, touch, wheel, scroll, key) or the page has been idle for a moment. Starting WebGL earlier only competes
 * with the intro animation and the page's own start-up work. Pauses the render loop off-screen.
 */
export default function HeroCanvas() {
  const [env, setEnv] = useState<{ mobile: boolean; reduced: boolean } | null>(null);
  const [active, setActive] = useState(true);
  const [ready, setReady] = useState(false);
  const [shape, setShape] = useState(0);

  useEffect(() => {
    const section = document.getElementById("home");
    if (!section) return;

    const events = ["pointermove", "pointerdown", "touchstart", "wheel", "scroll", "keydown"] as const;
    let started = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let idle = 0;
    const start = () => {
      if (started) return;
      started = true;
      cleanup();
      if (!hasWebGL()) return;
      setEnv({
        mobile: matchMedia("(max-width: 767px)").matches,
        reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
      });
    };
    const cleanup = () => {
      events.forEach((e) => window.removeEventListener(e, start));
      window.removeEventListener("boot:done", arm);
      clearTimeout(timer);
      if (idle && "cancelIdleCallback" in window) cancelIdleCallback(idle);
    };
    // After the intro: start on the first interaction, or once the page has sat idle for a few seconds.
    const arm = () => {
      events.forEach((e) => window.addEventListener(e, start, { once: true, passive: true }));
      timer = setTimeout(() => {
        idle = "requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 2000 }) : (setTimeout(start, 0), 0);
      }, 3500);
    };
    if (document.querySelector(".boot") && document.documentElement.dataset.boot !== "off") window.addEventListener("boot:done", arm, { once: true });
    else arm();

    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "100px" });
    io.observe(section);

    return () => {
      started = true;
      cleanup();
      io.disconnect();
    };
  }, []);

  return (
    <div className="absolute inset-0">
      <div aria-hidden className="absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent,black_14%,black_84%,transparent)]">
        <StaticBars className={`transition-opacity duration-700 ${ready ? "opacity-0" : "opacity-100"}`} />
        {env && (
          <div className={`absolute inset-0 transition-opacity duration-[1200ms] ease-out ${ready ? "opacity-100" : "opacity-0"}`}>
            <DataMorph
              mobile={env.mobile}
              reduced={env.reduced}
              active={active}
              shape={shape}
              onShape={setShape}
              onReady={() => setReady(true)}
            />
          </div>
        )}
      </div>

      {/* Pick a form; only shown once the 3D scene is running, so the buttons always do something. */}
      {ready && (
        <div
          role="group"
          aria-label="Data view"
          className="absolute inset-x-0 bottom-1 z-10 flex justify-center gap-1.5 px-4 md:bottom-3"
        >
          {SHAPES.map((label, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={shape === i}
              onClick={() => setShape(i)}
              className={`h-9 rounded-full border px-3.5 text-[13px] font-medium transition-colors duration-300 sm:px-4 ${
                shape === i
                  ? "border-accent bg-accent text-bg"
                  : "border-line bg-white/85 text-soft backdrop-blur hover:border-accent/40 hover:text-accent"
              }`}
            >
              {label}
            </button>
          ))}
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
