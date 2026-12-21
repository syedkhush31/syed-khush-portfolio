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
    <figure ref={ref} aria-label={label} data-shown={shown} className="group/viz mx-auto w-full max-w-[22rem] space-y-3">
      {children}
    </figure>
  );
}

const grow = "origin-left [transform-box:fill-box] scale-x-0 transition-transform duration-[1100ms] ease-out-expo group-data-[shown=true]/viz:scale-x-100";
const fade = "opacity-0 transition-opacity duration-700 group-data-[shown=true]/viz:opacity-100";
const draw =
  "[stroke-dasharray:1] [stroke-dashoffset:1] transition-[stroke-dashoffset] duration-[1300ms] ease-out-expo group-data-[shown=true]/viz:[stroke-dashoffset:0]";
const tick = "fill-[#718096] font-mono text-[9px]";

/** A Power BI–style visual tile: small title, optional note, then the visual at its natural size. */
function Tile({ title, note, children }: { title?: string; note?: string; children: ReactNode }) {
  return (
    <div className="rounded-[10px] border border-line/80 bg-surface/50 px-4 pb-3.5 pt-3">
      {title && (
        <p className="mb-2.5 flex items-baseline justify-between gap-3 text-[12px]">
          <span className="font-medium text-ink">{title}</span>
          {note && <span className="shrink-0 font-mono text-[10px] text-muted">{note}</span>}
        </p>
      )}
      {children}
    </div>
  );
}

function Kpi({ value, label, tone = "ink" }: { value: string; label: string; tone?: "ink" | "signal" }) {
  return (
    <div className={fade}>
      <p className={`font-display text-[1.55rem] font-medium leading-none tracking-[-0.02em] tabular-nums ${tone === "signal" ? "text-signal-soft" : "text-ink"}`}>
        {value}
      </p>
      <p className="mt-1.5 text-[11.5px] leading-snug text-soft">{label}</p>
    </div>
  );
}

/* ---------- 01 Retail ---------- */

export function RetailChart() {
  // Discount axis 0–40% across x 30–290; zero-profit baseline at y 50.
  const x = (d: number) => 30 + (d / 40) * 260;
  return (
    <Panel label="Retail findings: discounts above 20% lost money; Furniture margin 2.5%">
      <Tile title="Profit by discount level" note="direction only">
        <svg viewBox="0 0 300 104" width={300} height={104} className="h-auto max-w-full overflow-visible" role="img" aria-label="Discounts up to 20% were profitable overall; above 20% they lost money">
          {[0, 10, 20, 30, 40].map((d) => (
            <g key={d}>
              <line x1={x(d)} x2={x(d)} y1="12" y2="86" stroke="#293a52" strokeOpacity="0.55" strokeDasharray="1 3" />
              <text x={x(d)} y="100" textAnchor="middle" className={tick}>{d === 40 ? "40%+" : `${d}%`}</text>
            </g>
          ))}
          <g className={fade}>
            <rect x={x(0)} y="22" width={x(20) - x(0)} height="28" fill="#6faf9b" fillOpacity="0.1" />
            <rect x={x(20)} y="50" width={x(40) - x(20)} height="28" fill="#e88745" fillOpacity="0.1" />
          </g>
          <line x1={x(0)} x2={x(40)} y1="50" y2="50" stroke="#a7b4c7" strokeOpacity="0.45" />
          <text x="22" y="53" textAnchor="end" className={tick}>0</text>
          <text x="22" y="25" textAnchor="end" className={tick}>+</text>
          <text x="22" y="81" textAnchor="end" className={tick}>−</text>
          <path d={`M${x(0)} 22 H${x(20)} V78 H${x(40)}`} fill="none" stroke="url(#retail-step)" strokeWidth="1.5" pathLength={1} className={draw} />
          <linearGradient id="retail-step" gradientUnits="userSpaceOnUse" x1={x(0)} x2={x(40)} y1="0" y2="0">
            <stop offset="0.5" stopColor="#6faf9b" />
            <stop offset="0.5" stopColor="#e88745" />
          </linearGradient>
          <circle cx={x(20)} cy="50" r="2.5" fill="#0b1220" stroke="#f2a66f" strokeWidth="1.25" />
          <g className={`font-mono text-[9.5px] ${fade}`}>
            <text x={x(1)} y="16" className="fill-[#6faf9b]">Profitable overall</text>
            <text x={x(40)} y="72" textAnchor="end" className="fill-[#f2a66f]">Loss overall</text>
          </g>
        </svg>
      </Tile>

      <Tile>
        <div className="grid grid-cols-[auto_1fr] items-center gap-5">
          <Kpi value="2.5%" label="Furniture margin" tone="signal" />
          <Gauge value={2.5} max={10} ticks={[0, 5, 10]} label="Furniture margin on a 0–10% scale" />
        </div>
      </Tile>
    </Panel>
  );
}

