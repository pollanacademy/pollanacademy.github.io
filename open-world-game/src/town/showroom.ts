/** The vehicle showroom and workshop behind market street: a seaside motor house of the thirties, with patterned cement tiles inside. */
import { KERB, SHOWROOM } from '../core/town.ts';
import { rng } from '../core/noise.ts';
import { VEHICLES } from '../vehicles/garage.ts';
import { L } from '../world/bake.ts';
import type { Kit, V3 } from '../world/kit.ts';
import type { Plants } from '../world/plants.ts';
import { gutter, lantern, ridge, tiledSlope, wall, type Hole } from '../world/joinery.ts';
import { potPlant, stool } from './bits.ts';
import type { Signs } from './signs.ts';

type P2 = [number, number];
interface Arch { c: number; r: number; spring: number; rise: number }
const WALL = 0xa9cdbf, TRIM = 0xf8efdc, STEEL = 0x1f4640, DEEP = 0x2f6b66, BRASS = 0xc9a55c, CREAM = 0xf3e8d0;
const H = 3.95, TOP = 4.1; // ceiling, and the cornice outside
const BAY: Arch = { c: -3.35, r: 1.85, spring: 2.75, rise: 0.5 }, DOOR: Arch = { c: 0, r: 1, spring: 2.85, rise: 0.36 }, WINDOW: Arch = { c: 3.35, r: 1.85, spring: 2.75, rise: 0.5 };
const crown = (a: Arch, x: number) => a.spring + a.rise * Math.sqrt(Math.max(0, 1 - ((x - a.c) / a.r) ** 2));
const S = SHOWROOM, hw = S.w / 2, D = S.d;

/** Lamps inside, in the frame of the building: where, how far they reach, how strong. */
const LAMPS: [number, number, number, number, number][] = [[2.7, 3.3, -5.75, 3.6, 0.3], [3.5, 2.9, -1.8, 2.2, 0.26], [-0.2, 2.2, -7.7, 1.8, 0.26], [-3.35, 3.5, -3, 3, 0.2], [-3.35, 3.5, -6.6, 3, 0.2], [-0.2, 3.2, -2.6, 2.2, 0.2]];
function lit(k: Kit) { // warm pools of light, painted into the corners of the mesh
  const m = k.m.clone().invert().elements;
  return (x: number, y: number, z: number) => { const a = m[0] * x + m[4] * y + m[8] * z + m[12], b = m[1] * x + m[5] * y + m[9] * z + m[13], c = m[2] * x + m[6] * y + m[10] * z + m[14]; let g = 0; for (const [p, q, r, d, s] of LAMPS) { if ((p > -1.3) !== (a > -1.3)) continue; const e = ((a - p) ** 2 + ((b - q) * 0.7) ** 2 + (c - r) ** 2) / (d * d); g += s * Math.exp(-e * 1.4); } return Math.min(0.34, g); };
}
/** Level floor, or a ceiling with `down`, darker along the walls. */
function level(k: Kit, x0: number, z0: number, x1: number, z1: number, y: number, step = 0.7, down = false, edge = 0.9) {
  const nx = Math.max(1, Math.round((x1 - x0) / step)), nz = Math.max(1, Math.round((z1 - z0) / step)), s = k.n;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + ((x1 - x0) * i) / nx, z = z0 + ((z1 - z0) * j) / nz, d = Math.min(x - x0, x1 - x, z - z0, z1 - z); k.v(x, y, z, 0, down ? -1 : 1, 0, x, z, edge > 0 ? 0.62 + 0.38 * Math.min(1, d / edge) : 1); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = s + j * (nx + 1) + i; if (down) k.quad(a, a + 1, a + nx + 2, a + nx + 1); else k.quad(a, a + nx + 1, a + nx + 2, a + 1); }
}
/** Steel-framed glass filling an opening: `y0` is the top of the solid panel under it. */
function glazing(k: Kit, gl: Kit, a: Arch, n: number, y0: number, z: number, rails: number[], from = 0) {
  const x0 = a.c - a.r, w = (2 * a.r) / n; k.mat(L.plain, STEEL, { weather: 1, vary: 0.02, rough: 0.7 });
  if (y0 > from) { k.box(2 * a.r, y0 - from, 0.06, a.c, (y0 + from) / 2, z, { b: 0.008 }); for (let i = 0; i < n; i++) k.box(w - 0.22, y0 - from - 0.16, 0.085, x0 + (i + 0.5) * w, (y0 + from) / 2, z, { b: 0.012 }); }
  for (let i = 0; i <= n; i++) { const x = Math.min(a.c + a.r - 0.025, Math.max(x0 + 0.025, x0 + i * w)), t = crown(a, x); k.box(i % n ? 0.045 : 0.06, t - y0, 0.075, x, (t + y0) / 2, z, { b: 0.006 }); }
  for (const y of rails) k.box(2 * a.r, 0.05, 0.07, a.c, y, z, { b: 0.006 });
  for (let i = 0; i < n; i++) if (w > 0.7) { const c = x0 + (i + 0.5) * w; k.box(0.022, crown(a, c) - rails[rails.length - 1], 0.04, c, (crown(a, c) + rails[rails.length - 1]) / 2, z, { b: 0 }); }
  const m = 14; for (let i = 0; i < m; i++) { const t = (j: number) => a.c - Math.cos((Math.PI * j) / m) * a.r; k.beam([t(i), crown(a, t(i)) - 0.025, z], [t(i + 1), crown(a, t(i + 1)) - 0.025, z], 0.07, 0.06, { b: 0 }); }
  gl.m.copy(k.m); const g = 12; for (let i = 0; i < g; i++) { const p = x0 + (2 * a.r * i) / g, q = x0 + (2 * a.r * (i + 1)) / g; gl.quad(gl.v(p, y0, z, 0, 0, 1, 0, 0), gl.v(q, y0, z, 0, 0, 1, 1, 0), gl.v(q, crown(a, q), z, 0, 0, 1, 1, 1), gl.v(p, crown(a, p), z, 0, 0, 1, 0, 1)); }
}
/** Plain steel window in a square hole, origin at the bottom middle. */
function pane(k: Kit, gl: Kit, w: number, h: number, nx: number, ny: number) {
  k.mat(L.plain, STEEL, { weather: 1, vary: 0.02 }); for (let i = 0; i <= nx; i++) k.box(i % nx ? 0.028 : 0.05, h, 0.05, -w / 2 + (i * w) / nx, h / 2, 0, { b: 0.004 }); for (let i = 0; i <= ny; i++) k.box(w, i % ny ? 0.028 : 0.05, 0.05, 0, (i * h) / ny, 0, { b: 0.004 });
  gl.m.copy(k.m); gl.quad(gl.v(-w / 2, 0, 0, 0, 0, 1, 0, 0), gl.v(w / 2, 0, 0, 0, 0, 1, 1, 0), gl.v(w / 2, h, 0, 0, 0, 1, 1, 1), gl.v(-w / 2, h, 0, 0, 0, 1, 0, 1));
}

