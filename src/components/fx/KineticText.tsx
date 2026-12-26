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

// How far (in letter widths) the cursor's lens reaches either side, and how tall it stretches a letter.
const LENS_REACH = 2.2;
const LENS_STRETCH = 0.32;

// Letters rise out of a mask on entrance. Afterwards the cursor acts as a lens sliding along the line:
// letters near it stretch upward and drain from solid ink into a red outline, fading with distance.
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

      const stopLens = attachLens(root, letters);
      if (start === "intro") {
        const cancelIntro = onIntroDone(play);
        return () => {
          cancelIntro();
          stopLens();
        };
      }
      ScrollTrigger.create({ trigger: root, start: "top 88%", once: true, onEnter: play });
      return stopLens;
    },
    { scope: rootRef },
  );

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
              <span data-letter className={`inline-block will-change-transform ${letterClassName ?? ""}`}>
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

// Drives the lens from window pointer moves (so overlapping layers can't block it), only while the
// text is on screen and only on devices with a real hover pointer.
function attachLens(root: HTMLElement, letterNodes: NodeListOf<Element>): () => void {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => undefined;
  const letters = Array.from(letterNodes) as HTMLElement[];
  const stretchers = letters.map((letter) => {
    gsap.set(letter, { transformOrigin: "50% 100%" });
    return gsap.quickTo(letter, "scaleY", { duration: 0.45, ease: "power3.out" });
  });
  const lens = letters.map(() => 0);

  let pointerX = 0;
  let pointerY = 0;
  let visible = false;
  let frame = 0;

  // 1 when the cursor is on a letter, falling off sideways over LENS_REACH letter widths and
  // vanishing a letter-height above or below the line.
  const proximity = (letter: HTMLElement) => {
    const bounds = letter.getBoundingClientRect();
    const across = (pointerX - (bounds.left + bounds.width / 2)) / (bounds.width * LENS_REACH);
    const verticalGap = Math.max(0, Math.abs(pointerY - (bounds.top + bounds.height / 2)) - bounds.height / 2);
    return Math.exp(-across * across * 2.5) * Math.max(0, 1 - verticalGap / bounds.height);
  };

  const update = () => {
    frame = 0;
    let settling = false;
    letters.forEach((letter, index) => {
      const near = proximity(letter);
      stretchers[index](1 + near * LENS_STRETCH);
      // Ease the outline too, so it trails the stretch instead of snapping.
      lens[index] += (near - lens[index]) * 0.35;
      if (Math.abs(near - lens[index]) > 0.01) settling = true;
      letter.style.setProperty("--lens", lens[index].toFixed(3));
    });
    if (settling) frame = requestAnimationFrame(update);
  };

  const onPointerMove = (event: PointerEvent) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (visible && !frame) frame = requestAnimationFrame(update);
  };
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  observer.observe(root);
  window.addEventListener("pointermove", onPointerMove, { passive: true });

  return () => {
    observer.disconnect();
    window.removeEventListener("pointermove", onPointerMove);
    cancelAnimationFrame(frame);
  };
}
