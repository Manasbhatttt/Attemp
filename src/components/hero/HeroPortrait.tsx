"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const IMAGE = "/images/manas-cutout.webp";
const TRAIL_SIZE = 256;

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Trail pass: last frame's mask fades a little, and a soft blob is painted where the cursor is.
const trailFragment = /* glsl */ `
  precision highp float;
  uniform sampler2D uPrevious;
  uniform vec2 uPointer;
  uniform float uRadius;
  uniform float uStrength;
  uniform float uAspect;
  varying vec2 vUv;
  void main() {
    float previous = texture2D(uPrevious, vUv).r * 0.972;
    vec2 delta = vUv - uPointer;
    delta.x *= uAspect;
    float blob = smoothstep(uRadius, 0.0, length(delta)) * uStrength;
    gl_FragColor = vec4(min(previous + blob, 1.0), 0.0, 0.0, 1.0);
  }
`;

// Final pass: the photo, and under the liquid mask the same photo redrawn as a manga panel
// (ink outlines, halftone midtones, flat paper highlights) with red speed lines bursting behind.
const finalFragment = /* glsl */ `
  precision highp float;
  uniform sampler2D uImage;
  uniform sampler2D uMask;
  uniform vec2 uTexel;
  uniform vec2 uResolution;
  uniform float uTime;
  uniform vec3 uInk;
  uniform vec3 uPaper;
  uniform vec3 uRed;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 4; i++) { value += amplitude * noise(p); p *= 2.03; amplitude *= 0.5; }
    return value;
  }
  float inkLuminance(vec3 color) { return dot(color, vec3(0.299, 0.587, 0.114)); }
  float lumAt(vec2 uv) { return inkLuminance(texture2D(uImage, uv).rgb); }

  void main() {
    vec4 photo = texture2D(uImage, vUv);

    // Liquid edge: the mask is pushed around by moving noise, then cut with a soft threshold.
    float wobble = fbm(vUv * 5.0 + vec2(uTime * 0.25, -uTime * 0.18));
    float rawMask = texture2D(uMask, vUv + (wobble - 0.5) * 0.04).r;
    float field = rawMask + (wobble - 0.5) * 0.35;
    float reveal = smoothstep(0.32, 0.42, field);
    float rim = smoothstep(0.26, 0.32, field) - reveal;

    // Manga rendering of the subject.
    float tl = lumAt(vUv + uTexel * vec2(-1.0, 1.0));
    float t = lumAt(vUv + uTexel * vec2(0.0, 1.0));
    float tr = lumAt(vUv + uTexel * vec2(1.0, 1.0));
    float l = lumAt(vUv + uTexel * vec2(-1.0, 0.0));
    float r = lumAt(vUv + uTexel * vec2(1.0, 0.0));
    float bl = lumAt(vUv + uTexel * vec2(-1.0, -1.0));
    float b = lumAt(vUv + uTexel * vec2(0.0, -1.0));
    float br = lumAt(vUv + uTexel * vec2(1.0, -1.0));
    float gx = -tl - 2.0 * l - bl + tr + 2.0 * r + br;
    float gy = -tl - 2.0 * t - tr + bl + 2.0 * b + br;
    float edge = smoothstep(0.18, 0.42, length(vec2(gx, gy)));

    float lum = inkLuminance(photo.rgb);
    vec2 cell = gl_FragCoord.xy / 5.0;
    mat2 rotate45 = mat2(0.7071, -0.7071, 0.7071, 0.7071);
    vec2 dotUv = fract(rotate45 * cell) - 0.5;
    float dotRadius = (1.0 - smoothstep(0.25, 0.7, lum)) * 0.55;
    float halftone = 1.0 - smoothstep(dotRadius - 0.08, dotRadius + 0.08, length(dotUv));
    vec3 manga = uPaper;
    manga = mix(manga, uInk, halftone);
    manga = mix(manga, uInk, step(lum, 0.2));
    manga = mix(manga, uInk, edge);

    // Behind the subject: a burst of red speed lines from the head.
    vec2 fromHead = (vUv - vec2(0.5, 0.82)) * vec2(uResolution.x / uResolution.y, 1.0);
    float angle = atan(fromHead.y, fromHead.x);
    float rays = step(0.62, fract(angle * 11.0 + hash(vec2(floor(angle * 11.0), 1.0)) * 0.6));
    vec3 burst = mix(uPaper, uRed, rays * smoothstep(0.08, 0.35, length(fromHead)));

    vec3 revealed = mix(burst, manga, photo.a);
    float subject = photo.a;

    vec3 color = mix(photo.rgb, revealed, reveal);
    float alpha = max(subject, reveal);
    color = mix(color, uRed, rim * 0.9);
    alpha = max(alpha, rim);
    gl_FragColor = vec4(color * alpha, alpha);
  }
`;

type HeroPortraitProps = { className?: string; alt: string };

