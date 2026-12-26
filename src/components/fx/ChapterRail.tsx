"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { getLenis } from "@/components/providers/SmoothScroll";
import { nav } from "@/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Fixed chapter index on the right edge: kanji numerals, the active chapter, and overall reading progress.
export default function ChapterRail() {
  const fillRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);

  useGSAP(() => {
    nav.forEach((item, index) => {
      ScrollTrigger.create({
        trigger: item.href,
        start: "top center",
        end: "bottom center",
        onToggle: (self) => {
          if (self.isActive) setActive(index);
          else if (index === 0 && self.direction < 0) setActive(-1);
        },
      });
    });
    gsap.fromTo(fillRef.current, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: true } });
  });

  const jump = (href: string) => {
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(href, { offset: -40, duration: 1.4 });
    else document.querySelector(href)?.scrollIntoView();
  };

  return (
    // Stays out of the way on the cover and fades in once the first chapter starts.
    <nav
      aria-label="Chapters"
      className={`fixed top-1/2 right-5 z-30 hidden -translate-y-1/2 items-stretch gap-4 transition-opacity duration-500 lg:flex ${
        active < 0 ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <ol className="flex flex-col items-end gap-4">
        {nav.map((item, index) => {
          const isActive = index === active;
          return (
            <li key={item.href}>
              <button type="button" onClick={() => jump(item.href)} className="group flex items-center gap-3" aria-current={isActive ? "true" : undefined}>
                <span
                  className={`translate-x-2 font-mono text-[0.62rem] tracking-[0.25em] uppercase opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 ${
                    isActive ? "text-paper" : "text-paper-dim"
                  }`}
                >
                  {item.label}
                </span>
                <span className={`h-px transition-all duration-300 ${isActive ? "w-8 bg-blood" : "w-3 bg-paper-dim group-hover:w-6"}`} />
                <span className={`font-brush text-sm transition-colors ${isActive ? "text-blood" : "text-paper-dim"}`}>{item.numeral}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="w-px bg-paper/10">
        <div ref={fillRef} className="h-full w-px origin-top bg-blood" />
      </div>
    </nav>
  );
}
