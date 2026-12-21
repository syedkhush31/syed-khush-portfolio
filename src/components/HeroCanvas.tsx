"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { layoutFor, PITCH_LIMIT, ZOOM_MAX, ZOOM_MIN, type HeroControls, type HeroLayout } from "@/scenes/heroLayout";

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

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export default function HeroCanvas() {
  const [env, setEnv] = useState<{ mobile: boolean; reduced: boolean; coarse: boolean } | null>(null);
  const [active, setActive] = useState(true);
  const [ready, setReady] = useState(false);
  const [layout, setLayout] = useState<HeroLayout | null>(null);
  const [used, setUsed] = useState(false);
  const source = useRef<HTMLElement | null>(null);
  const controls = useRef<HeroControls>({
    yaw: 0,
    pitch: 0,
    vYaw: 0,
    vPitch: 0,
    zoom: 1,
    dragging: false,
    moved: false,
    resetting: false,
    overLogo: false,
    invalidate: () => {},
  });

  useEffect(() => {
    const section = document.getElementById("home");
    if (!section) return;
    source.current = section;
    const c = controls.current;

    const measure = () => setLayout(layoutFor(section.clientWidth, section.clientHeight));
    const ro = new ResizeObserver(measure);
    ro.observe(section);

    if (!hasWebGL()) return () => ro.disconnect();

    // Mount the canvas when the browser is idle so it never competes with first paint.
    const start = () =>
      setEnv({
        mobile: matchMedia("(max-width: 767px)").matches,
        reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
        coarse: matchMedia("(pointer: coarse)").matches,
      });
    const idle = "requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 1200 }) : setTimeout(start, 300);

    // Stop rendering entirely while the hero is off-screen.
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "100px" });
    io.observe(section);

    /* ---- Drag to rotate (mouse, pen, touch) with inertia on release ---- */
    let lastX = 0;
    let lastY = 0;
    let startX = 0;
    let startY = 0;
    let lastT = 0;
    let pointerId = -1;
    const inside = (e: PointerEvent | WheelEvent) => {
      const r = section.getBoundingClientRect();
      const l = layoutFor(r.width, r.height);
      const dx = e.clientX - r.left - l.x;
      const dy = e.clientY - r.top - l.y;
      // The tilted rings fill an ellipse roughly r wide and 0.65r tall.
      return (dx / l.r) ** 2 + (dy / (0.65 * l.r)) ** 2 < 1;
    };
    const cursor = (e?: PointerEvent) => {
      section.style.cursor = c.dragging ? "grabbing" : c.overLogo ? "pointer" : e && inside(e) ? "grab" : "";
    };

    const down = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as HTMLElement).closest("a,button") || !inside(e)) return;
      if (e.pointerType === "mouse") e.preventDefault(); // a drag rotates the model, it never selects text
      c.dragging = true;
      c.moved = false;
      c.resetting = false;
      c.vYaw = c.vPitch = 0;
      startX = lastX = e.clientX;
      startY = lastY = e.clientY;
      lastT = performance.now();
      pointerId = e.pointerId;
      cursor(e);
    };
    const move = (e: PointerEvent) => {
      if (!c.dragging || e.pointerId !== pointerId) return cursor(e);
      const now = performance.now();
      const dx = e.clientX - lastX;
      // Touch rotates on the horizontal axis only: vertical swipes stay page scrolling (touch-action: pan-y).
      const dy = e.pointerType === "touch" ? 0 : e.clientY - lastY;
      if (!c.moved && Math.hypot(e.clientX - startX, e.clientY - startY) > 6) {
        c.moved = true;
        if (e.pointerType !== "touch") section.setPointerCapture(e.pointerId);
        setUsed(true);
      }
      c.yaw += dx * 0.008;
      c.pitch = clamp(c.pitch + dy * 0.005, -PITCH_LIMIT, PITCH_LIMIT);
      const frames = Math.max(1, (now - lastT) / 16.7);
      c.vYaw = (dx * 0.008) / frames;
      c.vPitch = (dy * 0.005) / frames;
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = now;
      c.invalidate();
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      c.dragging = false;
      pointerId = -1;
      if (performance.now() - lastT > 80) c.vYaw = c.vPitch = 0; // held still before release: no fling
      if (section.hasPointerCapture(e.pointerId)) section.releasePointerCapture(e.pointerId);
      cursor(e);
      // The click that follows a drag still sees `moved` (and is ignored); clear it afterwards.
      setTimeout(() => (c.moved = false), 0);
    };
    // Trackpad pinch arrives as ctrl+wheel. A plain wheel is never captured, so the page always scrolls.
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey || !inside(e)) return;
      e.preventDefault();
      c.zoom = clamp(c.zoom * Math.exp(-e.deltaY * 0.01), ZOOM_MIN, ZOOM_MAX);
      setUsed(true);
      c.invalidate();
    };

    section.addEventListener("pointerdown", down);
    section.addEventListener("pointermove", move);
    section.addEventListener("pointerup", up);
    section.addEventListener("pointercancel", up);
    section.addEventListener("wheel", wheel, { passive: false });

    return () => {
      if ("cancelIdleCallback" in window) cancelIdleCallback(idle as number);
      else clearTimeout(idle as ReturnType<typeof setTimeout>);
      io.disconnect();
      ro.disconnect();
      section.removeEventListener("pointerdown", down);
      section.removeEventListener("pointermove", move);
      section.removeEventListener("pointerup", up);
      section.removeEventListener("pointercancel", up);
      section.removeEventListener("wheel", wheel);
      section.style.cursor = "";
    };
  }, []);

  const act = (fn: (c: HeroControls) => void) => {
    const c = controls.current;
    c.resetting = false;
    fn(c);
    setUsed(true);
    c.invalidate();
  };
  const rotate = () => act((c) => (env?.reduced ? (c.yaw += Math.PI / 4.5) : (c.vYaw += 0.05)));
  const zoomBy = (f: number) => act((c) => (c.zoom = clamp(c.zoom * f, ZOOM_MIN, ZOOM_MAX)));
  const reset = () =>
    act((c) => {
      c.resetting = true;
      c.vYaw = c.vPitch = 0;
    });

  return (
    <>
      <div aria-hidden className="absolute inset-0">
        <StaticCore layout={layout} className={`transition-opacity duration-1000 ${ready ? "opacity-0" : "opacity-100"}`} />
        {env && (
          <div className={`absolute inset-0 transition-opacity duration-[1400ms] ease-out ${ready ? "opacity-100" : "opacity-0"}`}>
            <HeroScene
              mobile={env.mobile}
              reduced={env.reduced}
              active={active}
              eventSource={source}
              controlsRef={controls}
              onReady={() => setReady(true)}
            />
          </div>
        )}
      </div>

      {ready && layout && (
        <div
          role="group"
          aria-label="3D model controls"
          className={`absolute z-20 flex -translate-x-1/2 select-none items-center gap-0.5 rounded-[10px] border border-line bg-bg-2/95 p-1 pl-3 font-mono text-[11px] text-soft shadow-[0_12px_30px_-14px_rgba(0,0,0,0.9)] transition-opacity duration-700 ${
            used ? "opacity-55 hover:opacity-100 focus-within:opacity-100" : "opacity-100"
          }`}
          style={{ left: layout.x, top: layout.y + 0.62 * layout.r }}
        >
          <svg aria-hidden viewBox="0 0 16 16" className="mr-1.5 h-3.5 w-3.5 shrink-0 text-steel" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
            <path d="M2.5 8a5.5 2.6 0 1 0 11 0 5.5 2.6 0 1 0-11 0" />
            <path d="m11.5 4.6 1.8.9-.9 1.8" />
          </svg>
          <span className="mr-2 whitespace-nowrap">{env?.coarse ? "Swipe to rotate" : "Drag to rotate"}</span>
          <span aria-hidden className="mx-1 h-4 w-px bg-line" />
          <CtlButton label="Rotate" onClick={rotate}>
            <path d="M13 8a5 5 0 1 1-1.5-3.5M13 2.5v2.8h-2.8" />
          </CtlButton>
          <CtlButton label="Zoom out" onClick={() => zoomBy(1 / 1.1)}>
            <path d="M3.5 8h9" />
          </CtlButton>
          <CtlButton label="Zoom in" onClick={() => zoomBy(1.1)}>
            <path d="M3.5 8h9M8 3.5v9" />
          </CtlButton>
          <CtlButton label="Reset view" onClick={reset}>
            <path d="M3 8a5 5 0 1 0 1.5-3.5M3 2.5v2.8h2.8" />
          </CtlButton>
        </div>
      )}
    </>
  );
}

function CtlButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid h-9 w-9 place-items-center rounded-[7px] text-soft transition-colors hover:bg-surface-2 hover:text-ink"
    >
      <svg aria-hidden viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </button>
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
