"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Signature from "@/components/common/signature/Signature";
import { drawSignature } from "@/components/common/signature/drawSignature";
import { profile } from "@/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// A framed portrait opens up while two lines of type slide past behind it, then Manas's own
// signature writes itself across the print, stroke by stroke, as you scroll.
export default function SignatureSection() {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const timeline = gsap.timeline({
          scrollTrigger: { trigger: rootRef.current, start: "top top", end: "+=160%", pin: true, scrub: 0.8 },
        });
        timeline
          .fromTo(".sg-line-a", { xPercent: 0 }, { xPercent: -35, ease: "none", duration: 1 }, 0)
          .fromTo(".sg-line-b", { xPercent: -35 }, { xPercent: 0, ease: "none", duration: 1 }, 0)
          // The window opens and the zoom settles around his head, so the face is never what gets cropped.
          .fromTo(".sg-frame", { clipPath: "inset(30% 28% 22% 28%)", scale: 0.9 }, { clipPath: "inset(0% 0% 0% 0%)", scale: 1, ease: "power2.out", duration: 0.4 }, 0)
          .fromTo(".sg-photo", { scale: 1.2, transformOrigin: "50% 56%" }, { scale: 1, ease: "none", duration: 1 }, 0);

        const written = drawSignature(timeline, rootRef.current!, 0.3, 0.55);
        timeline.fromTo(".sg-seal", { scale: 0, rotate: -30 }, { scale: 1, rotate: -8, ease: "back.out(2)", duration: 0.1 }, written);
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <section ref={rootRef} className="relative grid h-svh min-h-[620px] place-items-center overflow-hidden" aria-label="Introduction">
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-center gap-2" aria-hidden="true">
        <p className="sg-line-a font-display text-[clamp(4rem,12vw,11rem)] leading-none whitespace-nowrap uppercase">
          Backend · Frontend · Applied AI · Backend · Frontend ·
        </p>
        <p className="sg-line-b font-serif text-[clamp(4rem,12vw,11rem)] leading-none whitespace-nowrap text-paper-dim/40">
          forged in production, tempered by bugs, forged in production ·
        </p>
      </div>

      <div className="relative aspect-[4/5] w-[min(62vw,340px)] md:w-[min(30vw,380px)]">
        <div className="sg-frame absolute inset-0 overflow-hidden bg-night-2">
          <Image src="/images/manas-jacket-top.jpg" alt={`${profile.name} portrait`} fill sizes="380px" className="sg-photo object-cover object-[50%_50%] grayscale contrast-110" />
          <div className="halftone absolute inset-0 mix-blend-overlay" />
        </div>

        {/* Signed across the bottom of the print and past its edges, like an autograph. */}
        <Signature className="pointer-events-none absolute -left-[38%] -bottom-[16%] w-[176%] -rotate-6 text-blood [filter:drop-shadow(0_2px_0_rgb(0_0_0/0.35))]" />
        <span className="sg-seal seal absolute -top-6 -right-6 size-14 rotate-[-8deg] font-brush text-2xl md:-top-8 md:-right-10 md:size-16">
          鍛
        </span>
      </div>
    </section>
  );
}
