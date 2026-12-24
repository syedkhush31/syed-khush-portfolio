"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { navItems, profile } from "@/data/site";

export default function Nav({ hasCV }: { hasCV: boolean }) {
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState<string>("home");
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();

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
    // The menu is phone/tablet only: if the screen widens to desktop (e.g. an iPad rotates), close it.
    const wide = matchMedia("(min-width: 1024px)");
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-transform duration-500 ease-out-expo ${
          hidden && !open ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        <nav aria-label="Primary" className="container-x pt-4">
          <div className="flex h-14 items-center justify-between gap-6 rounded-full border border-white/70 bg-white/70 pl-6 pr-2 shadow-[0_8px_32px_-12px_rgba(16,24,40,0.18)] backdrop-blur-xl">
            <a href="#home" className="-my-2 py-2.5 font-display text-[16px] font-extrabold tracking-[-0.02em] text-ink" onClick={() => setOpen(false)}>
              Syed Khush
            </a>

            <ul className="hidden items-center gap-1 lg:flex">
              {navItems.map(({ id, label }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    aria-current={active === id ? "true" : undefined}
                    className={`relative z-0 block rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                      active === id ? "text-accent" : "text-soft hover:text-ink"
                    }`}
                  >
                    {label}
                    {active === id && (
                      <motion.span
                        layoutId="nav-active"
                        aria-hidden
                        className="absolute inset-0 -z-10 rounded-full bg-accent/10"
                        transition={{ type: "spring", stiffness: 380, damping: 34 }}
                      />
                    )}
                  </a>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-2">
              {hasCV && (
                <a
                  href={profile.cv}
                  download
                  className="hidden h-10 items-center rounded-full bg-ink px-5 text-sm font-medium text-bg transition-colors hover:bg-accent sm:inline-flex"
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
                className="grid h-10 w-10 place-items-center rounded-full text-ink hover:bg-surface-2 lg:hidden"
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

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.25 }}
            className="fixed inset-0 z-40 overflow-y-auto bg-bg pt-24 lg:hidden"
          >
            <ul className="container-x flex flex-col">
              {navItems.map(({ id, label }, i) => (
                <motion.li
                  key={id}
                  className="border-b border-line"
                  initial={reduce ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.04 * i, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                >
                  <a
                    href={`#${id}`}
                    onClick={() => setOpen(false)}
                    className={`flex items-center justify-between py-4 font-display text-[2.4rem] font-extrabold leading-none tracking-[-0.03em] ${
                      active === id ? "text-ink" : "text-soft"
                    }`}
                  >
                    {label}
                    {active === id && <span aria-hidden className="h-2 w-2 bg-accent" />}
                  </a>
                </motion.li>
              ))}
            </ul>
            <div className="container-x mt-8 flex flex-wrap gap-3 pb-10">
              {hasCV && (
                <a href={profile.cv} download className="inline-flex h-12 items-center rounded-[8px] bg-accent px-5 font-medium text-bg">
                  Download CV
                </a>
              )}
              <a href={`mailto:${profile.email}`} className="inline-flex h-12 items-center rounded-[8px] border border-line px-5 font-medium text-ink">
                Email me
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
