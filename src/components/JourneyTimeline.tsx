"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { MilestoneKind, timeline as Timeline } from "@/data/site";

/*
 * Scroll-scrubbed journey: the rail draws itself, a signal rides its leading edge, and each milestone
 * lights up once the signal reaches it (and stays lit). Horizontal from lg, vertical below.
 * GSAP only writes the `--p` custom property and `data-on` attributes; CSS does the drawing.
 */

const ICONS: Record<MilestoneKind, string> = {
  education: "M2 6.5 8 3.5l6 3-6 3-6-3ZM4.5 7.8v3.2c1 1 2.2 1.5 3.5 1.5s2.5-.5 3.5-1.5V7.8",
  training: "M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5M9 3 7 13",
  work: "M2.5 5.5h11v7h-11zM6 5.5V4h4v1.5M2.5 8.5h11",
  graduation: "M2 6.5 8 3.5l6 3-6 3-6-3ZM13 7v3.5M4.5 7.8v3.2c1 1 2.2 1.5 3.5 1.5s2.5-.5 3.5-1.5V7.8",
  relocation: "M8 14s4.5-4.2 4.5-7.5a4.5 4.5 0 0 0-9 0C3.5 9.8 8 14 8 14Zm0-6a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  programme: "M4 2.5h8v11l-4-2.5-4 2.5zM6 6h4M6 8.5h4",
};

export default function JourneyTimeline({ items }: { items: typeof Timeline }) {
  const root = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const ol = root.current;
    if (!ol) return;
    const lis = [...ol.querySelectorAll<HTMLLIElement>("[data-milestone]")];
    const light = (p: number, at: number[]) => lis.forEach((li, i) => (li.dataset.on = String(p >= at[i] - 0.001)));

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      ol.style.setProperty("--p", "1");
      lis.forEach((li) => (li.dataset.on = "true"));
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add({ wide: "(min-width: 1024px)", narrow: "(max-width: 1023.98px)" }, (ctx) => {
      const wide = !!ctx.conditions?.wide;
      // Where each node sits along the rail, 0–1, measured from the real layout.
      let at: number[] = [];
      const measure = () => {
        const nodes = lis.map((li) => li.querySelector<HTMLElement>("[data-node]")!.getBoundingClientRect());
        const pos = nodes.map((r) => (wide ? r.left + r.width / 2 : r.top + r.height / 2));
        const span = pos[pos.length - 1] - pos[0] || 1;
        at = pos.map((v) => (v - pos[0]) / span);
        if (!wide) ol.style.setProperty("--rail-end", `${ol.getBoundingClientRect().bottom - (nodes[nodes.length - 1].top + nodes[nodes.length - 1].height / 2)}px`);
      };
      measure();
      light(0, at);
      const state = { p: 0 };
      const tween = gsap.to(state, {
        p: 1,
        ease: "none",
        onUpdate: () => {
          ol.style.setProperty("--p", state.p.toFixed(4));
          light(state.p, at);
        },
        scrollTrigger: {
          trigger: ol,
          start: wide ? "top 78%" : "top 70%",
          end: wide ? "bottom 40%" : "bottom 55%",
          scrub: 0.8,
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
      style={{ ["--p" as string]: 0 }}
      className="relative mt-14 grid gap-6 pl-12 md:mt-20 lg:grid-cols-6 lg:gap-4 lg:pl-0 lg:pt-16"
    >
      {/* Rail: base line, drawn progress and the travelling signal */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-[15px] top-[22px] bottom-[var(--rail-end,22px)] w-px lg:bottom-auto lg:left-[calc(100%/12)] lg:right-[calc(100%/12)] lg:top-[22px] lg:h-px lg:w-auto"
      >
        <span className="absolute inset-0 bg-line" />
        <span className="absolute inset-0 origin-top scale-y-[var(--p)] bg-gradient-to-b from-brand to-steel shadow-[0_0_12px_rgba(101,165,255,0.55)] lg:origin-left lg:scale-x-[var(--p)] lg:scale-y-100 lg:bg-gradient-to-r" />
        <span className="absolute left-1/2 top-[calc(var(--p)*100%)] h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink shadow-[0_0_0_4px_rgba(101,165,255,0.25),0_0_18px_4px_rgba(101,165,255,0.6)] lg:left-[calc(var(--p)*100%)] lg:top-1/2" />
      </div>

      {items.map((t) => (
        <li key={t.title} data-milestone data-on="false" className="group/m relative lg:text-center">
          <span
            data-node
            aria-hidden
            className={`absolute -left-12 top-[8px] grid h-[30px] w-[30px] place-items-center rounded-full border bg-bg transition-[border-color,color,box-shadow] duration-500 lg:-top-16 lg:left-1/2 lg:-translate-x-1/2 ${
              t.highlight
                ? "border-line text-muted group-data-[on=true]/m:border-signal group-data-[on=true]/m:text-signal-soft group-data-[on=true]/m:shadow-[0_0_16px_rgba(232,135,69,0.4)]"
                : "border-line text-muted group-data-[on=true]/m:border-steel group-data-[on=true]/m:text-steel group-data-[on=true]/m:shadow-[0_0_16px_rgba(101,165,255,0.35)]"
            }`}
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
              <path d={ICONS[t.kind]} />
            </svg>
          </span>

          <div className="h-full rounded-[12px] border border-line bg-surface/60 p-5 opacity-40 transition-[opacity,transform,border-color] duration-700 ease-out-expo translate-y-2 group-data-[on=true]/m:translate-y-0 group-data-[on=true]/m:border-[#34507a] group-data-[on=true]/m:opacity-100 lg:p-4">
            <p className={`font-mono text-[12.5px] tabular-nums ${t.highlight ? "text-signal-soft" : "text-steel"}`}>{t.date}</p>
            <p className="mt-2 font-display text-[1.2rem] font-medium leading-[1.15] tracking-tight text-ink lg:text-[1.05rem] xl:text-[1.15rem]">{t.title}</p>
            <p className="mt-1.5 text-[14px] text-soft lg:text-[13px]">{t.place}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
