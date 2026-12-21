"use client";

import { useEffect, useRef, useState } from "react";

const KEY = "dm-boot";
const NAME = "SYED KHUSH";
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>";

/** Runs in <head> before paint: hides the intro if already seen this session or reduced motion is on. */
export const BOOT_GATE = `try{if(sessionStorage.getItem("${KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.boot="off"}catch(e){}`;

const lines = ["> INITIALIZING DATA//MIND", "> LOADING PORTFOLIO", "> SYSTEM READY"];

/**
 * ~1.7s overlay. Timing lives in CSS (globals.css, .boot-*) so the page underneath renders and
 * hydrates normally, and the overlay fades out on its own even if JS is slow.
 */
export default function BootIntro() {
  const [gone, setGone] = useState(false);
  const nameRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    // Already seen or reduced motion: CSS keeps it hidden, nothing to run.
    if (document.documentElement.dataset.boot === "off") return;
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {}

    // Scramble the name into place between 0.85s and 1.3s.
    const el = nameRef.current;
    let raf = 0;
    const start = performance.now() + 850;
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / 450));
      if (el) {
        el.textContent = NAME.split("")
          .map((c, i) => (c === " " || i < p * NAME.length ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
          .join("");
      }
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const done = setTimeout(() => setGone(true), 1900);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(done);
    };
  }, []);

  if (gone) return null;

  return (
    <div className="boot fixed inset-0 z-[100] flex items-center justify-center bg-bg">
      <div className="w-[min(30rem,84vw)]" aria-hidden="true">
        <p className="font-display text-[15px] font-bold tracking-tight text-ink">
          DATA<span className="text-signal">{"//"}</span>MIND
        </p>
        <div className="mt-6 space-y-1.5 font-mono text-[12px] text-soft">
          {lines.map((l, i) => (
            <p key={l} className="boot-line" style={{ ["--d" as string]: `${0.08 + i * 0.28}s`, ["--n" as string]: l.length }}>
              {l}
            </p>
          ))}
        </div>
        <p ref={nameRef} className="boot-name mt-8 font-display text-[clamp(2.4rem,9vw,4rem)] font-bold leading-none tracking-[-0.03em] text-ink">
          {NAME}
        </p>
        <div className="mt-6 h-px bg-line">
          <div className="boot-bar h-px origin-left bg-steel" />
        </div>
      </div>
      <button
        type="button"
        onClick={() => {
          document.documentElement.dataset.boot = "off";
          setGone(true);
        }}
        className="absolute bottom-8 right-8 rounded-[8px] border border-line px-3 py-1.5 font-mono text-[12px] text-soft transition-colors hover:border-steel hover:text-ink"
      >
        Skip intro
      </button>
    </div>
  );
}
