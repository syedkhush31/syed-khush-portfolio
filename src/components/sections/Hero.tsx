import { profile } from "@/data/site";

export default function Hero({ hasCV }: { hasCV: boolean }) {
  return (
    <section id="home" aria-label="Introduction" className="relative overflow-hidden pt-28 md:pt-36">
      <div aria-hidden className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_75%_35%,black,transparent_68%)]" />
      {/* Quiet data-stream motif: steel rule with an orange read-head */}
      <div aria-hidden className="absolute right-[6%] top-28 hidden h-[60%] w-px bg-gradient-to-b from-transparent via-steel/40 to-transparent lg:block">
        <span className="absolute left-1/2 top-[38%] h-2 w-2 -translate-x-1/2 bg-signal" />
      </div>

      <div className="container-x relative flex min-h-[calc(100svh-7rem)] flex-col justify-end pb-10 md:min-h-[calc(100svh-9rem)] md:pb-14">
        <p className="font-mono text-[13px] text-muted">{profile.headline}</p>
        <h1 className="mt-5 font-display text-[clamp(4.5rem,21vw,12.5rem)] font-bold leading-[0.84] tracking-[-0.05em] text-brand">
          Syed
          <br />
          Khush<span className="text-signal">.</span>
        </h1>

        <div className="mt-10 grid gap-10 md:mt-14 md:grid-cols-12 md:items-end">
          <p className="max-w-[30ch] text-[1.35rem] leading-snug text-ink md:col-span-6 md:text-[1.7rem]">{profile.statement}</p>
          <div className="flex flex-wrap gap-3 md:col-span-6 md:justify-end">
            <a
              href="#analytics"
              className="inline-flex h-12 items-center rounded-[10px] bg-brand px-6 font-medium text-white transition-colors duration-300 hover:bg-steel"
            >
              Explore my work
            </a>
            {hasCV && (
              <a
                href={profile.cv}
                download
                className="inline-flex h-12 items-center rounded-[10px] border border-brand/25 bg-surface px-6 font-medium text-brand transition-colors duration-300 hover:border-brand"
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
              <dt className="text-muted">{k}</dt>
              <dd className="mt-1 text-ink">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
