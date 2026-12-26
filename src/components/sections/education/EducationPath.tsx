"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { education } from "@/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ROW = 100; // viewBox units per entry

// A brush path that weaves left and right between the entries, passing through each seal.
function windingPath(count: number): string {
  let path = `M50 0 L50 ${ROW / 2}`;
  for (let index = 0; index < count - 1; index++) {
    const from = index * ROW + ROW / 2;
    const to = from + ROW;
    const bulge = index % 2 === 0 ? 88 : 12;
    path += ` C${bulge} ${from + 30} ${bulge} ${to - 30} 50 ${to}`;
  }
  return `${path} L50 ${count * ROW}`;
}

export default function EducationPath() {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".ep-stroke",
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: ".ep-track", start: "top 65%", end: "bottom 65%", scrub: 0.6 } },
        );
        gsap.utils.toArray<HTMLElement>(".ep-row").forEach((row) => {
          gsap
            .timeline({ scrollTrigger: { trigger: row, start: "top 62%", toggleActions: "play none none reverse" } })
            .fromTo(row.querySelector(".ep-seal"), { scale: 0, rotate: -40 }, { scale: 1, rotate: -6, duration: 0.5, ease: "back.out(2.4)" })
            .fromTo(row.querySelector(".ep-card"), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out" }, 0.1);
        });
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <section ref={rootRef} className="mx-auto max-w-[84rem] px-5 pb-32 md:px-10 md:pb-44">
      <div className="ep-track relative">
        <svg
          viewBox={`0 0 100 ${education.length * ROW}`}
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-y-0 left-6 w-10 -translate-x-1/2 md:left-1/2 md:w-[30%]"
          aria-hidden="true"
        >
          <path d={windingPath(education.length)} fill="none" stroke="var(--paper)" strokeOpacity="0.12" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          <path
            className="ep-stroke"
            d={windingPath(education.length)}
            fill="none"
            stroke="var(--blood)"
            strokeWidth="5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset="0"
          />
        </svg>

        <ol>
          {education.map((entry, index) => (
            <li key={entry.title} className="ep-row relative grid min-h-[22rem] items-center pl-20 md:grid-cols-2 md:pl-0">
              <span className="ep-seal seal absolute top-1/2 left-6 z-10 size-14 -translate-x-1/2 -translate-y-1/2 font-brush text-2xl md:left-1/2 md:size-20 md:text-4xl">
                {entry.kanji}
              </span>
              <article className={`ep-card border border-paper/12 bg-night-2 p-7 md:p-9 ${index % 2 === 0 ? "md:col-start-1 md:mr-24" : "md:col-start-2 md:ml-24"}`}>
                <p className="eyebrow text-blood">{entry.label}</p>
                <h2 className="mt-3 font-display text-2xl leading-tight uppercase md:text-3xl">{entry.title}</h2>
                <p className="mt-2 font-serif text-lg">{entry.place}</p>
                <p className="mt-4 leading-relaxed text-paper-dim">{entry.detail}</p>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
