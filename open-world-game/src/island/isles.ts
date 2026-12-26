/** Low green islands off the coast, as off Kiên Giang and Phú Quốc: a strip of sand, grey boulders, forest down to the water, coconut palms leaning out. A white lighthouse, and a row of wind turbines far out as off Bạc Liêu. */
import * as THREE from 'three';
import { TOUCH } from '../core/device.ts';
import { fbm, hash2 } from '../core/noise.ts';
import { SEA_Y } from '../core/town.ts';
import { ISLES, TURBINES } from './plan.ts';

type V = readonly [number, number, number];
const TAU = Math.PI * 2;
/** Which of the few meshes an island belongs to, so that those out of sight are not drawn. */
const group = (x: number) => (x < -290 ? 0 : x < 30 ? 1 : 2);

export function isles(tier: number): THREE.Mesh[] {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), sets = [0, 1, 2].map(() => ({ pos: [] as number[], nor: [] as number[], col: [] as number[], idx: [] as number[] }));
  type Set = (typeof sets)[number]; const put = (o: Set, p: V, m: V, c: V) => { o.pos.push(...p); o.nor.push(...m); o.col.push(...c); return o.pos.length / 3 - 1; };
  /** a round tower or pole: x, z and rings of [height, radius, colour] */
  const tower = (o: Set, x: number, z: number, seg: number, rings: readonly (readonly [number, number, V])[]) => { const b = o.pos.length / 3; for (const [y, r, c] of rings) for (let i = 0; i < seg; i++) { const a = i / seg * TAU; put(o, [x + Math.cos(a) * r, y, z + Math.sin(a) * r], [Math.cos(a), 0.15, Math.sin(a)], c); } for (let j = 0; j + 1 < rings.length; j++) for (let i = 0; i < seg; i++) { const p = b + j * seg, q = p + seg, f = (i + 1) % seg; o.idx.push(p + i, q + i, p + f, p + f, q + i, q + f); } };
  ISLES.forEach((L, n) => {
    const o = sets[group(L.x)], S = n * 17.3 + 4; let k = 0; const R = () => hash2(n * 7 + 3, k++);
    // the outline: longer than wide, with small coves
    const turn = L.turn ?? hash2(n, 5) * Math.PI, wide = L.wide ?? 0.62 + 0.2 * hash2(n, 6);
    const rim = (a: number) => { const c = Math.cos(a - turn), s = Math.sin(a - turn); return L.r / Math.hypot(c, s / wide) * (0.74 + 0.52 * fbm(Math.cos(a) * 1.7 + S, Math.sin(a) * 1.7 + S * 2, 3)); };
    /** height of the ground over the water, `t` from the middle (0) to the water's edge (1) */
    const ground = (x: number, z: number, t: number) => { const q = Math.max(0, 1 - t * t), hump = 0.55 + 0.9 * fbm(x * 1.6 / L.r + S, z * 1.6 / L.r + S, 3); return L.h * Math.pow(q, 1.25) * hump + 1.1 * Math.min(1, (1 - t) * 7) - Math.max(0, t - 1) * 9; };
    const na = Math.max(14, Math.round([22, 34, 52][tier] * Math.min(1.4, L.r / 45))), T = [0, 0.45, 0.72, 0.86, 0.94, 1, 1.18], P: V[][] = T.map(t => Array.from({ length: na }, (_, i) => { const a = i / na * TAU, r = rim(a) * t, x = Math.cos(a) * r, z = Math.sin(a) * r; return [x, ground(x, z, t), z] as V; }));
    const first = o.pos.length / 3;
    T.forEach((t, j) => P[j].forEach((p, i) => {
      const a = P[j][(i + 1) % na], b = P[j][(i + na - 1) % na], u = P[Math.max(0, j - 1)][i], d = P[Math.min(T.length - 1, j + 1)][i], m = new THREE.Vector3(a[0] - b[0], a[1] - b[1], a[2] - b[2]).cross(new THREE.Vector3(u[0] - d[0], u[1] - d[1], u[2] - d[2])); if (m.lengthSq() < 1e-6) m.set(0, 1, 0); m.normalize(); if (m.y < 0) m.negate();
      const s = 0.85 + 0.3 * fbm(p[0] * 0.3 + S, p[2] * 0.3, 2), c: V = t < 0.8 ? [0.05 * s, 0.10 * s, 0.026 * s] : t < 0.9 ? [0.20 * s, 0.22 * s, 0.10 * s] : t < 1.05 ? [0.66 * s, 0.56 * s, 0.39 * s] : [0.30, 0.33, 0.26]; put(o, [L.x + p[0], SEA_Y + p[1], L.z + p[2]], [m.x, m.y, m.z], c);
    }));
    for (let j = 0; j + 1 < T.length; j++) for (let i = 0; i < na; i++) { const a = first + j * na + i, b = first + j * na + (i + 1) % na; o.idx.push(a, b, a + na, b, b + na, a + na); }
    /** a lump: the crown of a tree or a boulder, open below */
    const lump = (x: number, y: number, z: number, r: number, h: number, seg: number, rings: number, c: V, rough: number) => {
      const b = o.pos.length / 3, w = R() * 50; put(o, [x, y + h, z], [0, 1, 0], [c[0] * 1.25, c[1] * 1.25, c[2] * 1.2]);
      for (let j = 1; j <= rings; j++) for (let i = 0; i < seg; i++) { const e = j / rings * 1.75, a = (i + (j & 1) * 0.5) / seg * TAU, q = (1 + rough * (hash2(i + Math.floor(w * 9), j + Math.floor(w * 5)) - 0.5)) * (1 + rough * 0.42 * Math.sin(a * 3 + w) * Math.sin(e * 2.2)), s = Math.sin(e) * q, y1 = Math.cos(e) * q, light = 0.62 + 0.55 * Math.max(0, y1) + 0.16 * (hash2(i + Math.floor(w * 3), j) - 0.5); put(o, [x + Math.cos(a) * s * r, y + y1 * h, z + Math.sin(a) * s * r], [Math.cos(a) * Math.sin(e), Math.cos(e) * 0.9 + 0.15, Math.sin(a) * Math.sin(e)], [c[0] * light, c[1] * light, c[2] * light]); }
      for (let i = 0; i < seg; i++) o.idx.push(b, b + 1 + (i + 1) % seg, b + 1 + i);
      for (let j = 1; j < rings; j++) for (let i = 0; i < seg; i++) { const p = b + 1 + (j - 1) * seg, q = p + seg, f = (i + 1) % seg; if (j & 1) o.idx.push(p + i, p + f, q + f, p + i, q + f, q + i); else o.idx.push(p + i, p + f, q + i, p + f, q + f, q + i); }
    };
    // forest: crowns side by side from the sand up to the top, larger inland
    const area = Math.PI * L.r * L.r * wide * 0.9, far = Math.hypot(L.x, L.z + 140) > 480, size = Math.min(far ? 7.4 : 5.2, 2.4 + L.r * 0.045) * (TOUCH ? 1.35 : [1.35, 1.1, 1][tier]) * (far ? 1.2 : 1), trees = Math.round(area / (size * size * (far ? 1.5 : 1.35)));
    for (let i = 0; i < trees; i++) {
      const t = Math.sqrt((i + 0.5) / trees) * 0.9, a = i * 2.39996 + R() * 0.5, r = rim(a) * t, x = Math.cos(a) * r, z = Math.sin(a) * r, g = ground(x, z, t), q = size * (0.52 + 1.0 * R() ** 1.4) * (t > 0.8 ? 0.72 : 1), v = R(), tint = 0.8 + 0.45 * fbm(x * 0.05 + S, z * 0.05, 2);
      const c: V = v < 0.10 ? [0.185, 0.215, 0.050] : v < 0.26 ? [0.125, 0.195, 0.036] : v < 0.52 ? [0.085, 0.160, 0.040] : v < 0.8 ? [0.058, 0.122, 0.036] : [0.040, 0.092, 0.042]; lump(L.x + x, SEA_Y + g + q * 0.42, L.z + z, q, q * (0.62 + 0.75 * R()), TOUCH ? 6 : [6, 7, 9][tier], tier > 1 ? 4 : 3, [c[0] * tint, c[1] * tint, c[2] * tint], 0.62);
    }
    // boulders of granite in heaps along part of the shore
    const rocks = Math.round(L.r * [0.35, 0.6, 0.9][tier]) + 4; for (let i = 0; i < rocks; i++) { const heap = Math.floor(R() * 4), a = hash2(n, 40 + heap) * TAU + (R() - 0.5) * 0.7, t = 0.9 + 0.17 * R(), r = rim(a) * t, x = Math.cos(a) * r, z = Math.sin(a) * r, q = 0.9 + 2.3 * R() * R() * Math.min(1.5, L.r / 30), s = 0.8 + 0.35 * R(); lump(L.x + x, SEA_Y + Math.max(-0.4, ground(x, z, t)) + q * 0.1, L.z + z, q * 1.2, q * 0.8, [5, 6, 8][tier], 3, [0.31 * s, 0.285 * s, 0.25 * s], 0.34); }
    // coconut palms lean out over the sand
    const palms = far ? 6 : Math.round(4 + L.r * [0.12, 0.22, 0.34][tier]); for (let i = 0; i < palms; i++) {
      const a = R() * TAU, t = 0.84 + 0.08 * R(), r = rim(a) * t, x = L.x + Math.cos(a) * r, z = L.z + Math.sin(a) * r, y = SEA_Y + ground(x - L.x, z - L.z, t) - 0.2, h = 6.5 + 4.5 * R(), out = 1 + 3 * R(), side = R() * 1.6 - 0.8, tx = x + Math.cos(a + side) * out, tz = z + Math.sin(a + side) * out, ty = y + h, bark: V = [0.30, 0.25, 0.19];
      const mid: V = [x + (tx - x) * 0.32, y + h * 0.55, z + (tz - z) * 0.32]; for (const c of [0, Math.PI / 2]) { const dx = Math.cos(c), dz = Math.sin(c), line: [V, number][] = [[[x, y, z], 0.2], [mid, 0.14], [[tx, ty, tz], 0.1]], b = o.pos.length / 3; for (const [p, w] of line) for (const s of [-1, 1]) put(o, [p[0] + dx * w * s, p[1], p[2] + dz * w * s], [Math.cos(a) * 0.5, 0.6, Math.sin(a) * 0.5], bark); o.idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4, b + 3, b + 5, b + 4); }
      const fronds = [8, 10, 13][tier], w0 = R() * TAU; for (let f = 0; f < fronds; f++) { const e = w0 + f / fronds * TAU + R() * 0.3, up = 0.9 - 1.1 * (f % 3) / 2, len = 2.7 + 0.8 * R(), dx = Math.cos(e), dz = Math.sin(e), b = o.pos.length / 3, g = 0.85 + 0.4 * R(), c: V = [0.115 * g, 0.185 * g, 0.045 * g]; for (const [q, wd] of [[0, 0.1], [0.45, 0.42], [0.8, 0.3], [1, 0.02]]) { const drop = up * q - 1.9 * q * q; for (const s of [-1, 1]) put(o, [tx + dx * len * q - dz * wd * s, ty + drop - wd * 0.35, tz + dz * len * q + dx * wd * s], [dx * 0.3, 0.9, dz * 0.3], c); } for (let j = 0; j < 3; j++) { const p = b + j * 2; o.idx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); } }
    }
    if (L.light) { // on a bare knoll at the end nearest the open sea
      const a = L.light, t = 0.66, r = rim(a) * t, x = L.x + Math.cos(a) * r, z = L.z + Math.sin(a) * r, y = SEA_Y + ground(Math.cos(a) * r, Math.sin(a) * r, t) + 3, W: V = [0.86, 0.85, 0.80], G: V = [0.20, 0.24, 0.25], B: V = [0.62, 0.60, 0.54];
      tower(o, x, z, [8, 12, 18][tier], [[y - 6, 5.2, B], [y, 4.6, B], [y, 0, B], [y, 2.3, W], [y + 17, 1.45, W], [y + 17, 2.2, W], [y + 17.5, 2.2, W], [y + 17.5, 1.1, G], [y + 19.8, 1.1, G], [y + 19.8, 1.6, [0.45, 0.10, 0.07]], [y + 21.6, 0.05, [0.45, 0.10, 0.07]]]);
    }
  });
  // wind turbines: tower, nacelle and three blades that look towards the shore
  for (const [i, [x, z]] of TURBINES.entries()) {
    const o = sets[group(x)], W: V = [0.88, 0.88, 0.86], H = 62, y = SEA_Y, yaw = -0.25, fx = Math.sin(yaw), fz = Math.cos(yaw), hub: V = [x + fx * 3, y + H, z + fz * 3];
    tower(o, x, z, [6, 8, 12][tier], [[y - 2, 2.6, [0.75, 0.62, 0.12]], [y + 6, 2.6, [0.75, 0.62, 0.12]], [y + 6, 1.8, W], [y + H + 1.2, 1.1, W], [y + H + 1.2, 0, W]]);
    for (let b = 0; b < 3; b++) { const a = i * 1.1 + b * TAU / 3, ux = Math.cos(a) * fz, uy = Math.sin(a), uz = -Math.cos(a) * fx, px = -Math.sin(a) * fz, py = Math.cos(a), pz = Math.sin(a) * fx, s = o.pos.length / 3; for (const [q, w0, w1] of [[0, -0.5, 0.5], [6, -0.7, 1.6], [34, -0.12, 0.2]]) for (const w of [w0, w1]) put(o, [hub[0] + ux * q + px * w, hub[1] + uy * q + py * w, hub[2] + uz * q + pz * w], [fx, 0.2, fz], W); o.idx.push(s, s + 1, s + 2, s + 1, s + 3, s + 2, s + 2, s + 3, s + 4, s + 3, s + 5, s + 4); }
  }
  return sets.filter(s => s.idx.length).map(s => { const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', s.pos], ['normal', s.nor], ['color', s.col]] as const) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); g.setIndex(s.idx); g.computeBoundingBox(); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.name = 'islands'; m.matrixAutoUpdate = false; return m; });
}
