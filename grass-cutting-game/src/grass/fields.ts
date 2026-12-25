/** Static fields the grass shaders read: ground height, decorative fringe, clumps and turf detail. */
import * as THREE from 'three';
import { AREAS, COTTAGE, POND, PROPS, STATIONS, TREES, WORLD, YARD, areaAt, growthAt, inRect, pathDist, pondDist, type Rect } from '../core/layout.ts';
import { heightAt } from '../core/ground.ts';
import { fbm, hash2, rng, vnoise } from '../core/noise.ts';

const PAD = 13;
/** Region with any grass at all: the property plus the unmown strip around it. */
export const REGION: Rect = { x0: WORLD.x0 - PAD, z0: WORLD.z0 - PAD, x1: WORLD.x1 + PAD, z1: WORLD.z1 + PAD };
const RW = REGION.x1 - REGION.x0, RH = REGION.z1 - REGION.z0;
const GSTEP = 0.5, FSTEP = 0.25;
/** Fringe texel value 255 = this many metres. */
export const FRINGE_MAX = 1.2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ss = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const rectDist = (r: Rect, x: number, z: number) => Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.z0 - z, 0, z - r.z1));
const footprint = (x: number, z: number, w: number, d: number): Rect => ({ x0: x - w / 2, z0: z - d / 2, x1: x + w / 2, z1: z + d / 2 });
const SOLID = [
  footprint(COTTAGE.x, COTTAGE.z, COTTAGE.w, COTTAGE.d),
  footprint(STATIONS.sell.x, STATIONS.sell.z, STATIONS.sell.w, STATIONS.sell.d),
  footprint(STATIONS.shop.x, STATIONS.shop.z, STATIONS.shop.w, STATIONS.shop.d),
];

/** RGBA half float: height, normal x, normal z, normal y. Texel centres sit on multiples of GSTEP. */
export async function groundTexture(tick: () => Promise<void>) {
  const w = Math.round(RW / GSTEP) + 1, h = Math.round(RH / GSTEP) + 1;
  const y = new Float32Array(w * h), out = new Uint16Array(w * h * 4);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) y[j * w + i] = heightAt(REGION.x0 + i * GSTEP, REGION.z0 + j * GSTEP);
    if (j % 70 === 69) await tick();
  }
  const H = THREE.DataUtils.toHalfFloat;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = j * w + i, i0 = Math.max(0, i - 1), i1 = Math.min(w - 1, i + 1), j0 = Math.max(0, j - 1), j1 = Math.min(h - 1, j + 1);
    const dx = (y[j * w + i1] - y[j * w + i0]) / ((i1 - i0) * GSTEP), dz = (y[j1 * w + i] - y[j0 * w + i]) / ((j1 - j0) * GSTEP);
    const l = Math.hypot(dx, 1, dz);
    out[k * 4] = H(y[k]); out[k * 4 + 1] = H(-dx / l); out[k * 4 + 2] = H(-dz / l); out[k * 4 + 3] = H(1 / l);
  }
  const t = new THREE.DataTexture(out, w, h, THREE.RGBAFormat, THREE.HalfFloatType);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  // uv = (xz - origin) / size, with texel centres on the grid
  const origin = new THREE.Vector2(REGION.x0 - GSTEP / 2, REGION.z0 - GSTEP / 2), size = new THREE.Vector2(w * GSTEP, h * GSTEP);
  return { texture: t, origin, size };
}

/** Height in metres of the grass nobody mows, at one point. */
function fringeAt(x: number, z: number): number {
  for (const r of SOLID) if (inRect(r, x, z, 0.02)) return 0;
  if (inRect(YARD, x, z, -0.3)) return 0;
  const pd = pathDist(x, z);
  if (pd < 0.05) return 0;
  const lush = 0.75 + 0.5 * vnoise(x * 0.8 + 5, z * 0.8);
  const area = areaAt(x, z);
  let h = 0;
  if (!area && !inRect(YARD, x, z)) {
    let d = rectDist(YARD, x, z);
    for (const a of AREAS) d = Math.min(d, rectDist(a.rect, x, z));
    const edge = 8.5 + 3.5 * fbm(x * 0.2 + 9, z * 0.2, 2);
    h = (0.3 + 0.42 * fbm(x * 0.13 + 70, z * 0.13, 3)) * ss(edge, edge - 4.5, d);
    // kept shorter against the cottage
    const c = rectDist(SOLID[0], x, z);
    h *= 0.4 + 0.6 * ss(0, 1.6, c);
  } else {
    // along the fences (both sides), but not between yard and garden, which has none
    let d = 9;
    for (const a of AREAS) {
      const r = a.rect;
      if (z > r.z0 - 0.4 && z < r.z1 + 0.4) d = Math.min(d, Math.abs(x - r.x0), Math.abs(x - r.x1));
      if (x > r.x0 - 0.4 && x < r.x1 + 0.4) {
        d = Math.min(d, Math.abs(z - r.z0));
        if (a.id !== 'garden') d = Math.min(d, Math.abs(z - r.z1));
      }
    }
    h = 0.34 * ss(0.36, 0.1, d);
  }
  for (const a of AREAS) if (a.gate) {
    const g = a.gate, along = g.axis === 'x' ? Math.abs(x - g.x) : Math.abs(z - g.z), across = g.axis === 'x' ? Math.abs(z - g.z) : Math.abs(x - g.x);
    if (along < g.width / 2 + 0.1 && across < 0.9) h = 0;
  }
  if (area) {
    for (const t of TREES) {
      const d = Math.hypot(x - t.x, z - t.z);
      if (d < t.trunk * 1.5 + 0.45) h = Math.max(h, 0.3 * ss(t.trunk * 1.5 + 0.42, t.trunk * 1.5 + 0.12, d) * (d < t.trunk * 0.4 ? 0 : 1));
    }
    for (const p of PROPS) {
      if (p.r <= 0) continue;
      const d = Math.hypot(x - p.x, z - p.z);
      if (d > p.r + 0.3) continue;
      const hollow = p.kind === 'gazebo' || p.kind === 'well' || p.kind === 'rowboat';
      const ring = hollow ? 0.25 * ss(p.r - 0.2, p.r - 0.05, d) : 0.15 + 0.11 * ss(p.r * 0.5, p.r, d);
      h = Math.max(h, ring * ss(p.r + 0.28, p.r + 0.08, d));
    }
    if (Math.abs(x - POND.x) < 11 && Math.abs(z - POND.z) < 9) {
      const p = pondDist(x, z);
      if (p < 1.075) return 0;
      h = Math.max(h, (0.3 + 0.35 * vnoise(x * 0.7, z * 0.7 + 30)) * ss(1.075, 1.12, p) * ss(1.27, 1.17, p));
      // the jetty walks out over the bank
      if (Math.abs(z - 5.2) < 0.9 && x > -27 && x < -22.4) h *= 0.35;
    }
  } else for (const t of TREES) { if (Math.hypot(x - t.x, z - t.z) < t.trunk * 0.7) h = 0; }
  h *= lush * ss(0.05, 0.4, pd);
  // never a hard rim: thin out where the mowable grass takes over
  return h < 0.03 ? 0 : h * (area ? 1 - 0.6 * growthAt(x, z) : 1);
}

