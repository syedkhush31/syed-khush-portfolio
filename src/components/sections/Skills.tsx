import { skillClusters, type SkillCluster } from "@/data/site";
import { projects } from "@/data/projects";
import { SectionHead } from "@/components/ui";

const projectsFor = (match: string[]) =>
  match.length ? projects.filter((p) => p.stack.some((s) => match.includes(s))) : [];

const toneDot = { accent: "bg-accent", silver: "bg-tech-soft", amber: "bg-accent" } as const;
const toneLink = { accent: "text-accent decoration-accent/30", silver: "text-tech-soft decoration-tech-soft/30", amber: "text-accent decoration-accent/30" } as const;

function Cluster({ c, className = "", compact = false }: { c: SkillCluster; className?: string; compact?: boolean }) {
  return (
    <article className={`card ${compact ? "p-6 md:p-7" : "p-6 md:p-9"} ${className}`}>
      <div className="flex items-baseline justify-between gap-4 border-b border-line pb-4">
        <h3 className={`font-display font-medium tracking-tight text-ink ${compact ? "text-xl md:text-[1.45rem]" : "text-2xl md:text-[1.9rem]"}`}>{c.title}</h3>
        <span aria-hidden className={`h-1.5 w-1.5 shrink-0 rounded-full ${toneDot[c.tone]}`} />
      </div>
      <p className="mt-3 text-[15px] text-soft">{c.summary}</p>

      <ul className={compact ? "mt-3" : "mt-5"}>
        {c.skills.map((s) => {
          const used = projectsFor(s.match);
          return (
            <li
              key={s.id}
              id={`skill-${s.id}`}
              className={`-mx-3 scroll-mt-28 rounded-[5px] border-t border-line px-3 transition-colors duration-700 first:border-t-0 target:bg-surface-2/70 ${compact ? "py-3.5" : "py-5"}`}
            >
              <p className={`font-display font-medium tracking-tight text-ink ${compact ? "text-[1.05rem]" : "text-xl"}`}>{s.name}</p>
              {!compact && <p className="mt-1 text-[15px] text-soft">{s.summary}</p>}
              <dl className="mt-2 space-y-1.5 text-[14px] leading-relaxed">
                {s.groups.map((g) => (
                  <div key={g.label} className="grid gap-x-4 sm:grid-cols-[6.5rem_1fr]">
                    <dt className="font-mono text-[11.5px] leading-[1.9] text-muted">{g.label}</dt>
                    <dd className="text-ink/85">{g.items}</dd>
                  </div>
                ))}
              </dl>
              {used.length > 0 && (
                <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[12px]">
                  <span className="text-soft">Used in</span>
                  {used.map((p) => (
                    <a
                      key={p.slug}
                      href={`#project-${p.slug}`}
                      className={`${toneLink[c.tone]} underline underline-offset-4 transition-colors hover:text-ink hover:decoration-ink`}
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
    <section id="skills" aria-labelledby="skills-title" className="seam py-24 [--seam-x:78%] md:py-36">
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
          <Cluster c={skillClusters[0]} className="lg:col-span-7" />
          <div className="grid gap-5 lg:col-span-5">
            {skillClusters.slice(1).map((c) => (
              <Cluster key={c.id} c={c} compact />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
