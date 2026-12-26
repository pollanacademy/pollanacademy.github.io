/** What lives below the surface near a swimmer: corals, weed, stones, shoals of fish, and the shells one can pick up. All of it follows the player about; the place alone decides what stands where. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { fbm, hash2, vnoise } from '../core/noise.ts';
import { heightAt } from '../core/ground.ts';
import { SEA_Y } from '../core/town.ts';
import { depthAt, SHELLS, type Shell, type ShellId } from '../core/swim.ts';
import { amount } from '../island/grid.ts';
import type { Ctx } from '../core/types.ts';

const TAU = Math.PI * 2, UP = new THREE.Vector3(0, 1, 0), V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type Tone = (x: number, y: number, z: number, c: THREE.Color) => void;
const tint = (g: THREE.BufferGeometry, f: Tone) => { if (g.index) { const q = g.toNonIndexed(); g.dispose(); g = q; } g.deleteAttribute('uv'); const p = g.attributes.position, a = new Float32Array(p.count * 3), c = new THREE.Color(); for (let i = 0; i < p.count; i++) { f(p.getX(i), p.getY(i), p.getZ(i), c); c.toArray(a, i * 3); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
const grey = (f: (x: number, y: number, z: number) => number): Tone => (x, y, z, c) => { const v = f(x, y, z); c.setRGB(v, v, v); };
const shift = (g: THREE.BufferGeometry, f: (p: THREE.Vector3) => void) => { const a = g.attributes.position, p = new THREE.Vector3(); for (let i = 0; i < a.count; i++) { f(p.fromBufferAttribute(a, i)); a.setXYZ(i, p.x, p.y, p.z); } g.computeVertexNormals(); return g; };

/** Stag's horn: forks four times, thin and pale at the tips. */
function branches(): THREE.BufferGeometry {
  const out: THREE.BufferGeometry[] = []; let n = 0;
  const grow = (from: THREE.Vector3, dir: THREE.Vector3, l: number, r: number, k: number) => { const g = new THREE.CylinderGeometry(k === 3 ? r * 0.55 : r * 0.78, r, l, k ? 5 : 6, 1, k !== 3); g.translate(0, l / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, dir)); g.translate(from.x, from.y, from.z); out.push(g); if (k === 3) return; const end = from.clone().addScaledVector(dir, l * 0.95), m = k ? 2 : 4; for (let i = 0; i < m; i++) { const a = (i / m + hash2(n++, 3) * 0.3) * TAU, side = V(Math.cos(a), 0.25, Math.sin(a)); grow(end, dir.clone().addScaledVector(side, k ? 0.62 : 0.95).normalize(), l * (0.74 + 0.2 * hash2(n, 9)), r * 0.74, k + 1); } };
  grow(V(0, -0.08, 0), UP, 0.17, 0.052, 0); return tint(mergeGeometries(out)!, grey((_x, y) => 0.42 + 1.1 * Math.min(0.62, Math.max(0, y))));
}
function brain(): THREE.BufferGeometry { const g = new THREE.SphereGeometry(0.42, 26, 13, 0, TAU, 0, Math.PI * 0.55); const f = (p: THREE.Vector3) => Math.sin(12 * fbm(p.x * 5 + 9, p.z * 5 + p.y * 4, 2) + p.x * 9); shift(g, p => { p.multiplyScalar(1 + 0.035 * f(p) + 0.12 * (vnoise(p.x * 3 + 4, p.z * 3) - 0.5)); p.y *= 0.72; }); return tint(g, grey((x, y, z) => 0.62 + 0.26 * f(V(x, y / 0.72, z)))); }
/** A handful of tubes, open on top. */
function tubes(): THREE.BufferGeometry { const o: THREE.BufferGeometry[] = []; for (let i = 0; i < 7; i++) { const a = i * 2.4, r = 0.05 + 0.028 * i, h = 0.62 - 0.05 * i + 0.1 * hash2(i, 4), w = 0.052 + 0.012 * hash2(i, 8), g = new THREE.LatheGeometry([[w * 0.7, -0.05], [w * 0.95, h * 0.5], [w * 1.18, h * 0.93], [w * 1.1, h], [w * 0.72, h * 0.96], [w * 0.5, h * 0.55]].map(q => new THREE.Vector2(q[0], q[1])), 8); shift(g, p => { p.x += Math.cos(a) * (r + 0.16 * p.y); p.z += Math.sin(a) * (r + 0.16 * p.y); }); o.push(g); } return tint(mergeGeometries(o)!, grey((_x, y) => 0.38 + 0.85 * Math.max(0, y))); }
/** A net of veins that stands across the current. */
function fan(): THREE.BufferGeometry { const o: THREE.BufferGeometry[] = [], rib = (pts: THREE.Vector3[], r: number) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 5, r, 3); o.push(g); }; for (let i = -5; i <= 5; i++) { const a = i * 0.21, l = 0.72 - 0.018 * i * i; rib([V(0, -0.05, 0), V(Math.sin(a) * l * 0.45, Math.cos(a) * l * 0.45, 0.015 * Math.sin(i)), V(Math.sin(a * 1.08) * l, Math.cos(a * 1.08) * l, 0.03 * Math.sin(i * 2))], 0.011); } for (let k = 1; k < 7; k++) { const l = 0.13 + 0.085 * k, m = Math.min(5, 2 + k); rib(Array.from({ length: 7 }, (_, j) => { const a = (j / 6 * 2 - 1) * m * 0.21; return V(Math.sin(a) * l, Math.cos(a) * l * (1 - 0.04 * (j % 2)), 0); }), 0.0065); } return tint(mergeGeometries(o)!, grey((_x, y) => 0.5 + 0.55 * Math.max(0, y))); }
function weed(): THREE.BufferGeometry { const o: THREE.BufferGeometry[] = []; for (let i = 0; i < 9; i++) { const h = 0.55 + 0.6 * hash2(i, 21), a = i * 2.4, r = 0.03 + 0.022 * i, g = new THREE.PlaneGeometry(0.052, h, 1, 6); shift(g, p => { const t = p.y / h + 0.5, w = 1 - 0.85 * t ** 3, x = p.x * w; p.set(Math.cos(a) * r + x * Math.cos(a * 1.7) + 0.10 * t * t * Math.cos(a), t * h, Math.sin(a) * r + x * Math.sin(a * 1.7) + 0.10 * t * t * Math.sin(a)); }); o.push(g); } return tint(mergeGeometries(o)!, grey((_x, y) => 0.34 + 0.75 * Math.min(1, y))); }
function stone(): THREE.BufferGeometry { const g = new THREE.SphereGeometry(0.4, 14, 9); shift(g, p => { p.multiplyScalar(0.72 + 0.62 * fbm(p.x * 3.4 + 20, p.z * 3.4 + p.y * 2.6, 3)); p.y *= 0.66; }); return tint(g, grey((x, y, z) => 0.5 + 0.35 * vnoise(x * 11, z * 11 + y * 7) + 0.25 * y)); }

