"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import ChapterTitle from "@/components/common/ChapterTitle";
import { getLenis } from "@/components/providers/SmoothScroll";
import ElementList from "@/components/sections/home/jutsu/ElementList";
import SummoningCircle from "@/components/sections/home/jutsu/SummoningCircle";
import { jutsu, nav } from "@/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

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

          <SummoningCircle active={active} group={group} />
        </div>
      </div>

      <ElementList />
    </section>
  );
}
