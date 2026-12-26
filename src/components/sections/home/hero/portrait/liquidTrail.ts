import * as THREE from "three";
import type { LiquidBrush } from "@/components/sections/home/hero/portrait/liquidBrush";
import { trailShader, vertexShader } from "@/components/sections/home/hero/portrait/shaders";

const TARGET_OPTIONS = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };

// The liquid field a brush paints into: two render targets ping-pong so each frame fades the last one
// and stamps the brush on top. Shared by every liquid layer in the hero so they drain the same way.
export class LiquidTrail {
  private read: THREE.WebGLRenderTarget;
  private write: THREE.WebGLRenderTarget;
  private readonly material: THREE.ShaderMaterial;
  private readonly scene = new THREE.Scene();

  constructor(
    width: number,
    height: number,
    aspect: number,
    // How much of the liquid survives one 60fps frame.
    private readonly decayPer60fps: number,
    quad: THREE.BufferGeometry,
  ) {
    this.read = new THREE.WebGLRenderTarget(width, height, TARGET_OPTIONS);
    this.write = new THREE.WebGLRenderTarget(width, height, TARGET_OPTIONS);
    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader: trailShader,
      uniforms: {
        uPrevious: { value: this.read.texture },
        uFrom: { value: new THREE.Vector2(-1, -1) },
        uTo: { value: new THREE.Vector2(-1, -1) },
        uRadius: { value: 0.17 },
        uStrength: { value: 0 },
        uDecay: { value: decayPer60fps },
        uAspect: { value: aspect },
      },
    });
    this.scene.add(new THREE.Mesh(quad, this.material));
  }

  // The field as of the last update.
  get texture(): THREE.Texture {
    return this.read.texture;
  }

  // Width over height of the surface the field covers, so the brush stays round on it.
  set aspect(value: number) {
    this.material.uniforms.uAspect.value = value;
  }

  // Fade the field by `frames` worth of time (60fps frames) and paint the brush's latest stroke.
  update(renderer: THREE.WebGLRenderer, camera: THREE.Camera, brush: LiquidBrush, frames: number) {
    const uniforms = this.material.uniforms;
    uniforms.uPrevious.value = this.read.texture;
    uniforms.uFrom.value.set(brush.from.x, brush.from.y);
    uniforms.uTo.value.set(brush.to.x, brush.to.y);
    uniforms.uStrength.value = brush.paint * frames;
    uniforms.uRadius.value = brush.radius;
    uniforms.uDecay.value = Math.pow(this.decayPer60fps, frames);
    renderer.setRenderTarget(this.write);
    renderer.render(this.scene, camera);
    renderer.setRenderTarget(null);
    [this.read, this.write] = [this.write, this.read];
  }

  dispose() {
    this.read.dispose();
    this.write.dispose();
    this.material.dispose();
  }
}
