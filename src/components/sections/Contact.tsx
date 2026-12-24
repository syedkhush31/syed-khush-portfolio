import { profile } from "@/data/site";
import RiyadhTime from "@/components/RiyadhTime";

export default function Contact({ hasCV }: { hasCV: boolean }) {
  const rows = [
    { label: "Email", value: profile.email, href: `mailto:${profile.email}` },
    { label: "Phone", value: profile.phone, href: `tel:${profile.phone.replace(/\s/g, "")}` },
    { label: "LinkedIn", value: "linkedin.com/in/syedkhush", href: profile.linkedin, external: true },
    { label: "GitHub", value: "github.com/syedkhush31", href: profile.github, external: true },
    ...(hasCV ? [{ label: "CV", value: "Download PDF", href: profile.cv, download: true }] : []),
  ];

  return (
    <section id="contact" aria-labelledby="contact-title" className="seam relative overflow-hidden bg-gradient-to-b from-transparent to-bg-2">
      <div aria-hidden className="bg-grid absolute inset-0 opacity-30 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(45%_45%_at_15%_15%,color-mix(in_srgb,var(--color-accent)_5%,transparent),transparent_70%),radial-gradient(30%_35%_at_85%_80%,color-mix(in_srgb,var(--color-tech)_4%,transparent),transparent_70%)]" />
      <div aria-hidden className="eclipse -left-[30vw] top-4 w-[110vw] sm:-left-[18vw] sm:w-[80vw] lg:-left-[8vw] lg:-top-24 lg:w-[min(64vw,900px)]" />
      <div className="container-x relative pb-8 pt-20 md:pt-28">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <p className="flex items-center gap-3 font-mono text-[13px] text-soft">
              <span aria-hidden className="h-[7px] w-[7px] bg-accent" />
              Contact
            </p>
            <h2 id="contact-title" className="mt-5 max-w-[13ch] font-display text-[clamp(2.6rem,6vw,5.5rem)] font-semibold leading-[0.9] tracking-[-0.045em] text-ink">
              Let&apos;s build something meaningful.
            </h2>
            <p className="mt-5 max-w-[46ch] leading-relaxed text-soft md:text-lg">
              Open to Data Analyst, MIS, Business Intelligence and Software Engineering roles in Riyadh and across the GCC. Based in Riyadh and available to join immediately.
            </p>
            <a
              href={`mailto:${profile.email}`}
              className="mt-7 inline-flex h-11 items-center rounded-[5px] bg-accent px-5 font-medium text-bg transition-colors duration-300 hover:bg-ink"
            >
              Email me
            </a>
          </div>

          <ul className="self-end overflow-hidden rounded-[6px] border border-line bg-surface/80 lg:col-span-6 lg:col-start-7">
            {rows.map((r) => (
              <li key={r.label} className="border-b border-line last:border-b-0">
                <a
                  href={r.href}
                  {...(r.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  {...("download" in r ? { download: true } : {})}
                  className="group grid min-h-[52px] grid-cols-[4.75rem_1fr_auto] items-center gap-3 px-4 py-2.5 transition-colors duration-300 hover:bg-surface-2 sm:px-5"
                >
                  <span className="font-mono text-[11.5px] text-soft">{r.label}</span>
                  <span className="min-w-0 truncate text-[15px] text-ink">{r.value}</span>
                  <svg aria-hidden viewBox="0 0 12 12" className="h-3 w-3 text-tech-soft transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                    <path d="M3 9 9 3M4 3h5v5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <footer className="mt-14 flex flex-wrap justify-between gap-4 border-t border-line pt-5 font-mono text-[12px] text-soft md:mt-20">
          <span>© 2026 Syed Khush</span>
          <RiyadhTime />
        </footer>
      </div>
    </section>
  );
}
