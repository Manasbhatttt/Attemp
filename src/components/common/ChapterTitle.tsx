"use client";

import { useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import KineticText from "@/components/fx/KineticText";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type ChapterTitleProps = {
  chapter: string;
  numeral: string;
  kanji: string;
  title: string;
  children?: ReactNode;
  // Tighter spacing for sections that must fit in one pinned viewport.
  compact?: boolean;
};

// Each chapter opens with its kanji stamped onto a block of red screentone, then the title rises letter by letter.
export default function ChapterTitle({ chapter, numeral, kanji, title, children, compact = false }: ChapterTitleProps) {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap
        .timeline({ scrollTrigger: { trigger: rootRef.current, start: "top 78%", once: true } })
        .fromTo(".ct-tone", { scaleY: 0 }, { scaleY: 1, duration: 0.55, ease: "expo.out" })
        .fromTo(
          ".ct-kanji",
          { opacity: 0, scale: 1.9, rotate: -12 },
          { opacity: 1, scale: 1, rotate: 0, duration: 0.5, ease: "expo.out" },
          "<0.1",
        )
        .to(".ct-kanji", { x: 5, duration: 0.05, repeat: 3, yoyo: true, ease: "none" })
        .fromTo(".ct-meta > *", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08 }, "<");
    },
    { scope: rootRef },
  );

  return (
    <header ref={rootRef} className={`flex items-start gap-6 md:gap-12 ${compact ? "mb-10 lg:mb-8" : "mb-16 md:mb-24"}`}>
      <div className="relative shrink-0" aria-hidden="true">
        <div className="ct-tone halftone-red absolute top-6 -left-3 h-[85%] w-[70%] origin-top opacity-60" />
        <span className={`ct-kanji relative block font-brush leading-[1.05] text-paper [writing-mode:vertical-rl] ${
            compact ? "text-[4.5rem] lg:text-[4rem]" : "text-[4.5rem] md:text-[7.5rem]"
          }`}>
          {kanji}
        </span>
      </div>
      <div className="ct-meta pt-2 md:pt-6">
        <p className="eyebrow">
          <span className="font-brush text-sm tracking-normal text-blood">第{numeral}章</span> · Chapter {chapter}
        </p>
        <h2 className={`mt-4 font-display leading-[0.95] uppercase ${compact ? "text-[clamp(2.6rem,6vw,4.5rem)]" : "text-[clamp(2.6rem,7.5vw,6.5rem)]"}`}>
          <KineticText text={title} />
        </h2>
        {children && <div className={`max-w-xl text-lg leading-relaxed text-paper-dim ${compact ? "mt-3" : "mt-6"}`}>{children}</div>}
      </div>
    </header>
  );
}
