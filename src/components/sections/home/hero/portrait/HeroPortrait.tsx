"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { LiquidBrush, followPointer } from "@/components/sections/home/hero/portrait/liquidBrush";
import { LiquidTrail } from "@/components/sections/home/hero/portrait/liquidTrail";
import { MASK_SVG, PORTRAIT, maskRect } from "@/components/sections/home/hero/portrait/portraitAssets";
import { finalShader, vertexShader } from "@/components/sections/home/hero/portrait/shaders";

const TRAIL_SIZE = 256;
// How much of the liquid survives one 60fps frame; tuned so a trail drains in about a second.
const DECAY_PER_60FPS = 0.94;

type HeroPortraitProps = { className?: string; style?: React.CSSProperties; alt: string };

// The cutout portrait. A liquid pool follows the cursor and, inside it, he turns into his anime self.
export default function HeroPortrait({ className, style, alt }: HeroPortraitProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [glReady, setGlReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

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
    const trail = new LiquidTrail(TRAIL_SIZE, TRAIL_SIZE, PORTRAIT.width / PORTRAIT.height, DECAY_PER_60FPS, quad);

    const finalMaterial = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader: finalShader,
      transparent: true,
      // The shader already multiplies colour by alpha.
      premultipliedAlpha: true,
      uniforms: {
        uImage: { value: null },
        uMask: { value: trail.texture },
        uArt: { value: null },
        uAnime: { value: null },
        uUseAnimeImage: { value: PORTRAIT.anime ? 1 : 0 },
        uArtRect: { value: new THREE.Vector4(...maskRect()) },
        uTexel: { value: new THREE.Vector2(1 / PORTRAIT.width, 1 / PORTRAIT.height) },
        uMaskTexel: { value: new THREE.Vector2(2 / TRAIL_SIZE, 2 / TRAIL_SIZE) },
        uTime: { value: 0 },
        uRimStrength: { value: 0 },
        // The manga panel is always printed ink-on-paper, whatever the site theme.
        uInk: { value: new THREE.Color("#0e0d0c") },
        uPaper: { value: new THREE.Color("#f2ebdd") },
        uRim: { value: new THREE.Color("#efe6d6") },
        uEdge: { value: new THREE.Color("#e0303f") },
      },
    });
    const finalScene = new THREE.Scene();
    finalScene.add(new THREE.Mesh(quad, finalMaterial));

    let disposed = false;
    const loader = new THREE.TextureLoader();
    const loadTexture = (src: string, uniform: "uImage" | "uArt" | "uAnime") =>
      new Promise<THREE.Texture>((resolve, reject) => {
        loader.load(
          src,
          (texture) => {
            texture.colorSpace = THREE.SRGBColorSpace;
            finalMaterial.uniforms[uniform].value = texture;
            resolve(texture);
          },
          undefined,
          reject,
        );
      });
    // The anime layer is either the supplied illustration or the procedural mask.
    const textures = Promise.all([
      loadTexture(PORTRAIT.src, "uImage"),
      PORTRAIT.anime
        ? loadTexture(PORTRAIT.anime, "uAnime")
        : loadTexture(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(MASK_SVG)}`, "uArt"),
    ]);
    let texturesReady = false;
    textures
      .then(() => {
        texturesReady = true;
        if (!disposed) setGlReady(true);
      })
      // The plain <img> stays visible, so a failed texture only costs the effect.
      .catch((error: unknown) => console.warn("Hero portrait effect disabled: texture failed to load", error));

    const resize = () => renderer.setSize(host.clientWidth, host.clientHeight, false);
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    // Touch screens have no hover, so the liquid drifts over him on its own between touches.
    const brush = new LiquidBrush(window.matchMedia("(hover: none)").matches);
    const stopFollowing = followPointer(brush);

    let frame = 0;
    let running = false;
    let lastFrameAt = performance.now();
    const startedAt = lastFrameAt;

    const render = (now: number) => {
      // Elapsed time in 60fps frames, capped so a backgrounded tab doesn't jump on return.
      const frames = Math.min((now - lastFrameAt) / (1000 / 60), 4);
      lastFrameAt = now;

      brush.step(host.getBoundingClientRect(), frames, now);

      trail.update(renderer, camera, brush, frames);

      finalMaterial.uniforms.uMask.value = trail.texture;
      finalMaterial.uniforms.uTime.value = (now - startedAt) / 1000;
      // Rim light only helps on the dark page; on the light theme the black jacket already stands out.
      finalMaterial.uniforms.uRimStrength.value = document.documentElement.dataset.theme === "light" ? 0 : 0.22;
      if (texturesReady) renderer.render(finalScene, camera);

      if (running) frame = requestAnimationFrame(render);
    };

    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !running) {
        running = true;
        lastFrameAt = performance.now();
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
      stopFollowing();
      textures.then((loadedTextures) => loadedTextures.forEach((texture) => texture.dispose())).catch(() => undefined);
      trail.dispose();
      finalMaterial.dispose();
      quad.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div ref={hostRef} className={`relative ${className ?? ""}`} style={style}>
      {/* Plain image first: it is what search engines, no-WebGL and reduced-motion visitors see. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={PORTRAIT.src}
        alt={alt}
        className={`absolute inset-0 size-full object-contain object-bottom select-none transition-opacity duration-500 ${glReady ? "opacity-0" : "opacity-100"}`}
        draggable={false}
        fetchPriority="high"
      />
    </div>
  );
}
