import ChartBackdrop from "@/components/ChartBackdrop";
import { byCategory } from "@/data/projects";
import { ExternalLink, SectionHead, Tag } from "@/components/ui";

const layers = ["Browser", "React", "Express", "MySQL"];

/** Architecture strip: four layers as chips on a rail, with one request packet travelling out to MySQL and back. */
function ArchStrip() {
  return (
    <figure
      className="rounded-2xl border border-line bg-bg-2/70 p-2 min-[380px]:p-3 sm:p-4"
      role="img"
      aria-label="Architecture: Browser to React to Express API to MySQL, and a response back"
    >
      <ol className="relative grid grid-cols-4 gap-1 min-[380px]:gap-2">
        <span aria-hidden className="absolute inset-x-[12.5%] top-1/2 h-px bg-accent/25" />
        <span aria-hidden className="packet absolute top-1/2 z-20 -ml-1 -mt-1 h-2 w-2 rounded-full bg-accent shadow-[0_0_0_4px_rgba(59,78,232,0.15)]" />
        {layers.map((l, i) => {
          const last = i === layers.length - 1;
          return (
            <li
              key={l}
              className={`relative z-10 min-w-0 rounded-xl border px-0.5 py-2.5 text-center ${last ? "border-accent/30 bg-accent text-bg" : "border-line bg-surface text-ink"}`}
            >
              <span aria-hidden className={`block text-[11px] font-medium ${last ? "text-bg/80" : "text-muted"}`}>{String(i + 1).padStart(2, "0")}</span>
              <span className="block truncate text-[11.5px] font-semibold tracking-[-0.01em] min-[380px]:text-[13px] sm:text-[14px]">
                {l}
                {l === "Express" && <span className="hidden sm:inline lg:hidden xl:inline"> API</span>}
              </span>
            </li>
          );
        })}
      </ol>
      <figcaption className="mt-2.5 text-center text-[12px] text-muted">Request out to MySQL, response back to the browser</figcaption>
    </figure>
  );
}

export default function Engineering() {
  const items = byCategory("engineering");
  return (
    <section id="engineering" aria-labelledby="engineering-title" className="wash-3 py-24 md:py-36 relative isolate overflow-hidden">
      <ChartBackdrop variant="bars" side="right" />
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
              className="group flex min-w-0 scroll-mt-24 flex-col card p-4 min-[380px]:p-5 sm:p-6 transition-colors duration-500 hover:border-accent/50 md:p-9"
            >
              <p className="text-[13px] font-medium text-accent">System {i + 1} of {items.length}</p>
              <h3 className="mt-3 max-w-[18ch] font-display text-[1.9rem] font-extrabold leading-[1.05] tracking-[-0.035em] text-ink md:text-[2.3rem]">
                {p.title}
              </h3>
              <div className="mt-7">
                <ArchStrip />
              </div>
              <ul className="mt-7 space-y-3 text-[15.5px] leading-relaxed text-soft">
                {p.highlights.map((h) => (
                  <li key={h} className="relative pl-5 before:absolute before:left-0 before:top-[0.62em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-accent/60">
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
