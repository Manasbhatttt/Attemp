"use client";

import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import ChapterTitle from "@/components/site/ChapterTitle";
import { GithubIcon } from "@/components/site/Decor";
import ProjectArt from "@/components/site/ProjectArt";
import { nav, projects, type Project } from "@/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Card that tilts toward the cursor, with the art lifting off the page.
// The fixed width suits the horizontal track; grids elsewhere pass "w-full" to fill their column.
export function ProjectCard({ project, index, widthClass = "lg:w-[440px]" }: { project: Project; index: number; widthClass?: string }) {
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-9, 9]), { stiffness: 220, damping: 20 });
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [7, -7]), { stiffness: 220, damping: 20 });
  const artX = useSpring(useTransform(pointerX, [-0.5, 0.5], [-14, 14]), { stiffness: 200, damping: 22 });
  const artY = useSpring(useTransform(pointerY, [-0.5, 0.5], [-10, 10]), { stiffness: 200, damping: 22 });

  const track = (event: React.PointerEvent<HTMLElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - bounds.left) / bounds.width - 0.5);
    pointerY.set((event.clientY - bounds.top) / bounds.height - 0.5);
  };
  const reset = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const primaryLink = project.live ?? project.code;

  return (
    <motion.article
      onPointerMove={track}
      onPointerLeave={reset}
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      className={`group relative flex w-full shrink-0 flex-col border border-paper/12 bg-night-2 ${widthClass}`}
      data-cursor={primaryLink ? "View" : undefined}
    >
      <div className="relative h-56 overflow-hidden border-b border-paper/12 bg-night-3 lg:h-44">
        <div className="halftone absolute inset-0" />
        <span className="outline-text absolute -bottom-6 -left-2 font-display text-[7rem] leading-none opacity-30 transition-opacity duration-500 group-hover:opacity-60">
          {String(index + 1).padStart(2, "0")}
        </span>
        <motion.div style={{ x: artX, y: artY }} className="relative h-full transition-transform duration-500 ease-out group-hover:scale-110">
          <ProjectArt id={project.id} className="mx-auto h-full" />
        </motion.div>
        <span className="absolute top-4 right-5 font-brush text-3xl text-blood transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-125">
          {project.sfx}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-7 lg:p-6">
        <p className="eyebrow text-blood">{project.kind}</p>
        <h3 className="mt-2 font-display text-3xl uppercase">{project.title}</h3>
        <p className="mt-3 leading-relaxed text-paper-dim lg:line-clamp-3 lg:text-sm">{project.summary}</p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {project.stack.map((tool) => (
            <li key={tool} className="border border-paper/20 px-2.5 py-1 font-mono text-[0.68rem] uppercase">
              {tool}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex gap-6 pt-6">
          {project.live && (
            <a href={project.live} target="_blank" rel="noreferrer" className="ink-link group/link flex items-center gap-1.5 font-display text-sm uppercase">
              Live demo
              <ArrowUpRight className="size-4 transition-transform duration-300 group-hover/link:translate-x-1 group-hover/link:-translate-y-1" />
            </a>
          )}
          {project.code && (
            <a href={project.code} target="_blank" rel="noreferrer" className="ink-link flex items-center gap-2 font-display text-sm uppercase">
              <GithubIcon className="size-4" /> Source
            </a>
          )}
          {!project.live && !project.code && <span className="eyebrow">Hardware build · no public demo</span>}
        </div>
      </div>
    </motion.article>
  );
}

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
