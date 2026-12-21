"use client";

import { useState } from "react";
import { motion } from "motion/react";

// Sample data only: illustrates the report format, not real business figures.
const data = {
  Daily: { orders: 412, target: 450, accuracy: 99.1, system: 1260, physical: 1254, series: [62, 71, 58, 80, 74, 69, 77] },
  Weekly: { orders: 2915, target: 3000, accuracy: 98.7, system: 8820, physical: 8796, series: [64, 70, 66, 73, 79, 75, 82] },
  Monthly: { orders: 12480, target: 12000, accuracy: 99.4, system: 36400, physical: 36352, series: [58, 63, 69, 72, 70, 78, 86] },
} as const;
type Period = keyof typeof data;
const periods = Object.keys(data) as Period[];

export default function MisPreview() {
  const [period, setPeriod] = useState<Period>("Weekly");
  const d = data[period];
  const vsTarget = (d.orders / d.target) * 100;
  const variance = d.physical - d.system;
  const variancePct = Math.abs((variance / d.system) * 100);
  const tolerance = 0.5;
  const within = variancePct <= tolerance;
  const max = Math.max(...d.series);

  return (
    <div className="card p-5 md:p-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-display text-lg font-medium text-ink">Operations report</p>
          <p className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-[11.5px] text-soft">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-tech-soft" />
            Sample data
          </p>
        </div>
        <div role="group" aria-label="Reporting period" className="relative flex rounded-[5px] bg-bg p-1">
          {periods.map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={period === p}
              onClick={() => setPeriod(p)}
              className={`relative z-10 h-8 rounded-[7px] px-3 text-[13px] transition-colors ${period === p ? "text-bg" : "text-soft hover:text-ink"}`}
            >
              {period === p && (
                <motion.span
                  layoutId="period-pill"
                  className="absolute inset-0 -z-10 rounded-[7px] bg-accent"
                  transition={{ type: "spring", stiffness: 420, damping: 36 }}
                />
              )}
              {p}
            </button>
          ))}
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-[6px] border border-line bg-line">
        {[
          ["Orders dispatched", d.orders.toLocaleString("en-US")],
          ["Vs target", `${vsTarget.toFixed(1)}%`],
          ["Stock accuracy", `${d.accuracy}%`],
        ].map(([k, v]) => (
          <div key={k} className="bg-surface p-3 md:p-4">
            <dt className="font-mono text-[11px] leading-tight text-soft">{k}</dt>
            <dd className="mt-2 font-display text-xl font-medium tabular-nums text-ink md:text-2xl">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6">
        <div className="flex justify-between font-mono text-[11.5px] text-soft">
          <span>Actual vs target</span>
          <span>
            {d.orders.toLocaleString("en-US")} / {d.target.toLocaleString("en-US")}
          </span>
        </div>
        <div className="relative mt-2 h-3 rounded-full bg-surface-2">
          <motion.div
            className={`h-full rounded-full ${vsTarget >= 100 ? "bg-tech-soft" : "bg-tech"}`}
            animate={{ width: `${Math.min(vsTarget, 100)}%` }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          />
          <span aria-hidden className="absolute -top-1 bottom-[-4px] right-0 w-0.5 bg-ink" title="Target" />
        </div>
      </div>

      <div className="mt-6 flex h-24 items-end gap-2" aria-hidden>
        {d.series.map((v, i) => (
          <motion.div
            key={i}
            className={`flex-1 rounded-t-[4px] ${i === d.series.length - 1 ? "bg-tech-soft" : "bg-tech/35"}`}
            animate={{ height: `${(v / max) * 100}%` }}
            transition={{ duration: 0.5, delay: i * 0.03, ease: [0.16, 1, 0.3, 1] }}
          />
        ))}
      </div>

      <div className="mt-6 rounded-[6px] border border-line bg-bg p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="font-display font-medium text-ink">Reconciliation check</p>
          <span
            className={`rounded-[6px] px-2 py-1 font-mono text-[11px] ${within ? "bg-tech-soft/12 text-tech-soft" : "bg-accent/15 text-accent-soft"}`}
          >
            {within ? "Within tolerance" : "Investigate"}
          </span>
        </div>
        <dl className="mt-3 grid grid-cols-3 gap-3 font-mono text-[12px]">
          <div>
            <dt className="text-soft">System</dt>
            <dd className="mt-1 tabular-nums text-ink">{d.system.toLocaleString("en-US")}</dd>
          </div>
          <div>
            <dt className="text-soft">Physical</dt>
            <dd className="mt-1 tabular-nums text-ink">{d.physical.toLocaleString("en-US")}</dd>
          </div>
          <div>
            <dt className="text-soft">Variance</dt>
            <dd className="mt-1 tabular-nums text-ink">
              {variance} ({variancePct.toFixed(2)}%)
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
