/** Small gardens where the streets of a finished place stop, so that a row of houses never ends in bare grass: vegetable beds, a gourd trellis, flower pots, hedges round them. */
import * as THREE from 'three';
import type { Collider } from '../core/collide.ts';
import { TOUCH } from '../core/device.ts';
import { floorAt } from '../core/ground.ts';
import { rng } from '../core/noise.ts';
import { bananaPlant, blooms, pot, potPlant, shrub } from '../town/bits.ts';
import { L } from '../world/bake.ts';
import { Kit, type V3 } from '../world/kit.ts';
import { GREEN, Plants } from '../world/plants.ts';
import { ROADS, along } from './plan.ts';
import { claim, register, type Host } from './squares.ts';

/** Metres along the street and away from it. */
const WIDE = 13, DEEP = 11.5;
/** x, z: corner next to the house and the pavement; local +X runs away from the houses, local -Z away from the road. `m` mirrors the plan. */
interface Plot { x: number; y: number; z: number; rot: number; m: 1 | -1; kind: number }
export const GARDENS: Plot[] = [];
function garden(road: string, s: number, way: 1 | -1, side: 1 | -1, out: number, kind: number) {
  const r = ROADS.find(q => q.id === road)!, p = along(r, s, side * out), rot = Math.atan2(side * p.dz, -side * p.dx), m = way * side > 0 ? -1 : 1, c = along(r, s + way * WIDE / 2, side * (out + DEEP / 2));
  GARDENS.push({ x: p.x, y: c.y, z: p.z, rot, m: m as 1 | -1, kind }); claim({ x: c.x, z: c.z, hx: WIDE / 2 + 0.3, hz: DEEP / 2 + 0.3, angle: (Math.atan2(p.dz, p.dx) * 180) / Math.PI });
}
// Schoolyard Street: both ends, both sides, outside its rounded pavement
for (const side of [-1, 1] as const) { garden('school', 24.6, -1, side, 8.9, side > 0 ? 0 : 1); garden('school', 232.6, 1, side, 8.9, side > 0 ? 1 : 2); }

const at = (g: Plot, x: number, z: number): [number, number] => { const c = Math.cos(g.rot), s = Math.sin(g.rot), X = x * g.m; return [g.x + X * c + z * s, g.z - X * s + z * c]; };
const HEDGES: readonly (readonly [number, number, number, number])[] = [[1.9, -0.1, WIDE, -0.1], [WIDE, -0.1, WIDE, -DEEP], [WIDE, -DEEP, 0.4, -DEEP]];

