import * as THREE from 'three';
import { AREAS, AREA_BY_ID, COTTAGE, type AreaId } from '../core/layout.ts';
import { LANE_GAP } from '../core/town.ts';
import { rng } from '../core/noise.ts';
import { Kit, type V3 } from './kit.ts';
import { L } from './bake.ts';
import { GREEN, type Plants } from './plants.ts';
import type { Parts } from './index.ts';

type P2 = [number, number];
const WHITE = 0xf0ece0, RUSTIC = 0x9d8a72, IRON = 0x25272a, STONE = 0xe9dec8;

/** Walks from a to b placing posts at an even spacing, giving each bay to `f`. */
function bays(a: P2, b: P2, step: number, f: (p: P2, q: P2, i: number, last: boolean) => void) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / step));
  for (let i = 0; i < n; i++) { const t = i / n, u = (i + 1) / n; f([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], i, i === n - 1); }
}
const lerp = (p: P2, q: P2, t: number): P2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

function whitePost(k: Kit, x: number, z: number, h = 1.12, w = 0.1) {
  const y = k.ground(x, z); k.mat(L.paint, WHITE, { weather: 5, vary: 0.03 }); k.box(w, h + 0.3, w, x, y + h / 2 - 0.15, z, { b: 0.008 }); k.box(w + 0.045, 0.028, w + 0.045, x, y + h + 0.012, z, { b: 0.006 });
  k.lathe([[0.001, 0], [0.034, 0], [0.026, 0.02], [0.05, 0.055], [0.046, 0.09], [0.001, 0.118]], 10, x, y + h + 0.024, z);
}
export function picketFence(k: Kit, a: P2, b: P2, h = 0.92, ends = true) {
  const an = -Math.atan2(b[1] - a[1], b[0] - a[0]), r = k.rnd, side = 1;
  bays(a, b, 1.95, (p, q, _i, last) => {
    whitePost(k, p[0], p[1], h + 0.17); if (last && ends) whitePost(k, q[0], q[1], h + 0.17);
    const yp = k.ground(p[0], p[1]), yq = k.ground(q[0], q[1]), len = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(len / 0.135);
    k.mat(L.paint, WHITE, { weather: 5, vary: 0.05 }); for (const y of [0.24, 0.68]) k.beam([p[0], yp + y, p[1]], [q[0], yq + y, q[1]], 0.035, 0.075, { b: 0.006 });
    for (let i = 1; i < n; i++) {
      const c = lerp(p, q, i / n), y = k.ground(c[0], c[1]), dip = h - 0.13 * Math.sin((i / n) * Math.PI) + (r() - 0.5) * 0.012, w = 0.036, miss = r() < 0.006; if (miss) continue;
      k.push(c[0], y + 0.06, c[1], an, 0, (r() - 0.5) * 0.022); k.push(0, 0, side * 0.03); k.poly([[-w, 0], [w, 0], [w, dip - 0.09], [w * 0.62, dip - 0.045], [0, dip - 0.01], [-w * 0.62, dip - 0.045], [-w, dip - 0.09]], 0.02, { b: 0, g: 'y' }); k.pop(); k.pop();
    }
  });
}
/** White timber arch with climbing roses where the lane to town leaves the garden. */
function laneArch(k: Kit, pl: Plants, r: () => number) {
  const { x, z, w } = LANE_GAP, h = 2.15, R = w / 2 + 0.06, y = k.ground(x, z);
  k.push(x, y, z); k.mat(L.paint, WHITE, { weather: 4, vary: 0.03 });
  for (const q of [-0.34, 0.34]) { for (const s of [-1, 1]) k.box(0.075, h + 0.25, 0.075, s * R, h / 2 - 0.1, q, { b: 0.008 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI, b = ((i + 1.03) / 12) * Math.PI; k.beam([Math.cos(a) * R, h + Math.sin(a) * R * 0.62, q], [Math.cos(b) * R, h + Math.sin(b) * R * 0.62, q], 0.07, 0.07, { b: 0.006 }); } }
  for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; k.beam([Math.cos(a) * (R + 0.05), h + Math.sin(a) * (R * 0.62 + 0.05), -0.42], [Math.cos(a) * (R + 0.05), h + Math.sin(a) * (R * 0.62 + 0.05), 0.42], 0.045, 0.03, { b: 0 }); }
  for (const s of [-1, 1]) for (let i = 1; i < 9; i++) k.box(0.03, 0.03, 0.68, s * R, i * 0.24, 0, { b: 0 }); k.pop();
  const at = () => { const t = r(), side = r() < 0.5 ? -1 : 1, q = (r() - 0.5) * 0.84, o = 0.05 + r() * 0.12; if (t < 0.52) return { p: [x + side * (R + o), y + 0.15 + (t / 0.52) * h, z + q] as V3, n: [side, 0.2, (r() - 0.5) * 0.8] as V3 }; const a = r() * Math.PI; return { p: [x + Math.cos(a) * (R + o), y + h + Math.sin(a) * (R * 0.62 + o), z + q] as V3, n: [Math.cos(a), Math.sin(a) + 0.2, (r() - 0.5) * 0.6] as V3 }; };
  pl.climber(950, 120, at, [GREEN.deep, GREEN.mid, 0x4a6b2c], [0xe9a7b4, 0xf4d9d6, 0xd9798f], 0.07);
}
export function rusticFence(k: Kit, a: P2, b: P2, r: () => number) {
  bays(a, b, 2.35, (p, q, _i, last) => {
    const post = (c: P2) => { const y = k.ground(c[0], c[1]), t = (r() - 0.5) * 0.05, h = 1.18 + r() * 0.08; k.mat(L.bark, 0xcdbda6, { weather: 6, vary: 0.12 }).tube([[c[0], y - 0.3, c[1]], [c[0] + t * 0.4, y + 0.5, c[1]], [c[0] + t, y + h, c[1] - t]], u => 0.072 - 0.01 * u, 9, false); k.mat(L.wood, 0xc9b28f, { weather: 5 }).cyl([c[0] + t, y + h - 0.01, c[1] - t], [c[0] + t, y + h + 0.012, c[1] - t], 0.062, 0.05, 9); };
    post(p); if (last) post(q);
    for (const h of [0.34, 0.7, 1.04]) { const y0 = k.ground(p[0], p[1]) + h + (r() - 0.5) * 0.05, y1 = k.ground(q[0], q[1]) + h + (r() - 0.5) * 0.05, m = lerp(p, q, 0.5), s = (r() - 0.5) * 0.05; k.mat(L.wood, RUSTIC, { weather: 5, vary: 0.14 }).tube([[p[0], y0, p[1]], [...lerp(p, q, 0.25)].flatMap((v, i) => i ? [y0 * 0.75 + y1 * 0.25 - 0.012, v] : [v]) as V3, [m[0] + s, (y0 + y1) / 2 - 0.022, m[1] + s], [q[0], y1, q[1]]], u => 0.046 + 0.008 * Math.sin(u * 9 + h * 20), 7); }
  });
}
function wireFence(k: Kit, a: P2, b: P2, r: () => number) {
  bays(a, b, 2.5, (p, q, _i, last) => {
    const post = (c: P2) => { const y = k.ground(c[0], c[1]), h = 1.12 + r() * 0.1; k.mat(L.wood, 0x8f8272, { weather: 7, vary: 0.14 }).box(0.11, h + 0.3, 0.09, c[0], y + h / 2 - 0.15, c[1], { r: [(r() - 0.5) * 0.09, r() * 3, (r() - 0.5) * 0.09], top: [0.8, 0.85], b: 0.016 }); };
    post(p); if (last) post(q);
    const y0 = k.ground(p[0], p[1]), y1 = k.ground(q[0], q[1]);
    k.mat(L.wood, 0x9a8c78, { weather: 6, vary: 0.12 }).beam([p[0], y0 + 1.0 + (r() - 0.5) * 0.06, p[1]], [q[0], y1 + 1.0 + (r() - 0.5) * 0.06, q[1]], 0.05, 0.1, { b: 0.014 });
    k.mat(L.metal, 0x8b8c88, { metal: 0.7, weather: 0 }); for (const h of [0.3, 0.52, 0.76]) k.tube([[p[0], y0 + h, p[1]], [(p[0] + q[0]) / 2, (y0 + y1) / 2 + h - 0.015, (p[1] + q[1]) / 2], [q[0], y1 + h, q[1]]], 0.0045, 4);
  });
}
/** Rubble wall with rough coping that follows the ground. */
export function stoneWall(k: Kit, a: P2, b: P2, h: number, th = 0.4, cope = true) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(l / 0.7)), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, r = k.rnd, rows = 3;
  k.mat(L.rubble, 0xffffff, { weather: 7, vary: 0.02 });
  for (const s of [1, -1]) {
    const nx = -uz * s, nz = ux * s, st = k.n;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= rows; j++) { const t = (i / n) * l, x = a[0] + ux * t, z = a[1] + uz * t, y = k.ground(x, z), v = (j / rows) * (h + 0.3) - 0.3, w = th / 2 + 0.05 * (1 - j / rows) + 0.018 * Math.sin(t * 3.1 + j * 2 + s); k.v(x + nx * w, y + v, z + nz * w, nx, 0.05, nz, t * -s, v, j === rows ? 0.75 : 1); }
    for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) { const p = st + i * (rows + 1) + j, q = p + rows + 1; if (s > 0) k.quad(p, p + 1, q + 1, q); else k.quad(p, q, q + 1, p + 1); }
  }
  for (const e of [0, 1]) { // closed at both ends
    const x = a[0] + ux * l * e, z = a[1] + uz * l * e, y = k.ground(x, z), o = e ? 1 : -1, st = k.n; for (let j = 0; j <= rows; j++) for (const s of [-1, 1]) { const v = (j / rows) * (h + 0.3) - 0.3, w = th / 2 + 0.05 * (1 - j / rows) + 0.018; k.v(x - uz * s * w, y + v, z + ux * s * w, ux * o, 0.05, uz * o, s * w, v, j === rows ? 0.75 : 1); }
    for (let j = 0; j < rows; j++) { const p = st + j * 2; if (e) k.quad(p, p + 2, p + 3, p + 1); else k.quad(p, p + 1, p + 3, p + 2); }
  }
  if (cope) { // a bed of mortar under the slabs: without it one looks through the joints between them
    k.mat(L.concrete, 0xa39a88, { weather: 5, vary: 0.03 }); const st = k.n, w = th / 2 + 0.03; for (let i = 0; i <= n; i++) { const t = (i / n) * l, x = a[0] + ux * t, z = a[1] + uz * t, y = k.ground(x, z) + h; for (const s of [1, -1]) for (const [v, up] of [[-0.03, 0], [0.065, 0], [0.065, 1]]) k.v(x - uz * s * w, y + v, z + ux * s * w, up ? 0 : -uz * s, up, up ? 0 : ux * s, t, up ? s * w : v, 0.7); }
    for (let i = 0; i < n; i++) { const p = st + i * 6, q = p + 6; k.quad(p, p + 1, q + 1, q); k.quad(p + 3, q + 3, q + 4, p + 4); k.quad(p + 2, p + 5, q + 5, q + 2); }
  }
  if (cope) { let t = 0; while (t < l - 0.08) { const w = Math.min(l - t, 0.3 + r() * 0.26), m = t + w / 2, x = a[0] + ux * m, z = a[1] + uz * m; k.mat(L.stone, [STONE, 0xd9ccb2, 0xcfc4ae][Math.floor(r() * 3)], { weather: 7, vary: 0.1 }).box(w - 0.012, 0.1 + r() * 0.035, th + 0.1 + r() * 0.03, x, k.ground(x, z) + h + 0.045, z, { r: [(r() - 0.5) * 0.05, -Math.atan2(uz, ux), (r() - 0.5) * 0.05], b: 0.022, top: [0.97, 0.9] }); t += w; } }
}
export function pier(k: Kit, x: number, z: number, h: number, w = 0.56, ball = true) {
  const y = k.ground(x, z); k.push(x, y, z); k.mat(L.rubble, 0xffffff, { weather: 7, vary: 0.02 });
  for (let f = 0; f < 4; f++) { k.push(0, 0, 0, f * Math.PI / 2); const at = k.n; for (const v of [-0.3, h]) for (const e of [-1, 1]) k.v(e * w / 2, v, w / 2, 0, 0, 1, e * w / 2 + f * 1.37, v, v < 0 ? 1 : 0.8); k.quad(at, at + 1, at + 3, at + 2); k.pop(); } // each side with its stones lying flat, and no thin bevel that drags them out
  k.mat(L.stone, STONE, { weather: 6 }); k.box(w + 0.12, 0.2, w + 0.12, 0, 0.08, 0, { b: 0.02 }); k.box(w + 0.09, 0.07, w + 0.09, 0, h - 0.02, 0, { b: 0.02 }); k.box(w + 0.2, 0.09, w + 0.2, 0, h + 0.055, 0, { b: 0.02 }); k.box(w + 0.1, 0.12, w + 0.1, 0, h + 0.155, 0, { top: [0.5, 0.5], b: 0.012 });
  if (ball) k.lathe([[0.001, 0], [0.12, 0], [0.09, 0.05], ...Array.from({ length: 13 }, (_, i): P2 => { const t = -1.17 + (i / 12) * 2.74; return [Math.max(0.001, 0.18 * Math.cos(t)), 0.27 + 0.18 * Math.sin(t)]; })], 24, 0, h + 0.2, 0); k.pop();
}
function railing(k: Kit, a: P2, b: P2) {
  stoneWall(k, a, b, 0.42, 0.36);
  bays(a, b, 6, (p, q, i) => { if (i) pier(k, p[0], p[1], 1.55, 0.46, false);
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(l / 0.16); k.mat(L.metal, IRON, { metal: 0.35, weather: 1, rough: 1.1 });
    for (const h of [0.62, 1.44]) { const m = 5; for (let j = 0; j < m; j++) { const c = lerp(p, q, j / m), d = lerp(p, q, (j + 1) / m); k.beam([c[0], k.ground(...c) + h, c[1]], [d[0], k.ground(...d) + h, d[1]], 0.035, 0.016, { b: 0.003 }); } }
    for (let j = 1; j < n; j++) { const c = lerp(p, q, j / n), y = k.ground(c[0], c[1]), tall = j % 2 ? 1.62 : 1.54; k.box(0.016, tall - 0.44, 0.016, c[0], y + 0.44 + (tall - 0.44) / 2, c[1], { b: 0 }); if (k.detail > 0.6) k.lathe([[0.02, 0], [0.028, 0.025], [0.001, 0.1]], 4, c[0], y + tall - 0.01, c[1]); }
  });
}

