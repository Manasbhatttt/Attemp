"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import KineticText from "@/components/fx/KineticText";
import { onIntroDone } from "@/lib/intro";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type PageHeroProps = { kanji: string; title: string; lead: string };

// Opening spread for the inner pages: a giant ghost kanji, the title thrown in letter by letter,
// and a lead line. The kanji drifts up and fades as you scroll away.
export default function PageHero({ kanji, title, lead }: PageHeroProps) {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set([".ph-lead", ".ph-rule"], { autoAlpha: 0 });
        const stop = onIntroDone(() => {
          gsap
            .timeline({ delay: 0.5 })
            .fromTo(".ph-kanji", { scale: 1.25, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.2, ease: "expo.out" }, 0)
            .fromTo(".ph-rule", { scaleX: 0, autoAlpha: 1 }, { scaleX: 1, duration: 0.8, ease: "power3.inOut" }, 0.3)
            .fromTo(".ph-lead", { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, ease: "power3.out" }, 0.55);
        });
        gsap.to(".ph-kanji", {
          yPercent: -25,
          opacity: 0.2,
          ease: "none",
          scrollTrigger: { trigger: rootRef.current, start: "top top", end: "bottom top", scrub: true },
        });
        return stop;
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <section ref={rootRef} className="relative isolate flex min-h-[78svh] items-end overflow-hidden pt-32 pb-16 md:pb-24">
      <span
        className="ph-kanji pointer-events-none absolute -top-[6%] right-[-4%] -z-10 font-brush text-[clamp(16rem,42vw,40rem)] leading-none text-paper/[0.06]"
        aria-hidden="true"
      >
        {kanji}
      </span>
      <div className="mx-auto w-full max-w-[84rem] px-5 md:px-10">
        <h1 className="font-display text-[clamp(3.6rem,13vw,12rem)] leading-[0.86] uppercase">
          <KineticText text={title} start="intro" delay={0.45} />
        </h1>
        <div className="ph-rule mt-8 h-px w-full origin-left bg-blood" />
        <p className="ph-lead mt-8 max-w-2xl font-serif text-2xl leading-snug md:text-3xl">{lead}</p>
      </div>
    </section>
  );
}
