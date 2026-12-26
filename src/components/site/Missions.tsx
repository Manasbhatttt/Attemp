"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import ChapterTitle from "@/components/site/ChapterTitle";
import { missions, nav } from "@/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Missions() {
  const rootRef = useRef<HTMLElement>(null);
  const chapter = nav[2];

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // A red wire is drawn down the timeline as you read, tying each mission to the next.
      gsap.fromTo(
        ".ms-wire",
        { scaleY: 0 },
        { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".ms-list", start: "top 70%", end: "bottom 60%", scrub: 0.6 } },
      );

      // Each rank seal slams down when its mission reaches the reading line, then the entry slides in.
      gsap.utils.toArray<HTMLElement>(".ms-item").forEach((item) => {
        gsap
          .timeline({ scrollTrigger: { trigger: item, start: "top 75%", once: true } })
          .fromTo(item.querySelector(".ms-seal"), { scale: 2.4, rotate: -25, opacity: 0 }, { scale: 1, rotate: -8, opacity: 1, duration: 0.45, ease: "expo.out" })
          .fromTo(item.querySelector(".ms-body"), { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.7, ease: "power3.out" }, "<0.1")
          .fromTo(item.querySelectorAll(".ms-point"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, stagger: 0.08, duration: 0.4 }, "<0.25");
      });
    },
    { scope: rootRef },
  );

  return (
    <section id="missions" ref={rootRef} className="mx-auto max-w-[84rem] px-5 py-32 md:px-10 md:py-44">
      <ChapterTitle chapter={chapter.chapter} numeral={chapter.numeral} kanji={chapter.kanji} title="Missions">
        Where I have worked and trained, newest first.
      </ChapterTitle>

      <div className="ms-list relative ml-5 md:ml-8">
        <div className="absolute top-0 bottom-0 left-0 w-px bg-paper/10" aria-hidden="true" />
        <div className="ms-wire absolute top-0 bottom-0 left-0 w-px origin-top bg-blood" aria-hidden="true" />
        <ol>
          {missions.map((mission) => (
            <li key={mission.title} className="ms-item group relative pb-20 pl-12 last:pb-0 md:pl-20">
              <span
                className="ms-seal seal absolute top-0 -left-[22px] size-11 -rotate-[8deg] text-lg transition-transform duration-300 group-hover:rotate-[8deg]"
                aria-label={`Rank ${mission.rank}`}
              >
                {mission.rank}
              </span>
              <article className="ms-body grid gap-4 md:grid-cols-[12rem_1fr] md:gap-12">
                <p className="eyebrow pt-2 text-blood">{mission.period}</p>
                <div>
                  <h3 className="font-display text-3xl leading-tight uppercase transition-colors duration-300 group-hover:text-blood md:text-5xl">
                    {mission.title}
                  </h3>
                  <p className="mt-2 text-paper-dim">{mission.org}</p>
                  <ul className="mt-6 space-y-3">
                    {mission.points.map((point) => (
                      <li key={point} className="ms-point flex gap-4 text-lg leading-relaxed">
                        <span className="mt-3 h-px w-5 shrink-0 bg-blood" aria-hidden="true" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
