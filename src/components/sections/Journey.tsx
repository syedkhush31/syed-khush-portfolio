import ChartBackdrop from "@/components/ChartBackdrop";
import { certifications, education, languages, timeline } from "@/data/site";
import { SectionHead } from "@/components/ui";
import JourneyTimeline from "@/components/JourneyTimeline";

export default function Journey() {
  return (
    <section id="journey" aria-labelledby="journey-title" className="wash-3 bg-bg-2 py-24 md:py-36 relative isolate overflow-hidden">
      <ChartBackdrop variant="bars" side="right" />
      <div className="container-x">
        <SectionHead id="journey" marker="Journey" title="From the classroom to the data model." />

        <JourneyTimeline items={timeline} />

        <div className="mt-20 grid gap-5 md:mt-28 lg:grid-cols-3">
          <div className="card overflow-hidden">
            <div className="bg-[#eef1ff] px-6 py-4 md:px-8">
              <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-accent">Education</h3>
            </div>
            <div className="p-6 md:p-8">
              <p className="font-display text-[1.1rem] font-bold leading-snug text-ink">{education.degree}</p>
              <p className="mt-1.5 text-soft">
                {education.school}, {education.place}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="rounded-full bg-[#eef1ff] px-3 py-1 text-[13px] font-semibold text-accent">CGPA {education.cgpa}</span>
                <span className="rounded-full bg-surface-2 px-3 py-1 text-[13px] font-medium text-soft">{education.period}</span>
              </div>
              <p className="mt-5 text-[14.5px] leading-relaxed text-soft">Coursework: {education.coursework.join(", ")}</p>
            </div>
          </div>
          <div className="card overflow-hidden">
            <div className="bg-[#fff1ec] px-6 py-4 md:px-8">
              <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-tech">Certifications</h3>
            </div>
            <ul className="space-y-5 p-6 md:p-8">
              {certifications.map((c) => (
                <li key={c.name}>
                  <p className="font-semibold leading-snug text-ink">{c.name}</p>
                  <p className="mt-1 text-[13.5px] text-soft">
                    {c.issuer}
                    {c.date && ` · ${c.date}`}
                    {c.inProgress && <span className="ml-2 rounded-full bg-[#fff1ec] px-2 py-0.5 text-[12px] font-semibold text-tech">In progress</span>}
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <div className="card overflow-hidden">
            <div className="bg-[#e7f6f2] px-6 py-4 md:px-8">
              <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-[#0b7a6d]">Languages</h3>
            </div>
            <ul className="p-6 md:p-8">
              {languages.map((l) => (
                <li key={l.name} className="flex items-center justify-between gap-4 border-b border-line py-3 last:border-0">
                  <span className="font-medium text-ink">{l.name}</span>
                  <span className="text-right text-[13px] text-soft">{l.level}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
