import Image from "next/image";
import { ArrowUp } from "lucide-react";
import InkCurrents from "@/components/common/InkCurrents";
import { GithubIcon, LinkedinIcon } from "@/components/common/Decor";
import { TransitionLink } from "@/components/fx/PageTransition";
import FooterLinkColumn, { FooterLinkLabel } from "@/components/layout/footer/FooterLinkColumn";
import FooterStatement from "@/components/layout/footer/FooterStatement";
import StackMarquee from "@/components/layout/footer/StackMarquee";
import TalkButton from "@/components/layout/footer/TalkButton";
import { PORTRAIT } from "@/components/sections/home/hero/portrait/portraitAssets";
import { pages, profile } from "@/content";

const socials = [
  { label: "GitHub", href: profile.links.github, icon: GithubIcon },
  { label: "LinkedIn", href: profile.links.linkedin, icon: LinkedinIcon },
];

// The last spread: a dark panel inside a red frame, with the closing line and his signature up top,
// pages on the left, socials on the right, him standing at the bottom over a strip of his tools.
// On small screens the side columns drop below the portrait instead of flanking it.
export default function Footer() {
  return (
    <footer id="contact" className="bg-blood px-2 pt-2 md:px-3.5 md:pt-3.5">
      <div className="relative isolate flex flex-col overflow-hidden rounded-[20px] bg-night md:rounded-[32px] lg:h-[calc(100svh-4.5rem)] lg:min-h-[700px]">
        <InkCurrents speed="brisk" className="absolute inset-0 -z-20 size-full" />

        {/* The frame's tab dips into the panel, carrying the end-of-chapter mark. */}
        <svg viewBox="0 0 360 40" className="absolute top-0 left-1/2 z-10 h-8 w-[min(70vw,360px)] -translate-x-1/2 md:h-10" aria-hidden="true">
          <path d="M0 0 H360 C342 0 334 6 328 18 C321 32 310 40 294 40 H66 C50 40 39 32 32 18 C26 6 18 0 0 0 Z" fill="var(--blood)" />
        </svg>
        <p className="absolute top-1 left-1/2 z-10 -translate-x-1/2 font-mono text-[0.6rem] tracking-[0.3em] whitespace-nowrap text-paper uppercase md:top-2 md:text-[0.65rem]">
          <span className="font-brush text-sm tracking-normal">つづく</span> · to be continued
        </p>

        <div className="flex items-center justify-between px-5 pt-12 md:px-8 md:pt-8">
          <TransitionLink href="/" className="group flex items-center gap-3" aria-label={`${profile.name}, home`}>
            <span className="seal size-10 font-brush text-lg transition-transform duration-300 group-hover:-rotate-12">忍</span>
            <span className="font-display text-sm leading-none uppercase">
              {profile.firstName}
              <br />
              {profile.lastName}
            </span>
          </TransitionLink>
          <a href="#top" className="group grid size-11 place-items-center bg-paper text-night transition-colors hover:bg-hot hover:text-paper" aria-label="Back to top" data-cursor="Up">
            <ArrowUp className="size-5 transition-transform duration-300 group-hover:-translate-y-0.5" />
          </a>
        </div>

        <div className="relative z-10 px-5 pt-16 md:pt-14 lg:pt-[6vh]">
          <FooterStatement />
        </div>

        {/* Portrait with its sun, standing on the bottom edge. */}
        <div className="pointer-events-none relative mx-auto mt-6 h-[min(52svh,420px)] w-full lg:absolute lg:bottom-0 lg:left-1/2 lg:mt-0 lg:h-[54%] lg:-translate-x-1/2">
          <span className="absolute bottom-[22%] left-1/2 aspect-square h-[72%] -translate-x-1/2 rounded-full bg-blood" aria-hidden="true" />
          <StackMarquee className="absolute inset-x-0 bottom-[16%]" />
          <Image
            src={PORTRAIT.src}
            alt=""
            width={PORTRAIT.width}
            height={PORTRAIT.height}
            sizes="(min-width: 1024px) 40vw, 80vw"
            className="relative mx-auto h-full w-auto object-contain object-bottom"
          />
        </div>

        <div className="grid grid-cols-2 gap-8 px-5 pt-10 pb-28 lg:contents">
          <FooterLinkColumn title="Pages" className="lg:absolute lg:top-1/2 lg:left-[9%] lg:-translate-y-1/4">
            {pages.map((page) => (
              <li key={page.href}>
                <TransitionLink href={page.href}>
                  <FooterLinkLabel>{page.label}</FooterLinkLabel>
                </TransitionLink>
              </li>
            ))}
            <li className="mt-3">
              <a href={`mailto:${profile.email}`}>
                <FooterLinkLabel accent>Email</FooterLinkLabel>
              </a>
            </li>
          </FooterLinkColumn>

          <FooterLinkColumn title="Find me on" className="lg:absolute lg:top-1/2 lg:right-[9%] lg:-translate-y-1/4">
            {socials.map((social) => (
              <li key={social.label}>
                <a href={social.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2" data-cursor="Open">
                  <FooterLinkLabel>
                    <social.icon className="mr-2 inline size-5 align-[-0.1em]" />
                    {social.label}
                  </FooterLinkLabel>
                </a>
              </li>
            ))}
            <li className="mt-3 font-mono text-[0.65rem] tracking-[0.2em] text-paper-dim normal-case">{profile.location}</li>
          </FooterLinkColumn>
        </div>

        <div className="absolute bottom-5 left-1/2 z-20 -translate-x-1/2 md:bottom-7">
          <TalkButton />
        </div>
      </div>

      <div className="flex flex-col items-center justify-between gap-2 px-3 py-3 font-mono text-[0.65rem] tracking-[0.18em] text-paper uppercase sm:flex-row md:px-5">
        <p>
          © {profile.name} · {profile.role}
        </p>
        <p className="flex gap-5">
          <a href={profile.links.github} target="_blank" rel="noreferrer" className="hover:text-night">
            GitHub
          </a>
          <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="hover:text-night">
            LinkedIn
          </a>
          <a href="#top" className="hover:text-night">
            Back to top
          </a>
        </p>
      </div>
    </footer>
  );
}
