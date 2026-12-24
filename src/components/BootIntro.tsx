"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Runs in <head> before paint, on every load: start at the top (no restored scroll, no #hash jump),
 * and skip the intro entirely for reduced motion.
 */
export const BOOT_GATE = `try{history.scrollRestoration="manual";if(location.hash)history.replaceState(null,"",location.pathname+location.search);if(matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.boot="off"}catch(e){}`;

const NAME = "Syed Khush";
const BARS = [22, 34, 28, 46, 38, 55, 49, 63, 58, 72, 66, 81, 77, 96];
const STAGES = ["Loading datasets", "Cleaning records", "Validating totals", "Building dashboards", "Ready"];
const DURATION = 1800; // counter run; the wipe starts just after (CSS .boot)

/**
 * The intro plays on every load: a bar chart builds itself, the name rises letter by letter, a counter runs
 * through the data steps, then the whole sheet wipes upward to reveal the hero. Timing lives in CSS so it
 * finishes even if JS is slow; JS only drives the counter and removes the overlay.
 */
export default function BootIntro() {
  const [gone, setGone] = useState(false);
  const [stage, setStage] = useState(0);
  const countRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (document.documentElement.dataset.boot === "off") return; // CSS keeps it hidden
    window.scrollTo(0, 0);
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const x = Math.min(1, (now - t0) / DURATION);
      const p = x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
      if (countRef.current) countRef.current.textContent = String(Math.round(p * 100)).padStart(3, "0");
      setStage(Math.min(STAGES.length - 1, Math.floor(p * (STAGES.length - 1) + 0.001)));
      if (x < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const done = setTimeout(() => setGone(true), 2850);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(done);
    };
  }, []);

  // Tell the page the intro is over (HeroCanvas waits for this before starting WebGL).
  useEffect(() => {
    if (gone) window.dispatchEvent(new Event("boot:done"));
  }, [gone]);

  if (gone) return null;

  return (
    <div data-lenis-prevent className="boot daylight fixed inset-0 z-[100] flex items-center justify-center">
      <div className="w-[min(36rem,86vw)]" aria-hidden="true">
        <div className="relative flex h-24 items-end gap-[5px] md:h-32">
          {/* Trend line traced across the bar tops as they grow */}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="boot-trend absolute inset-0 z-10 h-full w-full overflow-visible" fill="none">
            <polyline
              points={BARS.map((h, i) => `${((i + 0.5) / BARS.length) * 100},${100 - h - 6}`).join(" ")}
              stroke="#e8663d"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {BARS.map((h, i) => (
            <span
              key={i}
              className={`boot-col flex-1 rounded-t-[5px] ${i === BARS.length - 1 ? "bg-[#ff8a65]" : "bg-gradient-to-t from-[#c7d0ff] to-accent"}`}
              style={{ height: `${h}%`, ["--d" as string]: `${0.08 + i * 0.05}s`, opacity: 0.35 + (i / BARS.length) * 0.65 }}
            />
          ))}
        </div>
        <div className="h-px bg-ink/15" />

        <p className="mt-7 overflow-hidden pb-1 font-display text-[clamp(3rem,12vw,6.5rem)] font-extrabold leading-[0.95] tracking-[-0.055em] text-ink">
          {NAME.split("").map((c, i) => (
            <span key={i} className="boot-ch" style={{ ["--d" as string]: `${0.45 + i * 0.045}s` }}>
              {c === " " ? "\u00a0" : c}
            </span>
          ))}
        </p>

        <div className="boot-meta mt-6 flex items-center justify-between gap-4 text-[14px]">
          <span className="font-medium text-soft">{STAGES[stage]}</span>
          <span className="flex items-center gap-2.5 font-mono tabular-nums text-ink">
            {/* Donut fills in step with the counter */}
            <svg viewBox="0 0 24 24" className="h-6 w-6 -rotate-90" fill="none">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".12" strokeWidth="4" />
              <circle className="boot-donut" cx="12" cy="12" r="9" stroke="#3b4ee8" strokeWidth="4" pathLength={1} />
            </svg>
            <span>
              <span ref={countRef}>000</span>%
            </span>
          </span>
        </div>
        <div className="boot-meta mt-2.5 h-[3px] overflow-hidden rounded-full bg-ink/10">
          <div className="boot-fill h-full rounded-full bg-gradient-to-r from-accent to-[#ff8a65]" />
        </div>
      </div>
      <button
        type="button"
        onClick={() => setGone(true)}
        className="absolute bottom-7 right-7 rounded-full border border-line bg-white/70 px-4 py-2 text-[13px] font-medium text-soft backdrop-blur transition-colors hover:border-ink hover:text-ink"
      >
        Skip intro
      </button>
    </div>
  );
}
