"use client";

import { Fragment, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { TransitionLink } from "@/components/fx/PageTransition";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Plain words read in grotesk; the accented ones switch to a red mincho serif and get a brush underline.
const LINE: { text: string; accent?: boolean }[] = [
  { text: "I build backends that" },
  { text: "hold,", accent: true },
  { text: "interfaces that" },
  { text: "feel alive,", accent: true },
  { text: "and AI features that actually" },
  { text: "ship.", accent: true },
];

export default function Statement() {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const trigger = { trigger: ".st-text", start: "top 80%", end: "bottom 45%", scrub: true };
        gsap.fromTo(".st-word", { opacity: 0.1, y: 10 }, { opacity: 1, y: 0, stagger: 0.06, ease: "none", scrollTrigger: trigger });
        gsap.fromTo(".st-underline", { strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.3, ease: "none", scrollTrigger: trigger });
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <section ref={rootRef} className="mx-auto max-w-[84rem] px-5 py-32 text-center md:px-10 md:py-48">
      <span className="seal mx-auto mb-10 size-12 rotate-[-6deg] font-brush text-xl">志</span>
      <p className="st-text mx-auto max-w-5xl font-display text-[clamp(2rem,5vw,4.6rem)] leading-[1.12] uppercase">
        {LINE.map((chunk, chunkIndex) => (
          <Fragment key={chunkIndex}>
            {chunkIndex > 0 && " "}
            {chunk.accent ? (
              <span className="st-word relative inline-block font-serif text-[1.08em] text-blood normal-case">
                {chunk.text}
                <svg viewBox="0 0 200 20" preserveAspectRatio="none" className="absolute -bottom-1 left-0 h-3 w-full" aria-hidden="true">
                  <path
                    className="st-underline"
                    d="M3 14 C 50 4, 120 18, 197 7"
                    fill="none"
                    stroke="var(--blood)"
                    strokeWidth="4"
                    strokeLinecap="round"
                    pathLength={1}
                    strokeDasharray="1"
                    strokeDashoffset="0"
                  />
                </svg>
              </span>
            ) : (
              chunk.text.split(" ").map((word, wordIndex) => (
                <Fragment key={wordIndex}>
                  {wordIndex > 0 && " "}
                  <span className="st-word inline-block">{word}</span>
                </Fragment>
              ))
            )}
          </Fragment>
        ))}
      </p>
      <TransitionLink href="/about" className="btn-slip is-ghost mt-14" data-cursor="Read">
        More about me
      </TransitionLink>
    </section>
  );
}
