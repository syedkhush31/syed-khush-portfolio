import { profile } from "@/data/site";
import { hasCV } from "@/lib/cv";

// Phase 1 skeleton: every section exists with its ID; content arrives in Phase 2+.
const sections = [
  { id: "about", title: "Engineering perspective. Analytical mindset.", phase: 2 },
  { id: "skills", title: "Skills network", phase: 4 },
  { id: "engineering", title: "Software engineering", phase: 4 },
  { id: "analytics", title: "From raw input to clear output.", phase: 4 },
  { id: "mis", title: "MIS & reporting", phase: 5 },
  { id: "journey", title: "Journey", phase: 5 },
  { id: "contact", title: "Let's build something meaningful.", phase: 5 },
];

export default function Home() {
  return (
    <main id="main">
      <section id="home" className="relative flex min-h-svh items-end overflow-hidden pb-[12vh] pt-32">
        <div aria-hidden className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_70%_40%,black,transparent_70%)]" />
        <div className="container-x relative">
          <p className="font-mono text-sm text-muted">{profile.headline}</p>
          <h1 className="mt-4 font-display text-[clamp(4.5rem,22vw,11rem)] font-bold leading-[0.86] tracking-[-0.045em]">
            Syed
            <br />
            Khush<span className="text-accent">.</span>
          </h1>
          <div className="mt-10 grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
            <p className="max-w-[34ch] text-xl leading-snug text-ink/85 md:text-2xl">{profile.statement}</p>
            <div className="flex flex-wrap gap-3">
              <a href="#analytics" className="inline-flex h-12 items-center rounded-[10px] bg-accent px-5 font-medium text-white transition-colors hover:bg-accent-deep">
                Explore my work
              </a>
              {hasCV && (
                <a href={profile.cv} download className="inline-flex h-12 items-center rounded-[10px] border border-line bg-surface px-5 font-medium transition-colors hover:border-ink">
                  Download CV
                </a>
              )}
            </div>
          </div>
          <p className="mt-10 font-mono text-xs text-muted">{profile.subheadline} — {profile.location}</p>
        </div>
      </section>

      {sections.map(({ id, title, phase }, i) => (
        <section key={id} id={id} aria-labelledby={`${id}-title`} className="border-t border-line py-28 md:py-40">
          <div className="container-x grid gap-6 md:grid-cols-[12rem_1fr]">
            <span className="font-mono text-sm text-muted">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h2 id={`${id}-title`} className="max-w-[18ch] font-display text-[clamp(2.25rem,5vw,4.5rem)] font-medium leading-[0.95] tracking-[-0.03em]">
                {title}
              </h2>
              <p className="mt-6 inline-block rounded-md border border-dashed border-line px-3 py-1.5 font-mono text-xs text-muted">
                Placeholder — built in Phase {phase}
              </p>
            </div>
          </div>
        </section>
      ))}

      <footer className="border-t border-line py-10">
        <div className="container-x flex flex-wrap justify-between gap-4 font-mono text-xs text-muted">
          <span>© 2026 Syed Khush</span>
          <span>{profile.location}</span>
        </div>
      </footer>
    </main>
  );
}
