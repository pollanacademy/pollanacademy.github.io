import * as THREE from 'three';
import { AREAS, pondDist, TREES, YARD } from '../core/layout.ts';
import { cleared } from '../core/town.ts';
import { heightAt } from '../core/ground.ts';
import { rng, vnoise } from '../core/noise.ts';
import { PASSES } from './sun.ts';
import type { Quality } from '../core/types.ts';
import { T, tileUV } from './atlas.ts';
import { CardBuilder, drawCount } from './foliage.ts';
import { outside } from './trees.ts';
import { GARDEN, ISLAND } from '../core/config.ts';

type Kind = 'hydrangeaBlue' | 'hydrangeaPink' | 'lavender' | 'rose' | 'box' | 'shrub' | 'laurel' | 'thicket';
interface Plant { k: Kind; x: number; z: number; s: number; rot: number }

/** Planted by hand inside the fences: bed under the cottage, yard corners, fence lines. */
const BED: [Kind, number, number, number][] = [
  ['hydrangeaBlue', -8.35, -10.95, 1.0], ['hydrangeaPink', -7.05, -10.85, 0.86], ['hydrangeaBlue', -5.85, -10.95, 0.78],
  ['lavender', -4.85, -10.6, 1.0], ['lavender', -4.2, -10.75, 0.9], ['lavender', -3.6, -10.6, 0.85],
  ['lavender', -0.35, -10.6, 0.9], ['lavender', 0.3, -10.75, 1.0], ['hydrangeaPink', 1.35, -10.95, 0.92],
  ['hydrangeaBlue', 2.7, -10.9, 0.84], ['rose', 4.3, -10.95, 0.9],
  ['rose', 6.0, -11.6, 1.05], ['shrub', 5.9, -13.4, 0.8], ['hydrangeaPink', 6.75, -10.95, 0.9], ['laurel', 11.0, -12.0, 1.0], ['lavender', 5.3, -10.6, 0.95],
  ['shrub', -10.6, -12.0, 1.05], ['rose', -9.9, -10.9, 0.9], ['laurel', -12.4, -12.6, 1.0],
  // yard
  ['laurel', -11.35, 19.3, 0.80], ['hydrangeaPink', -5.3, 19.35, 0.80], ['box', -4.2, 19.4, 0.95], ['lavender', -3.35, 19.45, 0.85], ['box', -2.55, 19.4, 0.8],
  ['box', 3.35, 19.4, 0.8], ['lavender', 4.05, 19.45, 0.85], ['hydrangeaBlue', 5.05, 19.35, 0.78],
  ['rose', -11.4, 16.0, 0.72], ['lavender', -11.5, 17.0, 0.9], ['lavender', 11.5, 16.0, 0.9], ['rose', 11.4, 17.1, 0.72],
  // hard against the garden fences
  ['lavender', -11.68, 8.4, 0.72], ['lavender', -11.68, 7.7, 0.66], ['lavender', 11.68, 6.2, 0.70], ['lavender', 11.68, 5.5, 0.64], ['lavender', 11.68, -3.1, 0.66],
];
const RADIUS: Record<Kind, number> = { hydrangeaBlue: 0.58, hydrangeaPink: 0.58, lavender: 0, rose: 0.5, box: 0.5, shrub: 0.75, laurel: 0.7, thicket: 0 };

export const BUSH_COLLIDERS: { x: number; z: number; r: number }[] = (ISLAND.on && !GARDEN ? [] : BED).filter(b => RADIUS[b[0]] > 0).map(([k, x, z, s]) => ({ x, z, r: +(RADIUS[k] * s).toFixed(2) }));

