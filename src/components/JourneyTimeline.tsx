"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { MilestoneKind, timeline as Timeline } from "@/data/site";

/*
 * A signal travelling a network: as the visitor scrolls, the rail is assembled segment by segment, a glowing
 * signal with a short trail leads it, data pulses stream along the finished part, and each milestone node
 * locks on (ring draws, one soft ping, connector extends, card unfolds) and stays lit.
 * Horizontal from lg, vertical below. GSAP only writes `--p` and `data-on`; CSS does the drawing.
 * No pinning: the page scrolls normally.
 */

const ICONS: Record<MilestoneKind, string> = {
  education: "M2 6.5 8 3.5l6 3-6 3-6-3ZM4.5 7.8v3.2c1 1 2.2 1.5 3.5 1.5s2.5-.5 3.5-1.5V7.8",
  training: "M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5M9 3 7 13",
  work: "M2.5 5.5h11v7h-11zM6 5.5V4h4v1.5M2.5 8.5h11",
  graduation: "M2 6.5 8 3.5l6 3-6 3-6-3ZM13 7v3.5M4.5 7.8v3.2c1 1 2.2 1.5 3.5 1.5s2.5-.5 3.5-1.5V7.8",
  relocation: "M8 14s4.5-4.2 4.5-7.5a4.5 4.5 0 0 0-9 0C3.5 9.8 8 14 8 14Zm0-6a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  programme: "M4 2.5h8v11l-4-2.5-4 2.5zM6 6h4M6 8.5h4",
};

const LG = "(min-width: 1024px)";

