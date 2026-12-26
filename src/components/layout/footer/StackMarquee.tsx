import TechIcon from "@/components/common/TechIcon";
import { jutsu } from "@/content";

const SKILLS = jutsu.flatMap((group) => group.skills);

// His tools as a slow logo strip, the way a team page lists its partners. Pure CSS animation:
// two identical runs side by side, shifted by half, so the loop is seamless.
export default function StackMarquee({ className }: { className?: string }) {
  return (
    <div className={`overflow-hidden ${className ?? ""}`} aria-label="Tools I use">
      <ul className="flex w-max animate-[marquee_22s_linear_infinite] items-center motion-reduce:animate-none">
        {[0, 1].map((run) =>
          SKILLS.map((skill) => (
            <li key={`${run}-${skill.name}`} aria-hidden={run === 1} className="flex shrink-0 items-center gap-3 px-6 text-blood md:px-9">
              <TechIcon name={skill.name} icon={skill.icon} className="size-7 md:size-8" />
              <span className="font-display text-sm whitespace-nowrap uppercase md:text-base">{skill.name}</span>
            </li>
          )),
        )}
      </ul>
    </div>
  );
}