function front(k: Kit, f: Kit, gl: Kit, sg: Signs) {
  // one slab with three openings and a stepped top
  const n = k.detail > 0.6 ? 16 : 8, p: P2[] = [[-hw, 0]];
  for (const a of [BAY, DOOR, WINDOW]) { p.push([a.c - a.r, 0]); for (let i = 0; i <= n; i++) { const x = a.c - Math.cos((Math.PI * i) / n) * a.r; p.push([x, crown(a, x)]); } p.push([a.c + a.r, 0]); }
  const step: P2[] = [[hw, 4.72], [4.15, 4.72], [4.15, 5.12], [3.3, 5.12], [3.3, 5.5], ...Array.from({ length: 9 }, (_, i): P2 => { const t = -2.6 + (5.2 * (8 - i)) / 8; return [t, 5.72 + 0.24 * (1 - (t / 2.6) ** 2)]; }), [-3.3, 5.5], [-3.3, 5.12], [-4.15, 5.12], [-4.15, 4.72], [-hw, 4.72]];
  p.push([hw, 0], ...step); k.push(0, 0, -0.2); k.mat(L.plaster, WALL, { weather: 4, vary: 0.02 }).poly(p, 0.4, { b: 0.012, uv: 'local' }); k.pop();
  k.mat(L.plaster, TRIM, { weather: 4, vary: 0.02 });
  for (let i = 0; i + 1 < step.length; i++) { const [a, b] = [step[i], step[i + 1]]; if (Math.abs(a[0] - b[0]) < 0.01) continue; k.beam([a[0] + (a[0] > b[0] ? 0.05 : -0.05), a[1] + 0.03, -0.2], [b[0] - (a[0] > b[0] ? 0.05 : -0.05), b[1] + 0.03, -0.2], 0.52, 0.09, { b: 0.015 }); }
  // cornice, then a second thin line under it
  k.box(S.w + 0.06, 0.1, 0.2, 0, TOP, 0.06, { b: 0.02 }); k.box(S.w + 0.1, 0.08, 0.34, 0, TOP + 0.085, 0.11, { b: 0.02 }); k.box(S.w, 0.05, 0.08, 0, TOP - 0.16, 0.02, { b: 0.01 });
  // pilasters, with three ribs that run on up the parapet
  for (const [x, w] of [[-5.5, 0.5], [-1.25, 0.4], [1.25, 0.4], [5.5, 0.5]] as const) {
    k.mat(L.plaster, TRIM, { weather: 5, vary: 0.02 }); k.box(w, TOP - 0.75, 0.1, x, (TOP - 0.2) / 2 + 0.26, 0.03, { b: 0.015 }); k.box(w + 0.08, 0.13, 0.17, x, TOP - 0.27, 0.05, { b: 0.02 });
    for (const q of [-1, 0, 1]) k.box(0.05, 2.5, 0.05, x + q * w * 0.27, 2.0, 0.085, { b: 0.015 });
    k.mat(L.plain, DEEP, { weather: 5, vary: 0.03, rough: 0.5 }).box(w + 0.05, 0.62, 0.15, x, 0.31, 0.04, { b: 0.015 }); k.mat(L.plaster, TRIM, { weather: 4 }).box(w + 0.09, 0.05, 0.18, x, 0.645, 0.04, { b: 0.012 });
  }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.box(0.07, [0.98, 0.72, 0.5][i], 0.07, s * (2.72 + i * 0.2), TOP + 0.16 + [0.98, 0.72, 0.5][i] / 2, 0.03, { b: 0.015 });
  // moulding round each opening
  for (const a of [BAY, DOOR, WINDOW]) { k.mat(L.plaster, TRIM, { weather: 4, vary: 0.02 }); for (let i = 0; i < n; i++) { const t = (j: number) => a.c - Math.cos((Math.PI * j) / n) * (a.r + 0.06), y = (x: number) => crown({ ...a, r: a.r + 0.06 }, x) + 0.06; k.beam([t(i), y(t(i)), 0.03], [t(i + 1), y(t(i + 1)), 0.03], 0.1, 0.13, { b: 0.012 }); } k.box(0.2, 0.32, 0.14, a.c, a.spring + a.rise + 0.12, 0.03, { b: 0.015, top: [1.25, 1] }); }
  // signs
  k.mat(L.wood, 0x6b4630, { weather: 1 }).box(4.3, 1.12, 0.06, 0, 4.98, 0.03, { b: 0.02 }); sg.face(k, 4.16, 0.98, 0, 4.98, 0.064, 'Showroom Bến Nắng', 'Xe máy và xe hơi', { bg: '#1f4640', ink: '#fbf0d2', sub: '#f0c878', line: '#c9a55c' });
  for (const [x, a] of [[BAY.c, 'Xưởng xe'], [WINDOW.c, 'Mời vào xem xe']] as const) { k.mat(L.paint, TRIM, { weather: 2 }).box(1.56, 0.42, 0.03, x, 3.68, 0.075, { b: 0.008 }); sg.face(k, 1.5, 0.37, x, 3.68, 0.092, a, '', { bg: '#f8efdc', ink: '#1f4640', sub: '#7a5a2c' }); }
  for (const s of [-1, 1]) { k.mat(L.metal, 0x2b2a28, { metal: 0.5, weather: 1 }).tube([[s * 1.5, 5.98, 0.02], [s * 1.5, 6.06, 0.32], [s * 1.5, 5.9, 0.56]], 0.016, 6).lathe([[0.03, 0.12], [0.06, 0.08], [0.17, -0.02], [0.16, -0.03]], 12, s * 1.5, 5.8, 0.56); f.mat(L.plain, 0xffe6b8, { glow: 0.8, weather: 0, vary: 0 }).lathe([[0.001, 0.02], [0.1, 0.0], [0.08, -0.04], [0.001, -0.06]], 10, s * 1.5, 5.8, 0.56); lantern(f, s * 1.25, 2.42, 0.24, 1.35); f.mat(L.metal, 0x23221f, { metal: 0.6, weather: 1 }).box(0.03, 0.03, 0.2, s * 1.25, 2.85, 0.16, { b: 0 }); }
  // the glass front and the entrance
  glazing(k, gl, WINDOW, 4, 0.42, -0.2, [2.5]); k.mat(L.stone, 0xeadfca, { weather: 5 }).box(3.8, 0.09, 0.5, WINDOW.c, 0.045, -0.14, { b: 0.015 });
  glazing(k, gl, DOOR, 2, 2.42, -0.2, [2.46], 2.42);
  for (const s of [-1, 1]) { k.push(s * 0.97, 0, -0.42, s > 0 ? -Math.PI / 2 : Math.PI / 2); k.push(s > 0 ? -0.45 : 0.45, 0.02, 0); pane(k, gl, 0.88, 2.36, 2, 4); k.mat(L.plain, STEEL, { weather: 1 }).box(0.88, 0.34, 0.052, 0, 0.17, 0, { b: 0.006 }); k.mat(L.plain, BRASS, { metal: 0.85, weather: 0 }); for (const q of [-1, 1]) k.cyl([(s > 0 ? -1 : 1) * 0.36, 0.85, q * 0.07], [(s > 0 ? -1 : 1) * 0.36, 1.35, q * 0.07], 0.013, 0.013, 8); k.pop(); k.pop(); }
  k.mat(L.stone, 0xeadfca, { weather: 4 }).box(1.98, 0.03, 0.42, 0, 0.012, -0.2, { b: 0.01 }); k.mat(L.plain, 0x4a3a2c, { weather: 0 }).box(1.4, 0.014, 0.8, 0, 0.018, 0.55, { b: 0 });
  // rolled shutter of the workshop
  k.mat(L.metal, 0x9aa39c, { metal: 0.45, weather: 1, vary: 0.02 }); for (let i = 0; i < 6; i++) k.box(3.66, 0.085, 0.028, BAY.c, 2.76 + i * 0.09, -0.36, { b: 0.008 }); k.mat(L.metal, STEEL, { metal: 0.4, weather: 1 }).box(3.7, 0.07, 0.06, BAY.c, 2.7, -0.36, { b: 0.01 });
  for (const s of [-1, 1]) k.box(0.07, 2.8, 0.09, BAY.c + s * 1.81, 1.4, -0.36, { b: 0.006 }); k.mat(L.metal, 0x6f7a74, { metal: 0.4, weather: 1 }).cyl([BAY.c - 1.8, 3.42, -0.66], [BAY.c + 1.8, 3.42, -0.66], 0.24, 0.24, 16);
  k.mat(L.metal, 0x5a5650, { metal: 0.6, weather: 2 }).box(3.6, 0.02, 0.24, BAY.c, 0.008, -0.2, { b: 0 }); for (let i = 0; i < 24; i++) k.mat(L.plain, 0x1a1815, { weather: 0 }).box(0.05, 0.004, 0.17, BAY.c - 1.72 + i * 0.15, 0.019, -0.2, { b: 0 });
}