export function fences(p: Parts) {
  const { home, yard, orchard, pond, estate } = p.solid, r = rng(41), g = home.ground;
  const go = AREA_BY_ID.orchard.gate!, gp = AREA_BY_ID.pond.gate!, ge = AREA_BY_ID.estate.gate!;
  // garden and yard: white pickets
  for (const [x, gt] of [[-12, gp], [12, go]] as const) { picketFence(home, [x, -10], [x, 10], 0.92, false); picketFence(yard, [x, 10], [x, gt.z - gt.width / 2 - 0.09], 0.92, false); picketFence(yard, [x, gt.z + gt.width / 2 + 0.09], [x, 19.7], 0.92, false); }
  picketFence(home, [-12, -10], [COTTAGE.x - 0.62, -10], 0.86); picketFence(home, [COTTAGE.x + 0.62, -10], [LANE_GAP.x - LANE_GAP.w / 2 - 0.09, -10], 0.86, false); picketFence(home, [LANE_GAP.x + LANE_GAP.w / 2 + 0.09, -10], [12, -10], 0.86);
  laneArch(home, p.plants.home, r);
  // cottage wicket, shut
  home.push(COTTAGE.x, g(COTTAGE.x, -10) + 0.07, -10); home.mat(L.paint, 0x8fa88f, { weather: 3, vary: 0.04 }); for (let i = 0; i < 8; i++) { const x = -0.48 + i * 0.137, h = 0.78 + 0.16 * Math.cos(x * 2.6); home.push(x, 0, 0.02); home.poly([[-0.04, 0], [0.04, 0], [0.04, h - 0.03], [0, h], [-0.04, h - 0.03]], 0.02, { b: 0.003, g: 'y' }); home.pop(); } for (const y of [0.16, 0.62]) home.box(1.06, 0.07, 0.03, 0, y, -0.005); home.beam([-0.48, 0.18, -0.005], [0.48, 0.6, -0.005], 0.026, 0.06); home.mat(L.metal, 0x23221f, { metal: 0.5 }).box(0.1, 0.03, 0.03, 0.5, 0.66, 0.03); home.pop();
  // orchard, pond, estate
  rusticFence(orchard, [12.2, -10], [42, -10], r); rusticFence(orchard, [42, -10], [42, 20], r); rusticFence(orchard, [42, 20], [28.4, 20], r);
  wireFence(pond, [-12.2, -10], [-46, -10], r); wireFence(pond, [-46, -10], [-46, 20], r); wireFence(pond, [-46, 20], [-28.4, 20], r);
  const w = ge.width / 2;
  stoneWall(estate, [-28, 20], [-w - 0.62, 20], 1.42); stoneWall(estate, [w + 0.62, 20], [28, 20], 1.42);
  for (const s of [-1, 1]) { pier(estate, s * (w + 0.34), 20, 2.35, 0.62); for (const x of [12, 28]) pier(estate, s * x, 20, 1.7, 0.56, false); pier(estate, s * 28, 56, 1.7, 0.56); }
  railing(estate, [-28, 20.3], [-28, 55.7]); railing(estate, [28, 20.3], [28, 55.7]); railing(estate, [-27.7, 56], [27.7, 56]);
  // timber gate posts
  for (const [gt, k, white] of [[go, yard, true], [gp, yard, false]] as const) for (const s of [-1, 1]) {
    const z = gt.z + s * (gt.width / 2 + 0.09), y = g(gt.x, z);
    if (white) { k.mat(L.paint, WHITE, { weather: 5, vary: 0.03 }); k.box(0.18, 1.9, 0.18, gt.x, y + 0.65, z, { b: 0.012 }); k.box(0.24, 0.04, 0.24, gt.x, y + 1.6, z, { b: 0.01 }); k.box(0.2, 0.1, 0.2, gt.x, y + 1.665, z, { top: [0.3, 0.3], b: 0.006 }); }
    else { k.mat(L.wood, 0xa08c72, { weather: 6 }); k.box(0.21, 2.0, 0.21, gt.x, y + 0.7, z, { b: 0.024 }); k.box(0.22, 0.1, 0.22, gt.x, y + 1.74, z, { top: [0.35, 0.35], b: 0.01 }); }
    k.mat(L.metal, 0x23221f, { metal: 0.6 }); for (const h of [0.35, 1.05]) k.cyl([gt.x, y + h - 0.03, z - s * 0.1], [gt.x, y + h + 0.05, z - s * 0.1], 0.02);
  }
  // stone edging between gravel and lawn
  for (let x = -11.8; x < 11.8;) { const l = 0.32 + r() * 0.26, c = x + l / 2; if (Math.abs(c) > 1.05) home.mat(L.stone, [STONE, 0xd9ccb2, 0xcabfa9][Math.floor(r() * 3)], { weather: 7, vary: 0.1 }).box(l - 0.018, 0.17, 0.15, c, g(c, 10) + 0.025 + (r() - 0.5) * 0.012, 10 + (r() - 0.5) * 0.02, { r: [(r() - 0.5) * 0.06, (r() - 0.5) * 0.05, (r() - 0.5) * 0.05], b: 0.022 }); x += l; }
  // weeds and flowers at the foot of the fences, on both sides
  const cols = [GREEN.mid, GREEN.fresh, GREEN.olive, 0x8a9a4a];
  const line = (pl: Plants, a: P2, b: P2, gap: number, off: number) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = 0.2; t < l; t += gap * (0.6 + r() * 0.8)) { const c = lerp(a, b, t / l), o = (r() - 0.5) * off; const nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l, x = c[0] + nx * o, z = c[1] + nz * o; if (AREAS.some(q => q.gate && Math.hypot(q.gate.x - x, q.gate.z - z) < 2) || (z > 19 && z < 20 && Math.abs(x - 8.4) < 2.4) || (z < -9 && Math.abs(x - LANE_GAP.x) < 1.3)) continue; pl.tuft(x, z, 0.16 + r() * 0.2, 9, cols, { spread: 0.09 }); if (r() < 0.12) pl.daisies(x, z, 0.8); } };
  line(p.plants.home, [-12, -10], [-12, 10], 0.34, 0.3); line(p.plants.home, [12, -10], [12, 10], 0.34, 0.3); line(p.plants.home, [-12, -10], [12, -10], 0.3, 0.3);
  line(p.plants.yard, [-11.9, 10], [-11.9, 19.8], 0.3, 0.4); line(p.plants.yard, [11.9, 10], [11.9, 19.8], 0.3, 0.4); line(p.plants.yard, [-11.8, 19.65], [11.8, 19.65], 0.26, 0.2);
  line(p.plants.estate, [-28, 20.4], [28, 20.4], 0.5, 0.2);
}