/** Slim bullet scale with a marker: a precise single-value indicator rather than a progress bar. */
function Gauge({ value, max, ticks, label }: { value: number; max: number; ticks: number[]; label: string }) {
  const x = (v: number) => 4 + (v / max) * 152;
  return (
    <svg viewBox="0 0 160 30" width={160} height={30} className="ml-auto h-auto max-w-full overflow-visible" role="img" aria-label={label}>
      <line x1={x(0)} x2={x(max)} y1="10" y2="10" stroke="#293a52" strokeWidth="2" strokeLinecap="round" />
      <line x1={x(0)} x2={x(value)} y1="10" y2="10" stroke="#e88745" strokeWidth="2" strokeLinecap="round" className={grow} />
      {ticks.map((t) => (
        <g key={t}>
          <line x1={x(t)} x2={x(t)} y1="14" y2="17" stroke="#293a52" />
          <text x={x(t)} y="27" textAnchor="middle" className={tick}>{t}%</text>
        </g>
      ))}
      <path d={`M${x(value)} 6 l-3 -4 h6 z`} fill="#f2a66f" className={`${fade} delay-500`} />
    </svg>
  );
}

/* ---------- 02 Saudi beverage ---------- */

export function BeverageChart() {
  const r = 38;
  const c = 2 * Math.PI * r;
  return (
    <Panel label="Saudi beverage findings: three regions drive 77% of revenue; wholesale margin 36.9%">
      <Tile title="Revenue share · SAR 22.2M" note="synthetic data">
        <div className="flex items-center gap-5">
          <svg viewBox="0 0 92 92" width={92} height={92} className="shrink-0" role="img" aria-label="77% of revenue from Makkah, Riyadh and the Eastern Province">
            <g transform="rotate(-90 46 46)">
              <circle cx="46" cy="46" r={r} fill="none" stroke="#b8a4d9" strokeOpacity="0.55" strokeWidth="6" />
              <circle
                cx="46"
                cy="46"
                r={r}
                fill="none"
                stroke="#65a5ff"
                strokeWidth="6"
                strokeDasharray={`${0.77 * c} ${c}`}
                style={{ ["--c" as string]: `${0.77 * c}` }}
                className="[stroke-dashoffset:var(--c)] transition-[stroke-dashoffset] duration-[1300ms] ease-out-expo group-data-[shown=true]/viz:[stroke-dashoffset:0]"
              />
            </g>
            <text x="46" y="46" textAnchor="middle" dominantBaseline="central" className="fill-[#f1f5fa] font-display text-[18px] font-medium">77%</text>
          </svg>
          <ul className="space-y-2 text-[11.5px] leading-snug">
            <li className="flex gap-2">
              <span aria-hidden className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-[1px] bg-steel" />
              <span className="text-ink">Makkah, Riyadh, Eastern Province</span>
            </li>
            <li className="flex gap-2">
              <span aria-hidden className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-[1px] bg-lavender/70" />
              <span className="text-soft">Other 4 regions · 23%</span>
            </li>
          </ul>
        </div>
      </Tile>

      <Tile title="Wholesale margin">
        <div className="flex items-center gap-5">
          <svg viewBox="0 0 112 64" width={112} height={64} className="shrink-0 overflow-visible" role="img" aria-label="Wholesale margin 36.9%">
            <path d="M6 54 A50 50 0 0 1 106 54" fill="none" stroke="#1d2b40" strokeWidth="5" />
            <path d="M6 54 A50 50 0 0 1 106 54" fill="none" stroke="#e88745" strokeWidth="5" pathLength={1} strokeDasharray="0.369 1" style={{ ["--o" as string]: "0.369" }} className="[stroke-dashoffset:var(--o)] transition-[stroke-dashoffset] delay-200 duration-[1200ms] ease-out-expo group-data-[shown=true]/viz:[stroke-dashoffset:0]" />
            <text x="56" y="52" textAnchor="middle" className="fill-[#f2a66f] font-display text-[16px] font-medium">36.9%</text>
            <text x="6" y="64" textAnchor="middle" className={tick}>0</text>
            <text x="106" y="64" textAnchor="middle" className={tick}>100%</text>
          </svg>
          <p className="text-[11.5px] leading-snug text-soft">Wholesale sells the most, at the lowest margin of any channel.</p>
        </div>
      </Tile>
    </Panel>
  );
}

