"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { GithubIcon } from "@/components/common/Decor";
import ProjectArt from "@/components/common/ProjectArt";
import type { Project } from "@/content";

// Card that tilts toward the cursor, with the art lifting off the page.
// The fixed width suits the horizontal track; grids elsewhere pass "w-full" to fill their column.
export default function ProjectCard({ project, index, widthClass = "lg:w-[440px]" }: { project: Project; index: number; widthClass?: string }) {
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
