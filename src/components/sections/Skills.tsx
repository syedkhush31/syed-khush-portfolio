import ChartBackdrop from "@/components/ChartBackdrop";
import { skillClusters, type SkillCluster } from "@/data/site";
import { projects } from "@/data/projects";
import { SectionHead } from "@/components/ui";

const projectsFor = (match: string[]) =>
  match.length ? projects.filter((p) => p.stack.some((s) => match.includes(s))) : [];

// One soft hue per discipline: a tinted header band and matching project chips.
const hues = [
  { band: "bg-gradient-to-r from-[#eef1ff] to-[#f7f8ff]", title: "text-accent", chip: "bg-[#eef1ff] text-accent hover:bg-accent hover:text-bg" },
  { band: "bg-gradient-to-r from-[#fff1ec] to-[#fffaf8]", title: "text-tech", chip: "bg-[#fff1ec] text-tech hover:bg-tech hover:text-bg" },
  { band: "bg-gradient-to-r from-[#e7f6f2] to-[#f6fbfa]", title: "text-[#0b7a6d]", chip: "bg-[#e7f6f2] text-[#0b7a6d] hover:bg-[#0b7a6d] hover:text-bg" },
  { band: "bg-gradient-to-r from-[#f3eeff] to-[#faf8ff]", title: "text-[#6941c6]", chip: "bg-[#f3eeff] text-[#6941c6] hover:bg-[#6941c6] hover:text-bg" },
];

function Cluster({ c, hue, className = "", compact = false }: { c: SkillCluster; hue: number; className?: string; compact?: boolean }) {
  const h = hues[hue % hues.length];
  return (
    <article className={`card overflow-hidden ${className}`}>
      <div className={`${h.band} ${compact ? "px-6 py-5 md:px-7" : "px-6 py-6 md:px-9"}`}>
        <h3 className={`font-display font-extrabold tracking-[-0.03em] ${h.title} ${compact ? "text-xl md:text-[1.45rem]" : "text-2xl md:text-[1.9rem]"}`}>{c.title}</h3>
        <p className="mt-1.5 text-[15px] text-soft">{c.summary}</p>
      </div>

      <ul className={compact ? "px-6 pb-4 pt-2 md:px-7" : "px-6 pb-6 pt-3 md:px-9"}>
        {c.skills.map((s) => {
          const used = projectsFor(s.match);
          return (
            <li
              key={s.id}
              id={`skill-${s.id}`}
              className={`-mx-3 scroll-mt-28 rounded-[8px] border-t border-line px-3 transition-colors duration-700 first:border-t-0 target:bg-surface-2/70 ${compact ? "py-3.5" : "py-5"}`}
            >
              <p className={`font-display font-bold tracking-[-0.025em] text-ink ${compact ? "text-[1.05rem]" : "text-xl"}`}>{s.name}</p>
              {!compact && <p className="mt-1 text-[15px] text-soft">{s.summary}</p>}
              <dl className="mt-2 space-y-1.5 text-[14px] leading-relaxed">
                {s.groups.map((g) => (
                  <div key={g.label} className="grid gap-x-4 sm:grid-cols-[6.5rem_1fr]">
                    <dt className="text-[12.5px] font-medium leading-[1.75] text-muted">{g.label}</dt>
                    <dd className="text-ink/85">{g.items}</dd>
                  </div>
                ))}
              </dl>
              {used.length > 0 && (
                <p className="mt-3 flex flex-wrap items-center gap-1.5 text-[12.5px]">
                  <span className="mr-1 text-muted">Used in</span>
                  {used.map((p) => (
                    <a
                      key={p.slug}
                      href={`#project-${p.slug}`}
                      className={`inline-flex min-h-8 items-center rounded-full px-3 py-1 font-medium transition-colors duration-300 ${h.chip}`}
                    >
                      {p.title.replace(/ (Analysis|Dashboard|with Analytics)$/, "")}
                    </a>
                  ))}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </article>
  );
}

export default function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="wash-2 bg-bg-2 py-24 md:py-36 relative isolate overflow-hidden">
      <ChartBackdrop variant="line" side="right" />
      <div className="container-x">
        <SectionHead
          id="skills"
          marker="Skills"
          title="Analysis and engineering, one way of working."
          intro="Grouped by discipline, with links to the projects where each is applied. The work is the evidence, not a percentage."
        />

        {/* Data analytics is the largest group, so it takes the wide column; the other three stack beside it.
            Cards size to their content (items-start) instead of stretching to the tallest one. */}
        <div className="mt-16 grid gap-5 md:mt-20 lg:grid-cols-12 lg:items-start">
          <Cluster c={skillClusters[0]} hue={0} className="lg:col-span-7" />
          <div className="grid gap-5 lg:col-span-5">
            {skillClusters.slice(1).map((c, i) => (
              <Cluster key={c.id} c={c} hue={i + 1} compact />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