function wild(): Plant[] {
  const out: Plant[] = [], R = rng(5);
  // hedgerow just outside every outer fence, broken by gaps that show the country beyond
  for (const a of AREAS) {
    const r = a.rect, per = 2 * (r.x1 - r.x0 + r.z1 - r.z0);
    for (let s = 0; s < per; s += 0.7 + R() * R() * 3.2) {
      const w = r.x1 - r.x0, h = r.z1 - r.z0, off = 1.2 + R() * 2.4;
      const [x, z] = s < w ? [r.x0 + s, r.z0 - off] : s < w + h ? [r.x1 + off, r.z0 + s - w] : s < 2 * w + h ? [r.x1 - (s - w - h), r.z1 + off] : [r.x0 - off, r.z1 - (s - 2 * w - h)];
      if (outside(x, z) < 0.9 || vnoise(x * 0.12 + 5, z * 0.12) < 0.40) continue;
      if (z < -9 && x > -13 && x < 10) continue; // cottage grounds, planted by hand
      const v = R(), k: Kind = v < 0.40 ? 'shrub' : v < 0.64 ? 'laurel' : v < 0.78 ? 'rose' : 'thicket';
      out.push({ k, x, z, s: (k === 'rose' ? 0.8 : 0.55) + R() * (k === 'rose' ? 0.5 : 0.95), rot: R() * 6.28 });
    }
  }
  // undergrowth that closes the wood at eye level
  for (let i = 0; i < 1500; i++) {
    const x = -112 + R() * 222, z = -88 + R() * 212, d = outside(x, z);
    if (d < 5 || d > 62 || vnoise(x * 0.05 + 3, z * 0.05 + 11) < 0.36 || R() < 0.42) continue;
    out.push({ k: R() < 0.93 ? 'thicket' : 'shrub', x, z, s: 0.8 + R() * 0.9 + d * 0.012, rot: R() * 6.28 });
  }
  // cottage garden behind and beside the house
  for (let x = -16; x < 14; x += 1.9) out.push({ k: x % 3 < 1 ? 'shrub' : 'thicket', x: x + R(), z: -21.6 - R() * 1.6, s: 0.85 + R() * 0.4, rot: R() * 6 });
  return out.filter(p => !cleared(p.x, p.z, 0.5));
}

