import { StarMark } from "@/components/site/Decor";
import { profile } from "@/content";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-paper/10">
      <div className="mx-auto flex max-w-[84rem] flex-col gap-10 px-5 py-14 md:flex-row md:items-end md:justify-between md:px-10">
        <div>
          <p className="font-brush text-7xl leading-none text-paper md:text-8xl">つづく</p>
          <p className="eyebrow mt-4">To be continued · {profile.name} · {profile.location}</p>
        </div>
        <a href="#top" className="group flex items-center gap-4 font-mono text-xs tracking-[0.25em] uppercase" data-cursor="Up">
          Back to cover
          <span className="grid size-14 place-items-center border border-paper/25 transition-colors duration-300 group-hover:border-blood group-hover:bg-blood">
            <StarMark className="size-6 text-paper transition-transform duration-700 ease-out group-hover:rotate-[360deg]" />
          </span>
        </a>
      </div>
    </footer>
  );
}
