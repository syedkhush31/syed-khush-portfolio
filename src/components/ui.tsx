import type { ReactNode } from "react";

/** Section heading: a small accent pill naming the section, then a large display headline and an optional intro. */
export function SectionHead({
  id,
  marker,
  title,
  intro,
}: {
  id: string;
  marker: string;
  title: ReactNode;
  intro?: ReactNode;
}) {
  return (
    <header className="max-w-4xl">
      <p className="inline-flex h-8 items-center gap-2 rounded-full border border-accent/20 bg-accent/[0.06] px-3.5 text-[13px] font-medium text-accent">
        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" />
        {marker}
      </p>
      <h2
        id={`${id}-title`}
        className="mt-6 text-balance font-display text-[clamp(2.3rem,5vw,4.25rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-ink"
      >
        {title}
      </h2>
      {intro && <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-soft md:text-xl">{intro}</p>}
    </header>
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex h-7 items-center rounded-full border border-line bg-surface-2 px-3 text-[12.5px] font-medium text-soft">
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
      className={`group inline-flex items-center gap-2 font-medium text-ink underline decoration-soft/40 decoration-1 underline-offset-[6px] transition-colors hover:text-accent hover:decoration-accent ${className}`}
    >
      {children}
      <svg aria-hidden viewBox="0 0 12 12" className="h-3 w-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
        <path d="M3 9 9 3M4 3h5v5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      </svg>
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
