"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import KineticText from "@/components/fx/KineticText";
import InkCurrents from "@/components/common/InkCurrents";
import CraftRotator from "@/components/sections/home/hero/CraftRotator";
import MissionCard, { MissionPill } from "@/components/sections/home/hero/MissionCard";
import { PORTRAIT } from "@/components/sections/home/hero/portrait/portraitAssets";
import { onIntroDone } from "@/lib/intro";
import { profile } from "@/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// WebGL is client-only and heavy; the static cutout renders until it is ready.
const HeroPortrait = dynamic(() => import("@/components/sections/home/hero/portrait/HeroPortrait"), {
  ssr: false,
  loading: () => null,
});
const VillageReveal = dynamic(() => import("@/components/sections/home/hero/village/VillageReveal"), {
  ssr: false,
  loading: () => null,
});

export default function Hero() {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(".hero-portrait", { yPercent: 18, opacity: 0 });
        gsap.set(".hero-sun", { scale: 0 });
        gsap.set(".hero-side", { opacity: 0, y: 24 });
        gsap.set(".ink-current", { strokeDasharray: 2600, strokeDashoffset: 2600 });

        const reveal = onIntroDone(() => {
          gsap.to(".hero-sun", { scale: 1, duration: 1.2, ease: "expo.out" });
          gsap.to(".hero-portrait", { yPercent: 0, opacity: 1, duration: 1.4, ease: "expo.out", delay: 0.15 });
          gsap.to(".ink-current", { strokeDashoffset: 0, duration: 2.6, ease: "power2.out", stagger: 0.04 });
          gsap.to(".hero-side", { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, delay: 0.7, ease: "power3.out" });
        });

        // Scrolling away: the name spreads apart and fades, he steps back, the currents keep turning.
        gsap
          .timeline({ scrollTrigger: { trigger: rootRef.current, start: "top top", end: "bottom top", scrub: true } })
          .to(".hero-name", { letterSpacing: "0.08em", opacity: 0.15, yPercent: -30, ease: "none" }, 0)
          .to(".hero-portrait-wrap", { scale: 0.86, yPercent: 8, ease: "none" }, 0)
          .to(".hero-sun", { scale: 1.25, yPercent: -10, ease: "none" }, 0)
          .to(".hero-currents", { rotate: 25, scale: 1.2, ease: "none" }, 0)
          .to(".hero-side", { opacity: 0, ease: "none" }, 0);

        return reveal;
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <section
      ref={rootRef}
      className="relative isolate h-svh min-h-[640px] overflow-hidden"
      // One height drives the portrait, its width (via the image's aspect) and the sun behind it, so they stay aligned at any size.
      style={{ "--portrait-height": `min(68svh, 760px, ${((100 * PORTRAIT.height) / PORTRAIT.width).toFixed(2)}vw)` } as React.CSSProperties}
    >
      <InkCurrents className="hero-currents absolute inset-0 -z-20 size-full" />

      {/* Over the currents, under the sun and the name: wherever the cursor wanders, the page opens onto the village. */}
      <VillageReveal className="absolute inset-0 -z-20" />

      {/* A rising sun behind his head and shoulders: anime shorthand, and it lifts the black jacket off the dark page. */}
      <span
        className="hero-sun absolute left-1/2 -z-20 aspect-square w-[calc(var(--portrait-height)*0.66)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blood"
        style={{ top: `calc(100% - var(--portrait-height) + var(--portrait-height) * ${(PORTRAIT.face.y + PORTRAIT.face.height / 2).toFixed(3)})` }}
        aria-hidden="true"
      />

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

      <div className="hero-side absolute inset-x-0 top-[calc(13svh+12vw)] z-10 flex justify-center md:top-[calc(11svh+10.6vw)] lg:hidden">
        <MissionPill />
      </div>

      <div className="hero-portrait-wrap absolute inset-x-0 bottom-0 flex justify-center">
        <div className="hero-portrait relative">
          <HeroPortrait
            alt={`${profile.name}, ${profile.role}`}
            className="h-[var(--portrait-height)]"
            style={{ aspectRatio: `${PORTRAIT.width} / ${PORTRAIT.height}` }}
          />
        </div>
      </div>

      <MissionCard />

      {/* Bottom-right: the one-line pitch and the scroll cue. */}
      <div className="hero-side absolute right-10 bottom-10 z-10 hidden max-w-xs text-right lg:block">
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
        move anywhere <span className="text-blood">✦</span>
        <svg viewBox="0 0 120 60" className="mt-1 ml-auto h-10 w-24 text-blood">
          <path d="M115 5 C 90 10, 60 20, 20 50" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M20 50 l14 -2 M20 50 l3 -13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </p>
    </section>
  );
}
