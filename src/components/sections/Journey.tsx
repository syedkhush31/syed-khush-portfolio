import { certifications, education, languages, timeline } from "@/data/site";
import { SectionHead } from "@/components/ui";

export default function Journey() {
  return (
    <section id="journey" aria-labelledby="journey-title" className="bg-gradient-to-b from-surface to-bg py-24 md:py-36">
      <div className="container-x">
        <SectionHead id="journey" marker="Journey" title="From the stockroom to the data model." />

        <ol className="relative mt-14 md:mt-20">
          <span aria-hidden className="absolute bottom-3 left-[5px] top-3 w-px bg-line md:left-1/2" />
          {timeline.map((t, i) => (
            <li key={t.title} className="relative grid grid-cols-[1.75rem_1fr] pb-10 last:pb-0 md:grid-cols-2 md:gap-16">
              <span
                aria-hidden
                className={`absolute left-0 top-1.5 h-[11px] w-[11px] rounded-full border-2 md:left-1/2 md:-translate-x-1/2 ${
                  i === timeline.length - 1 ? "border-signal bg-signal" : "border-steel bg-bg"
                }`}
              />
              <div className={`col-start-2 md:col-start-auto ${i % 2 ? "md:col-start-2" : "md:text-right"}`}>
                <p className="font-mono text-[13px] text-steel">{t.date}</p>
                <p className="mt-1.5 font-display text-[1.45rem] font-medium leading-tight tracking-tight text-brand md:text-[1.7rem]">{t.title}</p>
                <p className="mt-1 text-muted">{t.place}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-24 grid gap-6 md:mt-32 lg:grid-cols-3">
          <div className="rounded-[18px] border border-line bg-surface p-6 md:p-8">
            <h3 className="font-display text-xl font-medium text-brand">Education</h3>
            <p className="mt-4 text-ink">{education.degree}</p>
            <p className="mt-1 text-muted">
              {education.school}, {education.place}
            </p>
            <p className="mt-4 font-mono text-[12.5px] text-ink">
              {education.period} · CGPA {education.cgpa}
            </p>
            <p className="mt-4 text-[14.5px] text-muted">Coursework: {education.coursework.join(", ")}</p>
          </div>
          <div className="rounded-[18px] border border-line bg-surface p-6 md:p-8">
            <h3 className="font-display text-xl font-medium text-brand">Certifications</h3>
            <ul className="mt-4 space-y-4">
              {certifications.map((c) => (
                <li key={c.name}>
                  <p className="text-ink">{c.name}</p>
                  <p className="mt-0.5 font-mono text-[12.5px] text-muted">
                    {c.issuer}
                    {c.date && ` · ${c.date}`}
                    {c.inProgress && <span className="ml-2 rounded-[5px] bg-signal/15 px-1.5 py-0.5 text-[#9a4a14]">In progress</span>}
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[18px] border border-line bg-surface p-6 md:p-8">
            <h3 className="font-display text-xl font-medium text-brand">Languages</h3>
            <ul className="mt-4">
              {languages.map((l) => (
                <li key={l.name} className="flex justify-between gap-4 border-b border-line py-2.5 last:border-0">
                  <span className="text-ink">{l.name}</span>
                  <span className="text-right font-mono text-[12.5px] text-muted">{l.level}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
