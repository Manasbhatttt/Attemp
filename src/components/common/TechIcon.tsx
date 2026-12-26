import {
  siCrewai,
  siDocker,
  siFastapi,
  siGit,
  siGooglecloud,
  siJavascript,
  siLangchain,
  siLaravel,
  siLinux,
  siMysql,
  siNextdotjs,
  siNodedotjs,
  siPhp,
  siPostgresql,
  siPython,
  siReact,
  siRedis,
  siTailwindcss,
  siTensorflow,
  siTypescript,
  siVercel,
  type SimpleIcon,
} from "simple-icons";

// Named imports keep the bundle to the icons used; content.ts refers to them by export name.
const ICONS: Record<string, SimpleIcon> = {
  siCrewai,
  siDocker,
  siFastapi,
  siGit,
  siGooglecloud,
  siJavascript,
  siLangchain,
  siLaravel,
  siLinux,
  siMysql,
  siNextdotjs,
  siNodedotjs,
  siPhp,
  siPostgresql,
  siPython,
  siReact,
  siRedis,
  siTailwindcss,
  siTensorflow,
  siTypescript,
  siVercel,
};

// Near-black brand colours (Next.js, Vercel) would vanish on the dark theme, so they use the ink colour instead.
function brandColour(hex: string): string {
  const value = parseInt(hex, 16);
  const luminance = 0.2126 * ((value >> 16) & 255) + 0.7152 * ((value >> 8) & 255) + 0.0722 * (value & 255);
  return luminance < 40 ? "var(--paper)" : `#${hex}`;
}

export function techColour(icon?: string): string {
  const found = icon ? ICONS[icon] : undefined;
  return found ? brandColour(found.hex) : "var(--blood)";
}

type TechIconProps = { name: string; icon?: string; className?: string };

// Brand logo from simple-icons, or a monogram for tools it doesn't carry (AWS, ChromaDB).
export default function TechIcon({ name, icon, className }: TechIconProps) {
  const found = icon ? ICONS[icon] : undefined;
  if (!found) {
    return (
      <span className={`grid place-items-center font-display leading-none ${className ?? ""}`} aria-hidden="true">
        <span className="text-[0.8rem] tracking-tight">{name.slice(0, 3).toUpperCase()}</span>
      </span>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d={found.path} />
    </svg>
  );
}
