// The hero cutout and where his face sits in it, measured with macOS Vision face detection
// (normalised 0..1, origin top-left). The canvas is padded so the face is on the vertical centre line,
// with headroom on top so the anime layer's taller hair isn't clipped.
type Portrait = {
  src: string;
  width: number;
  height: number;
  face: { x: number; y: number; width: number; height: number };
  // Optional hand-made anime version of the same photo, same size and framing. When set, the liquid
  // reveals it instead of the procedural manga render and mask.
  anime: string | null;
};

export const PORTRAIT: Portrait = {
  src: "/images/manas-hero-v5.webp",
  width: 1447,
  height: 1710,
  face: { x: 0.3804, y: 0.1898, width: 0.2351, height: 0.1989 },
  // Same canvas as the photo, with the character scaled and placed so its eyes sit on his.
  anime: "/images/hero-anime.webp",
};

// Where the mask lands relative to the face box: a bit wider than his face, ears rising into his hair.
// The mask is drawn on a 200 x 240 grid with its eye line at y 116.
const MASK_GRID = { width: 200, height: 240, eyeY: 116 } as const;
export const MASK_PLACEMENT = { widthScale: 1.42, faceEyeLine: 0.3 } as const;

const INK = "#0e0d0c";
const PORCELAIN = "#f1ede5";
const RED = "#e0303f";

// An original porcelain animal mask in the spirit of anime black-ops masks: pointed ears, narrow eye
// slits, red markings, and a hairline crack down one side for the two personalities behind it.
// Rasterised to a texture at runtime.
export const MASK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MASK_GRID.width} ${MASK_GRID.height}" width="800" height="960">
  <g stroke-linecap="round" stroke-linejoin="round">
    <path d="M100 232 C80 232 62 220 50 198 C38 176 30 150 30 120 C30 98 33 78 38 62 L34 14 L72 46 C82 42 91 40 100 40 C109 40 118 42 128 46 L166 14 L162 62 C167 78 170 98 170 120 C170 150 162 176 150 198 C138 220 120 232 100 232 Z" fill="${PORCELAIN}" stroke="${INK}" stroke-width="3"/>
    <path d="M41 27 L65 48 L44 61 Z M159 27 L135 48 L156 61 Z" fill="${INK}" fill-opacity="0.75"/>
    <path d="M100 42 C109 42 118 44 128 48 L164 18 L160 62 C165 78 168 98 168 120 C168 150 160 176 148 198 C136 219 119 230 100 230 Z" fill="${INK}" fill-opacity="0.1"/>
    <path d="M58 168 C70 186 84 194 100 194 C116 194 130 186 142 168" fill="none" stroke="${INK}" stroke-opacity="0.16" stroke-width="2.5"/>
    <path d="M100 54 C93 64 94 75 100 84 C106 75 107 64 100 54 Z" fill="${RED}"/>
    <path d="M52 95 C63 85 78 83 89 88 M148 95 C137 85 122 83 111 88" fill="none" stroke="${RED}" stroke-width="4.5"/>
    <path d="M48 117 C60 101 83 100 92 114 C82 127 61 129 48 117 Z M152 117 C140 101 117 100 108 114 C118 127 139 129 152 117 Z" fill="${INK}"/>
    <path d="M40 142 L70 148 M42 156 L67 160 M160 142 L130 148 M158 156 L133 160" fill="none" stroke="${RED}" stroke-width="4.5"/>
    <path d="M94 176 L106 176 L100 184 Z" fill="${INK}"/>
    <path d="M86 199 C94 195 100 199 100 199 C100 199 106 195 114 199" fill="none" stroke="${INK}" stroke-width="2.2"/>
    <path d="M114 42 L108 70 L118 96 L110 128 L120 160 L112 196 L116 230" fill="none" stroke="${INK}" stroke-width="1.5"/>
  </g>
</svg>`;

// The mask's rectangle in the shader's UV space (origin bottom-left), derived from the face box.
export function maskRect(): [number, number, number, number] {
  const { face, width: imageWidth, height: imageHeight } = PORTRAIT;
  const maskWidthPx = face.width * imageWidth * MASK_PLACEMENT.widthScale;
  const maskHeightPx = maskWidthPx * (MASK_GRID.height / MASK_GRID.width);
  const centreXPx = (face.x + face.width / 2) * imageWidth;
  const eyeYPx = (face.y + face.height * MASK_PLACEMENT.faceEyeLine) * imageHeight;
  const topPx = eyeYPx - maskHeightPx * (MASK_GRID.eyeY / MASK_GRID.height);
  const left = (centreXPx - maskWidthPx / 2) / imageWidth;
  const bottom = 1 - (topPx + maskHeightPx) / imageHeight;
  return [left, bottom, maskWidthPx / imageWidth, maskHeightPx / imageHeight];
}
