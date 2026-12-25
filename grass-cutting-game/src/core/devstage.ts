/**
 * Stand-in stage so one module can be seen on its own: `import { stage } from '../src/core/devstage.ts'`.
 * URL options: ?q=low|medium|high|ultra  &cam=x,y,z,tx,ty,tz  &t=seconds (fixed time)  &bare (no stand-in light/ground)
 * window.__ready turns true after 3 frames, for screenshots.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CutMask } from './cutmask.ts';
import { heightAt } from './ground.ts';
import { QUALITY } from './quality.ts';
import type { Ctx, QualityId } from './types.ts';

export function stage(opts: { light?: boolean; ground?: boolean } = {}) {
  const q = new URLSearchParams(location.search);
  const quality = QUALITY[(q.get('q') as QualityId) ?? 'high'];
  document.body.style.cssText = 'margin:0;overflow:hidden;background:#000';
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.AgXToneMapping;
  document.body.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.05, 600);
  scene.add(camera);
  const c = (q.get('cam') ?? '0,1.7,13.5,0,1,0').split(',').map(Number);
  camera.position.set(c[0], c[1], c[2]);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(c[3], c[4], c[5]); controls.update();
  const sunDir = new THREE.Vector3(-0.55, 0.62, 0.45).normalize();
  const ctx: Ctx = {
    renderer, scene, camera, quality, mask: new CutMask(),
    uniforms: {
      uTime: { value: 0 }, uWind: { value: new THREE.Vector2(0.5, 0.25) }, uSunDir: { value: sunDir },
      uSunColor: { value: new THREE.Color(3.4, 3.0, 2.4) }, uPlayer: { value: new THREE.Vector3(0, 0, 13.5) }, uBlade: { value: new THREE.Vector3() },
    },
  };
  const bare = q.has('bare');
  if (!bare && opts.light !== false) {
    const sun = new THREE.DirectionalLight(0xfff0d8, 3.4);
    sun.position.copy(sunDir).multiplyScalar(60);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 140 });
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
    scene.add(sun, new THREE.HemisphereLight(0xbcd8ff, 0x5a5a38, 1.3));
    scene.background = new THREE.Color(0x9fc3e6);
  }
  if (!bare && opts.ground !== false) {
    const g = new THREE.PlaneGeometry(120, 110, 240, 220).rotateX(-Math.PI / 2).translate(0, 0, 18);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, heightAt(p.getX(i), p.getZ(i)));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x4c4a2a, roughness: 1 }));
    m.receiveShadow = true;
    scene.add(m);
  }
  const fixed = q.get('t');
  function run(update: (dt: number) => void, render: (dt: number) => void = () => renderer.render(scene, camera)) {
    let last = performance.now(), n = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      ctx.uniforms.uTime.value = fixed ? Number(fixed) : ctx.uniforms.uTime.value + dt;
      controls.update();
      update(dt); render(dt);
      if (++n === 3) (window as unknown as { __ready: boolean }).__ready = true;
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  Object.assign(window, { __ctx: ctx });
  return { ctx, run, controls };
}