/** A clipped hedge between two points: a dark heart and real leaves all over it. */
function hedge(k: Kit, pl: Plants, a: V3, b: V3, h: number, R: () => number, bloom: number) {
  { const l = Math.hypot(b[0] - a[0], b[2] - a[2]), x = ((b[0] - a[0]) / l) * 0.27, z = ((b[2] - a[2]) / l) * 0.27; a = [a[0] - x, a[1], a[2] - z]; b = [b[0] + x, b[1], b[2] + z]; } // past the corner, so that two of them close it
  const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz), n = Math.max(1, Math.round(l / 1.1)), ry = Math.atan2(-dz, dx), ux = dx / l, uz = dz / l, per = pl.density < 0.3 ? 70 : TOUCH ? 78 : pl.density < 0.7 ? 150 : 270, len = pl.density < 0.3 || TOUCH ? 0.17 : pl.density < 0.7 ? 0.125 : 0.1; // half as many leaves cover as much when they are a third longer
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, x = a[0] + dx * t, y = a[1] + (b[1] - a[1]) * t, z = a[2] + dz * t, H = h * (0.93 + R() * 0.12); k.mat(L.plain, 0x46662a, { weather: 0, vary: 0.1, rough: 1.4 }).box(l / n + 0.08, H * 0.9, 0.52, x, y + H * 0.45, z, { r: [0, ry, 0], b: k.detail < 0.6 ? 0.05 : 0.12 });
    for (let q = Math.round((per * l) / n); q--;) { const top = R() < 0.36, s = R() < 0.5 ? 1 : -1, u = (R() - 0.5) * (l / n + 0.1), v = top ? (R() - 0.5) * 0.56 : s * 0.28, Y = top ? H * 0.93 : 0.04 + R() * H * 0.9, nx = top ? 0 : -uz * s, nz = top ? 0 : ux * s, g = R() * 6.28;
      pl.leaf([x + ux * u - uz * v, y + Y, z + uz * u + ux * v], [nx * 0.5 + Math.cos(g) * 0.6, top ? 0.7 : 0.35 + R() * 0.3, nz * 0.5 + Math.sin(g) * 0.6], [nx, 0.7, nz], len * (0.8 + R() * 0.5), len * 0.55, [GREEN.deep, GREEN.mid, 0x5f8f36, 0x76a042][Math.floor(R() * 4)], { sway: 0.05 }); }
    if (i === 0 || i === n - 1) for (let q = Math.round(per * 0.75); q--;) { const s = i ? 1 : -1, v = (R() - 0.5) * 0.54, g = R() * 6.28, u = (l / n / 2 + 0.05) * s; // the ends have leaves too
      pl.leaf([x + ux * u - uz * v, y + 0.04 + R() * H * 0.88, z + uz * u + ux * v], [ux * s * 0.5 + Math.cos(g) * 0.6, 0.35 + R() * 0.3, uz * s * 0.5 + Math.sin(g) * 0.6], [ux * s, 0.7, uz * s], len * (0.8 + R() * 0.5), len * 0.55, [GREEN.deep, GREEN.mid, 0x5f8f36, 0x76a042][Math.floor(R() * 4)], { sway: 0.05 }); }
    if (bloom && R() < 0.7) blooms(pl, x, y + H * 0.8, z, 0.3, 5, bloom);
  }
}
/** Makes one garden in the world's own frame. */
function plant(g: Plot, k: Kit, pl: Plants) {
  const R = rng(Math.round(g.x * 7 + g.z * 13)), low = pl.density < 0.3, P = (x: number, z: number, up = 0): V3 => { const [X, Z] = at(g, x, z); return [X, floorAt(X, Z) + up, Z]; };
  HEDGES.forEach(([a, b, c, d], i) => hedge(k, pl, P(a, b), P(c, d), i ? 1.02 : 0.94, R, i ? 0 : [0xd9356a, 0xf0a030, 0xe9e2f0][g.kind]));
  // earth of the garden, laid a hand above the ground and falling to it at the edges
  k.mat(L.gravel, 0x7a5f45, { weather: 0, vary: 0.05 }).sheet(low ? 7 : 14, low ? 6 : 12, (u, v) => { const e = Math.min(1, Math.min(u, 1 - u, v, 1 - v) * 10); return P(0.5 + u * (WIDE - 1), -0.5 - v * (DEEP - 1), -0.05 + 0.09 * e); }, { plan: true, flip: g.m < 0 });
  if (g.kind < 2) for (let b = 0; b < 4; b++) { // beds of greens, each its own kind
    const z0 = -1.9 - b * 1.75, x0 = 4.6, x1 = WIDE - 1.2, c = [[0x79a83c, 0x8fbb4a], [0x4f7f3a, 0x5e9444], [0x9ab648, 0xb7cc5c], [0x6b3f5c, 0x59843c]][(b + g.kind) % 4], h = [0.2, 0.34, 0.16, 0.27][(b + g.kind) % 4];
    k.mat(L.gravel, 0x5e4632, { weather: 0, vary: 0.06 }).sheet(low ? 8 : 18, 4, (u, v) => P(x0 + (x1 - x0) * u, z0 - 1.15 * v, 0.03 + 0.2 * Math.sin(Math.PI * v) ** 0.6 * Math.min(1, Math.min(u, 1 - u) * 14)), { plan: true, flip: g.m < 0 });
    const step = low ? 0.42 : 0.27; for (let x = x0 + 0.2; x < x1 - 0.1; x += step) for (const v of [0.28, 0.72]) { if (R() < 0.07) continue; const p = P(x + (R() - 0.5) * 0.08, z0 - 1.15 * v, 0.2), a0 = R() * 6; for (let i = 0, n = low || TOUCH ? 5 : 9; i < n; i++) { const a = a0 + i * 2.4, e = 0.55 + (i / n) * 0.9; pl.leaf(p, [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)], [-Math.cos(a) * 0.5, 0.8, -Math.sin(a) * 0.5], h * (0.8 + R() * 0.45) * (low ? 1.3 : 1), h * 0.5 * (low ? 1.4 : 1), c[i & 1], { droop: 0.4, sway: 0.08 }); } }
  } else for (let b = 0; b < 4; b++) for (let i = 0; i < 9; i++) { // flowers in pots, grown for Tết
    const x = 4.9 + i * 0.86, z = -2.2 - b * 1.75, p = P(x, z), col = b & 1 ? 0xf2b01e : 0xe8712a; k.push(p[0], p[1] + 0.02, p[2]); pot(k, 0.2, 0.26, 0xb8674a); shrub(k, pl, 0, 0.22, 0, 0.27, 0.42, [GREEN.mid, 0x5f8f36], low ? 0.13 : TOUCH ? 0.12 : 0.085, col, low ? 6 : TOUCH ? 13 : 26); k.pop();
  }
  // a trellis of poles against the house, gourds hanging from it
  const X0 = 0.9, X1 = 3.7, Z0 = -2, Z1 = -8.6, H = 2.25; k.mat(L.wood, 0x8a7350, { weather: 3 }); for (const x of [X0, X1]) for (let i = 0; i < 4; i++) { const z = Z0 + ((Z1 - Z0) * i) / 3; k.cyl(P(x, z, -0.1), P(x, z, H), 0.045, 0.04, low ? 5 : 8, false); }
  for (const x of [X0, X1]) k.cyl(P(x, Z0 + 0.2, H), P(x, Z1 - 0.2, H), 0.03, 0.03, 5, false); for (let i = 0; i <= (low ? 5 : 10); i++) { const z = Z0 + ((Z1 - Z0) * i) / (low ? 5 : 10); k.cyl(P(X0 - 0.2, z, H + 0.03), P(X1 + 0.2, z, H + 0.03), 0.018, 0.018, 4, false); }
  for (let i = low ? 260 : TOUCH ? 340 : pl.density < 0.7 ? 620 : 1100; i--;) { const x = X0 - 0.3 + R() * (X1 - X0 + 0.6), z = Z0 + 0.3 - R() * (Z0 - Z1 + 0.6), hang = R() < 0.22 ? R() * 0.9 : R() * 0.12, a = R() * 6.28; pl.leaf(P(x, z, H + 0.1 - hang), [Math.cos(a) * 0.9, 0.05 - R() * 0.4, Math.sin(a) * 0.9], [Math.cos(a) * 0.2, 1, Math.sin(a) * 0.2], (low ? 0.36 : TOUCH ? 0.32 : 0.24) * (0.8 + R() * 0.5), (low ? 0.34 : TOUCH ? 0.3 : 0.22), [0x5f9238, 0x74a744, 0x4d8232][i % 3], { droop: 0.5, sway: 0.1 }); }
  k.mat(L.plain, 0x9fc46a, { weather: 0, rough: 0.5 }); for (let i = 0; i < 9; i++) { const p = P(X0 + 0.4 + R() * (X1 - X0 - 0.8), Z0 - 0.5 - R() * (Z0 - Z1 - 1), H - 0.1), l = 0.34 + R() * 0.3; k.lathe([[0.001, -l], [0.06, -l * 0.93], [0.075, -l * 0.7], [0.045, -l * 0.3], [0.012, 0]], low ? 6 : 10, p[0], p[1], p[2]); }
  // bananas in the far corner, a rain jar and a few pots by the way in
  for (const [x, z, s] of [[WIDE - 1.5, -DEEP + 1.3, 1.6], [WIDE - 2.9, -DEEP + 1.0, 1.25], [WIDE - 1.2, -DEEP + 2.7, 1.1]]) { const p = P(x, z); k.mat(L.plain, 0x8f9a5a, { weather: 2 }).cyl([p[0], p[1] - 0.05, p[2]], [p[0], p[1] + s * 1.05, p[2]], 0.13 * s, 0.085 * s, low ? 6 : 10, false); bananaPlant(pl, p[0], p[1] + s, p[2], s); }
  { const p = P(0.75, -9.8); k.mat(L.tile, 0x8a5a3c, { weather: 4 }).lathe([[0.001, 0], [0.26, 0], [0.42, 0.35], [0.45, 0.6], [0.33, 0.88], [0.36, 0.95], [0.3, 0.95], [0.27, 0.86], [0.001, 0.84]], low ? 10 : 20, p[0], p[1] - 0.02, p[2]); }
  for (let i = 0; i < 4; i++) { const p = P(0.7 + i * 0.02, -1.0 - i * 0.0 - i * 2.35, 0); if (i !== 1) potPlant(k, pl, p[0], p[1], p[2], 0.8 + R() * 0.3, [0xb8674a, 0x3f6f7a, 0xd9cdb8][i % 3], (i + g.kind) % 4); }
}
function walls(g: Plot): Collider[] {
  return HEDGES.map(([a, b, c, d]): Collider => { const p = at(g, a, b), q = at(g, c, d); return { t: 'b', x: (p[0] + q[0]) / 2, z: (p[1] + q[1]) / 2, hx: Math.hypot(q[0] - p[0], q[1] - p[1]) / 2, hz: 0.28, rot: Math.atan2(-(q[1] - p[1]), q[0] - p[0]), top: 1.4 }; });
}
let host: Host | undefined;
register({
  id: 'gardens', radius: { low: 110, medium: 170, high: 260, ultra: 320 }, has: sq => GARDENS.some(g => sq.holds(...at(g, WIDE / 2, -DEEP / 2))), start(h) { host = h; }, stop() { host = undefined; },
  *make(sq) {
    const mine = GARDENS.filter(g => sq.holds(...at(g, WIDE / 2, -DEEP / 2))); if (!mine.length || !host) return null; const k = new Kit(() => 0, [0.45, 0.8, 1][sq.tier], 811), pl = new Plants(() => 0, [0.16, 0.55, 1][sq.tier], 812);
    for (const g of mine) { yield; plant(g, k, pl); } yield; const group = new THREE.Group(), a = new THREE.Mesh(k.build(), host.built); yield; const b = new THREE.Mesh(pl.build(), host.plant); a.name = 'gardens'; b.name = 'garden leaves'; a.castShadow = a.receiveShadow = b.receiveShadow = true; b.castShadow = sq.tier > 0 && !TOUCH; group.add(a, b);
    return { group, colliders: mine.flatMap(walls), dispose: () => { a.geometry.dispose(); b.geometry.dispose(); } };
  },
});
