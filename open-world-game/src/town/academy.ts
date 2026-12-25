/**
 * Schoolyard Street on Penguin Island: Pollan Academy, the square with the penguin across the road, and rows of tube houses.
 * Everything is measured along the road 'school' of the plan, so it moves with it. Importing this file is enough to have it built.
 */
import * as THREE from 'three';
import type { Collider } from '../core/collide.ts';
import { rng } from '../core/noise.ts';
import { addFloor } from '../island/deck.ts';
import { ROADS, VERGE, along } from '../island/plan.ts';
import { claim, register, type Square } from '../island/squares.ts';
import { L } from '../world/bake.ts';
import { Kit, type V3 } from '../world/kit.ts';
import { GREEN, Plants } from '../world/plants.ts';
import { bench, bicycle, lamp, lowTable, plasticStool, pole } from './bits.ts';
import { Quarter, plotColliders, type Plot } from './quarter.ts';
import { SCHOOL, School, pavement, schoolColliders, schoolDoors, type Place } from './school.ts';

const WHITE = 0xf3f1ea, R = ROADS.find(r => r.id === 'school')!, EDGE = along(R, 60).half + VERGE, WALK = 2.6, LINE = EDGE + WALK, UP = 0.05, PI = Math.PI;
/** Metres along the road: the school's middle, the square's, and where the straight pieces run. */
const AT = 58, MID = AT + 6.4, HALF = 12, DEEP = 21, FIRST = [25, 98], SECOND = [146, 232], GATE = 14.3;
type Side = 1 | -1;
/** A place beside the road looking at it: `out` metres from its middle line. */
const beside = (s: number, side: Side, out: number) => { const p = along(R, s, side * out); return { x: p.x, y: p.y, z: p.z, rot: Math.atan2(side * p.dz, -side * p.dx) }; };
const at = (p: Place, x: number, z: number) => { const c = Math.cos(p.rot), s = Math.sin(p.rot); return { x: p.x + x * c + z * s, z: p.z - x * s + z * c }; };

export const ACADEMY: Place = (p => ({ ...p, y: p.y + 0.06 }))(beside(AT, -1, EDGE + GATE)); // clear of the meadow under it
export const ACADEMY_DOORS = schoolDoors(ACADEMY);
/** The square: its own frame, front (+Z) towards the road. */
const SQUARE_AT: Place = beside(MID, 1, EDGE);

/** Both ends of every row: metres along, side of the road, and which way the wall looks. */
const ENDS: [number, Side, number][] = [];
export const HOUSES: Plot[] = (() => {
  const o: Plot[] = [], r = rng(515), row = (a: number, b: number, side: Side) => { let s = a, n = 0, last = a; ENDS.push([a, side, side]); while (true) { const w = [3.4, 3.6, 4, 4.2, 4.6][Math.floor(r() * 5)]; if (s + w > b) break; const p = beside(s + w / 2, side, LINE); o.push({ x: p.x, y: p.y + UP, z: p.z, rot: p.rot, w, kind: 'nhà ống', seed: 100 + o.length * 3, walk: 0 }); s += w; last = s; if (++n % 6 === 0) s += 1.8; } ENDS.push([last, side, -side]); };
  row(FIRST[0], AT - 6.6, -1); row(AT + SCHOOL.site.x1 + 1.4, FIRST[1], -1); row(FIRST[0], MID - HALF - 0.6, 1); row(MID + HALF + 0.6, FIRST[1], 1); row(SECOND[0], SECOND[1], -1); row(SECOND[0], SECOND[1], 1); return o;
})();

{ // ground that is taken, and the pavements one walks on
  const box = (s0: number, s1: number, a: number, b: number) => { const p = along(R, (s0 + s1) / 2, (a + b) / 2), turned = Math.abs(p.dx) < 0.5, u = (s1 - s0) / 2, v = (b - a) / 2; return { x: p.x, z: p.z, hx: turned ? v : u, hz: turned ? u : v }; };
  claim(box(FIRST[0] - 6, FIRST[1] + 2, -LINE - 13, LINE + 13)); claim(box(SECOND[0] - 2, SECOND[1] + 2, -LINE - 13, LINE + 13)); claim(box(AT - 6, AT + 19, -EDGE - GATE - 24, -LINE)); claim(box(MID - HALF, MID + HALF, LINE, EDGE + DEEP + 0.5));
  for (const [a, b, s0, s1] of [[-LINE, LINE, ...FIRST], [-LINE, LINE, ...SECOND], [EDGE, EDGE + DEEP, MID - HALF, MID + HALF]] as number[][]) { const q = box(s0, s1, a, b), y = along(R, (s0 + s1) / 2).y + UP, m = along(R, (s0 + s1) / 2); addFloor({ x0: q.x - q.hx, x1: q.x + q.hx, z0: q.z - q.hz, z1: q.z + q.hz }, (x, z) => { const d = Math.abs(-(x - m.x) * m.dz + (z - m.z) * m.dx); return d > EDGE ? y : -1e9; }); }
  const c = at(ACADEMY, 6.4, -4); addFloor({ x0: c.x - 14, x1: c.x + 14, z0: c.z - 20, z1: c.z + 20 }, (x, z) => { const dx = x - ACADEMY.x, dz = z - ACADEMY.z, cs = Math.cos(ACADEMY.rot), sn = Math.sin(ACADEMY.rot), u = dx * cs - dz * sn, v = dx * sn + dz * cs, W = SCHOOL.w / 2; return u > SCHOOL.site.x0 && u < SCHOOL.site.x1 && v > SCHOOL.site.z0 && v < GATE ? ACADEMY.y! + (u > -W && u < W && v > -SCHOOL.d && v < 0.12 ? SCHOOL.floor : 0.01) : -1e9; });
}

