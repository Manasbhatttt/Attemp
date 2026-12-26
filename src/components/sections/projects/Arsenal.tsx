"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import ChapterTitle from "@/components/common/ChapterTitle";
import ProjectCard from "@/components/common/ProjectCard";
import { nav, projects } from "@/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Arsenal() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const chapter = nav[3];

  // On wide screens the section pins and the panels slide sideways like turning a spread.
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const track = trackRef.current;
        if (!track) return;
        const distance = () => track.scrollWidth - window.innerWidth + 120;
        gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => gsap.set(progressRef.current, { scaleX: self.progress }),
          },
        });
      });
      return () => media.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section id="arsenal" ref={sectionRef} className="overflow-hidden border-t border-paper/10 py-32 lg:flex lg:h-svh lg:flex-col lg:justify-start lg:pt-14 lg:pb-6">
      <div className="mx-auto w-full max-w-[84rem] px-5 md:px-10">
        <ChapterTitle chapter={chapter.chapter} numeral={chapter.numeral} kanji={chapter.kanji} title="Arsenal" compact>
          Things I have built. Keep scrolling and the pages turn.
        </ChapterTitle>
      </div>

      <div
        ref={trackRef}
        className="flex flex-col gap-10 px-5 md:px-10 lg:w-max lg:flex-row lg:items-start lg:pl-[max(2.5rem,calc((100vw-84rem)/2+2.5rem))]"
      >
        {projects.map((project, index) => (
          <ProjectCard key={project.id} project={project} index={index} />
        ))}
      </div>

      <div className="mx-auto mt-6 hidden w-full max-w-[84rem] items-center gap-6 px-10 lg:flex" aria-hidden="true">
        <span className="eyebrow">01</span>
        <div className="h-px flex-1 bg-paper/10">
          <div ref={progressRef} className="h-px origin-left scale-x-0 bg-blood" />
        </div>
        <span className="eyebrow">{String(projects.length).padStart(2, "0")}</span>
      </div>
    </section>
  );
}