/** Nose at -z. `mark` paints it: along the body 0 to 1, height -1 to 1. */
function fish(l: number, h: number, w: number, mark: (t: number, y: number, c: THREE.Color) => void): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(0.5, 12, 8); g.rotateX(Math.PI / 2); shift(g, p => { const t = p.z + 0.5, k = 0.30 + 0.85 * Math.sin(Math.PI * Math.min(1, 0.10 + t * 0.86)); p.set(p.x * w * k, p.y * h * k, p.z * l); });
  const flat = (q: number[][]) => { const s = new THREE.Shape(); q.forEach((a, i) => (i ? s.lineTo(a[0], a[1]) : s.moveTo(a[0], a[1]))); const f = new THREE.ShapeGeometry(s); f.rotateY(-Math.PI / 2); return f; }, e = l / 2; // x of the drawing runs to the tail
  const tail = flat([[e * 0.86, 0], [e * 1.42, h * 0.46], [e * 1.26, 0], [e * 1.42, -h * 0.46]]), top = flat([[-e * 0.35, h * 0.42], [e * 0.18, h * 0.80], [e * 0.72, h * 0.30], [0, h * 0.3]]), low = flat([[-e * 0.05, -h * 0.40], [e * 0.36, -h * 0.72], [e * 0.70, -h * 0.26], [e * 0.1, -h * 0.3]]);
  const all = [g, tail, top, low].map(q => { const r = q.index ? q.toNonIndexed() : q; r.deleteAttribute('uv'); return r; }); return tint(mergeGeometries(all)!, (_x, y, z, c) => mark(Math.min(1.2, z / l + 0.5), y / h * 2, c));
}
const rgb = (c: THREE.Color, h: number) => c.setHex(h), SHOALS: { g: () => THREE.BufferGeometry; n: number; v: number; deep: number }[] = [
  { n: 9, v: 0.5, deep: 0.8, g: () => fish(0.22, 0.15, 0.055, (t, y, c) => rgb(c, t > 0.94 ? 0xf6c413 : Math.abs(y + 0.1) < 0.34 && t > 0.3 ? 0x0a1440 : 0x1656d8)) }, // blue tang
  { n: 6, v: 0.32, deep: 0.5, g: () => fish(0.13, 0.075, 0.042, (t, _y, c) => rgb(c, (t > 0.24 && t < 0.36) || (t > 0.54 && t < 0.68) || (t > 0.88 && t < 0.98) ? 0xf7f3ea : 0xf0640f)) }, // clownfish
  { n: 8, v: 0.42, deep: 1.2, g: () => fish(0.20, 0.19, 0.045, (t, _y, c) => rgb(c, t < 0.22 && t > 0.10 ? 0x111111 : t > 0.90 ? 0x111111 : t > 0.45 && t < 0.52 ? 0xfdfbe9 : 0xf7cf1d)) }, // butterflyfish
  { n: 16, v: 0.95, deep: 1.7, g: () => fish(0.19, 0.05, 0.032, (_t, y, c) => rgb(c, y > 0.45 ? 0x2f6f86 : y > 0.05 ? 0xf2d24a : 0xd9e6ea)) }, // fusiliers
  { n: 5, v: 0.4, deep: 0.7, g: () => fish(0.34, 0.14, 0.075, (t, y, c) => rgb(c, t < 0.16 ? 0xf28aa8 : t > 0.9 ? 0xf6a53a : y > 0.2 ? 0x18a8a0 : 0x3fd0a8)) }, // parrotfish
];

