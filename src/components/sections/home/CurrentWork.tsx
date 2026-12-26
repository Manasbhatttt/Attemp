"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { TransitionLink } from "@/components/fx/PageTransition";
import { missions } from "@/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Home page: what he does right now, laid out as a mission dossier. The rank seal stamps down,
// then the brief and the field notes slide in.
export default function CurrentWork() {
  const rootRef = useRef<HTMLElement>(null);
  const current = missions[0];

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ scrollTrigger: { trigger: rootRef.current, start: "top 70%", once: true } })
          .fromTo(".cw-seal", { scale: 2.6, rotate: -30, opacity: 0 }, { scale: 1, rotate: -8, opacity: 1, duration: 0.5, ease: "expo.out" })
          .fromTo(".cw-head", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "power3.out" }, "<0.1")
          .fromTo(".cw-point", { x: 40, opacity: 0 }, { x: 0, opacity: 1, stagger: 0.09, duration: 0.5, ease: "power3.out" }, "<0.2");
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <section ref={rootRef} id="current-mission" className="relative border-y border-paper/10 bg-night-2">
      <div className="halftone pointer-events-none absolute inset-0" />
      <div className="relative mx-auto grid max-w-[84rem] gap-14 px-5 py-28 md:px-10 md:py-36 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div className="cw-head">
          <div className="flex items-center gap-5">
            <span className="cw-seal seal size-16 -rotate-[8deg] font-display text-3xl">{current.rank}</span>
            <div>
              <p className="eyebrow text-blood">現在の任務 · Current mission</p>
              <p className="mt-1 font-mono text-xs tracking-[0.2em] text-paper-dim uppercase">
                {current.period}
                {current.since && ` · on the team since ${current.since}`}
              </p>
            </div>
          </div>

          <h2 className="mt-10 font-display text-[clamp(2.4rem,5.5vw,4.8rem)] leading-[0.95] uppercase">{current.title}</h2>
          <p className="mt-3 font-serif text-2xl text-blood md:text-3xl">{current.org}</p>
          {current.summary && <p className="mt-8 max-w-xl text-lg leading-relaxed text-paper-dim">{current.summary}</p>}

          {current.stack && (
            <ul className="mt-8 flex flex-wrap gap-2" aria-label="Stack">
              {current.stack.map((tool) => (
                <li key={tool} className="border border-paper/20 px-3 py-1.5 font-mono text-[0.7rem] tracking-[0.12em] uppercase">
                  {tool}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <p className="eyebrow">Field notes</p>
          <ol className="mt-6 border-t border-paper/15">
            {current.points.map((point, index) => (
              <li key={point} className="cw-point group flex gap-6 border-b border-paper/15 py-6">
                <span className="font-brush text-2xl leading-none text-blood transition-transform duration-300 group-hover:-rotate-12">
                  {["壱", "弐", "参", "肆", "伍"][index]}
                </span>
                <p className="text-lg leading-relaxed">{point}</p>
              </li>
            ))}
          </ol>
          <TransitionLink href="/work" className="group mt-8 inline-flex items-center gap-3 font-mono text-xs tracking-[0.2em] uppercase" data-cursor="Read">
            <span className="border-b border-blood pb-1">Full mission record</span>
            <span className="text-blood transition-transform duration-300 group-hover:translate-x-1">→</span>
          </TransitionLink>
        </div>
      </div>
    </section>
  );
}
