"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import KineticText from "@/components/fx/KineticText";
import InkCurrents from "@/components/hero/InkCurrents";
import { onIntroDone } from "@/lib/intro";
import { missions, profile } from "@/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// WebGL is client-only and heavy; the static cutout renders until it is ready.
const HeroPortrait = dynamic(() => import("@/components/hero/HeroPortrait"), {
  ssr: false,
  loading: () => null,
});

function CraftRotator() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % profile.craft.length), 2200);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <span className="relative inline-flex overflow-hidden align-bottom text-blood">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={profile.craft[index]}
          initial={{ y: "100%" }}
          animate={{ y: "0%" }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.5, ease: [0.7, 0, 0.2, 1] }}
          className="inline-block"
        >
          {profile.craft[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export default function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const current = missions[0];

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(".hero-portrait", { yPercent: 18, opacity: 0 });
        gsap.set(".hero-side", { opacity: 0, y: 24 });
        gsap.set(".ink-current", { strokeDasharray: 2600, strokeDashoffset: 2600 });

        const reveal = onIntroDone(() => {
          gsap.to(".hero-portrait", { yPercent: 0, opacity: 1, duration: 1.4, ease: "expo.out", delay: 0.15 });
          gsap.to(".ink-current", { strokeDashoffset: 0, duration: 2.6, ease: "power2.out", stagger: 0.04 });
          gsap.to(".hero-side", { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, delay: 0.7, ease: "power3.out" });
        });

        // Scrolling away: the name spreads apart and fades, he steps back, the currents keep turning.
        gsap
          .timeline({ scrollTrigger: { trigger: rootRef.current, start: "top top", end: "bottom top", scrub: true } })
          .to(".hero-name", { letterSpacing: "0.08em", opacity: 0.15, yPercent: -30, ease: "none" }, 0)
          .to(".hero-portrait-wrap", { scale: 0.86, yPercent: 8, ease: "none" }, 0)
          .to(".hero-currents", { rotate: 25, scale: 1.2, ease: "none" }, 0)
          .to(".hero-side", { opacity: 0, ease: "none" }, 0);

        return reveal;
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <section ref={rootRef} className="relative isolate h-svh min-h-[640px] overflow-hidden">
      <InkCurrents className="hero-currents absolute inset-0 -z-20 size-full" />

      <p
        className="pointer-events-none absolute top-1/2 left-4 -z-10 -translate-y-1/2 font-brush text-[clamp(3rem,7vw,6rem)] leading-none text-paper/[0.07] [writing-mode:vertical-rl] md:left-8"
        aria-hidden="true"
      >
        {profile.katakana}
      </p>

      {/* The name sits behind him, the way a manga cover title tucks behind the character. */}
      <h1 className="hero-name absolute inset-x-0 top-[13svh] -z-10 text-center font-display text-[10.2vw] leading-[0.85] tracking-[-0.02em] whitespace-nowrap uppercase md:top-[11svh]">
        <KineticText text={profile.name} start="intro" />
      </h1>

      <div className="hero-portrait-wrap absolute inset-x-0 bottom-0 flex justify-center">
        <div className="hero-portrait relative">
          <HeroPortrait alt={`${profile.name}, ${profile.role}`} className="aspect-[1122/1300] h-[min(78svh,920px,112vw)]" />
        </div>
      </div>

      {/* Bottom-left: what he is doing right now, as a ninja mission card. */}
      <div className="hero-side absolute bottom-6 left-5 z-10 w-56 border border-paper/20 bg-night/70 p-4 backdrop-blur-sm md:bottom-10 md:left-10 md:w-64">
        <div className="flex items-center justify-between">
          <span className="eyebrow">現在 · Current mission</span>
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-blood opacity-70" />
            <span className="relative inline-flex size-2 rounded-full bg-blood" />
          </span>
        </div>
        <p className="mt-3 font-display text-lg leading-tight uppercase">{current.title}</p>
        <p className="mt-1 text-xs leading-snug text-paper-dim">{current.org}</p>
        <div className="mt-3 flex items-center gap-2 border-t border-paper/15 pt-3">
          <span className="seal size-6 text-xs">{current.rank}</span>
          <span className="font-mono text-[0.62rem] tracking-[0.2em] text-paper-dim uppercase">Rank · {profile.location}</span>
        </div>
      </div>

      {/* Bottom-right: the one-line pitch and the scroll cue. */}
      <div className="hero-side absolute right-5 bottom-6 z-10 hidden max-w-xs text-right md:right-10 md:bottom-10 md:block">
        <p className="font-serif text-2xl leading-snug">
          I build <CraftRotator />
        </p>
        <p className="mt-2 text-sm text-paper-dim">{profile.roleDetail}</p>
        <div className="mt-6 flex items-center justify-end gap-3" aria-hidden="true">
          <span className="eyebrow">Scroll</span>
          <span className="relative h-10 w-px overflow-hidden bg-paper/15">
            <span className="absolute inset-x-0 top-0 h-1/2 animate-[scroll-cue_1.8s_ease-in-out_infinite] bg-blood" />
          </span>
        </div>
      </div>

      <p className="hero-side pointer-events-none absolute top-[46svh] right-[6vw] z-10 hidden rotate-[-6deg] font-serif text-base text-paper-dim lg:block" aria-hidden="true">
        move over him <span className="text-blood">✦</span>
        <svg viewBox="0 0 120 60" className="mt-1 ml-auto h-10 w-24 text-blood">
          <path d="M115 5 C 90 10, 60 20, 20 50" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M20 50 l14 -2 M20 50 l3 -13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </p>
    </section>
  );
}
