/** Everything flat, and everything built between the houses: roads, paving, plaza, market hall, sea wall, pier, gate. */
import { BANDSTAND, BEDS, BIG_TREE, BLOCK, BUILDINGS, FOUNTAIN, HEDGE_GAPS, KERB, LANE_FENCES, POST, MARKET, PIER, PLAZA, PROM, ROADS, STAIRS, STAIR_RUN, STAIR_W, STALLS, TOWN_GATE, WALLS } from '../core/town.ts';
import type { Building } from '../core/town.ts';
import { rng } from '../core/noise.ts';
import { L } from '../world/bake.ts';
import type { Kit, V3 } from '../world/kit.ts';
import { GREEN, type Plants } from '../world/plants.ts';
import { ridge, tiledSlope } from '../world/joinery.ts';
import { pier, rusticFence, stoneWall } from '../world/fences.ts';
import { shrub, bananaPlant, silkLantern, stall } from './bits.ts';
import type { Signs } from './signs.ts';
import { awning } from './house.ts';
import { GARDEN, ISLAND } from '../core/config.ts';
import { paved } from '../home/plot.ts';

type R4 = [number, number, number, number];
/** Contact shade where walls meet the paving. */
const shade = (() => {
  const B = BUILDINGS.map(b => { const s = b.face === 's' ? 1 : -1; return { x: b.x, z: b.z - (s * b.d) / 2, hx: b.w / 2, hz: b.d / 2 }; });
  return (x: number, z: number) => { let d = 9; for (const b of B) d = Math.min(d, Math.hypot(Math.max(0, Math.abs(x - b.x) - b.hx), Math.max(0, Math.abs(z - b.z) - b.hz))); return 0.55 + 0.45 * Math.min(1, d / 1.5); };
})();
/** Flat patch, texture laid on from above so neighbours line up. */
function flat(k: Kit, [x0, z0, x1, z1]: R4, y: number, step = 2.2, turn = false) {
  const nx = Math.max(1, Math.round((x1 - x0) / step)), nz = Math.max(1, Math.round((z1 - z0) / step)), s = k.n;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + ((x1 - x0) * i) / nx, z = z0 + ((z1 - z0) * j) / nz; k.v(x, y, z, 0, 1, 0, turn ? z : x, turn ? x : z, shade(x, z)); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = s + j * (nx + 1) + i; k.quad(a, a + nx + 1, a + nx + 2, a + 1); }
}
function kerb(k: Kit, x0: number, z0: number, x1: number, z1: number, y = KERB) {
  const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 1.1)), a = -Math.atan2(z1 - z0, x1 - x0); k.mat(L.concrete, 0xeceae2, { weather: 4, vary: 0.06 });
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; k.push(x0 + (x1 - x0) * t, y - 0.19, z0 + (z1 - z0) * t, a); k.box(l / n - 0.012, 0.42, 0.2, 0, 0, 0, { b: 0.022, g: 'x' }); k.pop(); }
}
const disc = (k: Kit, x: number, z: number, r0: number, r1: number, y: number, seg = 48) => { const s = k.n; for (let i = 0; i <= seg; i++) { const a = (i / seg) * 6.2832; for (const r of [r0, r1]) k.v(x + Math.sin(a) * r, y, z + Math.cos(a) * r, 0, 1, 0, (r0 + r1) * 0.5 * a, r, 1); } for (let i = 0; i < seg; i++) { const p = s + i * 2; k.quad(p, p + 1, p + 3, p + 2); } };

export function roads(k: Kit) {
  for (const r of ROADS) { k.mat(L.asphalt, 0xffffff, { weather: 2, vary: 0 }); const end = r.axis === 'x' ? 0 : 3.2; flat(k, r.axis === 'x' ? [r.a, r.c - r.half, r.b, r.c + r.half] : [r.c - r.half, r.a + (r.c ? end : 3.2), r.c + r.half, r.b - (r.c ? end : 0)], 0.03, 2.4, r.axis === 'x'); }
  // concrete gutters between the asphalt and the kerbs, with gratings
  k.mat(L.concrete, 0xd2cfc8, { weather: 6, vary: 0 }); const B = BLOCK, G = 0.033; for (const r of [[-62.8, B.z1, 62.8, -75.2], [-62.8, -129.8, 62.8, B.z0], [-72, -136.6, 72, -136.2]] as R4[]) flat(k, r, G, 2.4); for (const s of [-1, 1]) flat(k, s < 0 ? [-62.8, B.z0, B.x0, B.z1] : [B.x1, B.z0, 62.8, B.z1], G, 2.4);
  const grate = (x: number, z: number, w: number, d: number) => { k.mat(L.plain, 0x17181a, { weather: 0, vary: 0 }); flat(k, [x - w / 2, z - d / 2, x + w / 2, z + d / 2], G + 0.006, 9); k.mat(L.metal, 0x6d7072, { metal: 0.5, weather: 3, vary: 0.02 }); const n = Math.round(Math.max(w, d) / 0.075); for (let i = 0; i <= n; i++) { const t = i / n - 0.5; if (w > d) flat(k, [x + t * w - 0.02, z - d / 2, x + t * w + 0.02, z + d / 2], G + 0.011, 9); else flat(k, [x - w / 2, z + t * d - 0.02, x + w / 2, z + t * d + 0.02], G + 0.011, 9); } };
  for (const x of [-53, -36, -18.4, -8, 8.4, 19, 35.6, 52.4]) grate(x, -75.62, 0.9, 0.36); for (const x of [-50, -27, -9, 17, 41]) grate(x, -129.62, 0.9, 0.32); for (const s of [-1, 1]) for (const z of [-84, -99, -122]) grate(s * 62.4, z, 0.36, 0.9);
  // painted lines: yellow down the middle, white along the edges
  const line = (c: number) => k.mat(L.paint, c, { weather: 1, vary: 0.05 }); line(0xf0b62e);
  for (const r of [[33, -72.07, 58, -71.93], [65.93, -105, 66.07, -96.4], [65.93, -87.6, 66.07, -80]] as R4[]) flat(k, r, 0.037, 3); // unbroken before the lights at 66,-72
  for (const z of [-72, -133]) for (let x = -58; x <= 58; x += 4.2) if (z === -72 ? Math.abs(x) > 6 && x < 31.5 : ![0, -45, PIER.x].some(c => Math.abs(x - c) < 4.4)) flat(k, [x - 1.1, z - 0.07, x + 1.1, z + 0.07], 0.037, 3);
  for (const x of [-66, 66]) for (let z = -126; z <= -79; z += 4.2) if (Math.abs(z + 92) > 4.4 && (x < 0 || z < -106.4)) flat(k, [x - 0.07, z - 1.1, x + 0.07, z + 1.1], 0.037, 3);
  line(0xf1eee6); for (const z of [-72, -133]) for (const e of [-1, 1]) for (const s of [-1, 1]) { const y = z + e * 2.9, a = z === -72 && e > 0 ? 4.4 : 3.4; flat(k, s < 0 ? [-62.4, y - 0.05, -a, y + 0.05] : [a, y - 0.05, 62.4, y + 0.05], 0.036, 4); } for (const s of [-1, 1]) for (const e of [-1, 1]) for (const r of [[-129, -95.4], [-88.6, -76]]) flat(k, [s * 66 + e * 2.9 - 0.05, r[0], s * 66 + e * 2.9 + 0.05, r[1]], 0.036, 4);
  const zebra = (cx: number, cz: number, along: boolean) => { line(0xf4f1ea); for (let i = -4; i <= 4; i++) flat(k, along ? [cx + i * 0.68 - 0.21, cz - 2.75, cx + i * 0.68 + 0.21, cz + 2.75] : [cx - 2.75, cz + i * 0.68 - 0.21, cx + 2.75, cz + i * 0.68 + 0.21], 0.038, 1.4); };
  zebra(0, -72, true); zebra(0, -133, true); zebra(-45, -133, true); zebra(PIER.x, -133, true); zebra(-66, -92, false); zebra(66, -92, false);
  for (const [x, z] of [[-24, -71], [31, -73], [-9, -134], [48, -132], [0.6, -64], [7.6, -70.6], [-41, -73.2], [-65, -104], [67.2, -84], [21, -131.6]]) { k.mat(L.concrete, 0xb9b6af, { weather: 5, vary: 0.03 }); disc(k, x, z, 0.001, 0.52, 0.036, 20); k.mat(L.metal, 0x55524c, { metal: 0.6, weather: 3 }).lathe([[0.34, 0.036], [0.33, 0.046], [0.001, 0.047]], 20, x, 0, z); }
  // walks on the green side and the outer edge, which opens where a road runs on into the island
  const outer = ISLAND.on ? [[-129.8, -75.2]] : [[-136.4, -68.8]], tiles = () => k.mat(L.concrete, 0xcfccc4, { weather: 3, vary: 0 });
  tiles(); for (const s of [-1, 1]) {
    const a = s < 0 ? -69 : 2.8, b = s < 0 ? -2.8 : 69; flat(k, [a, -68.8, b, -66.6], KERB); flat(k, s < 0 ? [-5, -66.6, -2.8, -57.6] : [2.8, -66.6, 5, -57.6], KERB); for (const [z0, z1] of outer) flat(k, s < 0 ? [-71, z0, -69.2, z1] : [69.2, z0, 71, z1], KERB);
    kerb(k, a, -68.8, b, -68.8); kerb(k, s * 2.8, -68.8, s * 2.8, -57.6); kerb(k, s * 5, -66.6, s * 5, -57.6); kerb(k, s < 0 ? -69 : 5, -66.6, s < 0 ? -5 : 69, -66.6); for (const [z0, z1] of outer) { kerb(k, s * 69.2, z1, s * 69.2, z0); kerb(k, s * 71, z1, s * 71, z0); }
    tiles();
  }
}
/** Lotus laid in polished stone, flat on the ground: `n` petals from `r0` to `r1`. */
function lotus(k: Kit, x: number, z: number, n: number, r0: number, r1: number, wide: number, y: number, turn = 0) {
  for (let i = 0; i < n; i++) { const a = ((i + turn) / n) * 6.2832, c = Math.cos(a), s = Math.sin(a), M = 8, at = k.n; for (let j = 0; j <= M; j++) { const t = j / M, r = r0 + (r1 - r0) * t, w = wide * Math.pow(Math.sin(Math.PI * Math.min(1, 0.16 + 0.84 * t)), 0.8) * (t === 1 ? 0 : 1); for (const e of [-1, 1]) { const X = x + s * r + c * w * e, Z = z + c * r - s * w * e; k.v(X, y, Z, 0, 1, 0, X, Z, 1); } } for (let j = 0; j < M; j++) { const p = at + j * 2; k.quad(p, p + 1, p + 3, p + 2); } }
}

