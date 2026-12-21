import { profile } from "@/data/site";
import RiyadhTime from "@/components/RiyadhTime";

export default function Contact({ hasCV }: { hasCV: boolean }) {
  const tiles = [
    { label: "Email", value: profile.email, href: `mailto:${profile.email}` },
    { label: "Phone", value: profile.phone, href: `tel:${profile.phone.replace(/\s/g, "")}` },
    { label: "LinkedIn", value: "in/syedkhush", href: profile.linkedin, external: true },
    { label: "GitHub", value: "syedkhush31", href: profile.github, external: true },
    ...(hasCV ? [{ label: "CV", value: "Download PDF", href: profile.cv, download: true }] : []),
  ];

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden bg-brand text-white">
      <div aria-hidden className="bg-grid absolute inset-0 opacity-[0.07]" />
      <div className="container-x relative pb-10 pt-24 md:pt-36">
        <p className="flex items-center gap-3 font-mono text-[13px] text-white/60">
          <span aria-hidden className="h-[7px] w-[7px] bg-signal" />
          Contact
        </p>
        <h2 id="contact-title" className="mt-6 max-w-[14ch] font-display text-[clamp(2.8rem,8vw,7rem)] font-medium leading-[0.92] tracking-[-0.04em]">
          Let&apos;s build something meaningful.
        </h2>
        <p className="mt-8 max-w-[52ch] text-lg leading-relaxed text-white/75 md:text-xl">
          Hiring for a Data Analyst, MIS, BI or software role in Riyadh or the GCC? I&apos;d be glad to talk.
        </p>

        <a
          href={`mailto:${profile.email}`}
          className="mt-10 inline-flex h-14 items-center gap-3 rounded-[12px] bg-signal px-7 text-[17px] font-medium text-brand transition-colors duration-300 hover:bg-white"
        >
          Email me
        </a>

        <ul className={`mt-16 grid gap-px overflow-hidden rounded-[18px] border border-white/15 bg-white/15 sm:grid-cols-2 md:mt-24 ${tiles.length === 5 ? "lg:grid-cols-5" : "lg:grid-cols-4"}`}>
          {tiles.map((t) => (
            <li key={t.label} className="bg-brand">
              <a
                href={t.href}
                {...(t.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                {...("download" in t ? { download: true } : {})}
                className="group flex h-full min-h-32 flex-col justify-between p-6 transition-colors duration-300 hover:bg-[#2b4870]"
              >
                <span className="flex items-center justify-between font-mono text-[12px] text-white/55">
                  {t.label}
                  <svg aria-hidden viewBox="0 0 12 12" className="h-3 w-3 text-signal transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                    <path d="M3 9 9 3M4 3h5v5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                  </svg>
                </span>
                <span className="mt-6 [overflow-wrap:anywhere] font-display text-lg font-medium tracking-tight md:text-xl">{t.value}</span>
              </a>
            </li>
          ))}
        </ul>

        <footer className="mt-20 flex flex-wrap justify-between gap-4 border-t border-white/15 pt-6 font-mono text-[12px] text-white/55">
          <span>© 2026 Syed Khush</span>
          <RiyadhTime />
        </footer>
      </div>
    </section>
  );
}
