/** Where one stops on a drive over the island: hammocks and coconuts under a palm roof, fruit, a bench with a view, somebody who mends bikes, the bus, power for electric scooters; and the rows of trees beside the open road. */
import * as THREE from 'three';
import type { Collider } from '../core/collide.ts';
import { heightAt } from '../core/ground.ts';
import { hash2 } from '../core/noise.ts';
import { SEA_Y } from '../core/town.ts';
import { bench, lowTable, plasticStool, stall } from '../town/bits.ts';
import { charger, panels } from '../town/south.ts';
import { Signs, type Look } from '../town/signs.ts';
import { L } from '../world/bake.ts';
import { Kit, norm, type V3 } from '../world/kit.ts';
import { Plants } from '../world/plants.ts';
import { leafSlope, tinSlope } from './country/farm.ts';
import { addFloor } from './deck.ts';
import { amount } from './grid.ts';
import { streamGap } from './height.ts';
import { ROADS, SQUARE, along, districtAt, onBridge, roadAt, siteAt } from './plan.ts';
import { claim, claimed, register, toMouth } from './squares.ts';
import { STOPS } from './stopdata.ts';
import { EXTRA } from './woods.ts';

export const KINDS = ['rest', 'bus', 'charge', 'fruit', 'repair', 'view'] as const;
export type Kind = (typeof KINDS)[number];
/** Along the road and back from it, metres. */
export const SIZE: Record<Kind, readonly [number, number]> = { rest: [10, 7], bus: [6.4, 2.8], charge: [9, 5.6], fruit: [6, 4.2], repair: [5.4, 4.4], view: [6.4, 4.2] };
/** The middle of the front edge; (sin rot, cos rot) looks at the road. */
export interface Stop { kind: Kind; x: number; y: number; z: number; rot: number }
export const STOPS_AT: readonly Stop[] = STOPS.map(([k, x, y, z, rot]) => ({ kind: KINDS[k], x, y, z, rot }));
const at = (s: Stop, u: number, v: number): [number, number] => { const a = Math.sin(s.rot), c = Math.cos(s.rot); return [s.x + u * c + v * a, s.z - u * a + v * c]; };
/** Solid parts: middle and half size. */
const SOLID: Record<Kind, readonly (readonly [number, number, number, number, number])[]> = {
  rest: [[3.55, -5.2, 1.0, 0.4, 1.1], [-4.6, -0.7, 0.09, 0.09, 3], [-1.55, -0.7, 0.09, 0.09, 3], [1.55, -0.7, 0.09, 0.09, 3], [4.6, -0.7, 0.09, 0.09, 3], [-4.6, -6.3, 0.09, 0.09, 3], [-1.55, -6.3, 0.09, 0.09, 3], [1.55, -6.3, 0.09, 0.09, 3], [4.6, -6.3, 0.09, 0.09, 3], [-3.1, -4.6, 1.3, 0.12, 1.3], [0.2, -4.6, 1.2, 0.12, 1.3], [3.4, -2.2, 0.3, 0.3, 0.5]],
  bus: [[0, -2.35, 3, 0.1, 2.6], [0, -1.75, 1.5, 0.22, 0.5], [2.95, -0.55, 0.06, 0.06, 3]], charge: [[-2.2, -4.6, 0.22, 0.2, 2], [2.2, -4.6, 0.22, 0.2, 2], [-4, -4.9, 0.1, 0.1, 3], [4, -4.9, 0.1, 0.1, 3]],
  fruit: [[0, -1.7, 1.4, 0.75, 1], [-2.7, -0.4, 0.05, 0.05, 3], [2.7, -0.4, 0.05, 0.05, 3], [-2.7, -3.8, 0.05, 0.05, 3], [2.7, -3.8, 0.05, 0.05, 3]], repair: [[1.6, -3.7, 0.8, 0.35, 1.2], [-1.9, -3.4, 0.5, 0.5, 0.8], [-2.45, -0.5, 0.06, 0.06, 3], [2.45, -0.5, 0.06, 0.06, 3]], view: [[-1.5, -2.6, 0.9, 0.3, 0.9], [1.5, -2.6, 0.9, 0.3, 0.9], [0, -4.1, 3.1, 0.08, 1.1]],
};
for (const s of STOPS_AT) {
  const [w, d] = SIZE[s.kind], [x, z] = at(s, 0, -d / 2), r = Math.hypot(w, d) / 2 + 0.2; claim({ x, z, hx: w / 2 + 0.3, hz: d / 2 + 0.3, angle: (-s.rot * 180) / Math.PI });
  addFloor({ x0: x - r, z0: z - r, x1: x + r, z1: z + r }, (a, b) => { const c = Math.cos(s.rot), q = Math.sin(s.rot), u = (a - s.x) * c - (b - s.z) * q, v = (a - s.x) * q + (b - s.z) * c; return Math.abs(u) <= w / 2 && v <= 0 && v >= -d ? s.y : -1e9; });
}
const solid: { x: number; z: number; list: Collider[] }[] = STOPS_AT.map(s => ({ x: s.x, z: s.z, list: SOLID[s.kind].map(([u, v, hx, hz, top]) => { const [x, z] = at(s, u, v); return { t: 'b' as const, x, z, hx, hz, rot: s.rot, top: s.y + top }; }) }));
register({ id: 'stops', radius: 40, make: sq => { const c = solid.filter(o => sq.holds(o.x, o.z)).flatMap(o => o.list); return c.length ? { colliders: c } : null; } });

