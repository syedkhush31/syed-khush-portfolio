import { education, experience, languages } from "@/data/site";
import { SectionHead, Tag } from "@/components/ui";

export default function About() {
  const facts = [
    ["Degree", "B.E. Computer Science (2026)"],
    ["Institute", "AITM, Bhatkal"],
    ["CGPA", education.cgpa],
    ["Based in", "Riyadh"],
    ["Availability", "Immediately"],
  ];

  return (
    <section id="about" aria-labelledby="about-title" className="wash-1 py-24 md:py-36">
      <div className="container-x">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <SectionHead id="about" marker="About" title="Engineering perspective. Analytical mindset." />
              <dl className="mt-10 grid grid-cols-2 gap-3">
                {facts.map(([k, v]) => (
                  <div key={k} className={`rounded-2xl border border-line bg-bg-2 p-4 ${k === "Degree" ? "col-span-2" : ""}`}>
                    <dt className="text-[12.5px] font-medium text-muted">{k}</dt>
                    <dd className={`mt-1 font-display font-bold tracking-[-0.02em] text-ink ${k === "CGPA" ? "text-2xl text-accent" : "text-[15.5px]"}`}>{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-3 rounded-2xl border border-line bg-bg-2 p-4">
                <p className="text-[12.5px] font-medium text-muted">Languages</p>
                <ul className="mt-2.5 flex flex-wrap gap-1.5">
                  {languages.map((l) => (
                    <li key={l.name} className="rounded-full bg-surface px-3 py-1 text-[13.5px] font-medium text-ink shadow-[0_1px_2px_rgba(16,24,40,0.06)]">
                      {l.name}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 lg:pt-14">
            <p className="font-display text-[clamp(1.35rem,2.2vw,1.75rem)] font-semibold leading-[1.4] tracking-[-0.015em] text-ink">
              I&apos;m a Computer Science graduate of the Anjuman Institute of Technology and Management, Bhatkal (June 2026, CGPA
              7.78/10), and my work sits between two disciplines: analysing business data and engineering the software that handles it.
            </p>
            <div className="mt-8 space-y-5 text-lg leading-relaxed text-soft">
              <p>
                My technical foundation began with a Python and AI developer traineeship at Golden Bird Education, where structured
                exercises covered JSON data handling, REST API integration, debugging and version control. A data analytics internship
                with Procraft, Dubai, then put that foundation to practical use: retrieving data with SQL, checking its quality,
                calculating KPIs in Excel and presenting results in Power BI.
              </p>
              <p>
                Alongside those roles I build full-stack applications in React, Node.js, Express and MySQL, and complete independent
                analytics projects that take a dataset from preparation through analysis to a clear, evidence-based finding.
              </p>
              <p className="font-medium text-ink">I&apos;m now based in Riyadh and available to join immediately.</p>
            </div>

            <h3 className="mt-16 font-display text-2xl font-extrabold tracking-[-0.03em] text-ink md:text-3xl">Experience</h3>
            <ol className="mt-6 space-y-4">
              {experience.map((r) => (
                <li key={r.title} className="card p-6 md:p-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <p className="font-display text-[1.35rem] font-bold tracking-[-0.02em] text-ink">{r.title}</p>
                    <p className="text-[13.5px] font-medium text-accent">{r.period}</p>
                  </div>
                  <p className="mt-1 text-soft">
                    {r.org} · {r.place}
                  </p>
                  <ul className="mt-5 space-y-2 text-[15.5px] leading-relaxed text-soft">
                    {r.points.map((p) => (
                      <li key={p} className="relative pl-5 before:absolute before:left-0 before:top-[0.62em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-accent/60">
                        {p}
                      </li>
                    ))}
                  </ul>
                  {r.stack && (
                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {r.stack.map((s) => (
                        <Tag key={s}>{s}</Tag>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
