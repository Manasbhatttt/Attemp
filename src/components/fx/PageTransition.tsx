"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getLenis } from "@/components/providers/SmoothScroll";
import { pages } from "@/content";

type Navigate = (href: string) => void;
const TransitionContext = createContext<Navigate | null>(null);

const STRIPS = 5;

function titleFor(href: string): { kanji: string; label: string } {
  const path = href.split("#")[0] || "/";
  return pages.find((page) => page.href === path) ?? { kanji: "頁", label: "Page" };
}

// Page changes play like turning to a new chapter: ink strips drop in, the destination's kanji is stamped,
// the route changes underneath, and the strips lift away.
export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const overlayRef = useRef<HTMLDivElement>(null);
  const busyRef = useRef(false);
  const pendingRef = useRef<string | null>(null);
  const [title, setTitle] = useState(titleFor("/"));

  const navigate = useCallback<Navigate>(
    (href) => {
      const [path, hash] = href.split("#");
      const targetPath = path || "/";

      // Same page: just scroll to the anchor.
      if (targetPath === pathname) {
        if (hash) getLenis()?.scrollTo(`#${hash}`, { offset: -40, duration: 1.3 });
        else getLenis()?.scrollTo(0, { duration: 1.3 });
        return;
      }
      if (busyRef.current) return;
      busyRef.current = true;
      pendingRef.current = hash ? `#${hash}` : null;
      setTitle(titleFor(targetPath));

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        router.push(href);
        return;
      }

      const overlay = overlayRef.current;
      gsap
        .timeline({ onComplete: () => router.push(targetPath) })
        .set(overlay, { visibility: "visible" })
        .fromTo(".pt-strip", { yPercent: -101 }, { yPercent: 0, duration: 0.55, ease: "expo.inOut", stagger: 0.05 })
        .fromTo(".pt-title", { opacity: 0, scale: 1.6, rotate: -8 }, { opacity: 1, scale: 1, rotate: 0, duration: 0.4, ease: "expo.out" }, "-=0.15");
    },
    [pathname, router],
  );

  // When the new route has rendered, jump to the top (or the anchor) and lift the strips.
  useEffect(() => {
    if (!busyRef.current) return;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);

    const frame = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      if (pendingRef.current) getLenis()?.scrollTo(pendingRef.current, { offset: -40, immediate: true, force: true });
      gsap
        .timeline({
          onComplete: () => {
            gsap.set(overlayRef.current, { visibility: "hidden" });
            busyRef.current = false;
          },
        })
        .to(".pt-title", { opacity: 0, y: -30, duration: 0.25, ease: "power2.in" })
        .to(".pt-strip", { yPercent: 101, duration: 0.6, ease: "expo.inOut", stagger: 0.05 }, "-=0.05");
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return (
    <TransitionContext.Provider value={navigate}>
      {children}
      <div ref={overlayRef} className="pointer-events-none invisible fixed inset-0 z-[96]" aria-hidden="true">
        <div className="absolute inset-0 flex">
          {Array.from({ length: STRIPS }, (_, index) => (
            <div key={index} className="pt-strip relative h-full flex-1 border-r border-paper/10 bg-night">
              <div className="halftone absolute inset-0" />
            </div>
          ))}
        </div>
        <div className="pt-title absolute inset-0 grid place-items-center opacity-0">
          <div className="text-center">
            <p className="font-brush text-[clamp(5rem,14vw,11rem)] leading-none text-paper">{title.kanji}</p>
            <p className="mt-4 font-mono text-xs tracking-[0.5em] text-blood uppercase">{title.label}</p>
          </div>
        </div>
      </div>
    </TransitionContext.Provider>
  );
}

type TransitionLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
  onNavigate?: () => void;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "onClick">;

// A normal link for crawlers and new tabs; a left click runs the chapter-turn transition instead.
export function TransitionLink({ href, children, className, onNavigate, ...rest }: TransitionLinkProps) {
  const navigate = useContext(TransitionContext);
  return (
    <a
      href={href}
      className={className}
      onClick={(event) => {
        if (!navigate || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
        event.preventDefault();
        onNavigate?.();
        navigate(href);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
