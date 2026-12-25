/** Cement tiles for a whole floor. Patterns are drawn here, twenty centimetres to a tile, and laid over the floor the home came with. */
import * as THREE from 'three';
import { rng } from '../core/noise.ts';
import { pieceOf, type Home } from './home.ts';
import type { Light } from './light.ts';

type Pen = CanvasRenderingContext2D;
const TAU = Math.PI * 2, css = (c: number) => `#${c.toString(16).padStart(6, '0')}`;
const dot = (g: Pen, x: number, y: number, r: number, c: number) => { g.fillStyle = css(c); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const hoop = (g: Pen, x: number, y: number, r: number, w: number, c: number) => { g.strokeStyle = css(c); g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); };
/** A petal from x, y towards `a`, `l` long and `w` wide, fullest at `f` of its length. */
const petal = (g: Pen, x: number, y: number, a: number, l: number, w: number, c: number, f = 0.55) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = css(c); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(w, l * f, 0, l); g.quadraticCurveTo(-w, l * f, 0, 0); g.fill(); g.restore(); };
const star = (g: Pen, x: number, y: number, R: number, r: number, n: number, c: number, a0 = 0) => { g.fillStyle = css(c); g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = a0 + (i * Math.PI) / n, q = i % 2 ? r : R; g.lineTo(x + Math.sin(a) * q, y + Math.cos(a) * q); } g.fill(); };
interface Pattern { /** size of one tile, m */ size: number; ground: number; joint: number; rough: number; vary: number; /** One tile in a unit square. Four neighbours meet as mirror images in their corners. */ draw(g: Pen): void }
export const PATTERNS: Record<string, Pattern> = {
  'tile-lotus': { size: 0.2, ground: 0xefe5cd, joint: 0x9a8f7a, rough: 0.27, vary: 0.05, draw(g) {
    g.fillStyle = css(0x3f7f7a); g.beginPath(); g.moveTo(1, 1); g.arc(1, 1, 0.36, Math.PI, Math.PI * 1.5); g.fill(); hoop(g, 1, 1, 0.42, 0.022, 0x3f7f7a); for (let i = 0; i < 3; i++) petal(g, 1, 1, Math.PI * 0.5 + 0.26 + i * 0.523, 0.31, 0.085, 0xf0d9a0);
    hoop(g, 0, 0, 0.72, 0.02, 0x2f5f6a); for (let i = 0; i < 4; i++) petal(g, 0, 0, -i * 0.5236, 0.66, 0.17, 0x2f5f6a, 0.6); for (let i = 0; i < 4; i++) petal(g, 0, 0, -i * 0.5236, 0.6, 0.125, 0xd98c8a, 0.6); for (let i = 0; i < 3; i++) petal(g, 0, 0, -0.262 - i * 0.5236, 0.42, 0.11, 0xf3d3c4, 0.6); dot(g, 0, 0, 0.17, 0xe0a845); dot(g, 0, 0, 0.1, 0x3f7f7a);
  } },
  'tile-star': { size: 0.2, ground: 0xece4d2, joint: 0x8a8377, rough: 0.27, vary: 0.05, draw(g) {
    for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { star(g, x, y, 0.3, 0.3 * 0.72, 4, 0x33363b, Math.PI / 4); star(g, x, y, 0.15, 0.07, 4, 0xe3b65a); }
    star(g, 0.5, 0.5, 0.46, 0.25, 8, 0x33363b); star(g, 0.5, 0.5, 0.41, 0.225, 8, 0xa93a2c); star(g, 0.5, 0.5, 0.27, 0.13, 8, 0xece4d2, Math.PI / 8); star(g, 0.5, 0.5, 0.15, 0.075, 8, 0xe3b65a);
  } },
  'tile-vine': { size: 0.2, ground: 0xe9e6d6, joint: 0x8d9184, rough: 0.27, vary: 0.05, draw(g) {
    for (const [x, y, s] of [[0, 0, 1], [1, 1, -1]]) { hoop(g, x, y, 0.5, 0.05, 0x4f7f5a); hoop(g, x, y, 0.66, 0.014, 0xc9a24a); for (let i = 0; i < 4; i++) { const a = (i + 0.5) * 0.3927, X = x + s * Math.cos(a) * 0.5, Y = y + s * Math.sin(a) * 0.5; petal(g, X, Y, (s > 0 ? 0 : Math.PI) + a - Math.PI / 2 + 0.5, 0.17, 0.062, i % 2 ? 0x7fa56a : 0x4f7f5a); petal(g, X, Y, (s > 0 ? 0 : Math.PI) + a + Math.PI / 2 - 0.5, 0.15, 0.055, i % 2 ? 0x4f7f5a : 0x7fa56a); } for (let i = 0; i < 3; i++) petal(g, x, y, (s > 0 ? 0 : Math.PI) - i * 0.785, 0.27, 0.1, 0xb5533f, 0.6); dot(g, x, y, 0.09, 0xe3b65a); }
    for (const [x, y] of [[1, 0], [0, 1]]) { dot(g, x, y, 0.13, 0xc9a24a); dot(g, x, y, 0.07, 0xe9e6d6); }
  } },
  'tile-red': { size: 0.3, ground: 0xb2573b, joint: 0x6e5a4c, rough: 0.72, vary: 0.17, draw() {} },
};
const N = 4;
/** The pattern as a picture of four by four tiles, no two of the same shade. */
export function sheetOf(id: string, px: number, n = N): HTMLCanvasElement {
  const q = PATTERNS[id], c = document.createElement('canvas'), g = c.getContext('2d')!, t = px / n, r = rng(31); c.width = c.height = px; g.fillStyle = css(q.joint); g.fillRect(0, 0, px, px);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    g.save(); g.translate((i + 0.5) * t, (j + 0.5) * t); g.scale(i % 2 ? -t : t, j % 2 ? -t : t); g.translate(-0.5, -0.5); g.beginPath(); g.rect(0.006, 0.006, 0.988, 0.988); g.clip(); g.fillStyle = css(q.ground); g.fillRect(0, 0, 1, 1); q.draw(g);
    const v = (r() - 0.5) * 2 * q.vary; g.fillStyle = v > 0 ? `rgba(255,244,220,${v})` : `rgba(40,24,14,${-v})`; g.fillRect(0, 0, 1, 1); for (let k = 0; k < 26; k++) { const a = r() * 0.05; g.fillStyle = r() < 0.5 ? `rgba(60,44,30,${a})` : `rgba(255,248,230,${a})`; const w = 0.05 + r() * 0.25; g.beginPath(); g.ellipse(r(), r(), w, w * 0.6, r() * 3, 0, TAU); g.fill(); } g.restore();
  }
  return c;
}
const mats = new Map<string, THREE.MeshStandardMaterial>();
function material(id: string, tier: number) {
  let m = mats.get(id); if (m) return m; const t = new THREE.CanvasTexture(sheetOf(id, tier ? 1024 : 512)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = tier ? 8 : 2;
  mats.set(id, m = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: PATTERNS[id].rough, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })); return m;
}
/** The floor on top of the floor. `set` lays a pattern, or shows the old tiles again. */
export class Floor {
  private mesh: THREE.Mesh<THREE.BufferGeometry, THREE.Material>; private tier: number; private id = '';
  constructor(h: Home, light: Light, tier: number, group: THREE.Group, spare: THREE.Material) {
    const s = [0.6, 0.36, 0.26][tier], nx = Math.round(h.w / s), nz = Math.round(h.d / s), P: number[] = [], C: number[] = [], U: number[] = [], I: number[] = [], e = (d: number) => 0.62 + 0.38 * Math.min(1, Math.max(0, d) / 0.5) ** 0.7;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = (i / nx - 0.5) * h.w, z = (-j / nz) * h.d, d = light.day(x, 0, z, [0, 1, 0]) * e(Math.min(h.w / 2 - Math.abs(x), -z, h.d + z)), w = light.warm(x, 0, z, [0, 1, 0]); P.push(x, 0, z); U.push(x, -z); C.push(Math.min(1, d + w * 0.35), Math.min(1, d + w * 0.26), Math.min(1, d + w * 0.14)); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; I.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => Number(i % 3 === 1)), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
    this.tier = tier; this.mesh = new THREE.Mesh(g, spare); this.mesh.name = 'room-tiles'; this.mesh.position.y = 0.0035; this.mesh.receiveShadow = true; this.mesh.visible = false; group.add(this.mesh);
  }
  set(id: string | undefined) {
    const ok = !!id && Object.hasOwn(PATTERNS, id) && !!pieceOf(id); this.mesh.visible = ok; if (!ok || id === this.id) return; const uv = this.mesh.geometry.attributes.uv as THREE.BufferAttribute, p = this.mesh.geometry.attributes.position, k = 1 / (PATTERNS[id].size * N);
    for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) * k, -p.getZ(i) * k); uv.needsUpdate = true; this.mesh.material = material(id, this.tier); this.id = id;
  }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); }
}
