"use client";

import { useEffect, useRef } from "react";

type Ember = { x: number; y: number; speed: number; size: number; seed: number; hot: boolean };

// Sparks drifting up from the bottom of a section. Scrolling stokes them.
export default function Embers({ className, density = 46 }: { className?: string; density?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let width = 0;
    let height = 0;
    const ratio = Math.min(window.devicePixelRatio, 2);

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const spawn = (anywhere: boolean): Ember => ({
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : height + 10,
      speed: 0.25 + Math.random() * 0.8,
      size: 1 + Math.random() * 2.2,
      seed: Math.random() * 1000,
      hot: Math.random() > 0.45,
    });
    const embers = Array.from({ length: density }, () => spawn(true));

    let boost = 0;
    let lastScroll = window.scrollY;
    const onScroll = () => {
      boost = Math.min(boost + Math.abs(window.scrollY - lastScroll) * 0.04, 6);
      lastScroll = window.scrollY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    let frame = 0;
    let running = false;
    const draw = () => {
      context.clearRect(0, 0, width, height);
      for (const ember of embers) {
        ember.y -= ember.speed * (1 + boost);
        ember.x += Math.sin((ember.y + ember.seed) * 0.012) * 0.35;
        if (ember.y < -10) Object.assign(ember, spawn(false));
        // Fade out as it rises, like a spark cooling.
        context.globalAlpha = Math.max(0, Math.min(1, ember.y / height)) * 0.85;
        context.fillStyle = ember.hot ? "#ff5a1f" : "#e0303f";
        context.fillRect(ember.x, ember.y, ember.size, ember.size);
      }
      boost *= 0.94;
      if (running) frame = requestAnimationFrame(draw);
    };

    const visibility = new IntersectionObserver(([entry]) => {
      const shouldRun = entry.isIntersecting && !document.hidden;
      if (shouldRun && !running) {
        running = true;
        frame = requestAnimationFrame(draw);
      } else if (!shouldRun) {
        running = false;
        cancelAnimationFrame(frame);
      }
    });
    visibility.observe(canvas);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      visibility.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [density]);

  return <canvas ref={canvasRef} className={`pointer-events-none ${className ?? ""}`} aria-hidden="true" />;
}
