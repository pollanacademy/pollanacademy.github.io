/** The look-out at the foot of Penguin Mountain: car park, balcony, and a railed path down to the pool of the waterfall. */
import * as THREE from 'three';
import type { Collider } from '../core/collide.ts';
import { heightAt } from '../core/ground.ts';
import { bench, potPlant, shrub } from '../town/bits.ts';
import { Signs, type Look } from '../town/signs.ts';
import { L } from '../world/bake.ts';
import { Kit, type V3 } from '../world/kit.ts';
import { Plants } from '../world/plants.ts';
import { addFloor } from './deck.ts';
import { LOOKOUT, PEAK, POOL, peakAt, toLocal, toWorld } from './peak.ts';
import { rng } from '../core/noise.ts';
import { claim, dip, mouth, register, type Host } from './squares.ts';
import { EXTRA } from './woods.ts';

const Y = LOOKOUT.y, A = 36.87 * Math.PI / 180, C = Math.cos(A), S = Math.sin(A), W = LOOKOUT.hx, WALK = 2.6, KERB = 0.14, DECK = 1.05;
/** u runs along the balcony, v away from the mountain; the balcony is at v = -13. */
const out = (u: number, v: number): [number, number] => [LOOKOUT.x + u * C + v * S, LOOKOUT.z - u * S + v * C], into = (x: number, z: number): [number, number] => { const a = x - LOOKOUT.x, b = z - LOOKOUT.z; return [a * C - b * S, a * S + b * C]; };

/** The path: points about every metre with the height of the boards. It leaves the balcony through a gap on its right side. */
interface Step { u: number; v: number; y: number; nu: number; nv: number }
const [px, pz] = toWorld(POOL.s, POOL.f), [PU, PV] = into(px, pz), END: [number, number] = [PU + 2, PV + POOL.r + 3.5];
let path: Step[] | undefined;
function steps(): Step[] {
  if (path) return path; const P: [number, number][] = [[W - 0.4, -7.5], [W + 5, -9], [W + 10.5, -17], [W + 11, -29], [W + 8.5, -41], END], o: Step[] = [];
  for (let i = 0; i + 1 < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 1.1), q = (k: 0 | 1, t: number) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3); for (let k = i ? 0 : 0; k < n; k++) o.push({ u: q(0, k / n), v: q(1, k / n), y: 0, nu: 0, nv: 0 }); }
  o.push({ u: END[0], v: END[1], y: 0, nu: 0, nv: 0 }); const n = o.length;
  o.forEach((p, i) => { const a = o[Math.max(0, i - 1)], b = o[Math.min(n - 1, i + 1)], l = Math.hypot(b.u - a.u, b.v - a.v); p.nu = -(b.v - a.v) / l; p.nv = (b.u - a.u) / l; let g = -1e9; for (const s of [-DECK, 0, DECK]) g = Math.max(g, heightAt(...out(p.u + p.nu * s, p.v + p.nv * s))); p.y = g + 0.16; });
  const y0 = Y + KERB, y1 = Math.max(o[n - 1].y, POOL.y + 0.75); o[0].y = y0; o[1].y = Math.max(o[1].y, y0 - 0.1); for (let i = n - 4; i < n; i++) o[i].y = y1;
  for (let t = 0; t < 60; t++) for (let i = 1; i < n - 4; i++) o[i].y = Math.max(o[i].y, (o[i - 1].y + o[i + 1].y) / 2); return path = o; // never below the ground, no bumps
}
const PLAT = { u: END[0], v: END[1] - 1.2, hu: 4.4, hv: 2.7 };
function floor(x: number, z: number): number {
  const [u, v] = into(x, z); if (Math.abs(u) <= W && v >= -13 && v <= -13 + 11.5) return Y + KERB; if (Math.abs(u) <= W && Math.abs(v) <= 13) return Y + 0.02;
  if (u < 8 || v > 0 || v < PV) return -1e9; const p = steps(); if (Math.abs(u - PLAT.u) < PLAT.hu && Math.abs(v - PLAT.v) < PLAT.hv) return p[p.length - 1].y;
  let y = -1e9, b = DECK + 0.05; for (let i = 0; i + 1 < p.length; i++) { const a = p[i], c = p[i + 1], du = c.u - a.u, dv = c.v - a.v, t = Math.min(1, Math.max(0, ((u - a.u) * du + (v - a.v) * dv) / (du * du + dv * dv))), d = Math.hypot(u - a.u - du * t, v - a.v - dv * t); if (d < b) { b = d; y = a.y + (c.y - a.y) * t; } } return y;
}
{
  const r = 26, [ex, ez] = out(END[0], END[1]); addFloor({ x0: Math.min(LOOKOUT.x - r, ex - 8), z0: Math.min(LOOKOUT.z - r, ez - 8), x1: Math.max(LOOKOUT.x + r, ex + 8) + 14, z1: LOOKOUT.z + r }, floor);
  dip((x, z) => { const [u, v] = into(x, z), e = Math.min(W - Math.abs(u), 13 - Math.abs(v)); return e > 0 ? Math.min(0.5, e * 0.4) : u > 0 && u < 9.5 && v > 0 && v < 16 ? 0.25 : 0; }); mouth(...out(6, 13), 5);
  claim({ x: LOOKOUT.x, z: LOOKOUT.z, hx: W + 1.5, hz: 14, angle: LOOKOUT.angle }); claim({ x: px, z: pz, hx: POOL.r + 2, hz: POOL.r + 2 }); const [ax, az] = out(W + 9, -21); claim({ x: ax, z: az, hx: 4, hz: 13, angle: LOOKOUT.angle }); const [bx, bz] = out(W + 9, -44); claim({ x: bx, z: bz, hx: 5, hz: 13, angle: LOOKOUT.angle });
}