const spun = (r: number, turns: number, k: number, drop: number) => { const pts: THREE.Vector3[] = [], n = 26; for (let i = 0; i <= n; i++) { const t = i / n, a = t * turns * TAU, q = r * Math.exp(-k * t); pts.push(V(Math.cos(a) * q, drop * (1 - Math.exp(-k * t)), Math.sin(a) * q)); } const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 44, 1, 8), p = g.attributes.position, m = 9, c = new THREE.CatmullRomCurve3(pts); for (let i = 0; i <= 44; i++) { const o = c.getPointAt(i / 44), w = Math.max(0.006, 0.62 * Math.hypot(o.x, o.z)); for (let j = 0; j < m; j++) { const q = i * m + j; p.setXYZ(q, o.x + (p.getX(q) - o.x) * w, o.y + (p.getY(q) - o.y) * w, o.z + (p.getZ(q) - o.z) * w); } } g.computeVertexNormals(); return g; };
function valve(ribs: number, tone: Tone): THREE.BufferGeometry { const g = new THREE.SphereGeometry(0.11, 26, 8, 0, TAU, 0, Math.PI / 2); shift(g, p => { const a = Math.atan2(p.x, p.z), r = Math.hypot(p.x, p.z); p.y = p.y * 0.42 * (1 + 0.16 * Math.sin(a * ribs)) + 0.005; const s = 1 - 0.42 * Math.max(0, -Math.cos(a)) ** 3 + 0.035 * Math.sin(a * ribs) * (r / 0.11); p.x *= s; p.z *= s; }); return tint(g, tone); }
const LOOKS: Record<ShellId, () => THREE.BufferGeometry> = {
  cockle: () => valve(15, (x, _y, z, c) => c.setHSL(0.08, 0.35, 0.60 + 0.16 * Math.sin(Math.hypot(x, z) * 150))),
  scallop: () => valve(11, (x, _y, z, c) => c.setHSL(0.02, 0.62, 0.58 + 0.13 * Math.sin(Math.hypot(x, z + 0.06) * 90))),
  cowrie: () => { const g = new THREE.SphereGeometry(0.095, 20, 12); shift(g, p => { p.x *= 0.72; p.y = Math.max(-0.02, p.y * 0.62) + 0.02; }); return tint(g, (x, y, z, c) => { const s = vnoise(x * 85 + 5, z * 85 + y * 40); c.setHex(y < 0.012 ? 0xf6ead8 : s > 0.62 ? 0xf0dcae : 0x7a3f1d); }); },
  conch: () => { const g = spun(0.085, 3.4, 2.6, 0.17); g.rotateX(1.25); g.translate(0, 0.055, -0.05); return tint(g, (x, y, z, c) => c.setHSL(0.055, 0.55, 0.66 + 0.12 * Math.sin((x + z) * 70 + y * 40))); },
  nautilus: () => { const g = spun(0.10, 2.1, 1.9, 0); g.rotateX(Math.PI / 2 - 0.35); g.translate(0, 0.125, 0); return tint(g, (x, y, z, c) => (Math.sin(Math.atan2(y - 0.125, x) * 9 + z * 12) > 0.15 && y > 0.10 ? c.setHex(0xb2471e) : c.setHex(0xf7ecd9))); },
  pearl: () => { const lip = (up: boolean) => { const g = new THREE.SphereGeometry(0.13, 22, 7, 0, TAU, Math.PI / 2, Math.PI / 2); shift(g, p => { p.y = p.y * 0.36 * (1 + 0.1 * Math.sin(Math.atan2(p.x, p.z) * 9)) + 0.045; }); if (up) { g.scale(1, -1, 1); const i = g.index!; for (let k = 0; k < i.count; k += 3) { const a = i.getX(k); i.setX(k, i.getX(k + 1)); i.setX(k + 1, a); } g.translate(0, 0, 0.13); g.rotateX(-0.95); g.translate(0, 0.05, -0.13); } return tint(g, (x, _y, z, c) => c.setHSL(0.58, 0.16, 0.42 + 0.14 * Math.sin(Math.hypot(x, z) * 130))); }, floor = new THREE.CircleGeometry(0.118, 20); floor.rotateX(-Math.PI / 2); floor.translate(0, 0.035, 0); const ball = new THREE.SphereGeometry(0.034, 14, 10); ball.translate(0, 0.066, 0.01); return mergeGeometries([lip(false), lip(true), tint(floor, (_x, _y, _z, c) => c.setHex(0xe8dcee)), tint(ball, (_x, _y, _z, c) => c.setHex(0xffffff))])!; },
};

