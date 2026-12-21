import type { ReactNode } from "react";

/** Section heading: a small mono marker with an orange tick, then a large display headline. */
export function SectionHead({
  id,
  marker,
  title,
  intro,
  tone = "light",
}: {
  id: string;
  marker: string;
  title: ReactNode;
  intro?: ReactNode;
  tone?: "light" | "dark";
}) {
  const dark = tone === "dark";
  return (
    <header className="grid gap-6 md:grid-cols-12 md:gap-8">
      <p className={`flex items-center gap-3 font-mono text-[13px] md:col-span-3 md:pt-3 ${dark ? "text-white/60" : "text-muted"}`}>
        <span aria-hidden className="h-[7px] w-[7px] bg-signal" />
        {marker}
      </p>
      <div className="md:col-span-9">
        <h2
          id={`${id}-title`}
          className={`max-w-[20ch] font-display text-[clamp(2.4rem,5.6vw,5rem)] font-medium leading-[0.95] tracking-[-0.035em] ${
            dark ? "text-white" : "text-brand"
          }`}
        >
          {title}
        </h2>
        {intro && (
          <p className={`mt-6 max-w-[58ch] text-lg leading-relaxed md:text-xl ${dark ? "text-white/70" : "text-muted"}`}>{intro}</p>
        )}
      </div>
    </header>
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex h-7 items-center rounded-[6px] border border-line bg-surface px-2.5 font-mono text-[12px] text-ink/80">
      {children}
    </span>
  );
}

export function ExternalLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`group inline-flex items-center gap-2 font-medium text-brand underline decoration-line decoration-1 underline-offset-[6px] transition-colors hover:text-steel hover:decoration-steel ${className}`}
    >
      {children}
      <svg aria-hidden viewBox="0 0 12 12" className="h-3 w-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
        <path d="M3 9 9 3M4 3h5v5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      </svg>
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
