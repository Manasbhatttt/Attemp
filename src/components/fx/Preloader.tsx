"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { getLenis } from "@/components/providers/SmoothScroll";
import { PORTRAIT } from "@/components/sections/home/hero/portrait/portraitAssets";
import { markIntroDone } from "@/lib/intro";
import { profile } from "@/content";

const SEEN_KEY = "preloader-seen";
const HERO_IMAGE = PORTRAIT.src;
// Six manga panels make up the curtain; they tear away one by one at the end.
const PANELS = [
  "left-0 top-0 w-[38%] h-1/2",
  "left-[38%] top-0 w-[34%] h-1/2",
  "left-[72%] top-0 w-[28%] h-1/2",
  "left-0 top-1/2 w-[26%] h-1/2",
  "left-[26%] top-1/2 w-[44%] h-1/2",
  "left-[70%] top-1/2 w-[30%] h-1/2",
];

function waitForHeroAssets(): Promise<void> {
  const image = new Promise<void>((resolve) => {
    const preload = new Image();
    preload.onload = () => resolve();
    preload.onerror = () => resolve();
    preload.src = HERO_IMAGE;
  });
  const fonts = document.fonts?.ready.then(() => undefined) ?? Promise.resolve();
  return Promise.all([image, fonts]).then(() => undefined);
}

