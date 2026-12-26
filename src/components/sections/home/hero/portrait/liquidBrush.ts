// Where the liquid brush is and how hard it is painting, in the portrait canvas's 0..1 space
// (origin bottom-left, to match the shader). Kept apart from WebGL so the motion rules live in one place.

type Point = { x: number; y: number };

const FOLLOW_PER_60FPS = 0.2;
const PAINT_STRENGTH = 0.22;
const IDLE_AFTER_MS = 2600;

export class LiquidBrush {
  readonly from: Point = { x: 0.5, y: 0.5 };
  readonly to: Point = { x: 0.5, y: 0.5 };
  strength = 0;
  speed = 0;

  private clientX = -1;
  private clientY = -1;
  private hasPointer = false;
  private wasInside = false;
  private lastInputAt = 0;
  private idlePhase = 0;

  constructor(
    private readonly autoplay: boolean,
    // Scales the pool relative to the surface's height; a full-screen layer wants a smaller one.
    private readonly size = 1,
  ) {}

  // Remember the raw viewport position; it is mapped to the canvas every frame, so scrolling under a
  // still mouse keeps the brush in the right place.
  pointerAt(clientX: number, clientY: number, now: number) {
    this.clientX = clientX;
    this.clientY = clientY;
    this.hasPointer = true;
    this.lastInputAt = now;
  }

  pointerGone() {
    this.hasPointer = false;
  }

  // Advance one frame. `frames` is elapsed time in 60fps frames, so 120Hz screens behave the same.
  step(bounds: DOMRect, frames: number, now: number) {
    let target: Point | null = null;

    if (this.hasPointer) {
      const x = (this.clientX - bounds.left) / bounds.width;
      const y = 1 - (this.clientY - bounds.top) / bounds.height;
      if (x >= 0 && x <= 1 && y >= 0 && y <= 1) target = { x, y };
    }

    // On touch screens there is no hover, so after a pause the liquid drifts over him on its own.
    if (!target && this.autoplay && now - this.lastInputAt > IDLE_AFTER_MS) {
      this.idlePhase += frames / 60;
      target = { x: 0.5 + Math.sin(this.idlePhase * 0.7) * 0.22, y: 0.68 + Math.sin(this.idlePhase * 1.1) * 0.12 };
    }

    const inside = target !== null;
    // Entering: jump straight to the cursor so the pool doesn't streak in from wherever it last was.
    if (inside && !this.wasInside) {
      this.to.x = target!.x;
      this.to.y = target!.y;
    }
    this.wasInside = inside;

    this.from.x = this.to.x;
    this.from.y = this.to.y;
    if (target) {
      const follow = 1 - Math.pow(1 - FOLLOW_PER_60FPS, frames);
      this.to.x += (target.x - this.to.x) * follow;
      this.to.y += (target.y - this.to.y) * follow;
    }

    const travelled = Math.hypot(this.to.x - this.from.x, this.to.y - this.from.y) / Math.max(frames, 0.001);
    this.speed += (travelled * 8 - this.speed) * Math.min(1, 0.2 * frames);

    const goal = inside ? PAINT_STRENGTH : 0;
    this.strength += (goal - this.strength) * Math.min(1, 0.14 * frames);
  }

  // Fast strokes paint a little wider and harder, like flicking ink.
  get radius() {
    return (0.17 + Math.min(this.speed, 1) * 0.06) * this.size;
  }

  get paint() {
    return this.strength * (1 + Math.min(this.speed, 1.2));
  }
}

// Feed the brush from the page's pointer. Listens on the window, not the canvas, so layers under
// other content still react. Returns the function that stops listening.
export function followPointer(brush: LiquidBrush): () => void {
  const onPointerMove = (event: PointerEvent) => brush.pointerAt(event.clientX, event.clientY, performance.now());
  const onPointerEnd = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") brush.pointerGone();
  };
  const onPointerLeave = () => brush.pointerGone();
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerMove, { passive: true });
  window.addEventListener("pointerup", onPointerEnd, { passive: true });
  window.addEventListener("pointercancel", onPointerEnd, { passive: true });
  document.documentElement.addEventListener("pointerleave", onPointerLeave);

  return () => {
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerdown", onPointerMove);
    window.removeEventListener("pointerup", onPointerEnd);
    window.removeEventListener("pointercancel", onPointerEnd);
    document.documentElement.removeEventListener("pointerleave", onPointerLeave);
  };
}
