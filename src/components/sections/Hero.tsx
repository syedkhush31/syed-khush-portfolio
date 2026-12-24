import { profile } from "@/data/site";
import HeroCanvas from "@/components/HeroCanvas";

export default function Hero({ hasCV }: { hasCV: boolean }) {
  return (
    <section id="home" aria-label="Introduction" className="hero-stage stage relative isolate m-2 overflow-hidden rounded-[22px] md:m-3">
      {/* Background shown before the canvas fades in, and as the no-WebGL fallback */}
      <div aria-hidden className="glow-ambient absolute inset-0" />
      <div aria-hidden className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_75%_35%,black,transparent_68%)]" />
      <HeroCanvas />
      {/* Scrims keep the type readable where the composition passes behind it */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-bg to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 hidden w-[55%] bg-gradient-to-r from-bg via-bg/70 to-transparent min-[1200px]:block" />

      <div className="hero-copy container-x pointer-events-none relative flex min-h-[calc(100svh-1rem)] flex-col md:min-h-[calc(100svh-1.5rem)] justify-end pb-10 md:pb-12">
        <div className="pointer-events-auto max-w-[46rem]">
          <p className="font-display text-[1.15rem] font-medium tracking-[-0.01em] text-accent md:text-[1.4rem]">{profile.title}</p>
          <h1 className="mt-4 font-display text-[clamp(4.5rem,20vw,11.5rem)] font-semibold leading-[0.86] tracking-[-0.06em] text-ink">
            Syed
            <br />
            Khush
          </h1>
          <p className="mt-6 flex items-center gap-3 font-mono text-[12.5px] text-ink md:text-[13px]">
            <span aria-hidden className="h-px w-8 bg-tech-soft" />
            {profile.subheadline}
          </p>
          <p className="mt-8 max-w-[40ch] text-[1.15rem] leading-snug text-ink md:text-[1.4rem]">{profile.statement}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a
              href="#analytics"
              className="inline-flex h-12 items-center rounded-[8px] bg-accent px-6 font-medium text-bg transition-colors duration-300 hover:bg-ink"
            >
              Explore My Work
            </a>
            {hasCV && (
              <a
                href={profile.cv}
                download
                className="inline-flex h-12 items-center rounded-[8px] border border-line bg-bg/60 px-6 font-medium text-ink backdrop-blur-sm transition-colors duration-300 hover:border-accent"
              >
                Download CV
              </a>
            )}
          </div>
        </div>

        <dl className="pointer-events-auto mt-16 hidden grid-cols-4 border-t border-line pt-5 font-mono text-[12px] md:grid">
          {[
            ["Status", profile.availability],
            ["Degree", "B.E. Computer Science · 2026"],
          ].map(([k, v]) => (
            <div key={k} className="py-2 pr-4">
              <dt className="text-soft">{k}</dt>
              <dd className="mt-1 text-ink">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