// Opening sequence: the name is inked stroke by stroke, a counter climbs while the hero loads,
// the ink floods in, then the page's manga panels fall away to reveal the cover.
export default function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const html = document.documentElement;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Once per tab session: a recruiter clicking between pages should not sit through it again.
    if (reducedMotion || sessionStorage.getItem(SEEN_KEY)) {
      markIntroDone();
      const hideFrame = requestAnimationFrame(() => setVisible(false));
      return () => cancelAnimationFrame(hideFrame);
    }

    window.scrollTo(0, 0);
    html.style.overflow = "hidden";
    // Lenis is created by a parent effect, which runs after this one.
    const pauseFrame = requestAnimationFrame(() => getLenis()?.stop());

    const finish = () => {
      // Marked only once finished: React's dev mode runs effects twice.
      sessionStorage.setItem(SEEN_KEY, "1");
      html.style.overflow = "";
      getLenis()?.start();
      setVisible(false);
    };

    const progress = { value: 0 };
    let cancelled = false;

    const context = gsap.context(() => {
      const counter = rootRef.current?.querySelector<HTMLElement>(".pl-count");
      const writeCount = () => {
        if (counter) counter.textContent = String(Math.round(progress.value)).padStart(3, "0");
      };

      // Act one: ink the outline and climb to 70% on a timer while assets load.
      const intro = gsap.timeline();
      intro
        .fromTo(".pl-ring", { rotate: -90, opacity: 0 }, { rotate: 0, opacity: 1, duration: 0.8, ease: "expo.out" })
        // Each glyph outline is shorter than the dash, so every letter inks itself in at once.
        .fromTo(".pl-stroke", { strokeDashoffset: 1200 }, { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut" }, 0.1)
        .fromTo(".pl-kana span", { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: 0.07, duration: 0.4 }, 0.3)
        .to(progress, { value: 70, duration: 1.7, ease: "power1.out", onUpdate: writeCount }, 0);

      // Act two waits for the real assets, then finishes the count, floods the ink and drops the panels.
      Promise.all([waitForHeroAssets(), new Promise((resolve) => intro.eventCallback("onComplete", resolve))]).then(() => {
        if (cancelled) return;
        const outro = gsap.timeline({ onComplete: finish });
        outro
          .to(progress, { value: 100, duration: 0.5, ease: "power2.out", onUpdate: writeCount })
          .fromTo(".pl-flood", { attr: { y: 100, height: 0 } }, { attr: { y: 0, height: 100 }, duration: 0.55, ease: "power3.inOut" }, "<")
          .to(".pl-ring", { rotate: 360, scale: 1.15, duration: 0.6, ease: "power3.inOut" }, "<")
          .fromTo(".pl-slash", { scaleX: 0 }, { scaleX: 1, duration: 0.25, ease: "expo.out" }, ">-0.1")
          .to(".pl-center", { scale: 1.08, opacity: 0, filter: "blur(8px)", duration: 0.35, ease: "power2.in" }, ">0.1")
          .to(".pl-meta", { opacity: 0, duration: 0.2 }, "<")
          .add(() => markIntroDone(), "<0.15")
          .to(
            ".pl-panel",
            {
              yPercent: 130,
              rotate: (index: number) => [-9, 6, -4, 8, -7, 5][index],
              duration: 0.85,
              ease: "power3.in",
              stagger: { each: 0.06, from: "center" },
            },
            "<",
          );
        timelineRef.current = outro;
      });
      timelineRef.current = intro;
    }, rootRef);

    const skip = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Enter") {
        markIntroDone();
        finish();
      }
    };
    window.addEventListener("keydown", skip);

    return () => {
      cancelled = true;
      cancelAnimationFrame(pauseFrame);
      window.removeEventListener("keydown", skip);
      context.revert();
      html.style.overflow = "";
      getLenis()?.start();
    };
  }, []);

  if (!visible) return null;

  return (
    <div ref={rootRef} className="fixed inset-0 z-[100] overflow-hidden" aria-hidden="true">
      {PANELS.map((position) => (
        <div key={position} className={`pl-panel absolute border border-paper/10 bg-night ${position}`}>
          <div className="halftone absolute inset-0" />
        </div>
      ))}

      <div className="pl-center absolute inset-0 grid place-items-center">
        <div className="relative flex w-[min(92vw,1100px)] flex-col items-center">
          <svg viewBox="0 0 200 200" className="pl-ring absolute top-1/2 left-1/2 size-[min(70vw,520px)] -translate-x-1/2 -translate-y-1/2 opacity-0">
            <circle cx="100" cy="100" r="96" fill="none" stroke="var(--paper)" strokeOpacity="0.25" strokeWidth="0.6" strokeDasharray="1 5.2" />
            <circle cx="100" cy="100" r="88" fill="none" stroke="var(--blood)" strokeWidth="1.2" strokeDasharray="40 513" strokeLinecap="round" />
          </svg>

          <p className="pl-kana mb-4 font-brush text-2xl tracking-[0.4em] text-blood md:text-3xl">
            {Array.from(profile.katakana).map((character, index) => (
              <span key={index} className="inline-block">
                {character}
              </span>
            ))}
          </p>

          <svg viewBox="0 0 1000 150" className="w-full overflow-visible">
            <defs>
              <clipPath id="pl-flood-clip">
                <rect className="pl-flood" x="0" y="100" width="1000" height="0" />
              </clipPath>
            </defs>
            <text
              x="500"
              y="118"
              textAnchor="middle"
              className="pl-stroke font-display uppercase"
              fontSize="132"
              fill="none"
              stroke="var(--paper)"
              strokeWidth="1.4"
              strokeDasharray="1200"
              strokeDashoffset="1200"
            >
              {profile.name}
            </text>
            <g clipPath="url(#pl-flood-clip)">
              <text x="500" y="118" textAnchor="middle" className="font-display uppercase" fontSize="132" fill="var(--paper)">
                {profile.name}
              </text>
            </g>
          </svg>
          <div className="pl-slash mt-4 h-[3px] w-2/3 origin-left scale-x-0 bg-blood" />
        </div>
      </div>

      <div className="pl-meta absolute inset-x-6 bottom-6 flex items-end justify-between md:inset-x-10 md:bottom-8">
        <p className="font-mono text-[0.65rem] tracking-[0.3em] text-paper-dim uppercase">
          Gathering chakra
          <br />
          <span className="text-paper">Esc to skip</span>
        </p>
        <p className="outline-text font-display text-[clamp(3.5rem,11vw,9rem)] leading-none">
          <span className="pl-count">000</span>
        </p>
      </div>
    </div>
  );
}