/** The penguin of the school in painted stone, 2.7 m tall, reading. Origin between its feet, looking down +Z. */
export function penguinStatue(k: Kit) {
  const COAT = 0x20312e, fine = k.detail > 0.6, paint = (c: number, rough = 0.75) => k.mat(L.plain, c, { weather: 1, vary: 0.02, rough }), body = (y: number): number => { const t = Math.min(1, Math.max(0, (y - 0.12) / 1.75)); return 0.8 * Math.pow(Math.sin(PI * (0.13 + 0.72 * t)), 0.75) * (1 - 0.18 * t); };
  const N = fine ? 16 : 9, prof = Array.from({ length: N + 1 }, (_, i): [number, number] => { const y = 0.12 + (1.75 * i) / N; return [i ? body(y) : 0.001, y]; }); paint(COAT).lathe(prof, fine ? 30 : 16, 0, 0, 0, 1, 0.88);
  // white front, laid on the body
  paint(0xf5f2e8); k.sheet(fine ? 14 : 8, fine ? 14 : 8, (u, v) => { const q = (u - 0.5) * 2, y = 0.2 + 1.5 * v, a = q * 0.95 * Math.sqrt(Math.max(0.02, 1 - (2 * v - 1) ** 2)), r = body(y) + 0.012; return [Math.sin(a) * r, y, Math.cos(a) * r * 0.88]; });
  // head with its cheeks, eyes and beak
  paint(COAT).rock(0.56, 0.54, 0.54, 0, 2.17, 0, { det: fine ? 3 : 2, rough: 0, sq: 0 }); paint(0xf5f2e8); for (const s of [-1, 1]) k.rock(0.27, 0.3, 0.16, s * 0.2, 2.13, 0.41, { det: 2, rough: 0, sq: 0 }); k.rock(0.36, 0.2, 0.16, 0, 1.98, 0.4, { det: 2, rough: 0, sq: 0 });
  for (const s of [-1, 1]) { paint(0x14181a, 0.25).rock(0.062, 0.085, 0.04, s * 0.2, 2.22, 0.555, { det: 2, rough: 0, sq: 0 }); paint(0xffffff, 0.3).rock(0.02, 0.024, 0.014, s * 0.2 + 0.02, 2.25, 0.592, { det: 1, rough: 0, sq: 0 }); }
  paint(0xf2a922, 0.6).rock(0.15, 0.055, 0.2, 0, 2.07, 0.6, { det: 2, rough: 0, sq: 0 }); k.rock(0.11, 0.035, 0.13, 0, 2.015, 0.58, { det: 2, rough: 0, sq: 0 }); for (const s of [-1, 1]) { k.rock(0.27, 0.09, 0.36, s * 0.31, 0.09, 0.32, { det: 2, rough: 0, sq: 0.2, ry: -s * 0.25 }); }
  // school cap and scarf in the school's green
  paint(0x1d4a36).rock(0.42, 0.2, 0.42, 0, 2.58, -0.04, { det: 2, rough: 0, sq: 0 }); k.box(1.0, 0.045, 1.0, 0, 2.77, -0.04, { r: [0.06, 0.75, 0], b: 0.012 }); paint(0xf2c53d).cyl([0, 2.8, -0.04], [0.5, 2.75, 0.24], 0.014, 0.014, 6); k.cyl([0.5, 2.75, 0.24], [0.5, 2.45, 0.26], 0.03, 0.045, 7);
  paint(0x12b08f); k.tube(Array.from({ length: 21 }, (_, i): V3 => { const a = (i / 20) * 2 * PI; return [Math.sin(a) * 0.5, 1.74 + 0.03 * Math.cos(a * 2), Math.cos(a) * 0.46]; }), 0.095, 9); k.box(0.2, 0.6, 0.06, 0.34, 1.46, 0.52, { r: [-0.12, 0.35, 0.08], b: 0.02 });
  // wings round an open book
  paint(COAT); for (const s of [-1, 1]) k.sheet(fine ? 8 : 5, 5, (u, v) => { const t = u, y = 1.55 - 0.62 * t + 0.1 * t * t, x = s * (0.7 + 0.13 * Math.sin(t * PI) - 0.42 * t * t), z = 0.02 + 0.78 * t; const w = 0.17 * Math.sqrt(Math.max(0.05, 1 - (1.7 * t - 0.75) ** 2)), a = v * 2 * PI; return [x + Math.cos(a) * 0.05, y + Math.sin(a) * w, z]; }, { flip: s > 0 });
  k.push(0, 1.05, 0.86, 0, -0.75); for (const s of [-1, 1]) { k.push(0, 0, 0, 0, 0, s * 0.16); paint(0xf2c53d, 0.6).box(0.46, 0.66, 0.03, s * 0.23, 0, -0.03, { b: 0.008 }); paint(0xfbfaf4).box(0.42, 0.6, 0.05, s * 0.215, 0, 0.005, { b: 0.012 }); paint(0x5c6a6a); for (let i = 0; i < 5; i++) k.box(0.3, 0.02, 0.004, s * 0.22, 0.2 - i * 0.1, 0.032, { b: 0 }); k.pop(); } k.pop();
}
/** Flame tree, the tree of every Vietnamese schoolyard: a flat wide crown with red blossom. */
function flameTree(k: Kit, pl: Plants, x: number, y: number, z: number, s: number, seed: number) {
  const r = rng(seed), top = 3.1 * s; k.mat(L.bark, 0xa99a86, { weather: 3 }).tube([[x, y - 0.1, z], [x + 0.08 * s, y + top * 0.5, z], [x - 0.05, y + top, z + 0.05]], t => (0.21 - 0.07 * t) * s, k.detail > 0.6 ? 10 : 6); const tips: V3[] = [], n = 7;
  for (let i = 0; i < n; i++) { const a = i * 2.4 + r(), l = (1.7 + r() * 1.3) * s, e: V3 = [x + Math.cos(a) * l, y + top + (1.0 + r() * 0.7) * s, z + Math.sin(a) * l]; k.tube([[x, y + top - 0.25, z], [x + Math.cos(a) * l * 0.5, y + top + 0.75 * s, z + Math.sin(a) * l * 0.5], e], t => (0.1 - 0.075 * t) * s, 5); tips.push(e, [(e[0] + x) / 2 + (r() - 0.5) * s, e[1] + 0.25 * s, (e[2] + z) / 2 + (r() - 0.5) * s]); }
  k.mat(L.leafy, 0x8fae4e, { weather: 0, vary: 0.12, glow: 0.08 }); for (const t of tips) { k.rock(0.62 * s, 0.15 * s, 0.62 * s, t[0], t[1] + 0.1, t[2], { det: 1, rough: 0.35, sq: 0 }); const m = pl.count(95), big = pl.density < 0.5 ? 1.7 : pl.density < 1 ? 1.25 : 1; for (let i = m; i--;) { const a = r() * 6.283, q = Math.sqrt(r()) * 1.15 * s, h = (r() - 0.55) * 0.6 * s, d: V3 = [Math.cos(a), 0.1 + 0.3 * r(), Math.sin(a)]; pl.leaf([t[0] + Math.cos(a) * q, t[1] + h, t[2] + Math.sin(a) * q], d, [0, 1, 0], 0.34 * big, 0.13 * big, [0x6f9f3c, 0x8cb84c, 0x5f9438][i % 3], { droop: 0.35, sway: 0.12 }); } for (let i = pl.count(26); i--;) { const a = r() * 6.283, q = Math.sqrt(r()) * 1.1 * s; pl.flower([t[0] + Math.cos(a) * q, t[1] + (0.2 + 0.2 * r()) * s, t[2] + Math.sin(a) * q], [Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4], 0.12 * big, 4, r() < 0.8 ? 0xe2391f : 0xf0672c, 0xf6d27a, { cup: 0.5, wide: 1.3, sway: 0.1 }); } }
}
const TREES: [x: number, z: number, s: number][] = [[-8.4, -5.2, 1.05], [8.4, -5.2, 1.1], [-8.6, -15.6, 1.15], [8.6, -15.6, 1]], SEATS: [number, number, number][] = [[-4.2, -4.4, PI], [4.2, -4.4, PI], [-9.4, -10.4, PI / 2], [9.4, -10.4, -PI / 2]], LAMPS: [number, number][] = [[-5.6, -18.6], [5.6, -18.6]], CENTRE = -11;
/** The square in its own frame, the road along z = 0, the ground going back to -DEEP. */
function square(k: Kit, pl: Plants, sheet: (x0: number, z0: number, x1: number, z1: number, y: number) => void) {
  k.mat(L.flags, 0xe9dcc4, { weather: 2, vary: 0 }); sheet(-HALF, -DEEP, HALF, 0, UP); const n = k.detail > 0.6 ? 44 : 22, ring = (r0: number, r1: number, y: number) => k.sheet(n, 1, (u, v) => { const a = u * 2 * PI, r = r0 + (r1 - r0) * v; return [Math.cos(a) * r, y, CENTRE + Math.sin(a) * r]; }); k.mat(L.setts, 0x6fa59a, { weather: 1, vary: 0 }); ring(4.6, 3.9, UP + 0.006); k.mat(L.setts, 0xc9705c, { weather: 1, vary: 0 }); ring(3.9, 1.7, UP + 0.006);
  k.mat(L.stone, 0xe6dcc8, { weather: 2 }).lathe([[1.75, 0], [1.75, 0.2], [1.4, 0.2], [1.4, 0.4], [1.2, 0.44], [1.12, 0.95], [1.22, 1.0], [1.22, 1.1], [0.001, 1.1]], n, 0, UP, CENTRE); k.push(0, UP + 1.1, CENTRE, 0, 0, 0, 1.25); penguinStatue(k); k.pop();
  k.mat(L.metal, 0xc9a55c, { metal: 0.6, weather: 1 }).box(0.9, 0.34, 0.03, 0, UP + 0.7, CENTRE + 1.17, { b: 0.01, r: [-0.13, 0, 0] });
  TREES.forEach(([x, z, s], i) => { k.mat(L.stone, 0xddd2bd, { weather: 3 }).lathe([[1.0, 0], [1.0, 0.42], [0.74, 0.42], [0.74, 0.3]], k.detail > 0.6 ? 24 : 12, x, UP, z); k.mat(L.dirt, 0xc9b49a, { weather: 0 }).lathe([[0.76, 0.32], [0.001, 0.34]], 14, x, UP, z); flameTree(k, pl, x, UP + 0.3, z, s, 60 + i); });
  for (const [x, z, ry] of SEATS) { k.push(x, UP, z, ry); bench(k); k.pop(); } for (const [x, z] of LAMPS) { k.push(x, UP, z); lamp(k); k.pop(); }
  // low hedge round the three closed sides, open in the middle at the back
  k.mat(L.stone, 0xddd2bd, { weather: 3 }); for (const s of [-1, 1]) { k.box(0.5, 0.34, DEEP - 4, s * (HALF - 0.35), UP + 0.17, -DEEP / 2 - 1.6, { b: 0.02 }); k.box(HALF - 2.4, 0.34, 0.5, s * (HALF + 1.6) / 2, UP + 0.17, -DEEP + 0.35, { b: 0.02 }); }
}