const SIDE: Hole[] = [{ x0: 1.4, y0: 1.75, x1: 3.4, y1: 3.15 }, { x0: 5.4, y0: 1.75, x1: 7.4, y1: 3.15 }], BACK: Hole[] = [{ x0: -5, y0: 2.2, x1: -2.2, y1: 3.3 }, { x0: 1.6, y0: 2.55, x1: 4.6, y1: 3.4 }];
function shell(k: Kit, gl: Kit, glow: Kit['glowFn']) {
  const outer = (_x: number, y: number) => 0.6 + 0.4 * Math.min(1, y / 1.2), inner = (_x: number, y: number) => 0.55 + 0.4 * Math.min(1, y / 1.4) * Math.min(1, 0.4 + (H - y) / 1.2);
  // side walls: x runs from the front to the back, both faces, real windows
  for (const s of [-1, 1]) {
    const flip = (h: Hole[]) => (s > 0 ? h : h.map(q => ({ ...q, x0: -q.x1, x1: -q.x0 }))), a = s > 0 ? 0 : -D, b = s > 0 ? D : 0;
    k.push(s * hw, 0, 0, (s * Math.PI) / 2); k.mat(L.plaster, WALL, { weather: 6, vary: 0.02 }); wall(k, a, 0, b, TOP + 0.2, flip(SIDE), 0.15, 0.8, outer);
    for (const h of flip(SIDE)) { k.mat(L.stone, 0xeadfca, { weather: 6 }).box(h.x1 - h.x0 + 0.2, 0.08, 0.24, (h.x0 + h.x1) / 2, h.y0 - 0.03, 0.02, { b: 0.012 }); k.push((h.x0 + h.x1) / 2, h.y0, -0.15); pane(k, gl, h.x1 - h.x0, h.y1 - h.y0, 5, 3); k.pop(); } k.pop();
    k.push(s * (hw - 0.3), 0, 0, (-s * Math.PI) / 2); k.glowFn = glow; k.mat(L.plain, CREAM, { weather: 0, vary: 0 }); wall(k, -b, 0, -a, H, flip(SIDE).map(q => ({ ...q, x0: -q.x1, x1: -q.x0 })), 0.15, 0.7, inner); k.glowFn = null; k.pop();
    // gable end over the roof, with a coping
    const T = 0.36, ry = TOP + 0.25 + ((D - 0.4) / 2) * T; k.push(s * (hw - 0.15), 0, 0, Math.PI / 2); k.mat(L.plaster, WALL, { weather: 6, vary: 0.02 }).poly([[0.35, TOP], [D, TOP], [D, TOP + 0.4], [D / 2 + 0.2, ry + 0.36], [0.35, TOP + 0.42]], 0.3, { b: 0.01, uv: 'local' });
    k.mat(L.plaster, TRIM, { weather: 7, vary: 0.03 }); k.beam([0.3, TOP + 0.42, 0], [D / 2 + 0.2, ry + 0.38, 0], 0.4, 0.09, { b: 0.015 }); k.beam([D + 0.06, TOP + 0.4, 0], [D / 2 + 0.2, ry + 0.38, 0], 0.4, 0.09, { b: 0.015 }); k.pop();
  }
  k.push(0, 0, -D, Math.PI); k.mat(L.plaster, WALL, { weather: 7, vary: 0.02 }); const mir = BACK.map(q => ({ ...q, x0: -q.x1, x1: -q.x0 })); wall(k, -hw, 0, hw, TOP + 0.25, mir, 0.15, 1, outer);
  for (const h of mir) { k.mat(L.stone, 0xeadfca, { weather: 6 }).box(h.x1 - h.x0 + 0.2, 0.08, 0.24, (h.x0 + h.x1) / 2, h.y0 - 0.03, 0.02, { b: 0.012 }); k.push((h.x0 + h.x1) / 2, h.y0, -0.15); pane(k, gl, h.x1 - h.x0, h.y1 - h.y0, 6, 2); k.pop(); } k.mat(L.metal, 0x8a8a84, { weather: 3 }).cyl([hw - 0.3, 0, 0.08], [hw - 0.3, TOP, 0.08], 0.045, 0.045, 8, false); k.pop();
  k.push(0, 0, -D + 0.3); k.glowFn = glow; k.mat(L.plain, CREAM, { weather: 0, vary: 0 }); wall(k, -hw + 0.3, 0, hw - 0.3, H, BACK, 0.15, 0.7, inner);
  k.pop(); k.push(0, 0, -0.41, Math.PI); k.mat(L.plain, CREAM, { weather: 0, vary: 0 }); for (const [a, b] of [[-hw + 0.3, -5.2], [-1.5, -1], [1, 1.5], [5.2, hw - 0.3]]) wall(k, a, 0, b, H, [], 0, 0.7, inner); for (const a of [BAY, DOOR, WINDOW]) wall(k, -a.c - a.r, a.spring + a.rise, -a.c + a.r, H, [], 0, 0.7, inner); k.pop();
  // wall between showroom and workshop: a wide opening, and a window to watch the work through
  const mid: Hole[] = [{ x0: 4.2, y0: 0, x1: 6.2, y1: 2.6 }, { x0: 1.3, y0: 0.95, x1: 3.7, y1: 2.6 }];
  for (const s of [-1, 1]) { const h = s > 0 ? mid : mid.map(q => ({ ...q, x0: -q.x1, x1: -q.x0 })); k.push(-1.3 + s * 0.1, 0, 0, (s * Math.PI) / 2); k.mat(L.plain, CREAM, { weather: 0, vary: 0 }); wall(k, s > 0 ? 0.4 : -D + 0.3, 0, s > 0 ? D - 0.3 : -0.4, H, h, 0.1, 0.7, inner); k.pop(); }
  k.glowFn = null; k.push(-1.3, 0.95, -2.5, Math.PI / 2); pane(k, gl, 2.4, 1.65, 6, 3); k.pop(); k.mat(L.wood, 0x7a5236, { weather: 0 }); for (const z of [-4.2, -6.2]) k.box(0.26, 2.6, 0.08, -1.3, 1.3, z, { b: 0.01 }); k.box(0.28, 0.1, 2.16, -1.3, 2.64, -5.2, { b: 0.012 });
  // roof: tiled both ways behind the parapet
  const T = 0.36, SS = Math.hypot(1, T), run = (D - 0.4) / 2, y0 = TOP + 0.2, cols = [0xb0573a, 0xa34c33, 0xbd6a48, 0x96432e, 0xb7624a];
  tiledSlope(k, [-hw + 0.3, y0, -0.4], [1, 0, 0], [0, T / SS, -1 / SS], S.w - 0.6, run * SS, { w: 0.34, ex: 0.42, colors: cols, moss: 4 }); tiledSlope(k, [hw - 0.3, y0 - 0.5 * T, -D - 0.5], [-1, 0, 0], [0, T / SS, 1 / SS], S.w - 0.6, (run + 0.5) * SS, { w: 0.34, ex: 0.42, colors: cols, moss: 5 });
  ridge(k, [-hw + 0.2, y0 + run * T + 0.08, -0.4 - run], [hw - 0.2, y0 + run * T + 0.08, -0.4 - run], 0.15); k.mat(L.wood, 0x9a7a58, { weather: 1 }); k.ao = 0.5; k.sheet(4, 1, (u, v) => [-hw + S.w * u, y0 - 0.03 - v * 0.5 * T, -D - v * 0.5], { two: true }); k.ao = 1; gutter(k, [hw, y0 - 0.22, -D - 0.52], [-hw, y0 - 0.22, -D - 0.52], [0, 0, -1]);
}