function shape(k: Kind, seed: number): THREE.BufferGeometry {
  const b = new CardBuilder(), R = rng(seed);
  const tileOf: Record<Kind, number> = { hydrangeaBlue: T.hydLeaf, hydrangeaPink: T.hydLeaf, lavender: T.lavender, rose: T.rose, box: T.box, shrub: T.shrub, laurel: T.shrub, thicket: T.tree };
  const D: Record<Kind, [n: number, r: number, h: number, size: number]> = {
    hydrangeaBlue: [110, 0.72, 1.0, 0.46], hydrangeaPink: [110, 0.72, 1.0, 0.46], lavender: [26, 0.20, 0.1, 0.66], rose: [150, 0.72, 1.35, 0.52],
    box: [230, 0.52, 0.98, 0.30], shrub: [210, 1.0, 1.9, 0.72], laurel: [230, 0.85, 1.65, 0.62], thicket: [44, 1.55, 2.5, 1.55],
  };
  const [n, r, h, size] = D[k];
  if (k === 'lavender') {
    for (let i = 0; i < n; i++) {
      const a = i * 2.4, q = Math.sqrt(i / n), lean = 0.18 + q * 0.62, d = { x: Math.cos(a), z: Math.sin(a) }, l = Math.hypot(lean, 1);
      const yaw = R() * 6.28, sx = Math.cos(yaw), sz = Math.sin(yaw), nl = Math.hypot(lean, 0.8), v = 0.88 + R() * 0.26;
      b.card({ x: d.x * q * r, y: -0.03, z: d.z * q * r }, { x: d.x * lean / l, y: 1 / l, z: d.z * lean / l }, { x: sx, y: 0, z: sz }, { x: d.x * lean / nl, y: 0.8 / nl, z: d.z * lean / nl },
        { tile: T.lavender, w: size * 0.92, h: size * (0.9 + R() * 0.25), anchor: 0, bend: 0.1, flutter: 0.9, thin: 0.6, ao: 0.62 + 0.38 * q, rank: ((i * 7) % n) / n, flip: R() < 0.5, tint: [v, v, v * 1.05] }, R());
    }
    return b.build();
  }
  const lump = (x: number, y: number, z: number) => 0.80 + 0.40 * vnoise(x * 2.1 + seed, y * 2.1 + z * 1.9);
  for (let i = 0; i < n; i++) {
    const a = R() * 6.283, u = R() * 1.18 - 0.18, sr = Math.sqrt(Math.max(0, 1 - u * u)), deep = k === 'box' ? 0.90 + R() * 0.1 : 0.45 + 0.55 * Math.sqrt(R());
    const dx = Math.cos(a) * sr, dy = u, dz = Math.sin(a) * sr, lm = k === 'box' ? 1 : lump(dx, dy, dz) * deep, base = h * 0.42;
    const c = { x: dx * r * lm, y: Math.max(0.05, base + dy * (h - base) * lm), z: dz * r * lm };
    const flat = k === 'box' ? 0.9 : 0.35, ax = R() - 0.5, ay = R() - 0.2, az = R() - 0.5; // clipped bushes lie flat on their surface
    let ux = dx * (1 - flat) * 1.3 + ax * 1.4, uy = dy * (1 - flat) * 0.8 + 0.35 + ay * 0.8, uz = dz * (1 - flat) * 1.3 + az * 1.4;
    if (k === 'box') { const d = ux * dx + uy * dy + uz * dz; ux -= d * dx * 0.8; uy -= d * dy * 0.8; uz -= d * dz * 0.8; }
    const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
    let sx = uy * dz - uz * dy, sy = uz * dx - ux * dz, sz = ux * dy - uy * dx; const sl = Math.hypot(sx, sy, sz) || 1; sx /= sl; sy /= sl; sz /= sl;
    const hue = R(), v = 0.84 + 0.3 * R(), s = size * (0.8 + R() * 0.4), dark = k === 'thicket' ? 0.86 : 1;
    b.card(c, { x: ux, y: uy, z: uz }, { x: sx, y: sy, z: sz }, { x: dx * 0.92, y: dy * 0.8 + 0.22, z: dz * 0.92 }, {
      tile: tileOf[k], w: s, h: s, anchor: k === 'thicket' || k === 'box' ? 0.5 : 0.3, bend: 0.16, flutter: k === 'box' ? 0.1 : 0.4, thin: k === 'box' ? 0.5 : 0.9,
      ao: Math.min(1, (0.34 + 0.66 * Math.max(0, c.y / h)) * (0.55 + 0.45 * deep)), rank: i / n, flip: hue > 0.5, tint: [v * (0.92 + hue * 0.22) * dark, v * dark, v * (1.02 - hue * 0.2) * dark],
    }, R());
  }
  if (k === 'hydrangeaBlue' || k === 'hydrangeaPink') {
    const F = 24;
    for (let i = 0; i < F; i++) {
      const a = i * 2.39996 + R() * 0.4, u = 0.96 - (i / F) * 0.98, sr = Math.sqrt(1 - u * u), dx = Math.cos(a) * sr, dz = Math.sin(a) * sr, lm = lump(dx, u, dz) * 1.10, m = R();
      const tint: [number, number, number] = k === 'hydrangeaBlue' ? [0.44 + m * 0.34, 0.54 + m * 0.18, 1.0] : [0.98, 0.42 + m * 0.34, 0.60 + m * 0.24];
      const nl = Math.hypot(dx, u + 0.45, dz);
      b.dome({ x: dx * r * lm, y: h * 0.42 + u * h * 0.58 * lm, z: dz * r * lm }, { x: dx / nl, y: (u + 0.45) / nl, z: dz / nl }, 0.105 + R() * 0.035, T.hydBloom, i / F * 0.5, R(), tint, 0.62 + 0.38 * Math.max(0, u + 0.3));
    }
  }
  return b.build();
}

