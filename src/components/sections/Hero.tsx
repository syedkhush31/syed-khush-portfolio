import { profile } from "@/data/site";
import HeroCanvas from "@/components/HeroCanvas";

export default function Hero({ hasCV }: { hasCV: boolean }) {
  return (
    <section id="home" aria-label="Introduction" className="relative isolate overflow-hidden">
      {/* Background shown before the canvas fades in, and as the no-WebGL fallback */}
      <div aria-hidden className="glow-blue absolute inset-0" />
      <div aria-hidden className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_75%_35%,black,transparent_68%)]" />
      <HeroCanvas />
      {/* Scrims keep the type readable where the composition passes behind it */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-bg via-bg/80 to-transparent md:hidden" />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 hidden w-[62%] bg-gradient-to-r from-bg via-bg/70 to-transparent md:block" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-40 bg-gradient-to-t from-bg to-transparent md:block" />

      <div className="container-x pointer-events-none relative flex min-h-svh flex-col justify-end pb-8 pt-28 md:pb-12 md:pt-36">
        <div className="max-w-[46rem]">
          <p className="font-mono text-[13px] text-soft">{profile.title}</p>
          <h1 className="mt-4 font-display text-[clamp(4.25rem,19vw,10.5rem)] font-bold leading-[0.86] tracking-[-0.045em] text-ink">
            SYED
            <br />
            KHUSH
          </h1>
          <p className="mt-6 flex items-center gap-3 font-mono text-[12.5px] text-steel md:text-[13px]">
            <span aria-hidden className="h-px w-8 bg-signal" />
            {profile.subheadline}
          </p>
          <p className="mt-8 max-w-[30ch] text-[1.3rem] leading-snug text-ink md:text-[1.6rem]">{profile.statement}</p>
          <div className="pointer-events-auto mt-9 flex flex-wrap gap-3">
            <a
              href="#analytics"
              className="inline-flex h-12 items-center rounded-[10px] bg-steel px-6 font-medium text-bg transition-colors duration-300 hover:bg-ink"
            >
              Explore My Work
            </a>
            {hasCV && (
              <a
                href={profile.cv}
                download
                className="inline-flex h-12 items-center rounded-[10px] border border-line bg-bg/60 px-6 font-medium text-ink backdrop-blur-sm transition-colors duration-300 hover:border-steel"
              >
                Download CV
              </a>
            )}
          </div>
        </div>

        <dl className="mt-20 hidden grid-cols-4 border-t border-line pt-5 font-mono text-[12px] md:grid">
          {[
            ["Focus", "Data analytics · BI · Software"],
            ["Based in", profile.location],
            ["Status", profile.availability],
            ["Degree", "B.E. Computer Science, 2026"],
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
