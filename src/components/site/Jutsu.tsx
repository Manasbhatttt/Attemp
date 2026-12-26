"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import ChapterTitle from "@/components/site/ChapterTitle";
import TechIcon, { techColour } from "@/components/site/TechIcon";
import { getLenis } from "@/components/providers/SmoothScroll";
import { jutsu, nav, type Skill } from "@/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ORBIT_RADIUS = 30; // percent of the circle, from its centre to each logo

function orbitPoint(index: number, count: number, radius = ORBIT_RADIUS) {
  // Start at the top and go clockwise; rounded so server and client markup match.
  const angle = (index / count) * Math.PI * 2 - Math.PI / 2;
  return {
    left: `${Math.round((50 + Math.cos(angle) * radius) * 100) / 100}%`,
    top: `${Math.round((50 + Math.sin(angle) * radius) * 100) / 100}%`,
  };
}

function LogoTile({ skill, size = "lg" }: { skill: Skill; size?: "lg" | "sm" }) {
  const colour = techColour(skill.icon);
  return (
    <span
      className={`group/tile relative grid place-items-center border border-paper/20 bg-night text-paper transition-[color,border-color,transform] duration-300 hover:-translate-y-1 hover:border-[var(--brand)] hover:text-[var(--brand)] ${size === "lg" ? "size-[4.6rem]" : "size-16"}`}
      style={{ "--brand": colour } as React.CSSProperties}
      data-cursor={skill.name}
    >
      <TechIcon name={skill.name} icon={skill.icon} className={size === "lg" ? "size-8" : "size-7"} />
      <span className="pointer-events-none absolute top-full mt-2 font-mono text-[0.6rem] tracking-[0.18em] whitespace-nowrap uppercase opacity-60 transition-opacity group-hover/tile:opacity-100">
        {skill.name}
      </span>
    </span>
  );
}

