"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/*
 * Featured projects as a pinned horizontal reel (lg and up): vertical scroll drives the track sideways and
 * panels curve away in perspective as they leave the centre. Below lg, or with reduced motion, the panels
 * simply stack, so content never depends on the effect.
 */
export default function ProjectReel({ children, count }: { children: ReactNode; count: number }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const el = root.current!, tr = track.current!;
      el.dataset.reel = "on";
      const panels = [...tr.querySelectorAll<HTMLElement>("[data-panel]")];
      const dist = () => tr.scrollWidth - window.innerWidth;

      const curve = () => {
        const mid = window.innerWidth / 2;
        for (const p of panels) {
          const b = p.getBoundingClientRect();
          const off = gsap.utils.clamp(-1, 1, (b.left + b.width / 2 - mid) / window.innerWidth);
          gsap.set(p, { rotateY: off * -22, z: -Math.abs(off) * 160, opacity: 1 - Math.abs(off) * 0.45 });
        }
      };

      const tween = gsap.to(tr, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => "+=" + dist(),
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority: 1,
          onUpdate: (s) => {
            curve();
            bar.current?.style.setProperty("transform", `scaleX(${s.progress})`);
          },
          onRefresh: curve,
        },
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        gsap.set([tr, ...panels], { clearProps: "all" });
        delete el.dataset.reel;
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className="group/reel relative mt-16 overflow-x-clip md:mt-24 data-[reel=on]:mt-10 data-[reel=on]:flex data-[reel=on]:h-svh data-[reel=on]:flex-col data-[reel=on]:justify-center">
      <div className="hidden items-center justify-between font-mono text-[12px] text-soft container-x group-data-[reel=on]/reel:flex">
        <span>Featured analytics · {count} projects</span>
        <span className="relative block h-px w-40 bg-line">
          <span ref={bar} className="absolute inset-0 origin-left scale-x-0 bg-accent" />
        </span>
      </div>
      <div className="[perspective:1800px] group-data-[reel=on]/reel:mt-8">
        <div
          ref={track}
          className="mx-auto flex max-w-[88rem] flex-col gap-8 px-[clamp(1.25rem,4vw,3.5rem)] [transform-style:preserve-3d] group-data-[reel=on]/reel:w-max group-data-[reel=on]/reel:max-w-none group-data-[reel=on]/reel:flex-row group-data-[reel=on]/reel:gap-8 group-data-[reel=on]/reel:px-[calc((100vw-min(80vw,1080px))/2)]"
        >
          {children}
        </div>
      </div>
    </div>
  );
}
