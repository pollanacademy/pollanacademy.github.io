/** Where the road up Penguin Mountain ends: a terrace over the island, a tea house and a few places to park. On the first hairpin a small balcony. */
import * as THREE from 'three';
import type { Collider } from '../core/collide.ts';
import { rng } from '../core/noise.ts';
import { heightAt } from '../core/ground.ts';
import { bench, lowTable, plasticStool, potPlant, shrub, silkLantern } from '../town/bits.ts';
import { Signs } from '../town/signs.ts';
import { L } from '../world/bake.ts';
import { Kit, type V3 } from '../world/kit.ts';
import { Plants } from '../world/plants.ts';
import { addFloor } from './deck.ts';
import { DARK, GREEN, Near, line, post, rail, telescope } from './lookout.ts';
import { PEAK, peakAt, toLocal } from './peak.ts';
import { ROADS, SITES, along, roadAt } from './plan.ts';
import { claim, dip, mouth, register, type Host } from './squares.ts';
import { EXTRA } from './woods.ts';

const AT = SITES.find(s => s.id === 'summit'), ROAD = ROADS.find(r => r.id === 'summit');
if (AT && ROAD) {
  const Y = AT.y, A = -AT.angle * Math.PI / 180, C = Math.cos(A), S = Math.sin(A), W = AT.hx, D = AT.hz, T = Y + 0.14, CAR = 7; // cars stay right of u = CAR and below v = -8
  const out = (u: number, v: number): [number, number] => [AT.x + u * C + v * S, AT.z - u * S + v * C], into = (x: number, z: number): [number, number] => { const a = x - AT.x, b = z - AT.z; return [a * C - b * S, a * S + b * C]; };
  const PITS = [7.95, 17.75, 24.9], PIT = D - 2.6, BAYS = [10.1, 12.85, 15.6, 19.9, 22.65], SLOT = 0.95, SLOTS = 10; // the row of motorbikes itself stands in src/life/parking.ts
  const paved = (u: number, v: number) => u < CAR || v < -8;
  addFloor({ x0: AT.x - 32, x1: AT.x + 32, z0: AT.z - 22, z1: AT.z + 22 }, (x, z) => { const [u, v] = into(x, z); return Math.abs(u) > W || Math.abs(v) > D ? -1e9 : paved(u, v) ? T : Y + 0.02; });
  dip((x, z) => { const [u, v] = into(x, z), e = Math.min(W - Math.abs(u), D - Math.abs(v)); return e > 0 ? Math.min(0.5, e * 0.4) : 0; });
  claim({ x: AT.x, z: AT.z, hx: W + 1.2, hz: D + 1.2, angle: AT.angle }); mouth(...out(W, into(ROAD.x[ROAD.n - 1], ROAD.z[ROAD.n - 1])[1]), 5);
  /** Below the terrace only low green grows, so that sea and town stay in sight. */
  { const [x, z] = out(-1, -D - 11); claim({ x, z, hx: W - 1, hz: 9.5, angle: AT.angle }); }
  // and to the east, past the last bend, where the town and the city lie
  const EAST = [[-1387, -550, 15, 40], [-1420, -512, 16, 14]] as const; for (const [x, z, hx, hz] of EAST) claim({ x, z, hx, hz });
  EXTRA.push((i, j, put) => { for (const [u, v, s] of [[-1.5, 2, 0.62], [2.5, 10, 0.7], [-20.5, D - 1.4, 0.7]] as const) { const [x, z] = out(u, v); if (Math.floor(x / 64) === i && Math.floor(z / 64) === j) put(x, z, T + 0.4, s, 'mai'); } });
  EXTRA.push((i, j, put) => {
    if (Math.hypot(i * 64 + 32 - AT.x, j * 64 + 32 - AT.z) > 100) return; const R = rng(i * 57 + j * 331 + 11);
    for (let n = 0; n < 420; n++) { const x = (i + R()) * 64, z = (j + R()) * 64, a = R(), q = R(), [u, v] = into(x, z); if ((v > -D - 1.5 || v < -D - 20 || Math.abs(u + 1) > W - 1) && !EAST.some(e => Math.abs(x - e[0]) < e[2] && Math.abs(z - e[1]) < e[3] && !roadAt(x, z, 3))) continue; const y = heightAt(x, z), [s, f] = toLocal(x, z); if (peakAt(s, y - PEAK.y, f, 0) > 1) put(x, z, y - 0.05, 0.55 + a * 0.4, q < 0.5 ? 'fern' : q < 0.88 ? 'shrub' : 'bloom'); }
  });
  // shade over the car park and on the terrace
  EXTRA.push((i, j, put) => { for (const [u, v, y, s] of [...PITS.map((u, n) => [u, PIT, Y + 0.18, 0.72 + n * 0.06] as const), [-3.5, -5.5, T + 0.4, 0.8] as const]) { const [x, z] = out(u, v); if (Math.floor(x / 64) === i && Math.floor(z / 64) === j) put(x, z, y, s, 'flame'); } });
  // the balcony on the outside of the first hairpin
  let h = 0; for (let i = 1; i < ROAD.n; i++) if (ROAD.s[i] < ROAD.length * 0.6 && ROAD.x[i] < ROAD.x[h]) h = i;
  const H = along(ROAD, ROAD.s[h]), HY = H.y + 0.03, edge = ROAD.x[h] - H.half - 0.3, HX = edge - 3.4, HZ = ROAD.z[h], hw = 4.2;
  addFloor({ x0: HX - 3.4, x1: edge + 0.2, z0: HZ - hw, z1: HZ + hw }, () => HY); claim({ x: HX, z: HZ, hx: 4, hz: hw + 0.6 });

  function* tea(k: Kit, sg: Signs, pl: Plants, fine: boolean): Generator<void> { // open house of dark wood under a roof of red tiles
    k.push(-13, T, 5.5); k.mat(L.stone, 0xcfc6b4, { weather: 2 }).box(10.6, 0.3, 8.2, 0, 0.12, 0, { b: 0.03 }).box(2.6, 0.14, 0.5, 0, 0.05, -4.3, { b: 0.02 }); const y = 0.27, x1 = 4.6, z1 = 3.4;
    k.mat(L.wood, 0x5a3524, { weather: 1 }); for (const x of [-x1, -1.6, 1.6, x1]) for (const z of [-z1, z1]) { k.cyl([x, y, z], [x, 3.3, z], 0.12, 0.11, fine ? 12 : 7); k.box(0.34, 0.12, 0.34, x, y + 0.06, z, { b: 0.02 }); } for (const z of [-z1, z1]) k.box(2 * x1 + 0.6, 0.2, 0.12, 0, 3.2, z, { b: 0.01 }); for (const x of [-x1, x1]) k.box(0.12, 0.2, 2 * z1 + 0.5, x, 3.2, 0, { b: 0.01 });
    if (fine) for (const z of [-z1, z1]) for (const x of [-3.1, 0, 3.1]) for (let i = -3; i <= 3; i++) k.box(0.035, 0.34, 0.035, x + i * 0.36, 2.92, z, { b: 0 });
    yield; const ex = 6, ez = 4.7, rx = 2.5, top = 5.35, eave = 3.05, slope = (u: number, v: number, a: number, b: number, c: number, d: number): V3 => { const t = 2 * u - 1, q = 1 - v; return [t * (a + (b - a) * v), eave + (top - eave) * v ** 1.35 + 0.42 * Math.abs(t) ** 4 * q * q, c + (d - c) * v]; };
    k.mat(L.tile, 0xa9573b, { weather: 2, vary: 0.05 }); const n = fine ? 14 : 6, m = fine ? 7 : 3; for (const s of [-1, 1]) { k.sheet(n, m, (u, v) => { const p = slope(u, v, ex, rx, ez, 0); return [p[0] * s, p[1], p[2] * s]; }, { two: true }); k.sheet(n, m, (u, v) => { const p = slope(u, v, ez, 0.001, ex, rx); return [p[2] * s, p[1], -p[0] * s]; }, { two: true }); }
    k.mat(L.tile, 0x8f452f, { weather: 2 }); k.box(2 * rx + 0.5, 0.22, 0.24, 0, top + 0.06, 0, { b: 0.05 }); for (const a of [-1, 1]) for (const b of [-1, 1]) k.tube(Array.from({ length: 6 }, (_, i): V3 => { const p = slope(1, 1 - i / 5, ex, rx, ez, 0); return [p[0] * a, p[1] + 0.05, p[2] * b]; }), 0.09, fine ? 7 : 4);
    yield; k.mat(L.wood, 0x7a4a2e, { weather: 1 }); k.box(3.4, 1.0, 0.6, -2.6, y + 0.5, 2.5, { b: 0.02 }); k.mat(L.wood, 0xb98556, { weather: 0 }).box(3.6, 0.06, 0.75, -2.6, y + 1.03, 2.45, { b: 0.015 }); k.box(3.2, 0.04, 0.3, -2.6, y + 1.75, 3.2, { b: 0 }).box(3.2, 0.04, 0.3, -2.6, y + 2.15, 3.2, { b: 0 });
    for (let i = 0; i < (fine ? 12 : 5); i++) k.mat(L.tile, [0xd9c7a2, 0x4f7a86, 0x6f7f5a, 0xb5643c][i % 4], { weather: 0, rough: 0.5 }).lathe([[0.001, 0], [0.07, 0], [0.09, 0.1], [0.05, 0.19], [0.001, 0.2]], fine ? 10 : 6, -4 + (i % 6) * 0.55, y + (i < 6 ? 1.77 : 2.17), 3.2); k.mat(L.metal, 0xc9ced0, { metal: 0.7, weather: 0 }).lathe([[0.001, 0], [0.16, 0], [0.17, 0.34], [0.05, 0.42], [0.001, 0.44]], fine ? 14 : 7, -3.8, y + 1.06, 2.45);
    yield; for (const [x, z, c] of [[2.6, -1.5, 0x2f7fb0], [-1.2, -1.7, 0xc23b2c], [2.7, 1.6, 0x2f8f5a]] as const) { k.push(x, y, z); lowTable(k, c); for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.4; plasticStool(k, Math.sin(a) * 0.72, Math.cos(a) * 0.72, c); } k.pop(); }
    for (const x of [-3.1, 0, 3.1]) silkLantern(k, x, 2.55, -z1, 0.17, [0xd8452e, 0xe2a02c, 0xd8452e][Math.round(x / 3.1) + 1], 0.5, 3.1);
    k.push(0, 0, -4.8, Math.PI); sg.face(k, 3.0, 0.56, 0, 3.42, 0.03, 'Quán Trà Mây', 'Cloud Tea House', { bg: '#5a3524', ink: '#f6e3b8', sub: '#e2c990' }); k.pop(); k.push(0, 3.42, -4.77); k.mat(L.wood, 0x4a2a1c, { weather: 0 }).box(3.1, 0.66, 0.05, 0, 0, 0, { b: 0.01 }); k.pop(); k.pop();
    yield; post(k, sg, -7.2, T, 0.7, Math.PI, 0.85, 1.1, 'Trà đá · Trà sen · Nước mía', 'Iced tea · Lotus tea · Cane juice', { bg: '#23352f', ink: '#f7f2df', sub: '#d9d2b4' }, 1.2); if (pl.density > 0.05) for (const x of [-18.9, -7.1]) potPlant(k, pl, x, T, 2, 1.25, 0xb8653f);
  }
  function* draw(k: Kit, pl: Plants, sg: Signs, fine: boolean): Generator<void> {
    k.push(AT!.x, 0, AT!.z, A); const step = (W + CAR) / 2, east = (W - CAR) / 2;
    k.mat(L.asphalt, 0xffffff, { weather: 0 }).sheet(6, 7, (u, v) => [CAR + u * (W - CAR), Y + 0.02, D - v * (D + 8)], { plan: true });
    k.mat(L.flags, 0xd8cdb8, { weather: 1 }).sheet(10, 9, (u, v) => [-W + u * (W + CAR), T, D - v * 2 * D], { plan: true }).sheet(6, 3, (u, v) => [CAR + u * (W - CAR), T, -8 - v * (D - 8)], { plan: true });
    k.mat(L.stone, 0xbfb8a8, { weather: 2 }); for (let i = 0; i < 12; i++) k.box(0.16, 0.3, 1.88, CAR, Y + 0.01, -7 + i * 1.92, { b: 0.02 }); for (let i = 0; i < 10; i++) k.box(1.86, 0.3, 0.16, CAR + 0.95 + i * 1.9, Y + 0.01, -8, { b: 0.02 });
    // bays of light stone with white lines: cars along the wall and beside the way in, motorbikes along the kerb
    k.mat(L.flags, 0xaaa69c, { weather: 2 }).sheet(6, 2, (u, v) => [CAR + 0.1 + u * (W - CAR - 0.1), Y + 0.032, D - v * 5.2], { plan: true }).sheet(3, 2, (u, v) => [8.4 + u * 8.6, Y + 0.032, -2.9 - v * 5], { plan: true }).sheet(1, 4, (u, v) => [CAR + 0.1 + u * 2.2, Y + 0.032, 8.2 - v * 10.4], { plan: true });
    k.mat(L.plain, 0xf4f2ea, { weather: 0, vary: 0.01 }); const paint = (x: number, z: number, w: number, d: number, r = 0) => k.box(w, 0.012, d, x, Y + 0.036, z, { b: 0, r: [0, r, 0] });
    for (const u of BAYS) { paint(u - 1.375, D - 2.6, 0.12, 5); paint(u + 1.375, D - 2.6, 0.12, 5); } for (let i = 0; i < 4; i++) paint(8.4 + i * 2.87, -5.4, 0.12, 5); paint(CAR + 2.3, 3, 0.12, 10.4); for (let i = 0; i <= SLOTS; i++) paint(CAR + 1.2, -2.2 + i * SLOT, 2.2, 0.08);
    for (const [z, r] of [[-4, 0], [-0.9, Math.PI]] as const) { k.push(21.5, 0, z, r); paint(0.2, 0, 1.7, 0.16); k.sheet(1, 1, (u, v) => [-0.6 - 0.9 * v, Y + 0.043, (0.5 - u) * 0.9 * (1 - v)], { plan: true, two: true }); k.pop(); } yield;
    for (const u of PITS) { k.mat(L.stone, 0xcfc8ba, { weather: 2 }); for (const s of [-1, 1]) k.box(1.5, 0.3, 0.14, u, Y + 0.13, PIT + s * 0.68, { b: 0.02 }).box(0.14, 0.3, 1.24, u + s * 0.68, Y + 0.13, PIT, { b: 0.02 }); k.mat(L.dirt, 0x6b5138, { weather: 0 }).box(1.24, 0.06, 1.24, u, Y + 0.18, PIT, { b: 0 }); } yield;
    k.mat(L.rubble, 0xd9d2c2, { weather: 3 }); k.box(2 * W + 0.4, 3.4, 0.45, 0, T - 1.6, -D - 0.1, { b: 0.03 }); k.box(0.45, 3.4, 2 * D, -W - 0.1, T - 1.6, 0, { b: 0.03 }); k.box(0.45, 3.4, 7, W + 0.1, T - 1.6, -D + 3.5, { b: 0.03 }); k.box(2 * step, 0.7, 0.45, -W + step, T + 0.1, D + 0.1, { b: 0.03 }); k.box(2 * east, 0.7, 0.45, W - east, T + 0.1, D + 0.1, { b: 0.03 });
    const y = T + 0.1; rail(k, line([-W - 0.1, y, -D - 0.1], [W + 0.1, y, -D - 0.1]), fine); rail(k, line([-W - 0.1, y, -D - 0.1], [-W - 0.1, y, D]), fine); rail(k, line([W + 0.1, y, -D - 0.1], [W + 0.1, y, -8]), fine); yield;
    yield* tea(k, sg, pl, fine); yield;
    for (const x of [-20, -9, 2, 19]) { k.push(x, T, -D + 2.6, Math.PI); bench(k); k.pop(); } for (const x of [-14.5, -3.5, 10.5]) telescope(k, x, T, -D + 0.8, 0.03 * x, fine);
    k.push(5, T, -D + 3.2, 0.15); k.mat(L.rubble, 0xe6e0d2, { weather: 3 }).rock(1.9, 1.15, 0.4, 0, 0.75, 0, { det: fine ? 3 : 2, rough: 0.12, sq: 0.75, seed: 9 }); sg.face(k, 2.6, 0.95, 0, 0.9, 0.46, 'Đỉnh Mây ' + Math.round(Y) + ' m', 'Cloud Top', { bg: '#e6e0d2', ink: '#1d4a3c', sub: '#4a5a50' }); k.pop();
    post(k, sg, -5.5, T, -D + 0.6, 0, 1.5, 0.62, '← Biển · Thị trấn · Thành phố →', 'Sea · Town · City', GREEN, 1.25); post(k, sg, CAR + 1.5, T, -8.5, Math.PI / 5, 0.7, 0.36, 'Đậu xe', 'Parking', { bg: '#1f5fa8', ink: '#ffffff' }, 1.95); post(k, sg, CAR - 0.5, T, 3, Math.PI / 2, 0.7, 0.36, 'Xe máy', 'Motorbikes', { bg: '#1f5fa8', ink: '#ffffff' }, 1.95); yield;
    for (const [x, z, r] of [[CAR - 0.6, D - 1.2, 2.4], [CAR - 0.6, -7.3, 1.2], [-W + 1.2, -4, 1.5]] as const) { k.push(x, T, z, r); k.mat(L.plain, DARK, { metal: 0.3, rough: 0.7, weather: 0 }).lathe([[0.001, 0], [0.13, 0], [0.13, 0.05], [0.075, 0.12], [0.05, 4.4], [0.001, 4.42]], fine ? 12 : 6); k.beam([0, 4.3, 0], [0, 4.5, 1.1], 0.06, 0.05, { b: 0 }); k.box(0.22, 0.05, 0.62, 0, 4.52, 1.3, { b: 0.01 }); k.mat(L.plain, 0xfff0d0, { glow: 0.6, weather: 0 }).box(0.18, 0.01, 0.54, 0, 4.49, 1.3, { b: 0 }); k.pop(); }
    for (const [x, z, w] of [[-1.5, 2, 4], [2.5, 10, 4], [-3.5, -5.5, 3], [-20.5, D - 1.4, 5]] as const) { k.mat(L.stone, 0xd9d2c4, { weather: 3 }).box(w, 0.5, 0.9, x, T + 0.25, z, { b: 0.04 }); k.mat(L.dirt, 0x6b5138, { weather: 0 }).box(w - 0.16, 0.04, 0.74, x, T + 0.5, z, { b: 0 }); if (pl.density > 0.05) for (let i = 0; i < w; i++) shrub(k, pl, x - w / 2 + 0.55 + i * 0.95, T + 0.46, z, 0.4, 0.7, [0x3f6f33, 0x4f8a3a, 0x6fa04a], 0.09, i % 2 ? 0xe0a81e : 0xc8327a, 22); yield; }
    k.pop();
  }
  function* balcony(k: Kit, sg: Signs, fine: boolean): Generator<void> {
    const x0 = HX - 3.3, x1 = edge + 0.15, y = HY, n = fine ? 30 : 8; k.mat(L.wood, 0xa58a68, { weather: 3, vary: 0.12 }); for (let i = 0; i < n; i++) k.box(x1 - x0, 0.05, 2 * hw / n - (fine ? 0.02 : 0), (x0 + x1) / 2, y - 0.025, HZ - hw + (i + 0.5) * 2 * hw / n, { b: 0 });
    k.mat(L.metal, 0x6f7779, { metal: 0.3, weather: 3 }); for (const z of [-hw + 0.3, 0, hw - 0.3]) { k.box(x1 - x0, 0.22, 0.14, (x0 + x1) / 2, y - 0.17, HZ + z, { b: 0 }); k.box(0.2, 9, 0.2, x0 + 0.5, y - 4.6, HZ + z, { b: 0 }); k.beam([x1 - 0.6, y - 3.4, HZ + z], [x0 + 0.5, y - 0.4, HZ + z], 0.12, 0.12, { b: 0 }); }
    rail(k, line([x1, y, HZ - hw], [x0, y, HZ - hw]), fine); rail(k, line([x0, y, HZ - hw], [x0, y, HZ + hw]), fine); rail(k, line([x0, y, HZ + hw], [x1, y, HZ + hw]), fine); yield;
    telescope(k, x0 + 0.8, y, HZ - 1.6, Math.PI / 2, fine); k.push(x0 + 2.4, y, HZ + 2.7, 0); bench(k); k.pop(); post(k, sg, x0 + 0.5, y, HZ + 1.2, Math.PI / 2, 1.2, 0.5, 'Khúc Cua Cánh Buồm', 'Sail Bend', GREEN, 1.3);
  }
  const box = (o: Collider[], u: number, v: number, hx: number, hz: number, top: number) => { const [x, z] = out(u, v); o.push({ t: 'b', x, z, hx, hz, rot: A, top }); };
  const top = (): Collider[] => {
    const o: Collider[] = [], y = T + 1.2; for (const u of PITS) box(o, u, PIT, 0.75, 0.75, T + 0.3); box(o, 0, -D - 0.1, W, 0.25, y); box(o, -W - 0.1, 0, 0.25, D, y); box(o, W + 0.1, -D + 3.5, 0.25, 3.5, y); box(o, 0, D + 0.1, W, 0.25, T + 0.5);
    for (const x of [-4.6, -1.6, 1.6, 4.6]) for (const z of [-3.4, 3.4]) box(o, x - 13, z + 5.5, 0.13, 0.13, T + 3); box(o, -15.6, 8, 1.8, 0.4, T + 1.4); for (const [x, z] of [[2.6, -1.5], [-1.2, -1.7], [2.7, 1.6]]) box(o, x - 13, z + 5.5, 0.3, 0.3, T + 0.7);
    for (const x of [-20, -9, 2, 19]) box(o, x, -D + 2.6, 0.9, 0.3, T + 0.9); for (const x of [-14.5, -3.5, 10.5]) box(o, x, -D + 0.8, 0.16, 0.16, T + 1.5); box(o, 5, -D + 3.2, 1.8, 0.4, T + 1.8); for (const [x, z, w] of [[-1.5, 2, 4], [2.5, 10, 4], [-3.5, -5.5, 3], [-20.5, D - 1.4, 5]]) box(o, x, z, w / 2, 0.45, T + 0.6); return o;
  };
  const bend = (): Collider[] => { const x0 = HX - 3.3, x1 = edge + 0.1, y = HY + 1.2; return [{ t: 'b', x: x0, z: HZ, hx: 0.1, hz: hw, rot: 0, top: y }, ...[-1, 1].map((s): Collider => ({ t: 'b', x: (x0 + x1) / 2, z: HZ + s * hw, hx: (x1 - x0) / 2, hz: 0.1, rot: 0, top: y })), { t: 'c', x: x0 + 0.8, z: HZ - 1.6, r: 0.2, top: y }, { t: 'b', x: x0 + 2.4, z: HZ + 2.7, hx: 0.9, hz: 0.3, rot: 0, top: y }]; };

  const near = new Near(); let host: Host | undefined; const sheets = new Set<THREE.Material>();
  register({
    id: 'summit', radius: { low: 170, medium: 240, high: 340, ultra: 400 }, start(q) { host = q; }, update(eye) { near.see(eye); }, stop() { host = undefined; for (const m of sheets) { (m as THREE.MeshStandardMaterial).map?.dispose(); m.dispose(); } sheets.clear(); },
    *make(sq) {
      const up = sq.holds(AT.x, AT.z), side = sq.holds(HX, HZ); if (!up && !side) return null; if (!host) return { colliders: [...up ? top() : [], ...side ? bend() : []] }; const q = host, fine = sq.tier > 1, off: (() => void)[] = [], late = (o: THREE.Object3D, d: number) => { if (!fine) off.push(near.add(o, up ? AT.x : HX, up ? AT.z : HZ, d)); }, k = new Kit(() => 0, [0.5, 0.8, 1][sq.tier], 47), pl = new Plants(() => 0, [0, 0.35, 0.7][sq.tier], 13), sg = new Signs(1024), g = new THREE.Group(); k.lean = true; g.name = 'summit';
      if (up) { yield* draw(k, pl, sg, fine); yield; } if (side) { yield* balcony(k, sg, fine); yield; }
      let gone = false; const own: THREE.Mesh[] = [], add = (b: THREE.BufferGeometry, m: THREE.Material, name: string) => { const o = new THREE.Mesh(b, m); o.name = name; o.castShadow = m === q.built ? up && sq.tier > 0 : fine; o.receiveShadow = true; g.add(o); own.push(o); if (m !== q.built) late(o, 130); else if (!up) late(o, 150); }; add(k.build(), q.built, 'summit'); if (pl.n) { yield; add(pl.build(), q.plant, 'summit plants'); }
      void sg.build(4).then(m => { if (host !== q || gone) { m.geometry.dispose(); return; } sheets.add(m.material as THREE.Material); m.matrixAutoUpdate = false; m.updateMatrixWorld(true); g.add(m); own.push(m as THREE.Mesh); late(m, up ? 110 : 60); });
      return { group: g, colliders: [...up ? top() : [], ...side ? bend() : []], dispose() { gone = true; for (const f of off) f(); for (const o of own) o.geometry.dispose(); } };
    },
  });
}