/** The view from the balcony stays open: no trees below it, only low green. */
const VIEW = [[-6, -28, 21, 14], [-15, -54, 24, 13]] as const;
for (const [u, v, hx, hz] of VIEW) { const [x, z] = out(u, v); claim({ x, z, hx, hz, angle: LOOKOUT.angle }); }
EXTRA.push((i, j, put) => {
  if (Math.hypot(i * 64 + 32 - LOOKOUT.x, j * 64 + 32 - LOOKOUT.z) > 130) return; const R = rng(i * 97 + j * 1181 + 3);
  for (let n = 0; n < 620; n++) { const x = (i + R()) * 64, z = (j + R()) * 64, a = R(), k = R(), [u, v] = into(x, z); if (v > -14.5 || !VIEW.some(q => Math.abs(u - q[0]) < q[2] && Math.abs(v - q[1]) < q[3])) continue; const y = heightAt(x, z), [s, f] = toLocal(x, z); if (floor(x, z) > -1e8 || peakAt(s, y - PEAK.y, f, 0) < 1) continue; put(x, z, y - 0.05, 0.6 + a * 0.45, k < 0.5 ? 'fern' : k < 0.88 ? 'shrub' : 'bloom'); }
});

export const STEEL = 0xb9bec0, DARK = 0x2f3537, GREEN: Look = { bg: '#1d5a46', ink: '#ffffff', sub: '#cfe6d8', line: '#cfe6d8' }, PALE: Look = { bg: '#f4f1e8', ink: '#1d4a3c', sub: '#5b6a62' };
/** Rail with steel posts, cables and a wooden handrail, through points in the frame of the look-out. */
export function rail(k: Kit, p: V3[], fine: boolean) {
  k.mat(L.metal, STEEL, { metal: 0.55, rough: 0.7, weather: 1, vary: 0.02 }); for (const q of p) { k.box(0.045, 1.06, 0.045, q[0], q[1] + 0.53, q[2], { b: 0 }); if (fine) k.box(0.12, 0.012, 0.12, q[0], q[1] + 0.008, q[2], { b: 0 }); }
  for (let i = 0; i + 1 < p.length; i++) for (let c = 0; c < (fine ? 5 : 2); c++) { const h = fine ? 0.16 + c * 0.17 : 0.3 + c * 0.4; k.beam([p[i][0], p[i][1] + h, p[i][2]], [p[i + 1][0], p[i + 1][1] + h, p[i + 1][2]], 0.009, 0.009, { b: 0 }); }
  k.mat(L.wood, 0xa8764a, { weather: 2 }); for (let i = 0; i + 1 < p.length; i++) k.beam([p[i][0], p[i][1] + 1.08, p[i][2]], [p[i + 1][0], p[i + 1][1] + 1.08, p[i + 1][2]], 0.075, 0.045, { b: fine ? 0.01 : 0 });
}
/** A board on two posts, or on one if it is small. */
export function post(k: Kit, sg: Signs, x: number, lift: number, z: number, ry: number, w: number, t: number, a: string, b: string, look: Look, y = 1.5) { k.push(x, lift, z, ry); k.mat(L.metal, DARK, { metal: 0.3, weather: 0 }); for (const s of w > 0.7 ? [-1, 1] : [0]) k.box(0.06, y + t / 2, 0.06, s * w * 0.42, (y + t / 2) / 2, -0.05, { b: 0.006 }); k.box(w + 0.06, t + 0.06, 0.04, 0, y, -0.005, { b: 0.008 }); sg.face(k, w, t, 0, y, 0.022, a, b, look); k.pop(); }
/** Telescope on its foot. */
export function telescope(k: Kit, x: number, y: number, z: number, ry: number, fine: boolean) { k.push(x, y, z, ry); k.mat(L.metal, 0x2c6e5a, { metal: 0.2, rough: 0.7, weather: 1 }).lathe([[0.001, 0], [0.2, 0], [0.18, 0.06], [0.06, 0.12], [0.055, 1.12], [0.11, 1.16], [0.001, 1.2]], fine ? 14 : 7); k.push(0, 1.36, 0, 0, 0.22); k.box(0.3, 0.2, 0.42, 0, 0, 0, { b: 0.05 }); for (const s of [-0.08, 0.08]) k.cyl([s, 0, -0.42], [s, 0, -0.18], 0.062, 0.055, fine ? 12 : 6); k.pop(); k.pop(); }
export const line = (a: V3, b: V3, each = 1.6): V3[] => { const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / each)); return Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n]); };

