"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Copy, Mail } from "lucide-react";
import Embers from "@/components/fx/Embers";
import KineticText from "@/components/fx/KineticText";
import Magnet from "@/components/Magnet";
import { GithubIcon, LinkedinIcon } from "@/components/site/Decor";
import { nav, profile } from "@/content";

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const chapter = nav[4];

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked (permissions, insecure origin); the mail client is the fallback.
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const rows = [
    { label: "Email", value: profile.email, href: `mailto:${profile.email}`, icon: Mail, external: false },
    { label: "LinkedIn", value: "in/manas-bhatt", href: profile.links.linkedin, icon: LinkedinIcon, external: true },
    { label: "GitHub", value: "@manasbhatttt", href: profile.links.github, icon: GithubIcon, external: true },
  ];

  return (
    <section id="contact" className="relative isolate overflow-hidden border-t border-paper/10 py-32 md:py-44">
      <Embers className="absolute inset-0 -z-10 size-full" density={60} />
      <p
        className="pointer-events-none absolute -bottom-16 left-1/2 -z-10 -translate-x-1/2 font-brush text-[clamp(8rem,24vw,24rem)] leading-none whitespace-nowrap text-paper/[0.04]"
        aria-hidden="true"
      >
        {chapter.kanji}
      </p>

      <div className="mx-auto max-w-[84rem] px-5 md:px-10">
        <p className="eyebrow">
          <span className="font-brush text-sm tracking-normal text-blood">第{chapter.numeral}章</span> · Chapter {chapter.chapter} · Contact
        </p>
        <h2 className="mt-6 font-display text-[clamp(3rem,10vw,9.5rem)] leading-[0.9] uppercase">
          <KineticText text="Got a hard" className="block" />
          <KineticText text="ticket?" className="block" letterClassName="outline-text" delay={0.15} />
        </h2>
        <p className="mt-8 max-w-xl text-lg leading-relaxed text-paper-dim">
          Hiring, collaborating, or just want to talk shop. My inbox is open and every message gets read.
        </p>

        <ul className="mt-16 border-t border-paper/15">
          {rows.map((row) => (
            <li key={row.label} className="border-b border-paper/15">
              <a
                href={row.href}
                target={row.external ? "_blank" : undefined}
                rel={row.external ? "noreferrer" : undefined}
                data-cursor={row.external ? "Open" : "Write"}
                className="group relative grid grid-cols-[auto_1fr_auto] items-center gap-5 overflow-hidden py-7 md:grid-cols-[10rem_1fr_auto] md:py-9"
              >
                <span className="absolute inset-0 origin-bottom scale-y-0 bg-paper transition-transform duration-500 ease-[cubic-bezier(.7,0,.2,1)] group-hover:scale-y-100" />
                <span className="relative flex items-center gap-3 font-mono text-xs tracking-[0.2em] text-paper-dim uppercase transition-colors duration-300 group-hover:text-night">
                  <row.icon className="size-4" />
                  <span className="hidden md:inline">{row.label}</span>
                </span>
                <span className="relative font-display text-[clamp(1.3rem,3.6vw,3.2rem)] leading-none break-all uppercase transition-all duration-500 group-hover:translate-x-4 group-hover:text-night">
                  {row.value}
                </span>
                <ArrowUpRight className="relative size-8 transition-all duration-500 group-hover:rotate-45 group-hover:text-blood" />
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-12 flex flex-wrap items-center gap-5">
          <Magnet padding={50} magnetStrength={3}>
            <a href={`mailto:${profile.email}`} className="btn-slip" data-cursor="Write">
              Send an email
            </a>
          </Magnet>
          <Magnet padding={50} magnetStrength={3}>
            <button type="button" onClick={copyEmail} className="btn-slip is-ghost" data-cursor="Copy">
              <Copy className="size-4" /> Copy address
            </button>
          </Magnet>
          <AnimatePresence>
            {copied && (
              <motion.span
                role="status"
                initial={{ opacity: 0, scale: 2.2, rotate: -20 }}
                animate={{ opacity: 1, scale: 1, rotate: -8 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ type: "spring", stiffness: 500, damping: 18 }}
                className="seal gap-0.5 px-3 py-2 text-xs"
              >
                <span className="font-brush text-xl">済</span>
                Copied
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