export class Bushes {
  readonly group = new THREE.Group();
  private geos: THREE.BufferGeometry[] = [];
  private wild: THREE.InstancedMesh[] = [];

  private wide = true;
  constructor() { PASSES.add(w => { if (!this.wide) for (const m of this.wild) m.castShadow = w !== 'far'; }); }
  build(mat: THREE.Material, depth: THREE.Material) {
    this.group.name = 'bushes';
    const byHand: Plant[] = BED.map(([k, x, z, s], i) => ({ k, x, z, s, rot: i * 1.7 })), all = wild();
    const kinds: Kind[] = ['hydrangeaBlue', 'hydrangeaPink', 'lavender', 'rose', 'box', 'shrub', 'laurel', 'thicket'];
    kinds.forEach((k, ki) => {
      const g = shape(k, ki * 13 + 3);
      this.geos.push(g);
      // near and wild plants apart, wild ones split by side, so culling and shadows stay cheap
      const sets: Plant[][] = [byHand.filter(p => p.k === k)];
      const w = all.filter(p => p.k === k), q: Plant[][] = [[], [], [], []];
      for (const p of w) { const dx = p.x, dz = p.z - 18; q[Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 0 : 1) : (dz > 0 ? 2 : 3)].push(p); }
      sets.push(...q);
      sets.forEach((set, si) => {
        if (!set.length) return;
        const im = new THREE.InstancedMesh(g, mat, set.length), m = new THREE.Matrix4(), e = new THREE.Euler(), quat = new THREE.Quaternion(), R = rng(ki * 31 + si);
        set.forEach((p, i) => {
          e.set((R() - 0.5) * 0.1, p.rot, (R() - 0.5) * 0.1);
          m.compose(new THREE.Vector3(p.x, heightAt(p.x, p.z) - 0.03, p.z), quat.setFromEuler(e), new THREE.Vector3(p.s * (si ? 0.85 + R() * 0.5 : 1), p.s * (si ? 0.75 + R() * 0.5 : 0.92 + R() * 0.18), p.s * (si ? 0.85 + R() * 0.5 : 1)));
          im.setMatrixAt(i, m);
          const v = 0.86 + R() * 0.26, warm = si ? R() ** 2 * 0.22 : 0;
          im.setColorAt(i, new THREE.Color(v * (1 + warm), v, v * (1 - warm)));
        });
        im.castShadow = im.receiveShadow = true; im.customDepthMaterial = depth; im.matrixAutoUpdate = false; im.name = 'bush-' + k;
        im.computeBoundingSphere();
        this.group.add(im);
        if (si) this.wild.push(im);
      });
    });
  }
  /** From the sea front the town hides them all. */
  update(eye: THREE.Vector3) { this.group.visible = this.wide || eye.z > -128; }
  setQuality(q: Quality) {
    for (const g of this.geos) g.setDrawRange(0, drawCount(g, q.foliage));
    for (const m of this.wild) m.castShadow = q.shadowMap >= 1536;
    this.wide = !q.beat;
  }
}

