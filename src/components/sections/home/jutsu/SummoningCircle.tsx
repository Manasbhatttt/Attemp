"use client";

import { AnimatePresence, motion } from "framer-motion";
import LogoTile from "@/components/sections/home/jutsu/LogoTile";
import { orbitPoint } from "@/components/sections/home/jutsu/orbit";
import { jutsu, type JutsuGroup } from "@/content";

// The ring of elements with the active element's tools orbiting a centre seal.
// Jutsu turns `.jutsu-ring` and counter-turns `.jutsu-ring-label` with the scroll.
export default function SummoningCircle({ active, group }: { active: number; group: JutsuGroup }) {
  return (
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
  );
}
