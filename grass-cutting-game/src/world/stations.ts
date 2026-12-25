import { STATIONS } from '../core/layout.ts';
import type { Kit, V3 } from './kit.ts';
import type { Plants } from './plants.ts';
import { L } from './bake.ts';
import { lantern, tiledSlope } from './joinery.ts';

type P2 = [number, number];
const SHAKE = [0x9a8a76, 0x8b7a66, 0xa89a88, 0x7d6d5b, 0x948978, 0xb0a08a];
const OAK = 0xa08565, STEEL = 0xb9bdbc, IRON = 0x2c2b28;
const circle = (r: number, n = 28, cx = 0, cy = 0): P2[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.2832; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const rev = (p: P2[]) => [...p].reverse();

export function wheel(k: Kit, x: number, y: number, z: number, r: number, w: number, hub = 0xb0392b, tread = true) {
  k.push(x, y, z, 0, 0, Math.PI / 2); const t = w / 2, i = r * 0.62;
  k.mat(L.plain, 0x2b2a28, { rough: 1.1, weather: 4 }).lathe([[i, -t * 0.7], [r * 0.86, -t], [r * 0.97, -t * 0.72], [r, -t * 0.3], [r, t * 0.3], [r * 0.97, t * 0.72], [r * 0.86, t], [i, t * 0.7]], 26);
  if (tread) for (let j = 0; j < 22; j++) { const a = (j / 22) * 6.2832; k.box(0.018, w * 0.8, 0.035, Math.cos(a) * r, 0, -Math.sin(a) * r, { r: [0, a, 0], b: 0.003 }); }
  k.mat(L.metal, hub, { metal: 0.1, weather: 3, rough: 0.8 });
  for (const s of [-1, 1]) k.lathe(s > 0 ? [[i * 1.02, t * 0.72], [i * 0.9, t * 0.8], [i * 0.82, t * 0.35], [i * 0.4, t * 0.3], [i * 0.36, t * 0.9], [0.001, t * 0.95]] : [[0.001, -t * 0.95], [i * 0.36, -t * 0.9], [i * 0.4, -t * 0.3], [i * 0.82, -t * 0.35], [i * 0.9, -t * 0.8], [i * 1.02, -t * 0.72]], 22);
  k.pop();
}
function board(k: Kit, x: number, y: number, z: number, w: number, h: number, d: number, c: number, r?: V3) { k.mat(L.wood, c, { weather: 4, vary: 0.13 }).box(w, h, d, x, y, z, { b: 0.007, r }); }

export function sellStation(k: Kit, pl: Plants) {
  const S = STATIONS.sell; k.push(S.x, 0, S.z, Math.PI); const px = 1.95, pz = 1.02, e = 2.38, t = 0.62, rh = pz + 0.42, q = Math.hypot(1, t), ry = e + 0.14 + rh * t - 0.42 * t;
  k.aoFn = (x, y, z) => { const u = S.x - x, w = S.z - z; return Math.abs(u) < 2.5 && w < 1.5 && w > -1.5 ? 0.5 + 0.5 * Math.min(1, Math.max(0, (w + 1.3) / 2.6)) * (y > 2.3 ? 0.7 : 1) : 1; };
  // plank deck
  for (let i = 0; i < 22; i++) board(k, -2.05 + (i + 0.5) * 0.1864, 0.055, 0, 0.18, 0.05, 2.3, 0x9c8a72);
  for (const z of [-1.1, 1.1]) board(k, 0, 0.03, z, 4.2, 0.08, 0.1, 0x7e6d59);
  // frame
  for (const x of [-px, px]) for (const z of [-pz, pz]) {
    k.mat(L.metal, IRON, { metal: 0.6 }).box(0.2, 0.16, 0.2, x, 0.12, z, { b: 0.006 }); board(k, x, 0.1 + e / 2, z, 0.15, e, 0.15, OAK);
    for (const [dx, dz] of [[Math.sign(-x), 0], [0, Math.sign(-z)]]) { const L0 = dx ? 0.62 : 0.5; k.mat(L.wood, OAK, { weather: 3 }).beam([x + dx * 0.03, e - L0, z + dz * 0.03], [x + dx * L0, e - 0.02, z + dz * L0], 0.09, 0.1, { b: 0.01 }); }
  }
  for (const z of [-pz, pz]) board(k, 0, e + 0.07, z, 4.5, 0.17, 0.14, OAK); for (const x of [-px, 0, px]) board(k, x, e + 0.02, 0, 0.12, 0.15, pz * 2 + 0.3, OAK);
  for (let i = 0; i < 7; i++) { const x = -2.1 + i * 0.7; for (const s of [-1, 1]) k.mat(L.wood, 0xb49a78, { weather: 1 }).beam([x, ry - 0.02, 0], [x, ry - 0.02 - (rh - 0.03) * t, s * (rh - 0.03)], 0.055, 0.1); }
  k.mat(L.wood, 0x9d8767, { weather: 1 }); k.ao = 0.6; for (const s of [-1, 1]) k.sheet(8, 3, (u, v) => [-2.3 + 4.6 * u, ry + 0.035 - v * rh * t, s * v * rh], { two: true }); k.ao = 1;
  tiledSlope(k, [-2.33, ry + 0.06 - rh * t, rh], [1, 0, 0], [0, t / q, -1 / q], 4.66, rh * q, { w: 0.2, ex: 0.24, colors: SHAKE, moss: 7 }); tiledSlope(k, [2.33, ry + 0.06 - rh * t, -rh], [-1, 0, 0], [0, t / q, 1 / q], 4.66, rh * q, { w: 0.2, ex: 0.24, colors: SHAKE, moss: 7 });
  for (const s of [-1, 1]) k.mat(L.wood, 0x8f7e69, { weather: 6 }).box(4.7, 0.03, 0.2, 0, ry + 0.085, s * 0.085, { r: [s * 0.55, 0, 0] });
  for (const x of [-2.32, 2.32]) for (const s of [-1, 1]) k.mat(L.wood, OAK, { weather: 3 }).beam([x, ry + 0.03, 0], [x, ry + 0.03 - rh * t, s * rh], 0.04, 0.16);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) board(k, s * 2.3 * 0 + s * px, e + 0.24 + i * 0.13, 0, 0.03, 0.125, Math.max(0.2, (rh - 0.18 - (i * 0.13 + 0.42) / t) * 2 + 0.55), 0xab9474);
  // back boarding
  for (let i = 0; i < 6; i++) board(k, 0, 0.22 + i * 0.2, -pz - 0.06, 3.8, 0.185, 0.03, 0xa8937a); for (const x of [-0.95, 0.95]) board(k, x, 0.7, -pz - 0.02, 0.09, 1.25, 0.06, OAK);
  trailer(k, pl, S, 0.55, -0.12);
  scale(k, -1.28, 0.32);
  sign(k, 0, 2.62, rh + 0.03);
  // sacks of clippings, fork and rake
  for (const [x, z, h, a] of [[-1.62, -0.6, 0.62, 0.3], [-1.05, -0.72, 0.56, 1.7]] as const) sack(k, x, z, h, a);
  k.push(-1.76, 0.08, 0.88, 0, -0.1, 0.05); fork(k); k.pop(); k.push(1.76, 0.08, 1.16, 0.4, -0.16, -0.02); rake(k); k.pop();
  k.mat(L.metal, IRON, { metal: 0.6 }).cyl([px, 2.12, pz + 0.07], [px, 2.12, pz + 0.26], 0.012); lantern(k, px, 1.78, pz + 0.24, 1);
  // clippings trodden into the boards and the gravel in front
  k.mat(L.clip, 0xffffff, { weather: 0, vary: 0.05 });
  for (const [x, z, r] of [[0.2, 0.85, 0.42], [1.35, 0.75, 0.34], [-0.45, 1.5, 0.3], [0.9, 1.45, 0.26]]) k.sheet(10, 4, (u, v) => { const a = u * 6.2832, w = v * r * (1 + 0.25 * Math.sin(a * 3 + x * 9) + 0.15 * Math.sin(a * 7)); return [x + Math.cos(a) * w, (z < 1.2 ? 0.08 : 0.0) + 0.045 * (1 - v * v) + 0.002, z - Math.sin(a) * w]; }, { plan: true });
  k.aoFn = null; k.pop();
}

