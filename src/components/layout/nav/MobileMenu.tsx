"use client";

import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { TransitionLink } from "@/components/fx/PageTransition";
import LocalTime from "@/components/layout/nav/LocalTime";
import TalkLink from "@/components/layout/nav/TalkLink";
import { pages } from "@/content";

type MobileMenuProps = { open: boolean; onOpenChange: (open: boolean) => void; pathname: string };

// Below the md breakpoint, tapping the nav scroll opens the chapters as a side sheet.
export default function MobileMenu({ open, onOpenChange, pathname }: MobileMenuProps) {
  const close = () => onOpenChange(false);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[min(85vw,22rem)] border-l border-paper/15 bg-night p-8">
        <SheetTitle className="eyebrow">Contents</SheetTitle>
        <ul className="mt-6 flex flex-col gap-6">
          {pages.map((item) => (
            <li key={item.href}>
              <TransitionLink
                href={item.href}
                onNavigate={close}
                aria-current={pathname === item.href ? "page" : undefined}
                className={`flex items-baseline gap-3 font-display text-[clamp(1.5rem,7.5vw,2.25rem)] uppercase ${pathname === item.href ? "text-blood" : ""}`}
              >
                <span className="font-brush text-base whitespace-nowrap text-blood">{item.kanji}</span>
                {item.label}
              </TransitionLink>
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-col gap-4">
          <LocalTime />
          <TalkLink className="justify-center" onClick={close} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
