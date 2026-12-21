import { education, experience, languages } from "@/data/site";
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
    <section id="about" aria-labelledby="about-title" className="seam py-24 [--seam-x:22%] md:py-36">
      <div className="container-x">
        <SectionHead id="about" marker="About" title="Engineering perspective. Analytical mindset." />

        <div className="mt-14 grid gap-12 md:mt-20 md:grid-cols-12 md:gap-8">
          <div className="space-y-5 text-lg leading-relaxed text-soft md:col-span-7 lg:col-span-6 lg:col-start-4">
            <p>
              I&apos;m a Computer Science graduate of the Anjuman Institute of Technology and Management, Bhatkal (June 2026, CGPA
              7.78/10), and my work sits between two disciplines: analysing business data and engineering the software that handles it.
            </p>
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
            <p className="text-ink">I&apos;m now based in Riyadh and available to join immediately.</p>
          </div>

          <dl className="self-start border-t border-tech-soft md:col-span-5 lg:col-span-3">
            {facts.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[7rem_1fr] gap-3 border-b border-line py-3.5">
                <dt className="font-mono text-[12px] text-soft">{k}</dt>
                <dd className="min-w-0 text-[15px] text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-24 md:mt-32">
          <h3 className="font-display text-2xl font-medium tracking-tight text-ink md:text-3xl">Experience</h3>
          <ol className="mt-8 border-t border-line">
            {experience.map((r) => (
              <li key={r.title} className="grid gap-4 border-b border-line py-9 md:grid-cols-12 md:gap-8 md:py-12">
                <p className="font-mono text-[13px] text-soft md:col-span-3">{r.period}</p>
                <div className="md:col-span-4">
                  <p className="font-display text-[1.6rem] font-medium leading-tight tracking-tight text-ink">{r.title}</p>
                  <p className="mt-1.5 text-soft">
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
                  <ul className="space-y-2.5 text-[15.5px] leading-relaxed text-soft">
                    {r.points.map((p) => (
                      <li key={p} className="relative pl-5 before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-2.5 before:bg-tech-soft/70">
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
