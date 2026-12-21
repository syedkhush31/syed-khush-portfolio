"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/*
 * BI-style panels for the three featured projects. Every value is a published finding from projects.ts,
 * or simple arithmetic on one (100 − 8.1, 12.6 − 9.3, 100 − 77). Nothing else is plotted.
 */

/** Marks the panel `data-shown` once it scrolls into view; children animate with group-data variants. */
function Panel({ children, label }: { children: ReactNode; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <figure ref={ref} aria-label={label} data-shown={shown} className="group/viz mx-auto w-full max-w-[21rem] space-y-7">
      {children}
    </figure>
  );
}

const grow = "origin-left scale-x-0 transition-transform duration-[1100ms] ease-out-expo group-data-[shown=true]/viz:scale-x-100";
const fade = "opacity-0 transition-opacity duration-700 group-data-[shown=true]/viz:opacity-100";

function Caption({ children, note }: { children: ReactNode; note?: string }) {
  return (
    <figcaption className="flex items-baseline justify-between gap-3 font-mono text-[11px]">
      <span className="text-soft">{children}</span>
      {note && <span className="shrink-0 text-muted">{note}</span>}
    </figcaption>
  );
}

function Kpi({ value, label, tone = "ink" }: { value: string; label: string; tone?: "ink" | "signal" }) {
  return (
    <div>
      <p className={`font-display text-[1.9rem] font-medium leading-none tracking-[-0.025em] tabular-nums ${tone === "signal" ? "text-signal-soft" : "text-ink"}`}>
        {value}
      </p>
      <p className="mt-1.5 font-mono text-[11px] leading-snug text-soft">{label}</p>
    </div>
  );
}

/** 2px track with a filled share. */
function Meter({ share, tone = "steel", delay = 0 }: { share: number; tone?: "steel" | "signal"; delay?: number }) {
  return (
    <div className="h-[2px] w-full rounded-full bg-surface-2">
      <div
        className={`h-full ${tone === "signal" ? "bg-signal" : "bg-steel"} ${grow}`}
        style={{ width: `${share}%`, transitionDelay: `${delay}ms` }}
      />
    </div>
  );
}

/* ---------- 01 Retail ---------- */

export function RetailChart() {
  // A 10 × 10 grid: each cell is 1% of sales. Furniture keeps 2.5 of them as profit.
  return (
    <Panel label="Retail findings: discounts above 20% lost money; Furniture margin 2.5%">
      <div>
        <Caption note="direction only">Profit by discount level</Caption>
        <svg viewBox="0 0 320 128" width={320} height={128} className="mt-4 h-auto max-w-full overflow-visible" role="img" aria-label="Discounts up to 20% were profitable overall; above 20% they lost money">
          <defs>
            <linearGradient id="gain" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#65a5ff" stopOpacity="0.16" />
              <stop offset="1" stopColor="#65a5ff" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="loss" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#e88745" stopOpacity="0.18" />
              <stop offset="1" stopColor="#e88745" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <g className={fade}>
            <rect x="0" y="34" width="200" height="30" fill="url(#gain)" />
            <rect x="200" y="64" width="120" height="30" fill="url(#loss)" />
          </g>
          <line x1="0" y1="64" x2="320" y2="64" stroke="#293a52" />
          <path
            d="M0 34 H200 V94 H320"
            fill="none"
            stroke="url(#step)"
            strokeWidth="1.5"
            pathLength={1}
            className="[stroke-dasharray:1] [stroke-dashoffset:1] transition-[stroke-dashoffset] duration-[1400ms] ease-out-expo group-data-[shown=true]/viz:[stroke-dashoffset:0]"
          />
          <linearGradient id="step" gradientUnits="userSpaceOnUse" x1="0" x2="320" y1="0" y2="0">
            <stop offset="0.625" stopColor="#65a5ff" />
            <stop offset="0.625" stopColor="#e88745" />
          </linearGradient>
          <g className="font-mono text-[10px]">
            <text x="0" y="24" className="fill-[#a7b4c7]">Profitable overall</text>
            <text x="320" y="110" textAnchor="end" className="fill-[#f2a66f]">Loss overall</text>
            <text x="-1" y="78" className="fill-[#718096]">0</text>
            <text x="200" y="126" textAnchor="middle" className="fill-[#f2a66f]">20% discount</text>
            <line x1="200" y1="100" x2="200" y2="114" stroke="#e88745" strokeDasharray="2 2" />
          </g>
        </svg>
      </div>

      <div className="grid grid-cols-[auto_1fr] items-end gap-5 border-t border-line pt-5">
        <Kpi value="2.5%" label="Furniture margin" tone="signal" />
        <div>
          <div aria-hidden className="ml-auto grid w-fit grid-cols-10 gap-[2px]">
            {Array.from({ length: 100 }, (_, i) => (
              <span
                key={i}
                className={`h-[6px] w-[6px] rounded-[1px] ${
                  i < 2 ? "bg-signal" : i === 2 ? "bg-[linear-gradient(90deg,var(--color-signal)_50%,var(--color-surface-2)_50%)]" : "bg-surface-2"
                }`}
              />
            ))}
          </div>
          <p className="mt-2 text-right font-mono text-[10px] text-muted">1 square = 1% of Furniture sales</p>
        </div>
      </div>
    </Panel>
  );
}

