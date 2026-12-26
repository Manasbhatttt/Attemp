import TechIcon, { techColour } from "@/components/common/TechIcon";
import type { Skill } from "@/content";

// One tool's logo in a square tile; hovering lights it in the tool's own brand colour.
export default function LogoTile({ skill, size = "lg" }: { skill: Skill; size?: "lg" | "sm" }) {
  const colour = techColour(skill.icon);
  return (
    <span
      className={`group/tile relative grid place-items-center border border-paper/20 bg-night text-paper transition-[color,border-color,transform] duration-300 hover:-translate-y-1 hover:border-[var(--brand)] hover:text-[var(--brand)] ${size === "lg" ? "size-[4.6rem]" : "size-16"}`}
      style={{ "--brand": colour } as React.CSSProperties}
      data-cursor={skill.name}
    >
      <TechIcon name={skill.name} icon={skill.icon} className={size === "lg" ? "size-8" : "size-7"} />
      <span className="pointer-events-none absolute top-full mt-2 font-mono text-[0.6rem] tracking-[0.18em] whitespace-nowrap uppercase opacity-60 transition-opacity group-hover/tile:opacity-100">
        {skill.name}
      </span>
    </span>
  );
}
