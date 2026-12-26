"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { profile } from "@/content";

// Cycles through what he builds, each word rolling up out of a slot.
export default function CraftRotator() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % profile.craft.length), 2200);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <span className="relative inline-flex overflow-hidden align-bottom text-blood">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={profile.craft[index]}
          initial={{ y: "100%" }}
          animate={{ y: "0%" }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.5, ease: [0.7, 0, 0.2, 1] }}
          className="inline-block"
        >
          {profile.craft[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
