import { missions, profile } from "@/content";

// Bottom-left of the hero: what he is doing right now, as a ninja mission card.
// Below lg it would cover the portrait, so smaller screens get MissionPill under the name instead.
export default function MissionCard() {
  const current = missions[0];
  return (
    <div className="hero-side absolute bottom-10 left-10 z-10 hidden w-64 border border-paper/20 bg-night/70 p-4 backdrop-blur-sm lg:block">
      <div className="flex items-center justify-between">
        <span className="eyebrow">現在 · Current mission</span>
        <LiveDot />
      </div>
      <p className="mt-3 font-display text-lg leading-tight uppercase">{current.title}</p>
      <p className="mt-1 text-xs leading-snug text-paper-dim">{current.org}</p>
      <div className="mt-3 flex items-center gap-2 border-t border-paper/15 pt-3">
        <span className="seal size-6 text-xs">{current.rank}</span>
        <span className="font-mono text-[0.62rem] tracking-[0.2em] text-paper-dim uppercase">Rank · {profile.location}</span>
      </div>
    </div>
  );
}

function LiveDot() {
  return (
    <span className="relative flex size-2">
      <span className="absolute inline-flex size-full animate-ping rounded-full bg-blood opacity-70" />
      <span className="relative inline-flex size-2 rounded-full bg-blood" />
    </span>
  );
}

// Compact one-line version of the mission card for phones and tablets.
export function MissionPill({ className }: { className?: string }) {
  const current = missions[0];
  return (
    <p className={`flex items-center gap-2.5 border border-paper/20 bg-night/70 px-3 py-1.5 font-mono text-[0.62rem] tracking-[0.18em] uppercase backdrop-blur-sm ${className ?? ""}`}>
      <LiveDot />
      <span className="text-paper">{current.title}</span>
      <span className="text-paper-dim">· {profile.location.split(",")[0]}</span>
    </p>
  );
}