export interface Gate { id: AreaId; root: THREE.Group; set(t: number): void }
export function buildGates(ground: (x: number, z: number) => number, detail: number, mat: THREE.Material): Gate[] {
  return AREAS.filter(a => a.gate).map((a, gi) => {
    const g = a.gate!, half = g.width / 2, len = half - 0.02, z = g.axis === 'z', into = Math.sign(z ? (a.rect.x0 + a.rect.x1) / 2 - g.x : (a.rect.z0 + a.rect.z1) / 2 - g.z);
    let y = -9; for (let i = -1; i <= 1; i += 0.25) for (const o of [0, 0.8, 1.6]) y = Math.max(y, z ? ground(g.x + into * o, g.z + i * half) : ground(g.x + i * half, g.z + into * o));
    const kit = () => new Kit(() => y, detail, 60 + gi), root = new THREE.Group(); root.name = `gate-${a.id}`; root.position.set(g.x, y, g.z);
    const mesh = (k: Kit) => { const m = new THREE.Mesh(k.build(), mat); m.castShadow = m.receiveShadow = true; m.name = 'gate'; return m; };
    const leaves = [-1, 1].map(s => {
      const k = kit(); k.push(0, y, 0); (a.id === 'orchard' ? picketLeaf : a.id === 'pond' ? barLeaf : ironLeaf)(k, len); k.pop(); const m = mesh(k); m.geometry.translate(0, -y, 0);
      const pivot = new THREE.Group(); pivot.add(m); if (z) pivot.position.set(0, 0, s * half); else pivot.position.set(s * half, 0, 0); root.add(pivot);
      const base = z ? (s < 0 ? -Math.PI / 2 : Math.PI / 2) : s < 0 ? 0 : Math.PI, sw = z ? -s * into : s * into; // swing away from the yard
      return { pivot, base, sw };
    });
    const lk = kit(); lk.push(0, y, 0, z ? -Math.PI / 2 * into : into > 0 ? Math.PI : 0); lock(lk, a.id === 'estate' ? 1.1 : 0.78); lk.pop(); const lm = mesh(lk); lm.geometry.translate(0, -y, 0); root.add(lm);
    return { id: a.id, root, set(t: number) {
      const u = Math.min(1, Math.max(0, (t - 0.12) / 0.88)), e = 1 - Math.pow(1 - u, 3) + 0.05 * Math.sin(u * 14) * Math.exp(-u * 4) * u;
      for (const l of leaves) l.pivot.rotation.y = l.base + l.sw * e * 1.72;
      const f = Math.min(1, t / 0.14); lm.visible = f < 1; lm.position.y = -0.9 * f * f; lm.rotation.set(z ? 0 : f * 0.7, 0, z ? f * 0.7 : 0);
    } };
  });
}
function picketLeaf(k: Kit, w: number) {
  k.mat(L.paint, WHITE, { weather: 4, vary: 0.04 }); const n = Math.round(w / 0.135); for (const y of [0.3, 0.88]) k.box(w - 0.08, 0.085, 0.036, w / 2 + 0.02, y, 0); k.beam([0.08, 0.32, 0], [w - 0.06, 0.86, 0], 0.03, 0.075); k.box(0.08, 1.05, 0.05, 0.07, 0.62, 0, { b: 0.008 }); k.box(0.07, 1.22, 0.05, w - 0.035, 0.7, 0, { b: 0.008 });
  for (let i = 0; i < n; i++) { const x = 0.06 + (i + 0.5) * ((w - 0.09) / n), h = 1.05 + 0.3 * Math.pow(x / w, 2); for (const s of [1]) { k.push(x, 0.08, s * 0.03); k.poly([[-0.036, 0], [0.036, 0], [0.036, h - 0.08], [0, h], [-0.036, h - 0.08]], 0.02, { b: 0.003, g: 'y' }); k.pop(); } }
  k.mat(L.metal, 0x23221f, { metal: 0.6 }); for (const y of [0.3, 0.88]) k.box(0.42, 0.035, 0.006, 0.18, y, 0.044, { b: 0.002 });
}
function barLeaf(k: Kit, w: number) {
  k.mat(L.wood, 0xa8947a, { weather: 5, vary: 0.12 }); k.box(0.1, 1.28, 0.08, 0.08, 0.72, 0, { b: 0.014 }); k.box(0.08, 1.12, 0.07, w - 0.05, 0.66, 0, { b: 0.014 }); for (const [y, h] of [[0.2, 0.09], [0.42, 0.085], [0.65, 0.085], [0.9, 0.085], [1.16, 0.1]]) k.box(w - 0.06, h, 0.045, w / 2, y, 0, { b: 0.01 });
  k.beam([0.1, 0.22, 0.034], [w * 0.52, 1.14, 0.034], 0.028, 0.08); k.beam([w - 0.06, 0.22, 0.034], [w * 0.52, 1.14, 0.034], 0.028, 0.08); k.mat(L.metal, 0x23221f, { metal: 0.6 }); for (const y of [0.2, 1.16]) k.box(0.5, 0.04, 0.007, 0.24, y, 0.028, { b: 0.002 });
}
function ironLeaf(k: Kit, w: number) {
  k.mat(L.metal, IRON, { metal: 0.4, weather: 1, rough: 1.05 }); const H = (x: number) => 1.75 + 0.5 * Math.pow(x / w, 1.6), n = Math.round(w / 0.13);
  k.box(0.045, 1.85, 0.045, 0.05, 0.98, 0); k.box(0.045, H(w) - 0.05, 0.045, w - 0.024, H(w) / 2 + 0.03, 0); for (const y of [0.14, 0.62, 0.74, 1.5]) k.box(w - 0.05, 0.04, 0.022, w / 2 + 0.01, y, 0, { b: 0.004 });
  const top: V3[] = []; for (let i = 0; i <= 10; i++) { const x = 0.05 + (i / 10) * (w - 0.07); top.push([x, H(x) - 0.12, 0]); } k.tube(top, 0.018, 7);
  for (let i = 1; i < n; i++) { const x = (i / n) * w, h = H(x); k.cyl([x, 0.14, 0], [x, h, 0], 0.0095, 0.0095, 6, false); k.lathe([[0.02, 0], [0.03, 0.03], [0.001, 0.13]], 4, x, h - 0.01, 0); if (i < n - 0) k.cyl([x - w / n / 2, 0.14, 0], [x - w / n / 2, 0.62, 0], 0.007, 0.007, 5, false); }
  const scroll = (cx: number, cy: number, R: number, dir: number) => { const p: V3[] = []; for (let i = 0; i <= 22; i++) { const t = i / 22, a = dir * t * 9.4, q = R * (1 - 0.82 * t); p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q, 0.012]); } k.tube(p, 0.008, 5); };
  for (let i = 0; i < 5; i++) { const x = 0.2 + i * ((w - 0.36) / 4); scroll(x - 0.055, 0.68, 0.055, 1); scroll(x + 0.055, 0.68, 0.055, -1); }
  scroll(w * 0.32, 1.22, 0.15, 1); scroll(w * 0.68, 1.22, 0.15, -1); k.mat(L.metal, 0xc9a04a, { metal: 0.8, weather: 0, rough: 0.7 }); k.rock(0.04, 0.04, 0.03, w / 2, 1.22, 0, { det: 2, rough: 0, sq: 0 }); for (const y of [0.68, 1.5]) k.rock(0.026, 0.026, 0.02, w / 2, y, 0.014, { det: 1, rough: 0, sq: 0 });
}
/** Chain, padlock and a hanging board with a coin, facing the yard. */
function lock(k: Kit, y: number) {
  k.push(0, 0, 0.09); k.mat(L.metal, 0x9a9c9a, { metal: 0.85, weather: 0, rough: 0.8 });
  for (let i = 0; i < 13; i++) { const t = (i / 12) * 2 - 1, x = t * 0.24, cy = y + 0.12 * t * t - 0.05, p: V3[] = []; for (let j = 0; j <= 10; j++) { const a = (j / 10) * 6.2832; const u = Math.cos(a) * 0.026, v = Math.sin(a) * 0.014; p.push(i % 2 ? [x + u, cy + v, 0] : [x + u, cy, v]); } k.tube(p, 0.0055, 5); }
  k.mat(L.metal, 0xd0a348, { metal: 0.8, weather: 0, rough: 0.75 }).box(0.1, 0.085, 0.035, 0, y - 0.13, 0.012, { b: 0.01 }); k.mat(L.metal, 0xc8cac8, { metal: 0.9, weather: 0 }).tube([[-0.032, y - 0.09, 0.012], [-0.032, y - 0.05, 0.012], [-0.018, y - 0.028, 0.012], [0.018, y - 0.028, 0.012], [0.032, y - 0.05, 0.012], [0.032, y - 0.09, 0.012]], 0.0075, 7); k.mat(L.plain, 0x1a1916, { weather: 0 }); k.push(0, y - 0.125, 0.031, 0, Math.PI / 2); k.lathe([[0.011, 0], [0.001, 0.0005]], 10); k.pop(); k.box(0.007, 0.025, 0.001, 0, y - 0.142, 0.0305, { b: 0 });
  // board
  const bx = -0.52, by = y - 0.02; k.mat(L.plain, 0xb79d6c, { weather: 0 }); for (const s of [-1, 1]) k.cyl([bx, by + 0.36, 0.0], [bx + s * 0.13, by + 0.18, 0.012], 0.005, 0.005, 5);
  k.push(bx, by, 0.012); k.mat(L.wood, 0xc2a071, { weather: 1 }); const o: P2[] = [[-0.2, -0.17], [0.2, -0.17], [0.2, 0.12], [0.13, 0.19], [-0.13, 0.19], [-0.2, 0.12]]; k.poly(o, 0.026, { b: 0.007 }); k.mat(L.plain, 0x2f6a42, { weather: 0, vary: 0, rough: 0.7 }).poly(o.map(([a, b]) => [a * 0.88, b * 0.88 + 0.001] as P2), 0.031, { b: 0.002, back: false });
  k.mat(L.plain, 0xe6b94e, { metal: 0.45, weather: 0, rough: 0.42 }); k.push(0, 0.0, 0.0165, 0, Math.PI / 2); k.lathe([[0.105, 0], [0.105, 0.012], [0.088, 0.013], [0.084, 0.007], [0.001, 0.007]], 26); k.pop(); k.push(0, 0, 0.026); k.poly([[-0.018, -0.05], [0.018, -0.05], [0.018, 0.05], [-0.018, 0.05]], 0.008, { b: 0.002, back: false }); k.pop(); k.pop(); k.pop();
}
