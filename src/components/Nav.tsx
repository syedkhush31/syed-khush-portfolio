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
          <div className="flex h-14 items-center justify-between gap-6 rounded-[14px] border border-line/80 bg-surface/85 pl-5 pr-2 shadow-[0_1px_0_rgba(32,41,54,0.04),0_14px_34px_-20px_rgba(35,59,93,0.35)] backdrop-blur-md">
            <a href="#home" className="font-display text-[15px] font-bold tracking-tight text-brand" onClick={() => setOpen(false)}>
              DATA<span className="text-signal">{"//"}</span>MIND
            </a>

            <ul className="hidden items-center gap-1 lg:flex">
              {navItems.map(({ id, label }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    aria-current={active === id ? "true" : undefined}
                    className={`relative block px-3 py-2 text-sm transition-colors ${
                      active === id ? "text-brand" : "text-muted hover:text-brand"
                    }`}
                  >
                    {label}
                    {active === id && (
                      <motion.span
                        layoutId="nav-active"
                        aria-hidden
                        className="absolute inset-x-3 -bottom-0.5 h-[2px] bg-signal"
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
                  className="hidden h-10 items-center rounded-[10px] bg-brand px-4 text-sm font-medium text-white transition-colors hover:bg-steel sm:inline-flex"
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
                className="grid h-10 w-10 place-items-center rounded-[10px] text-brand hover:bg-bg lg:hidden"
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
                    className={`flex items-center justify-between py-4 font-display text-[2.4rem] font-medium leading-none tracking-tight ${
                      active === id ? "text-brand" : "text-ink/70"
                    }`}
                  >
                    {label}
                    {active === id && <span aria-hidden className="h-2 w-2 bg-signal" />}
                  </a>
                </motion.li>
              ))}
            </ul>
            <div className="container-x mt-8 flex flex-wrap gap-3 pb-10">
              {hasCV && (
                <a href={profile.cv} download className="inline-flex h-12 items-center rounded-[10px] bg-brand px-5 font-medium text-white">
                  Download CV
                </a>
              )}
              <a href={`mailto:${profile.email}`} className="inline-flex h-12 items-center rounded-[10px] border border-brand/25 px-5 font-medium text-brand">
                Email me
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
