import type { ReactNode } from "react";
import { byCategory } from "@/data/projects";
import { ExternalLink, SectionHead, Tag } from "@/components/ui";

const stages = [
  { name: "Extract", tool: "SQL" },
  { name: "Clean", tool: "Pandas · Power Query" },
  { name: "Validate", tool: "Duplicates · nulls · totals" },
  { name: "Model", tool: "DAX · star schema" },
  { name: "Report", tool: "Power BI · Streamlit" },
];

/* Mini charts drawn only from the real findings in projects.ts */

function Bar({ label, value, max, unit, tone }: { label: string; value: number; max: number; unit: string; tone: "steel" | "signal" | "brand" }) {
  const color = { steel: "bg-steel", signal: "bg-signal", brand: "bg-brand" }[tone];
  return (
    <div>
      <div className="flex justify-between font-mono text-[12px]">
        <span className="text-muted">{label}</span>
        <span className="text-ink">
          {value}
          {unit}
        </span>
      </div>
      <div className="mt-1.5 h-2.5 rounded-full bg-surface-2">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${(value / max) * 100}%` }} />
      </div>
    </div>
  );
}

const vizBySlug: Record<string, ReactNode> = {
  "ecommerce-delivery": (
    <div className="space-y-5">
      <p className="font-mono text-[12px] text-muted">Average rating, out of 5</p>
      <Bar label="Delivered on time" value={4.29} max={5} unit="" tone="steel" />
      <Bar label="Over a week late" value={1.7} max={5} unit=" approx." tone="signal" />
      <p className="pt-2 font-mono text-[12px] text-muted">Of 12.6 average delivery days</p>
      <div className="flex h-2.5 overflow-hidden rounded-full bg-surface-2">
        <div className="bg-brand" style={{ width: `${(9.3 / 12.6) * 100}%` }} />
      </div>
      <p className="font-mono text-[12px] text-ink">9.3 days are carrier transit</p>
    </div>
  ),
  "saudi-beverage-sales": (
    <div className="space-y-5">
      <p className="font-mono text-[12px] text-muted">Share of SAR 22.2M revenue (synthetic data)</p>
      <div className="flex h-12 overflow-hidden rounded-[8px]">
        <div className="flex items-end bg-brand p-2 font-mono text-[12px] text-white" style={{ width: "77%" }}>
          77%
        </div>
        <div className="flex items-end bg-surface-2 p-2 font-mono text-[12px] text-ink" style={{ width: "23%" }}>
          23%
        </div>
      </div>
      <div className="grid grid-cols-[77fr_23fr] gap-2 font-mono text-[11.5px] leading-snug text-muted">
        <span>Makkah, Riyadh, Eastern Province</span>
        <span>Other 4 regions</span>
      </div>
      <p className="flex items-center gap-2 pt-1 font-mono text-[12px] text-ink">
        <span aria-hidden className="h-2 w-2 bg-signal" />
        Wholesale: highest volume, lowest margin (36.9%)
      </p>
    </div>
  ),
  "retail-sales": (
    <div className="space-y-5">
      <p className="font-mono text-[12px] text-muted">Profit by discount level, direction only</p>
      <div className="relative grid h-28 grid-cols-2 gap-3">
        <span aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-ink/30" />
        <div className="flex flex-col justify-start">
          <div className="h-1/2 rounded-t-[6px] bg-steel" />
          <p className="mt-auto font-mono text-[11.5px] text-muted">Up to 20%: profit</p>
        </div>
        <div className="flex flex-col justify-end">
          <p className="mb-auto text-right font-mono text-[11.5px] text-muted">Above 20%: loss</p>
          <div className="h-1/2 rounded-b-[6px] bg-signal" />
        </div>
      </div>
      <p className="flex items-baseline gap-3">
        <span className="font-display text-4xl font-medium tracking-tight text-brand">2.5%</span>
        <span className="font-mono text-[12px] text-muted">Furniture margin</span>
      </p>
    </div>
  ),
};

export default function Analytics() {
  const featured = byCategory("analytics-featured");
  const more = byCategory("analytics-more");

  return (
    <section id="analytics" aria-labelledby="analytics-title" className="bg-gradient-to-b from-bg via-surface-2/45 to-bg py-24 md:py-36">
      <div className="container-x">
        <SectionHead
          id="analytics"
          marker="Data analytics"
          title="From raw input to clear output."
          intro="Every project follows the same discipline: get the data, prove it's clean, then ask it a business question worth answering."
        />

        <ol aria-label="How I work with data" className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-[14px] border border-line bg-line sm:grid-cols-3 md:mt-20 lg:grid-cols-5">
          {stages.map((s, i) => (
            <li key={s.name} className="bg-surface p-5">
              <p className="font-mono text-[12px] text-steel">Step {i + 1}</p>
              <p className="mt-2 font-display text-xl font-medium text-brand">{s.name}</p>
              <p className="mt-1 text-[14px] text-muted">{s.tool}</p>
            </li>
          ))}
        </ol>

        <div className="mt-16 space-y-6 md:mt-24">
          {featured.map((p, i) => (
            <article
              key={p.slug}
              id={`project-${p.slug}`}
              className="grid scroll-mt-24 overflow-hidden rounded-[22px] border border-line bg-surface lg:grid-cols-12"
            >
              <div className="p-6 md:p-10 lg:col-span-7">
                <div className="flex items-baseline gap-4">
                  <span className="font-display text-5xl font-medium leading-none tracking-tighter text-surface-2 md:text-6xl">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="font-mono text-[12px] text-muted">{p.dataset}</p>
                </div>
                <h3 className="mt-6 max-w-[20ch] font-display text-[1.9rem] font-medium leading-[1.05] tracking-tight text-brand md:text-[2.5rem]">
                  {p.title}
                </h3>
                <p className="mt-4 max-w-[52ch] text-muted">{p.summary}</p>

                <p className="mt-8 border-l-2 border-signal pl-4 font-display text-xl leading-snug text-ink md:text-2xl">{p.headline}</p>

                <ul className="mt-8 space-y-2.5 text-[15px] leading-relaxed text-ink/80">
                  {[...p.highlights, ...(p.findings ?? []).filter((f) => !p.headline?.startsWith(f.replace(/\.$/, "")))].map((h) => (
                    <li key={h} className="relative pl-5 before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-2.5 before:bg-steel">
                      {h}
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-1.5">
                    {p.stack.map((s) => (
                      <Tag key={s}>{s}</Tag>
                    ))}
                  </div>
                  <ExternalLink href={p.github}>Code on GitHub</ExternalLink>
                </div>
              </div>
              <div className="border-t border-line bg-bg p-6 md:p-10 lg:col-span-5 lg:border-l lg:border-t-0">
                <div className="flex h-full flex-col justify-center">{vizBySlug[p.slug]}</div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-20 md:mt-28">
          <h3 className="font-display text-2xl font-medium tracking-tight text-brand md:text-3xl">More analytics projects</h3>
          <ul className="mt-8 border-t border-line">
            {more.map((p) => (
              <li
                key={p.slug}
                id={`project-${p.slug}`}
                className="grid scroll-mt-24 gap-3 border-b border-line py-6 md:grid-cols-12 md:items-center md:gap-8"
              >
                <p className="font-display text-xl font-medium text-ink md:col-span-5">{p.title}</p>
                <p className={`font-mono text-[12px] text-muted md:col-span-3 ${p.dataset ? "" : "hidden md:block"}`}>{p.dataset ?? "\u00a0"}</p>
                <div className="flex flex-wrap gap-1.5 md:col-span-3">
                  {p.stack.map((s) => (
                    <Tag key={s}>{s}</Tag>
                  ))}
                </div>
                <div className="md:col-span-1 md:text-right">
                  <ExternalLink href={p.github}>GitHub</ExternalLink>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