function trailer(k: Kit, pl: Plants, S: { x: number; z: number }, cx: number, cz: number) {
  k.push(cx, 0.08, cz); const G = 0x5d7f5a, y0 = 0.5, y1 = 1.2, a = [0.92, 0.5], b = [1.12, 0.68];
  k.mat(L.metal, G, { metal: 0.12, weather: 4, rough: 1.05, vary: 0.02 });
  const C = (s: number, u: number, top: boolean): V3 => { const w = top ? b : a; return [s * w[0], top ? y1 : y0, u * w[1]]; };
  const pan = (p: V3, q: V3, r: V3, s: V3) => k.sheet(6, 4, (u, v) => [0, 1, 2].map(i => (p[i] * (1 - u) + q[i] * u) * (1 - v) + (s[i] * (1 - u) + r[i] * u) * v) as V3, { two: true, thick: 0.012 });
  pan(C(-1, 1, false), C(1, 1, false), C(1, 1, true), C(-1, 1, true)); pan(C(1, -1, false), C(-1, -1, false), C(-1, -1, true), C(1, -1, true));
  pan(C(1, 1, false), C(1, -1, false), C(1, -1, true), C(1, 1, true)); pan(C(-1, -1, false), C(-1, 1, false), C(-1, 1, true), C(-1, -1, true));
  k.sheet(2, 2, (u, v) => [(-1 + 2 * u) * a[0], y0, (1 - 2 * v) * a[1]], { two: true });
  // rolled rim, ribs, chassis
  const rim: V3[] = [[-b[0], y1, b[1]], [b[0], y1, b[1]], [b[0], y1, -b[1]], [-b[0], y1, -b[1]]]; for (let i = 0; i < 4; i++) k.cyl(rim[i], rim[(i + 1) % 4], 0.026, 0.026, 8);
  for (let i = 0; i < 5; i++) { const u = -0.8 + i * 0.4; for (const s of [-1, 1]) k.beam([u * a[0], y0, s * (a[1] + 0.012)], [u * b[0], y1 - 0.02, s * (b[1] + 0.012)], 0.05, 0.03, { b: 0.008 }); }
  for (const s of [-1, 1]) for (const u of [-0.45, 0.45]) k.beam([s * (a[0] + 0.012), y0, u * a[1]], [s * (b[0] + 0.012), y1 - 0.02, u * b[1]], 0.03, 0.05, { b: 0.008 });
  k.mat(L.metal, IRON, { metal: 0.5 }); for (const z of [-0.36, 0.36]) k.box(2.0, 0.09, 0.06, 0, y0 - 0.05, z); for (const x of [-0.8, 0, 0.8]) k.box(0.06, 0.07, 0.8, x, y0 - 0.06, 0); k.cyl([0.1, 0.3, -0.72], [0.1, 0.3, 0.72], 0.028); k.box(0.1, 0.2, 0.1, 0.1, 0.38, 0.36); k.box(0.1, 0.2, 0.1, 0.1, 0.38, -0.36);
  k.cyl([-0.7, y0 - 0.02, 0.45], [-0.7, 0, 0.45], 0.025); k.box(0.14, 0.015, 0.14, -0.7, 0.008, 0.45);
  for (const s of [-1, 1]) { k.push(0.1, 0.3, s * 0.74, Math.PI / 2); wheel(k, 0, 0, 0, 0.3, 0.17, 0xd9b24a); k.pop(); }
  k.mat(L.clip, 0xffffff, { weather: 0, vary: 0.02 });
  const hump = (x: number, z: number) => { const q = Math.max(Math.abs(x) / 1.07, Math.abs(z) / 0.63); return y1 - 0.07 + 0.34 * Math.pow(Math.max(0, 1 - q * q), 0.75) * (1 + 0.16 * Math.sin(x * 5 + 1) * Math.cos(z * 6)) + 0.02 * Math.sin(x * 17 + z * 13); };
  k.sheet(26, 16, (u, v) => { const x = (u * 2 - 1) * 1.07, z = (1 - v * 2) * 0.63; return [x, hump(x, z), z]; }, { plan: true });
  const cols = [0x7f9f45, 0x6b8a35, 0x94ab55, 0xb3ab62, 0x5b7a30];
  for (let i = pl.count(520); i--;) { const x = pl.r(-1.05, 1.05), z = pl.r(-0.62, 0.62), an = pl.rnd() * 6.283; pl.blade([S.x - cx - x, 0.08 + hump(x, z) - 0.01, S.z - cz - z], [Math.cos(an), pl.r(0.05, 0.6), Math.sin(an)], pl.r(0.06, 0.16), 0.007, cols[Math.floor(pl.rnd() * 5)], { bend: 0.5, seg: 2, sway: 0.02 }); }
  for (let i = pl.count(60); i--;) { const x = pl.r(-1.1, 1.1); pl.blade([S.x - cx - x, 0.08 + y1 + 0.02, S.z - cz - 0.68], [pl.r(-0.6, 0.6), -0.5, -0.6], pl.r(0.08, 0.2), 0.007, cols[Math.floor(pl.rnd() * 5)], { bend: 0.2, seg: 2, sway: 0.03 }); }
  k.pop();
}

