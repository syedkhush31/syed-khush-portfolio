import Image from "next/image";
import { byCategory } from "@/data/projects";
import { ExternalLink, SectionHead, Tag } from "@/components/ui";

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

        <ol aria-label="How I work with data" className="mt-14 grid auto-rows-fr grid-cols-2 gap-2 md:mt-20 md:auto-rows-auto md:grid-cols-5 md:gap-px md:overflow-hidden md:rounded-[14px] md:border md:border-line md:bg-line">
          {stages.map((s, i) => (
            <li
              key={s.name}
              className="rounded-[12px] border border-line bg-surface p-4 last:col-span-2 last:mx-auto last:w-[calc(50%-4px)] md:rounded-none md:border-0 md:p-4 md:last:col-span-1 md:last:w-auto lg:p-5"
            >
              <p className={`font-mono text-[12px] ${s.name === "Validate" ? "text-sage" : "text-steel"}`}>Step {i + 1}</p>
              <p className="mt-2 font-display text-xl font-medium text-ink">{s.name}</p>
              <p className="mt-1 text-[14px] text-soft">{s.tool}</p>
            </li>
          ))}
        </ol>

        <div className="mt-16 space-y-6 md:mt-24">
          {featured.map((p, i) => (
            <article key={p.slug} id={`project-${p.slug}`} className="card grid scroll-mt-24 overflow-hidden lg:grid-cols-12">
              {/* The real dashboard comes first: recruiters see the work before the description. */}
              {p.image && (
                <figure className="border-b border-line bg-bg p-3 sm:p-4 lg:col-span-7 lg:border-b-0 lg:border-r lg:p-6">
                  <a
                    href={p.image.src}
                    target="_blank"
                    rel="noopener"
                    className="group/shot block overflow-hidden rounded-[8px] border border-line transition-colors duration-300 hover:border-sage/70"
                  >
                    <Image
                      src={p.image.src}
                      width={p.image.width}
                      height={p.image.height}
                      alt={p.image.alt}
                      sizes="(min-width: 1024px) 56vw, 100vw"
                      unoptimized
                      className="mx-auto h-auto max-h-[44rem] w-auto max-w-full"
                    />
                  </a>
                  <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 font-mono text-[11.5px]">
                    <span className="text-soft">{p.image.tool}</span>
                    <a href={p.image.src} target="_blank" rel="noopener" className="text-steel underline decoration-steel/30 underline-offset-4 hover:text-ink">
                      Open full size
                    </a>
                  </figcaption>
                </figure>
              )}

              <div className="flex flex-col p-5 sm:p-6 md:p-8 lg:col-span-5">
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-4xl font-medium leading-none tracking-tighter text-line">{String(i + 1).padStart(2, "0")}</span>
                  <p className="font-mono text-[12px] text-soft">{p.dataset}</p>
                </div>
                <h3 className="mt-5 font-display text-[1.6rem] font-medium leading-[1.1] tracking-tight text-ink md:text-[2rem]">{p.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-soft">{p.summary}</p>

                <p className="mt-6 border-l-2 border-gold pl-4 font-display text-lg leading-snug text-ink md:text-xl">{p.headline}</p>
                <ul className="mt-5 space-y-2 text-[14.5px] leading-relaxed text-soft">
                  {(p.findings ?? [])
                    .filter((f) => !p.headline?.startsWith(f.replace(/\.$/, "")))
                    .concat(p.highlights.slice(0, 1))
                    .map((h) => (
                      <li key={h} className="relative pl-5 before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-2.5 before:bg-sage">
                        {h}
                      </li>
                    ))}
                </ul>

                <div className="mt-6 flex flex-wrap gap-1.5">
                  {p.stack.map((s) => (
                    <Tag key={s}>{s}</Tag>
                  ))}
                </div>
                <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-7">
                  {p.image && (
                    <a
                      href={p.image.src}
                      target="_blank"
                      rel="noopener"
                      className="inline-flex h-10 items-center rounded-[9px] bg-steel px-4 text-[14px] font-medium text-bg transition-colors hover:bg-ink"
                    >
                      View dashboard
                    </a>
                  )}
                  <ExternalLink href={p.github}>Code on GitHub</ExternalLink>
                </div>
              </div>
            </article>
          ))}
        </div>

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
