"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

// Four-point star with a centre hole, extruded and bevelled.
function buildShurikenGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const outer = 1.6;
  const waist = 0.42;
  for (let index = 0; index < 8; index++) {
    const radius = index % 2 === 0 ? outer : waist;
    const angle = (index / 8) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (index === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, 0.2, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.08,
    bevelSegments: 1,
  });
  geometry.center();
  return geometry;
}

// Three hard steps of light give the cel-shaded anime look instead of smooth shading.
function buildToonRamp(): THREE.DataTexture {
  const ramp = new THREE.DataTexture(new Uint8Array([70, 70, 70, 255, 160, 160, 160, 255, 255, 255, 255, 255]), 3, 1);
  ramp.minFilter = THREE.NearestFilter;
  ramp.magFilter = THREE.NearestFilter;
  ramp.needsUpdate = true;
  return ramp;
}

export default function Shuriken({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    // setSize(..., false) leaves CSS sizing to us, so the canvas must fill its host explicitly.
    renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
    camera.position.set(0, 0, 7.2);

    const geometry = buildShurikenGeometry();
    const ramp = buildToonRamp();
    const body = new THREE.Mesh(geometry, new THREE.MeshToonMaterial({ color: "#5a544d", gradientMap: ramp }));
    // Inverted hull: a slightly larger back-face copy in solid ink draws the manga outline.
    const outline = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: "#efe6d6", side: THREE.BackSide }));
    outline.scale.setScalar(1.06);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.34, 0.07, 8, 40),
      new THREE.MeshToonMaterial({ color: "#e0303f", gradientMap: ramp }),
    );
    ring.position.z = 0.2;

    const group = new THREE.Group();
    group.add(outline, body, ring);
    scene.add(group);

    scene.add(new THREE.AmbientLight("#ffffff", 0.9));
    const key = new THREE.DirectionalLight("#ffffff", 2.4);
    key.position.set(3, 4, 5);
    scene.add(key);

    const resize = () => {
      const { clientWidth, clientHeight } = host;
      renderer.setSize(clientWidth, clientHeight, false);
      camera.aspect = clientWidth / Math.max(clientHeight, 1);
      camera.updateProjectionMatrix();
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    const pointer = { x: 0, y: 0 };
    const onPointer = (event: PointerEvent) => {
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    // Scrolling throws the star: spin speed jumps with scroll distance, then eases back.
    let spinBoost = 0;
    let lastScroll = window.scrollY;
    const onScroll = () => {
      spinBoost = Math.min(spinBoost + Math.abs(window.scrollY - lastScroll) * 0.002, 0.6);
      lastScroll = window.scrollY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    let frame = 0;
    let visible = true;
    const render = () => {
      group.rotation.z -= 0.012 + spinBoost;
      spinBoost *= 0.92;
      group.rotation.x += (pointer.y * 0.5 - group.rotation.x) * 0.06;
      group.rotation.y += (pointer.x * 0.6 - group.rotation.y) * 0.06;
      renderer.render(scene, camera);
      if (visible) frame = requestAnimationFrame(render);
    };

    // Stop drawing while the hero is off screen; no point burning battery on an invisible canvas.
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !reducedMotion) {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(render);
      }
    });
    visibility.observe(host);

    if (reducedMotion) {
      group.rotation.set(0.25, -0.35, 0.3);
      renderer.render(scene, camera);
    }

    return () => {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      geometry.dispose();
      ramp.dispose();
      ring.geometry.dispose();
      [body, outline, ring].forEach((mesh) => (mesh.material as THREE.Material).dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={hostRef} className={className} aria-hidden="true" />;
}
