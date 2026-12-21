import { byCategory } from "@/data/projects";
import { ExternalLink, SectionHead, Tag } from "@/components/ui";

const layers = ["Browser", "React", "Express", "MySQL"];

/** Architecture strip, typeset like a journal figure: a request rail through four layers, a dashed response back. */
function ArchStrip() {
  return (
    <figure
      className="border-y border-line py-5"
      role="img"
      aria-label="Architecture: Browser to React to Express API to MySQL, and a response back"
    >
      <ol className="relative grid grid-cols-4">
        {/* Rail runs node to node: from the first column's start to the last column's start. */}
        <span aria-hidden className="absolute left-0 top-[3px] h-px w-3/4 bg-tech/60" />
        {layers.map((l, i) => {
          const last = i === layers.length - 1;
          return (
            <li key={l} className="relative min-w-0 pr-2">
              <span
                aria-hidden
                className={`block h-[7px] w-[7px] border ${last ? "border-accent bg-accent" : "border-tech-soft bg-bg"}`}
              />
              <span className="mt-3 block font-mono text-[10.5px] text-muted">{String(i + 1).padStart(2, "0")}</span>
              <span className={`mt-0.5 block text-[13px] font-medium leading-tight sm:text-[14px] ${last ? "text-accent-soft" : "text-ink"}`}>
                {l}
                {l === "Express" && <span className="hidden sm:inline"> API</span>}
              </span>
            </li>
          );
        })}
      </ol>
      <div aria-hidden className="mt-5 flex items-center gap-3">
        <span className="flex w-3/4 items-center">
          <svg viewBox="0 0 8 8" className="h-2 w-2 shrink-0 text-tech-soft">
            <path d="M6 1 2 4l4 3" fill="none" stroke="currentColor" strokeWidth="1.2" />
          </svg>
          <span className="h-0 flex-1 border-t border-dashed border-tech/60" />
        </span>
        <span className="font-mono text-[11px] text-tech-soft">response</span>
      </div>
    </figure>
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
              className="group flex min-w-0 scroll-mt-24 flex-col card p-5 sm:p-6 transition-colors duration-500 hover:border-accent/50 md:p-9"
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