// ---- trees -----------------------------------------------------------------
type Tree = Parameters<Parameters<(typeof EXTRA)[number]>[2]>;
let trees: Map<string, Tree[]> | undefined;
/** Rows of coconut palms, phượng and shade trees along parts of the open roads, and a palm or two at every stop. */
function rows(): Map<string, Tree[]> {
  const o = new Map<string, Tree[]>(), put = (...t: Tree) => { const k = `${Math.floor(t[0] / SQUARE)},${Math.floor(t[1] / SQUARE)}`, l = o.get(k); if (l) l.push(t); else o.set(k, [t]); };
  for (const [i, s] of STOPS_AT.entries()) { const [w, d] = SIZE[s.kind]; for (const [u, v, kind] of [[-w / 2 - 1.5, -d + 0.4, 'palm'], [w / 2 + 1.7, -d + 1.2, i % 3 ? 'palm' : 'flame'], [-w / 2 - 2.6, -d - 2.2, i % 2 ? 'palm' : 'lime']] as const) { const [x, z] = at(s, u, v); if (roadAt(x, z, 3) || claimed(x, z, 0.8) || streamGap(x, z) < 2) continue; put(x, z, heightAt(x, z) - 0.12, 0.8 + 0.3 * hash2(i, Math.round(u * 9)), kind); } }
  ROADS.forEach((r, n) => { for (let s = 24, i = 0; s < r.length - 24; s += 8.6, i++) {
    const part = Math.floor(s / 130), what = hash2(n * 41 + 5, part), sides = hash2(n * 41 + 9, part); if (what > 0.68) continue; const kind = what < 0.27 ? 'palm' : what < 0.4 ? 'flame' : what < 0.58 ? 'lime' : 'birch';
    for (const side of [-1, 1] as const) {
      if (sides < 0.3 ? side > 0 : sides < 0.6 ? side < 0 : false) continue; const j = hash2(n * 97 + i, side + 5), p = along(r, s + j * 2.4), q = along(r, s + j * 2.4, side * (p.half + 4.1 + j * 0.8)), x = q.x, z = q.z; if (j < 0.09 || onBridge(r, s, 9)) continue;
      const y = heightAt(x, z); if (y < SEA_Y + 0.9 || y > 60 || Math.abs(y - p.y) > 1.6 || amount('forest', x, z) > 0.45 || amount('rock', x, z) > 0.2 || amount('red', x, z) > 0.4 || amount('tea', x, z) > 0.4 || amount('terr', x, z) > 0.4 || (kind !== 'palm' && amount('sand', x, z) > 0.4)) continue;
      if (districtAt(x, z, 6) || siteAt(x, z, 6) || roadAt(x, z, 3.2) || claimed(x, z, 1.6) || streamGap(x, z) < 2.5 || toMouth(x, z, 12) < 6 || (Math.abs(x) < 90 && z < -40 && z > -230)) continue; put(x, z, y - 0.12, (kind === 'palm' ? 0.86 : 0.74) + 0.28 * j, kind);
    }
  } });
  return o;
}
EXTRA.push((i, j, put) => { trees ??= rows(); for (const t of trees.get(`${i},${j}`) ?? []) put(...t); });

