import { heroTech, profile } from "@/data/site";
import { logoPaths } from "@/data/logos";
import HeroCanvas from "@/components/HeroCanvas";

export default function Hero({ hasCV }: { hasCV: boolean }) {
  return (
    <section id="home" aria-label="Introduction" className="daylight relative isolate overflow-hidden">
      <div className="container-x relative z-10 pt-32 text-center md:pt-40">
        <p className="mx-auto inline-flex h-9 items-center gap-2.5 whitespace-nowrap rounded-full border border-white bg-white/70 px-4 text-[12.5px] sm:text-[13.5px] font-medium text-soft shadow-[0_4px_20px_-8px_rgba(16,24,40,0.15)] backdrop-blur">
          <span aria-hidden className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          {profile.availability}
          <span className="hidden sm:inline">· Riyadh</span>
        </p>

        <h1 className="mt-7 font-display text-[clamp(2.9rem,13vw,9.5rem)] font-extrabold leading-[0.9] tracking-[-0.055em] text-ink">
          Syed Khush
        </h1>
        <p className="mx-auto mt-5 max-w-[30ch] font-display text-[clamp(1.25rem,2.4vw,1.9rem)] font-semibold leading-tight tracking-[-0.02em] text-accent">
          {profile.title}
        </p>
        <p className="mx-auto mt-5 max-w-[52ch] text-[1.05rem] leading-relaxed text-soft md:text-lg">{profile.statement}</p>

        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <a
            href="#analytics"
            className="inline-flex h-12 items-center rounded-full bg-accent px-7 font-medium text-bg shadow-[0_10px_24px_-10px_rgba(59,78,232,0.7)] transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-ink"
          >
            Explore my work
          </a>
          {hasCV ? (
            <a
              href={profile.cv}
              download
              className="inline-flex h-12 items-center rounded-full border border-line bg-white/80 px-7 font-medium text-ink backdrop-blur transition-colors duration-300 hover:border-ink"
            >
              Download CV
            </a>
          ) : (
            <a
              href="#contact"
              className="inline-flex h-12 items-center rounded-full border border-line bg-white/80 px-7 font-medium text-ink backdrop-blur transition-colors duration-300 hover:border-ink"
            >
              Get in touch
            </a>
          )}
        </div>
      </div>

      {/* The 3D dashboard, faded into the page at top and bottom */}
      <div className="relative -mt-10 h-[clamp(320px,56svh,440px)] md:h-[min(62svh,620px)] md:min-h-[340px] [mask-image:linear-gradient(to_bottom,transparent,black_22%,black_78%,transparent)] md:-mt-16">
        <HeroCanvas />

        <figure className="float-slow absolute left-[6%] top-[34%] hidden w-60 rounded-2xl border border-white bg-white/80 p-4 text-left shadow-[0_18px_40px_-18px_rgba(16,24,40,0.25)] backdrop-blur-md xl:block 2xl:left-[12%]">
          <p className="font-display text-4xl font-extrabold tracking-[-0.04em] text-accent">77%</p>
          <figcaption className="mt-1.5 text-[13.5px] leading-snug text-soft">
            of revenue from Makkah, Riyadh and the Eastern Province
            <span className="mt-2 block text-[12px] text-muted">Saudi beverage sales · synthetic data</span>
          </figcaption>
        </figure>
        <figure className="float-slower absolute right-[6%] top-[46%] hidden w-60 rounded-2xl border border-white bg-white/80 p-4 text-left shadow-[0_18px_40px_-18px_rgba(16,24,40,0.25)] backdrop-blur-md xl:block 2xl:right-[12%]">
          <p className="font-display text-4xl font-extrabold tracking-[-0.04em] text-tech">8.1%</p>
          <figcaption className="mt-1.5 text-[13.5px] leading-snug text-soft">
            of orders arrived late, and ratings fell from 4.29 to about 1.7 stars
            <span className="mt-2 block text-[12px] text-muted">E-commerce delivery · ~99,000 orders</span>
          </figcaption>
        </figure>
      </div>

      <p className="relative z-10 -mt-6 mb-8 hidden text-center text-[12.5px] font-medium text-muted [@media(pointer:coarse)]:block">
        Tap to separate the layers, swipe sideways to turn
      </p>
      <div className="container-x relative z-10 pb-16 md:pb-24">
        <p className="text-center text-[13px] font-medium text-muted">Tools I work with every day</p>
        <ul className="mx-auto mt-5 flex max-w-5xl flex-wrap justify-center gap-2.5">
          {heroTech.map((t) => {
            const mark = "logo" in t ? logoPaths[t.logo] : null;
            return (
              <li key={t.name}>
                <a
                  href={`#skill-${t.skill}`}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white px-3.5 text-[13.5px] font-medium text-ink transition-colors duration-300 hover:border-accent/40 hover:text-accent"
                >
                  {mark ? (
                    <svg aria-hidden viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill={mark.hex}>
                      <path d={mark.path} />
                    </svg>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={"src" in t ? t.src : ""} alt="" className="h-[18px] w-[18px]" />
                  )}
                  {t.name}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
