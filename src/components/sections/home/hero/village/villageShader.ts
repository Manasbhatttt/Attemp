// The hero background's liquid. Wherever the pool spreads, the dark page gives way to the Hidden Leaf
// village, with leaves drifting down through it. Same edge as the portrait's pool (wobble, lens,
// red meniscus) so the two read as one liquid. Kept deliberately quiet (muted, see-through, faint
// rim) so it rewards wandering without competing with him. Output is premultiplied.
export const villageShader = /* glsl */ `
  precision highp float;
  uniform sampler2D uVillage;
  uniform sampler2D uMask;
  uniform vec2 uMaskTexel;
  // Share of the image visible on each axis when it covers the canvas.
  uniform vec2 uCoverScale;
  uniform float uAspect;
  // 0 at the top of the page, 1 once the hero has scrolled away.
  uniform float uScroll;
  uniform float uTime;
  uniform vec3 uEdge;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fieldAt(vec2 uv) { return texture2D(uMask, uv).r; }

  // One layer of falling leaves: sparse cells, each holding a spinning, fluttering leaf.
  vec4 leafLayer(vec2 p, float seed) {
    vec2 cell = floor(p);
    float pick = hash(cell + seed);
    if (pick > 0.14) return vec4(0.0);
    vec2 local = fract(p) - 0.5 - (vec2(hash(cell + seed + 3.1), hash(cell + seed + 7.7)) - 0.5) * 0.4;
    float angle = uTime * (0.5 + pick * 3.0) + pick * 40.0;
    mat2 spin = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
    vec2 q = spin * local / 0.2;
    q.y *= 1.0 + 0.5 * sin(uTime * 3.0 + pick * 60.0);
    // A pointed oval with a darker midrib.
    float body = (1.0 - smoothstep(-0.05, 0.05, abs(q.y) - 0.4 * (1.0 - q.x * q.x))) * step(abs(q.x), 1.0);
    float rib = 1.0 - smoothstep(0.0, 0.06, abs(q.y));
    vec3 color = mix(vec3(0.30, 0.52, 0.16), vec3(0.62, 0.74, 0.22), fract(pick * 7.0));
    color *= 1.0 - rib * 0.35;
    return vec4(color, body);
  }

  void main() {
    float field = fieldAt(vUv);
    vec2 wide = vec2(vUv.x * uAspect, vUv.y);
    float wobble = (noise(wide * 3.0 + vec2(uTime * 0.3, -uTime * 0.24)) - 0.5) * 0.14
                 + (noise(wide * 8.0 - vec2(uTime * 0.5, uTime * 0.4)) - 0.5) * 0.06;
    float level = field + wobble;
    if (level < 0.25) {
      gl_FragColor = vec4(0.0);
      return;
    }
    float reveal = smoothstep(0.32, 0.36, level);

    vec2 gradient = vec2(
      fieldAt(vUv + vec2(uMaskTexel.x, 0.0)) - fieldAt(vUv - vec2(uMaskTexel.x, 0.0)),
      fieldAt(vUv + vec2(0.0, uMaskTexel.y)) - fieldAt(vUv - vec2(0.0, uMaskTexel.y))
    );
    float band = smoothstep(0.14, 0.32, level) * (1.0 - smoothstep(0.36, 0.7, level));
    vec2 lensUv = vUv - gradient * 0.3 * band;

    // Cover-fit with a little headroom, then scroll parallax: the village sinks slower than the page
    // and leans in, so it feels far away.
    float zoom = 1.08 + uScroll * 0.1;
    vec2 uv = (lensUv - 0.5) * uCoverScale / zoom + 0.5;
    uv.y += uScroll * (1.0 - uCoverScale.y / zoom) * 0.5;
    vec3 village = texture2D(uVillage, uv).rgb;

    // Leaves fall through the village; two sizes for depth, the near ones faster.
    vec4 far = leafLayer(wide * 9.0 + vec2(-uTime * 0.25, uTime * 0.55), 11.0);
    vec4 near = leafLayer(wide * 5.0 + vec2(-uTime * 0.4, uTime * 0.9), 29.0);
    village = mix(village, far.rgb * 0.8, far.a * 0.6);
    village = mix(village, near.rgb, near.a * 0.8);

    // Muted: half the colour and a touch darker, so it sits in the night page instead of glowing on it.
    village = mix(vec3(dot(village, vec3(0.299, 0.587, 0.114))), village, 0.5) * 0.8;

    // Darker just inside the edge, like ink soaking into paper, and toward the frame so pools near
    // the edges sink into the page.
    village *= mix(0.7, 1.0, smoothstep(0.36, 0.6, level));
    village *= mix(0.55, 1.0, smoothstep(1.2, 0.4, length((vUv - 0.5) * vec2(1.0, 1.4))));

    // See-through, like a memory of the place rather than a window onto it.
    float alpha = reveal * 0.5;
    vec3 color = village * alpha;

    float meniscus = smoothstep(0.29, 0.32, level) * (1.0 - smoothstep(0.32, 0.345, level)) * 0.4;
    color = mix(color, uEdge, meniscus);
    alpha = meniscus + alpha * (1.0 - meniscus);

    gl_FragColor = vec4(color, alpha);
  }
`;
