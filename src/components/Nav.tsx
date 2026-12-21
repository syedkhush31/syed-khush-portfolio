"use client";

import { useEffect, useState } from "react";
import { navItems, profile } from "@/data/site";

export default function Nav({ hasCV }: { hasCV: boolean }) {
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState<string>("home");
  const [open, setOpen] = useState(false);

  // Hide on scroll down, show on scroll up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > last && y > 120);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Active-section indicator.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    navItems.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  // Lock scroll + Escape to close the mobile menu.
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-transform duration-500 ease-out-expo ${
        hidden && !open ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <nav aria-label="Primary" className="container-x pt-3">
        <div className="flex h-14 items-center justify-between gap-6 rounded-[14px] border border-line/80 bg-surface/80 pl-5 pr-2 shadow-[0_1px_0_rgba(21,26,35,0.04),0_12px_32px_-18px_rgba(21,26,35,0.25)] backdrop-blur-md">
          <a href="#home" className="font-display text-[15px] font-bold tracking-tight">
            DATA<span className="text-accent">{"//"}</span>MIND
          </a>

          <ul className="hidden items-center gap-1 lg:flex">
            {navItems.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={active === id ? "true" : undefined}
                  className={`relative px-3 py-2 text-sm transition-colors ${
                    active === id ? "text-ink" : "text-muted hover:text-ink"
                  }`}
                >
                  {label}
                  <span
                    aria-hidden
                    className={`absolute inset-x-3 -bottom-0.5 h-px origin-left bg-accent transition-transform duration-500 ease-out-expo ${
                      active === id ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            {hasCV && (
              <a
                href={profile.cv}
                download
                className="hidden h-10 items-center rounded-[10px] bg-ink px-4 text-sm font-medium text-white transition-colors hover:bg-accent-deep sm:inline-flex"
              >
                Download CV
              </a>
            )}
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="grid h-10 w-10 place-items-center rounded-[10px] text-ink hover:bg-surface-2 lg:hidden"
            >
              <span className="relative block h-3 w-5">
                <span className={`absolute left-0 top-0 h-px w-5 bg-current transition-transform duration-300 ${open ? "translate-y-1.5 rotate-45" : ""}`} />
                <span className={`absolute bottom-0 left-0 h-px w-5 bg-current transition-transform duration-300 ${open ? "-translate-y-1.5 -rotate-45" : ""}`} />
              </span>
            </button>
          </div>
        </div>
      </nav>
    </header>

      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-0 z-40 overflow-y-auto bg-bg/95 pt-24 backdrop-blur-lg lg:hidden"
      >
        <ul className="container-x flex flex-col">
          {navItems.map(({ id, label }, i) => (
            <li key={id} className="border-b border-line">
              <a
                href={`#${id}`}
                onClick={() => setOpen(false)}
                className={`flex items-baseline gap-4 py-4 font-display text-4xl font-medium tracking-tight ${
                  active === id ? "text-accent" : "text-ink"
                }`}
              >
                <span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
                {label}
              </a>
            </li>
          ))}
        </ul>
        {hasCV && (
          <div className="container-x mt-8">
            <a href={profile.cv} download className="inline-flex h-12 items-center rounded-[10px] bg-ink px-5 text-white">
              Download CV
            </a>
          </div>
        )}
      </div>
    </>
  );
}
