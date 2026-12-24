import { profile } from "@/data/site";
import RiyadhTime from "@/components/RiyadhTime";

export default function Contact({ hasCV }: { hasCV: boolean }) {
  const rows = [
    { label: "Phone", value: profile.phone, href: `tel:${profile.phone.replace(/\s/g, "")}` },
    { label: "LinkedIn", value: "linkedin.com/in/syedkhush", href: profile.linkedin, external: true },
    { label: "GitHub", value: "github.com/syedkhush31", href: profile.github, external: true },
    ...(hasCV ? [{ label: "CV", value: "Download PDF", href: profile.cv, download: true }] : []),
  ];

  return (
    <section id="contact" aria-labelledby="contact-title" className="daylight relative overflow-hidden">
      <div className="container-x pb-8 pt-24 md:pt-36">
        <div className="mx-auto max-w-4xl text-center">
          <p className="flex items-center justify-center gap-3 text-[14px] font-semibold text-accent">
            <span aria-hidden className="h-[3px] w-8 rounded-full bg-gradient-to-r from-accent to-[#ff8a65]" />
            Contact
          </p>
          <h2 id="contact-title" className="mt-6 text-balance font-display text-[clamp(2.6rem,7vw,6rem)] font-extrabold leading-[0.98] tracking-[-0.045em] text-ink">
            Let&apos;s build something meaningful.
          </h2>
          <p className="mx-auto mt-6 max-w-[52ch] text-lg leading-relaxed text-soft">
            Hiring for a Data Analyst, MIS, BI or software role in Riyadh or the GCC? I&apos;d be glad to talk. Based in Riyadh and
            available to join immediately.
          </p>
          <a
            href={`mailto:${profile.email}`}
            className="group mt-10 inline-flex max-w-full items-center gap-2.5 rounded-full bg-ink py-2.5 pl-5 pr-2.5 font-display text-[clamp(0.9rem,4.2vw,1.6rem)] sm:gap-3 sm:py-3 sm:pl-6 sm:pr-3 font-bold tracking-[-0.02em] text-bg shadow-[0_18px_40px_-18px_rgba(16,24,40,0.6)] transition-colors duration-300 hover:bg-accent"
          >
            <span className="truncate">{profile.email}</span>
            <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/15 sm:h-10 sm:w-10 transition-transform duration-300 group-hover:translate-x-0.5 md:h-12 md:w-12">
              <svg viewBox="0 0 12 12" className="h-3.5 w-3.5">
                <path d="M3 9 9 3M4 3h5v5" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </span>
          </a>
        </div>

        <ul className="mx-auto mt-14 grid max-w-4xl gap-3 sm:grid-cols-2">
          {rows.map((r) => (
            <li key={r.label}>
              <a
                href={r.href}
                {...(r.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                {...("download" in r ? { download: true } : {})}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-white bg-white/75 px-5 py-4 backdrop-blur transition-colors duration-300 hover:border-accent/30"
              >
                <span className="min-w-0">
                  <span className="block text-[12.5px] font-medium text-muted">{r.label}</span>
                  <span className="block truncate font-medium text-ink">{r.value}</span>
                </span>
                <svg aria-hidden viewBox="0 0 12 12" className="h-3 w-3 shrink-0 text-accent transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                  <path d="M3 9 9 3M4 3h5v5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                </svg>
                {r.external && <span className="sr-only">(opens in a new tab)</span>}
              </a>
            </li>
          ))}
        </ul>

        <footer className="mt-20 flex flex-wrap justify-between gap-4 border-t border-line/80 pt-6 text-[13px] text-muted md:mt-28">
          <span>© 2026 Syed Khush</span>
          <RiyadhTime />
        </footer>
      </div>
    </section>
  );
}
