import { byCategory } from "@/data/projects";
import { ExternalLink, SectionHead, Tag } from "@/components/ui";

const stages = [
  { name: "Extract", tool: "SQL" },
  { name: "Clean", tool: "Pandas · Power Query" },
  { name: "Validate", tool: "Duplicates · nulls · totals" },
  { name: "Model", tool: "DAX · star schema" },
  { name: "Report", tool: "Power BI · Streamlit" },
];

// The headline number of each featured project, taken from its verified findings in projects.ts.
const stat: Record<string, { value: string; label: string }> = {
  "retail-sales": { value: "20%", label: "Discounts above this level lost money overall" },
  "saudi-beverage-sales": { value: "77%", label: "of revenue comes from three of seven regions" },
  "ecommerce-delivery": { value: "8.1%", label: "of orders arrived late" },
};

export default function Analytics() {
  const featured = byCategory("analytics-featured");
  const more = byCategory("analytics-more");

  return (
    <section id="analytics" aria-labelledby="analytics-title" className="bg-bg-2 py-24 md:py-36">
      <div className="container-x">
        <SectionHead
          id="analytics"
          marker="Data analytics"
          title="From raw input to clear output."
          intro="Independent projects that follow one discipline: source the data, prove it is clean, then answer a specific business question."
        />

        <ol aria-label="How I work with data" className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 md:mt-16 lg:grid-cols-5">
          {stages.map((s, i) => (
            <li key={s.name} className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 last:col-span-2 sm:last:col-span-1">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent text-[12.5px] font-bold text-bg">{i + 1}</span>
              <span className="min-w-0">
                <span className="block font-display text-[1.05rem] font-bold tracking-[-0.02em] text-ink">{s.name}</span>
                <span className="mt-0.5 block text-[13.5px] leading-snug text-soft">{s.tool}</span>
              </span>
            </li>
          ))}
        </ol>

        <div className="mt-10 grid gap-5 md:mt-14 lg:grid-cols-12">
          {featured.map((p, i) => {
            const big = i === 0;
            const st = stat[p.slug];
            return (
              <article
                key={p.slug}
                id={`project-${p.slug}`}
                className={`card group flex scroll-mt-28 flex-col p-6 transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_28px_60px_-30px_rgba(16,24,40,0.3)] sm:p-8 ${
                  big ? "lg:col-span-7 lg:row-span-2 lg:p-10" : "lg:col-span-5"
                }`}
              >
                <div className="flex items-center justify-between gap-4 text-[13px] font-medium">
                  <span className="text-accent">Project {String(i + 1).padStart(2, "0")}</span>
                  <span className="text-muted">{p.dataset}</span>
                </div>

                {st && (
                  <div className={`mt-6 rounded-2xl bg-gradient-to-br from-[#eef1ff] to-[#f6f7fb] ${big ? "p-7 md:p-9" : "p-5"}`}>
                    <p className={`font-display font-extrabold leading-none tracking-[-0.05em] text-accent ${big ? "text-[clamp(4rem,9vw,7.5rem)]" : "text-[3.4rem]"}`}>
                      {st.value}
                    </p>
                    <p className="mt-2 max-w-[34ch] text-[14.5px] text-soft">{st.label}</p>
                  </div>
                )}

                <h3 className={`mt-7 font-display font-extrabold leading-[1.08] tracking-[-0.03em] text-ink ${big ? "text-[clamp(1.7rem,2.6vw,2.4rem)]" : "text-[1.5rem]"}`}>
                  {p.title}
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-soft">{p.summary}</p>
                {big && (
                  <ul className="mt-6 space-y-2.5 text-[15px] leading-relaxed text-soft">
                    {(p.findings ?? []).slice(0, 3).map((h) => (
                      <li key={h} className="relative pl-5 before:absolute before:left-0 before:top-[0.62em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-tech">
                        {h}
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-8">
                  <div className="flex flex-wrap gap-1.5">
                    {p.stack.map((s) => (
                      <Tag key={s}>{s}</Tag>
                    ))}
                  </div>
                  <ExternalLink href={p.github}>View on GitHub</ExternalLink>
                </div>
              </article>
            );
          })}
        </div>

        <h3 className="mt-20 font-display text-2xl font-extrabold tracking-[-0.03em] text-ink md:mt-28 md:text-3xl">More analytics projects</h3>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {more.map((p) => (
            <li key={p.slug} id={`project-${p.slug}`} className="flex scroll-mt-28 flex-col rounded-2xl border border-line bg-surface p-6">
              <p className="font-display text-lg font-bold leading-snug tracking-[-0.02em] text-ink">{p.title}</p>
              {p.dataset && <p className="mt-1.5 text-[13.5px] text-muted">{p.dataset}</p>}
              <div className="mt-5 flex flex-wrap gap-1.5">
                {p.stack.map((s) => (
                  <Tag key={s}>{s}</Tag>
                ))}
              </div>
              <div className="mt-auto pt-6">
                <ExternalLink href={p.github}>View on GitHub</ExternalLink>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
