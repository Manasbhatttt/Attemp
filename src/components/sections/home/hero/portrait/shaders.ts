export const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Trail pass: last frame's field fades, and a soft round brush is stamped along the segment the
// brush travelled this frame, so fast flicks leave a continuous stroke instead of a dotted one.
export const trailShader = /* glsl */ `
  precision highp float;
  uniform sampler2D uPrevious;
  uniform vec2 uFrom;
  uniform vec2 uTo;
  uniform float uRadius;
  uniform float uStrength;
  uniform float uDecay;
  uniform float uAspect;
  varying vec2 vUv;

  float segmentDistance(vec2 p, vec2 a, vec2 b) {
    vec2 ab = b - a;
    float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0);
    return length(p - (a + ab * t));
  }

  void main() {
    float previous = texture2D(uPrevious, vUv).r * uDecay;
    vec2 scale = vec2(uAspect, 1.0);
    float distanceToBrush = segmentDistance(vUv * scale, uFrom * scale, uTo * scale);
    float brush = smoothstep(uRadius, uRadius * 0.2, distanceToBrush) * uStrength;
    gl_FragColor = vec4(min(previous + brush, 1.0), 0.0, 0.0, 1.0);
  }
`;

// Final pass. Outside the liquid: the photo. Inside it: the anime version, either a supplied
// illustration or, by default, his body redrawn as a manga panel behind a porcelain mask.
// The liquid's edge carries a thin red meniscus and bends the image slightly, like a drop of water.
export const finalShader = /* glsl */ `
  precision highp float;
  uniform sampler2D uImage;
  uniform sampler2D uMask;
  uniform sampler2D uArt;
  uniform sampler2D uAnime;
  uniform float uUseAnimeImage;
  uniform vec4 uArtRect;
  uniform vec2 uTexel;
  uniform vec2 uMaskTexel;
  uniform float uTime;
  uniform float uRimStrength;
  uniform vec3 uInk;
  uniform vec3 uPaper;
  uniform vec3 uRim;
  uniform vec3 uEdge;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float inkLuminance(vec3 color) { return dot(color, vec3(0.299, 0.587, 0.114)); }
  float lumAt(vec2 uv) { return inkLuminance(texture2D(uImage, uv).rgb); }

  vec3 manga(vec2 uv, vec3 photo) {
    float tl = lumAt(uv + uTexel * vec2(-1.0, 1.0));
    float t = lumAt(uv + uTexel * vec2(0.0, 1.0));
    float tr = lumAt(uv + uTexel * vec2(1.0, 1.0));
    float l = lumAt(uv + uTexel * vec2(-1.0, 0.0));
    float r = lumAt(uv + uTexel * vec2(1.0, 0.0));
    float bl = lumAt(uv + uTexel * vec2(-1.0, -1.0));
    float b = lumAt(uv + uTexel * vec2(0.0, -1.0));
    float br = lumAt(uv + uTexel * vec2(1.0, -1.0));
    float gx = -tl - 2.0 * l - bl + tr + 2.0 * r + br;
    float gy = -tl - 2.0 * t - tr + bl + 2.0 * b + br;
    float edge = smoothstep(0.12, 0.32, length(vec2(gx, gy)));

    // Screentone: darker areas get bigger dots, the deepest shadows go solid ink.
    float tone = clamp(inkLuminance(photo) * 1.35 + 0.05, 0.0, 1.0);
    vec2 cell = gl_FragCoord.xy / 4.5;
    mat2 rotate45 = mat2(0.7071, -0.7071, 0.7071, 0.7071);
    vec2 dotUv = fract(rotate45 * cell) - 0.5;
    float dotRadius = (1.0 - smoothstep(0.25, 0.9, tone)) * 0.6;
    float halftone = 1.0 - smoothstep(dotRadius - 0.07, dotRadius + 0.07, length(dotUv));
    vec3 color = mix(uPaper, uInk, halftone);
    color = mix(color, uInk, step(tone, 0.14));
    return mix(color, uInk, edge);
  }

  float fieldAt(vec2 uv) { return texture2D(uMask, uv).r; }

  void main() {
    // Two octaves of drifting noise so the edge wobbles like a liquid surface, not a stamped circle.
    float field = fieldAt(vUv);
    float wobble = (noise(vUv * 4.0 + vec2(uTime * 0.3, -uTime * 0.24)) - 0.5) * 0.14
                 + (noise(vUv * 11.0 - vec2(uTime * 0.5, uTime * 0.4)) - 0.5) * 0.06;
    float level = field + wobble;
    float reveal = smoothstep(0.32, 0.36, level);

    // Lens: across the edge band, pull sampling along the field gradient.
    vec2 gradient = vec2(
      fieldAt(vUv + vec2(uMaskTexel.x, 0.0)) - fieldAt(vUv - vec2(uMaskTexel.x, 0.0)),
      fieldAt(vUv + vec2(0.0, uMaskTexel.y)) - fieldAt(vUv - vec2(0.0, uMaskTexel.y))
    );
    float band = smoothstep(0.14, 0.32, level) * (1.0 - smoothstep(0.36, 0.7, level));
    vec2 lensUv = vUv - gradient * 0.3 * band;

    vec4 photo = texture2D(uImage, lensUv);

    // Rim light from the silhouette edge, so he separates from a dark page.
    float around = min(
      min(texture2D(uImage, lensUv + vec2(uTexel.x * 3.0, 0.0)).a, texture2D(uImage, lensUv - vec2(uTexel.x * 3.0, 0.0)).a),
      min(texture2D(uImage, lensUv + vec2(0.0, uTexel.y * 3.0)).a, texture2D(uImage, lensUv - vec2(0.0, uTexel.y * 3.0)).a)
    );
    float rim = clamp(photo.a - around, 0.0, 1.0) * uRimStrength;
    vec3 base = mix(photo.rgb, uRim, rim);

    vec3 anime;
    float animeAlpha;
    if (uUseAnimeImage > 0.5) {
      // The character covers most of him; wherever it doesn't (arms past the cloak), he stays in manga ink.
      // Textures load with straight (not premultiplied) alpha, so rgb is already the true colour.
      vec4 drawn = texture2D(uAnime, lensUv);
      anime = mix(manga(lensUv, photo.rgb), drawn.rgb, drawn.a);
      animeAlpha = max(photo.a, drawn.a);
    } else {
      vec2 artUv = (lensUv - uArtRect.xy) / uArtRect.zw;
      vec4 art = vec4(0.0);
      if (artUv.x >= 0.0 && artUv.x <= 1.0 && artUv.y >= 0.0 && artUv.y <= 1.0) art = texture2D(uArt, artUv);
      anime = mix(manga(lensUv, photo.rgb), art.rgb, art.a);
      animeAlpha = max(photo.a, art.a);
    }

    // Premultiplied output.
    vec3 color = mix(base * photo.a, anime * animeAlpha, reveal);
    float alpha = mix(photo.a, animeAlpha, reveal);

    // Meniscus: a thin red line exactly on the liquid's edge, only where there is a body under it.
    float meniscus = smoothstep(0.29, 0.32, level) * (1.0 - smoothstep(0.32, 0.345, level));
    float edgeAlpha = meniscus * max(photo.a, animeAlpha) * 0.9;
    color = mix(color, uEdge, edgeAlpha);
    alpha = edgeAlpha + alpha * (1.0 - edgeAlpha);

    gl_FragColor = vec4(color, alpha);
  }
`;
