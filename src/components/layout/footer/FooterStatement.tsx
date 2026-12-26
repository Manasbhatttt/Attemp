"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Signature from "@/components/common/signature/Signature";
import { drawSignature } from "@/components/common/signature/drawSignature";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// The closing line, half heavy gothic and half red mincho, with his signature scrawled across it
// as the footer scrolls into view.
export default function FooterStatement() {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const timeline = gsap.timeline({ scrollTrigger: { trigger: root, start: "top 85%", end: "top 30%", scrub: 0.6 } });
        timeline.fromTo(".fs-line", { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.1, duration: 0.3, ease: "power3.out" }, 0);
        drawSignature(timeline, root, 0.2, 0.8);
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className="relative mx-auto w-fit text-center">
      <h2 className="font-display text-[clamp(2.6rem,7.4vw,7rem)] leading-[0.92] uppercase">
        <span className="fs-line block">
          Got a <span className="font-serif text-[1.08em] text-blood normal-case">hard</span>
        </span>
        <span className="fs-line block">
          <span className="font-serif text-[1.08em] text-blood normal-case">ticket</span>?
        </span>
      </h2>
      <Signature className="pointer-events-none absolute -top-[38%] left-[18%] w-[min(70%,30rem)] -rotate-6 text-blood" />
    </div>
  );
}
