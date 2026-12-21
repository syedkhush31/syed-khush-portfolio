import { byCategory } from "@/data/projects";
import { ExternalLink, SectionHead, Tag } from "@/components/ui";

const layers = ["Browser", "React", "Express", "MySQL"];

/** Static architecture strip; the request/response packet animation arrives in Phase 4. */
function ArchStrip() {
  return (
    <div className="rounded-[6px] border border-line bg-bg p-3 sm:p-4 md:p-5" role="img" aria-label="Architecture: Browser to React to Express API to MySQL, and a response back">
      <div className="flex items-center">
        {layers.map((l, i) => (
          <div key={l} className="flex flex-1 items-center last:flex-none">
            <span
              className={`whitespace-nowrap rounded-[8px] border px-1.5 py-1.5 font-mono text-[10.5px] sm:px-2.5 sm:py-2 sm:text-[11px] md:px-3 md:text-[12px] ${
                i === layers.length - 1 ? "border-ink/60 bg-surface-2 text-ink" : "border-line bg-surface text-ink"
              }`}
            >
              {l}
              {l === "Express" && <span className="hidden sm:inline"> API</span>}
            </span>
            {i < layers.length - 1 && (
              <span aria-hidden className="relative mx-1 h-px min-w-3 flex-1 bg-accent/50 sm:mx-1.5">
                <span className="absolute -top-[3px] left-1/3 h-[7px] w-[7px] rounded-full bg-accent" />
              </span>
            )}
          </div>
        ))}
      </div>
      <div aria-hidden className="mt-3 flex items-center gap-2 font-mono text-[11px] text-soft">
        <span className="h-px flex-1 bg-accent-soft/60" />
        <span className="h-[7px] w-[7px] rounded-full bg-accent-soft" />
        response
      </div>
    </div>
  );
}

export default function Engineering() {
  const items = byCategory("engineering");
  return (
    <section id="engineering" aria-labelledby="engineering-title" className="seam py-24 [--seam-x:30%] md:py-36">
      <div className="container-x">
        <SectionHead
          id="engineering"
          marker="Software engineering"
          title="Systems that keep the numbers honest."
          intro="Independent full-stack projects in React, Node.js, Express and MySQL, designed around data integrity: transactions, audit trails and privacy by default."
        />

        <div className="mt-16 grid gap-6 md:mt-20 lg:grid-cols-2">
          {items.map((p, i) => (
            <article
              key={p.slug}
              id={`project-${p.slug}`}
              className="group flex min-w-0 scroll-mt-24 flex-col card p-5 sm:p-6 transition-[border-color,box-shadow] duration-500 hover:border-accent-soft/60 hover:shadow-[0_30px_70px_-40px] hover:shadow-accent-soft/35 md:p-9"
            >
              <p className="font-mono text-[12px] text-soft">System {i + 1} of {items.length}</p>
              <h3 className="mt-3 max-w-[18ch] font-display text-[1.9rem] font-medium leading-[1.05] tracking-tight text-ink md:text-[2.3rem]">
                {p.title}
              </h3>
              <div className="mt-7">
                <ArchStrip />
              </div>
              <ul className="mt-7 space-y-3 text-[15.5px] leading-relaxed text-soft">
                {p.highlights.map((h) => (
                  <li key={h} className="relative pl-5 before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-2.5 before:bg-tech-soft/70">
                    {h}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-8">
                <div className="flex flex-wrap gap-1.5">
                  {p.stack.map((s) => (
                    <Tag key={s}>{s}</Tag>
                  ))}
                </div>
                <ExternalLink href={p.github}>Code on GitHub</ExternalLink>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
