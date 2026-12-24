import { heroTech } from "@/data/site";

/** The toolchain as a slow marquee under the hero. CSS-only; stops for reduced motion and on hover. */
export default function Ticker() {
  const names = heroTech.map((t) => t.name);
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {names.map((n) => (
        <li key={n} className="flex items-center whitespace-nowrap">
          <span className="px-6 font-display text-[clamp(1.6rem,3.6vw,2.9rem)] font-semibold tracking-[-0.04em] text-soft/70 transition-colors duration-300 hover:text-ink md:px-9">
            {n}
          </span>
          <span aria-hidden className="h-2 w-2 bg-accent" />
        </li>
      ))}
    </ul>
  );

  return (
    <div
      aria-label="Tools I work with"
      className="group relative overflow-hidden border-y border-line bg-bg py-5 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)] md:py-7"
    >
      <div className="ticker flex w-max group-hover:[animation-play-state:paused] motion-reduce:animate-none">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
