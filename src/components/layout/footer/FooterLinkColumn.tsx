import type { ReactNode } from "react";

type FooterLinkColumnProps = { title: string; children: ReactNode; className?: string };

// A small mono heading over a stack of big condensed links.
export default function FooterLinkColumn({ title, children, className }: FooterLinkColumnProps) {
  return (
    <nav aria-label={title} className={`flex flex-col items-center gap-3 text-center ${className ?? ""}`}>
      <p className="eyebrow">{title}</p>
      <ul className="flex flex-col items-center gap-1 font-display text-[clamp(1.25rem,2.1vw,2rem)] leading-tight uppercase">
        {children}
      </ul>
    </nav>
  );
}

// The label inside every column link: a solid red block rises behind the letters on hover.
export function FooterLinkLabel({ children, accent = false }: { children: ReactNode; accent?: boolean }) {
  return (
    <span className={`group/link relative inline-block px-1.5 ${accent ? "text-blood" : ""}`}>
      <span className="absolute inset-0 -z-10 origin-bottom scale-y-0 bg-blood transition-transform duration-300 ease-out group-hover/link:scale-y-100" />
      <span className="transition-colors duration-300 group-hover/link:text-paper">{children}</span>
    </span>
  );
}
