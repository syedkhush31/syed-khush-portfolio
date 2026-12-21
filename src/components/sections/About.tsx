import { education, experience, languages, profile } from "@/data/site";
import { SectionHead, Tag } from "@/components/ui";

export default function About() {
  const facts = [
    ["Degree", "B.E. Computer Science (2026)"],
    ["Institute", "AITM, Bhatkal"],
    ["CGPA", education.cgpa],
    ["Based in", "Riyadh"],
    ["Availability", "Immediately"],
    ["Languages", languages.map((l) => l.name).join(", ")],
  ];

  return (
    <section id="about" aria-labelledby="about-title" className="bg-surface py-24 md:py-36">
      <div className="container-x">
        <SectionHead id="about" marker="About" title="Engineering perspective. Analytical mindset." />

        <div className="mt-14 grid gap-12 md:mt-20 md:grid-cols-12 md:gap-8">
          <div className="space-y-5 text-lg leading-relaxed text-ink/85 md:col-span-6 md:col-start-4">
            <p>
              I studied Computer Science at the Anjuman Institute of Technology and Management in Bhatkal, and graduated in 2026 with a
              CGPA of 7.78.
            </p>
            <p>
              Before analytics, I ran a warehouse floor. As a supervisor at Anfal Hyper Market I led stock counts and reconciled them against
              recorded stock. When the count and the record disagree, someone has to find out why, and that taught me why accurate data
              matters.
            </p>
            <p>
              Python training at Golden Bird Education gave me the tools to work with data in code. A data analytics internship at Procraft
              put them to work: SQL queries, cleaning and validation, KPI reports in Excel and dashboards in Power BI.
            </p>
            <p className="text-ink">
              Now I&apos;m in {profile.location.split(",")[0]}, building dashboards and software, and {profile.availability.toLowerCase()}.
            </p>
          </div>

          <dl className="self-start border-t border-brand md:col-span-3">
            {facts.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[7rem_1fr] gap-3 border-b border-line py-3.5">
                <dt className="font-mono text-[12px] text-muted">{k}</dt>
                <dd className="text-[15px] text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-24 md:mt-32">
          <h3 className="font-display text-2xl font-medium tracking-tight text-brand md:text-3xl">Experience</h3>
          <ol className="mt-8 border-t border-line">
            {experience.map((r) => (
              <li key={r.title} className="grid gap-4 border-b border-line py-9 md:grid-cols-12 md:gap-8 md:py-12">
                <p className="font-mono text-[13px] text-muted md:col-span-3">{r.period}</p>
                <div className="md:col-span-4">
                  <p className="font-display text-[1.6rem] font-medium leading-tight tracking-tight text-ink">{r.title}</p>
                  <p className="mt-1.5 text-muted">
                    {r.org} · {r.place}
                  </p>
                  {r.stack && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {r.stack.map((s) => (
                        <Tag key={s}>{s}</Tag>
                      ))}
                    </div>
                  )}
                </div>
                <div className="md:col-span-5">
                  <ul className="space-y-2.5 text-[15.5px] leading-relaxed text-ink/80">
                    {r.points.map((p) => (
                      <li key={p} className="relative pl-5 before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-2.5 before:bg-steel">
                        {p}
                      </li>
                    ))}
                  </ul>
                  {r.note && (
                    <p className="mt-5 border-l-2 border-signal pl-4 text-[15px] italic text-ink/75">{r.note}</p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