type Kind = 'branch' | 'brain' | 'tubes' | 'fan' | 'weed' | 'stone';
const MAKE: Record<Kind, () => THREE.BufferGeometry> = { branch: branches, brain, tubes, fan, weed, stone }, KINDS = Object.keys(MAKE) as Kind[];
const HUES: Record<Kind, number[]> = { branch: [0xff8a5c, 0xf2c14a, 0xc58bff, 0xff6f91, 0x7fd1ff], brain: [0x9ccf5e, 0xd9b45a, 0xe08a6a], tubes: [0xb06cf0, 0xf28a2c, 0xf25a7a], fan: [0xd64fa0, 0xf26a4a, 0x9a5af0], weed: [0x3f8f3a, 0x6fa33a, 0x2f7a55], stone: [0x8a8a80, 0x77807c, 0x988c78] };
const STEP = 1.9;
interface School { kind: number; x: number; z: number; r: number; a: number; dir: number; y: number; flee: number }

export class Reef {
  readonly group = new THREE.Group(); private things = new Map<Kind, THREE.InstancedMesh>(); private shells = new Map<ShellId, THREE.InstancedMesh>(); private shoals: THREE.InstancedMesh[] = []; private schools: School[] = [];
  private at = { x: 1e9, z: 1e9 }; private r: number; private m = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler(); private p = V(0, 0, 0); private s = V(1, 1, 1); private c = new THREE.Color(); private wag = { value: 0 };
  constructor(ctx: Ctx) {
    const low = ctx.quality.id === 'low'; this.r = low ? 17 : 25; const cap = Math.ceil((this.r * 2 / STEP) ** 2 * 0.5); this.group.name = 'reef';
    const still = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), sway = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }), wag = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, side: THREE.DoubleSide }), gloss = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: 0.05 });
    const move = (m: THREE.MeshStandardMaterial, code: string, key: string) => { m.onBeforeCompile = sh => { sh.uniforms.uTime = ctx.uniforms.uTime; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <begin_vertex>', `#include <begin_vertex>\n{ vec3 o = vec3(instanceMatrix[3]); ${code} }`); }; m.customProgramCacheKey = () => key; };
    move(sway, 'float k = max(0., position.y); transformed.x += k*k*.30*sin(uTime*1.1 + o.x*.7 + o.z*.4 + position.y*1.6); transformed.z += k*k*.18*sin(uTime*.8 + o.z*.9);', 'reef-sway');
    move(wag, 'float n = float(gl_InstanceID); transformed.x += .22*max(0., position.z + .03)*sin(uTime*11. + n*1.7 - position.z*22.);', 'reef-wag');
    for (const k of KINDS) { const i = new THREE.InstancedMesh(MAKE[k](), k === 'weed' || k === 'fan' ? sway : still, cap); i.count = 0; i.frustumCulled = false; this.things.set(k, i); this.group.add(i); }
    for (const s of SHELLS) { const i = new THREE.InstancedMesh(LOOKS[s.id](), gloss, 40); i.count = 0; i.frustumCulled = false; this.shells.set(s.id, i); this.group.add(i); }
    for (const s of SHOALS) { const i = new THREE.InstancedMesh(s.g(), wag, s.n * 4); i.count = 0; i.frustumCulled = false; this.shoals.push(i); this.group.add(i); } void this.wag;
  }
  private put(i: THREE.InstancedMesh, x: number, y: number, z: number, turn: number, size: number, hex?: number, lean = 0) { if (i.count >= i.instanceMatrix.count) return; this.m.compose(this.p.set(x, y, z), this.q.setFromEuler(this.e.set(lean, turn, 0, 'YXZ')), this.s.setScalar(size)); i.setMatrixAt(i.count, this.m); if (hex !== undefined) i.setColorAt(i.count, this.c.setHex(hex)); i.count++; }
  /** Plants the floor again once the player has gone some way. */
  private plant(x: number, z: number) {
    if (Math.hypot(x - this.at.x, z - this.at.z) < 5) return; this.at = { x, z }; const R = this.r; for (const i of this.things.values()) i.count = 0;
    for (let j = Math.floor((z - R) / STEP); j <= (z + R) / STEP; j++) for (let i = Math.floor((x - R) / STEP); i <= (x + R) / STEP; i++) {
      const h = (n: number) => hash2(i * 7 + n * 31, j * 11 - n * 17), X = (i + h(1)) * STEP, Z = (j + h(2)) * STEP; if (Math.hypot(X - x, Z - z) > R) continue; const d = depthAt(X, Z); if (d < 1.25 || d > 7) continue;
      const lake = amount('fresh', X, Z) > 0.4, bed = vnoise(X * 0.085 + 3, Z * 0.085 + 7), t = h(3); if (t > (lake ? 0.30 : bed > 0.56 ? 0.92 : bed > 0.42 ? 0.32 : 0.09)) continue;
      const w = h(4), kind: Kind = lake ? (w < 0.8 ? 'weed' : 'stone') : bed > 0.42 ? (w < 0.27 ? 'branch' : w < 0.45 ? 'brain' : w < 0.58 ? 'tubes' : w < 0.70 ? 'fan' : w < 0.84 ? 'weed' : 'stone') : w < 0.6 ? 'weed' : 'stone', hue = HUES[kind], size = (0.65 + 0.85 * h(5) ** 1.6) * Math.min(1, (d - 0.55) / 1.1) * (kind === 'stone' ? 1.3 : 1.12);
      this.put(this.things.get(kind)!, X, heightAt(X, Z) - 0.02, Z, h(6) * TAU, size, hue[Math.floor(h(7) * hue.length)]);
    }
    for (const i of this.things.values()) { i.instanceMatrix.needsUpdate = true; if (i.instanceColor) i.instanceColor.needsUpdate = true; }
    // a shoal belongs to a place of its own; the four nearest of a kind are there
    this.schools = []; const G = 9; for (let j = Math.floor((z - R) / G); j <= (z + R) / G; j++) for (let i = Math.floor((x - R) / G); i <= (x + R) / G; i++) { const X = (i + 0.5) * G, Z = (j + 0.5) * G, d = depthAt(X, Z), h = hash2(i * 3 + 1, j * 5 + 2); if (d < 1.6 || h > 0.62 || amount('fresh', X, Z) > 0.4) continue; const kind = Math.floor(hash2(i + 9, j + 4) * SHOALS.length); if (this.schools.filter(s => s.kind === kind).length > 3) continue; this.schools.push({ kind, x: X, z: Z, r: 1.6 + 2.2 * hash2(i, j + 6), a: h * 40, dir: h > 0.3 ? 1 : -1, y: Math.max(heightAt(X, Z) + 0.45, SEA_Y - 0.5 - SHOALS[kind].deep - 0.6 * h), flee: 0 }); }
  }
  update(dt: number, me: { x: number; y: number; z: number }, lying: Shell[], t: number) {
    this.plant(me.x, me.z); for (const i of this.shells.values()) i.count = 0;
    for (const s of lying) this.put(this.shells.get(s.id)!, s.x, heightAt(s.x, s.z) + 0.01, s.z, s.turn, 1.25); for (const i of this.shells.values()) i.instanceMatrix.needsUpdate = true;
    for (const i of this.shoals) i.count = 0;
    for (const s of this.schools) {
      const k = SHOALS[s.kind], near = Math.hypot(s.x - me.x, s.z - me.z) < s.r + 1.4 && Math.abs(s.y - me.y - 1.1) < 1.6; s.flee += ((near ? 1 : 0) - s.flee) * (1 - Math.exp(-dt * (near ? 5 : 0.7))); s.a += s.dir * k.v * (1 + 2.4 * s.flee) / s.r * dt; const i = this.shoals[s.kind];
      for (let n = 0; n < k.n; n++) { const o = hash2(n, 3 + s.kind), u = hash2(n + 5, 8), a = s.a - s.dir * (n * 0.17 + o * 0.12), r = s.r + (u - 0.5) * 1.1 + s.flee * (0.6 + u), x = s.x + Math.cos(a) * r, z = s.z + Math.sin(a) * r * 0.8, y = Math.min(SEA_Y - 0.25, Math.max(heightAt(x, z) + 0.2, s.y + (o - 0.5) * 0.6 + 0.12 * Math.sin(t * 0.9 + n)));
        this.put(i, x, y, z, Math.atan2(Math.sin(a) * s.dir, -Math.cos(a) * 0.8 * s.dir), 0.9 + 0.35 * u, undefined, 0.10 * Math.cos(t * 0.9 + n)); }
      i.instanceMatrix.needsUpdate = true;
    }
  }
  dispose() { this.group.removeFromParent(); this.group.traverse(o => { const m = o as THREE.InstancedMesh; if (m.isInstancedMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); m.dispose(); } }); }
}