function* draw(k: Kit, pl: Plants, sg: Signs, fine: boolean): Generator<void> {
  k.push(LOOKOUT.x, 0, LOOKOUT.z, A); const top = Y + KERB;
  k.mat(L.asphalt, 0xffffff, { weather: 0 }).sheet(10, 7, (u, v) => [-W + u * 2 * W, Y + 0.02, 13 - v * 14.5], { plan: true }).sheet(3, 2, (u, v) => { const a: V3 = [3.3 + u * 6.3, Y + 0.05, 18.4 - u * 3], b: V3 = [-1 + u * 12, Y + 0.02, 12.9]; return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v]; }, { plan: true }); // car park
  k.mat(L.flags, 0xd8cdb8, { weather: 1 }).sheet(10, 6, (u, v) => [-W + u * 2 * W, top, -1.65 - v * 11.35], { plan: true }); k.mat(L.stone, 0xbfb8a8, { weather: 2 }); for (let i = 0; i < 20; i++) k.box(1.97, 0.3, 0.16, -W + 1 + i * 2, Y + 0.01, -1.58, { b: 0.02 });
  k.mat(L.plain, 0xe9e7df, { weather: 1, vary: 0.02 }); for (let i = 0; i <= 5; i++) k.box(0.1, 0.012, 5, -W + 1.5 + i * 2.7, Y + 0.026, 1.2, { b: 0 }); for (let i = 0; i <= 2; i++) k.box(0.1, 0.012, 5, W - 7 + i * 2.7, Y + 0.026, 1.2, { b: 0 });
  k.mat(L.plain, 0x3f9d6b, { weather: 1, vary: 0.02 }); for (let i = 0; i < 2; i++) k.box(2.5, 0.01, 4.9, W - 5.65 + i * 2.7, Y + 0.024, 1.2, { b: 0 }); yield;
  // the balcony: a low wall of the mountain's own stone, rail on top of it
  k.mat(L.rubble, 0xd9d2c2, { weather: 3 }); k.box(2 * W + 0.4, 4.2, 0.5, 0, top + 0.36 - 2.1, -13.1, { b: 0.03 }); for (const s of [-1, 1]) k.box(0.5, 2.4, s > 0 ? 3.6 : 11.6, s * (W + 0.02), top + 0.36 - 1.2, s > 0 ? -11.4 : -7.4, { b: 0.03 }); k.box(0.5, 2.4, 4.6, W + 0.02, top + 0.36 - 1.2, -4.0, { b: 0.03 });
  k.mat(L.stone, 0xe2dccd, { weather: 2 }); k.box(2 * W + 0.6, 0.07, 0.62, 0, top + 0.4, -13.1, { b: 0.015 }); k.box(0.62, 0.07, 11.6, -W - 0.02, top + 0.4, -7.4, { b: 0.015 }); k.box(0.62, 0.07, 3.6, W + 0.02, top + 0.4, -11.4, { b: 0.015 }); k.box(0.62, 0.07, 4.6, W + 0.02, top + 0.4, -4, { b: 0.015 }); yield;
  const h = top + 0.42, low = (p: V3[]) => { k.mat(L.metal, STEEL, { metal: 0.55, rough: 0.7, weather: 1, vary: 0.02 }); for (const q of p) k.box(0.045, 0.66, 0.045, q[0], q[1] + 0.33, q[2], { b: 0 }); for (let i = 0; i + 1 < p.length; i++) for (const t of fine ? [0.16, 0.32, 0.48] : [0.32]) k.beam([p[i][0], p[i][1] + t, p[i][2]], [p[i + 1][0], p[i + 1][1] + t, p[i + 1][2]], 0.009, 0.009, { b: 0 }); k.mat(L.wood, 0xa8764a, { weather: 2 }).beam([p[0][0], p[0][1] + 0.68, p[0][2]], [p[p.length - 1][0], p[0][1] + 0.68, p[p.length - 1][2]], 0.09, 0.05, { b: 0.01 }); };
  low(line([-W, h, -13.1], [W, h, -13.1])); low(line([-W, h, -13], [-W, h, -1.8])); low(line([W, h, -13], [W, h, -9.7])); low(line([W, h, -6.2], [W, h, -1.8])); yield;
  // shelter with panels on its roof: benches, board, water
  k.push(-10, top, -7.6); k.mat(L.metal, DARK, { metal: 0.3, rough: 0.8, weather: 0 }); for (const x of [-4.2, 0, 4.2]) for (const z of [-1.5, 1.5]) k.box(0.12, 2.9 + z * 0.12, 0.12, x, 1.45 + z * 0.06, z, { b: 0.01 }); for (const z of [-1.5, 1.5]) k.box(9.4, 0.18, 0.1, 0, 2.86 + z * 0.12, z, { b: 0.01 });
  k.mat(L.wood, 0xb98b5c, { weather: 1 }); for (let i = 0; i < (fine ? 24 : 9); i++) k.box(0.08, 0.12, 4.4, -4.7 + i * 9.4 / (fine ? 23 : 8), 3.0, 0, { r: [-0.12, 0, 0], b: 0 }); k.mat(L.metal, 0xd8dcdd, { metal: 0.3, weather: 0 }).box(9.8, 0.05, 4.8, 0, 3.1, 0, { r: [-0.12, 0, 0], b: 0 });
  for (let i = 0; i < 5; i++) for (const z of [-1.05, 1.05]) { const x = -3.7 + i * 1.85; k.mat(L.plain, 0x15233c, { rough: 0.35, metal: 0.2, weather: 0, vary: 0.03 }).box(1.74, 0.04, 1.98, x, 3.16 + z * 0.12, z, { r: [-0.12, 0, 0], b: 0 }); if (fine) { k.mat(L.plain, 0x8d98a8, { weather: 0 }); for (let q = -2; q <= 2; q++) k.box(0.012, 0.046, 1.96, x + q * 0.34, 3.162 + z * 0.12, z, { r: [-0.12, 0, 0], b: 0 }); } }
  for (const x of [-2.2, 2.2]) { k.push(x, 0, 0.6, Math.PI); bench(k); k.pop(); } k.pop(); yield;
  // names: a slab of limestone with letters, boards, a small warning at the path
  k.push(6.5, top, -11.6, 0.12); k.mat(L.rubble, 0xe6e0d2, { weather: 3 }).rock(2.5, 0.95, 0.36, 0, 0.62, 0, { det: fine ? 3 : 2, rough: 0.12, sq: 0.75, seed: 4 }); sg.face(k, 3.5, 0.98, 0, 0.72, 0.42, 'Núi Cánh Cụt', 'Penguin Mountain · 350 m', { bg: '#e6e0d2', ink: '#1d4a3c', sub: '#4a5a50' }); k.pop();
  const board = (x: number, z: number, ry: number, w: number, t: number, a: string, b: string, look: Look, y = 1.5, lift = top) => post(k, sg, x, lift, z, ry, w, t, a, b, look, y);
  board(-14.8, -10.6, 0.5, 1.5, 1.05, 'Tìm chim cánh cụt', 'Find the penguin: caves, beak, breast', GREEN, 1.35); board(W - 1.2, -5.4, 0, 1.5, 0.42, 'Thác Lông Vũ 120 m', 'Feather Falls, 5 minutes on foot', GREEN, 2.1); board(W - 1.9, -10, 0, 0.5, 0.66, 'Quét mã', '', { bg: '#ffffff', ink: '#1b2a28', qr: true }, 1.25);
  board(W - 5.6, -2.1, 0, 0.62, 0.3, 'Sạc xe điện', 'EV charging', GREEN, 1.95); board(-W + 1.4, -2.1, 0, 0.62, 0.3, 'Đậu xe', 'Parking', { bg: '#1f5fa8', ink: '#ffffff' }, 1.95); yield;
  // telescopes, charging posts, bins, lamps
  for (const x of [-3.2, 1.6, 12.8]) telescope(k, x, top, -12.2, 0.02 * x, fine);
  for (let i = 0; i < 2; i++) { k.push(W - 5.65 + i * 2.7, top, -2.1); k.mat(L.plain, 0xf1f3f1, { rough: 0.5, weather: 1, vary: 0.01 }).box(0.42, 1.55, 0.28, 0, 0.78, 0, { b: 0.05 }); k.mat(L.plain, 0x131a1c, { rough: 0.3, weather: 0 }).box(0.26, 0.2, 0.01, 0, 1.22, 0.142, { b: 0 }); k.mat(L.plain, 0x3fd08a, { glow: 0.5, weather: 0 }).box(0.3, 0.02, 0.012, 0, 1.06, 0.142, { b: 0 }); k.mat(L.plain, 0x1b2022, { weather: 0 }).tube([[0.2, 0.95, 0.1], [0.34, 0.6, 0.2], [0.3, 0.22, 0.22], [0.22, 0.5, 0.17], [0.21, 0.85, 0.12]], 0.018, 5); k.pop(); }
  [0x2f7f56, 0xd8a531, 0x6f7679].forEach((c, i) => { k.mat(L.plain, c, { rough: 0.7, weather: 2, vary: 0.02 }).box(0.46, 0.86, 0.46, -W + 5.4 + i * 0.52 - 1.6, top + 0.45, -2.3, { b: 0.04, top: [1.08, 1.08] }); });
  for (const [x, z, r] of [[-W + 0.9, 11.8, 2.4], [0.5, -2.2, 0], [W - 0.9, 11.8, -2.4]] as const) { k.push(x, z > 0 ? Y : top, z, r); k.mat(L.metal, DARK, { metal: 0.3, rough: 0.7, weather: 0 }).lathe([[0.001, 0], [0.13, 0], [0.13, 0.05], [0.075, 0.12], [0.05, 5], [0.001, 5.02]], fine ? 12 : 6); k.beam([0, 4.9, 0], [0, 5.1, 1.2], 0.06, 0.05, { b: 0 }); k.box(0.22, 0.05, 0.62, 0, 5.12, 1.4, { b: 0.01 }); k.mat(L.plain, 0xfff0d0, { glow: 0.6, weather: 0 }).box(0.18, 0.01, 0.54, 0, 5.09, 1.4, { b: 0 }); k.pop(); } yield;
  // planters with mai, bougainvillea and green
  for (const [x, z, w] of [[-4.6, -3, 3], [11.6, -3, 3], [-W + 2.2, -4.6, 2]] as const) { k.mat(L.stone, 0xd9d2c4, { weather: 3 }).box(w, 0.5, 0.9, x, top + 0.25, z, { b: 0.04 }); k.mat(L.dirt, 0x6b5138, { weather: 0 }).box(w - 0.16, 0.04, 0.74, x, top + 0.5, z, { b: 0 }); if (pl.density > 0.05) for (let i = 0; i < w; i++) shrub(k, pl, x - w / 2 + 0.55 + i * 0.95, top + 0.46, z, 0.4, 0.7, [0x3f6f33, 0x4f8a3a, 0x6fa04a], 0.09, i % 2 ? 0xe0a81e : 0xc8327a, 22); yield; }
  if (pl.density > 0.05) for (const x of [-14.4, -5.6]) potPlant(k, pl, x, top, -6, 1.2, 0xb8653f); yield;
  // the path: boards on steel, rails on both sides, a deck at the pool
  const p = steps(), n = p.length, end = p[n - 1].y, plat: V3[] = [[PLAT.u - PLAT.hu, end, PLAT.v + PLAT.hv], [PLAT.u - PLAT.hu, end, PLAT.v - PLAT.hv], [PLAT.u + PLAT.hu, end, PLAT.v - PLAT.hv], [PLAT.u + PLAT.hu, end, PLAT.v + PLAT.hv]];
  for (let i = 0; i + 1 < n; i++) { const a = p[i], b = p[i + 1], m = fine ? 4 : 1, ry = Math.atan2(b.u - a.u, b.v - a.v), l = Math.hypot(b.u - a.u, b.v - a.v), rx = -Math.atan2(b.y - a.y, l); k.mat(L.wood, 0xa58a68, { weather: 3, vary: 0.12 }); for (let q = 0; q < m; q++) { const t = (q + 0.5) / m; k.box(DECK * 2, 0.045, l / m - (fine ? 0.02 : -0.01), a.u + (b.u - a.u) * t, a.y + (b.y - a.y) * t - 0.022, a.v + (b.v - a.v) * t, { r: [rx, ry, 0], b: 0 }); } k.mat(L.metal, 0x6f7779, { metal: 0.3, weather: 3 }); for (const s of [-0.85, 0.85]) k.beam([a.u + a.nu * s, a.y - 0.13, a.v + a.nv * s], [b.u + b.nu * s, b.y - 0.13, b.v + b.nv * s], 0.08, 0.16, { b: 0 }); if (i % 3 === 0) for (const s of [-0.85, 0.85]) k.box(0.1, 1.6, 0.1, a.u + a.nu * s, a.y - 0.95, a.v + a.nv * s, { b: 0 }); if (i % 12 === 11) yield; }
  for (const s of [-1, 1]) rail(k, p.filter((q, i) => i % (fine ? 1 : 2) === 0 && i > 0 && Math.max(Math.abs(q.u - PLAT.u) - PLAT.hu, Math.abs(q.v - PLAT.v) - PLAT.hv) > -0.2).map(q => [q.u + q.nu * s * DECK, q.y, q.v + q.nv * s * DECK] as V3), fine); yield;
  k.mat(L.wood, 0xa58a68, { weather: 3, vary: 0.12 }); const q = fine ? 34 : 9; for (let i = 0; i < q; i++) k.box(2 * PLAT.hu / q - (fine ? 0.02 : 0), 0.05, 2 * PLAT.hv, PLAT.u - PLAT.hu + (i + 0.5) * 2 * PLAT.hu / q, end - 0.025, PLAT.v, { b: 0 }); k.mat(L.metal, 0x6f7779, { metal: 0.3, weather: 3 }); for (const x of [-4, 0, 4]) for (const z of [-2.4, 2.4]) k.box(0.16, 5, 0.16, PLAT.u + x, end - 2.6, PLAT.v + z, { b: 0 }); for (const z of [-2.5, 2.5]) k.box(2 * PLAT.hu, 0.2, 0.1, PLAT.u, end - 0.15, PLAT.v + z, { b: 0 });
  rail(k, line(plat[0], plat[1]), fine); rail(k, line(plat[1], plat[2]), fine); rail(k, line(plat[2], plat[3]), fine); board(PLAT.u + 3.2, PLAT.v - PLAT.hv + 0.25, 0, 1.0, 0.42, 'Không bơi', 'No swimming', { bg: '#c8372d', ink: '#ffffff' }, 1.42, end); board(PLAT.u - 3, PLAT.v - PLAT.hv + 0.25, 0, 1.3, 0.42, 'Thác Lông Vũ', 'Feather Falls', PALE, 1.42, end);
  k.pop();
}