/* ---------- 02 Saudi beverage ---------- */

export function BeverageChart() {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <Panel label="Saudi beverage findings: three regions drive 77% of revenue; wholesale margin 36.9%">
      <div>
        <Caption note="synthetic data">Revenue share · SAR 22.2M</Caption>
        <div className="mt-4 flex items-center gap-5">
          <svg viewBox="0 0 128 128" className="h-[104px] w-[104px] shrink-0 -rotate-90" role="img" aria-label="77% of revenue from Makkah, Riyadh and the Eastern Province">
            <circle cx="64" cy="64" r={r} fill="none" stroke="#1d2b40" strokeWidth="6" />
            <circle
              cx="64"
              cy="64"
              r={r}
              fill="none"
              stroke="#65a5ff"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${0.77 * c} ${c}`}
              style={{ ["--c" as string]: `${c}` }}
              className="[stroke-dashoffset:var(--c)] transition-[stroke-dashoffset] duration-[1300ms] ease-out-expo group-data-[shown=true]/viz:[stroke-dashoffset:0]"
            />
            <text x="64" y="64" transform="rotate(90 64 64)" textAnchor="middle" dominantBaseline="central" className="fill-[#f1f5fa] font-display text-[24px] font-medium">
              77%
            </text>
          </svg>
          <ul className="space-y-2.5 font-mono text-[11px] leading-snug">
            <li className="flex gap-2.5">
              <span aria-hidden className="mt-[3px] h-1.5 w-1.5 shrink-0 rounded-full bg-steel" />
              <span className="text-ink">
                Makkah, Riyadh,
                <br />
                Eastern Province
              </span>
            </li>
            <li className="flex gap-2.5">
              <span aria-hidden className="mt-[3px] h-1.5 w-1.5 shrink-0 rounded-full bg-surface-2 ring-1 ring-line" />
              <span className="text-soft">Other 4 regions · 23%</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line pt-5">
        <div className="flex items-end justify-between gap-4">
          <Kpi value="36.9%" label="Wholesale margin" tone="signal" />
          <p className="max-w-[17ch] text-right font-mono text-[10.5px] leading-snug text-soft">Highest volume, lowest margin of any channel</p>
        </div>
        <div className="mt-3">
          <Meter share={36.9} tone="signal" delay={300} />
          <div className="mt-1.5 flex justify-between font-mono text-[10px] text-muted">
            <span>0%</span>
            <span>100%</span>
          </div>
        </div>
      </div>
    </Panel>
  );
}

/* ---------- 03 E-commerce delivery ---------- */

export function DeliveryChart() {
  // Rating scale 1–5 mapped across 0–280.
  const x = (v: number) => 10 + ((v - 1) / 4) * 260;
  return (
    <Panel label="Delivery findings: 8.1% late; ratings 4.29 on time vs about 1.7 when over a week late; transit 9.3 of 12.6 days">
      <div className="grid grid-cols-[auto_1fr] items-end gap-5">
        <Kpi value="8.1%" label="Orders arrived late" tone="signal" />
        <div className="pb-1">
          <div className="flex h-[2px] w-full gap-[2px]">
            <div className={`h-full bg-steel ${grow}`} style={{ width: "91.9%" }} />
            <div className={`h-full bg-signal ${grow} delay-700`} style={{ width: "8.1%" }} />
          </div>
          <div className="mt-1.5 flex justify-between font-mono text-[10px] text-muted">
            <span>On time 91.9%</span>
            <span>Late</span>
          </div>
        </div>
      </div>

      <div className="border-t border-line pt-5">
        <Caption note="1 to 5 stars">Average review rating</Caption>
        <svg viewBox="0 0 280 74" width={280} height={74} className="mt-3 h-auto max-w-full overflow-visible" role="img" aria-label="Average rating 4.29 on time, about 1.7 when more than a week late">
          {[1, 2, 3, 4, 5].map((v) => (
            <g key={v}>
              <line x1={x(v)} x2={x(v)} y1="24" y2="50" stroke="#293a52" strokeDasharray="1 3" />
              <text x={x(v)} y="68" textAnchor="middle" className="fill-[#718096] font-mono text-[9.5px]">
                {v}
              </text>
            </g>
          ))}
          <line
            x1={x(4.29)}
            x2={x(1.7)}
            y1="37"
            y2="37"
            stroke="url(#drop)"
            strokeWidth="1.25"
            pathLength={1}
            className="[stroke-dasharray:1] [stroke-dashoffset:1] transition-[stroke-dashoffset] delay-300 duration-[1000ms] ease-out-expo group-data-[shown=true]/viz:[stroke-dashoffset:0]"
          />
          <defs>
            <linearGradient id="drop" gradientUnits="userSpaceOnUse" x1={x(4.29)} x2={x(1.7)} y1="0" y2="0">
              <stop offset="0" stopColor="#65a5ff" />
              <stop offset="1" stopColor="#e88745" />
            </linearGradient>
          </defs>
          <circle cx={x(4.29)} cy="37" r="3.5" fill="#0b1220" stroke="#65a5ff" strokeWidth="1.5" />
          <circle cx={x(1.7)} cy="37" r="3.5" fill="#0b1220" stroke="#e88745" strokeWidth="1.5" className={`${fade} delay-700`} />
          <g className="font-mono text-[10px]">
            <text x={x(4.29)} y="14" textAnchor="middle" className="fill-[#f1f5fa]">
              4.29 on time
            </text>
            <text x={x(1.7)} y="14" textAnchor="middle" className={`fill-[#f2a66f] ${fade} delay-700`}>
              ~1.7 &gt; 1 wk late
            </text>
          </g>
        </svg>
      </div>

      <div className="border-t border-line pt-5">
        <Caption note="days, average">Where delivery time goes</Caption>
        <dl className="mt-3 space-y-2.5 font-mono text-[11px]">
          {[
            { k: "Order to delivery", v: 12.6, tone: "bg-soft/50", text: "text-soft" },
            { k: "Carrier transit", v: 9.3, tone: "bg-steel", text: "text-ink" },
          ].map((r, i) => (
            <div key={r.k} className="grid grid-cols-[7.5rem_1fr_2.2rem] items-center gap-3">
              <dt className={r.text}>{r.k}</dt>
              <dd className="h-[2px] rounded-full bg-surface-2">
                <div className={`h-full rounded-full ${r.tone} ${grow}`} style={{ width: `${(r.v / 12.6) * 100}%`, transitionDelay: `${i * 250}ms` }} />
              </dd>
              <dd className={`text-right tabular-nums ${r.text}`}>{r.v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Panel>
  );
}