function inside(k: Kit, f: Kit, sg: Signs, pl: Plants, glow: Kit['glowFn']) {
  // floors: cement tiles with a border for the guests, sealed concrete for the workshop
  const R = [-1.2, -8.9, 5.5, -0.4] as const; k.glowFn = glow;
  k.mat(L.deco, 0x4f8079, { weather: 0, vary: 0, rough: 0.55 }); level(k, R[0] + 0.32, R[1] + 0.32, R[2] - 0.32, R[3] - 0.32, 0.014, 0.4); k.mat(L.stone, 0xb5714a, { weather: 0, vary: 0, rough: 0.6 }); k.ao = 0.8;
  level(k, R[0], R[1], R[2], R[1] + 0.32, 0.0145, 0.5, false, 0); level(k, R[0], R[3] - 0.32, R[2], R[3], 0.0145, 0.5, false, 0); level(k, R[0], R[1] + 0.32, R[0] + 0.32, R[3] - 0.32, 0.0145, 0.5, false, 0); level(k, R[2] - 0.32, R[1] + 0.32, R[2], R[3] - 0.32, 0.0145, 0.5, false, 0); k.ao = 1;
  k.mat(L.plaster, 0xa9a49a, { weather: 0, vary: 0, rough: 0.7 }); level(k, -5.5, -8.9, -1.4, -0.4, 0.014, 0.45); level(k, -1.41, -6.2, -1.19, -4.2, 0.0135, 0.5, false, 0);
  k.mat(L.paint, 0xe9b82f, { weather: 3, vary: 0.02 }); for (const x of [-4.7, -2.0]) level(k, x - 0.05, -7.2, x + 0.05, -0.8, 0.018, 1.6, false, 0); level(k, -4.65, -7.2, -2.05, -7.1, 0.018, 1.3, false, 0);
  k.glowFn = (...a) => 0.14 + 0.55 * glow!(...a); k.mat(L.plain, 0xf0eef6, { weather: 0, vary: 0 }); level(k, -5.5, -8.9, -1.4, -0.4, H, 0.6, true, 1.2); level(k, -1.2, -8.9, 5.5, -0.4, H, 0.6, true, 1.2); k.glowFn = glow;
  k.mat(L.wood, 0x8a6242, { weather: 0, vary: 0.04 }); for (let i = 0; i < 6; i++) { const z = -1.1 - i * 1.42; k.box(6.7, 0.2, 0.15, 2.15, H - 0.1, z, { b: 0.012 }); k.box(4.1, 0.2, 0.15, -3.45, H - 0.1, z, { b: 0.012 }); }
  k.mat(L.wood, 0x7a5236, { weather: 0, vary: 0.03 }); k.box(6.7, 0.16, 0.03, 2.15, 0.08, -8.885, { b: 0.006 }); k.box(0.03, 0.16, 8.5, 5.485, 0.08, -4.65, { b: 0.006 }); for (const [a, b] of [[-0.4, -4.16], [-6.24, -8.9]]) k.box(0.03, 0.16, a - b, -1.185, 0.08, (a + b) / 2, { b: 0.006 });
  // round platforms with a brass lip and a line of light under it
  for (const d of Object.values(S.display)) { const x = S.z - d.z, z = d.x - S.x, r = d.r; k.mat(L.plain, 0x2a2622, { weather: 0 }).lathe([[r - 0.1, 0], [r - 0.1, 0.07]], 56, x, 0, z); f.mat(L.plain, 0xffe2ae, { glow: 0.62, weather: 0, vary: 0 }).lathe([[r - 0.085, 0.05], [r - 0.085, 0.075]], 56, x, 0, z);
    k.mat(L.plain, BRASS, { metal: 0.85, weather: 0, rough: 0.7 }).lathe([[r - 0.1, 0.07], [r, 0.075], [r, d.y - 0.012], [r - 0.02, d.y]], 56, x, 0, z); k.aoFn = (px, _y, pz) => 1 - 0.42 * Math.exp(-(((px - d.x) ** 2 + (pz - d.z) ** 2) / (r * 0.62) ** 2)); // soft shade under whatever stands there
    k.mat(L.plain, 0xf1ebe0, { weather: 0, vary: 0, rough: 0.35 }).lathe([r - 0.02, r * 0.85, r * 0.7, r * 0.55, r * 0.4, r * 0.25, 0.001].map((q): P2 => [q, d.y]), 56, x, 0, z); k.aoFn = null; }
  // the wall behind the car: ribbed panel with the name on it
  k.mat(L.plain, DEEP, { weather: 0, vary: 0.02, rough: 0.6 }); k.box(4.3, 2.3, 0.05, 3.1, 1.32, -8.87, { b: 0.01, g: 'y' }); for (let i = 0; i < 36; i++) k.box(0.06, 2.24, 0.05, 1.03 + i * 0.118, 1.32, -8.84, { b: 0.014 }); k.mat(L.wood, 0x8a5a38, { weather: 0 }); for (const y of [0.14, 2.5]) k.box(4.42, 0.08, 0.12, 3.1, y, -8.85, { b: 0.012 });
  k.mat(L.wood, 0x5a3524, { weather: 0 }).box(2.5, 0.66, 0.05, 3.1, 1.72, -8.79, { b: 0.012 }); k.glowFn = null; sg.face(k, 2.4, 0.57, 3.1, 1.72, -8.762, 'Showroom Bến Nắng', 'Xe máy và xe hơi', { bg: '#1f4640', ink: '#fbf0d2', sub: '#f0c878', line: '#c9a55c' });
  f.glowFn = glow; const t = rng(41);
  // desk: ribbed timber, stone top, a lamp, brochures; keys on the wall
  f.mat(L.wood, 0x8a5a38, { weather: 0, vary: 0.05 }).box(1.44, 0.96, 0.5, -0.2, 0.5, -7.68, { b: 0.02 }); for (let i = 0; i < 18; i++) f.box(0.055, 0.86, 0.04, -0.88 + i * 0.08, 0.5, -7.42, { b: 0.016 }); f.mat(L.plain, 0x2a2622, { weather: 0 }).box(1.4, 0.08, 0.46, -0.2, 0.05, -7.68, { b: 0 }); f.mat(L.stone, 0xf4ede0, { weather: 0, rough: 0.5 }).box(1.56, 0.05, 0.62, -0.2, 1.0, -7.66, { b: 0.012 });
  f.mat(L.plain, BRASS, { metal: 0.85, weather: 0 }).lathe([[0.001, 0], [0.075, 0], [0.07, 0.015], [0.012, 0.03], [0.01, 0.34]], 16, 0.36, 1.025, -7.7); f.mat(L.plain, 0x2f7f6a, { weather: 0, glow: 0.4, rough: 0.3 }).lathe([[0.03, 0.42], [0.06, 0.41], [0.13, 0.33], [0.125, 0.325], [0.001, 0.36]], 18, 0.36, 1.025, -7.7);
  for (let i = 0; i < 4; i++) f.mat(L.plain, [0xf2b705, 0xf4efe4, 0xb3121c, 0xe9e0cf][i], { weather: 0, vary: 0 }).box(0.21, 0.006, 0.29, -0.5 + i * 0.07, 1.029 + i * 0.006, -7.62, { r: [0, 0.2 - i * 0.12, 0], b: 0 }); f.mat(L.plain, BRASS, { metal: 0.85, weather: 0 }).lathe([[0.001, 0], [0.045, 0], [0.04, 0.03], [0.012, 0.05], [0.001, 0.055]], 14, -0.02, 1.025, -7.5);
  f.mat(L.wood, 0x6b4630, { weather: 0 }).box(1.1, 0.6, 0.04, -0.2, 1.75, -8.87, { b: 0.012 }); for (let i = 0; i < 12; i++) { const x = -0.63 + (i % 6) * 0.172, y = 1.93 - Math.floor(i / 6) * 0.26; f.mat(L.plain, BRASS, { metal: 0.8, weather: 0 }).cyl([x, y, -8.85], [x, y, -8.8], 0.007, 0.007, 6); if (t() < 0.75) { f.mat(L.metal, 0xc9ccc8, { metal: 0.8, weather: 0 }).box(0.018, 0.075, 0.006, x, y - 0.05, -8.81, { b: 0 }); f.mat(L.plain, [0xb3121c, 0x163a78, 0xe0803a, 0x2f6b66][i % 4], { weather: 0 }).box(0.036, 0.05, 0.01, x, y - 0.11, -8.81, { b: 0.003 }); } }
  // framed colour charts along the north wall: the real paints of the vehicles
  for (const [n, v] of [VEHICLES.vario160, VEHICLES.huracan].entries()) { const z = -3.35 - n * 2.6, W = 1.7; f.push(5.485, 1.85, z, -Math.PI / 2); f.mat(L.wood, 0x6b4630, { weather: 0 }).box(W, 1.0, 0.035, 0, 0, 0.02, { b: 0.012 }); f.mat(L.plain, 0xf6f0e2, { weather: 0, vary: 0 }).box(W - 0.1, 0.9, 0.01, 0, 0, 0.038, { b: 0 }); v.paints.forEach((c, i) => { const m = Math.ceil(v.paints.length / 2), x = ((i % m) - (m - 1) / 2) * ((W - 0.24) / m), y = i < m ? 0.2 : -0.2; f.push(x, y, 0.044, 0, Math.PI / 2); f.mat(L.plain, c.body, { weather: 0, vary: 0, rough: 0.35 }).lathe([[0.145, 0], [0.14, 0.01], [0.1, 0.022], [0.001, 0.028]], 20); f.pop(); }); f.pop(); }
  potPlant(f, pl, 5.02, 0.014, -8.42, 1.25, DEEP, 0); potPlant(f, pl, 5.08, 0.014, -3.5, 0.95, 0xb5643c, 2); potPlant(f, pl, 1.42, 0.014, -8.5, 0.8, 0xb5643c, 2);
  // workshop: bench, tool board, paint cans in the colours on offer, tyres, tool chest
  f.mat(L.wood, 0xa97b4e, { weather: 1, vary: 0.05 }).box(4.05, 0.07, 0.68, -3.45, 0.9, -8.55, { b: 0.01 }); f.mat(L.metal, STEEL, { metal: 0.3, weather: 1 }); for (let i = 0; i < 5; i++) for (const z of [-8.82, -8.28]) f.box(0.06, 0.86, 0.06, -5.42 + i * 0.985, 0.43, z, { b: 0.006 }); f.box(3.98, 0.03, 0.6, -3.45, 0.28, -8.55, { b: 0 });
  f.mat(L.wood, 0xc9a878, { weather: 0 }).box(2.0, 0.85, 0.025, -4.35, 1.52, -8.87, { b: 0.006 }); f.mat(L.metal, 0xb9bcc0, { metal: 0.8, weather: 0 }); for (let i = 0; i < 9; i++) { const x = -5.2 + i * 0.21, l = 0.2 + (i % 5) * 0.045; f.box(0.022, l, 0.01, x, 1.72 - l / 2, -8.845, { b: 0.003 }); for (const e of [0, 1]) f.lathe([[0.012, 0], [0.028, 0], [0.028, 0.012], [0.012, 0.012]], 8, x, 1.72 - l * e - 0.006, -8.84); } for (let i = 0; i < 5; i++) { f.mat(L.plain, [0xb3121c, 0xe9b82f][i % 2], { weather: 0 }).cyl([-5.1 + i * 0.2, 1.38, -8.83], [-5.1 + i * 0.2, 1.27, -8.83], 0.014, 0.017, 8); f.mat(L.metal, 0xb9bcc0, { metal: 0.8, weather: 0 }).cyl([-5.1 + i * 0.2, 1.27, -8.83], [-5.1 + i * 0.2, 1.14, -8.83], 0.005, 0.004, 6); }
  f.mat(L.metal, STEEL, { metal: 0.3, weather: 1 }); for (const y of [1.45, 1.85]) f.box(1.75, 0.03, 0.24, -2.35, y, -8.77, { b: 0.004 }); [...VEHICLES.vario160.paints, ...VEHICLES.huracan.paints].forEach((c, i) => { const x = -3.1 + (i % 7) * 0.25, y = i < 7 ? 1.466 : 1.866; f.mat(L.metal, 0xc4c8c8, { metal: 0.7, weather: 0 }).lathe([[0.001, 0], [0.085, 0], [0.085, 0.2], [0.075, 0.21], [0.001, 0.2]], 14, x, y, -8.77); f.mat(L.plain, c.body, { weather: 0, vary: 0, rough: 0.6 }).lathe([[0.087, 0.03], [0.087, 0.16]], 14, x, y, -8.77); });
  f.mat(L.metal, 0x3a4a66, { metal: 0.4, weather: 1 }).box(0.16, 0.12, 0.22, -3.5, 1.0, -8.4, { b: 0.015 }); f.box(0.12, 0.09, 0.05, -3.5, 1.1, -8.27, { b: 0.01 }); f.cyl([-3.62, 1.0, -8.2], [-3.38, 1.0, -8.2], 0.008, 0.008, 6);
  f.mat(L.metal, STEEL, { metal: 0.3, weather: 1 }); for (const z of [-7.6, -4.6]) { f.box(0.05, 1.75, 0.05, -5.42, 0.88, z, { b: 0.006 }); f.box(0.05, 1.75, 0.05, -5.08, 0.88, z, { b: 0.006 }); } for (const y of [0.3, 1.05]) for (const x of [-5.4, -5.1]) f.box(0.035, 0.035, 3, x, y, -6.1, { b: 0 });
  for (const [y, c, r, w, m] of [[0.32, 8, 0.33, 0.24, 0.31], [1.07, 11, 0.27, 0.12, 0.225]] as const) for (let i = 0; i < c; i++) { const z = -7.42 + i * m; f.push(-5.25, y + r - 0.045, z, 0, Math.PI / 2); f.mat(L.plain, 0x1d1d1e, { weather: 0, vary: 0.05 }).lathe([[r * 0.62, -w / 2], [r * 0.93, -w / 2 - 0.008], [r, -w / 2 + 0.03], [r, w / 2 - 0.03], [r * 0.93, w / 2 + 0.008], [r * 0.62, w / 2], [r * 0.62, -w / 2]], 22); f.pop(); }
  f.mat(L.plain, 0xb02a22, { weather: 0, rough: 0.45, vary: 0.01 }).box(0.5, 0.86, 0.86, -1.68, 0.56, -7.7, { b: 0.02 }); for (let i = 0; i < 5; i++) { f.mat(L.plain, 0x8f1f19, { weather: 0, rough: 0.45 }).box(0.02, 0.13, 0.78, -1.935, 0.25 + i * 0.158, -7.7, { b: 0.008 }); f.mat(L.metal, 0xc9ccc8, { metal: 0.85, weather: 0 }).box(0.02, 0.018, 0.6, -1.95, 0.29 + i * 0.158, -7.7, { b: 0.004 }); } f.mat(L.plain, 0x2a2826, { weather: 0 }).box(0.46, 0.012, 0.82, -1.68, 0.995, -7.7, { b: 0 }); for (const z of [-8.02, -7.38]) f.cyl([-1.86, 0.06, z], [-1.5, 0.06, z], 0.06, 0.06, 10);
  f.mat(L.plain, 0xb3121c, { weather: 0, rough: 0.4 }).lathe([[0.001, 0], [0.07, 0], [0.075, 0.03], [0.075, 0.42], [0.03, 0.5], [0.001, 0.5]], 14, -5.36, 0.45, -0.62); f.mat(L.plain, 0x1a1a1a, { weather: 0 }).cyl([-5.36, 0.95, -0.62], [-5.36, 1.0, -0.62], 0.02, 0.03, 8).tube([[-5.36, 0.97, -0.62], [-5.26, 0.94, -0.62], [-5.24, 0.65, -0.62]], 0.012, 6); stool(f, -4.7, -8.0, 0x8a5a38);
  f.glowFn = null;
  // lamps: a ring over the car, a bell over the bike and the desk, tubes in the workshop, a globe at the door
  const { large } = S.display, cx = S.z - large.z, cz = large.x - S.x; f.mat(L.plain, 0xfff0d2, { glow: 0.86, weather: 0, vary: 0 }).tube(Array.from({ length: 41 }, (_, i): V3 => { const a = (i / 40) * 6.2832; return [cx + Math.cos(a) * 1.35, 3.2, cz + Math.sin(a) * 1.35]; }), 0.03, 6); f.mat(L.plain, BRASS, { metal: 0.85, weather: 0 }).tube(Array.from({ length: 41 }, (_, i): V3 => { const a = (i / 40) * 6.2832; return [cx + Math.cos(a) * 1.35, 3.245, cz + Math.sin(a) * 1.35]; }), 0.034, 6); for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.4; f.cyl([cx + Math.cos(a) * 1.35, 3.25, cz + Math.sin(a) * 1.35], [cx + Math.cos(a) * 0.2, H, cz + Math.sin(a) * 0.2], 0.006, 0.006, 4, false); }
  for (const [x, y, z] of [[3.5, 2.75, -1.8], [-0.2, 2.15, -7.6]]) { f.mat(L.metal, 0x23221f).cyl([x, y + 0.3, z], [x, H, z], 0.008, 0.008, 4, false); f.mat(L.metal, DEEP, { metal: 0.2, weather: 0 }).lathe([[0.04, 0.32], [0.06, 0.26], [0.22, 0.03], [0.23, 0]], 20, x, y, z); f.mat(L.plain, 0xffe6b8, { glow: 0.85, weather: 0, vary: 0 }).lathe([[0.21, 0.02], [0.14, -0.03], [0.001, -0.05]], 16, x, y, z); }
  f.mat(L.metal, 0x23221f).cyl([-0.2, 3.3, -2.6], [-0.2, H, -2.6], 0.01, 0.01, 6, false); f.mat(L.plain, 0xffedc8, { glow: 0.72, weather: 0, vary: 0 }).lathe([[0.001, 0.36], [0.1, 0.34], [0.18, 0.18], [0.1, 0.02], [0.001, 0]], 20, -0.2, 2.98, -2.6);
  for (const z of [-3, -6.6]) { f.mat(L.metal, 0xdfe2dc, { metal: 0.2, weather: 0 }).box(2.4, 0.06, 0.2, -3.35, 3.55, z, { b: 0.012 }); f.mat(L.plain, 0xfff6e0, { glow: 0.8, weather: 0, vary: 0 }).box(2.3, 0.035, 0.08, -3.35, 3.51, z, { b: 0.01 }); f.mat(L.metal, 0x23221f); for (const x of [-4.3, -2.4]) f.cyl([x, 3.58, z], [x, H, z], 0.006, 0.006, 4, false); }
}

