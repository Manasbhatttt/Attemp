import LogoTile from "@/components/sections/home/jutsu/LogoTile";
import { jutsu } from "@/content";

// Mobile and tablet: each element as its own block of logos, no pinning.
export default function ElementList() {
  return (
    <div className="relative mx-auto flex max-w-[84rem] flex-col gap-16 px-5 pb-32 md:px-10 lg:hidden">
      {jutsu.map((item) => (
        <div key={item.name}>
          <div className="flex items-baseline gap-4 border-b border-paper/15 pb-4">
            <span className="font-brush text-4xl text-blood">{item.kanji}</span>
            <h3 className="font-display text-3xl uppercase">{item.name}</h3>
            <span className="ml-auto font-mono text-[0.65rem] tracking-[0.2em] text-paper-dim uppercase">{item.element}</span>
          </div>
          <p className="mt-4 text-paper-dim">{item.note}</p>
          <div className="mt-6 grid grid-cols-3 gap-x-4 gap-y-10 pb-6 sm:grid-cols-6">
            {item.skills.map((skill) => (
              <div key={skill.name} className="grid place-items-center">
                <LogoTile skill={skill} size="sm" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
