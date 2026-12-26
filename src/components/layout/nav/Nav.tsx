"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { TransitionLink } from "@/components/fx/PageTransition";
import ThemeToggle from "@/components/fx/ThemeToggle";
import MobileMenu from "@/components/layout/nav/MobileMenu";
import RollLabel from "@/components/layout/nav/RollLabel";
import ScrollRod from "@/components/layout/nav/ScrollRod";
import { pages, profile } from "@/content";

const CHAPTER_NUMERALS = ["一", "二", "三", "四", "五", "六"];
const UNROLL = { duration: 0.5, ease: [0.7, 0, 0.2, 1] } as const;

// The navigation is a rolled-up scroll (makimono) floating at the top: closed it names the chapter
// you are reading; hover or click unrolls the paper sideways to reveal the other chapters.
// On phones, tapping it opens the full-screen contents sheet instead.
export default function Nav() {
  const pathname = usePathname();
  const [unrolled, setUnrolled] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const currentIndex = Math.max(0, pages.findIndex((page) => page.href === pathname));
  const current = pages[currentIndex];

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setUnrolled(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggle = (event: React.MouseEvent) => {
    if (!window.matchMedia("(min-width: 768px)").matches) return setSheetOpen(true);
    // A mouse has already unrolled it on hover, so a click must not roll it straight back up.
    const pointerType = (event.nativeEvent as PointerEvent).pointerType;
    if (pointerType === "mouse") setUnrolled(true);
    else setUnrolled((open) => !open);
  };
  const hover = (open: boolean) => (event: React.PointerEvent) => {
    if (event.pointerType === "mouse") setUnrolled(open);
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-40 flex justify-center px-4 md:top-5">
      <div className="pointer-events-auto flex items-stretch" onPointerEnter={hover(true)} onPointerLeave={hover(false)}>
        <ScrollRod />
        <div className="flex h-12 items-center bg-paper pr-1.5 pl-2 text-night shadow-[0_10px_0_-4px_rgb(0_0_0/0.35)]">
          <TransitionLink href="/" aria-label={`${profile.name}, home`} className="seal size-8 shrink-0 font-brush text-base transition-transform duration-300 hover:-rotate-12">
            忍
          </TransitionLink>

          <button
            type="button"
            onClick={toggle}
            aria-expanded={unrolled || sheetOpen}
            aria-controls="scroll-contents"
            className="flex h-full items-center gap-2.5 px-3 font-mono text-[0.62rem] tracking-[0.2em] uppercase"
          >
            <span className="font-brush text-sm tracking-normal text-blood">第{CHAPTER_NUMERALS[currentIndex]}話</span>
            <span>{current.label}</span>
            <svg viewBox="0 0 10 10" className={`size-2.5 transition-transform duration-500 ${unrolled ? "rotate-180" : ""}`} aria-hidden="true">
              <path d="M3 1 L7 5 L3 9" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </button>

          <AnimatePresence initial={false}>
            {unrolled && (
              <motion.nav
                id="scroll-contents"
                aria-label="Chapters"
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: "auto", opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={UNROLL}
                className="hidden h-full overflow-hidden md:block"
              >
                <ul className="flex h-full items-center gap-6 border-l border-night/15 px-5 whitespace-nowrap">
                  {pages.map((page, index) => (
                    <li key={page.href}>
                      <TransitionLink
                        href={page.href}
                        onNavigate={() => setUnrolled(false)}
                        aria-current={pathname === page.href ? "page" : undefined}
                        className={`group flex flex-col items-center gap-1 leading-none ${pathname === page.href ? "text-blood" : ""}`}
                      >
                        <span className="font-brush text-[0.7rem] text-blood">
                          {CHAPTER_NUMERALS[index]} · {page.kanji}
                        </span>
                        <span className="font-mono text-[0.62rem] tracking-[0.2em] uppercase">
                          <RollLabel text={page.label} />
                        </span>
                      </TransitionLink>
                    </li>
                  ))}
                  <li className="border-l border-night/15 pl-4">
                    <ThemeToggle />
                  </li>
                </ul>
              </motion.nav>
            )}
          </AnimatePresence>

          {/* A red hanko stamp: the one action that is always within reach. */}
          <a
            href="#contact"
            className="ml-1 hidden h-9 items-center bg-blood px-3.5 font-display text-[0.7rem] tracking-wide text-paper transition-transform duration-300 hover:-rotate-3 sm:flex"
            data-cursor="Talk"
          >
            Let&apos;s talk
          </a>
        </div>
        <ScrollRod />
      </div>

      <MobileMenu open={sheetOpen} onOpenChange={setSheetOpen} pathname={pathname} />
    </header>
  );
}