/** Fallen leaves on the ground, as one mesh. */
export function litterGeometry(): THREE.BufferGeometry {
  const b = new CardBuilder(), R = rng(99), [u0, v0, us] = tileUV(T.litter);
  const quarter: Record<string, [number, number]> = { oak: [0, 1], lime: [1, 1], apple: [0, 0], willow: [0, 0], birch: [1, 0] };
  const put = (x: number, z: number, kind: string, i: number) => {
    if (pondDist(x, z) < 1.12) return;
    const [qx, qy] = quarter[kind], yaw = R() * 6.28, s = 0.075 + R() * 0.05, tx = (R() - 0.5) * 0.7, tz = (R() - 0.5) * 0.7, v = 0.75 + R() * 0.5;
    b.card({ x, y: heightAt(x, z) + 0.016 + R() * 0.012, z }, { x: Math.cos(yaw), y: tx * 0.5, z: Math.sin(yaw) }, { x: -Math.sin(yaw), y: tz * 0.5, z: Math.cos(yaw) }, { x: 0, y: 1, z: 0 },
      { tile: T.litter, uv: [u0 + us * (qx * 0.5 + 0.01), v0 + us * (qy * 0.5 + 0.01), us * 0.48], w: s, h: s, anchor: 0.5, bend: 0.3 * (R() - 0.3), flutter: 0, thin: 0.02, ao: 0.9, rank: i, tint: [v * 1.05, v * (0.8 + R() * 0.35), v * 0.9] }, R());
  };
  for (const t of TREES) {
    const n = Math.round(t.height * 9);
    for (let i = 0; i < n; i++) { const a = R() * 6.28, d = t.trunk * 1.4 + Math.sqrt(R()) * t.height * 0.55; put(t.x + Math.cos(a) * d + 1.2, t.z + Math.sin(a) * d - 0.8, t.kind, i / n); }
  }
  for (let i = 0; i < 170; i++) put(YARD.x0 + R() * 24, YARD.z0 + R() * 10, R() < 0.6 ? 'oak' : 'birch', i / 170);
  return b.build();
}

/** A few leaves always in the air around the player. */
export class Drift {
  readonly mesh: THREE.InstancedMesh;
  private p: { x: number; y: number; z: number; ph: number; v: number; s: number }[] = [];
  private m = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler();
  constructor(mat: THREE.Material) {
    const b = new CardBuilder(), [u0, v0, us] = tileUV(T.litter), R = rng(3);
    b.card({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }, { x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { tile: T.litter, uv: [u0 + us * 0.51, v0 + us * 0.51, us * 0.48], w: 0.09, h: 0.09, anchor: 0.5, bend: 0.3, flutter: 0, thin: 0.5, ao: 1, rank: 0 }, 0);
    this.mesh = new THREE.InstancedMesh(b.build(), mat, 46);
    this.mesh.frustumCulled = false; this.mesh.name = 'drifting-leaves';
    for (let i = 0; i < 46; i++) this.p.push({ x: (R() - 0.5) * 36, y: R() * 7, z: (R() - 0.5) * 36, ph: R() * 6.28, v: 0.35 + R() * 0.4, s: 0.75 + R() * 0.7 });
  }
  setQuality(q: Quality) { this.mesh.count = Math.round(46 * q.particles); }
  update(dt: number, time: number, wind: THREE.Vector2, eye: THREE.Vector3) {
    for (let i = 0; i < this.mesh.count; i++) {
      const p = this.p[i], sw = Math.sin(time * 1.6 * p.v + p.ph);
      p.x += (wind.x * 1.5 + sw * 0.35) * dt; p.z += (wind.y * 1.5 + Math.cos(time * 1.2 * p.v + p.ph) * 0.35) * dt; p.y -= p.v * (1 - 0.5 * Math.abs(sw)) * dt;
      // wrap round the player so they never run out
      p.x = eye.x + ((p.x - eye.x + 18) % 36 + 36) % 36 - 18; p.z = eye.z + ((p.z - eye.z + 18) % 36 + 36) % 36 - 18;
      const g = heightAt(p.x, p.z); if (p.y < g + 0.02) p.y = g + 4.5 + ((p.ph * 97 + time) % 1) * 3;
      this.e.set(sw * 0.9, time * p.v * 1.5 + p.ph, Math.cos(time * 1.9 * p.v + p.ph) * 0.8);
      this.m.compose(new THREE.Vector3(p.x, p.y, p.z), this.q.setFromEuler(this.e), _s.setScalar(p.s));
      this.mesh.setMatrixAt(i, this.m);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
const _s = new THREE.Vector3();