/** What children might paint on a wall: a penguin reading under a flame tree, letters flying out of the book, rice fields and the sea behind. */
async function painting(size: number, aniso: number): Promise<THREE.Mesh> {
  const W = 1000, H = 740, c = document.createElement('canvas'); c.width = size; c.height = Math.round((size * H) / W); const g = c.getContext('2d')!, r = rng(66), D = '"Bricolage Grotesque Variable", "Bricolage Grotesque", sans-serif'; await document.fonts.load(`800 60px ${D}`, 'Ướ').catch(() => {}); g.scale(size / W, size / W);
  const fill = (col: string, d: string) => { g.fillStyle = col; g.fill(new Path2D(d)); }, dot = (x: number, y: number, q: number, col: string) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); };
  g.fillStyle = '#8fd0dc'; g.fillRect(0, 0, W, H); dot(820, 150, 120, '#ffe9a6'); dot(820, 150, 84, '#ffd257'); for (const [x, y, s] of [[180, 120, 1], [480, 80, 0.8], [640, 210, 0.7]]) for (const [a, b, q] of [[-50, 8, 30], [-12, -8, 42], [34, 6, 32]]) dot(x + a * s, y + b * s, q * s, '#ffffff');
  fill('#5aa9a0', 'M0 420C120 300 210 330 300 400C380 300 480 290 580 400C700 320 860 330 1000 410V740H0Z'); fill('#2f9fb5', 'M0 440C300 420 700 420 1000 440V740H0Z'); fill('#a9cf5c', 'M0 520C240 470 520 480 1000 510V740H0Z'); g.strokeStyle = '#7fb043'; g.lineWidth = 7; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(i * 150 - 100, 740); g.quadraticCurveTo(i * 90 + 100, 600, i * 60 + 240, 500); g.stroke(); }
  g.strokeStyle = '#7a4f35'; g.lineCap = 'round'; for (const [w, d] of [[34, 'M130 740C150 620 120 540 160 440'], [18, 'M150 500C110 440 80 420 50 400'], [18, 'M158 460C210 400 260 390 300 370']] as const) { g.lineWidth = w; g.stroke(new Path2D(d)); } for (let i = 0; i < 46; i++) dot(10 + r() * 330, 300 + r() * 110, 22 + r() * 22, ['#4f9a4a', '#6fb04c', '#3f8a48'][i % 3]); for (let i = 0; i < 70; i++) dot(r() * 350, 285 + r() * 120, 8 + r() * 9, i % 4 ? '#ef4f36' : '#ff8a4a');
  // the penguin sits on a pile of books with an open one before it
  for (const [x, y, w, col] of [[400, 660, 250, '#d9503a'], [415, 620, 225, '#f2c53d'], [395, 580, 240, '#2f6fb0']] as const) { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, 38, 8); g.fill(); g.fillStyle = '#fbf7ea'; g.fillRect(x + 16, y + 9, w - 16, 20); }
  const el = (x: number, y: number, a: number, b: number, col: string, t = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, a, b, t, 0, 7); g.fill(); }; el(520, 440, 118, 148, '#20312e'); el(520, 466, 84, 112, '#fbf7ea'); el(520, 270, 98, 90, '#20312e'); for (const s of [-1, 1]) { el(520 + s * 36, 284, 44, 48, '#fbf7ea'); el(520 + s * 34, 278, 13, 17, '#15191a'); dot(520 + s * 34 + 5, 272, 5, '#ffffff'); el(520 + s * 56, 312, 13, 8, '#f6a7a0'); el(520 + s * 62, 582, 44, 18, '#f2a922'); el(520 + s * 104, 470, 26, 82, '#20312e', s * 0.75); } fill('#f2a922', 'M492 302Q520 284 548 302Q520 336 492 302Z'); fill('#12b08f', 'M432 344Q520 384 608 344L612 372Q520 412 428 372Z'); fill('#1d4a36', 'M400 196L520 150L640 196L520 240Z'); g.strokeStyle = '#f2c53d'; g.lineWidth = 6; g.stroke(new Path2D('M520 196L622 214V262'));
  fill('#f2c53d', 'M386 470L520 500L654 470V574L520 606L386 574Z'); fill('#ffffff', 'M398 462Q460 456 520 488V592Q460 562 398 566Z'); fill('#f1f4f4', 'M642 462Q580 456 520 488V592Q580 562 642 566Z'); g.strokeStyle = '#9fb4b8'; g.lineWidth = 4; for (let i = 0; i < 4; i++) { g.stroke(new Path2D(`M416 ${484 + i * 20}Q460 ${480 + i * 20} 504 ${504 + i * 20}`)); g.stroke(new Path2D(`M624 ${484 + i * 20}Q580 ${480 + i * 20} 536 ${504 + i * 20}`)); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; [['A', 690, 430, 70, '#ef5a3c'], ['b', 742, 350, 58, '#2f6fb0'], ['C', 700, 260, 76, '#12a184'], ['d', 790, 270, 54, '#8a4fa0'], ['E', 870, 330, 64, '#ef5a3c'], ['f', 850, 420, 56, '#f2a922']].forEach(([t, x, y, z, col], i) => { g.save(); g.translate(x as number, y as number); g.rotate((i % 2 ? 1 : -1) * 0.18); g.font = `800 ${z}px ${D}`; g.lineWidth = 14; g.strokeStyle = '#ffffff'; g.strokeText(t as string, 0, 0); g.fillStyle = col as string; g.fillText(t as string, 0, 0); g.restore(); });
  g.font = `800 62px ${D}`; g.lineWidth = 16; g.strokeStyle = '#1d4a36'; g.strokeText('Học vui mỗi ngày!', 700, 688, 520); g.fillStyle = '#fff6d8'; g.fillText('Học vui mỗi ngày!', 700, 688, 520);
  g.fillStyle = 'rgba(232,218,188,.13)'; for (let i = 0; i < 500; i++) { g.beginPath(); g.ellipse(r() * W, r() * H, 1 + r() * r() * 11, 1 + r() * 5, r() * 3, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; const [s, side, e] = ENDS[MURAL], p = beside(s, side, LINE), m = new THREE.Mesh(new THREE.PlaneGeometry(10, 7.4), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 })); m.name = 'school-mural'; m.receiveShadow = true;
  const o = new THREE.Object3D(); o.position.set(p.x, p.y + UP, p.z); o.rotation.y = p.rot; const q = new THREE.Object3D(); q.position.set(0.3, 4.5, -6); q.rotation.y = (e * PI) / 2; q.translateZ(0.05); o.add(q); o.updateMatrixWorld(true); m.applyMatrix4(q.matrixWorld); return m;
}
let quarter: Quarter | undefined, school: School | undefined, street: THREE.Group | undefined, small: THREE.Mesh[] = [];
const holds = (sq: Square, p: Place) => sq.holds(p.x, p.z);
/** Pavements, square, poles and what stands on them, all in world space. */
function* furnish(k: Kit, f: Kit, pl: Plants, fp: Plants): Generator<void> {
  const strip = (s0: number, s1: number, a: number, b: number, y: number) => { const n = Math.max(1, Math.round((s1 - s0) / 3)), st = k.n; for (let i = 0; i <= n; i++) for (const e of [Math.min(a, b), Math.max(a, b)]) { const p = along(R, s0 + ((s1 - s0) * i) / n, e); k.v(p.x, p.y + y, p.z, 0, 1, 0, p.x, p.z); } for (let i = 0; i < n; i++) { const q = st + i * 2; k.quad(q, q + 1, q + 3, q + 2); } };
  const kerb = (s0: number, s1: number, side: Side) => { for (let s = s0; s < s1 - 0.1; s += 4) { const p = along(R, s, side * (EDGE + 0.08)), q = along(R, Math.min(s1, s + 4), side * (EDGE + 0.08)); k.mat(L.stone, 0xcfcac0, { weather: 4 }).beam([p.x, p.y - 0.02, p.z], [q.x, q.y - 0.02, q.z], 0.18, 0.16, { b: 0.015 }); } };
  /** The pavement does not stop with a cut: its corner is rounded, with the kerb going round it. */
  const round = (s: number, dir: number, side: Side) => { const R0 = LINE + 0.4 - EDGE, n = k.detail > 0.6 ? 10 : 6, P = (a: number, q: number) => { const o = along(R, s + dir * Math.sin(a) * q, side * (EDGE + R0 - Math.cos(a) * q)); return [o.x, o.y + UP, o.z] as V3; }, c = k.v(...P(0, 0), 0, 1, 0, ...([P(0, 0)[0], P(0, 0)[2]] as [number, number])), flip = dir * side < 0; let was = -1; for (let i = 0; i <= n; i++) { const a = (i / n) * PI / 2, p = P(a, R0), v = k.v(...p, 0, 1, 0, p[0], p[2]); if (was >= 0) { if (flip) k.tri(c, was, v); else k.tri(c, v, was); } was = v; } k.mat(L.stone, 0xcfcac0, { weather: 4 }); for (let i = 0; i < n; i++) { const p = P((i / n) * PI / 2, R0 + 0.02), q = P(((i + 1) / n) * PI / 2, R0 + 0.02); p[1] -= 0.07; q[1] -= 0.07; k.beam(p, q, 0.18, 0.16, { b: 0 }); } };
  for (const [s0, s1] of [[FIRST[0] - 4, 240]]) for (const side of [-1, 1] as Side[]) { k.mat(L.flags, 0xd9cdb8, { weather: 3, vary: 0 }); round(s0, -1, side); round(s1, 1, side); k.mat(L.flags, 0xd9cdb8, { weather: 3, vary: 0 }); const gap: number[][] = side < 0 ? [[s0, AT - 5.6], [AT + 18.4, s1]] : [[s0, s1]]; for (const [a, b] of gap) { strip(a, b, side * EDGE, side * (LINE + 0.4), UP); kerb(a, b, side); } } yield;
  const Q = SQUARE_AT; for (const [q, w] of [[k, pl], [f, fp]] as const) { q.push(Q.x, Q.y!, Q.z, Q.rot); if (q === k) { const local = new Plants(() => 0, w.density, 91); square(k, turned(local, Q, w), (x0, z0, x1, z1, y) => { const n = 6, s = k.n; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) k.v(x0 + ((x1 - x0) * i) / n, y, z0 + ((z1 - z0) * j) / n, 0, 1, 0, x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * j) / n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = s + j * (n + 1) + i; k.quad(a, a + n + 1, a + n + 2, a + 1); } }); } q.pop(); } yield;
  // poles down the north side, cables between them
  const P: V3[] = []; for (const s of POLES) { const p = beside(s, -1, EDGE + 0.45); k.push(p.x, p.y + UP, p.z, p.rot); pole(k); k.pop(); P.push([p.x, p.y + UP, p.z]); } k.mat(L.plain, 0x1f1f1e, { weather: 0, vary: 0.02 }); const m = k.detail > 0.6 ? 8 : 5;
  for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j < (k.detail > 0.9 ? 5 : k.detail > 0.6 ? 3 : 2); j++) { const [a, b] = [P[i], P[i + 1]], h = j < 2 ? 7.94 : 6.3 - j * 0.09, o = j < 2 ? (j ? 0.5 : -0.5) : 0.16; k.tube(Array.from({ length: m + 1 }, (_, n): V3 => { const t = n / m; return [a[0] + (b[0] - a[0]) * t, a[1] + h - (0.5 + j * 0.12) * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t + o * 0.4]; }), 0.014, 4); } yield;
  // what neighbours have put out: tables, bicycles, plants
  const r = rng(77); HOUSES.forEach((h, i) => { const t = r(); if (t > (f.detail < 0.6 ? 0.4 : 0.62) || (f.detail < 0.6 && i % 2)) return; f.push(h.x, h.y!, h.z, h.rot); if (t < 0.2) { f.push(-h.w * 0.2, 0, 1.3); lowTable(f, i % 2 ? 0xc9402f : 0x2f6fb0); f.pop(); for (let j = 0; j < 3; j++) { const a = j * 2.1 + r(); plasticStool(f, -h.w * 0.2 + Math.cos(a) * 0.62, 1.3 + Math.sin(a) * 0.55, [0xc9402f, 0x2f6fb0, 0x2f8f6a][(i + j) % 3]); } } else if (t < 0.42) { f.push(h.w * 0.2, 0, 1.55, 0.12); bicycle(f, [0xc9503a, 0x3f7f8a, 0x3f8a55, 0xe0b04a][i % 4]); f.pop(); } else { const c = at({ x: h.x, z: h.z, rot: h.rot }, h.w * 0.36, 0.62); f.mat(L.tile, [0xb5643c, 0x4f7a86, 0xd9cbb0][i % 3], { weather: 3 }).lathe([[0.001, 0], [0.17, 0], [0.24, 0.34], [0.26, 0.42], [0.22, 0.42], [0.001, 0.38]], 14, h.w * 0.36, 0, 0.62); fp.bushy(c.x, c.z, 0.34, 0.75, 120, [GREEN.deep, GREEN.mid, 0x5a8f34], 0.09, h.y! + 0.36); } f.pop(); }); yield;
  // end walls nobody has built against: old paint to the neighbour's roof line, rain streaks, small barred windows and some bricked up
  ENDS.forEach(([s, side, e], n) => {
    const p = beside(s, side, LINE), q = rng(900 + n), art = n === MURAL, X = 5.7, TOP = 9.9; k.push(p.x, p.y + UP, p.z, p.rot); k.push(0, 0, -6, e * PI / 2);
    const painted = art || n % 3 !== 1; if (painted) { k.mat(L.plaster, [0xe3cf9f, 0, 0xa9c7ba, 0xdcb8a4, 0, 0xb4c6cf][n % 6] || 0xe9ddb8, { weather: 7, vary: 0, glow: TOP / 25.5 }); k.quad(k.v(-X, 0, 0.025, 0, 0, 1, 0, 0), k.v(X, 0, 0.025, 0, 0, 1, 2 * X, 0), k.v(X, TOP, 0.025, 0, 0, 1, 2 * X, TOP), k.v(-X, TOP, 0.025, 0, 0, 1, 0, TOP)); }
    if (painted) k.mat(L.stone, 0xc9c2b2, { weather: 6 }).box(X * 2 + 0.1, 0.1, 0.12, 0, TOP + 0.03, 0.05, { b: 0 }); const pipe = art ? -5.35 : 5.1; k.mat(L.plain, 0xb9bdb6, { weather: 3 }).cyl([pipe, 0.1, 0.1], [pipe, TOP, 0.1], 0.05, 0.05, 7, false); for (const y of [1.5, 5, 8.5]) k.box(0.16, 0.05, 0.12, pipe, y, 0.07, { b: 0 });
    const off = art ? 0 : (q() - 0.5) * 1.2, turn = n % 2 ? -1 : 1; for (const [x0, y, w, h, kind] of (art ? [[-3.6, 9.0, 0.7, 0.6, 1], [3.4, 9.0, 0.7, 0.6, 1], [0.2, 9.0, 0.7, 0.6, 0]] : [[-3.4, 5.1, 0.95, 1.2, 0], [0.9, 5.3, 0.6, 0.6, 1], [3.5, 5.1, 0.95, 1.2, 1], [-3.4, 8.2, 0.95, 1.2, 1], [0.9, 8.4, 0.6, 0.6, 0], [3.5, 8.2, 0.95, 1.2, 0], [-1.4, 2.0, 1.0, 1.3, 0]]) as [number, number, number, number, number][]) { const x = x0 * turn + off; if (!art && q() < 0.22) continue;
      k.mat(L.stone, 0xd6cfbf, { weather: 5 }); k.box(w + 0.24, 0.07, 0.2, x, y - h / 2 - 0.03, 0.1, { b: 0 }); if (!kind) { k.mat(L.brick, 0xd09a80, { weather: 3 }).box(w, h, 0.02, x, y, 0.025, { b: 0, uv: 'local' }); continue; } k.box(w + 0.3, 0.06, 0.36, x, y + h / 2 + 0.08, 0.2, { b: 0 });
      k.mat(L.plain, 0x2f393d, { weather: 0, rough: 0.35, vary: 0 }).box(w, h, 0.02, x, y, 0.03, { b: 0 }); k.mat(L.plain, 0xe4e6e2, { weather: 3, vary: 0 }); k.box(0.05, h, 0.05, x, y, 0.05, { b: 0 }); k.box(w, 0.05, 0.05, x, y + h * 0.12, 0.05, { b: 0 }); if (k.detail > 0.9) for (let i = 0; i <= 5; i++) k.box(0.016, h, 0.016, x - w / 2 + (i * w) / 5, y, 0.12, { b: 0 });
    }
    if (!art) { k.mat(L.metal, 0xe6e6de, { weather: 3 }).box(0.8, 0.55, 0.3, 0.9, 4.2, 0.2, { b: 0.02 }); k.mat(L.plain, 0x4a4e4c, { weather: 0 }).box(0.42, 0.42, 0.01, 0.78, 4.2, 0.352, { b: 0 }); } k.pop(); k.pop();
  }); yield;
  // the school's own bicycles in a row beside the square
  for (let i = 0; i < 7; i += f.detail < 0.6 ? 2 : 1) { const c = at(Q, -HALF + 1.6 + i * 0.62, -2.0); f.push(c.x, Q.y! + UP, c.z, Q.rot + PI / 2 + 0.05 * (i % 3)); bicycle(f, [0x2f6fb0, 0xc9503a, 0x3f8a55, 0xe0b04a, 0xe58aa0, 0x35566f, 0xc9503a][i]); f.pop(); }
}
/** The end wall that carries the school's painting. */
const MURAL = ENDS.findIndex(([q, side]) => side > 0 && q > MID && q < MID + HALF + 2);
const POLES = [18, 44, 80, 112, 146, 178, 210, 240];
/** Plants are written in world space: this one turns what is written in a place's frame. */
function turned(l: Plants, p: Place, to: Plants): Plants {
  const c = Math.cos(p.rot), s = Math.sin(p.rot), P = (v: V3): V3 => [p.x + v[0] * c + v[2] * s, (p.y ?? 0) + v[1], p.z - v[0] * s + v[2] * c], D = (v: V3): V3 => [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
  l.leaf = (a, d, up, ...o) => to.leaf(P(a), D(d), D(up), ...o); l.flower = (a, d, ...o) => to.flower(P(a), D(d), ...o); return l;
}
export const streetSolids = (): Collider[] => {
  const Q = SQUARE_AT, b = (x: number, z: number, hx: number, hz: number, top?: number): Collider => ({ t: 'b', ...at(Q, x, z), hx, hz, rot: Q.rot, ...(top ? { top } : {}) }), y = Q.y!;
  return [{ t: 'c', ...at(Q, 0, CENTRE), r: 1.75 }, ...TREES.map(([x, z]): Collider => ({ t: 'c', ...at(Q, x, z), r: 1, top: y + 0.5 })), ...TREES.map(([x, z, s]): Collider => ({ t: 'c', ...at(Q, x, z), r: 0.24 * s })), ...SEATS.map(([x, z, ry]) => b(x, z, ry === PI ? 0.92 : 0.36, ry === PI ? 0.36 : 0.92, y + 0.55)), ...LAMPS.map(([x, z]): Collider => ({ t: 'c', ...at(Q, x, z), r: 0.17 })),
    ...[-1, 1].flatMap(s => [b(s * (HALF - 0.35), -DEEP / 2 - 1.6, 0.25, (DEEP - 4) / 2, y + 0.4), b((s * (HALF + 1.6)) / 2, -DEEP + 0.35, (HALF - 2.4) / 2, 0.25, y + 0.4)]), ...POLES.map((s): Collider => { const p = beside(s, -1, EDGE + 0.45); return { t: 'c', x: p.x, z: p.z, r: 0.18 }; }), b(-HALF + 3.4, -2.0, 2.2, 0.55, y + 1)];
};

register({
  id: 'academy', radius: { low: 190, medium: 280, high: 420, ultra: 520 },
  async start(h) {
    const tier = h.tier, mats = { built: h.built, plant: h.plant, glass: h.glass }, detail = [0.45, 0.8, 1][tier], dens = [0.16, 0.55, 1][tier];
    const q = new Quarter(); quarter = q; await q.build(h.ctx, mats, tier, HOUSES.length, [], true); if (quarter !== q) { q.dispose(); return; } h.root.add(q.group);
    const s = new School(h.ctx, ACADEMY); school = s; await s.build(mats, tier); if (school !== s) { s.dispose(); return; }
    const k = new Kit(() => 0, detail, 701), f = new Kit(() => 0, detail, 702), pl = new Plants(() => 0, dens, 703), fp = new Plants(() => 0, dens, 704), y = new Kit(() => 0, detail, 705), yp = new Plants(() => 0, dens, 706); for (const _ of furnish(k, f, pl, fp)) await new Promise(r => setTimeout(r)); pavement(y, yp, 14, SCHOOL.site.x0 - 0.4, SCHOOL.site.x1 + 0.4);
    const g = new THREE.Group(); g.name = 'school street'; small = []; for (const [geo, mat, name, near] of [[k.build(), h.built, 'street', 0], [pl.build(), h.plant, 'street-trees', 0], [f.build(), h.built, 'street-small', 1], [fp.build(), h.plant, 'street-pots', 1], [y.build(), h.built, 'schoolyard', 2], [yp.build(), h.plant, 'schoolyard-tree', 2]] as const) { const o = new THREE.Mesh(geo, mat); o.name = name; o.castShadow = near !== 1 || tier > 1; o.receiveShadow = true; if (near === 2) s.group.add(o); else g.add(o); if (near === 1) small.push(o); }
    g.add(await painting(tier ? 1024 : 512, Math.min(8, h.ctx.renderer.capabilities.getMaxAnisotropy()))); street = g; await h.ctx.renderer.compileAsync(s.group, h.ctx.camera, h.ctx.scene).catch(() => {});
  },
  make(sq) {
    const mine = HOUSES.filter(p => sq.holds(p.x, p.z)), ids = mine.length ? quarter!.add(mine) : [], group = new THREE.Group(), colliders = [...plotColliders(mine)]; let any = mine.length > 0;
    if (holds(sq, ACADEMY)) { group.add(school!.group); colliders.push(...schoolColliders(ACADEMY)); any = true; } if (holds(sq, SQUARE_AT)) { group.add(street!); colliders.push(...streetSolids()); any = true; }
    const near = [55, 80, 130][sq.tier]; return any ? { group, colliders, dispose: () => { quarter?.remove(ids); group.clear(); }, ...(holds(sq, SQUARE_AT) ? { see: (d: number) => { for (const o of small) o.visible = d < near; } } : {}) } : null;
  },
  update(eye) { quarter?.update(eye); school?.update(); },
  stop() { quarter?.dispose(); school?.dispose(); street?.traverse(o => { if (!(o instanceof THREE.Mesh)) return; o.geometry.dispose(); if (o.name === 'school-mural') { const m = o.material as THREE.MeshStandardMaterial; m.map?.dispose(); m.dispose(); } }); quarter = school = street = undefined; small = []; },
});
