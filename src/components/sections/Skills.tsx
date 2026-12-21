import { skillClusters } from "@/data/site";
import { projects } from "@/data/projects";
import { SectionHead } from "@/components/ui";

const projectsFor = (match: string[]) =>
  match.length ? projects.filter((p) => p.stack.some((s) => match.includes(s))) : [];

export default function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="seam py-24 [--seam-x:78%] md:py-36">
      <div className="container-x">
        <SectionHead
          id="skills"
          marker="Skills"
          title="Two toolkits, one way of working."
          intro="Grouped by discipline, with links to the projects where each is applied. The work is the evidence, not a percentage."
        />

        <div className="mt-16 grid gap-6 md:mt-20 lg:grid-cols-12">
          {skillClusters.map((c, ci) => (
            <article
              key={c.id}
              className={`card p-6 md:p-10 ${ci === 0 ? "lg:col-span-7" : "lg:col-span-5"}`}
            >
              <div className="flex items-baseline justify-between gap-4 border-b border-line pb-5">
                <h3 className="font-display text-2xl font-medium tracking-tight text-ink md:text-[1.9rem]">{c.title}</h3>
                <span className="font-mono text-[12px] text-soft">{c.skills.length} areas</span>
              </div>
              <p className="mt-4 text-soft">{c.summary}</p>

              <ul className="mt-6">
                {c.skills.map((s) => {
                  const used = projectsFor(s.match);
                  return (
                    <li key={s.id} id={`skill-${s.id}`} className="group -mx-3 scroll-mt-28 rounded-[10px] border-t border-line px-3 py-5 transition-colors duration-700 first:border-t-0 target:bg-surface-2/70">
                      <div className="flex items-baseline gap-3">
                        <span aria-hidden className={`h-1.5 w-1.5 shrink-0 translate-y-[-2px] rounded-full ${c.tone === "gold" ? "bg-gold" : "bg-steel"}`} />
                        <p className="font-display text-xl font-medium tracking-tight text-ink">{s.name}</p>
                      </div>
                      <p className="mt-1 pl-[18px] text-[15px] text-soft">{s.summary}</p>
                      <dl className="mt-3 space-y-1.5 pl-[18px] text-[14px] leading-relaxed">
                        {s.groups.map((g) => (
                          <div key={g.label} className="grid gap-x-4 sm:grid-cols-[6.5rem_1fr]">
                            <dt className="font-mono text-[11.5px] leading-[1.9] text-muted">{g.label}</dt>
                            <dd className="text-silver/85">{g.items}</dd>
                          </div>
                        ))}
                      </dl>
                      {used.length > 0 && (
                        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 pl-[18px] font-mono text-[12px]">
                          <span className="text-soft">Used in</span>
                          {used.map((p) => (
                            <a
                              key={p.slug}
                              href={`#project-${p.slug}`}
                              className={`${c.tone === "gold" ? "text-gold decoration-gold/30" : "text-steel decoration-steel/30"} underline underline-offset-4 transition-colors hover:text-ink hover:decoration-ink`}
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
          ))}
        </div>
      </div>
    </section>
  );
}
