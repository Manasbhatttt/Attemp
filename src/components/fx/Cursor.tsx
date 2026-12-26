"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

// A small shuriken that trails the pointer, spins with speed and opens into a labelled seal over targets.
// Elements opt into a label with data-cursor="View" (or any short word).
export default function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const starRef = useRef<SVGSVGElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [overLink, setOverLink] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reducedMotion) return;

    document.documentElement.classList.add("has-cursor");

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    const dotX = gsap.quickTo(dot, "x", { duration: 0.08, ease: "power3" });
    const dotY = gsap.quickTo(dot, "y", { duration: 0.08, ease: "power3" });
    const ringX = gsap.quickTo(ring, "x", { duration: 0.4, ease: "power3" });
    const ringY = gsap.quickTo(ring, "y", { duration: 0.4, ease: "power3" });

    let lastX = 0;
    let lastY = 0;
    let spin = 0;

    const onMove = (event: PointerEvent) => {
      dotX(event.clientX);
      dotY(event.clientY);
      ringX(event.clientX);
      ringY(event.clientY);
      // Faster movement throws the star harder.
      spin += Math.hypot(event.clientX - lastX, event.clientY - lastY) * 0.9;
      lastX = event.clientX;
      lastY = event.clientY;
      // Read the ref each time: the star unmounts while a label is showing and remounts after.
      if (starRef.current) gsap.to(starRef.current, { rotate: spin, duration: 0.6, ease: "power3.out", overwrite: true });
      gsap.to([dot, ring], { autoAlpha: 1, duration: 0.2 });
    };

    const onOver = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      const labelled = target?.closest<HTMLElement>("[data-cursor]");
      setLabel(labelled?.dataset.cursor ?? null);
      setOverLink(Boolean(target?.closest("a, button, [role='button']")));
    };

    const onDown = () => gsap.to(ring, { scale: 0.75, duration: 0.15 });
    const onUp = () => gsap.to(ring, { scale: 1, duration: 0.4, ease: "elastic.out(1, 0.4)" });
    const onLeave = () => gsap.to([dot, ring], { autoAlpha: 0, duration: 0.2 });

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const open = Boolean(label);

  return (
    // Both layers start invisible and only appear on the first pointer move, so touch devices never see them.
    <div aria-hidden="true">
      <div
        ref={dotRef}
        className="pointer-events-none fixed top-0 left-0 z-[95] -mt-[3px] -ml-[3px] size-1.5 bg-blood opacity-0"
      />
      <div ref={ringRef} className="pointer-events-none fixed top-0 left-0 z-[95] opacity-0">
        <div
          className={`-translate-x-1/2 -translate-y-1/2 transition-[width,height,background-color] duration-300 ease-out ${
            open ? "grid size-20 place-items-center bg-blood" : overLink ? "size-12" : "size-8"
          }`}
          style={{ clipPath: open ? "circle(50%)" : undefined }}
        >
          {open ? (
            <span className="font-display text-[0.7rem] tracking-[0.15em] text-paper uppercase">{label}</span>
          ) : (
            <svg ref={starRef} viewBox="0 0 24 24" className="size-full text-paper">
              <path
                d="M12 1 L14 10 L23 12 L14 14 L12 23 L10 14 L1 12 L10 10 Z"
                fill="none"
                stroke="currentColor"
                strokeWidth={overLink ? 1.6 : 1.2}
                strokeLinejoin="round"
              />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}
