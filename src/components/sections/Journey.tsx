import { certifications, education, languages, timeline } from "@/data/site";
import { SectionHead } from "@/components/ui";
import JourneyTimeline from "@/components/JourneyTimeline";

export default function Journey() {
  return (
    <section id="journey" aria-labelledby="journey-title" className="seam py-24 [--seam-x:60%] md:py-36">
      <div className="container-x">
        <SectionHead id="journey" marker="Journey" title="From the classroom to the data model." />

        <JourneyTimeline items={timeline} />

        <div className="mt-24 grid gap-6 md:mt-32 lg:grid-cols-3">
          <div className="card p-6 md:p-8">
            <h3 className="font-display text-xl font-medium text-ink">Education</h3>
            <p className="mt-4 text-ink">{education.degree}</p>
            <p className="mt-1 text-soft">
              {education.school}, {education.place}
            </p>
            <p className="mt-4 font-mono text-[12.5px] text-ink">
              {education.period} · CGPA {education.cgpa}
            </p>
            <p className="mt-4 text-[14.5px] text-soft">Coursework: {education.coursework.join(", ")}</p>
          </div>
          <div className="card p-6 md:p-8">
            <h3 className="font-display text-xl font-medium text-ink">Certifications</h3>
            <ul className="mt-4 space-y-4">
              {certifications.map((c) => (
                <li key={c.name}>
                  <p className="text-ink">{c.name}</p>
                  <p className="mt-0.5 font-mono text-[12.5px] text-soft">
                    {c.issuer}
                    {c.date && ` · ${c.date}`}
                    {c.inProgress && <span className="ml-2 rounded-[8px] bg-tech-soft/15 px-1.5 py-0.5 text-tech-soft">In progress</span>}
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <div className="card p-6 md:p-8">
            <h3 className="font-display text-xl font-medium text-ink">Languages</h3>
            <ul className="mt-4">
              {languages.map((l) => (
                <li key={l.name} className="flex justify-between gap-4 border-b border-line py-2.5 last:border-0">
                  <span className="text-ink">{l.name}</span>
                  <span className="text-right font-mono text-[12.5px] text-soft">{l.level}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
