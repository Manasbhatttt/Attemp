"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { StarMark } from "@/components/common/Decor";
import { marquee } from "@/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Two bands running opposite ways. Scroll speed accelerates them and shears the type, like motion blur in a panel.
export default function Marquee() {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const forward = gsap.to(".mq-a", { xPercent: -50, duration: 34, ease: "none", repeat: -1 });
      const backward = gsap.fromTo(".mq-b", { xPercent: -50 }, { xPercent: 0, duration: 38, ease: "none", repeat: -1 });
      const skew = gsap.quickTo(".mq-text", "skewX", { duration: 0.4, ease: "power3" });

      let boost = 1;
      const trigger = ScrollTrigger.create({
        onUpdate: (self) => {
          const velocity = self.getVelocity();
          boost = Math.max(boost, 1 + Math.min(Math.abs(velocity) / 350, 6));
          skew(gsap.utils.clamp(-14, 14, velocity / -180));
        },
      });
      const settle = () => {
        const scale = forward.timeScale() + (boost - forward.timeScale()) * 0.12;
        forward.timeScale(scale);
        backward.timeScale(scale);
        boost += (1 - boost) * 0.05;
        if (boost < 1.05) skew(0);
      };
      gsap.ticker.add(settle);
      return () => {
        gsap.ticker.remove(settle);
        trigger.kill();
      };
    },
    { scope: rootRef },
  );

  const items = [...marquee, ...marquee];

  return (
    <div ref={rootRef} className="relative z-10 overflow-hidden border-y border-paper/10 py-6" aria-hidden="true">
      <div className="mq-a flex w-max items-center gap-10 whitespace-nowrap">
        {items.map((item, index) => (
          <span key={index} className="mq-text flex items-center gap-10 font-display text-5xl uppercase md:text-7xl">
            {item}
            <StarMark className="size-6 text-blood" />
          </span>
        ))}
      </div>
      <div className="mq-b mt-3 flex w-max items-center gap-10 whitespace-nowrap">
        {items.map((item, index) => (
          <span key={index} className="mq-text outline-text flex items-center gap-10 font-display text-5xl uppercase md:text-7xl">
            {item}
            <span className="font-brush text-3xl text-blood [-webkit-text-stroke:0]">忍</span>
          </span>
        ))}
      </div>
    </div>
  );
}
