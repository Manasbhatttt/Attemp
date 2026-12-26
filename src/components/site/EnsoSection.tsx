"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { profile } from "@/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// An ensō, the Zen brush circle, drawn in one stroke as you scroll, around a framed portrait,
// while two lines of type slide past behind it in opposite directions.
export default function EnsoSection() {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const timeline = gsap.timeline({
          scrollTrigger: { trigger: rootRef.current, start: "top top", end: "+=140%", pin: true, scrub: 0.8 },
        });
        timeline
          .fromTo(".enso-line-a", { xPercent: 0 }, { xPercent: -35, ease: "none" }, 0)
          .fromTo(".enso-line-b", { xPercent: -35 }, { xPercent: 0, ease: "none" }, 0)
          .fromTo(".enso-frame", { clipPath: "inset(30% 30% 30% 30%)", scale: 0.9 }, { clipPath: "inset(0% 0% 0% 0%)", scale: 1, ease: "power2.out", duration: 0.45 }, 0)
          .fromTo(".enso-photo", { scale: 1.35 }, { scale: 1, ease: "none" }, 0)
          .fromTo(".enso-stroke", { strokeDashoffset: 1 }, { strokeDashoffset: 0.04, ease: "power1.inOut", duration: 0.8 }, 0.1)
          .fromTo(".enso-seal", { scale: 0, rotate: -30 }, { scale: 1, rotate: -8, ease: "back.out(2)", duration: 0.15 }, 0.85);
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <section ref={rootRef} className="relative grid h-svh min-h-[620px] place-items-center overflow-hidden" aria-label="Introduction">
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-center gap-2" aria-hidden="true">
        <p className="enso-line-a font-display text-[clamp(4rem,12vw,11rem)] leading-none whitespace-nowrap uppercase">
          Backend · Frontend · Applied AI · Backend · Frontend ·
        </p>
        <p className="enso-line-b font-serif text-[clamp(4rem,12vw,11rem)] leading-none whitespace-nowrap text-blood">
          forged in production, tempered by bugs, forged in production ·
        </p>
      </div>

      <div className="relative aspect-[4/5] w-[min(62vw,340px)] md:w-[min(30vw,380px)]">
        <div className="enso-frame absolute inset-0 overflow-hidden bg-night-2">
          <Image src="/images/manas.jpg" alt={`${profile.name} portrait`} fill sizes="380px" className="enso-photo object-cover object-top grayscale contrast-125" />
          <div className="halftone absolute inset-0 mix-blend-overlay" />
        </div>

        {/* The brush circle overshoots the frame and stops just short of closing, as an ensō does. */}
        <svg viewBox="0 0 200 200" className="pointer-events-none absolute -inset-[30%] size-[160%] -rotate-[70deg]" aria-hidden="true">
          <defs>
            <filter id="brush-edge">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
              <feDisplacementMap in="SourceGraphic" scale="3.2" />
            </filter>
          </defs>
          <circle
            className="enso-stroke"
            cx="100"
            cy="100"
            r="84"
            fill="none"
            stroke="var(--blood)"
            strokeWidth="9"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset="0.04"
            filter="url(#brush-edge)"
          />
        </svg>
        <span className="enso-seal seal absolute -right-6 -bottom-6 size-14 rotate-[-8deg] font-brush text-2xl md:-right-10 md:-bottom-8 md:size-16">
          鍛
        </span>
      </div>
    </section>
  );
}
