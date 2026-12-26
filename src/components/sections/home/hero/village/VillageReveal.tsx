"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { LiquidBrush, followPointer } from "@/components/sections/home/hero/portrait/liquidBrush";
import { LiquidTrail } from "@/components/sections/home/hero/portrait/liquidTrail";
import { vertexShader } from "@/components/sections/home/hero/portrait/shaders";
import { villageShader } from "@/components/sections/home/hero/village/villageShader";

const VILLAGE_SRC = "/images/hero-konoha.webp";
// Wider than tall, like the hero, so the field's texels stay roughly square.
const TRAIL_WIDTH = 384;
const TRAIL_HEIGHT = 224;
// Drains about as fast as the portrait's pool, so it trails the cursor rather than lingering.
const DECAY_PER_60FPS = 0.95;
// The pool's size relative to the hero's height (the portrait's pool is relative to his).
const BRUSH_SIZE = 0.75;

type VillageRevealProps = { className?: string };

// The hero background. Move anywhere over it and a liquid pool opens onto the Hidden Leaf village.
// Purely decorative: no fallback is needed, the page is complete without it.
export default function VillageReveal({ className }: VillageRevealProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Without hover there is nothing to reveal it with, and a second WebGL context costs phones battery.
    if (window.matchMedia("(hover: none)").matches) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, premultipliedAlpha: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
    host.appendChild(renderer.domElement);

    const camera = new THREE.Camera();
    const quad = new THREE.PlaneGeometry(2, 2);
    const trail = new LiquidTrail(TRAIL_WIDTH, TRAIL_HEIGHT, 1, DECAY_PER_60FPS, quad);

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader: villageShader,
      transparent: true,
      premultipliedAlpha: true,
      uniforms: {
        uVillage: { value: null },
        uMask: { value: trail.texture },
        uMaskTexel: { value: new THREE.Vector2(2 / TRAIL_WIDTH, 2 / TRAIL_HEIGHT) },
        uCoverScale: { value: new THREE.Vector2(1, 1) },
        uAspect: { value: 1 },
        uScroll: { value: 0 },
        uTime: { value: 0 },
        uEdge: { value: new THREE.Color("#e0303f") },
      },
    });
    const scene = new THREE.Scene();
    scene.add(new THREE.Mesh(quad, material));

    let imageAspect = 0;
    const fit = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      const canvasAspect = width / height;
      trail.aspect = canvasAspect;
      material.uniforms.uAspect.value = canvasAspect;
      if (imageAspect) {
        material.uniforms.uCoverScale.value.set(
          canvasAspect > imageAspect ? 1 : canvasAspect / imageAspect,
          canvasAspect > imageAspect ? imageAspect / canvasAspect : 1,
        );
      }
    };

    let texture: THREE.Texture | null = null;
    let disposed = false;
    new THREE.TextureLoader().load(
      VILLAGE_SRC,
      (loaded) => {
        if (disposed) {
          loaded.dispose();
          return;
        }
        // Left as raw sRGB on purpose: the shader writes it straight out with no conversion, so
        // decoding it to linear here would print the village too dark and oversaturated.
        texture = loaded;
        material.uniforms.uVillage.value = loaded;
        imageAspect = loaded.image.width / loaded.image.height;
        fit();
      },
      undefined,
      (error: unknown) => console.warn("Hero village effect disabled: image failed to load", error),
    );

    fit();
    const resizeObserver = new ResizeObserver(fit);
    resizeObserver.observe(host);

    const brush = new LiquidBrush(false, BRUSH_SIZE);
    const stopFollowing = followPointer(brush);

    let frame = 0;
    let running = false;
    let lastFrameAt = performance.now();
    const startedAt = lastFrameAt;

    const render = (now: number) => {
      const frames = Math.min((now - lastFrameAt) / (1000 / 60), 4);
      lastFrameAt = now;

      const bounds = host.getBoundingClientRect();
      brush.step(bounds, frames, now);
      trail.update(renderer, camera, brush, frames);

      material.uniforms.uMask.value = trail.texture;
      material.uniforms.uTime.value = (now - startedAt) / 1000;
      material.uniforms.uScroll.value = Math.min(Math.max(-bounds.top / bounds.height, 0), 1);
      if (texture) renderer.render(scene, camera);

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
      texture?.dispose();
      trail.dispose();
      material.dispose();
      quad.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={hostRef} className={`pointer-events-none ${className ?? ""}`} aria-hidden="true" />;
}
