"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { getLenis } from "@/components/providers/SmoothScroll";
import { markIntroDone } from "@/lib/intro";
import { profile } from "@/content";

// Five hand seals flash before the curtain opens, then a hanko stamp lands.
const SEALS = ["子", "寅", "辰", "午", "申"];
const SEEN_KEY = "intro-seen";

export default function Intro() {
  const rootRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const html = document.documentElement;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Once per tab session is enough; a recruiter clicking around should not sit through it twice.
    if (reducedMotion || sessionStorage.getItem(SEEN_KEY)) {
      markIntroDone();
      const hideFrame = requestAnimationFrame(() => setVisible(false));
      return () => cancelAnimationFrame(hideFrame);
    }

    window.scrollTo(0, 0);
    html.style.overflow = "hidden";
    // Lenis is created by a parent effect, which runs after this one; wait a frame before pausing it.
    const pauseFrame = requestAnimationFrame(() => getLenis()?.stop());

    // Marked seen only once it has finished: React's dev mode runs this effect twice, and
    // marking it at the start made the second run skip the intro.
    const unlock = () => {
      sessionStorage.setItem(SEEN_KEY, "1");
      html.style.overflow = "";
      getLenis()?.start();
      setVisible(false);
    };

    const context = gsap.context(() => {
      const timeline = gsap.timeline({ onComplete: unlock });
      timeline.fromTo(".intro-rule", { scaleX: 0 }, { scaleX: 1, duration: 0.35, ease: "expo.out" });

      SEALS.forEach((_, index) => {
        timeline
          .fromTo(
            `.intro-seal-${index}`,
            { opacity: 0, scale: 1.7, filter: "blur(10px)" },
            { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.2, ease: "power3.out" },
          )
          .set(".intro-count", { textContent: String(index + 1).padStart(2, "0") }, "<")
          .to(".intro-progress", { scaleX: (index + 1) / SEALS.length, duration: 0.2, ease: "power2.out" }, "<")
          .to(`.intro-seal-${index}`, { opacity: 0, scale: 0.85, duration: 0.12 }, "+=0.1");
      });

      timeline
        .fromTo(
          ".intro-stamp",
          { opacity: 0, scale: 2.6, rotate: -22 },
          { opacity: 1, scale: 1, rotate: -6, duration: 0.34, ease: "expo.out" },
        )
        .to(rootRef.current, { x: 7, duration: 0.04, repeat: 5, yoyo: true, ease: "none" }, "<0.12")
        .fromTo(".intro-name", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.35 }, "<")
        .to(".intro-center", { opacity: 0, scale: 0.94, duration: 0.3, ease: "power2.in" }, "+=0.45")
        .to(".intro-top", { yPercent: -100, duration: 0.8, ease: "expo.inOut" }, "<0.1")
        .to(".intro-bottom", { yPercent: 100, duration: 0.8, ease: "expo.inOut" }, "<")
        .add(() => markIntroDone(), "<0.25");

      timelineRef.current = timeline;
    }, rootRef);

    const skip = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Enter") timelineRef.current?.progress(1);
    };
    window.addEventListener("keydown", skip);

    return () => {
      cancelAnimationFrame(pauseFrame);
      window.removeEventListener("keydown", skip);
      context.revert();
      html.style.overflow = "";
      getLenis()?.start();
    };
  }, []);

  if (!visible) return null;

  return (
    <div ref={rootRef} className="fixed inset-0 z-[100]" aria-hidden="true">
      <div className="intro-top absolute inset-x-0 top-0 h-1/2 bg-night" />
      <div className="intro-bottom absolute inset-x-0 bottom-0 h-1/2 bg-night" />

      <div className="intro-center absolute inset-0 grid place-items-center">
        <div className="relative grid size-64 place-items-center">
          {SEALS.map((seal, index) => (
            <span key={seal} className={`intro-seal-${index} absolute font-brush text-[9rem] leading-none text-paper opacity-0`}>
              {seal}
            </span>
          ))}
          <span className="intro-stamp seal absolute size-36 font-brush text-7xl opacity-0">忍</span>
        </div>
        <p className="intro-name absolute bottom-[26%] font-display text-sm tracking-[0.5em] text-paper uppercase opacity-0">
          {profile.name}
        </p>
        <div className="absolute bottom-12 left-1/2 w-56 -translate-x-1/2">
          <div className="flex justify-between font-mono text-[0.65rem] tracking-[0.3em] text-paper-dim">
            <span>印 · SEALS</span>
            <span>
              <span className="intro-count">00</span> / {String(SEALS.length).padStart(2, "0")}
            </span>
          </div>
          <div className="intro-rule mt-2 h-px origin-left bg-paper/20">
            <div className="intro-progress h-px origin-left scale-x-0 bg-blood" />
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => timelineRef.current?.progress(1)}
        className="absolute right-6 bottom-10 font-mono text-[0.65rem] tracking-[0.3em] text-paper-dim uppercase hover:text-paper"
      >
        Skip ↵
      </button>
    </div>
  );
}