function solids(): Collider[] {
  const o: Collider[] = [], rot = A, wall = (u0: number, v0: number, u1: number, v1: number, top: number, t = 0.2) => { const [x0, z0] = out(u0, v0), [x1, z1] = out(u1, v1); o.push({ t: 'b', x: (x0 + x1) / 2, z: (z0 + z1) / 2, hx: Math.hypot(x1 - x0, z1 - z0) / 2 + 0.05, hz: t, rot: -Math.atan2(z1 - z0, x1 - x0), top }); }, box = (u: number, v: number, hx: number, hz: number, top: number) => { const [x, z] = out(u, v); o.push({ t: 'b', x, z, hx, hz, rot, top }); }, T = Y + KERB;
  wall(-W, -13.1, W, -13.1, T + 1.1, 0.3); wall(-W, -13.1, -W, -1.6, T + 1.1, 0.3); wall(W, -13.1, W, -9.6, T + 1.1, 0.3); wall(W, -6.3, W, -1.6, T + 1.1, 0.3);
  box(-4.6, -3, 1.5, 0.45, T + 0.6); box(11.6, -3, 1.5, 0.45, T + 0.6); box(-W + 2.2, -4.6, 1, 0.45, T + 0.6); box(6.5, -11.6, 2.4, 0.4, T + 1.5); box(-12.2, -7, 0.9, 0.3, T + 0.9); box(-7.8, -7, 0.9, 0.3, T + 0.9); box(W - 5.65, -2.1, 0.25, 0.18, T + 1.6); box(W - 2.95, -2.1, 0.25, 0.18, T + 1.6); box(-W + 4.3, -2.3, 0.8, 0.25, T + 0.9);
  for (const x of [-14.2, -10, -5.8]) for (const z of [-9.1, -6.1]) box(x, z, 0.08, 0.08, T + 3); for (const x of [-3.2, 1.6, 12.8]) box(x, -12.2, 0.15, 0.15, T + 1.5); for (const x of [-W + 0.9, W - 0.9]) box(x, 11.8, 0.12, 0.12, Y + 5);
  const p = steps(); for (const s of [-1, 1]) for (let i = 1; i + 2 < p.length; i += 2) { const a = p[i], b = p[i + 2]; if (Math.max(Math.abs(b.u - PLAT.u) - PLAT.hu, Math.abs(b.v - PLAT.v) - PLAT.hv) < 0.2) break; wall(a.u + a.nu * s * DECK, a.v + a.nv * s * DECK, b.u + b.nu * s * DECK, b.v + b.nv * s * DECK, Math.max(a.y, b.y) + 1.1, 0.06); }
  const e = p[p.length - 1].y + 1.1, { u, v, hu, hv } = PLAT; wall(u - hu, v + hv, u - hu, v - hv, e, 0.06); wall(u - hu, v - hv, u + hu, v - hv, e, 0.06); wall(u + hu, v - hv, u + hu, v + hv, e, 0.06); wall(u - hu, v + hv, u - DECK - 0.4, v + hv, e, 0.06); wall(u + DECK + 0.4, v + hv, u + hu, v + hv, e, 0.06);
  return o;
}

