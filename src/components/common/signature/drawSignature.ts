import { gsap } from "gsap";

// Adds the hand-writing of every <Signature> inside `root` to `timeline`, starting at `start` and
// lasting `duration` in total. Each pen stroke gets time in proportion to its length, so the hand
// moves at an even pace. Returns the timeline position where the writing ends.
export function drawSignature(timeline: gsap.core.Timeline, root: Element, start: number, duration: number): number {
  const pens = Array.from(root.querySelectorAll<SVGPathElement>(".sig-pen"));
  const lengths = pens.map((pen) => pen.getTotalLength());
  const total = lengths.reduce((sum, length) => sum + length, 0) || 1;

  let cursor = start;
  pens.forEach((pen, index) => {
    const share = (lengths[index] / total) * duration;
    timeline.fromTo(pen, { strokeDashoffset: 1.1 }, { strokeDashoffset: 0, ease: "none", duration: share }, cursor);
    cursor += share;
  });
  // The pen strokes cover all but a few edge pixels of the ink; reveal the exact outline once written.
  timeline.fromTo(root.querySelectorAll(".sig-full"), { opacity: 0 }, { opacity: 1, duration: 0.05 }, cursor);
  return cursor;
}