function scale(k: Kit, x: number, z: number) {
  k.push(x, 0.08, z); k.mat(L.metal, 0x3f5a68, { metal: 0.15, weather: 3 }); k.box(0.98, 0.1, 0.86, 0, 0.05, 0, { b: 0.015 });
  k.mat(L.metal, STEEL, { metal: 0.75, weather: 3, rough: 0.9 }).box(0.92, 0.022, 0.8, 0, 0.115, 0, { b: 0.006 });
  for (let i = 0; i < 10; i++) for (let j = 0; j < 8; j++) k.box(0.05, 0.006, 0.013, -0.4 + i * 0.089, 0.128, -0.34 + j * 0.097, { r: [0, (i + j) % 2 ? 0.78 : -0.78, 0], b: 0.002 });
  k.mat(L.metal, 0x3f5a68, { metal: 0.15, weather: 2 }); k.box(0.12, 1.12, 0.1, 0, 0.66, -0.42, { b: 0.02 }); k.box(0.3, 0.06, 0.22, 0, 0.14, -0.42, { b: 0.012 });
  k.push(0, 1.4, -0.42, 0, -0.12); k.push(0, 0, 0, 0, Math.PI / 2); k.lathe([[0.001, -0.08], [0.25, -0.08], [0.28, -0.05], [0.28, 0.05], [0.262, 0.075], [0.245, 0.062]], 34); k.mat(L.plain, 0xf4efe0, { weather: 0, rough: 0.7 }).lathe([[0.25, 0.058], [0.001, 0.058]], 34); k.pop();
  k.mat(L.plain, 0x23221f, { weather: 0 }); for (let i = 0; i < 25; i++) { const a = -2.3 + (i / 24) * 4.6, r = i % 4 ? 0.215 : 0.205; k.box(0.006, i % 4 ? 0.02 : 0.045, 0.003, Math.sin(a) * r, Math.cos(a) * r, 0.061, { r: [0, 0, -a], b: 0 }); }
  k.mat(L.plain, 0x6fa34a, { weather: 0 }); for (let i = 0; i < 9; i++) { const a = -0.1 + i * 0.2; k.box(0.034, 0.014, 0.002, Math.sin(a) * 0.17, Math.cos(a) * 0.17, 0.0605, { r: [0, 0, -a], b: 0 }); }
  k.mat(L.plain, 0xc0392b, { weather: 0 }); k.push(0, 0, 0.066); k.poly([[-0.012, -0.05], [0.012, -0.05], [0.002, 0.19], [-0.002, 0.19]].map(([a, b]) => { const t = 0.75; return [a * Math.cos(t) - b * Math.sin(t), a * Math.sin(t) + b * Math.cos(t)] as P2; }), 0.004, { b: 0, back: false }); k.pop(); k.rock(0.018, 0.018, 0.012, 0, 0, 0.066, { det: 1, rough: 0, sq: 0 });
  k.pop(); k.pop();
}

