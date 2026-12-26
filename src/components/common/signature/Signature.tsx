import { useId } from "react";
import { SIGNATURE_INK, SIGNATURE_PEN, SIGNATURE_VIEWBOX } from "@/components/common/signature/signaturePaths";

type SignatureProps = { className?: string };

// The real ink outline, revealed through a mask of thick pen strokes. Animating each .sig-pen's
// stroke-dashoffset from 1.1 to 0, in order, writes the signature; .sig-full then fades in the
// unmasked ink so no pixel the pen strokes miss is left blank. Rendered fully written by default,
// so it reads correctly without JavaScript or with reduced motion.
export default function Signature({ className }: SignatureProps) {
  // useId output contains characters that break url(#id) references, so keep it alphanumeric.
  const maskId = `signature-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  return (
    <svg viewBox={SIGNATURE_VIEWBOX} className={className} fill="currentColor" aria-hidden="true">
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="840" height="500">
          {SIGNATURE_PEN.map((d) => (
            <path
              key={d}
              className="sig-pen"
              d={d}
              fill="none"
              stroke="white"
              strokeWidth={24}
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              // A gap longer than the dash means no zero-length dash (a stray round-cap dot) shows at the start.
              strokeDasharray="1 1.2"
              strokeDashoffset="0"
            />
          ))}
        </mask>
      </defs>
      <path d={SIGNATURE_INK} fillRule="evenodd" mask={`url(#${maskId})`} />
      <path className="sig-full" d={SIGNATURE_INK} fillRule="evenodd" opacity={0} />
    </svg>
  );
}
