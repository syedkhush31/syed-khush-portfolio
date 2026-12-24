"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/*
 * Interlude before the analytics work: a field of pixels that starts as scattered noise and, as the visitor
 * scrolls through, settles into three clean ember signal waves. The pointer lights the pixels around it.
 * Canvas 2D (not WebGL: the hero keeps the page's only WebGL context). Runs only while on screen;
 * reduced motion gets one still frame of the resolved signal.
 */
export default function SignalField() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const sec = section.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    gsap.registerPlugin(ScrollTrigger);

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, cell = 12, cols = 0, rows = 0;
    let seeds = new Float32Array(0);
    let target = still ? 1 : 0, p = target, t = 0;
    let raf = 0, visible = false;
    const mouse = { x: -1e4, y: -1e4 };

    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = W < 768 ? 15 : 12;
      cols = Math.ceil(W / cell); rows = Math.ceil(H / cell);
      seeds = new Float32Array(cols * rows).map(() => Math.random());
    };

    const wave = (x: number, k: number) =>
      H * (0.5 + (k - 1) * 0.11) + Math.sin(x * 0.006 + t * 0.9 + k * 1.7) * H * 0.12 + Math.sin(x * 0.017 - t * 1.3 + k) * H * 0.035;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      const s = cell * 0.42;
      for (let i = 0; i < cols; i++) {
        const x = i * cell;
        const w0 = wave(x, 0), w1 = wave(x, 1), w2 = wave(x, 2);
        for (let j = 0; j < rows; j++) {
          const y = j * cell;
          const r = seeds[i * rows + j];
          const noise = r > 0.86 ? 0.18 + 0.5 * Math.abs(Math.sin(t * 3 + r * 40)) : 0.035;
          const d = Math.min(Math.abs(y - w0), Math.abs(y - w1) * 1.4, Math.abs(y - w2) * 1.9);
          const sig = Math.max(0.03, 1 - d / (cell * 1.6));
          let b = noise + (sig - noise) * p;
          const md = Math.hypot(x - mouse.x, y - mouse.y);
          if (md < 140) b += (1 - md / 140) * 0.45;
          if (b < 0.04) continue;
          ctx.globalAlpha = Math.min(b, 1);
          ctx.fillStyle = b > 0.55 && p > 0.4 ? "#ee8b4f" : "#a8b0bc";
          ctx.fillRect(x + (1 - p) * (r - 0.5) * cell * 0.8, y, s, s);
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = () => {
      p += (target - p) * 0.08;
      t += 0.016;
      sec.style.setProperty("--p", p.toFixed(3));
      draw();
      raf = visible ? requestAnimationFrame(loop) : 0;
    };

    size();
    const ro = new ResizeObserver(() => { size(); if (still || !visible) draw(); });
    ro.observe(cv);

    if (still) {
      sec.style.setProperty("--p", "1");
      draw();
      return () => ro.disconnect();
    }

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    });
    io.observe(sec);

    const st = ScrollTrigger.create({
      trigger: sec,
      start: "top 75%",
      end: "center 40%",
      onUpdate: (self) => (target = self.progress),
    });

    const move = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect();
      mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top;
    };
    const leave = () => { mouse.x = mouse.y = -1e4; };
    sec.addEventListener("pointermove", move);
    sec.addEventListener("pointerleave", leave);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect(); st.kill();
      sec.removeEventListener("pointermove", move);
      sec.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <section
      ref={section}
      aria-labelledby="signal-title"
      className="relative isolate flex min-h-[85svh] items-center overflow-hidden bg-bg [--p:0] md:min-h-svh"
    >
      <canvas ref={canvas} aria-hidden className="absolute inset-0 -z-10 h-full w-full" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_55%_60%_at_50%_50%,var(--color-bg)_20%,transparent_75%)] opacity-80" />
      <div className="container-x text-center">
        <h2
          id="signal-title"
          className="mx-auto font-display text-[clamp(3rem,10vw,9rem)] font-bold leading-[0.86] tracking-[-0.055em] text-ink"
        >
          <span className="block opacity-[calc(1-var(--p)*0.6)]">Noise in.</span>
          <span className="block text-accent opacity-[calc(0.2+var(--p)*0.8)]">Signal out.</span>
        </h2>
        <p className="mx-auto mt-8 max-w-[44ch] text-lg leading-relaxed text-soft md:text-xl">
          Every project below starts with messy data and ends with an answer someone can act on.
        </p>
      </div>
    </section>
  );
}
