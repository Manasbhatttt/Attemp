"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { TransitionLink } from "@/components/fx/PageTransition";
import ThemeToggle from "@/components/fx/ThemeToggle";
import { pages, profile } from "@/content";

const clock = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" });

// Live local time in Dehradun, so a recruiter in another timezone knows when a reply is likely.
function LocalTime() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const update = () => setTime(clock.format(new Date()));
    update();
    const timer = window.setInterval(update, 20_000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <span className="font-mono text-[0.65rem] tracking-[0.22em] text-paper-dim uppercase">
      Dehradun <span className="text-paper">{time ?? "--:--"}</span> IST
    </span>
  );
}

// Label that rolls up to a red copy of itself on hover.
function RollLabel({ text }: { text: string }) {
  return (
    <span className="relative block overflow-hidden">
      <span className="block transition-transform duration-300 ease-out group-hover:-translate-y-full">{text}</span>
      <span className="absolute inset-0 block translate-y-full text-blood transition-transform duration-300 ease-out group-hover:translate-y-0">
        {text}
      </span>
    </span>
  );
}

export default function Nav() {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Tuck away while reading down, return on any upward scroll.
  useMotionValueEvent(scrollY, "change", (current) => {
    const previous = scrollY.getPrevious() ?? 0;
    setHidden(current > previous && current > 200);
    setScrolled(current > 40);
  });

  return (
    <motion.header
      animate={{ y: hidden ? "-110%" : "0%" }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${scrolled ? "border-b border-paper/10 bg-night/85 backdrop-blur-md" : ""}`}
    >
      <div className="mx-auto flex h-16 max-w-[84rem] items-center justify-between px-5 md:px-10">
        <TransitionLink href="/" className="group flex items-center gap-3" aria-label={`${profile.name}, home`}>
          <span className="seal size-9 font-brush text-lg transition-transform duration-300 group-hover:-rotate-12">忍</span>
          <span className="hidden font-display text-sm tracking-wide uppercase sm:block">{profile.name}</span>
        </TransitionLink>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-8">
            {pages.map((item) => (
              <li key={item.href}>
                <TransitionLink
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className={`group flex items-baseline gap-2 font-mono text-[0.7rem] tracking-[0.2em] uppercase ${pathname === item.href ? "text-blood" : ""}`}
                >
                  <span className="font-brush text-xs tracking-normal text-blood">{item.kanji}</span>
                  <RollLabel text={item.label} />
                </TransitionLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-4 md:ml-0 lg:gap-6">
          <span className="hidden lg:block">
            <LocalTime />
          </span>
          <ThemeToggle />
        </div>

        <div className="hidden items-center lg:flex">
          <a href={`mailto:${profile.email}`} className="btn-slip !px-4 !py-2.5 !text-xs" data-cursor="Write">
            Hire me
          </a>
        </div>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger className="ml-3 grid size-10 place-items-center border border-paper/30 md:hidden" aria-label="Open menu">
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent side="right" className="border-l border-paper/15 bg-night p-8">
            <SheetTitle className="eyebrow">Contents</SheetTitle>
            <ul className="mt-6 flex flex-col gap-6">
              {pages.map((item) => (
                <li key={item.href}>
                  <TransitionLink href={item.href} onNavigate={() => setOpen(false)} className="flex items-baseline gap-4 font-display text-4xl uppercase">
                    <span className="font-brush text-lg text-blood">{item.kanji}</span>
                    {item.label}
                  </TransitionLink>
                </li>
              ))}
            </ul>
            <div className="mt-auto flex flex-col gap-4">
              <LocalTime />
              <a href={`mailto:${profile.email}`} className="btn-slip justify-center">
                Hire me
              </a>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </motion.header>
  );
}
