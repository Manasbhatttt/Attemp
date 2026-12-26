"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import ProjectCard from "@/components/common/ProjectCard";
import ChapterTitle from "@/components/common/ChapterTitle";
import { TransitionLink } from "@/components/fx/PageTransition";
import { nav, projects } from "@/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Three cards that drift at different speeds as you scroll, like panels on a loose page.
const DRIFT = [60, -40, 110];

export default function FeaturedWork() {
  const rootRef = useRef<HTMLElement>(null);
  const chapter = nav[3];

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>(".fw-card").forEach((card, index) => {
          gsap.fromTo(
            card,
            { y: DRIFT[index % DRIFT.length] },
            { y: -DRIFT[index % DRIFT.length], ease: "none", scrollTrigger: { trigger: rootRef.current, start: "top bottom", end: "bottom top", scrub: true } },
          );
        });
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <section ref={rootRef} className="border-t border-paper/10 py-32 md:py-44">
      <div className="mx-auto max-w-[84rem] px-5 md:px-10">
        <ChapterTitle chapter={chapter.chapter} numeral={chapter.numeral} kanji={chapter.kanji} title="Arsenal">
          A few things I have built. The full set has its own page.
        </ChapterTitle>
        <div className="grid gap-8 md:grid-cols-3 md:gap-6 md:pt-16">
          {projects.slice(0, 3).map((project, index) => (
            <div key={project.id} className="fw-card" style={{ marginTop: index === 1 ? "4rem" : undefined }}>
              <ProjectCard project={project} index={index} widthClass="h-full" />
            </div>
          ))}
        </div>
        <div className="mt-24 flex justify-center">
          <TransitionLink href="/projects" className="btn-slip" data-cursor="Open">
            See every project
          </TransitionLink>
        </div>
      </div>
    </section>
  );
}
