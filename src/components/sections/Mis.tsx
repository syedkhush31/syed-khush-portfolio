import { SectionHead } from "@/components/ui";
import MisPreview from "./MisPreview";

const practices = [
  ["Reconcile first", "Physical counts against system records, the way I ran stock counts on the warehouse floor."],
  ["Report on KPIs", "Structured Excel reports and Power BI dashboards, as I built during my Procraft internship."],
  ["Track against target", "Actual versus plan by day, week and month, so gaps show up early."],
];

export default function Mis() {
  return (
    <section id="mis" aria-labelledby="mis-title" className="bg-surface py-24 md:py-36">
      <div className="container-x">
        <SectionHead
          id="mis"
          marker="MIS & reporting"
          title="Reports people can act on."
          intro="For MIS and BI roles: I've counted the stock and I've built the dashboard, so I know what the numbers on a report are supposed to mean."
        />

        <div className="mt-14 grid gap-12 md:mt-20 lg:grid-cols-12 lg:gap-8">
          <ol className="lg:col-span-5">
            {practices.map(([t, d], i) => (
              <li key={t} className="grid grid-cols-[2.5rem_1fr] border-t border-line py-6 last:border-b">
                <span className="font-mono text-[13px] text-steel">{i + 1}</span>
                <div>
                  <p className="font-display text-xl font-medium text-brand">{t}</p>
                  <p className="mt-2 leading-relaxed text-muted">{d}</p>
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