/* ---------- 03 E-commerce delivery ---------- */

export function DeliveryChart() {
  // Rating scale 1–5 across x 12–288.
  const x = (v: number) => 12 + ((v - 1) / 4) * 276;
  // Days axis 0–14 across x 104–288.
  const d = (v: number) => 104 + (v / 14) * 184;
  return (
    <Panel label="Delivery findings: 8.1% late; ratings 4.29 on time vs about 1.7 when over a week late; transit 9.3 of 12.6 days">
      <div className="grid grid-cols-2 gap-3">
        <Tile>
          <Kpi value="8.1%" label="Orders arrived late" tone="signal" />
        </Tile>
        <Tile>
          <Kpi value="12.6 d" label="Average delivery time" />
        </Tile>
      </div>

      <Tile title="Average review rating" note="1–5 stars">
        <svg viewBox="0 0 300 62" width={300} height={62} className="h-auto max-w-full overflow-visible" role="img" aria-label="Average rating 4.29 on time, about 1.7 when more than a week late">
          <line x1={x(1)} x2={x(5)} y1="34" y2="34" stroke="#293a52" />
          {[1, 2, 3, 4, 5].map((v) => (
            <g key={v}>
              <line x1={x(v)} x2={x(v)} y1="31" y2="37" stroke="#293a52" />
              <text x={x(v)} y="56" textAnchor="middle" className={tick}>{v}</text>
            </g>
          ))}
          <line x1={x(4.29)} x2={x(1.7)} y1="34" y2="34" stroke="url(#rating-drop)" strokeWidth="1.5" pathLength={1} className={`${draw} delay-300`} />
          <linearGradient id="rating-drop" gradientUnits="userSpaceOnUse" x1={x(4.29)} x2={x(1.7)} y1="0" y2="0">
            <stop offset="0" stopColor="#6faf9b" />
            <stop offset="1" stopColor="#e88745" />
          </linearGradient>
          <circle cx={x(4.29)} cy="34" r="3.5" fill="#0b1220" stroke="#6faf9b" strokeWidth="1.5" />
          <circle cx={x(1.7)} cy="34" r="3.5" fill="#0b1220" stroke="#e88745" strokeWidth="1.5" className={`${fade} delay-700`} />
          <g className="font-mono text-[9.5px]">
            <text x={x(4.29)} y="18" textAnchor="middle" className="fill-[#f1f5fa]">4.29 · on time</text>
            <text x={x(1.7)} y="18" textAnchor="middle" className={`fill-[#f2a66f] ${fade} delay-700`}>~1.7 · 7+ days late</text>
          </g>
        </svg>
      </Tile>

      <Tile title="Where delivery time goes" note="avg days">
        <svg viewBox="0 0 300 70" width={300} height={70} className="h-auto max-w-full overflow-visible" role="img" aria-label="Carrier transit takes 9.3 of the 12.6 average delivery days">
          {[0, 4, 8, 12].map((v) => (
            <g key={v}>
              <line x1={d(v)} x2={d(v)} y1="2" y2="52" stroke="#293a52" strokeOpacity="0.55" strokeDasharray="1 3" />
              <text x={d(v)} y="66" textAnchor="middle" className={tick}>{v}</text>
            </g>
          ))}
          {[
            { k: "Total delivery", v: 12.6, y: 12, fill: "#b8a4d9", op: 0.7 },
            { k: "Carrier transit", v: 9.3, y: 36, fill: "#65a5ff", op: 1 },
          ].map((r, i) => (
            <g key={r.k}>
              <text x="0" y={r.y + 4} className="fill-[#a7b4c7] text-[11px]">{r.k}</text>
              <rect x={d(0)} y={r.y - 4} width={d(r.v) - d(0)} height="8" rx="1.5" fill={r.fill} fillOpacity={r.op} className={grow} style={{ transitionDelay: `${i * 250}ms` }} />
              <text x={d(r.v) + 5} y={r.y + 3.5} className={`fill-[#f1f5fa] font-mono text-[10px] ${fade}`}>{r.v}</text>
            </g>
          ))}
        </svg>
      </Tile>
    </Panel>
  );
}