// The cutout portrait, with a liquid ink reveal that follows the cursor (and scrolling) and turns him into a manga panel.
export default function HeroPortrait({ className, alt }: HeroPortraitProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [glReady, setGlReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, premultipliedAlpha: true });
    } catch {
      // No WebGL: the plain image underneath stays visible.
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
    host.appendChild(renderer.domElement);

    const camera = new THREE.Camera();
    const quad = new THREE.PlaneGeometry(2, 2);
    const targetOptions = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    let readTarget = new THREE.WebGLRenderTarget(TRAIL_SIZE, TRAIL_SIZE, targetOptions);
    let writeTarget = new THREE.WebGLRenderTarget(TRAIL_SIZE, TRAIL_SIZE, targetOptions);

    const trailMaterial = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: trailFragment,
      uniforms: {
        uPrevious: { value: readTarget.texture },
        uPointer: { value: new THREE.Vector2(-1, -1) },
        uRadius: { value: 0.12 },
        uStrength: { value: 0 },
        uAspect: { value: 1 },
      },
    });
    const trailScene = new THREE.Scene();
    trailScene.add(new THREE.Mesh(quad, trailMaterial));

    const css = getComputedStyle(document.documentElement);
    const finalMaterial = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: finalFragment,
      transparent: true,
      // The shader already multiplies colour by alpha.
      premultipliedAlpha: true,
      uniforms: {
        uImage: { value: null },
        uMask: { value: writeTarget.texture },
        uTexel: { value: new THREE.Vector2(1 / 1122, 1 / 1300) },
        uResolution: { value: new THREE.Vector2(1, 1) },
        uTime: { value: 0 },
        // The manga panel is always printed ink-on-paper, whatever the site theme.
        uInk: { value: new THREE.Color("#0e0d0c") },
        uPaper: { value: new THREE.Color("#f2ebdd") },
        uRed: { value: new THREE.Color(css.getPropertyValue("--blood").trim() || "#e0303f") },
      },
    });
    const finalScene = new THREE.Scene();
    finalScene.add(new THREE.Mesh(quad, finalMaterial));

    let disposed = false;
    const texture = new THREE.TextureLoader().load(IMAGE, (loaded) => {
      if (disposed) return;
      loaded.colorSpace = THREE.SRGBColorSpace;
      finalMaterial.uniforms.uTexel.value.set(1.4 / loaded.image.width, 1.4 / loaded.image.height);
      finalMaterial.uniforms.uImage.value = loaded;
      setGlReady(true);
    });

    const resize = () => {
      const { clientWidth, clientHeight } = host;
      renderer.setSize(clientWidth, clientHeight, false);
      finalMaterial.uniforms.uResolution.value.set(clientWidth, clientHeight);
      trailMaterial.uniforms.uAspect.value = clientWidth / Math.max(clientHeight, 1);
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    // Pointer state in the canvas's own 0..1 space.
    const pointer = { x: -1, y: -1, speed: 0, lastMove: 0 };
    const onPointerMove = (event: PointerEvent) => {
      const bounds = host.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = 1 - (event.clientY - bounds.top) / bounds.height;
      if (pointer.x >= 0) pointer.speed = Math.min(pointer.speed + Math.hypot(x - pointer.x, y - pointer.y) * 8, 1.4);
      pointer.x = x;
      pointer.y = y;
      pointer.lastMove = performance.now();
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    // Scrolling drips ink onto the figure too, so touch users and scrollers see the effect.
    let scrollInk = 0;
    let lastScroll = window.scrollY;
    const onScroll = () => {
      scrollInk = Math.min(scrollInk + Math.abs(window.scrollY - lastScroll) * 0.01, 1.2);
      lastScroll = window.scrollY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const clock = new THREE.Clock();
    let frame = 0;
    let running = false;

    const render = () => {
      const time = clock.getElapsedTime();
      const idle = performance.now() - pointer.lastMove > 2200;

      let brushX = pointer.x;
      let brushY = pointer.y;
      let strength = pointer.speed * 0.5;

      if (scrollInk > 0.02) {
        // Wander over the torso and face while scrolling.
        brushX = 0.5 + Math.sin(time * 2.1) * 0.22;
        brushY = 0.55 + Math.cos(time * 1.6) * 0.25;
        strength = Math.max(strength, scrollInk * 0.6);
      } else if (idle) {
        // Left alone, a slow drop drifts across his face now and then, hinting there is something to find.
        const pulse = Math.max(0, Math.sin(time * 0.7));
        brushX = 0.5 + Math.sin(time * 0.9) * 0.16;
        brushY = 0.78 + Math.sin(time * 1.3) * 0.08;
        strength = pulse * pulse * 0.12;
      }

      trailMaterial.uniforms.uPrevious.value = readTarget.texture;
      trailMaterial.uniforms.uPointer.value.set(brushX, brushY);
      trailMaterial.uniforms.uStrength.value = strength;
      trailMaterial.uniforms.uRadius.value = 0.09 + Math.min(pointer.speed, 1) * 0.07;
      renderer.setRenderTarget(writeTarget);
      renderer.render(trailScene, camera);
      renderer.setRenderTarget(null);

      finalMaterial.uniforms.uMask.value = writeTarget.texture;
      finalMaterial.uniforms.uTime.value = time;
      if (finalMaterial.uniforms.uImage.value) renderer.render(finalScene, camera);

      [readTarget, writeTarget] = [writeTarget, readTarget];
      pointer.speed *= 0.9;
      scrollInk *= 0.93;
      if (running) frame = requestAnimationFrame(render);
    };

    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !running) {
        running = true;
        frame = requestAnimationFrame(render);
      } else if (!entry.isIntersecting) {
        running = false;
        cancelAnimationFrame(frame);
      }
    });
    visibility.observe(host);

    return () => {
      disposed = true;
      running = false;
      cancelAnimationFrame(frame);
      visibility.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      texture.dispose();
      readTarget.dispose();
      writeTarget.dispose();
      trailMaterial.dispose();
      finalMaterial.dispose();
      quad.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div ref={hostRef} className={`relative ${className ?? ""}`} data-cursor="Awaken">
      {/* Plain image first: it is what search engines, no-WebGL and reduced-motion visitors see. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={IMAGE}
        alt={alt}
        className={`absolute inset-0 size-full object-contain object-bottom select-none transition-opacity duration-500 ${glReady ? "opacity-0" : "opacity-100"}`}
        draggable={false}
        fetchPriority="high"
      />
    </div>
  );
}