export async function fringeTexture(tick: () => Promise<void>) {
  const w = Math.round(RW / FSTEP), h = Math.round(RH / FSTEP), data = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) data[j * w + i] = Math.round(255 * clamp01(fringeAt(REGION.x0 + (i + 0.5) * FSTEP, REGION.z0 + (j + 0.5) * FSTEP) / FRINGE_MAX));
    if (j % 60 === 59) await tick();
  }
  const t = new THREE.DataTexture(data, w, h, THREE.RedFormat, THREE.UnsignedByteType);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return { texture: t, data, w, h, step: FSTEP, origin: new THREE.Vector2(REGION.x0, REGION.z0), size: new THREE.Vector2(RW, RH) };
}

/** Metres covered by one repeat of the clump texture, and the largest offset it stores. */
export const CLUMP_TILE = 8, CLUMP_OFF = 0.4;
/** Tiling cells: rg = vector to the nearest clump centre, ba = two random values for that clump. */
export function clumpTexture() {
  const N = 256, C = 30, cs = CLUMP_TILE / C, d = new Uint8Array(N * N * 4), m = (a: number) => ((a % C) + C) % C;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = ((i + 0.5) / N) * C, z = ((j + 0.5) / N) * C, ix = Math.floor(x), iz = Math.floor(z);
    let best = 1e9, bx = 0, bz = 0, bi = 0, bj = 0;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const ci = m(ix + a), cj = m(iz + b), px = ix + a + hash2(ci, cj + 300), pz = iz + b + hash2(ci + 500, cj), q = (px - x) ** 2 + (pz - z) ** 2;
      if (q < best) { best = q; bx = px - x; bz = pz - z; bi = ci; bj = cj; }
    }
    const k = (j * N + i) * 4, e = (v: number) => Math.round(255 * clamp01(0.5 + (v * cs) / (2 * CLUMP_OFF)));
    d[k] = e(bx); d[k + 1] = e(bz); d[k + 2] = 255 * hash2(bi + 90, bj + 7); d[k + 3] = 255 * hash2(bi + 11, bj + 77);
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.needsUpdate = true;
  return t;
}

/** Short turf seen from above: r = brightness, g = hue shift. Tiles. */
export function turfTexture(size: number, anisotropy: number) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const g = cv.getContext('2d')!, R = rng(77), n = 9000, u = size / 512;
  g.fillStyle = 'rgb(74,128,0)'; g.fillRect(0, 0, size, size);
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = R() * size, y = R() * size, a = R() * 6.283, l = (7 + 15 * R()) * u, up = i / n;
    const lum = Math.round(52 + 120 * up + 70 * (R() - 0.5)), dx = Math.cos(a) * l, dy = Math.sin(a) * l, bend = (R() - 0.5) * l * 0.7;
    g.strokeStyle = `rgb(${lum},${Math.round(60 + 136 * R())},0)`;
    g.lineWidth = (1.1 + 1.5 * R()) * u;
    g.beginPath();
    for (const ox of [0, x + dx < l ? size : x > size - l ? -size : 0]) for (const oy of [0, y < l ? size : y > size - l ? -size : 0]) {
      g.moveTo(x + ox, y + oy);
      g.quadraticCurveTo(x + ox + dx / 2 - dy * 0.03 * bend, y + oy + dy / 2 + dx * 0.03 * bend, x + ox + dx, y + oy + dy);
    }
    g.stroke();
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = anisotropy;
  return t;
}
