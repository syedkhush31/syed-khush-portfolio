import ChartBackdrop from "@/components/ChartBackdrop";
import { SectionHead } from "@/components/ui";
import MisPreview from "./MisPreview";

const practices = [
  ["Validate first", "Duplicates, missing values and format errors are checked before a number reaches a report."],
  ["Report on KPIs", "Structured Excel reports and Power BI dashboards, the same reporting work I carried out during my Procraft internship."],
  ["Track against target", "Actual versus plan by day, week and month, so gaps show up early."],
];

export default function Mis() {
  return (
    <section id="mis" aria-labelledby="mis-title" className="wash-2 py-24 md:py-36 relative isolate overflow-hidden">
      <ChartBackdrop variant="line" side="right" />
      <div className="container-x">
        <SectionHead
          id="mis"
          marker="MIS & reporting"
          title="Reports people can act on."
          intro="For MIS and BI roles: clean, reconciled data first, then KPI reports and dashboards that answer the question being asked."
        />

        <div className="mt-14 grid gap-12 md:mt-20 lg:grid-cols-12 lg:gap-8">
          <ol className="lg:col-span-5">
            {practices.map(([t, d], i) => (
              <li key={t} className="grid grid-cols-[2.5rem_1fr] border-t border-line py-6 last:border-b">
                <span className="font-mono text-[13px] text-tech-soft">{i + 1}</span>
                <div>
                  <p className="font-display text-xl font-medium text-ink">{t}</p>
                  <p className="mt-2 leading-relaxed text-soft">{d}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="lg:col-span-7">
            <MisPreview />
          </div>
        </div>
      </div>
    </section>
  );
}