export default function JourneyTimeline({ items }: { items: typeof Timeline }) {
  const root = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const ol = root.current;
    if (!ol) return;
    const lis = [...ol.querySelectorAll<HTMLLIElement>("[data-milestone]")];
    let at: number[] = [];

    // Rail runs from the first node's centre to the last; `at` is each node's position along it, 0–1.
    const measure = () => {
      const wide = matchMedia(LG).matches;
      const box = ol.getBoundingClientRect();
      const c = lis.map((li) => {
        const r = li.querySelector<HTMLElement>("[data-node]")!.getBoundingClientRect();
        return wide ? r.left + r.width / 2 - box.left : r.top + r.height / 2 - box.top;
      });
      const total = wide ? box.width : box.height;
      ol.style.setProperty("--a", `${c[0]}px`);
      ol.style.setProperty("--b", `${total - c[c.length - 1]}px`);
      const span = c[c.length - 1] - c[0] || 1;
      at = c.map((v) => (v - c[0]) / span);
    };
    const light = (p: number) => lis.forEach((li, i) => (li.dataset.on = String(p >= at[i] - 0.002)));

    measure();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      ol.style.setProperty("--p", "1");
      light(1);
      const onResize = () => measure();
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add({ wide: LG, narrow: "(max-width: 1023.98px)" }, (ctx) => {
      const wide = !!ctx.conditions?.wide;
      measure();
      light(0);
      const state = { p: 0 };
      const tween = gsap.to(state, {
        p: 1,
        ease: "none",
        onUpdate: () => {
          ol.style.setProperty("--p", state.p.toFixed(4));
          light(state.p);
        },
        scrollTrigger: {
          trigger: ol,
          start: wide ? "top 80%" : "top 72%",
          end: wide ? "bottom 45%" : "bottom 58%",
          scrub: 0.9,
          onRefresh: measure,
        },
      });
      return () => tween.kill();
    });
    return () => mm.revert();
  }, []);

  return (
    <ol
      ref={root}
      style={{ ["--p" as string]: 0, ["--a" as string]: "22px", ["--b" as string]: "22px" }}
      className="relative mt-14 grid gap-5 pl-12 md:mt-20 lg:grid-cols-6 lg:gap-4 lg:pl-0 lg:pt-[76px]"
    >
      {/* Horizontal rail (lg+) */}
      <div aria-hidden className="pointer-events-none absolute left-[var(--a)] right-[var(--b)] top-[22px] hidden h-px lg:block">
        {/* measurement ticks: time as a scale, faded at both ends */}
        <span className="absolute inset-x-0 top-[7px] h-[5px] bg-[repeating-linear-gradient(90deg,var(--color-line)_0_1px,transparent_1px_18px)] [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]" />
        <span className="absolute inset-0 bg-line" />
        <span className="absolute -inset-y-px inset-x-0 [clip-path:inset(0_calc((1-var(--p))*100%)_0_0)]">
          <span className="absolute inset-0 bg-gradient-to-r from-brand to-steel shadow-[0_0_10px_rgba(101,165,255,0.5)]" />
          <span className="jt-flow-h absolute inset-0 opacity-70 motion-reduce:hidden" />
        </span>
        <span className="absolute left-[calc(var(--p)*100%)] top-1/2 -translate-y-1/2">
          <span className="absolute right-0 top-1/2 h-px w-16 -translate-y-1/2 bg-gradient-to-r from-transparent to-steel/90 motion-reduce:hidden" />
          <span className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink shadow-[0_0_0_3px_rgba(101,165,255,0.22),0_0_14px_3px_rgba(101,165,255,0.55)]" />
        </span>
      </div>

      {/* Vertical rail (below lg) */}
      <div aria-hidden className="pointer-events-none absolute bottom-[var(--b)] left-[15px] top-[var(--a)] w-px lg:hidden">
        <span className="absolute inset-y-0 left-[6px] w-[5px] bg-[repeating-linear-gradient(180deg,var(--color-line)_0_1px,transparent_1px_18px)] [mask-image:linear-gradient(180deg,transparent,black_8%,black_92%,transparent)]" />
        <span className="absolute inset-0 bg-line" />
        <span className="absolute -inset-x-px inset-y-0 [clip-path:inset(0_0_calc((1-var(--p))*100%)_0)]">
          <span className="absolute inset-0 bg-gradient-to-b from-brand to-steel shadow-[0_0_10px_rgba(101,165,255,0.5)]" />
          <span className="jt-flow-v absolute inset-0 opacity-70 motion-reduce:hidden" />
        </span>
        <span className="absolute left-1/2 top-[calc(var(--p)*100%)]">
          <span className="absolute bottom-0 left-1/2 h-16 w-px -translate-x-1/2 bg-gradient-to-b from-transparent to-steel/90 motion-reduce:hidden" />
          <span className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink shadow-[0_0_0_3px_rgba(101,165,255,0.22),0_0_14px_3px_rgba(101,165,255,0.55)]" />
        </span>
      </div>

      {items.map((t, i) => {
        const accent = t.highlight ? "signal" : "gold";
        return (
          <li key={t.title} data-milestone data-on="false" className="group/m relative lg:text-left">
            {/* Node: ring draws closed, icon lights, one soft ping */}
            <span
              data-node
              aria-hidden
              className={`jt-ping absolute -left-12 top-[10px] grid h-[30px] w-[30px] place-items-center rounded-full bg-bg text-muted transition-colors duration-500 lg:-top-[69px] lg:left-1/2 lg:-translate-x-1/2 ${
                accent === "signal" ? "group-data-[on=true]/m:text-signal-soft" : "group-data-[on=true]/m:text-gold"
              }`}
            >
              <svg viewBox="0 0 30 30" className="absolute inset-0 -rotate-90">
                <circle cx="15" cy="15" r="14.5" fill="none" stroke="var(--color-line)" />
                <circle
                  cx="15"
                  cy="15"
                  r="14.5"
                  fill="none"
                  stroke="currentColor"
                  pathLength={1}
                  className="[stroke-dasharray:1] [stroke-dashoffset:1] transition-[stroke-dashoffset] duration-700 ease-out-expo group-data-[on=true]/m:[stroke-dashoffset:0]"
                />
              </svg>
              <svg viewBox="0 0 16 16" className="relative h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
                <path d={ICONS[t.kind]} />
              </svg>
            </span>

            {/* Connector from node to card */}
            <span
              aria-hidden
              className={`absolute -left-[18px] top-[25px] h-px w-[18px] origin-left scale-x-0 transition-transform delay-200 duration-500 ease-out-expo group-data-[on=true]/m:scale-x-100 lg:-top-[39px] lg:left-1/2 lg:h-[39px] lg:w-px lg:origin-top lg:scale-x-100 lg:scale-y-0 lg:group-data-[on=true]/m:scale-y-100 ${
                accent === "signal" ? "bg-signal/60" : "bg-gold/50"
              }`}
            />

            {/* Card unfolds from its top edge; text follows in sequence */}
            <div
              className={`relative h-full overflow-hidden rounded-[10px] border border-line bg-surface/70 p-5 opacity-30 transition-[opacity,clip-path,border-color] duration-700 ease-out-expo [clip-path:inset(0_0_55%_0_round_10px)] group-data-[on=true]/m:opacity-100 group-data-[on=true]/m:[clip-path:inset(0_0_0_0_round_10px)] lg:p-4 ${
                accent === "signal" ? "group-data-[on=true]/m:border-signal/35" : "group-data-[on=true]/m:border-gold/30"
              }`}
            >
              <span
                aria-hidden
                className={`absolute inset-x-0 top-0 h-px origin-left scale-x-0 transition-transform delay-300 duration-700 ease-out-expo group-data-[on=true]/m:scale-x-100 ${
                  accent === "signal" ? "bg-gradient-to-r from-signal to-transparent" : "bg-gradient-to-r from-gold to-transparent"
                }`}
              />
              <div className="flex items-start justify-between gap-3">
                <p
                  className={`font-display text-[1rem] font-medium leading-tight tracking-tight text-soft transition-colors delay-150 duration-500 lg:text-[0.95rem] ${
                    accent === "signal" ? "group-data-[on=true]/m:text-signal-soft" : "group-data-[on=true]/m:text-gold"
                  }`}
                >
                  {t.date.split(" – ").map((d, j, all) => (
                    <span key={d} className="block">
                      {d}
                      {j < all.length - 1 && " –"}
                    </span>
                  ))}
                </p>
                <span aria-hidden className="font-mono text-[10.5px] tabular-nums text-muted">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <p className="mt-2 translate-y-1.5 font-display text-[1.2rem] font-medium leading-[1.15] tracking-tight text-ink opacity-0 transition-[opacity,transform] delay-200 duration-700 ease-out-expo group-data-[on=true]/m:translate-y-0 group-data-[on=true]/m:opacity-100 lg:text-[1.05rem] xl:text-[1.15rem]">
                {t.title}
              </p>
              <p className="mt-1.5 translate-y-1.5 text-[14px] text-soft opacity-0 transition-[opacity,transform] delay-300 duration-700 ease-out-expo group-data-[on=true]/m:translate-y-0 group-data-[on=true]/m:opacity-100 lg:text-[13px]">
                {t.place}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