/** The raised block: one sheet of paving cut into the patterns of its streets. */
export function paving(k: Kit) {
  const B = BLOCK, P = PLAZA, F = FOUNTAIN, RED = 0xd9705a, CREAM = 0xf4efe4, DARK = 0x86827d, ROSE = 0xcf9484, o3 = { weather: 3, vary: 0 }, o4 = { weather: 4, vary: 0 };
  const back = -79.4; // backs of the houses along Palm Road
  k.mat(L.concrete, 0xcfccc4, o3); flat(k, [B.x0, P.z1, B.x1, B.z1], KERB); for (const s of [-1, 1]) flat(k, s < 0 ? [-59.2, back, P.x0, P.z1] : [P.x1, back, 59.2, P.z1], KERB); flat(k, [B.x0, -118, -59.2, P.z1], KERB); flat(k, [59.2, -118, B.x1, P.z1], KERB); flat(k, [B.x0, B.z0, -4.2, -118], KERB, 1.6); flat(k, [4.2, B.z0, B.x1, -118], KERB, 1.6);
  // lantern street: worn grey setts between two rows of slabs
  k.mat(L.setts, 0xb9bcc0, o4); flat(k, [-59.2, -94.9, P.x0, -89.1], KERB, 1.7); flat(k, [-24.4, -118, -19.5, -95.4], KERB, 1.7); k.mat(L.granite, 0xb4b1ab, o4); for (const [a, b] of [[-95.4, -94.9], [-89.1, -88.6]]) flat(k, [-59.2, a, P.x0, b], KERB, 2.4);
  // market street, the hall and the yards are poured concrete
  k.mat(L.concrete, 0xe8e4da, o4); flat(k, [P.x1, -95.4, 59.2, back], KERB, 1.7); flat(k, [19.5, -118, 24.4, -95.4], KERB, 1.7); k.mat(L.concrete, 0xd8d3c8, { weather: 5, vary: 0 }); flat(k, [-59.2, -88.6, P.x0, back], KERB); flat(k, [-59.2, -118, -24.4, -95.4], KERB, 1.7); flat(k, [24.4, -118, 59.2, -95.4], KERB, 1.7); flat(k, [-19.6, -118, -4.2, P.z0], KERB); flat(k, [4.2, -118, 19.6, P.z0], KERB);
  // the square and its way to the sea: large pale granite with a round hole for the fountain court
  const R = 8.4, n = 56, stone = (c = CREAM) => k.mat(L.granite, c, o3); stone(); flat(k, [-4.2, B.z0, 4.2, P.z0], KERB, 1.7);
  for (const [x0, z0, x1, z1] of [[P.x0, F.z + R, P.x1, P.z1], [P.x0, P.z0, P.x1, F.z - R], [P.x0, F.z - R, -R, F.z + R], [R, F.z - R, P.x1, F.z + R]] as R4[]) flat(k, [x0, z0, x1, z1], KERB, 1.7);
  { const s = k.n; for (let i = 0; i <= n; i++) { const a = (i / n) * 6.2832 + 0.7854, sx = Math.sin(a), cz = Math.cos(a), m = Math.max(Math.abs(sx), Math.abs(cz)); for (const q of [1, 1 / m]) { const x = F.x + sx * R * q, z = F.z + cz * R * q; k.v(x, KERB, z, 0, 1, 0, x, z, 1); } } for (let i = 0; i < n; i++) { const p = s + i * 2; k.quad(p, p + 1, p + 3, p + 2); } }
  stone(DARK); disc(k, F.x, F.z, 7.9, 8.4, KERB); stone(ROSE); disc(k, F.x, F.z, 6.9, 7.9, KERB); stone(0xdcd6ca); disc(k, F.x, F.z, 5.3, 6.9, KERB); stone(DARK); disc(k, F.x, F.z, 5.0, 5.3, KERB); k.mat(L.deco, 0x3f7a78, { weather: 2, vary: 0 }); disc(k, F.x, F.z, 3.6, 5.0, KERB); stone(0xece7dc); disc(k, F.x, F.z, 2.6, 3.6, KERB);
  // grid of dark bands with a rose square on every crossing, open round the fountain and the lotus
  const y = KERB + 0.006, LX = 0, LZ = -81.05, LR = 2.75, lines = [-18.9, -14.1, -9.3, -4.5, 4.5, 9.3, 14.1, 18.9], rows = [-78.0, -81.9, -86.7, -91.5, -96.3, -101.1, -105.9], clear = (x: number, z: number) => Math.hypot(x - F.x, z - F.z) > R + 0.1 && Math.hypot(x - LX, z - LZ) > LR + 0.35;
  stone(DARK); const W = 0.17, run = (ax: 'x' | 'z', c: number, a: number, b: number) => { let from = NaN; for (let t = a; t <= b + 1e-6; t += 0.1) { const ok = t < b - 0.05 && (ax === 'x' ? clear(t, c) : clear(c, t)); if (ok && from !== from) from = t; if (!ok && from === from) { if (t - from > 0.3) flat(k, ax === 'x' ? [from, c - W, t, c + W] : [c - W, from, c + W, t], y, 3); from = NaN; } } };
  for (const x of lines) run('z', x, P.z0 + 0.1, P.z1); for (const z of rows) run('x', z, P.x0, P.x1); for (const s of [-1, 1]) flat(k, s < 0 ? [-4.2, B.z0, -3.86, P.z0] : [3.86, B.z0, 4.2, P.z0], y, 3); for (let z = -110.6; z > -128; z -= 4.8) flat(k, [-3.86, z - W, 3.86, z + W], y, 3);
  stone(ROSE); const dia = (x: number, z: number, r: number, h = y + 0.004) => { const p = ([[0, -1], [-1, 0], [0, 1], [1, 0]] as const).map(([a, b]) => k.v(x + a * r, h, z + b * r, 0, 1, 0, x + a * r, z + b * r)); k.quad(p[0], p[1], p[2], p[3]); }; for (const x of lines) for (const z of rows) if (clear(x, z)) dia(x, z, 0.46);
  // a lotus in coloured stone where one comes in from the road
  stone(DARK); disc(k, LX, LZ, LR - 0.02, LR + 0.26, y); stone(0xe6dfd2); disc(k, LX, LZ, 0.001, LR - 0.02, y); stone(0xb5604f); lotus(k, LX, LZ, 8, 0.7, LR - 0.12, 0.62, y + 0.004, 0.5); stone(0xe2a394); lotus(k, LX, LZ, 8, 0.55, LR - 0.5, 0.52, y + 0.008); stone(0xf2d9c9); lotus(k, LX, LZ, 8, 0.42, 1.5, 0.3, y + 0.012, 0.5); stone(0xe9bd57); disc(k, LX, LZ, 0.001, 0.52, y + 0.016, 24);
  // patches where pipes were mended, inspection covers
  k.mat(L.concrete, 0xb7b4ad, { weather: 5, vary: 0.04 }); for (const r of [[-33.8, -77.5, -31.9, -76.3], [44.4, -77.4, 45.6, -76.2], [-61.6, -101.6, -60.2, -99.4], [27.2, -92.4, 29.6, -91.1], [40.4, -91, 41.6, -89.4], [-46.6, -128.6, -44.8, -127.5]] as R4[]) flat(k, r, y, 3);
  for (const [x, z] of [[-15.8, -76.8], [6.9, -76.75], [27, -76.8], [-43.6, -76.8], [-60.6, -90], [60.7, -98], [-20.6, -104], [12.6, -88.4], [-1.9, -113], [34.6, -119.8], [47.6, -91.6]]) { k.mat(L.concrete, 0x9d9a94, { weather: 4, vary: 0.03 }); flat(k, [x - 0.42, z - 0.42, x + 0.42, z + 0.42], y + 0.002, 3); k.mat(L.metal, 0x7a7d7c, { metal: 0.5, weather: 3 }); for (const e of [-1, 1]) { flat(k, [x - 0.42, z + e * 0.4 - 0.025, x + 0.42, z + e * 0.4 + 0.025], y + 0.005, 3); flat(k, [x + e * 0.4 - 0.025, z - 0.42, x + e * 0.4 + 0.025, z + 0.42], y + 0.005, 3); } }
  kerb(k, B.x0, B.z1, B.x1, B.z1); kerb(k, B.x0, B.z0, B.x1, B.z0); kerb(k, B.x0, B.z0, B.x0, B.z1); kerb(k, B.x1, B.z0, B.x1, B.z1);
  // the drain down the middle: long slabs in lantern street, a steel grating through the market
  k.mat(L.granite, 0xa5a29c, { weather: 4 }); for (let x = 20.4; x < 58; x += 0.92) k.box(0.9, 0.03, 0.36, -x, KERB - 0.002, -92, { b: 0.008 });
  for (const [z, a, b] of [[-92, 20, 59], [-84.25, 25.6, 56.4]]) { k.mat(L.concrete, 0xaeaba4, { weather: 5, vary: 0 }); flat(k, [a, z - 0.3, b, z + 0.3], y, 3); k.mat(L.louvre, 0x5d6163, { metal: 0.4, weather: 2, vary: 0 }); flat(k, [a, z - 0.19, b, z + 0.19], y + 0.004, 3, true); }
}

