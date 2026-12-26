// One wooden roller of the nav scroll: taller than the paper, with knobs at both ends.
export default function ScrollRod() {
  return (
    <span className="relative z-10 -my-1.5 flex w-3 flex-col items-center justify-between" aria-hidden="true">
      <span className="h-1.5 w-2 rounded-t-sm bg-blood" />
      <span className="w-full flex-1 rounded-sm border border-paper/25 bg-night-3" />
      <span className="h-1.5 w-2 rounded-b-sm bg-blood" />
    </span>
  );
}
