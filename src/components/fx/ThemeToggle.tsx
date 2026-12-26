"use client";

import { useRef, useSyncExternalStore } from "react";
import { motion } from "framer-motion";

type Theme = "dark" | "light";
const STORAGE_KEY = "theme";

// The theme lives on <html data-theme>, set before paint by the inline script in the layout.
function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}
const readTheme = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

// Sun and moon as a hanko seal: 日 (day) and 月 (moon). It flips like a card, and the new theme spreads out from it.
export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, readTheme, () => "dark" as Theme);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isLight = theme === "light";

  const toggle = () => {
    const next: Theme = isLight ? "dark" : "light";
    const apply = () => {
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Private browsing can block storage; the switch still works for this visit.
      }
    };

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reducedMotion) {
      apply();
      return;
    }
    const bounds = buttonRef.current?.getBoundingClientRect();
    if (bounds) {
      document.documentElement.style.setProperty("--vt-x", `${bounds.left + bounds.width / 2}px`);
      document.documentElement.style.setProperty("--vt-y", `${bounds.top + bounds.height / 2}px`);
    }
    document.startViewTransition(apply);
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={toggle}
      aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}
      data-cursor={isLight ? "Night" : "Day"}
      className="group relative grid size-10 place-items-center [perspective:400px]"
    >
      {/* Rays that spin around the seal in day mode, and fold away at night. */}
      <motion.svg
        viewBox="0 0 40 40"
        className="absolute inset-0 size-full text-blood"
        animate={{ rotate: isLight ? 180 : 0, scale: isLight ? 1 : 0.4, opacity: isLight ? 1 : 0 }}
        transition={{ type: "spring", stiffness: 160, damping: 16 }}
        aria-hidden="true"
      >
        {Array.from({ length: 8 }, (_, index) => (
          <line key={index} x1="20" y1="1.5" x2="20" y2="5.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" transform={`rotate(${index * 45} 20 20)`} />
        ))}
      </motion.svg>
      <motion.span
        className="relative grid size-7 place-items-center [transform-style:preserve-3d]"
        animate={{ rotateY: isLight ? 180 : 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 18 }}
      >
        <span className="seal absolute inset-0 font-brush text-sm [backface-visibility:hidden]" aria-hidden="true">
          月
        </span>
        <span
          className="absolute inset-0 grid place-items-center rounded-full bg-blood font-brush text-sm text-[#f2ebdd] [backface-visibility:hidden] [transform:rotateY(180deg)]"
          aria-hidden="true"
        >
          日
        </span>
      </motion.span>
    </button>
  );
}
