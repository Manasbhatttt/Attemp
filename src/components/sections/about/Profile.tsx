"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import ChapterTitle from "@/components/common/ChapterTitle";
import { nav, profile, story } from "@/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const numberFormat = new Intl.NumberFormat("en-US");

export default function Profile() {
  const rootRef = useRef<HTMLElement>(null);
  const chapter = nav[0];

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        // The portrait opens out of a narrow panel as it scrolls in.
        gsap.fromTo(
          ".pf-frame",
          { clipPath: "inset(22% 18% 22% 18%)" },
          { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: ".pf-frame", start: "top 90%", end: "top 25%", scrub: true } },
        );
        gsap.fromTo(".pf-image", { scale: 1.3 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".pf-frame", start: "top 90%", end: "bottom top", scrub: true } });

        // The story reads itself in, word by word, as you scroll.
        gsap.fromTo(
          ".pf-word",
          { opacity: 0.12 },
          { opacity: 1, stagger: 0.05, ease: "none", scrollTrigger: { trigger: ".pf-story", start: "top 80%", end: "bottom 50%", scrub: true } },
        );
      });

      // Counters run once, even with reduced motion (they just finish instantly there).
      gsap.utils.toArray<HTMLElement>(".pf-count").forEach((element) => {
        const target = Number(element.dataset.value);
        const counter = { value: 0 };
        ScrollTrigger.create({
          trigger: element,
          start: "top 90%",
          once: true,
          onEnter: () =>
            gsap.to(counter, {
              value: target,
              duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1.8,
              ease: "power3.out",
              onUpdate: () => {
                element.textContent = numberFormat.format(Math.round(counter.value));
              },
            }),
        });
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  const words = story.narration.join(" ").split(" ");

  return (
    <section id="profile" ref={rootRef} className="mx-auto max-w-[84rem] px-5 py-32 md:px-10 md:py-44">
      <ChapterTitle chapter={chapter.chapter} numeral={chapter.numeral} kanji={chapter.kanji} title="The profile" />

      <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <figure className="pf-frame group relative aspect-[4/5] overflow-hidden bg-night-2 lg:sticky lg:top-24 lg:self-start" data-cursor="Hi!">
          <Image
            src="/images/manas.jpg"
            alt={`Portrait of ${profile.name}`}
            fill
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="pf-image object-cover object-top contrast-[1.15] grayscale transition-[filter] duration-700 group-hover:grayscale-0"
          />
          <div className="halftone absolute inset-0 mix-blend-overlay" />
          <figcaption className="absolute bottom-0 left-0 flex items-center gap-3 bg-night px-4 py-3">
            <span className="seal size-7 font-brush text-sm">人</span>
            <span className="font-mono text-[0.65rem] tracking-[0.25em] uppercase">
              {profile.name} · {profile.katakana}
            </span>
          </figcaption>
        </figure>

        <div className="flex flex-col justify-between gap-16">
          <p className="pf-story font-display text-[clamp(1.6rem,3vw,2.6rem)] leading-[1.25]">
            {words.map((word, index) => (
              <span key={index} className="pf-word">
                {word}{" "}
              </span>
            ))}
          </p>

          <blockquote className="relative border-l-2 border-blood pl-6">
            <p className="text-xl leading-relaxed text-paper md:text-2xl">&ldquo;{story.speech}&rdquo;</p>
            <footer className="eyebrow mt-3">Manas, on picking tickets</footer>
          </blockquote>

          <dl className="grid grid-cols-1 divide-y divide-paper/10 border-y border-paper/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {story.stats.map((stat) => (
              <div key={stat.label} className="group py-6 sm:px-6 sm:first:pl-0">
                <dt className="sr-only">{stat.label}</dt>
                <dd>
                  <span className="font-display text-[clamp(2.6rem,4.2vw,4rem)] leading-none transition-colors duration-300 group-hover:text-blood">
                    <span className="pf-count" data-value={stat.value}>
                      {numberFormat.format(stat.value)}
                    </span>
                    {stat.suffix}
                  </span>
                  <span className="mt-3 block text-sm text-paper-dim">{stat.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
