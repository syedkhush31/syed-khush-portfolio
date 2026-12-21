import { profile } from "@/data/site";

export default function Hero({ hasCV }: { hasCV: boolean }) {
  return (
    <section id="home" aria-label="Introduction" className="relative overflow-hidden pt-28 md:pt-36">
      <div aria-hidden className="glow-blue absolute inset-0" />
      <div aria-hidden className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_75%_35%,black,transparent_68%)]" />

      <div className="container-x relative flex min-h-[calc(100svh-7rem)] flex-col justify-end pb-10 md:min-h-[calc(100svh-9rem)] md:pb-14">
        <p className="font-mono text-[13px] text-soft">{profile.headline}</p>
        <h1 className="mt-5 font-display text-[clamp(4.5rem,21vw,12.5rem)] font-bold leading-[0.84] tracking-[-0.05em] text-ink">
          Syed
          <br />
          Khush<span className="text-signal">.</span>
        </h1>

        <div className="mt-10 grid gap-10 md:mt-14 md:grid-cols-12 md:items-end">
          <p className="max-w-[30ch] text-[1.35rem] leading-snug text-ink md:col-span-6 md:text-[1.7rem]">{profile.statement}</p>
          <div className="flex flex-wrap gap-3 md:col-span-6 md:justify-end">
            <a
              href="#analytics"
              className="inline-flex h-12 items-center rounded-[10px] bg-steel px-6 font-medium text-bg transition-colors duration-300 hover:bg-ink"
            >
              Explore my work
            </a>
            {hasCV && (
              <a
                href={profile.cv}
                download
                className="inline-flex h-12 items-center rounded-[10px] border border-line bg-surface/60 px-6 font-medium text-ink transition-colors duration-300 hover:border-steel"
              >
                Download CV
              </a>
            )}
          </div>
        </div>

        <dl className="mt-14 grid grid-cols-2 border-t border-line pt-5 font-mono text-[12px] md:mt-20 md:grid-cols-4">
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
