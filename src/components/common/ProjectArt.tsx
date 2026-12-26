// Ink-drawn cover art for each project, so panels share one hand instead of mismatched screenshots.

const ink = "var(--paper)";
const hot = "var(--hot)";
const blood = "var(--blood)";
const stroke = { stroke: ink, strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

function Verity() {
  return (
    <g>
      <rect x="40" y="60" width="120" height="150" fill="var(--night-2)" {...stroke} />
      <rect x="160" y="60" width="120" height="150" fill="var(--night-2)" {...stroke} />
      {[90, 110, 130, 150, 170].map((y) => (
        <g key={y}>
          <line x1="58" y1={y} x2="142" y2={y} {...stroke} strokeWidth={2} />
          <line x1="178" y1={y} x2={y === 130 ? 230 : 262} y2={y} {...stroke} strokeWidth={2} />
        </g>
      ))}
      <rect x="178" y="122" width="52" height="16" fill={hot} />
      <circle cx="230" cy="175" r="44" fill="none" {...stroke} strokeWidth={6} />
      <line x1="262" y1="207" x2="300" y2="245" {...stroke} strokeWidth={10} />
    </g>
  );
}

function TrashTalk() {
  return (
    <g>
      <path d="M95 90 L225 90 L210 240 L110 240 Z" fill="var(--night-2)" {...stroke} />
      <rect x="82" y="72" width="156" height="20" fill={ink} />
      <rect x="140" y="58" width="40" height="14" fill="none" {...stroke} />
      {[130, 160, 190].map((x) => (
        <line key={x} x1={x} y1="112" x2={x - 4} y2="220" {...stroke} />
      ))}
      <path d="M248 120 a22 22 0 1 1 0 0.1" fill="none" stroke={hot} strokeWidth={6} />
      <path d="M262 112 l10 8 l-12 6" fill="none" stroke={hot} strokeWidth={5} strokeLinejoin="round" />
      <circle cx="60" cy="150" r="12" fill={hot} />
    </g>
  );
}

function BloodReport() {
  return (
    <g>
      <rect x="60" y="50" width="140" height="190" fill="var(--night-2)" {...stroke} />
      {[85, 105, 125].map((y) => (
        <line key={y} x1="80" y1={y} x2="180" y2={y} {...stroke} strokeWidth={2} />
      ))}
      <polyline points="80,190 105,190 115,160 130,215 145,170 155,190 180,190" fill="none" stroke={blood} strokeWidth={4} strokeLinejoin="round" />
      <path d="M250 90 C250 90 290 145 290 175 a40 40 0 0 1 -80 0 C210 145 250 90 250 90 Z" fill={blood} {...stroke} />
      <path d="M232 172 a18 18 0 0 0 14 22" fill="none" stroke="var(--paper)" strokeWidth={4} strokeLinecap="round" />
    </g>
  );
}

function Weather() {
  return (
    <g>
      <path
        d="M90 170 a35 35 0 0 1 10 -68 a55 55 0 0 1 104 -12 a42 42 0 0 1 26 80 Z"
        fill="var(--night-2)"
        {...stroke}
        strokeWidth={4}
      />
      {[110, 145, 180, 215].map((x, index) => (
        <line key={x} x1={x} y1={190 + (index % 2) * 10} x2={x - 16} y2={240 + (index % 2) * 10} {...stroke} strokeWidth={4} />
      ))}
      <polygon points="175,175 155,215 172,215 160,250 200,200 180,200 192,175" fill={hot} {...stroke} />
    </g>
  );
}

function Voice() {
  return (
    <g>
      <rect x="135" y="55" width="50" height="100" rx="25" fill="var(--night-2)" {...stroke} strokeWidth={4} />
      <path d="M110 125 a50 50 0 0 0 100 0" fill="none" {...stroke} strokeWidth={4} />
      <line x1="160" y1="175" x2="160" y2="205" {...stroke} strokeWidth={4} />
      <line x1="130" y1="207" x2="190" y2="207" {...stroke} strokeWidth={4} />
      {[40, 60, 80, 240, 260, 280].map((x, index) => {
        const height = [26, 52, 34, 40, 60, 24][index];
        return <line key={x} x1={x} y1={130 - height / 2} x2={x} y2={130 + height / 2} stroke={hot} strokeWidth={8} strokeLinecap="round" />;
      })}
    </g>
  );
}

const art: Record<string, () => React.JSX.Element> = {
  verity: Verity,
  "trash-talk": TrashTalk,
  blood: BloodReport,
  weather: Weather,
  voice: Voice,
};

export default function ProjectArt({ id, className }: { id: string; className?: string }) {
  const Drawing = art[id];
  if (!Drawing) return null;
  return (
    <svg className={className} viewBox="0 0 320 290" role="img" aria-hidden="true">
      <Drawing />
    </svg>
  );
}
