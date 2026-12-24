"use client";

import { useEffect, useRef } from "react";
import type { MilestoneKind, timeline as Timeline } from "@/data/site";

/*
 * The journey as a rising bar chart: each milestone is a bar a step taller than the last.
 * Columns from lg, horizontal bars below. When the chart scrolls into view the bars grow in turn (CSS only;
 * this component just sets data-on once).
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
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.dataset.on = "true";
        io.disconnect();
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const n = items.length;
  return (
    <div ref={root} data-on="false" className="group relative mt-14 md:mt-20">
      {/* faint chart gridlines behind the columns */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 top-24 hidden bg-[repeating-linear-gradient(0deg,var(--color-line)_0_1px,transparent_1px_64px)] opacity-70 lg:block"
      />
      <ol className="relative grid gap-7 lg:grid-cols-6 lg:items-end lg:gap-4">
        {items.map((t, i) => {
          const hot = i === n - 1; // the latest step is the one in coral; the rest deepen in blue as they rise
          return (
            <li key={t.title} className="flex flex-col">
              <div
                className="translate-y-2 opacity-0 transition-[opacity,transform] duration-700 ease-out group-data-[on=true]:translate-y-0 group-data-[on=true]:opacity-100 motion-reduce:transition-none"
                style={{ transitionDelay: `${250 + i * 130}ms` }}
              >
                <p className={`text-[13px] font-semibold ${hot ? "text-tech" : "text-accent"}`}>{t.date}</p>
                <p className="mt-1 font-display text-[1.15rem] font-bold leading-tight tracking-[-0.02em] text-ink lg:text-[1.02rem] xl:text-[1.12rem]">
                  {t.title}
                </p>
                <p className="mt-1 text-[13.5px] leading-snug text-soft lg:text-[13px]">{t.place}</p>
              </div>
              <div
                aria-hidden
                style={{ ["--c" as string]: `rgb(59 78 232 / ${(0.3 + (0.5 * i) / (n - 1)).toFixed(2)})`, ["--h" as string]: `${110 + (i * 230) / (n - 1)}px`, ["--w" as string]: `${38 + (i * 62) / (n - 1)}%`, transitionDelay: `${i * 130}ms` }}
                className={`relative mt-3 h-3 w-[var(--w)] origin-left scale-x-0 rounded-full transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] group-data-[on=true]:scale-x-100 motion-reduce:transition-none lg:mt-4 lg:h-[var(--h)] lg:w-full lg:origin-bottom lg:scale-x-100 lg:scale-y-0 lg:rounded-b-none lg:rounded-t-2xl lg:group-data-[on=true]:scale-y-100 ${
                  hot ? "bg-gradient-to-r from-[#ffd9cc] to-[#ff8a65] lg:bg-gradient-to-t" : "bg-[linear-gradient(to_right,#e6e9ff,var(--c))] lg:bg-[linear-gradient(to_top,#e6e9ff,var(--c))]"
                }`}
              >
                <span className="absolute inset-x-0 bottom-3 hidden place-items-center lg:grid">
                  <span className={`grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow-sm ${hot ? "text-tech" : "text-accent"}`}>
                    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
                      <path d={ICONS[t.kind]} />
                    </svg>
                  </span>
                </span>
              </div>
            </li>
          );
        })}
      </ol>
      <div aria-hidden className="hidden h-px bg-ink/20 lg:block" />
    </div>
  );
}
