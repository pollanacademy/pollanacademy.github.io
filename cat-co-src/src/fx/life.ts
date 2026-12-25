/** Butterflies over tall grass, birds far off, and pollen in the light. */
import * as THREE from 'three';
import { AREAS } from '../core/layout.ts';
import { heightAt } from '../core/ground.ts';
import type { Ctx } from '../core/types.ts';
import { lattice, type V3 } from '../tools/build.ts';

const smooth = (pts: [number, number][], n: number) => new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))).getPoints(n);
/** Join plain geometries, tagging each vertex with how much it flaps (signed by side). */
function join(parts: { g: THREE.BufferGeometry; flap: (x: number) => number; uv?: [number, number] }[]): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], fl: number[] = [], idx: number[] = [];
  for (const { g, flap, uv: fix } of parts) {
    const b = pos.length / 3, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); uv.push(fix ? fix[0] : u.getX(i), fix ? fix[1] : u.getY(i)); fl.push(flap(p.getX(i))); }
    for (let i = 0; i < g.index!.count; i++) idx.push(g.index!.getX(i) + b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aSide', new THREE.Float32BufferAttribute(fl, 1)); g.setIndex(idx);
  return g;
}
const body = (rows: [z: number, r: number, y: number][], seg: number) => lattice(rows.map(([z, r, y]) => Array.from({ length: seg }, (_, j): V3 => [Math.cos(j / seg * 6.2832) * r, y + Math.sin(j / seg * 6.2832) * r, z])), true);

// wing outlines for the right side, x outward, y toward the head, unit = wing length
const FORE: [number, number][] = [[0, 0.06], [0.3, 0.3], [0.68, 0.62], [0.95, 0.72], [1, 0.6], [0.9, 0.3], [0.78, 0.04], [0.4, -0.06], [0, -0.04]];
const HIND: [number, number][] = [[0, 0], [0.42, -0.02], [0.74, -0.1], [0.8, -0.34], [0.64, -0.58], [0.42, -0.7], [0.24, -0.6], [0.1, -0.34], [0, -0.1]];

function wingTexture(): THREE.CanvasTexture {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
  const c = cv.getContext('2d', { willReadFrequently: true })!;
  // meadow brown, common blue, brimstone, small tortoiseshell
  const sp = [['#a8672c', '#4a2f1b', '#d99a4a'], ['#6f8fd6', '#2c3350', '#b7c8f2'], ['#e3dc7c', '#b7a83c', '#f0ecae'], ['#d2691f', '#2a1c14', '#f0c063']];
  sp.forEach(([main, edge, lite], s) => {
    c.save(); c.translate(s * 128, 0); c.beginPath(); c.rect(0, 0, 128, 128); c.clip();
    c.fillStyle = main; c.fillRect(0, 0, 128, 128);
    const P = (x: number, y: number): [number, number] => [6 + x * 114, 66 - y * 76];
    for (const o of [FORE, HIND]) {
      const pts = smooth([...o, o[0]], 60).map(p => P(p.x, p.y)), path = () => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); };
      c.save(); path(); c.clip();
      const g = c.createRadialGradient(6, 66, 4, 6, 66, 118); g.addColorStop(0, edge); g.addColorStop(0.28, main); g.addColorStop(0.8, lite); g.addColorStop(1, main); c.fillStyle = g; c.fillRect(0, 0, 128, 128);
      c.strokeStyle = edge; c.lineWidth = s === 2 ? 3 : 13; path(); c.stroke();
      c.globalAlpha = 0.45; c.lineWidth = 1; for (let i = 4; i < pts.length - 6; i += 5) { c.beginPath(); c.moveTo(6, 66); c.quadraticCurveTo((pts[i][0] + 6) / 2 + 5, (pts[i][1] + 66) / 2, ...pts[i]); c.stroke(); } c.globalAlpha = 1;
      c.fillStyle = s === 1 ? '#e9eefc' : lite; for (let i = 8; i < pts.length - 12; i += 6) { c.beginPath(); c.arc(pts[i][0] * 0.93 + 0.5, pts[i][1] * 0.93 + 4.6, 1.5, 0, 7); c.fill(); }
      c.restore();
    }
    if (s === 0) { for (const [x, y, r] of [[0.76, 0.46, 6], [0.56, -0.4, 4.5]]) { const p = P(x, y); c.fillStyle = '#1b120c'; c.beginPath(); c.arc(...p, r, 0, 7); c.fill(); c.fillStyle = '#f4ead2'; c.beginPath(); c.arc(p[0] - 1, p[1] - 1, r * 0.3, 0, 7); c.fill(); } }
    if (s === 3) { c.fillStyle = '#1d1410'; for (const [x, y, w] of [[0.36, 0.3, 7], [0.56, 0.45, 7], [0.55, 0.14, 5]]) { const p = P(x, y); c.beginPath(); c.ellipse(p[0], p[1], w, w * 0.6, 0.9, 0, 7); c.fill(); } }
    c.fillStyle = '#1c1510'; c.fillRect(0, 118, 10, 10); c.restore();
  });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