function forecourt(k: Kit, f: Kit, pl: Plants, sg: Signs) {
  const X = S.gateX - S.x, g = S.gate / 2, y = 0.006;
  k.mat(L.setts, 0xd9c3a8, { weather: 4, vary: 0 }); level(k, -7.1, 0, -2.7, X - 0.1, y, 1.1, false, 1.2); level(k, 2.7, 0, 6, X - 0.1, y, 1.1, false, 1.2); k.mat(L.flags, 0xf3e8d6, { weather: 3, vary: 0 }); level(k, -2.5, 0, 2.5, X + 2.4, y, 1.2, false, 0); k.mat(L.stone, 0x8f8577, { weather: 3, vary: 0 }); for (const s of [-1, 1]) level(k, s * 2.6 - 0.1, 0, s * 2.6 + 0.1, X + 2.4, y + 0.001, 1.4, false, 0);
  { const a = 9.86, b = 10.96, s = k.n; k.mat(L.stone, 0xe4dccb, { weather: 4, vary: 0 }); for (const [z, h] of [[a, 0.026], [b, -0.108]]) for (const x of [-g - 0.3, 0, g + 0.3]) k.v(x, h, z, 0, 0.99, 0.12, x, z, 1); k.quad(s, s + 3, s + 4, s + 1); k.quad(s + 1, s + 4, s + 5, s + 2); for (const q of [-1, 1]) { const x = q * (g + 0.3), i = k.n; k.v(x, 0.026, a, q, 0, 0, a, 0); k.v(x, -0.108, b, q, 0, 0, b, 0); k.v(x, -0.14, a, q, 0, 0, a, 0.16); if (q > 0) k.tri(i, i + 2, i + 1); else k.tri(i, i + 1, i + 2); } }
  for (const s of [-1, 1]) {
    k.push(s * (g + 0.05), 0, X); k.mat(L.stone, 0xe2d6c0, { weather: 7 }).box(0.7, 0.5, 0.7, 0, 0.25, 0, { b: 0.025 }); k.mat(L.plaster, 0xeab65e, { weather: 6, vary: 0.02 }).box(0.54, 2.2, 0.54, 0, 1.55, 0, { uv: 'local', b: 0.015 }); k.mat(L.plaster, TRIM, { weather: 5 }); k.box(0.64, 0.08, 0.64, 0, 0.56, 0, { b: 0.015 }); k.box(0.62, 0.08, 0.62, 0, 2.5, 0, { b: 0.015 }); k.box(0.74, 0.1, 0.74, 0, 2.68, 0, { b: 0.02 }); k.mat(L.tile, 0x8d5a45, { weather: 6 }).box(0.7, 0.22, 0.7, 0, 2.84, 0, { top: [0.4, 0.4] }); k.pop(); lantern(f, s * (g + 0.05), 2.92, X, 1.5);
  }
  // hanging sign that reads from both ways along the road
  k.mat(L.metal, 0x23221f, { metal: 0.5, weather: 1 }); const px = g + 0.05; k.cyl([px, 2.3, X + 0.25], [px, 2.3, X + 1.75], 0.018, 0.018, 8); k.tube([[px, 1.85, X + 0.27], [px, 2.0, X + 0.6], [px, 2.28, X + 0.75]], 0.012, 6);
  for (const z of [X + 0.62, X + 1.6]) k.cyl([px, 2.3, z], [px, 2.18, z], 0.006, 0.006, 4, false); k.mat(L.wood, 0x6b4630, { weather: 1 }).box(0.045, 0.42, 1.36, px, 1.97, X + 1.1, { b: 0.012 });
  for (const q of [-1, 1]) { k.push(px + q * 0.026, 1.97, X + 1.1, (q * Math.PI) / 2); sg.face(k, 1.3, 0.36, 0, 0, 0, 'Showroom Bến Nắng', 'Xe máy và xe hơi', { bg: '#1f4640', ink: '#fbf0d2', sub: '#f0c878', line: '#c9a55c' }); k.pop(); }
  // bougainvillea over the south corner of the front, in world space
  const r = rng(57), at = (a: number, h: number, o: number): V3 => [S.x + o, KERB + h, S.z - a], spot = () => { const v = Math.pow(r(), 0.7), w = 0.16 + 0.5 * v * v + 0.12 * Math.sin(v * 9); return { a: -5.62 + (r() * 2 - 1) * w, h: 0.1 + v * 4.75, o: 0.12 + r() * 0.16 }; };
  pl.climber(560, 0, () => { const q = spot(); return { p: at(q.a, q.h, q.o), n: [1, 0.3, 0] }; }, [0x46742c, 0x629034, 0x5f9040], [0xffffff], 0.085); for (let i = pl.count(230); i--;) { const q = spot(); if (q.h < 1.2 && r() < 0.7) continue; pl.flower(at(q.a, q.h, q.o + 0.1), [1, 0.4, (r() - 0.5) * 0.8], 0.065, 3, r() < 0.8 ? 0xd9307a : 0xf07ab0, 0xf6efe6, { cup: 0.4, sway: 0.15 }); }
}

/** `k` big and always drawn, `f` small and only from near by, `gl` panes, `pl` plants, `sg` signs. */
export function showroom(k: Kit, f: Kit, gl: Kit, pl: Plants, sg: Signs) {
  for (const q of [k, f]) q.push(S.x, KERB, S.z, Math.PI / 2);
  const glow = lit(k); shell(k, gl, glow); front(k, f, gl, sg); inside(k, f, sg, pl, glow); forecourt(k, f, pl, sg);
  for (const q of [k, f]) q.pop();
}
