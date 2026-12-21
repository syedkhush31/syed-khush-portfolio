"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { COMPOSITION_RADIUS, GLOBE_RADIUS, layoutFor, type GlobeSpin, type HeroLayout } from "@/scenes/heroLayout";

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

const DRAG = 0.0085; // radians per CSS pixel

export default function HeroCanvas() {
  const [env, setEnv] = useState<{ mobile: boolean; reduced: boolean } | null>(null);
  const [active, setActive] = useState(true);
  const [ready, setReady] = useState(false);
  const [layout, setLayout] = useState<HeroLayout | null>(null);
  const source = useRef<HTMLElement | null>(null);
  const spinRef = useRef<GlobeSpin>({ pendX: 0, pendY: 0, vx: 0, vy: 0, dragging: false, moved: false, invalidate: () => {} });
  const last = useRef({ x: 0, y: 0, sx: 0, sy: 0, t: 0, id: -1 });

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

  /* ---- Globe grab handle: only the central object can be dragged; everywhere else scrolls normally ---- */
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (e.pointerType === "mouse") e.preventDefault(); // never start a text selection
    const s = spinRef.current;
    s.dragging = true;
    s.moved = false;
    s.vx = s.vy = 0;
    last.current = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), id: e.pointerId };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = spinRef.current;
    const l = last.current;
    if (!s.dragging || e.pointerId !== l.id) return;
    const dx = e.clientX - l.x;
    const dy = e.clientY - l.y;
    if (!s.moved && Math.hypot(e.clientX - l.sx, e.clientY - l.sy) > 5) s.moved = true;
    const now = performance.now();
    const frames = Math.max(1, (now - l.t) / 16.7);
    // Horizontal drag turns it about the vertical axis, vertical drag tips it toward/away from you.
    s.pendY += dx * DRAG;
    s.pendX += dy * DRAG;
    s.vy = (dx * DRAG) / frames;
    s.vx = (dy * DRAG) / frames;
    l.x = e.clientX;
    l.y = e.clientY;
    l.t = now;
    s.invalidate();
  };
  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = spinRef.current;
    if (e.pointerId !== last.current.id) return;
    s.dragging = false;
    if (performance.now() - last.current.t > 90) s.vx = s.vy = 0; // held still before letting go: no fling
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    last.current.id = -1;
    // The click that follows a drag still sees `moved` (so no logo navigates); clear it afterwards.
    setTimeout(() => (s.moved = false), 0);
    s.invalidate();
  };

  const grab = layout && (GLOBE_RADIUS / COMPOSITION_RADIUS) * layout.r;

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
              spinRef={spinRef}
              onReady={() => setReady(true)}
            />
          </div>
        )}
      </div>
      {ready && layout && grab && (
        // Invisible circular handle over the central object. touch-action:none here only, so a vertical
        // swipe anywhere else on the hero still scrolls the page.
        <div
          aria-hidden
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          className="absolute z-10 cursor-grab touch-none select-none rounded-full active:cursor-grabbing"
          style={{ left: layout.x - grab, top: layout.y - grab, width: grab * 2, height: grab * 2 }}
        />
      )}
    </>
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