/** Small things a phone need not draw from afar: shown only within `d` metres. */
export class Near {
  private all = new Set<{ o: THREE.Object3D; x: number; z: number; d: number }>();
  add(o: THREE.Object3D, x: number, z: number, d: number): () => void { const e = { o, x, z, d }; this.all.add(e); return () => this.all.delete(e); }
  see(eye: THREE.Vector3): void { for (const e of this.all) e.o.visible = Math.hypot(eye.x - e.x, eye.z - e.z) < e.d * (e.o.visible ? 1.06 : 1); }
}
const near = new Near();
let host: Host | undefined, sheet: THREE.Material | undefined;
register({
  id: 'lookout', radius: { low: 190, medium: 280, high: 380, ultra: 450 }, start(h) { host = h; }, update(eye) { near.see(eye); }, stop() { host = undefined; (sheet as THREE.MeshStandardMaterial | undefined)?.map?.dispose(); sheet?.dispose(); sheet = undefined; },
  *make(sq) {
    if (!sq.holds(LOOKOUT.x, LOOKOUT.z)) return null; if (!host) return { colliders: solids() }; const h = host, fine = sq.tier > 1, off: (() => void)[] = [], late = (o: THREE.Object3D, d: number) => { if (!fine) off.push(near.add(o, LOOKOUT.x, LOOKOUT.z, d)); }, k = new Kit(() => 0, [0.5, 0.8, 1][sq.tier], 31), pl = new Plants(() => 0, [0, 0.35, 0.7][sq.tier], 9), sg = new Signs(1024), g = new THREE.Group(); k.lean = true; g.name = 'lookout'; yield* draw(k, pl, sg, fine); yield;
    let gone = false; const add = (b: THREE.BufferGeometry, m: THREE.Material, name: string) => { const o = new THREE.Mesh(b, m); o.name = name; o.castShadow = name === 'lookout' ? sq.tier > 0 : fine; o.receiveShadow = true; g.add(o); return o; }, own = [add(k.build(), h.built, 'lookout')]; if (pl.n) { const o = add(pl.build(), h.plant, 'lookout plants'); own.push(o); late(o, 130); }
    void sg.build(4).then(m => { if (host !== h || gone) { m.geometry.dispose(); return; } sheet = m.material as THREE.Material; m.matrixAutoUpdate = false; m.updateMatrixWorld(true); g.add(m); own.push(m as (typeof own)[0]); late(m, 100); });
    return { group: g, colliders: solids(), dispose() { gone = true; for (const f of off) f(); for (const o of own) o.geometry.dispose(); } };
  },
});