// Skills as a summoning circle: scrolling turns the ring to the next element, and that element's
// tools burst out of the centre onto the orbit while the previous set collapses back in.
export default function Jutsu() {
  const sectionRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const chapter = nav[1];
  const group = jutsu[active];

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: ".jutsu-stage",
            start: "top top",
            end: `+=${jutsu.length * 70}%`,
            pin: true,
            scrub: 0.6,
            onUpdate: (self) => setActive(Math.min(jutsu.length - 1, Math.floor(self.progress * jutsu.length))),
          },
        });
        // A quarter turn per element brings its kanji to the top of the ring.
        timeline.to(".jutsu-ring", { rotate: -(360 / jutsu.length) * (jutsu.length - 1), ease: "none" }, 0);
        timeline.to(".jutsu-ring-label", { rotate: (360 / jutsu.length) * (jutsu.length - 1), ease: "none" }, 0);
        triggerRef.current = timeline.scrollTrigger ?? null;
        return () => {
          triggerRef.current = null;
        };
      });
      return () => media.revert();
    },
    { scope: sectionRef },
  );

  // When pinned, jump the scroll to that element's slice; otherwise switch directly.
  const select = (index: number) => {
    const trigger = triggerRef.current;
    if (!trigger) return setActive(index);
    const target = trigger.start + ((index + 0.5) / jutsu.length) * (trigger.end - trigger.start);
    getLenis()?.scrollTo(target, { duration: 1.1 });
  };

  return (
    <section id="jutsu" ref={sectionRef} className="relative border-t border-paper/10 bg-night-2">
      <div className="halftone pointer-events-none absolute inset-0" />

      <div className="relative mx-auto max-w-[84rem] px-5 pt-32 md:px-10 md:pt-44 lg:pb-0">
        <ChapterTitle chapter={chapter.chapter} numeral={chapter.numeral} kanji={chapter.kanji} title="Jutsu">
          Techniques trained so far, sorted by element. Keep scrolling to turn the circle.
        </ChapterTitle>
      </div>

      {/* Desktop: pinned summoning circle. */}
      <div className="jutsu-stage relative hidden h-svh items-center lg:flex">
        <div className="mx-auto grid w-full max-w-[84rem] grid-cols-[1fr_auto] items-center gap-12 px-10">
          <div className="max-w-md">
            <p className="font-mono text-xs tracking-[0.3em] text-paper-dim uppercase">
              Element <span className="text-paper">0{active + 1}</span> / 0{jutsu.length}
            </p>
            <AnimatePresence mode="wait">
              <motion.div
                key={group.name}
                initial={{ opacity: 0, y: 30, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -20, filter: "blur(6px)" }}
                transition={{ duration: 0.35, ease: "easeOut" }}
              >
                <p className="mt-6 font-brush text-3xl text-blood">{group.element} release</p>
                <h3 className="mt-2 font-display text-6xl leading-none uppercase">{group.name}</h3>
                <p className="mt-6 text-lg text-paper-dim">{group.note}</p>
                <p className="mt-6 font-mono text-[0.7rem] tracking-[0.2em] text-paper-dim uppercase">{group.skills.map((skill) => skill.name).join(" · ")}</p>
              </motion.div>
            </AnimatePresence>
            <div className="mt-10 flex gap-3" role="tablist" aria-label="Elements">
              {jutsu.map((item, index) => (
                <button
                  key={item.name}
                  type="button"
                  role="tab"
                  aria-selected={index === active}
                  onClick={() => select(index)}
                  className={`grid size-12 place-items-center border font-brush text-xl transition-colors duration-300 ${index === active ? "border-blood bg-blood text-night" : "border-paper/25 hover:border-paper"}`}
                  data-cursor={item.element}
                >
                  {item.kanji}
                </button>
              ))}
            </div>
          </div>

          <div className="relative aspect-square h-[min(76svh,620px)]">
            {/* The ring: element kanji around a double circle, turned by the scroll. */}
            <div className="jutsu-ring absolute inset-[6%] rounded-full border border-paper/20">
              <div className="absolute inset-[7%] rounded-full border border-dashed border-paper/15" />
              {jutsu.map((item, index) => {
                const point = orbitPoint(index, jutsu.length, 50);
                const isActive = index === active;
                return (
                  <span
                    key={item.name}
                    className="absolute -translate-x-1/2 -translate-y-1/2"
                    style={point}
                  >
                    <span
                      className={`jutsu-ring-label grid size-14 place-items-center rounded-full border font-brush text-2xl transition-colors duration-500 ${isActive ? "border-blood bg-blood text-night" : "border-paper/25 bg-night-2 text-paper-dim"}`}
                    >
                      {item.kanji}
                    </span>
                  </span>
                );
              })}
            </div>

            {/* A puff of ink each time the element changes. */}
            <AnimatePresence>
              <motion.span
                key={`smoke-${active}`}
                className="pointer-events-none absolute inset-[30%] rounded-full border-2 border-blood"
                initial={{ scale: 0.2, opacity: 0.9 }}
                animate={{ scale: 2.1, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: "easeOut" }}
              />
            </AnimatePresence>

            {/* Centre seal. */}
            <div className="absolute inset-[37%] grid place-items-center rounded-full bg-blood text-night">
              <AnimatePresence mode="wait">
                <motion.span
                  key={group.kanji}
                  className="font-brush text-[clamp(3rem,6vw,5rem)] leading-none"
                  initial={{ rotate: -90, scale: 0.3, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1 }}
                  exit={{ rotate: 90, scale: 0.3, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 18 }}
                >
                  {group.kanji}
                </motion.span>
              </AnimatePresence>
            </div>

            {/* The summoned tools: out from the centre onto the orbit, back in when the element changes. */}
            <AnimatePresence>
              {group.skills.map((skill, index) => {
                const point = orbitPoint(index, group.skills.length);
                return (
                  <motion.div
                    key={`${group.name}-${skill.name}`}
                    className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
                    initial={{ left: "50%", top: "50%", scale: 0, opacity: 0, rotate: -120 }}
                    animate={{ left: point.left, top: point.top, scale: 1, opacity: 1, rotate: 0 }}
                    exit={{ left: "50%", top: "50%", scale: 0, opacity: 0, rotate: 120, transition: { duration: 0.3, ease: "easeIn" } }}
                    transition={{ type: "spring", stiffness: 170, damping: 16, delay: 0.25 + index * 0.05 }}
                  >
                    <LogoTile skill={skill} />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Mobile and tablet: each element as its own block of logos. */}
      <div className="relative mx-auto flex max-w-[84rem] flex-col gap-16 px-5 pb-32 md:px-10 lg:hidden">
        {jutsu.map((item) => (
          <div key={item.name}>
            <div className="flex items-baseline gap-4 border-b border-paper/15 pb-4">
              <span className="font-brush text-4xl text-blood">{item.kanji}</span>
              <h3 className="font-display text-3xl uppercase">{item.name}</h3>
              <span className="ml-auto font-mono text-[0.65rem] tracking-[0.2em] text-paper-dim uppercase">{item.element}</span>
            </div>
            <p className="mt-4 text-paper-dim">{item.note}</p>
            <div className="mt-6 grid grid-cols-3 gap-x-4 gap-y-10 pb-6 sm:grid-cols-6">
              {item.skills.map((skill) => (
                <div key={skill.name} className="grid place-items-center">
                  <LogoTile skill={skill} size="sm" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