/** Shared vertex hook: rotate wings about the body axis by the per-instance flap angle. */
function flapMaterial(p: THREE.MeshStandardMaterialParameters, key: string, soft: string) {
  const m = new THREE.MeshStandardMaterial(p);
  m.customProgramCacheKey = () => key;
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSide; attribute vec2 aFlap;')
      .replace('#include <uv_vertex>', `#include <uv_vertex>
#ifdef USE_MAP
vMapUv.x = (vMapUv.x + aFlap.y) * .25;
#endif`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
float fa = aFlap.x * sign(aSide) * step(.0001, abs(aSide)) ${soft}; float fc = cos(fa), fs = sin(fa);
objectNormal.xy = mat2(fc, fs, -fs, fc) * objectNormal.xy;`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.xy = mat2(fc, fs, -fs, fc) * transformed.xy;');
  };
  return m;
}

interface Fly { x: number; y: number; z: number; tx: number; tz: number; h: number; yaw: number; ph: number; rest: number; next: number; sp: number }

export class Life {
  private ctx: Ctx; private group = new THREE.Group();
  private flies: Fly[] = []; private flyMesh: THREE.InstancedMesh; private flyFlap: THREE.InstancedBufferAttribute;
  private birds: THREE.InstancedMesh; private birdFlap: THREE.InstancedBufferAttribute; private tex: THREE.Texture;
  private motes: THREE.Points; private t = Math.random() * 50; private uT = { value: 0 };
  private m = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler(0, 0, 0, 'YXZ'); private p = new THREE.Vector3(); private s = new THREE.Vector3();

  constructor(ctx: Ctx, amount: number) {
    this.ctx = ctx; ctx.scene.add(this.group);
    // butterflies
    const wing = (o: [number, number][], y: number, side: number) => {
      const sh = new THREE.ShapeGeometry(new THREE.Shape(smooth([...o, o[0]], 26))), p = sh.attributes.position, u = sh.attributes.uv;
      for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i); u.setXY(i, (6 + X * 114) / 128, 1 - (66 - Y * 76) / 128); p.setXYZ(i, side * (X + 0.03), y + X * X * 0.06, -Y); sh.attributes.normal.setXYZ(i, 0, 1, 0); }
      const ix = sh.index!; if (side > 0) for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a); }
      return sh;
    };
    const dark: [number, number] = [0.03, 0.03];
    const parts = [-1, 1].flatMap(s => [{ g: wing(FORE, 0.02, s), flap: () => s }, { g: wing(HIND, 0.0, s), flap: () => s }]) as Parameters<typeof join>[0];
    parts.push({ g: body([[-0.36, 0, 0], [-0.33, 0.035, 0], [-0.24, 0.045, 0], [-0.2, 0.03, 0], [-0.1, 0.06, 0], [0.05, 0.05, 0], [0.12, 0.035, 0], [0.35, 0.032, -0.02], [0.52, 0, -0.03]], 7), flap: () => 0, uv: dark });
    for (const s of [-1, 1]) parts.push({ g: body([[-0.34, 0.004, 0.02], [-0.5, 0.004, 0.08], [-0.62, 0.012, 0.13], [-0.64, 0, 0.135]], 4).translate(s * 0.05, 0, 0), flap: () => 0, uv: dark });
    this.tex = wingTexture();
    const nf = Math.max(2, Math.round(8 * amount));
    this.flyMesh = new THREE.InstancedMesh(join(parts), flapMaterial({ map: this.tex, side: THREE.DoubleSide, roughness: 0.8, emissiveMap: null }, 'flapfly', ''), nf);
    this.flyFlap = new THREE.InstancedBufferAttribute(new Float32Array(nf * 2), 2); this.flyMesh.geometry.setAttribute('aFlap', this.flyFlap);
    this.flyMesh.frustumCulled = false; this.flyMesh.castShadow = false; this.group.add(this.flyMesh);
    for (let i = 0; i < nf; i++) { this.flies.push({ x: 0, y: -50, z: 0, tx: 0, tz: 0, h: 1, yaw: Math.random() * 6, ph: Math.random() * 9, rest: 0, next: Math.random() * 1.5, sp: i % 4 }); this.flyFlap.setY(i, i % 4); }

    // birds, always distant
    const W = 12, wingB = (side: number) => {
      const rows: V3[][] = [];
      for (let i = 0; i <= W; i++) { const u = i / W, sweep = 0.10 * u + 0.30 * u ** 3, ch = 0.17 * (1 - u ** 2.4) * (0.75 + 0.45 * Math.sin(u * 2.6)) + 0.012; rows.push([[side * (0.03 + u * 0.5), 0.015, -0.10 + sweep], [side * (0.03 + u * 0.5), 0.028 - u * 0.012, -0.10 + sweep + ch * 0.35], [side * (0.03 + u * 0.5), 0.01, -0.10 + sweep + ch]]); }
      return lattice(rows, false, { flip: side < 0 });
    };
    const tail = lattice([[[-0.02, 0, 0.2], [0.02, 0, 0.2]], [[-0.075, 0, 0.36], [0.075, 0, 0.36]]], false, { flip: true });
    const bg = join([{ g: body([[-0.25, 0, -0.005], [-0.21, 0.012, 0], [-0.185, 0.032, 0.006], [-0.14, 0.036, 0.006], [-0.08, 0.05, 0], [0.04, 0.05, 0], [0.16, 0.026, 0.003], [0.24, 0.008, 0.004], [0.25, 0, 0.004]], 9), flap: () => 0 }, { g: wingB(1), flap: x => x }, { g: wingB(-1), flap: x => x }, { g: tail, flap: () => 0 }]);
    this.birds = new THREE.InstancedMesh(bg, flapMaterial({ color: 0x3a3630, side: THREE.DoubleSide, roughness: 0.9 }, 'flapbird', '* (.45 + 1.1 * abs(aSide))'), 7);
    this.birdFlap = new THREE.InstancedBufferAttribute(new Float32Array(14), 2); bg.setAttribute('aFlap', this.birdFlap);
    this.birds.frustumCulled = false; this.group.add(this.birds);

    // pollen: a box of specks that wraps round the camera
    const n = Math.round(340 * amount), pos = new Float32Array(n * 3); for (let i = 0; i < pos.length; i++) pos[i] = Math.random();
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.motes = new THREE.Points(pg, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uT: this.uT, uWind: ctx.uniforms.uWind, uSunDir: ctx.uniforms.uSunDir, uSunColor: ctx.uniforms.uSunColor, uH: { value: 720 }, uG: { value: 0 } },
      vertexShader: /* glsl */`uniform float uT, uH, uG; uniform vec2 uWind; uniform vec3 uSunDir; varying float vA;
        void main(){ vec3 B = vec3(15., 4.2, 15.), s = position;
          vec3 w = s * B + vec3(uWind.x * uT * .32 + sin(uT * .4 + s.y * 40.) * .35, sin(uT * .31 + s.x * 50.) * .3 - uT * .03, uWind.y * uT * .32 + cos(uT * .37 + s.z * 45.) * .35);
          vec3 c = vec3(cameraPosition.x, uG + 1.9, cameraPosition.z); w = mod(w - c + B * .5, B) - B * .5; vec3 e = abs(w) / (B * .5); w += c;
          vec4 mv = viewMatrix * vec4(w, 1.); gl_Position = projectionMatrix * mv; float d = -mv.z, px = (.0035 + .0045 * fract(s.x * 91.)) * projectionMatrix[1][1] * uH * .5 / max(d, .1);
          gl_PointSize = clamp(px * 2., 1.6, 9.);
          float f = pow(max(dot(normalize(w - cameraPosition), uSunDir), 0.), 5.);
          vA = (.10 + .75 * f) * min(1., px * 2. / 1.6) * smoothstep(.35, 1., d) * (1. - smoothstep(.7, 1., max(e.x, max(e.y, e.z)))) * (.7 + .3 * sin(uT * 1.7 + s.z * 60.)); }`,
      fragmentShader: /* glsl */`uniform vec3 uSunColor; varying float vA; void main(){ float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(.85, .80, .52) * (uSunColor * .33 + .2), vA * smoothstep(1., .2, r));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }));
    this.motes.frustumCulled = false; this.motes.renderOrder = 4; this.group.add(this.motes);
  }

  /** Somewhere the grass still stands tall, not too close and not too far from the player. */
  private pick(f: Fly, px: number, pz: number, near: number): boolean {
    for (let k = 0; k < 10; k++) {
      const a = Math.random() * 6.283, r = near ? 1 + Math.random() * 4.5 : 4 + Math.random() * 15, x = (near ? f.x : px) + Math.cos(a) * r, z = (near ? f.z : pz) + Math.sin(a) * r;
      if (Math.hypot(x - px, z - pz) < 24 && Math.hypot(x - px, z - pz) > 2.2 && this.ctx.mask.heightFrac(x, z) > 0.33) { f.tx = x; f.tz = z; return true; }
    }
    return false;
  }
  update(dt: number) {
    const { uPlayer, uBlade } = this.ctx.uniforms, cam = this.ctx.camera.matrixWorld.elements, px = cam[12], pz = cam[14];
    void uPlayer;
    this.t += dt; this.uT.value = this.t;
    const mu = (this.motes.material as THREE.ShaderMaterial).uniforms; mu.uH.value = this.ctx.renderer.domElement.height; mu.uG.value = heightAt(px, pz);
    this.flies.forEach((f, i) => {
      if (f.y < -20 || Math.hypot(f.x - px, f.z - pz) > 32) { // (re)appear in tall grass
        f.next -= dt; if (f.next > 0) { this.flyMesh.setMatrixAt(i, this.m.makeScale(0, 0, 0)); return; }
        f.next = 1 + Math.random() * 2; if (!this.pick(f, px, pz, 0)) { f.y = -50; this.flyMesh.setMatrixAt(i, this.m.makeScale(0, 0, 0)); return; }
        f.x = f.tx; f.z = f.tz; f.y = heightAt(f.x, f.z) + 0.8;
      }
      const top = heightAt(f.x, f.z) + this.ctx.mask.heightFrac(f.x, f.z) * (AREAS.find(a => f.x >= a.rect.x0 && f.x <= a.rect.x1 && f.z >= a.rect.z0 && f.z <= a.rect.z1)?.height ?? 0.6);
      const scared = Math.hypot(f.x - px, f.z - pz) < 1.8 || (uBlade.value.z > 0.1 && Math.hypot(f.x - uBlade.value.x, f.z - uBlade.value.y) < 2.4);
      f.next -= dt;
      if (scared && f.rest > 0) { f.rest = 0; f.next = 0; }
      let flap: number;
      if (f.rest > 0) { // sitting on a stem, wings opening slowly
        f.rest -= dt; f.y += (top + 0.012 - f.y) * Math.min(1, dt * 5); flap = 0.95 + 0.5 * Math.sin(this.t * 1.5 + f.ph);
      } else {
        if (f.next <= 0 || Math.hypot(f.tx - f.x, f.tz - f.z) < 0.3) {
          if (!scared && Math.random() < 0.28) f.rest = 2 + Math.random() * 5; else if (!this.pick(f, px, pz, 1) && !this.pick(f, px, pz, 0)) { f.tx = f.x + (Math.random() - 0.5) * 6; f.tz = f.z + (Math.random() - 0.5) * 6; }
          f.next = 1.2 + Math.random() * 2.6; f.h = 0.15 + Math.random() * 0.75;
        }
        const want = Math.atan2(-(f.tx - f.x), -(f.tz - f.z)) + Math.sin(this.t * 3.1 + f.ph) * 0.9; let d = (want - f.yaw) % 6.283; if (d > 3.1416) d -= 6.283; if (d < -3.1416) d += 6.283;
        f.yaw += d * Math.min(1, dt * 3.2); const v = scared ? 1.9 : 0.85 + 0.35 * Math.sin(this.t * 1.3 + f.ph * 2);
        f.x -= Math.sin(f.yaw) * v * dt; f.z -= Math.cos(f.yaw) * v * dt;
        f.y += (top + f.h + 0.14 * Math.sin(this.t * 5.2 + f.ph) - f.y) * Math.min(1, dt * 2.6); flap = 0.42 + 0.95 * Math.sin(this.t * 58 * (0.8 + 0.05 * f.sp) + f.ph);
      }
      this.flyFlap.setX(i, flap);
      const sz = 0.034 + 0.004 * f.sp;
      this.flyMesh.setMatrixAt(i, this.m.compose(this.p.set(f.x, f.y + (f.rest > 0 ? 0 : 0.012 * Math.sin(this.t * 58 + f.ph)), f.z), this.q.setFromEuler(this.e.set(f.rest > 0 ? 0.5 : 0.25, f.yaw, 0)), this.s.setScalar(sz)));
    });
    this.flyMesh.instanceMatrix.needsUpdate = true; this.flyFlap.needsUpdate = true;
    // a loose group crossing the sky in wide arcs, gliding between bursts of wingbeats
    for (let i = 0; i < 7; i++) {
      const lead = this.t * 0.055 + (i < 5 ? 0 : 2.4), a = lead - i * 0.035 - (i % 2) * 0.02, R = 74 + 14 * Math.sin(lead * 0.7) + (i % 3) * 3.2, x = Math.cos(a) * R, z = 14 + Math.sin(a) * R * 0.8, y = 27 + 6 * Math.sin(lead * 1.9) + ((i * 7) % 5) * 1.1;
      const beat = Math.max(0, Math.sin(this.t * 0.9 + i * 1.7) + 0.35), fl = 0.10 + beat * 0.55 * Math.sin(this.t * 13 + i * 2.1);
      this.birdFlap.setX(i, fl);
      this.birds.setMatrixAt(i, this.m.compose(this.p.set(x, y + beat * 0.1 * Math.sin(this.t * 13 + i * 2.1 + 2), z), this.q.setFromEuler(this.e.set(0, -a + Math.PI, 0.18)), this.s.setScalar(0.95 + 0.06 * (i % 3))));
    }
    this.birds.instanceMatrix.needsUpdate = true; this.birdFlap.needsUpdate = true;
  }
  dispose() {
    this.group.removeFromParent(); this.tex.dispose();
    for (const o of [this.flyMesh, this.birds, this.motes]) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); }
    this.flyMesh.dispose(); this.birds.dispose();
  }
}