/** A coin with a leaf struck on it, on an oval board. */
function sign(k: Kit, x: number, y: number, z: number) {
  k.push(x, y, z); k.mat(L.metal, IRON, { metal: 0.6 }); for (const s of [-1, 1]) { k.cyl([s * 0.38, -0.44, -0.05], [s * 0.38, 0.1, -0.02], 0.014, 0.014, 6); k.cyl([s * 0.38, 0.08, -0.02], [s * 0.38, -0.02, -0.55], 0.01, 0.01, 6); }
  k.mat(L.wood, 0x8d7355, { weather: 2 }); const oval = (a: number, b: number): P2[] => circle(1, 40).map(([p, q]) => [p * a, q * b]);
  k.poly(oval(0.72, 0.34), 0.05, { b: 0.012 }); k.mat(L.plain, 0x2f6a42, { weather: 1, vary: 0, rough: 0.7 }).poly(oval(0.665, 0.292), 0.064, { b: 0.004 });
  k.mat(L.plain, 0xf0e0ae, { weather: 1, vary: 0, rough: 0.7 }).poly(oval(0.69, 0.312), 0.058, { b: 0.003 });
  for (const f of [0, Math.PI]) {
    k.push(0, 0, 0, f);
    // coins stacked left and right, the big one in the middle
    k.push(0, 0, 0.032); k.mat(L.plain, 0xe6b94e, { metal: 0.45, weather: 0, rough: 0.42, vary: 0.02 }); k.push(0, 0, 0.01, 0, Math.PI / 2); k.lathe([[0.235, -0.01], [0.238, 0.012], [0.228, 0.022], [0.205, 0.022], [0.198, 0.012], [0.001, 0.012]], 40); k.pop();
    const leaf: P2[] = []; for (let i = 0; i <= 12; i++) { const t = i / 12; leaf.push([0.105 * Math.sin(Math.PI * Math.pow(t, 0.75)), -0.13 + 0.29 * t]); } for (let i = 11; i > 0; i--) { const t = i / 12; leaf.push([-0.105 * Math.sin(Math.PI * Math.pow(t, 0.75)), -0.13 + 0.29 * t]); }
    k.push(0, -0.005, 0.026, 0, 0, -0.5); k.mat(L.plain, 0x4f9a3c, { rough: 0.7, weather: 0, vary: 0 }).poly(leaf, 0.016, { b: 0.006, back: false }); k.mat(L.plain, 0xd8e6a8, { weather: 0, vary: 0 }); k.box(0.009, 0.31, 0.004, 0, -0.015, 0.0095, { b: 0 }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.box(0.006, 0.08, 0.004, s * 0.03, -0.045 + i * 0.05, 0.0092, { r: [0, 0, -s * 0.85], b: 0 }); k.pop(); k.pop();
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { k.mat(L.plain, 0xe6b94e, { metal: 0.45, weather: 0, rough: 0.42, vary: 0.05 }).box(0.16 - i * 0.012, 0.036, 0.014, s * 0.42 + (i % 2) * 0.012, -0.075 + i * 0.05, 0.038, { b: 0.006 }); }
    k.pop();
  }
  k.pop();
}

function sack(k: Kit, x: number, z: number, h: number, a: number) {
  // slumped jute: wide foot, creased waist, rolled mouth
  k.push(x, 0.08, z, a); k.mat(L.plain, 0xc9b184, { weather: 2 });
  const R = (v: number) => (v < 0.12 ? 0.17 + 0.5 * v : v < 0.78 ? 0.235 - 0.03 * Math.pow((v - 0.35) / 0.4, 2) : v < 0.88 ? 0.2 + 0.2 * (v - 0.78) : v < 0.95 ? 0.232 : 0.215);
  const p = (u: number, v: number): V3 => { const t = -u * 6.2832, c = 0.014 * Math.sin(t * 7 + v * 11 + a) * Math.sin(v * 9) + 0.022 * Math.sin(t * 3 + a * 5 + v * 4), r = R(v) + c; return [Math.cos(t) * r * 1.08 + 0.05 * v * v, (v > 0.95 ? 0.93 : v) * h, Math.sin(t) * r * 0.86]; };
  k.sheet(26, 20, p, { two: true });
  k.mat(L.clip, 0xffffff, { weather: 0 }).sheet(14, 5, (u, v) => { const q = p(u, 0.9), w = 1 - v; return [0.045 + (q[0] - 0.045) * w, h * 0.86 + 0.13 * v * (2 - v), q[2] * w]; }, { plan: true });
  k.mat(L.plain, 0xa98f60, { weather: 1 }); for (const s of [-1, 1]) k.tube([[s * 0.2, h * 0.9, 0.06], [s * 0.29, h * 0.72, 0.12], [s * 0.25, h * 0.6, 0.17]], 0.008, 5); k.pop();
}
function fork(k: Kit) { k.mat(L.wood, 0xb08f64, { weather: 1 }).cyl([0, 0.42, 0], [0, 1.5, 0], 0.016, 0.016, 8); k.box(0.12, 0.028, 0.028, 0, 1.52, 0); k.mat(L.metal, 0x5a5a57, { metal: 0.8 }); k.cyl([0, 0.3, 0], [0, 0.5, 0], 0.011, 0.018, 8); k.box(0.2, 0.014, 0.016, 0, 0.3, 0); for (let i = 0; i < 4; i++) k.tube([[-0.09 + i * 0.06, 0.3, 0], [-0.09 + i * 0.06, 0.15, 0.03], [-0.088 + i * 0.059, 0.0, 0.0]], t => 0.006 * (1 - 0.6 * t), 5); }
function rake(k: Kit) { k.mat(L.wood, 0xb99a6e, { weather: 1 }).cyl([0, 0.0, 0], [0, 1.62, 0], 0.015, 0.013, 8); k.box(0.62, 0.04, 0.035, 0, 1.64, 0); for (let i = 0; i < 11; i++) k.cyl([-0.28 + i * 0.056, 1.64, 0.015], [-0.28 + i * 0.056, 1.64, 0.095], 0.007, 0.005, 5); for (const s of [-1, 1]) k.cyl([0, 1.4, 0], [s * 0.16, 1.63, 0], 0.006, 0.006, 5); }

function spanner(len: number): P2[] {
  const r = len * 0.13, w = len * 0.045, p: P2[] = [], h = len / 2;
  // open jaw at the top, ring end at the bottom
  p.push([w, -h + r * 0.8], [w, h - r * 0.8], [r * 0.95, h - r * 0.25], [r * 0.9, h + r * 0.55], [r * 0.42, h + r * 0.85], [r * 0.42, h + r * 0.1], [0, h - r * 0.2], [-r * 0.42, h + r * 0.1], [-r * 0.42, h + r * 0.85], [-r * 0.9, h + r * 0.55], [-r * 0.95, h - r * 0.25], [-w, h - r * 0.8], [-w, -h + r * 0.8]);
  for (let i = 0; i <= 12; i++) { const a = Math.PI * 0.62 + (i / 12) * Math.PI * 1.76; p.push([Math.cos(a) * r * 0.85, -h + Math.sin(a) * r * 0.85]); }
  return p;
}
function gear(r: number, n: number): P2[] {
  const p: P2[] = []; for (let i = 0; i < n; i++) for (const [f, q] of [[0.04, 0.8], [0.14, 1], [0.44, 1], [0.54, 0.8], [0.78, 0.8]]) { const a = ((i + f) / n) * 6.2832; p.push([Math.cos(a) * r * q, Math.sin(a) * r * q]); } return p;
}

export function shopStation(k: Kit, _pl: Plants, gl: Kit) {
  const S = STATIONS.shop; k.push(S.x, 0, S.z, Math.PI); const hx = 2.2, zb = -1.42, zf = 1.32, e = 2.32, t = 0.66, ry = e + hx * t, q = Math.hypot(1, t);
  const inside = (x: number, z: number) => Math.abs(x) < hx - 0.02 && z < zf - 0.02 && z > zb + 0.02;
  const lamp: V3 = [0.1, 2.12, 0.15];
  k.aoFn = (x, _y, z) => { const u = S.x - x, w = S.z - z; return inside(u, w) ? 0.26 + 0.5 * Math.pow(Math.max(0, (w - zb) / (zf - zb)), 1.3) : 1; };
  k.glowFn = (x, y, z, nx, ny, nz) => { const u = S.x - x, w = S.z - z; if (!inside(u, w) || y > 3.2) return 0; const dx = lamp[0] - u, dy = lamp[1] - y, dz = lamp[2] - w, d = Math.hypot(dx, dy, dz) + 0.12, c = (-nx * dx + ny * dy - nz * dz) / d; const down = dy > -0.1 ? 1 : 0.25; return Math.sqrt((Math.max(0, c * 0.85 + 0.15) * 0.62 * down) * 3.4 / (0.35 + d * d) / 9); };
  // floor on sleepers
  for (let i = 0; i < 16; i++) k.mat(L.wood, 0xb8a282, { weather: 1, vary: 0.13 }).box(hx * 2, 0.04, 0.17, 0, 0.1, zb + 0.09 + i * 0.176); for (const x of [-2, -0.7, 0.7, 2]) board(k, x, 0.04, 0, 0.12, 0.08, 2.75, 0x6b5b49); board(k, 0, 0.06, zf + 0.22, 2.4, 0.1, 0.34, 0x9b876d);
  // board walls
  const B = [0x8d9a84, 0x86947e, 0x94a08a, 0x7f8d78];
  const wallB = (x: number, z: number, w: number, d: number, y0: number, h: number) => k.mat(L.paint, B[Math.floor(k.rnd() * 4)], { weather: 5, vary: 0.06 }).box(w, h, d, x, y0 + h / 2, z, { b: 0.006, g: 'y' });
  for (let i = 0; i < 19; i++) { const z = zb + (i + 0.5) * ((zf - zb) / 19); for (const s of [-1, 1]) wallB(s * hx, z, 0.028, 0.138, 0.06, e - 0.02); }
  // gable boards are cut to the roof pitch
  const top = (x: number) => ry + 0.03 - Math.abs(x) * t, cut = (x: number, z: number, y0: number) => { const a = x - 0.0705, b = x + 0.0705; k.push(0, 0, z); k.mat(L.paint, B[Math.floor(k.rnd() * 4)], { weather: 5, vary: 0.06 }).poly([[a, y0], [b, y0], [b, Math.max(y0 + 0.01, top(b))], [a, Math.max(y0 + 0.01, top(a))]], 0.028, { b: 0.005, g: 'y' }); k.pop(); };
  for (let i = 0; i < 30; i++) { const x = -hx + (i + 0.5) * ((2 * hx) / 30); cut(x, zb, 0.06); cut(x, zf + 0.02, 2.26); }
  // frame
  for (const x of [-hx, hx]) for (const z of [zb, zf]) board(k, x, e / 2 + 0.04, z, 0.13, e, 0.13, OAK); board(k, 0, 2.22, zf, hx * 2 + 0.1, 0.17, 0.13, OAK);
  for (const s of [-1, 1]) k.mat(L.wood, OAK, { weather: 3 }).beam([s * (hx - 0.05), 1.65, zf], [s * (hx - 0.6), 2.17, zf], 0.09, 0.1);
  for (const x of [-hx + 0.06, hx - 0.06]) for (const y of [0.9, 1.7]) board(k, x, y, -0.05, 0.05, 0.08, 2.6, 0x9d8767); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) k.mat(L.wood, 0xb09470, { weather: 1 }).beam([0, ry, zb + 0.1 + i * 0.85], [s * hx, e, zb + 0.1 + i * 0.85], 0.05, 0.11);
  k.mat(L.wood, 0xa58d6c, { weather: 0 }); for (const s of [-1, 1]) k.sheet(3, 4, (u, v) => [s * v * (hx + 0.3), ry + 0.07 - v * (hx + 0.3) * t, zb - 0.2 + u * 3.15], { two: true });
  tiledSlope(k, [-hx - 0.32, ry + 0.09 - (hx + 0.32) * t, zb - 0.22], [0, 0, 1], [1 / q, t / q, 0], 3.2, (hx + 0.32) * q, { w: 0.2, ex: 0.24, colors: SHAKE, moss: 6 }); tiledSlope(k, [hx + 0.32, ry + 0.09 - (hx + 0.32) * t, zb + 2.98], [0, 0, -1], [-1 / q, t / q, 0], 3.2, (hx + 0.32) * q, { w: 0.2, ex: 0.24, colors: SHAKE, moss: 6 });
  for (const s of [-1, 1]) { k.mat(L.wood, 0x8f7e69, { weather: 6 }).box(0.2, 0.03, 3.24, s * 0.085, ry + 0.12, 0.0 - 0.02, { r: [0, 0, -s * 0.58] }); k.mat(L.paint, 0xf0eadb, { weather: 2 }).beam([0, ry + 0.045, zb + 2.96], [s * (hx + 0.34), ry + 0.045 - (hx + 0.34) * t, zb + 2.96], 0.035, 0.17); }
  // doors folded back against the front
  for (const s of [-1, 1]) { k.push(s * (hx + 0.02), 0.08, zf + 0.09, s * 0.32); for (let i = 0; i < 6; i++) k.mat(L.paint, B[i % 4], { weather: 5, vary: 0.05 }).box(0.158, 2.06, 0.028, s * (0.09 + i * 0.162), 1.04, 0, { g: 'y' }); k.mat(L.paint, 0xf0eadb, { weather: 3 }); for (const y of [0.2, 1.05, 1.88]) k.box(0.95, 0.11, 0.022, s * 0.49, y, 0.026); k.beam([s * 0.06, 0.24, 0.026], [s * 0.93, 1.0, 0.026], 0.02, 0.1); k.beam([s * 0.06, 1.09, 0.026], [s * 0.93, 1.84, 0.026], 0.02, 0.1); k.mat(L.metal, IRON, { metal: 0.6 }); for (const y of [0.2, 1.88]) k.box(0.55, 0.035, 0.007, s * 0.26, y, 0.041); k.pop(); }

  // ---- inside
  bench(k); pegboard(k, zb + 0.035); shelves(k, hx - 0.03);
  k.mat(L.wood, 0xb39a78, { weather: 1 }); for (let i = 0; i < 6; i++) k.box(0.13, 0.022, 1.25, -1.66 + i * 0.17, 0.245, 0.55, { r: [0, 0, 0] }); for (const z of [0.05, 0.55, 1.05]) k.box(1.02, 0.09, 0.08, -1.23, 0.18, z);
  k.push(-1.23, 0.256, 0.5, 0.32); mower(k); k.pop();
  // trimmer on the left wall
  k.push(-hx + 0.09, 1.56, -0.35, Math.PI / 2, 0, 0.12); k.mat(L.metal, STEEL, { metal: 0.8, weather: 0 }).cyl([-0.7, 0, 0], [0.55, 0, 0], 0.014); k.mat(L.metal, 0xd9682b, { weather: 0, rough: 0.7 }).box(0.24, 0.17, 0.15, 0.65, 0.0, 0, { b: 0.035 }); k.mat(L.plain, 0x2b2a28, { weather: 0 }).box(0.13, 0.11, 0.12, 0.82, -0.01, 0, { b: 0.02 }); k.tube([[0.1, 0, 0], [0.1, 0.12, 0.02], [0.16, 0.16, 0.06], [0.22, 0.12, 0.08]], 0.013, 6); k.cyl([-0.72, -0.05, 0], [-0.72, 0.03, 0], 0.055, 0.05); k.mat(L.metal, 0xd9682b, { weather: 0, rough: 0.7 }).lathe([[0.0, 0.05], [0.13, 0.0], [0.135, -0.02], [0.02, 0.04]].reverse() as P2[], 14, -0.68, 0.03, 0); k.pop();
  // pendant lamp
  k.mat(L.plain, 0x1d1c1a, { weather: 0 }).cyl([lamp[0], lamp[1] + 0.1, lamp[2]], [lamp[0], ry - 0.05, lamp[2]], 0.006, 0.006, 6);
  k.mat(L.metal, 0x2f5a3c, { weather: 0, rough: 0.7 }).lathe([[0.17, 0], [0.16, 0.035], [0.09, 0.09], [0.035, 0.11], [0.03, 0.15], [0.001, 0.155]], 24, lamp[0], lamp[1], lamp[2]);
  k.mat(L.plain, 0xf6eee0, { glow: 0.5, weather: 0 }).lathe([[0.001, 0.1], [0.085, 0.085], [0.155, 0.032], [0.168, 0.001]].reverse() as P2[], 24, lamp[0], lamp[1], lamp[2]); k.mat(L.plain, 0xffe2b0, { glow: 1, weather: 0, vary: 0 }).rock(0.042, 0.05, 0.042, lamp[0], lamp[1] + 0.02, lamp[2], { det: 2, rough: 0, sq: 0 });
  k.glowFn = null; k.aoFn = null;
  // lanterns and sign on the front
  k.mat(L.metal, IRON, { metal: 0.6 }).cyl([hx, 2.0, zf + 0.06], [hx, 2.0, zf + 0.24], 0.012); lantern(k, hx, 1.66, zf + 0.22, 0.9);
  k.push(0, 2.86, zf + 0.075); k.mat(L.wood, 0x8d7355, { weather: 2 }).poly(circle(0.46, 40), 0.05, { b: 0.012 }); k.mat(L.plain, 0xf0e0ae, { weather: 1, vary: 0, rough: 0.7 }).poly(circle(0.425, 40), 0.058, { b: 0.003 }); k.mat(L.plain, 0x2d5578, { weather: 1, vary: 0 }).poly(circle(0.4, 40), 0.064, { b: 0.003 });
  k.push(0, 0, 0.042); k.mat(L.plain, 0xf0b23c, { weather: 0, vary: 0 }).poly(gear(0.31, 9), 0.024, { b: 0.006, back: false, holes: [rev(circle(0.12, 22))] }); k.push(0, 0, 0.022, 0, 0, -0.75); k.mat(L.plain, 0xf6f1e4, { weather: 0, vary: 0 }).poly(spanner(0.56), 0.026, { b: 0.006, back: false }); k.pop(); k.pop(); k.pop();
  void gl; k.pop();
}

