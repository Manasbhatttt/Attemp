"use client";

import { Fragment, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { onIntroDone } from "@/lib/intro";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type KineticTextProps = {
  text: string;
  className?: string;
  letterClassName?: string;
  // "intro" waits for the opening curtain; "view" plays when scrolled into view.
  start?: "intro" | "view";
  delay?: number;
};

// Letters rise out of a mask on entrance, then hop and flash red whenever the cursor touches them.
export default function KineticText({ text, className, letterClassName, start = "view", delay = 0 }: KineticTextProps) {
  const rootRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const letters = root.querySelectorAll("[data-letter]");
      const masks = root.querySelectorAll("[data-mask]");

      // Deterministic tilt per letter so the entrance looks hand-thrown but repeats identically.
      gsap.set(letters, { yPercent: 118, rotate: (index: number) => ((index * 47) % 34) - 17 });
      gsap.set(masks, { overflow: "hidden" });

      const play = () =>
        gsap.to(letters, {
          yPercent: 0,
          rotate: 0,
          duration: 0.95,
          delay,
          ease: "back.out(1.5)",
          stagger: 0.045,
          // The mask is only needed for the entrance; lift it so hover hops are not clipped.
          onComplete: () => gsap.set(masks, { overflow: "visible" }),
        });

      if (start === "intro") return onIntroDone(play);
      ScrollTrigger.create({ trigger: root, start: "top 88%", once: true, onEnter: play });
    },
    { scope: rootRef },
  );

  const hop = (event: React.PointerEvent<HTMLSpanElement>) => {
    const letter = event.currentTarget;
    gsap.fromTo(letter, { y: 0 }, { y: -16, duration: 0.16, ease: "power2.out", yoyo: true, repeat: 1, overwrite: "auto" });
    letter.classList.add("is-hit");
    window.setTimeout(() => letter.classList.remove("is-hit"), 650);
  };

  return (
    <span ref={rootRef} className={className}>
      <span className="sr-only">{text}</span>
      {/* Letters are grouped per word so lines only ever break between words. */}
      {text.split(" ").map((word, wordIndex) => (
        <Fragment key={wordIndex}>
        {wordIndex > 0 && " "}
        <span className="inline-block whitespace-nowrap" aria-hidden="true">
          {Array.from(word).map((character, index) => (
            <span key={index} data-mask className="inline-block align-bottom">
              <span data-letter onPointerEnter={hop} className={`inline-block will-change-transform ${letterClassName ?? ""}`}>
                {character}
              </span>
            </span>
          ))}
        </span>
        </Fragment>
      ))}
    </span>
  );
}
