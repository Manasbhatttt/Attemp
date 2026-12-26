"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { onIntroDone } from "@/lib/intro";

gsap.registerPlugin(ScrollTrigger);

let activeLenis: Lenis | null = null;

// The intro and the chapter rail need to pause or drive scrolling; they reach Lenis through here.
export function getLenis(): Lenis | null {
  return activeLenis;
}

// Lenis drives the scroll; GSAP's ticker drives Lenis, so ScrollTrigger and Lenis never disagree about position.
export default function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    // Web fonts land after first layout and change section heights; pinned sections must re-measure then,
    // or the pin starts at a stale offset.
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) ScrollTrigger.refresh();
    });
    const stopListening = onIntroDone(() => requestAnimationFrame(() => ScrollTrigger.refresh()));
    const cleanupRefresh = () => {
      cancelled = true;
      stopListening();
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return cleanupRefresh;

    const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -40 } });
    activeLenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      cleanupRefresh();
      gsap.ticker.remove(tick);
      lenis.destroy();
      activeLenis = null;
    };
  }, []);

  return <>{children}</>;
}