export function plaza(k: Kit, f: Kit, pl: Plants, sg: Signs) {
  const F = FOUNTAIN, r = rng(9);
  // parcel desk: counter, striped roof, a stack of parcels waiting
  k.push(POST.x, KERB, POST.z, POST.rot); k.mat(L.wood, 0xb98d62, { weather: 1 }); for (let i = 0; i < 12; i++) k.box(0.178, 0.86, 0.03, -0.99 + i * 0.18, 0.47, 0.34, { b: 0.006 }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.box(0.03, 0.86, 0.17, s * 1.07, 0.47, 0.24 - i * 0.18, { b: 0.006 });
  k.mat(L.wood, 0x7a5236, { weather: 1 }).box(2.34, 0.06, 0.62, 0, 0.93, 0.16, { b: 0.015 }); k.mat(L.plain, 0x2f6b66, { weather: 1 }); for (const x of [-1.06, 1.06]) for (const z of [0.36, -0.5]) k.box(0.075, z > 0 ? 2.25 : 2.6, 0.075, x, z > 0 ? 1.125 : 1.3, z, { b: 0.008 }); for (const z of [0.36, -0.5]) k.box(2.2, 0.08, 0.06, 0, z > 0 ? 2.22 : 2.56, z, { b: 0.008 });
  awning(k, 2.5, 0, 2.66, -0.62, 1.3, 0.46, 0xe0803a); k.mat(L.wood, 0x5a2c1e, { weather: 1 }).box(1.62, 0.4, 0.05, 0, 1.98, 0.42, { b: 0.012 }); sg.face(k, 1.52, 0.32, 0, 1.98, 0.448, 'Bưu Cục Pollan', 'Parcels', { bg: '#2f6b66', ink: '#fff6df', sub: '#f3cf78', line: '#e4d3ac' });
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, a: number, c: number) => { k.push(x, y + h / 2, z, a); k.mat(L.plain, c, { weather: 0, vary: 0.03 }).box(w, h, d, 0, 0, 0, { b: 0.01 }); k.mat(L.plain, 0xe9dcc0, { weather: 0, vary: 0 }).box(0.055, h + 0.004, d + 0.004, 0, 0, 0, { b: 0.003 }); k.pop(); };
  box(0.42, 0.26, 0.32, -0.7, 0.96, 0.12, 0.2, 0xc08d55); box(0.3, 0.2, 0.26, -0.66, 1.22, 0.12, -0.15, 0xcf9f68); box(0.34, 0.16, 0.26, 0.72, 0.96, 0.14, -0.3, 0xb98650); box(0.6, 0.44, 0.46, 1.55, 0, 0.1, 0.25, 0xc08d55); box(0.42, 0.3, 0.36, 1.52, 0.44, 0.08, -0.1, 0xcf9f68); box(0.5, 0.36, 0.4, 1.68, 0, -0.52, 0.6, 0xb98650);
  k.mat(L.plain, 0xe6c04a, { metal: 0.7, weather: 0, rough: 0.35 }).lathe([[0.001, 0], [0.056, 0], [0.05, 0.03], [0.02, 0.065], [0.001, 0.07]], 16, 0.16, 0.96, 0.26); k.pop();
  k.push(F.x, KERB, F.z); // fountain: wide lotus basin, two bowls
  k.mat(L.stone, 0xf2e8d6, { weather: 5, vary: 0.02 }); k.lathe([[3.1, 0], [3.1, 0.12], [2.98, 0.18], [2.94, 0.42], [3.08, 0.5], [3.1, 0.58], [2.62, 0.58], [2.6, 0.5], [2.6, 0.2]], 48);
  k.lathe([[0.62, 0.1], [0.55, 0.5], [0.34, 0.7], [0.26, 1.05], [0.36, 1.2], [1.05, 1.42], [1.3, 1.6], [1.32, 1.68], [1.2, 1.68], [0.9, 1.55], [0.3, 1.5]], 36); k.lathe([[0.2, 1.45], [0.15, 1.8], [0.13, 2.05], [0.2, 2.12], [0.56, 2.28], [0.68, 2.42], [0.69, 2.47], [0.6, 2.47], [0.1, 2.36], [0.08, 2.6], [0.13, 2.72], [0.08, 2.86], [0.001, 2.96]], 28);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832; k.box(0.5, 0.2, 0.04, Math.sin(a) * 2.99, 0.3, Math.cos(a) * 2.99, { r: [0, a, 0], b: 0.012 }); }
  k.pop();
  for (let i = pl.count(16); i--;) { const a = r() * 6.283, q = 1.5 + r() * 0.95, x = F.x + Math.sin(a) * q, z = F.z + Math.cos(a) * q, y = KERB + 0.485; for (let j = 0; j < 7; j++) { const b = j * 0.9; pl.leaf([x, y, z], [Math.cos(b), 0.05, Math.sin(b)], [0, 1, 0], 0.2, 0.18, 0x4f8a45, { droop: 0.1, fold: 0.05, sway: 0 }); } if (i % 3 === 0) { pl.blade([x, y - 0.05, z], [0.05, 1, 0], 0.26, 0.012, GREEN.stem, { bend: 0.05, seg: 1, sway: 0.03, tip: 0.8 }); pl.rose([x + 0.01, y + 0.2, z], [0.05, 1, 0], 0.09, i % 2 ? 0xf0a0b8 : 0xf8ece8, 0.03); } }
  // ring seat round the big tree
  const T = BIG_TREE; k.push(T.x, KERB, T.z); k.mat(L.stone, 0xeadfca, { weather: 6 }).lathe([[1.95, 0], [1.95, 0.36], [1.66, 0.36], [1.62, 0.1]], 40); k.mat(L.wood, 0xb07c4c, { weather: 2 }); for (let i = 0; i < 30; i++) { const a = (i / 30) * 6.2832; k.box(0.405, 0.05, 0.42, Math.sin(a) * 1.86, 0.4, Math.cos(a) * 1.86, { r: [0, a, 0], b: 0.01 }); } k.mat(L.dirt, 0xffffff, { weather: 0 }).lathe([[1.66, 0.3], [1.0, 0.36], [0.001, 0.4]], 24); k.pop();
  for (let i = pl.count(26); i--;) { const a = r() * 6.283, q = 1.0 + r() * 0.55; pl.hosta(T.x + Math.sin(a) * q, T.z + Math.cos(a) * q, 0.9, [0x5f8f45, 0x7fa85a, 0x4f7f3f][i % 3], KERB + 0.34); }
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3, q = 2.2 + (i % 3) * 0.75, h = 3.3 + ((i * 5) % 4) * 0.42; silkLantern(f, T.x + Math.sin(a) * q, h, T.z + Math.cos(a) * q, 0.17 + (i % 3) * 0.03, [0xd9402f, 0xf0b63a, 0x3f9a78, 0xe0723a, 0xd0496a][i % 5], 0.55, h + 1.1 + (i % 2) * 0.6); }
  // six-sided bandstand
  const S = BANDSTAND; k.push(S.x, KERB, S.z); k.mat(L.stone, 0xe9dfcc, { weather: 5 }).lathe([[3.34, 0], [3.34, 0.2], [3.3, 0.23], [2.9, 0.23], [2.9, 0.43], [2.86, 0.46], [0.001, 0.46]], 6); k.mat(L.deco, 0x3f7a78, { weather: 1, vary: 0 }); { const s = k.n; k.v(0, 0.468, 0, 0, 1, 0, 0, 0); for (let i = 0; i <= 6; i++) { const a = (i / 6) * 6.2832; k.v(Math.sin(a) * 2.5, 0.468, Math.cos(a) * 2.5, 0, 1, 0, Math.sin(a) * 2.5, Math.cos(a) * 2.5); } for (let i = 1; i <= 6; i++) k.tri(s, s + i, s + i + 1); }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.2832 + Math.PI / 6, x = Math.sin(a) * 2.55, z = Math.cos(a) * 2.55, b = a + Math.PI / 3, x2 = Math.sin(b) * 2.55, z2 = Math.cos(b) * 2.55; k.mat(L.paint, 0x8a3328, { weather: 2, vary: 0.03 }).cyl([x, 0.46, z], [x, 3.1, z], 0.1, 0.09, 12, false).lathe([[0.001, 0.46], [0.17, 0.46], [0.17, 0.58], [0.1, 0.66]], 12, x, 0, z);
    k.beam([x, 2.95, z], [x2, 2.95, z2], 0.11, 0.2, { b: 0.012 }); k.beam([x, 2.62, z], [x2, 2.62, z2], 0.06, 0.07, { b: 0.006 }); for (let j = 1; j < 9; j++) { const t = j / 9; k.beam([x + (x2 - x) * t, 2.62, z + (z2 - z) * t], [x + (x2 - x) * (t + (j % 2 ? 0.05 : -0.05)), 2.88, z + (z2 - z) * (t + (j % 2 ? 0.05 : -0.05))], 0.025, 0.03, { b: 0 }); }
    if (i !== 5 && i !== 2) { k.beam([x, 1.16, z], [x2, 1.16, z2], 0.08, 0.07, { b: 0.008 }); k.beam([x, 0.62, z], [x2, 0.62, z2], 0.05, 0.05, { b: 0 }); for (let j = 1; j < 10; j++) k.box(0.035, 0.52, 0.035, x + ((x2 - x) * j) / 10, 0.88, z + ((z2 - z) * j) / 10, { b: 0 }); }
    // each roof face
    const am = a + Math.PI / 6, ap = 3.2 * Math.cos(Math.PI / 6), wd = 3.2; k.push(0, 0, 0, am); const T2 = 0.62, SS = Math.hypot(1, T2); tiledSlope(k, [-wd / 2 - 0.05, 3.06, ap], [1, 0, 0], [0, T2 / SS, -1 / SS], wd + 0.1, ap * SS, { w: 0.22, ex: 0.27, colors: [0x3f6f5f, 0x4a7d6a, 0x356052, 0x568a74], moss: 4, keep: p => Math.abs(p[0]) < Math.max(0, p[2]) * 0.5774 + 0.04 }); k.mat(L.wood, 0xc9a47a, { weather: 0 }); k.ao = 0.6; k.sheet(1, 1, (u, v) => [(u - 0.5) * wd * (1 - v * 0.98), 3.02 + v * ap * T2, ap * (1 - v)], { two: true }); k.ao = 1; k.pop();
    ridge(k, [Math.sin(a) * 3.22, 3.12, Math.cos(a) * 3.22], [0, 3.12 + ap * T2, 0], 0.085); k.mat(L.tile, 0x3f6f5f, { weather: 3 }).tube([[Math.sin(a) * 3.1, 3.16, Math.cos(a) * 3.1], [Math.sin(a) * 3.45, 3.2, Math.cos(a) * 3.45], [Math.sin(a) * 3.62, 3.4, Math.cos(a) * 3.62]], t => 0.08 * (1 - t * 0.7), 6); silkLantern(f, Math.sin(a) * 2.8, 2.55, Math.cos(a) * 2.8, 0.16, i % 2 ? 0xd9402f : 0xf0b63a, 0.55, 3.05); }
  k.mat(L.tile, 0x3f6f5f, { weather: 3 }).lathe([[0.3, 4.72], [0.34, 4.84], [0.14, 4.98], [0.2, 5.12], [0.1, 5.3], [0.001, 5.62]], 14); k.pop();
}
/** Little warm bulbs on a sagging wire. */
export function lights(f: Kit, a: V3, b: V3, sag: number, gap: number, lanterns = 0) {
  const p = (t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t], l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.round(l / gap);
  f.mat(L.plain, 0x1f1d1a, { weather: 0 }).tube(Array.from({ length: 13 }, (_, i) => p(i / 12)), 0.009, 4);
  if (lanterns) for (let i = 1; i <= lanterns; i++) { const q = p(i / (lanterns + 1)); silkLantern(f, q[0], q[1] - 0.34, q[2], 0.2 + 0.05 * ((i * 7) % 3), [0xd9402f, 0xf0b63a, 0x3f9a78, 0xe0723a, 0x3f7fb0, 0xd0496a, 0xe9e0c8][(i * 3 + Math.abs(Math.round(a[0]))) % 7], 0.55, q[1]); }
  else for (let i = 1; i < n; i++) { const q = p(i / n); f.mat(L.plain, 0xffe2a8, { glow: 0.85, weather: 0, vary: 0 }).rock(0.036, 0.05, 0.036, q[0], q[1] - 0.06, q[2], { det: 0, rough: 0, sq: 0 }); }
}
export function market(k: Kit, f: Kit, pl: Plants) {
  const M = MARKET, w = M.x1 - M.x0, d = M.z1 - M.z0, cz = (M.z0 + M.z1) / 2; k.push((M.x0 + M.x1) / 2, KERB, cz);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const x = -w / 2 + 0.4 + (i * (w - 0.8)) / 5, z = s * (d / 2 - 0.2); k.mat(L.stone, 0xe2d6c2, { weather: 6 }).box(0.36, 0.5, 0.36, x, 0.25, z, { b: 0.02 }); k.mat(L.wood, 0x6f4a30, { weather: 3 }).box(0.2, 2.9, 0.2, x, 1.9, z, { b: 0.015 }); for (const e of [-1, 1]) k.beam([x, 2.6, z], [x + e * 0.7, 3.25, z], 0.08, 0.08); k.beam([x, 2.6, z], [x, 3.25, z - s * 0.8], 0.08, 0.08); }
  k.mat(L.wood, 0x6f4a30, { weather: 2 }); for (const s of [-1, 1]) k.box(w, 0.24, 0.16, 0, 3.36, s * (d / 2 - 0.2)); for (let i = 0; i < 6; i++) { const x = -w / 2 + 0.4 + (i * (w - 0.8)) / 5; k.box(0.14, 0.22, d - 0.3, x, 3.36, 0); k.beam([x, 3.4, 0], [x, 5.0, 0], 0.12, 0.12); for (const s of [-1, 1]) k.beam([x, 3.42, s * (d / 2 - 0.2)], [x, 5.35, 0], 0.12, 0.14); }
  const T = 0.48, S = Math.hypot(1, T), ov = 0.9; for (const s of [-1, 1]) { k.push(0, 0, 0, s > 0 ? 0 : Math.PI); tiledSlope(k, [-w / 2 - 0.6, 3.5 - ov * T, d / 2 + ov], [1, 0, 0], [0, T / S, -1 / S], w + 1.2, (d / 2 + ov) * S, { w: 0.3, ex: 0.38, moss: 5 }); k.mat(L.wood, 0xb98d62, { weather: 0 }); k.ao = 0.5; k.sheet(10, 3, (u, v) => [-w / 2 - 0.55 + (w + 1.1) * u, 3.44 - ov * T + v * (d / 2 + ov) * T, (d / 2 + ov) * (1 - v)], { two: true }); k.ao = 1; k.mat(L.wood, 0x6f4a30, { weather: 3 }); for (const e of [-1, 1]) k.beam([e * (w / 2 + 0.6), 3.5 - ov * T, d / 2 + ov + 0.03], [e * (w / 2 + 0.6), 3.5 + (d / 2) * T, 0], 0.05, 0.26, { b: 0.008 }); k.box(w + 1.2, 0.2, 0.04, 0, 3.48 - ov * T, d / 2 + ov - 0.02, { b: 0.006 }); k.pop(); }
  const ry = 3.62 + (d / 2) * T; ridge(k, [-w / 2 - 0.6, ry, 0], [w / 2 + 0.6, ry, 0], 0.16); for (const s of [-1, 1]) { k.push(s * (w / 2 + 0.1), 0, 0, (s * Math.PI) / 2); k.mat(L.wood, 0x8a6242, { weather: 3 }); for (let i = -9; i <= 9; i++) { const x = i * 0.42, y1 = ry - 0.2 - Math.abs(x) * T; if (y1 > 3.55) k.box(0.4, y1 - 3.45, 0.04, x, (y1 + 3.45) / 2, 0, { b: 0.005 }); } k.pop(); }
  k.pop(); STALLS.forEach((s, i) => { f.push(s.x, KERB, s.z, s.z < -84 ? Math.PI : 0); stall(f, pl, s.goods, i); f.pop(); });
  for (let i = 0; i < 5; i++) for (const z of [-86.4, -82.2]) { const x = 29 + i * 6; f.mat(L.metal, 0x2b2a28).cyl([x, 3.4, z], [x, 2.7, z], 0.008, 0.008, 4, false); f.mat(L.plain, 0xf6e2ba, { glow: 0.72, weather: 0 }).lathe([[0.03, 2.72], [0.2, 2.5], [0.16, 2.48], [0.001, 2.47]], 12, x, 0, z); }
}
export function beds(k: Kit, pl: Plants, zone: string) {
  const r = rng(77); for (const b of BEDS) if (b.zone === zone) {
    k.push(b.x, KERB, b.z); k.mat(L.stone, 0xe6dac6, { weather: 6 }); for (const s of [-1, 1]) { k.box(2 * b.hx, 0.42, 0.24, 0, 0.21, s * (b.hz - 0.12), { b: 0.02 }); k.box(0.24, 0.42, 2 * b.hz - 0.5, s * (b.hx - 0.12), 0.21, 0, { b: 0.02 }); } k.mat(L.dirt, 0xd9c9b8, { weather: 0 }).box(2 * b.hx - 0.4, 0.1, 2 * b.hz - 0.4, 0, 0.31, 0, { b: 0 }); k.pop();
    const y = KERB + 0.34, n = Math.round(b.hx * b.hz * 3.6); for (let i = 0; i < n; i++) { const x = b.x + (r() * 2 - 1) * (b.hx - 0.4), z = b.z + (r() * 2 - 1) * (b.hz - 0.35), t = r(), c = [0xd9307a, 0xe8603a, 0xf0c04a, 0xf6efe6, 0xc94a9a][Math.floor(r() * 5)];
      if (t < 0.4) { shrub(k, pl, x, y - 0.04, z, 0.38, 0.6, [GREEN.deep, GREEN.mid, 0x5f9040], 0.08, c); } else if (t < 0.65) pl.hosta(x, z, 1.5, r() < 0.5 ? 0x6fa84f : 0x4f8a45, y); else if (t < 0.8) bananaPlant(pl, x, y, z, 0.9 + r() * 0.5); else for (let j = pl.count(16); j--;) { const a = j * 2.4; pl.blade([x, y, z], [Math.cos(a) * 0.45, 1, Math.sin(a) * 0.45], pl.r(0.5, 0.95), 0.045, j % 3 ? 0x5f8f3f : 0xb0506a, { bend: 0.6, dir: [Math.cos(a), 0, Math.sin(a)], sway: 0.1 }); } }
  }
}
export function walls(k: Kit, pl: Plants, zone: string) {
  const r = rng(31); for (const [x0, z0, x1, z1] of WALLS) { if ((x0 < 0 ? 'west' : 'east') !== zone) continue; const l = Math.hypot(x1 - x0, z1 - z0), a = -Math.atan2(z1 - z0, x1 - x0);
    k.push((x0 + x1) / 2, KERB, (z0 + z1) / 2, a); k.mat(L.plaster, 0xeab65e, { weather: 7 }).box(l, 2.2, 0.26, 0, 1.1, 0, { uv: 'local', g: 'x', b: 0.01 }); k.mat(L.tile, 0x8d5a45, { weather: 7 }); const cap = k.detail > 0.9 ? 0.21 : 0.42; for (let x = -l / 2 + cap / 2; x < l / 2; x += cap) for (const s of [-1, 1]) k.box(cap - 0.02, 0.04, 0.3, x, 2.27, s * 0.12, { r: [s * 0.5, 0, 0], b: k.detail > 0.9 ? 0.008 : 0 }); k.pop();
    const nx = (z1 - z0) / l, nz = -(x1 - x0) / l; pl.climber(l * 110, 0, () => { const t = r() * l, h = 2.45 - Math.pow(r(), 1.6) * 1.5; const s = r() < 0.5 ? 1 : -1; return { p: [x0 + ((x1 - x0) * t) / l + nx * s * 0.14, KERB + h, z0 + ((z1 - z0) * t) / l + nz * s * 0.14], n: [nx * s, 0.3, nz * s] }; }, [GREEN.mid, GREEN.deep, 0x5f9040], [0], 0.085);
    for (let i = pl.count(l * 34); i--;) { const t = r() * l, h = 2.5 - Math.pow(r(), 1.5) * 1.2, s = r() < 0.5 ? 1 : -1; pl.flower([x0 + ((x1 - x0) * t) / l + nx * s * (0.2 + r() * 0.12), KERB + h, z0 + ((z1 - z0) * t) / l + nz * s * (0.2 + r() * 0.12)], [nx * s, 0.4, nz * s], 0.05, 3, Math.sin(t * 0.8) > 0 ? 0xd9307a : 0xe0559a, 0xf6f0d8, { cup: 0.5, sway: 0.08 }); } }
}
/** Bougainvillea spilling over a wall top or balcony, world space. */
export function bougain(pl: Plants, x: number, y: number, z: number, w: number, h: number, nz: number, c: number, seed: number) {
  const r = rng(seed), wob = (v: number) => Math.sin(v * 5.2 + seed) * 0.22 * w * Math.min(1, h / 2); pl.climber(w * h * 230, 0, () => { const u = r() * 2 - 1, v = Math.pow(r(), 0.8); return { p: [x + wob(v) + u * w * 0.62 * (0.3 + 0.7 * Math.abs(Math.sin(v * 3.6 + seed * 1.7))), y + v * h, z + nz * (0.05 + 0.2 * r())], n: [u * 0.3, 0.2, nz] }; }, [GREEN.mid, GREEN.deep, 0x5f9040], [0], 0.085);
  for (let i = pl.count(w * h * (pl.density < 1 ? 95 : 120)); i--;) { const u = r() * 2 - 1, v = Math.pow(r(), 0.55); pl.flower([x + wob(v) + u * w * 0.6 * (0.3 + 0.7 * Math.abs(Math.sin(v * 3.6 + seed * 1.7))), y + v * h, z + nz * (0.16 + 0.26 * r())], [u * 0.4 + r() * 0.6 - 0.3, r() * 1.1 - 0.2, nz], pl.density < 1 ? 0.065 : 0.036 + r() * 0.018, 3, r() < 0.8 ? c : 0xf07ab0, 0xf6f0d8, { cup: 0.75, sway: 0.1, wide: 1.15, eyeR: 0.13 }); }
}
export function seafront(k: Kit, f: Kit) {
  const P = PROM, r = rng(12); k.mat(L.concrete, 0xcfccc4, { weather: 3, vary: 0 }); flat(k, [P.x0, -141.6, P.x1, P.z1], KERB, 1.9); k.mat(L.concrete, 0xb9b6ae, { weather: 3, vary: 0 }); flat(k, [P.x0, -142.6, P.x1, -141.6], KERB, 2.5); k.mat(L.granite, 0xe9e2d4, { weather: 3, vary: 0 }); flat(k, [P.x0, P.z0, P.x1, -142.6], KERB); kerb(k, P.x0, P.z1, P.x1, P.z1);
  const gaps = [...STAIRS.map(x => [x - STAIR_W / 2, x + STAIR_W / 2]), [PIER.x - PIER.w / 2, PIER.x + PIER.w / 2]].sort((a, b) => a[0] - b[0]); let x0 = P.x0;
  for (const [a, b] of [...gaps, [P.x1, P.x1]]) { // sea wall with a turned balustrade
    const l = a - x0; if (l > 0.5) { const c = (x0 + a) / 2; k.mat(L.stone, 0xeee3d0, { weather: 5 }); k.box(l, 0.12, 0.36, c, KERB + 0.06, P.z0, { b: 0.02 }); k.box(l, 0.12, 0.34, c, KERB + 0.92, P.z0, { b: 0.03 }); const n = Math.round(l / 0.3); for (let i = 0; i < n; i++) { const x = x0 + ((i + 0.5) / n) * l; if (i % 12 === 0) k.box(0.32, 0.8, 0.3, x, KERB + 0.5, P.z0, { b: 0.015 }); else k.lathe([[0.075, 0.12], [0.05, 0.2], [0.095, 0.38], [0.045, 0.62], [0.08, 0.76], [0.08, 0.86]], 8, x, KERB, P.z0); } } x0 = b; }
  k.mat(L.rubble, 0xffffff, { weather: 7, vary: 0.02 }); { const n = 70, s = k.n; for (let i = 0; i <= n; i++) for (let j = 0; j <= 3; j++) { const x = P.x0 + ((P.x1 - P.x0) * i) / n, t = j / 3; k.v(x, KERB - 0.02 - 1.75 * t, P.z0 - 0.18 - 0.35 * t, 0, 0.18, -1, x, -1.75 * t, 1 - 0.35 * t); } for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const a = s + i * 4 + j; k.quad(a, a + 4, a + 5, a + 1); } }
  k.mat(L.stone, 0xe6dac6, { weather: 5 }).box(P.x1 - P.x0, 0.14, 0.4, 0, KERB - 0.06, P.z0 - 0.08, { b: 0.03 });
  for (const s of STAIRS) { const n = 7; for (let i = 1; i <= n; i++) { k.mat(L.stone, 0xe9dcc6, { weather: 4 }).box(STAIR_W, 0.9, STAIR_RUN / n + 0.03, s, KERB - i * 0.158 - 0.45, P.z0 - (i - 0.5) * (STAIR_RUN / n), { b: 0.02 }); } for (const q of [-1, 1]) { const x = s + q * (STAIR_W / 2 + 0.12); k.mat(L.stone, 0xeee3d0, { weather: 5 }).beam([x, KERB + 0.4, P.z0], [x, -0.72, P.z0 - STAIR_RUN], 0.26, 0.9, { b: 0.03 }); k.box(0.42, 1.2, 0.42, x, -0.75, P.z0 - STAIR_RUN - 0.1, { b: 0.03 }); k.rock(0.2, 0.2, 0.2, x, 0.04, P.z0 - STAIR_RUN - 0.1, { det: 2, rough: 0, sq: 0 }); } }
  // pier
  const Q = PIER, H = Q.head, y = Q.y; const planks = (cx: number, w: number, za: number, zb: number) => { const n = Math.round((za - zb) / (k.detail < 0.6 ? 0.5 : 0.24)); for (let i = 0; i < n; i++) { k.mat(L.wood, [0xc9b08e, 0xb99f7c, 0xd6c0a0][Math.floor(r() * 3)], { weather: 3, vary: 0.1 }).box(w, 0.055, (za - zb) / n - 0.018, cx, y - 0.028, za - ((i + 0.5) * (za - zb)) / n, { b: 0.007 }); } };
  planks(Q.x, Q.w, Q.z0, Q.z1); planks(H === Q.head ? Q.x : 0, H.w, H.z0, H.z1); k.mat(L.wood, 0x8a7358, { weather: 5 }); for (const s of [-1, 1]) k.box(0.16, 0.24, Q.z0 - H.z1, Q.x + s * 1.35, y - 0.18, (Q.z0 + H.z1) / 2);
  for (let z = -147; z > -205; z -= 4.6) for (const s of z < H.z0 ? [-5, -1.5, 1.5, 5] : [-1.5, 1.5]) { k.mat(L.wood, 0x6f5c46, { weather: 7 }).cyl([Q.x + s, -9, z], [Q.x + s * 0.98, y - 0.08, z], 0.15, 0.13, 10, false); if (s === 1.5) k.beam([Q.x - 1.5, y - 0.4, z], [Q.x + 1.5, y - 0.4, z], 0.14, 0.2); }
  const rail = (ax: number, az: number, bx: number, bz: number) => { const l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / 2.3)); for (let i = 0; i <= n; i++) { const t = i / n; k.mat(L.wood, 0xa88c68, { weather: 4 }).box(0.11, 1.05, 0.11, ax + (bx - ax) * t, y + 0.5, az + (bz - az) * t, { b: 0.012 }); } k.beam([ax, y + 1.04, az], [bx, y + 1.04, bz], 0.13, 0.06); f.mat(L.plain, 0xd9c79f, { weather: 0 }); for (const h of [0.4, 0.72]) for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, q = (t: number): V3 => [ax + (bx - ax) * t, y + h - 0.05 * Math.sin(((t - a) / (b - a)) * 3.1416), az + (bz - az) * t]; f.tube([q(a), q((a + b) / 2), q(b)], 0.017, 5); } };
  for (const s of [-1, 1]) { rail(Q.x + s * (Q.w / 2 - 0.05), Q.z0 + 0.1, Q.x + s * (Q.w / 2 - 0.05), H.z0); rail(Q.x + s * (Q.w / 2 - 0.05), H.z0, Q.x + s * (H.w / 2 - 0.06), H.z0); rail(Q.x + s * (H.w / 2 - 0.06), H.z0, Q.x + s * (H.w / 2 - 0.06), H.z1); } rail(Q.x - H.w / 2, H.z1 + 0.06, Q.x + H.w / 2, H.z1 + 0.06);
  // thatched shelter at the end
  k.push(Q.x, y, (H.z0 + H.z1) / 2); for (const a of [-2.4, 2.4]) for (const b of [-2.2, 2.2]) k.mat(L.wood, 0x9a7a58, { weather: 3 }).cyl([a, 0, b], [a, 2.7, b], 0.09, 0.08, 10, false);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { k.push(0, 0, 0, (i * Math.PI) / 2); const y0 = 2.45 + j * 0.52, r0 = 3.5 - j * 0.82, r1 = r0 - 1.05; k.mat(L.thatch, [0xe6cf9a, 0xd6bd86, 0xc9ae78][j % 3], { weather: 2, vary: 0.06 }).sheet(14, 2, (u, v) => { const q = r0 + (r1 - r0) * v; return [(u - 0.5) * 2 * q, y0 + v * 0.72 - (v === 0 ? 0.06 * Math.abs(Math.sin(u * 40)) : 0), q]; }, { two: true }); k.pop(); }
  for (const s of [-1, 1]) { k.mat(L.wood, 0xb98d5e, { weather: 2 }).box(0.45, 0.06, 3.6, s * 2.4, 0.46, 0); for (const z of [-1.5, 1.5]) k.box(0.4, 0.44, 0.08, s * 2.4, 0.22, z); } silkLantern(f, 0, 2.5, 0, 0.26, 0xf0b63a, 0.6, 3.6); k.pop();
  for (let z = -150; z > -194; z -= 11) for (const s of [-1, 1]) silkLantern(f, Q.x + s * 1.62, y + 1.42, z, 0.15, s > 0 ? 0xd9402f : 0xf0b63a, 0.55, y + 1.62);
  // rocks where the beach ends
  for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { const z = -142 - r() * 46, x = s * (72.6 + r() * 7), q = 0.6 + r() * 1.5; k.mat(L.stone, [0xb9ae9c, 0xa89c88, 0xcabfa9][i % 3], { weather: 6 }).rock(q * 1.2, q * 0.8, q, x, -1.4 + r() * 0.5 - (z < -164 ? 0.8 : 0), z, { det: 2, rough: 0.32, sq: 0.4 }); }
}
/** Two big painted doors that close the town gate. Drawn round the middle of the gate. */
function gateDoors(k: Kit) {
  const W = 3.12, top = (t: number) => 2.25 + 0.55 * Math.sin(t * 1.5708); // rises toward the middle
  for (const s of [-1, 1]) {
    const X = (t: number) => s * (0.03 + W * (1 - t)); // t: 0 at the post, 1 at the middle
    k.mat(L.paint, 0x2f6b66, { weather: 1, vary: 0.05 });
    const n = 11; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; k.box(W / n - 0.012, top(t) - 0.1, 0.05, X(t), 0.1 + (top(t) - 0.1) / 2, 0, { b: 0.006 }); }
    k.mat(L.paint, 0x27595a, { weather: 1 });
    for (const z of [-1, 1]) {
      for (const y of [0.34, 1.75]) k.box(W - 0.02, 0.17, 0.05, X(0.5), y, z * 0.05, { b: 0.01 });
      for (const t of [0.028, 0.972]) k.box(0.16, top(t) - 0.12, 0.055, X(t), 0.1 + (top(t) - 0.12) / 2, z * 0.052, { b: 0.01 });
      k.beam([X(0.05), 0.42, z * 0.05], [X(0.95), 1.68, z * 0.05], 0.05, 0.14, { b: 0.008 });
    }
    k.mat(L.metal, 0x3b3a38, { metal: 0.7, weather: 3, rough: 0.6 });
    for (const z of [-1, 1]) { for (const y of [0.34, 1.75]) k.box(1.0, 0.06, 0.014, X(0.16), y, z * 0.082, { b: 0.004 }); k.tube(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 6.2832; return [X(0.93) + Math.cos(a) * 0.075, 1.12 + Math.sin(a) * 0.075, z * 0.1] as [number, number, number]; }), 0.011, 6); }
  }
}
export function entrance(k: Kit, f: Kit, pl: Plants, sg: Signs) {
  const G = TOWN_GATE; k.push(G.x, 0, G.z); for (const s of [-1, 1]) {
    k.push(s * 3.55, 0, 0); k.mat(L.stone, 0xe2d6c0, { weather: 7 }).box(1.0, 0.6, 1.0, 0, 0.28, 0, { b: 0.03 }); k.mat(L.plaster, 0xe6ac48, { weather: 6, vary: 0.02 }).box(0.76, 4.0, 0.76, 0, 2.5, 0, { uv: 'local', b: 0.02 }); k.mat(L.plaster, 0xf4ead4, { weather: 4 }); for (const [y, w] of [[0.66, 0.94], [3.5, 0.9], [4.45, 1.0]]) k.box(w, 0.14, w, 0, y, 0, { b: 0.025 }); for (const z of [-1, 1]) k.box(0.44, 2.3, 0.04, 0, 2.05, z * 0.385, { b: 0.01 });
    k.mat(L.tile, 0x8d5a45, { weather: 6 }); k.box(1.35, 0.1, 1.35, 0, 4.58, 0, { b: 0.02 }); k.box(1.25, 0.5, 1.25, 0, 4.88, 0, { top: [0.12, 0.12] }); k.lathe([[0.12, 5.05], [0.16, 5.16], [0.06, 5.26], [0.1, 5.36], [0.001, 5.56]], 12); k.pop(); silkLantern(f, s * 2.7, 3.15, 0.55, 0.24, 0xd9402f, 0.55, 3.75); silkLantern(f, s * 2.7, 3.15, -0.55, 0.24, 0xf0b63a, 0.55, 3.75); }
  k.mat(L.wood, 0x6b2f22, { weather: 3 }); k.box(6.5, 0.26, 0.34, 0, 3.92, 0); k.box(6.5, 0.2, 0.3, 0, 4.92, 0); for (let i = -9; i <= 9; i++) k.box(0.07, 0.8, 0.08, i * 0.34, 4.42, 0, { b: 0 });
  const T = 0.6, S = Math.hypot(1, T); for (const s of [0, Math.PI]) { k.push(0, 0, 0, s); tiledSlope(k, [-3.6, 5.02, 1.0], [1, 0, 0], [0, T / S, -1 / S], 7.2, 1.0 * S, { w: 0.2, ex: 0.24, colors: [0x8d5a45, 0x7a4c3c, 0x9a6650], moss: 6 }); k.mat(L.wood, 0x8a5a3c, { weather: 1 }); k.ao = 0.6; k.sheet(6, 1, (u, v) => [-3.6 + 7.2 * u, 5.56 - v * 0.6, v * 1.0], { two: true }); k.ao = 1; k.mat(L.wood, 0x6b2f22, { weather: 2 }); for (let i = -9; i <= 9; i++) k.beam([i * 0.38, 5.5, 0.03], [i * 0.38, 4.93, 0.97], 0.06, 0.09, { b: 0 }); k.box(7.2, 0.1, 0.07, 0, 4.92, 0.95, { b: 0.01 }); k.mat(L.wood, 0x4a2a1e, { weather: 1 }).box(3.9, 0.86, 0.08, 0, 4.42, 0.2, { b: 0.02 }); sg.face(k, 3.7, 0.72, 0, 4.42, 0.245, s && GARDEN ? 'Vườn Cỏ' : 'Thị trấn Pollan', s ? (GARDEN ? 'Gardens and countryside' : 'The town by the sea') : 'Welcome to town', { bg: '#7d2f22', ink: '#f6d27c', sub: '#f3e3c0', line: '#d9a850' }); k.pop(); } ridge(k, [-3.7, 5.72, 0], [3.7, 5.72, 0], 0.12); for (const s of [-1, 1]) k.mat(L.tile, 0x7a4c3c, { weather: 4 }).tube([[s * 3.5, 5.74, 0], [s * 3.9, 5.84, 0], [s * 4.15, 6.14, 0]], t => 0.11 * (1 - 0.75 * t), 7);
  if (!GARDEN && !ISLAND.on) gateDoors(k);
  k.pop(); const r = rng(5), fences = ISLAND.on ? [] : LANE_FENCES; for (const F of fences) for (let i = 0; i + 1 < F.length; i++) rusticFence(k, F[i], F[i + 1], r);
  for (const s of [-1, 1]) { stoneWall(k, [s * 4.1, -56.6], [s * 73.4, -56.6], 1.15); for (const [a, b] of ISLAND.on ? HEDGE_GAPS : [[-56.6, -141.5]]) stoneWall(k, [s * 73.4, a], [s * 73.4, b], 1.15); if (ISLAND.on) for (const z of HEDGE_GAPS.flat().slice(1)) pier(k, s * 73.4, z, 1.3, 0.56, false); bougain(pl, s * 6.4, 0.5, -56.9, 3.6, 1.6, -1, 0xd9307a, 40 + s); bougain(pl, s * 6.4, 0.6, -56.3, 3.6, 1.5, 1, 0xd9307a, 44 + s); }
  // flowers and long grass along the lane
  const g = pl.ground; for (const F of fences) for (let i = 0; i + 1 < F.length; i++) { const [ax, az] = F[i], [bx, bz] = F[i + 1], l = Math.hypot(bx - ax, bz - az); for (let t = 0; t < l; t += 0.36 + r() * 0.3) { const x = ax + ((bx - ax) * t) / l + (r() - 0.5) * 1.1, z = az + ((bz - az) * t) / l + (r() - 0.5) * 0.7; if (z > -10.3) continue; const y = g(x, z); if (r() < 0.14) pl.daisies(x, z, 1.1, [0xf6f3e8, 0xf0c84a, 0xe88fb0][Math.floor(r() * 3)], 0xe0a821, y); else pl.tuft(x, z, 0.4 + r() * 0.5, 16, [GREEN.mid, GREEN.fresh, GREEN.olive, 0x9aa84f], { y, wid: 0.016, spread: 0.2, tilt: 0.5, sway: 0.3 }); } }
}
/** Gardens round the four houses on the green. */
export function garden(k: Kit, pl: Plants, b: Building) {
  const r = rng(63 + b.seed); {
    k.mat(L.concrete, 0xcfccc4, { weather: 4, vary: 0 }); flat(k, [b.x - 1, -66.6, b.x + 1, b.z - 1.9], 0.05); // front path: house faces north
    for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) { const x = b.x + s * ((b.id === 'villa4' ? 2.6 : 1.7) + i * 0.75), z = -66.1; if (b.id !== 'villa1') shrub(k, pl, x, -0.04, z, 0.46, 0.85, [GREEN.deep, GREEN.mid, 0x5f9040], 0.085, i % 2 ? [0xd9307a, 0xe8603a, 0xf0c04a, 0xf6efe6][(b.seed + i) % 4] : 0); } for (const [o, z, h] of [[1.1, 0.4 + r(), 1.6], [1.7, 1.6, 1.3]]) if (!paved(b.x + s * (b.w / 2 + o), b.z + z, 0.6)) bananaPlant(pl, b.x + s * (b.w / 2 + o), 0, b.z + z, h); bougain(pl, b.x + s * b.w * 0.42, 0.2, b.z + 0.02, 1.0, 3.6, -1, [0xd9307a, 0xe0559a][b.seed % 2], b.seed + s); }
  }
}
