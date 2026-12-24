import { byCategory } from "@/data/projects";
import { ExternalLink, SectionHead, Tag } from "@/components/ui";
import ProjectReel from "@/components/ProjectReel";

const stages = [
  { name: "Extract", tool: "SQL" },
  { name: "Clean", tool: "Pandas · Power Query" },
  { name: "Validate", tool: "Duplicates · nulls · totals" },
  { name: "Model", tool: "DAX · star schema" },
  { name: "Report", tool: "Power BI · Streamlit" },
];

export default function Analytics() {
  const featured = byCategory("analytics-featured");
  const more = byCategory("analytics-more");

  return (
    <section id="analytics" aria-labelledby="analytics-title" className="seam py-24 [--seam-x:70%] md:py-36">
      <div className="container-x">
        <SectionHead
          id="analytics"
          marker="Data analytics"
          title="From raw input to clear output."
          intro="Independent projects that follow one discipline: source the data, prove it is clean, then answer a specific business question."
        />

        <ol aria-label="How I work with data" className="mt-14 grid auto-rows-fr grid-cols-4 gap-2 md:mt-20 md:grid-cols-5 md:gap-3">
          {stages.map((s, i) => (
            <li
              key={s.name}
              className="relative col-span-2 rounded-[6px] border border-line bg-surface p-4 last:col-start-2 md:after:absolute md:after:left-full md:after:top-1/2 md:after:h-px md:after:w-3 md:after:bg-accent/45 md:last:after:hidden md:col-span-1 md:last:col-start-auto lg:p-5"
            >
              <p className="font-mono text-[12px] text-tech-soft">Step {i + 1}</p>
              <p className="mt-2 font-display text-xl font-medium text-ink">{s.name}</p>
              <p className="mt-1 text-[14px] text-soft">{s.tool}</p>
            </li>
          ))}
        </ol>

      </div>

      <ProjectReel count={featured.length}>
        {featured.map((p, i) => (
          <article
            key={p.slug}
            id={`project-${p.slug}`}
            data-panel
            className="grid scroll-mt-24 gap-8 rounded-[10px] border border-line bg-surface p-6 transition-colors duration-500 hover:border-accent/60 sm:p-8 lg:grid-cols-12 lg:gap-10 lg:p-12 group-data-[reel=on]/reel:w-[min(80vw,1080px)] group-data-[reel=on]/reel:shrink-0"
          >
            <div className="flex flex-col lg:col-span-5">
              <div className="flex items-baseline justify-between gap-4 font-mono text-[12px] text-soft">
                <span>Project {i + 1} of {featured.length}</span>
                <span>{p.dataset}</span>
              </div>
              <span aria-hidden className="mt-6 font-display text-[clamp(4.5rem,9vw,8rem)] font-bold leading-[0.8] tracking-[-0.06em] text-transparent [-webkit-text-stroke:1.5px_var(--color-accent)]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-6 font-display text-[clamp(1.7rem,2.6vw,2.4rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-ink">{p.title}</h3>
              <p className="mt-4 text-[15px] leading-relaxed text-soft">{p.summary}</p>
              <div className="mt-6 flex flex-wrap gap-1.5 lg:mt-auto lg:pt-8">
                {p.stack.map((s) => (
                  <Tag key={s}>{s}</Tag>
                ))}
              </div>
            </div>

            <div className="flex flex-col border-t border-line pt-8 lg:col-span-7 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
              <p className="font-mono text-[12px] text-tech-soft">Key finding</p>
              <p className="mt-4 font-display text-[clamp(1.6rem,2.8vw,2.6rem)] font-medium leading-[1.06] tracking-[-0.03em] text-ink">{p.headline}</p>
              <ul className="mt-8 space-y-3 text-[15px] leading-relaxed text-soft">
                {(p.findings ?? [])
                  .filter((f) => !p.headline?.startsWith(f.replace(/\.$/, "")))
                  .slice(0, 2)
                  .map((h) => (
                    <li key={h} className="relative pl-5 before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-2.5 before:bg-accent/70">
                      {h}
                    </li>
                  ))}
              </ul>
              <a
                href={p.github}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex h-11 w-fit items-center gap-2 rounded-[5px] bg-accent px-5 text-[14px] font-medium text-bg transition-colors hover:bg-ink lg:mt-auto"
              >
                View on GitHub <span aria-hidden>↗</span>
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>
          </article>
        ))}
      </ProjectReel>

      <div className="container-x">
        <div className="mt-20 md:mt-28">
          <h3 className="font-display text-2xl font-medium tracking-tight text-ink md:text-3xl">More analytics projects</h3>
          <ul className="mt-8 border-t border-line">
            {more.map((p) => (
              <li
                key={p.slug}
                id={`project-${p.slug}`}
                className="grid scroll-mt-24 gap-3 border-b border-line py-6 md:grid-cols-12 md:items-center md:gap-8"
              >
                <p className="font-display text-xl font-medium text-ink md:col-span-5">{p.title}</p>
                <p className={`font-mono text-[12px] text-soft md:col-span-3 ${p.dataset ? "" : "hidden md:block"}`}>{p.dataset ?? "\u00a0"}</p>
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
