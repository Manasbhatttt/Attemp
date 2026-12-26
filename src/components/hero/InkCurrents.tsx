// Organic contour rings, like wind or chakra drawn in a manga background. Generated, not hand-pathed,
// so they are deterministic on server and client.

function ringPath(index: number, centerX: number, centerY: number): string {
  const points = 90;
  const base = 60 + index * 46;
  let path = "";
  for (let step = 0; step <= points; step++) {
    const angle = (step / points) * Math.PI * 2;
    const wobble =
      Math.sin(angle * 3 + index * 0.7) * (10 + index * 3) +
      Math.sin(angle * 5 - index * 1.3) * (6 + index * 1.5) +
      Math.cos(angle * 2 + index) * (8 + index * 2);
    const radius = base + wobble;
    const x = Math.round((centerX + Math.cos(angle) * radius * 1.25) * 10) / 10;
    const y = Math.round((centerY + Math.sin(angle) * radius) * 10) / 10;
    path += `${step === 0 ? "M" : "L"}${x} ${y} `;
  }
  return `${path}Z`;
}

const RINGS = Array.from({ length: 12 }, (_, index) => index);

export default function InkCurrents({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g className="origin-[460px_520px] animate-[spin_160s_linear_infinite]">
        {RINGS.map((index) => (
          <path key={`a${index}`} className="ink-current" d={ringPath(index, 460, 520)} fill="none" stroke="var(--paper)" strokeOpacity={0.07} strokeWidth={1.2} />
        ))}
      </g>
      <g className="origin-[1250px_300px] animate-[spin_200s_linear_infinite_reverse]">
        {RINGS.slice(0, 8).map((index) => (
          <path key={`b${index}`} className="ink-current" d={ringPath(index + 1, 1250, 300)} fill="none" stroke="var(--paper)" strokeOpacity={0.06} strokeWidth={1.2} />
        ))}
      </g>
    </svg>
  );
}