function bench(k: Kit) {
  const y = 0.95, z = -1.02, x0 = -1.35, x1 = 1.35, cx = (x0 + x1) / 2, w = x1 - x0;
  for (let i = 0; i < 4; i++) k.mat(L.wood, 0xb79a70, { weather: 1, vary: 0.1 }).box(w, 0.05, 0.158, cx, y, z - 0.24 + i * 0.16, { b: 0.006 }); k.box(w, 0.11, 0.035, cx, y - 0.075, z + 0.3);
  for (const x of [x0 + 0.08, 0, x1 - 0.08]) for (const d of [-0.26, 0.26]) k.box(0.085, y - 0.14, 0.085, x, 0.12 + (y - 0.14) / 2, z + d); for (let i = 0; i < 3; i++) k.box(w - 0.1, 0.025, 0.17, cx, 0.4, z - 0.18 + i * 0.18);
  // vice
  k.push(1.02, y + 0.025, z + 0.22); k.mat(L.metal, 0x3d5f86, { metal: 0.2, weather: 0 }); k.box(0.13, 0.05, 0.16, 0, 0.025, 0, { b: 0.01 }); k.box(0.1, 0.1, 0.09, 0, 0.09, -0.03, { b: 0.012 }); k.box(0.1, 0.09, 0.05, 0, 0.095, 0.09, { b: 0.012 }); k.mat(L.metal, STEEL, { metal: 0.9, weather: 0 }); k.box(0.11, 0.03, 0.012, 0, 0.14, 0.018); k.box(0.11, 0.03, 0.012, 0, 0.14, 0.062); k.cyl([0, 0.06, 0.1], [0, 0.06, 0.24], 0.012); k.cyl([-0.09, 0.06, 0.225], [0.09, 0.06, 0.225], 0.006); k.pop();
  // red toolbox, engine on the bench, oil can, jar, rag
  k.push(-0.95, y + 0.025, z, 0.15); k.mat(L.metal, 0xb6322a, { metal: 0.1, weather: 1, rough: 0.8 }); k.box(0.46, 0.17, 0.21, 0, 0.085, 0, { b: 0.012 }); k.box(0.47, 0.05, 0.22, 0, 0.195, 0, { b: 0.02 }); k.mat(L.metal, STEEL, { metal: 0.9, weather: 0 }); for (const x of [-0.13, 0.13]) k.box(0.035, 0.06, 0.012, x, 0.17, 0.112); k.tube([[-0.1, 0.22, 0], [-0.09, 0.27, 0], [0.09, 0.27, 0], [0.1, 0.22, 0]], 0.009, 6); k.pop();
  k.push(0.1, y + 0.025, z + 0.03, -0.4); k.mat(L.metal, 0x6d6f6e, { metal: 0.7, weather: 0 }); k.box(0.2, 0.12, 0.2, 0, 0.07, 0, { b: 0.02 }); for (let i = 0; i < 6; i++) k.box(0.17, 0.008, 0.17, 0, 0.15 + i * 0.02, 0, { b: 0.003 }); k.cyl([0, 0.12, 0], [0, 0.29, 0], 0.055); k.cyl([0.1, 0.08, 0], [0.18, 0.08, 0], 0.075, 0.075, 18); k.mat(L.plain, 0xe8e2d4, { weather: 0 }).cyl([0, 0.28, 0], [0, 0.34, 0], 0.013, 0.01, 8); k.pop();
  k.mat(L.metal, 0x8c8f73, { metal: 0.6, weather: 0 }).lathe([[0.001, 0], [0.055, 0], [0.055, 0.08], [0.02, 0.13], [0.008, 0.22], [0.001, 0.22]], 14, 0.52, y + 0.025, z - 0.05); k.mat(L.plain, 0x88402f, { weather: 0 }).sheet(8, 6, (u, v) => [0.62 + u * 0.26, y + 0.03 + 0.012 * (Math.sin(u * 9) * Math.cos(v * 7) + 1), z + 0.26 - v * 0.2]);
  k.mat(L.metal, 0x7a8f9a, { metal: 0.5, weather: 0 }); for (let i = 0; i < 4; i++) k.lathe([[0.001, 0], [0.036, 0], [0.036, 0.085], [0.001, 0.085]], 12, -0.45 + i * 0.095, y + 0.025, z - 0.24);
  // boxes under the bench
  for (const [x, c, h] of [[-0.95, 0xa98c62, 0.3], [-0.4, 0x6f7f5c, 0.24], [0.75, 0xa98c62, 0.34]] as const) { k.mat(L.wood, c, { weather: 0 }); for (let j = 0; j < 3; j++) k.box(0.44, h / 3 - 0.012, 0.016, x, 0.42 + (j + 0.5) * (h / 3), z + 0.2); k.box(0.42, h, 0.34, x, 0.415 + h / 2, z + 0.02, { b: 0 }); }
}
function pegboard(k: Kit, z: number) {
  k.mat(L.wood, 0xd1b182, { weather: 0, vary: 0.02 }).box(2.5, 0.98, 0.018, 0, 1.66, z); k.mat(L.wood, 0x8a7355, { weather: 0 }); for (const y of [1.16, 2.16]) k.box(2.58, 0.05, 0.035, 0, y, z + 0.006); for (const x of [-1.27, 1.27]) k.box(0.05, 1.0, 0.035, x, 1.66, z + 0.006);
  if (k.detail > 0.6) { k.mat(L.plain, 0x2c2218, { weather: 0 }); for (let i = 0; i < 24; i++) for (let j = 0; j < 9; j++) k.box(0.008, 0.008, 0.002, -1.15 + i * 0.1, 1.25 + j * 0.1, z + 0.0095, { b: 0 }); }
  const p = z + 0.022; k.mat(L.metal, 0xc6cac9, { metal: 0.85, weather: 0, rough: 0.7 });
  for (let i = 0; i < 6; i++) { k.push(-1.08 + i * 0.095, 1.86 - i * 0.012, p); k.poly(spanner(0.17 + i * 0.028), 0.008, { b: 0.002, back: false }); k.pop(); }
  const haft = (x: number, y: number, h: number, c = 0xc08e52) => k.mat(L.wood, c, { weather: 0 }).cyl([x, y, p + 0.012], [x, y + h, p + 0.012], 0.012, 0.01, 8);
  haft(-0.36, 1.62, 0.3); k.mat(L.metal, 0x4c4d4c, { metal: 0.8, weather: 0 }).box(0.13, 0.035, 0.035, -0.36, 1.93, p + 0.012, { b: 0.006 }); haft(-0.18, 1.66, 0.26); k.mat(L.metal, 0x4c4d4c, { metal: 0.8, weather: 0 }).box(0.1, 0.05, 0.05, -0.18, 1.93, p + 0.014, { b: 0.008 });
  k.mat(L.metal, 0xc6cac9, { metal: 0.8, weather: 0, rough: 0.7 }); k.push(0, 0, p); k.poly([[0.02, 1.7], [0.5, 1.79], [0.5, 1.835], [0.02, 1.87]], 0.005, { b: 0, back: false }); k.mat(L.wood, 0xb27f48, { weather: 0 }).poly([[-0.09, 1.67], [0.04, 1.69], [0.04, 1.9], [-0.05, 1.92], [-0.1, 1.86]], 0.022, { b: 0.006, back: false, holes: [[[-0.055, 1.73], [-0.055, 1.85], [0.0, 1.85], [0.0, 1.74]]] }); k.pop();
  for (let i = 0; i < 5; i++) { k.mat(L.plain, [0xc0392b, 0xe0a030, 0x3d5f86, 0x3f7a48, 0xc0392b][i], { rough: 0.6, weather: 0 }).cyl([-1.05 + i * 0.075, 1.42, p + 0.012], [-1.05 + i * 0.075, 1.52, p + 0.012], 0.014, 0.012, 8); k.mat(L.metal, STEEL, { metal: 0.9, weather: 0 }).cyl([-1.05 + i * 0.075, 1.27, p + 0.012], [-1.05 + i * 0.075, 1.42, p + 0.012], 0.004, 0.004, 6); }
  // coil of hose, shears, pulley belt
  k.mat(L.plain, 0x4f7f45, { rough: 0.7, weather: 0 }); for (let j = 0; j < 3; j++) { const pts: V3[] = []; for (let i = 0; i <= 20; i++) { const a = (i / 20) * 6.2832; pts.push([0.86 + Math.cos(a) * (0.15 + j * 0.02), 1.84 + Math.sin(a) * (0.16 + j * 0.02), p + 0.02 + (j % 2) * 0.02]); } k.tube(pts, 0.011, 6); }
  k.mat(L.metal, 0xc6cac9, { metal: 0.85, weather: 0 }); for (const s of [-1, 1]) { k.push(0.3, 1.45, p + 0.008 + s * 0.003, 0, 0, s * 0.14); k.poly([[-0.018, -0.02], [0.018, -0.02], [0.004, -0.2], [-0.004, -0.2]].reverse() as P2[], 0.006, { b: 0, back: false }); k.mat(L.plain, 0xd9682b, { weather: 0 }).tube([[0, -0.02, 0.005], [s * 0.02, 0.07, 0.005], [s * 0.035, 0.15, 0.005]], 0.011, 6); k.mat(L.metal, 0xc6cac9, { metal: 0.85, weather: 0 }); k.pop(); }
  k.mat(L.plain, 0x23221f, { weather: 0 }); { const pts: V3[] = []; for (let i = 0; i <= 18; i++) { const a = (i / 18) * 6.2832; pts.push([-0.42 + Math.cos(a) * 0.07, 1.4 + Math.sin(a) * 0.12, p + 0.01]); } k.tube(pts, 0.009, 5); }
}
function can(k: Kit, x: number, y: number, z: number, c: number, s = 1) {
  k.push(x, y, z, -Math.PI / 2, 0, 0, s); k.mat(L.metal, c, { metal: 0.08, weather: 1, rough: 0.8 }); k.box(0.26, 0.34, 0.14, 0, 0.17, 0, { b: 0.025 });
  for (const d of [-1, 1]) for (const a of [-1, 1]) k.beam([-0.09 * a, 0.07, d * 0.071], [0.09 * a, 0.27, d * 0.071], 0.008, 0.014, { b: 0.003 });
  for (const d of [-0.035, 0, 0.035]) k.tube([[-0.07, 0.335, d], [-0.06, 0.385, d], [0.05, 0.385, d], [0.06, 0.335, d]], 0.008, 5); k.mat(L.metal, IRON, { metal: 0.4 }).cyl([0.1, 0.33, 0], [0.12, 0.385, 0], 0.028); k.pop();
}
function shelves(k: Kit, x: number) {
  for (const y of [0.55, 1.05, 1.55]) { k.mat(L.wood, 0xb79a70, { weather: 0 }).box(0.34, 0.03, 1.9, x - 0.19, y, -0.1); for (const z of [-0.95, 0.75]) k.mat(L.metal, IRON, { metal: 0.6 }).beam([x - 0.02, y - 0.22, z], [x - 0.32, y - 0.02, z], 0.012, 0.025); }
  can(k, x - 0.2, 0.565, 0.55, 0xc0342b); can(k, x - 0.2, 0.565, 0.2, 0xc0342b); can(k, x - 0.2, 0.565, -0.16, 0x4a6b3a); can(k, x - 0.2, 1.065, 0.58, 0x4a6b3a, 0.85);
  const cols = [0xe0a030, 0x3d5f86, 0xe0a030, 0xb6322a, 0x2b2a28];
  for (let i = 0; i < 5; i++) { k.push(x - 0.19 + (i % 2) * 0.05, 1.065, 0.28 - i * 0.13); k.mat(L.plain, cols[i], { rough: 0.55, weather: 0 }).box(0.09, 0.2, 0.06, 0, 0.1, 0, { b: 0.015 }); k.cyl([0, 0.2, 0], [0, 0.245, 0], 0.018, 0.016, 8); k.mat(L.plain, 0xf0eadb, { weather: 0 }).box(0.095, 0.09, 0.035, 0, 0.09, 0, { b: 0 }); k.pop(); }
  for (let i = 0; i < 5; i++) { k.mat(L.metal, [0xd8d4c8, 0x7f9a83, 0xd8d4c8, 0x9a5a48, 0xd8d4c8][i], { metal: 0.3, weather: 1 }).lathe([[0.001, 0], [0.075, 0], [0.075, 0.15], [0.08, 0.155], [0.07, 0.165], [0.001, 0.16]], 16, x - 0.18, 1.565 + (i > 3 ? 0.166 : 0), i > 3 ? 0.35 : 0.6 - i * 0.18); }
  k.mat(L.plain, 0xd9682b, { rough: 0.6, weather: 0 }); for (let i = 0; i < 2; i++) { k.push(x - 0.18, 1.62, -0.42 - i * 0.24, 0, 0, Math.PI / 2); k.lathe([[0.04, -0.04], [0.1, -0.04], [0.1, 0.04], [0.04, 0.04]], 18); k.pop(); }
}
/** The display machine: a small push mower with a fabric bag. */
function mower(k: Kit) {
  const C = 0xc8452e; k.mat(L.plain, C, { metal: 0.05, weather: 0, rough: 0.4, vary: 0.02 });
  k.sheet(20, 6, (u, v) => { const a = -u * 6.2832, c = Math.cos(a), s = Math.sin(a), sq = 1 / Math.pow(Math.pow(Math.abs(c), 4) + Math.pow(Math.abs(s), 4), 0.25), r = v < 0.55 ? 1 : 1 - ((v - 0.55) / 0.45) * 0.62; return [c * sq * 0.255 * r, 0.09 + 0.12 * Math.min(1, v * 1.8) + (v > 0.55 ? 0.035 * Math.sin(((v - 0.55) / 0.45) * 1.57) : 0), s * sq * 0.33 * r]; }, { two: true }); k.box(0.3, 0.02, 0.36, 0, 0.225, 0, { b: 0.008 });
  for (const x of [-1, 1]) { wheel(k, x * 0.29, 0.09, 0.27, 0.095, 0.05, 0xe9e4d6); wheel(k, x * 0.29, 0.115, -0.27, 0.12, 0.05, 0xe9e4d6); }
  k.mat(L.plain, 0x262523, { weather: 0, rough: 0.7 }); k.box(0.27, 0.12, 0.27, 0, 0.3, 0.03, { b: 0.035 }); k.mat(L.plain, C, { weather: 0, rough: 0.4 }).lathe([[0.001, 0.09], [0.06, 0.088], [0.11, 0.07], [0.125, 0.03], [0.128, 0]].reverse() as P2[], 22, 0, 0.355, 0.03); k.mat(L.metal, STEEL, { metal: 0.85, weather: 0 }).cyl([0.13, 0.31, 0.12], [0.21, 0.31, 0.14], 0.032); k.mat(L.plain, 0x262523, { weather: 0 }).cyl([-0.09, 0.36, -0.08], [-0.09, 0.42, -0.08], 0.028);
  k.mat(L.metal, 0x2f2e2c, { metal: 0.4, weather: 0 }); for (const s of [-1, 1]) k.tube([[s * 0.21, 0.2, -0.25], [s * 0.21, 0.55, -0.6], [s * 0.21, 0.92, -0.86], [s * 0.17, 0.98, -0.9], [0, 0.985, -0.905]], 0.012, 8); k.tube([[-0.2, 0.84, -0.8], [-0.17, 0.9, -0.76], [0.17, 0.9, -0.76], [0.2, 0.84, -0.8]], 0.007, 6);
  k.mat(L.plain, 0x3a3d38, { weather: 0 }).sheet(14, 8, (u, v) => { const a = -u * 6.2832, c = Math.cos(a), s = Math.sin(a), sq = 1 / Math.pow(Math.pow(Math.abs(c), 5) + Math.pow(Math.abs(s), 5), 0.2), r = Math.pow(Math.sin(Math.PI * (0.1 + v * 0.8)), 0.3); return [c * sq * 0.2 * r, 0.29 + s * sq * 0.15 * r - v * 0.05, -0.26 - v * 0.46]; }, { two: true });
}
