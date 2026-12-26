// Label that rolls up to a red copy of itself when its parent link (a `group`) is hovered.
export default function RollLabel({ text }: { text: string }) {
  return (
    <span className="relative block overflow-hidden">
      <span className="block transition-transform duration-300 ease-out group-hover:-translate-y-full">{text}</span>
      <span className="absolute inset-0 block translate-y-full text-blood transition-transform duration-300 ease-out group-hover:translate-y-0">
        {text}
      </span>
    </span>
  );
}