// ---- models ----------------------------------------------------------------
const flat = { b: 0 };
function hammock(k: Kit, x: number, z0: number, z1: number, y: number, color: number, far: boolean) {
  const sag = (t: number) => 0.72 * 4 * t * (1 - t), M = (t: number) => 0.14 + t * 0.72; k.mat(L.thatch, color, { weather: 1, vary: 0.04 }).sheet(far ? 3 : 7, far ? 5 : 12, (u, v): V3 => { const t = M(v), w = (0.1 + 0.42 * Math.sin(Math.PI * v) ** 0.6), q = u * 2 - 1; return [x + q * w, y - sag(t) + 0.26 * q * q * Math.sin(Math.PI * v), z0 + (z1 - z0) * t]; }, { two: true });
  if (far) return; k.mat(L.plain, 0xe9e0cc, { weather: 0 }); for (const [a, b] of [[0, 0.15], [1, 0.85]]) for (const q of [-0.5, 0, 0.5]) k.cyl([x, y, z0 + (z1 - z0) * a], [x + q * 0.2, y - sag(b), z0 + (z1 - z0) * b], 0.009, 0.009, 3, false);
}
function coconuts(k: Kit, x: number, y: number, z: number, n: number, far: boolean) { const m = far ? Math.ceil(n / 3) : n; for (let i = 0; i < m; i++) { const lay = i < m * 0.6 ? 0 : i < m * 0.9 ? 1 : 2, a = i * 2.4, q = (far ? 0.2 : 0.115) * Math.sqrt(i - (lay ? (lay > 1 ? m * 0.9 : m * 0.6) : 0)) * 1.25; k.mat(L.plain, [0x6f9a3a, 0x86aa48, 0x5f8a34, 0xa3a648][i % 4], { weather: 1, vary: 0.06, rough: 0.6 }).rock((far ? 0.19 : 0.115), 0.125, (far ? 0.19 : 0.115), x + Math.cos(a) * q, y + 0.11 + lay * 0.17, z + Math.sin(a) * q, { det: far ? 0 : 1, rough: 0.05, sq: 0 }); } }
const pad = (k: Kit, kind: Kind, layer: number, color: number) => { const [w, d] = SIZE[kind]; k.mat(layer, color, { weather: 3, vary: 0.03 }).box(w, 2.4, d, 0, -1.2, -d / 2, { b: 0.03 }); };
/** One stop, its front edge on z = 0, looking towards +Z. */
export function stopModel(kind: Kind, tier: number, far: boolean): THREE.BufferGeometry {
  const k = new Kit(() => 0, far ? 0.4 : [0.45, 0.7, 1][tier], 31 + KINDS.indexOf(kind)), n = far ? 5 : 8, wood = () => k.mat(L.wood, 0x9a7a52, { weather: 3 }), steel = (c = 0xb9c0c0) => k.mat(L.metal, c, { metal: 0.4, weather: 2, rough: 0.6 }), pl = new Plants(() => 0, 0.1, 3), none = new Signs(4096); k.far = far;
  if (kind === 'rest') {
    pad(k, kind, L.concrete, 0xc9bda6); for (const x of [-4.6, -1.55, 1.55, 4.6]) for (const z of [-0.7, -6.3]) wood().cyl([x, 0, z], [x, 2.55, z], 0.085, 0.075, n, false); for (const z of [-0.7, -6.3]) k.cyl([-5.1, 2.5, z], [5.1, 2.5, z], 0.06, 0.06, n - 1); k.cyl([-5.1, 4.2, -3.5], [5.1, 4.2, -3.5], 0.06, 0.06, n - 1);
    if (!far) for (const x of [-4.6, -1.55, 1.55, 4.6]) { k.cyl([x, 2.5, -0.7], [x, 4.2, -3.5], 0.05, 0.05, 6, false); k.cyl([x, 2.5, -6.3], [x, 4.2, -3.5], 0.05, 0.05, 6, false); k.cyl([x, 2.5, -0.7], [x, 2.5, -6.3], 0.05, 0.05, 6, false); }
    const V = norm([0, 1.86, -3.35]), W = norm([0, 1.86, 3.35]), lod = far ? 2 : tier > 1 ? 0 : 1; leafSlope(k, [-5.45, 2.36, -0.15], [1, 0, 0], V, 10.9, 3.9, lod); leafSlope(k, [5.45, 2.36, -6.85], [-1, 0, 0], W, 10.9, 3.9, lod); k.mat(L.thatch, 0x9d8258, { weather: 3 }).box(11, 0.16, 0.5, 0, 4.34, -3.5, { b: far ? 0 : 0.05 });
    // two frames with hammocks
    steel(0x5f8f9a); for (const x of [-4.4, -1.8, -1.0, 1.4]) { k.cyl([x, 0, -4.6], [x, 1.3, -4.6], 0.028, 0.028, 5, false); k.cyl([x, 0, -1.7], [x, 1.3, -1.7], 0.028, 0.028, 5, false); } for (const z of [-4.6, -1.7]) { k.cyl([-4.4, 1.3, z], [-1.8, 1.3, z], 0.028, 0.028, 5, false); k.cyl([-1.0, 1.3, z], [1.4, 1.3, z], 0.028, 0.028, 5, false); }
    for (const [i, x] of [-3.75, -2.5, -0.4, 0.8].entries()) hammock(k, x, -1.7, -4.6, 1.28, [0x2f6fae, 0xc8452f, 0x2f8f6a, 0xe0a032][i], far);
    // the counter, coconuts, a cool box
    wood().box(2, 0.06, 0.8, 3.55, 0.92, -5.2, { b: 0.01 }); k.mat(L.wood, 0x7f9a92, { weather: 3 }).box(1.9, 0.88, 0.68, 3.55, 0.45, -5.2, { b: 0.01 }); k.mat(L.plain, 0xe2683a, { weather: 1, rough: 0.5 }).box(0.72, 0.42, 0.46, 4.0, 0.21, -4.35, { b: 0.03 }); k.mat(L.plain, 0xf4f2ec, { weather: 1 }).box(0.74, 0.08, 0.48, 4.0, 0.45, -4.35, { b: 0.02 });
    coconuts(k, 2.6, 0, -0.75, 26, far); coconuts(k, 3.1, 0.95, -5.15, 9, far); if (!far) { for (const x of [3.9, 4.15]) { k.mat(L.plain, 0x7fa544, { weather: 0 }).rock(0.11, 0.115, 0.11, x, 1.06, -5.1, { det: 1, rough: 0.04, sq: 0 }); k.mat(L.plain, 0xf4efe0, { weather: 0 }).cyl([x, 1.15, -5.1], [x, 1.172, -5.1], 0.05, 0.05, 8); k.mat(L.plain, 0xd8402f, { weather: 0 }).cyl([x, 1.16, -5.1], [x + 0.05, 1.32, -5.06], 0.006, 0.006, 4, false); }
      k.push(3.4, 0, -2.2); lowTable(k, 0xc9402f); k.pop(); for (const [x, z, c] of [[2.75, -2.2, 0x2f6fb0], [3.4, -2.95, 0xc9402f], [4.1, -2.1, 0x2f6fb0], [3.4, -1.5, 0x2f8f6a]]) plasticStool(k, x, z, c); } else k.mat(L.plain, 0xc9402f, { weather: 0 }).box(0.56, 0.44, 0.56, 3.4, 0.22, -2.2, flat);
  } else if (kind === 'bus') {
    pad(k, kind, L.concrete, 0xbdb8ac); steel(0x2f7f6a); for (const x of [-2.9, 0, 2.9]) { k.box(0.1, 2.5, 0.1, x, 1.25, -2.3, flat); k.beam([x, 2.45, -2.35], [x, 2.72, -0.5], 0.08, 0.08, flat); } k.mat(L.metal, 0x3a9478, { metal: 0.2, weather: 2 }).sheet(1, far ? 2 : 6, (u, v): V3 => [-3.2 + 6.4 * u, 2.52 + 0.42 * Math.sin(v * 1.9), -2.6 + 2.5 * v], { two: true });
    k.mat(L.plain, 0xa9c3c4, { weather: 1, rough: 0.2, vary: 0 }).box(2.7, 1.5, 0.03, -1.45, 1.35, -2.32, flat).box(2.7, 1.5, 0.03, 1.45, 1.35, -2.32, flat); wood(); for (const z of [-1.92, -1.75, -1.58]) k.box(3, 0.05, 0.13, 0, 0.46, z, { b: far ? 0 : 0.01 }); steel(); for (const x of [-1.2, 1.2]) k.box(0.08, 0.44, 0.4, x, 0.22, -1.75, flat);
    steel().cyl([2.95, 0, -0.55], [2.95, 2.75, -0.55], 0.035, 0.035, n, false); k.mat(L.plain, 0x0a4ea2, { weather: 1, vary: 0 }).box(0.56, 0.72, 0.03, 2.95, 2.4, -0.53, { b: 0 }); k.mat(L.plain, 0x3f6b4d, { weather: 2 }).box(0.36, 0.72, 0.36, -2.75, 0.36, -0.9, { b: 0.03 });
  } else if (kind === 'charge') {
    pad(k, kind, L.concrete, 0xaeb0ab); steel(0xe4e8e6); for (const x of [-4, 4]) { k.box(0.16, 3, 0.16, x, 1.5, -4.9, flat); k.beam([x, 2.75, -5.1], [x, 3.25, -1.2], 0.12, 0.14, flat); } k.box(8.6, 0.1, 0.12, 0, 3.24, -1.3, flat); k.box(8.6, 0.1, 0.12, 0, 2.82, -4.8, flat); for (const x of [-2.9, 0, 2.9]) panels(k, 2.86, 4.1, x, 3.16, -3.05, -0.125);
    k.mat(L.plain, 0xf2f4f1, { weather: 0, vary: 0 }); for (const x of [-4.4, -1.45, 1.45, 4.4]) k.box(0.1, 0.012, 3.9, x, 0.004, -2.15, flat); for (const x of [-2.2, 2.2]) { k.mat(L.plain, 0xe9eeec, { weather: 1, vary: 0 }).box(0.44, 1.75, 0.34, x, 0.87, -4.6, { b: 0.03 }); if (!far) charger(k, none, x, 1.2, -4.43); }
    k.mat(L.plain, 0x3f6b4d, { weather: 2 }).box(0.36, 0.72, 0.36, 0, 0.36, -5.1, { b: 0.03 });
  } else if (kind === 'fruit') {
    pad(k, kind, L.gravel, 0xa89878); steel(); for (const x of [-2.7, 2.7]) for (const z of [-0.4, -3.8]) k.cyl([x, 0, z], [x, z > -1 ? 2.45 : 2.2, z], 0.03, 0.03, 5, false); const sheet = (a: number, c: number) => k.mat(L.plain, c, { weather: 2, vary: 0.02 }).sheet(far ? 2 : 4, far ? 2 : 8, (u, v): V3 => [a + 1.45 * u, 2.5 - 0.28 * v - 0.12 * Math.sin(Math.PI * v) * (0.6 + 0.4 * Math.sin(Math.PI * u)), -0.1 - 4 * v], { two: true }); for (let i = 0; i < 4; i++) sheet(-2.9 + i * 1.45, i & 1 ? 0xf1ede2 : 0x2f7fb8);
    if (far) k.mat(L.wood, 0xb98a55, { weather: 1 }).box(2.8, 0.9, 1.4, 0, 0.45, -1.7, flat); else { k.push(0, 0, -1.7); stall(k, pl, 'fruit', 1); k.pop(); }
    for (let i = 0; i < (far ? 5 : 16); i++) { const lay = i < 10 ? 0 : 1; k.mat(L.plain, i % 3 ? 0x2f5f2c : 0x4a7f38, { weather: 0, vary: 0.05, rough: 0.5 }).rock(far ? 0.3 : 0.2, 0.17, 0.165, -2.2 + (i % 5) * 0.36 * (far ? 0.7 : 1) + lay * 0.18, 0.16 + lay * 0.27, -0.45 - Math.floor((i % 10) / 5) * 0.36 - lay * 0.16, { det: far ? 0 : 1, rough: 0.03, sq: 0, ry: i }); }
    if (!far) { coconuts(k, 1.9, 0, -0.6, 14, false); plasticStool(k, 0.9, -3.1, 0xc9402f); plasticStool(k, -0.6, -3.3, 0x2f6fb0); }
  } else if (kind === 'repair') {
    pad(k, kind, L.concrete, 0xb3ada0); wood(); for (const x of [-2.45, 2.45]) { k.box(0.1, 2.6, 0.1, x, 1.3, -0.5, flat); k.box(0.1, 2.25, 0.1, x, 1.12, -4.1, flat); } k.mat(L.wood, 0x8fa39a, { weather: 5 }).box(4.9, 1.9, 0.05, 0, 1.05, -4.14, flat); const V = norm([0, -0.42, -4.1]); tinSlope(k, [2.8, 2.74, -0.1], [-1, 0, 0], V, 5.6, 4.35, 0x6f93a4, 0.35, far ? 2 : tier ? 0 : 1);
    const tyre = (x: number, y: number, z: number, lie: boolean, r = 0.28) => { k.push(x, y, z, 0, lie ? -Math.PI / 2 : 0); k.mat(L.plain, 0x232323, { weather: 2, rough: 0.9 }).tube(Array.from({ length: far ? 7 : 15 }, (_, i, m = far ? 6 : 14): V3 => { const a = (i / m) * 6.2832; return [Math.cos(a) * r, Math.sin(a) * r, 0]; }), 0.055, far ? 4 : 6); k.pop(); };
    for (let i = 0; i < 5; i++) tyre(-1.9, 0.06 + i * 0.11, -3.4, true); tyre(-1.2, 1.55, -4.04, false); tyre(-0.4, 1.55, -4.04, false, 0.25); tyre(2.45, 1.9, -0.38, false, 0.3);
    k.mat(L.metal, 0xb8342a, { metal: 0.2, weather: 3 }).cyl([1.0, 0.42, -3.4], [1.9, 0.42, -3.4], 0.2, 0.2, far ? 6 : 12); k.mat(L.plain, 0x2a2d2f, { weather: 1 }).box(0.3, 0.26, 0.24, 1.45, 0.74, -3.4, { b: 0.02 }); k.mat(L.metal, 0x3a6ea5, { metal: 0.2, weather: 3 }).box(0.66, 0.9, 0.42, 2.0, 0.45, -3.85, { b: 0.01 }); if (!far) { plasticStool(k, 0.2, -2.2, 0xc9402f); plasticStool(k, -0.5, -3.2, 0x2f6fb0); k.mat(L.plain, 0x2f3f8a, { weather: 1 }).lathe([[0.001, 0.02], [0.2, 0.02], [0.26, 0.13], [0.24, 0.13], [0.001, 0.05]], 14, 0.7, 0, -1.9); }
  } else {
    pad(k, kind, L.flags, 0xd2c6ae); for (const x of [-1.5, 1.5]) { k.push(x, 0, -2.6); if (far) wood().box(1.8, 0.45, 0.6, 0, 0.25, 0, flat); else bench(k); k.pop(); } k.mat(L.stone, 0xcfc3ac, { weather: 4 }); for (const x of [-3.05, -1.02, 1.02, 3.05]) k.box(0.2, 1.05, 0.2, x, 0.52, -4.1, { b: 0.02 }); wood(); for (const y of [0.5, 0.92]) k.cyl([-3.05, y, -4.1], [3.05, y, -4.1], 0.045, 0.045, n - 1, false);
    k.mat(L.wood, 0x7d5f3e, { weather: 3 }); for (const x of [2.1, 2.95]) k.box(0.09, 2.1, 0.09, x, 1.05, -0.5, flat); k.box(1.25, 0.1, 0.4, 2.52, 2.14, -0.5, { b: 0.02 });
  }
  for (const f of FACE[kind]) k.mat(L.plain, 0x8f8a7e, { weather: 2 }).box(f.w + 0.08, f.h + 0.08, 0.05, f.x, f.y, f.z - 0.035, flat); return k.build();
}
const FACE: Record<Kind, readonly { w: number; h: number; x: number; y: number; z: number; a: string; b: string; look: Look }[]> = {
  rest: [{ w: 4.6, h: 0.86, x: -1.6, y: 2.2, z: -0.05, a: 'VÕNG · DỪA TƯƠI', b: 'Hammocks & fresh coconuts', look: { bg: '#f3e6c4', ink: '#1f6a4a', sub: '#6b4a2a', line: '#1f6a4a' } }], bus: [{ w: 3.2, h: 0.5, x: 0, y: 2.44, z: 0, a: 'TRẠM XE BUÝT', b: 'Bus stop', look: { bg: '#0a4ea2', ink: '#ffffff', sub: '#dfeaf6' } }],
  charge: [{ w: 4.4, h: 0.7, x: 0, y: 3.66, z: -1.2, a: 'TRẠM SẠC XE ĐIỆN', b: 'Electric vehicle charging', look: { bg: '#1f9a5e', ink: '#ffffff', sub: '#e4f6ea' } }], fruit: [{ w: 3.0, h: 0.62, x: 0, y: 2.62, z: -0.04, a: 'TRÁI CÂY VƯỜN', b: 'Fruit from the garden', look: { bg: '#f7d84a', ink: '#b5281e', sub: '#4a3a1a', line: '#b5281e' } }],
  repair: [{ w: 3.0, h: 0.62, x: 0, y: 2.62, z: -0.02, a: 'SỬA XE · BƠM VÁ', b: 'Bike repair', look: { bg: '#f4f1e8', ink: '#c0341f', sub: '#2a4a7a' } }], view: [{ w: 0.78, h: 0.52, x: 2.52, y: 1.66, z: -0.44, a: 'NGẮM CẢNH', b: 'Viewpoint', look: { bg: '#5a3f26', ink: '#f7ead0', sub: '#e0cba4' } }],
};
/** Paints the boards of all stops; each stands a little before what it hangs on. */
export function stopSigns(sg: Signs, k: Kit): void { for (const s of STOPS_AT) { k.push(s.x, s.y, s.z, s.rot); for (const f of FACE[s.kind]) sg.face(k, f.w, f.h, f.x, f.y, f.z, f.a, f.b, f.look); k.pop(); } }
