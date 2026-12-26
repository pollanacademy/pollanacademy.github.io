/** The inside of a home, built from its row in home.ts: plaster over a painted dado, cement tiles, a boarded ceiling, arched windows with shutters. */
import * as THREE from 'three';
import { rng } from '../core/noise.ts';
import { heightAt } from '../core/ground.ts';
import { BUILDINGS, KERB, SEA_Y } from '../core/town.ts';
import { house } from '../town/house.ts';
import { Signs } from '../town/signs.ts';
import { silkLantern } from '../town/bits.ts';
import { L } from '../world/bake.ts';
import { Kit, type V3 } from '../world/kit.ts';
import { Plants } from '../world/plants.ts';
import { ACROSS, WALLS, piers, type Home, type Opening, type Wall, frontX } from './home.ts';
import { hall } from './hall.ts';
import { terrace } from './roof.ts';
import { garden } from './garden.ts';
import { fields, fins, globes, slabs, tray } from './finish.ts';
import { PENDANT, at, roomLight, type Light } from './light.ts';
import { crown, dressWall, marbleFloor, type Slabs } from './mansion.ts';
import { dress, stuff, type Stuff } from './polish.ts';

type P2 = [number, number]; const S2 = [-1, 1];
const BRASS = 0xc9a55c, STEEL = 0x8f9694, THICK = 0.26, DADO = 1.02, arched = (o: Opening) => o.kind === 'open' || o.kind === 'louvre';
const rise = (o: Opening) => (arched(o) ? 0.3 : 0);
const curve = (o: Opening, x: number) => o.y + o.h + rise(o) * Math.sqrt(Math.max(0, 1 - ((x - o.a) / (o.w / 2)) ** 2));

/** The colour in hand, as the kit stores it. */
const hue = (k: Kit) => (k as unknown as { tint: V3 }).tint;
/** A flat run of wall, finely divided so that light can fall off across it. In the frame of the wall, facing +Z. */
export function plane(k: Kit, X: number[], Y: number[], skip: (x: number, y: number) => boolean, shade: (x: number, y: number, z: number) => number, lit: Light, wash = true) {
  const e = k.m.elements, n: V3 = [e[8], e[9], e[10]], s = k.n, w = X.length, g = k.glowFn, a = k.aoFn; k.aoFn = null;
  const c = [...hue(k)] as V3; for (const y of Y) for (const x of X) { const p = at(k.m, x, y, 0), q = 1 + 0.035 * Math.sin(p[0] * 2.1 + p[1] * 1.3 + p[2] * 1.7) * Math.sin(p[1] * 2.7 - p[2] * 2.3 + p[0]) + 0.02 * Math.sin(p[0] * 7.1 + p[2] * 6.3) * Math.sin(p[1] * 6.7); if (wash) k.setTint([c[0] * q, c[1] * q, c[2] * q * q]); k.glowFn = () => lit.warm(...p, n); k.v(x, y, 0, 0, 0, 1, x, y, lit.day(...p, n) * shade(x, y, 0)); }
  k.glowFn = g; k.aoFn = a;
  for (let j = 0; j + 1 < Y.length; j++) for (let i = 0; i + 1 < w; i++) { if (skip((X[i] + X[i + 1]) / 2, (Y[j] + Y[j + 1]) / 2)) continue; const q = s + j * w + i; k.quad(q, q + 1, q + w + 1, q + w); }
}
export const cuts = (a: number, b: number, at: number[], step: number) => { const s = [...new Set([a, b, ...at.filter(v => v > a + 0.01 && v < b - 0.01)])].sort((p, q) => p - q), o = [s[0]]; for (let i = 1; i < s.length; i++) { const n = Math.max(1, Math.round((s[i] - s[i - 1]) / step)); for (let j = 1; j <= n; j++) o.push(s[i - 1] + ((s[i] - s[i - 1]) * j) / n); } return o; };
export const edge = (d: number, r = 0.55, lo = 0.62) => lo + (1 - lo) * Math.min(1, Math.max(0, d) / r) ** 0.7;

export function wall(k: Kit, h: Home, id: Wall, lit: Light, step: number) {
  const len = WALLS(h)[id].len / 2, O = h.openings.filter(o => o.wall === id), H = h.h, top = (o: Opening) => o.y + o.h + rise(o);
  // every wall runs a little past its corners, floor and ceiling, or the sky shows through the seams
  const L0 = 0.03, X = [-len - L0, ...cuts(-len, len, O.flatMap(o => [o.a - o.w / 2, o.a + o.w / 2]), step), len + L0], shade = (x: number, y: number) => edge(len - Math.abs(x)) * edge(y, 0.4, 0.55) * edge(H - y, 0.7, 0.6), hole = (x: number, y: number) => O.some(o => Math.abs(x - o.a) < o.w / 2 && y > o.y && y < top(o));
  const band = (y0: number, y1: number) => plane(k, X, [...(y0 ? [] : [-L0]), ...cuts(y0, y1, O.flatMap(o => [o.y, top(o)]), step), ...(y1 < H ? [] : [H + L0])], hole, shade, lit);
  k.mat(L.plain, h.look.wall, { weather: 0, vary: 0, rough: 1.2 }); band(DADO, H); k.mat(L.plain, h.look.dado, { weather: 0, vary: 0, rough: 0.62 }); band(0, DADO);
  for (const o of O) {
    // the plaster above an arch, and the four sides of the opening
    const n = 14, x = (i: number) => o.a - (o.w / 2) * Math.cos((Math.PI * i) / n), quad = (p: V3[], nn: V3, ao: number[]) => { const v = p.map((q, i) => k.v(...q, ...nn, q[0] + q[2], q[1], ao[i])); k.quad(v[0], v[1], v[2], v[3]); };
    k.mat(L.plain, h.look.wall, { weather: 0, vary: 0, rough: 1.2 }); if (rise(o)) for (let i = 0; i < n; i++) quad([[x(i), curve(o, x(i)), 0], [x(i + 1), curve(o, x(i + 1)), 0], [x(i + 1), top(o), 0], [x(i), top(o), 0]], [0, 0, 1], [0.9, 0.9, 0.85, 0.85]);
    if (o.kind === 'vent') continue; const l = o.a - o.w / 2 + 0.002, r = o.a + o.w / 2 - 0.002, f = 0.002, d = -THICK, y1 = o.y + o.h, deep = arched(o) ? 1 : 0.5;
    quad([[l, o.y, f], [l, o.y, d], [l, y1, d], [l, y1, f]], [1, 0, 0], [0.8, deep, deep, 0.8]); quad([[r, o.y, d], [r, o.y, f], [r, y1, f], [r, y1, d]], [-1, 0, 0], [deep, 0.8, 0.8, deep]);
    for (let i = 0; i < n; i++) { const a = x(i), b = x(i + 1), c = (a + b) / 2 - o.a; quad([[a, curve(o, a) - 0.002, f], [a, curve(o, a), d], [b, curve(o, b), d], [b, curve(o, b) - 0.002, f]], [-c * 0.8, -1, 0], [0.8, deep, deep, 0.8]); }
  }
  if (h.lux) return;
  // the line between the two colours, and a skirting of tiles, both broken by the doors
  const gaps = O.filter(o => o.y < DADO).map(o => ({ a: o.a - o.w / 2 - (arched(o) ? 0 : 0.09), b: o.a + o.w / 2 + (arched(o) ? 0 : 0.09), y: o.y })), run = (y: number, f: (a: number, b: number) => void) => { let a = -len; for (const g of [...gaps.filter(g => g.y < y).sort((p, q) => p.a - q.a), { a: len, b: len }]) { if (g.a - a > 0.02) f(a, g.a); a = g.b; } };
  k.mat(L.plain, h.look.line, { weather: 0, vary: 0, rough: 0.6 }); run(DADO, (a, b) => k.box(b - a, 0.042, 0.006, (a + b) / 2, DADO, 0.001, { b: 0 }));
  k.mat(L.plain, h.look.border, { weather: 0, vary: 0.05, rough: 0.6 }); run(0.1, (a, b) => { const n = Math.max(1, Math.round((b - a) / 0.2)), w = (b - a) / n; for (let i = 0; i < n; i++) k.box(w - 0.003, 0.12, 0.016, a + (i + 0.5) * w, 0.06, 0.006, { b: 0.004 }); });
  if (h.look.glazed) { const r = rng(id.charCodeAt(0)), th = (DADO - 0.14) / 3; for (let j = 0; j < 3; j++) { const y = 0.13 + (j + 0.5) * th; run(y + th / 2, (a, b) => { const n = Math.max(1, Math.round((b - a) / 0.6)), w = (b - a) / n; for (let i = 0; i < n; i++) { const v = 244 + Math.round(r() * 7); k.mat(L.plain, (v << 16) | (v << 8) | (v - 3), { weather: 0, vary: 0, rough: 0.14 }).box(w - 0.003, th - 0.003, 0.012, a + (i + 0.5) * w, y, 0.002, { b: 0.002 }); } }); } }
}

/** Folds of a curtain gathered at one side of a window. */
export function curtain(k: Kit, x0: number, side: number, y0: number, y1: number, w: number, color: number, seed: number, /** hangs straight, not tied back */ loose = false) {
  const r = rng(seed), f = 5 + r() * 1.5, p = r() * 6; k.mat(L.plain, color, { weather: 0, vary: 0.01, rough: 1.2 }); const tie = 0.36;
  k.sheet(44, 18, (u, v) => { const y = y1 + (y0 - y1) * v, q = (v - tie * 1.5) / 0.28, pull = 1 - (loose ? 0.05 : 0.42) * Math.exp(-q * q), x = x0 + side * w * u * pull, a = 0.028 + 0.012 * Math.sin(v * 5 + p); return [x, y + (v > 0.97 ? 0.006 * Math.sin(u * 31) : 0), Math.sin(u * 6.283 * f + p + Math.sin(v * 2.4) * 0.5) * a + 0.012 * Math.sin(u * 17 + v * 3)]; }, { two: true });
  if (!loose) k.mat(L.plain, 0xb0654a, { weather: 0 }).tube(Array.from({ length: 13 }, (_, i): V3 => { const t = (i / 12) * 6.283; return [x0 + side * w * 0.29 + Math.cos(t) * w * 0.31, y1 + (y0 - y1) * tie * 1.5 + 0.02 * Math.sin(t), Math.sin(t) * 0.05]; }), 0.012, 6);
}
function windowIn(k: Kit, gl: Kit, pl: Plants, h: Home, o: Opening, seed: number) {
  const { w, y } = o, W = w / 2, P = h.look.paint, z = -THICK + 0.05, r = rng(seed), top = y + o.h;
  k.push(o.a, 0, 0);
  // frame, transom and fan light
  k.mat(L.paint, 0xf4eddc, { weather: 0, vary: 0.02 }); for (const s of [-1, 1]) k.box(0.05, o.h, 0.08, s * (W - 0.025), y + o.h / 2, z, { b: 0.008 }); k.box(w, 0.05, 0.08, 0, top, z, { b: 0.008 }); k.box(w, 0.05, 0.08, 0, y + 0.025, z, { b: 0.008 });
  const n = 12, arc = (i: number, q = 1): V3 => { const x = -W * Math.cos((Math.PI * i) / n) * q; return [x, top + 0.3 * Math.sin((Math.PI * i) / n) * q, z]; };
  for (let i = 0; i < n; i++) k.beam(arc(i, 0.97), arc(i + 1, 0.97), 0.05, 0.07, { b: 0 }); for (const i of [2, 4, 6, 8, 10]) k.beam(arc(i, 0.3), arc(i, 0.95), 0.02, 0.03, { b: 0 }); for (let i = 0; i < n; i++) k.beam(arc(i, 0.3), arc(i + 1, 0.3), 0.022, 0.03, { b: 0 });
  gl.m.copy(k.m); for (let i = 0; i < n; i++) { const a = arc(i), b = arc(i + 1); gl.quad(gl.v(a[0], top, z, 0, 0, 1, 0, 0), gl.v(b[0], top, z, 0, 0, 1, 1, 0), gl.v(...b, 0, 0, 1, 1, 1), gl.v(...a, 0, 0, 1, 0, 1)); }
  // shutters outside: folded back, or closed with the slats turned to let the evening in
  for (const s of [-1, 1]) {
    const lw = W - 0.03, open = o.kind === 'open'; k.push(s * (W - 0.02), y + 0.05, z - 0.06, open ? -s * 2.75 : 0); const c = open ? -s * -lw / 2 : (-s * lw) / 2, hh = o.h - 0.08; const x = open ? -s * lw / 2 : c;
    k.mat(L.plain, P, { weather: 0, vary: 0.05, rough: 0.6 }); for (const q of [-1, 1]) k.box(0.055, hh, 0.036, x + q * (lw / 2 - 0.028), hh / 2, 0, { b: 0.007 }); for (const q of [0.04, hh * 0.47, hh - 0.04]) k.box(lw - 0.1, 0.08, 0.036, x, q, 0, { b: 0.006 });
    k.lean = true; for (let q = 0.115; q < hh - 0.09; q += 0.062) if (Math.abs(q - hh * 0.47) > 0.06) k.box(lw - 0.1, 0.007, 0.046, x, q, 0, { r: [open ? 0.75 : 0.42 + (r() - 0.5) * 0.05, 0, 0], b: 0 }); k.lean = false;
    k.mat(L.plain, 0x3a3630, { metal: 0.5, weather: 0 }).box(0.012, 0.2, 0.012, x - s * (lw / 2 - 0.02), hh * 0.5, 0.026, { b: 0.003 }); k.pop();
    // glazed leaves, swung into the room
    if (open) { k.push(s * (W - 0.03), y + 0.05, z + 0.05, s * 1.92); k.mat(L.paint, 0xf4eddc, { weather: 0, vary: 0.02 }); const cx = -s * lw / 2; for (const q of [-1, 1]) k.box(0.045, hh, 0.034, cx + q * (lw / 2 - 0.022), hh / 2, 0, { b: 0.007 }); for (const q of [0.03, hh - 0.03]) k.box(lw - 0.08, 0.06, 0.034, cx, q, 0, { b: 0.006 }); for (const q of [0.27, 0.5, 0.74]) k.box(lw - 0.08, 0.02, 0.022, cx, hh * q, 0, { b: 0.004 }); k.box(0.02, hh - 0.08, 0.022, cx, hh / 2, 0, { b: 0.004 });
      gl.m.copy(k.m); gl.quad(gl.v(cx - lw / 2, 0.03, 0, 0, 0, 1, 0, 0), gl.v(cx + lw / 2, 0.03, 0, 0, 0, 1, 1, 0), gl.v(cx + lw / 2, hh, 0, 0, 0, 1, 1, 1), gl.v(cx - lw / 2, hh, 0, 0, 0, 1, 0, 1)); k.mat(L.plain, BRASS, { metal: 0.85, weather: 0 }).box(0.014, 0.1, 0.02, cx - s * (lw / 2 - 0.02), hh * 0.46, -s * 0.0 + 0.024, { b: 0.004 }); k.pop(); }
  }
  // iron bars, with a row of lozenges at the height of the eyes
  if (h.look.iron !== undefined) { k.mat(L.plain, h.look.iron, { weather: 0, vary: 0.03, rough: 0.5 }); k.lean = true; const bz = z + 0.012, nb = Math.round((w - 0.1) / 0.115), bs = (w - 0.1) / nb, ya = y + o.h * 0.52, yb = ya + bs * 1.5; for (let i = 1; i < nb; i++) k.box(0.011, o.h - 0.06, 0.011, -W + 0.05 + i * bs, y + o.h / 2, bz, { b: 0 }); for (const q of [y + 0.16, ya, yb, top - 0.14]) k.box(w - 0.08, 0.02, 0.008, 0, q, bz, { b: 0 });
  for (let i = 0; i < nb; i++) { const x = -W + 0.05 + (i + 0.5) * bs, m = (ya + yb) / 2, a = bs * 0.42, b = (yb - ya) * 0.46; for (const s of S2) for (const t of S2) k.beam([x + s * a, m, bz], [x, m + t * b, bz], 0.008, 0.008, { b: 0 }); } k.lean = false; }
  // moulded plaster arch and a deep timber sill
  k.mat(L.plaster, 0xfbf2de, { weather: 0, vary: 0.01 }); for (let i = 0; i < n; i++) k.beam([-(W + 0.05) * Math.cos((Math.PI * i) / n), top + 0.35 * Math.sin((Math.PI * i) / n), 0.012], [-(W + 0.05) * Math.cos((Math.PI * (i + 1.03)) / n), top + 0.35 * Math.sin((Math.PI * (i + 1.03)) / n), 0.012], 0.09, 0.05, { b: 0.012 }); for (const s of [-1, 1]) k.box(0.09, o.h - 0.02, 0.05, s * (W + 0.05), y + o.h / 2, 0.012, { b: 0.012 });
  k.mat(L.wood, h.look.wood, { weather: 0, vary: 0.04 }).box(w + 0.3, 0.045, THICK + 0.12, 0, y + 0.012, -THICK / 2 + 0.07, { b: 0.012 }); k.box(w + 0.22, 0.05, 0.03, 0, y - 0.035, 0.02, { b: 0.01 });
  // rod and curtains
  const ry = h.fine ? h.h - 0.6 : top + 0.44; k.mat(L.wood, h.look.wood, { weather: 0 }).cyl([-W - 0.4, ry, 0.1], [W + 0.4, ry, 0.1], 0.014, 0.014, 10); for (const s of [-1, 1]) { k.rock(0.026, 0.026, 0.026, s * (W + 0.42), ry, 0.1, { det: 2, rough: 0, sq: 0 }); k.mat(L.plain, BRASS, { metal: 0.85, weather: 0 }).box(0.02, 0.02, 0.1, s * (W + 0.3), ry, 0.05, { b: 0.004 }); k.mat(L.wood, h.look.wood, { weather: 0 }); }
  for (const s of [-1, 1]) { k.mat(L.plain, BRASS, { metal: 0.85, weather: 0 }); for (let i = 0; i < 6; i++) k.push(s * (W + 0.33 - i * 0.062), ry, 0.1, 0, 0, Math.PI / 2).lathe([[0.017, -0.003], [0.021, -0.003], [0.021, 0.003], [0.017, 0.003], [0.017, -0.003]], 10).pop(); k.push(0, 0, 0.1); curtain(k, s * (W + 0.36), -s, h.fine ? 0.012 : 0.06, ry - 0.02, h.fine ? 0.46 : 0.38, h.fine ? 0xe9e0cf : 0xf6ecd6, seed + s, h.fine); k.pop(); }
  // flowers outside the open window
  if (o.kind === 'open') { k.mat(L.wood, 0x8a6a4a, { weather: 1 }).box(w, 0.17, 0.2, 0, y - 0.05, -THICK - 0.14, { b: 0.012 }); for (let i = -1; i <= 1; i++) { const p = at(k.m, i * 0.36, y + 0.03, -THICK - 0.14); pl.geranium(p[0], p[1], p[2], 0.13, [0xd0356a, 0xe85a4a, 0xd0356a][i + 1], 5); } }
  k.pop();
}
/** Moulded frame and a leaf with four panels. */
export function doorIn(k: Kit, h: Home, o: Opening) {
  const { w } = o, H = o.h, C = o.kind === 'front' ? h.look.wood : h.look.paint, z = -0.08; k.push(o.a, 0, 0);
  k.mat(L.wood, h.look.wood, { weather: 0, vary: 0.03 }); for (const s of [-1, 1]) k.box(0.1, H + 0.05, 0.05, s * (w / 2 + 0.03), (H + 0.05) / 2, 0.012, { b: 0.012, g: 'y' }); k.box(w + 0.18, 0.1, 0.055, 0, H + 0.05, 0.014, { b: 0.012 }); k.box(w + 0.24, 0.035, 0.08, 0, H + 0.115, 0.02, { b: 0.01 });
  k.box(w + 0.1, 0.05, THICK + 0.3, 0, -0.018, -THICK / 2 - 0.1, { b: 0.006 }); k.mat(L.plain, 0x14100c, { weather: 0 }).box(w + 0.3, H + 0.3, 0.02, 0, H / 2, -THICK - 0.02, { b: 0 });
  k.mat(o.kind === 'front' ? L.wood : L.plain, C, { weather: 0, vary: 0.04 }); k.box(w, H, 0.04, 0, H / 2 + 0.006, z, { b: 0.004, g: 'y' }); for (const s of [-1, 0, 1]) k.box(0.11, H, 0.05, s * (w / 2 - 0.056), H / 2 + 0.006, z + 0.006, { b: 0.008, g: 'y' }); for (const y of [0.1, 0.92, H - 0.07]) k.box(w - 0.22, y < 0.2 ? 0.2 : 0.14, 0.05, 0, y, z + 0.006, { b: 0.008 });
  for (const s of [-1, 1]) for (const [y, q] of [[0.52, 0.52], [(H + 0.92) / 2, H - 1.22]] as const) { const pw = w / 2 - 0.2; if (o.kind === 'inner' && q > 0.6) { k.lean = true; for (let t = y - q / 2; t < y + q / 2; t += 0.045) k.box(pw, 0.008, 0.045, (s * w) / 4, t, z + 0.02, { r: [0.7, 0, 0], b: 0 }); k.lean = false; } else k.box(pw, q, 0.03, (s * w) / 4, y, z + 0.018, { b: 0.014, g: 'y' }); }
  k.mat(L.plain, BRASS, { metal: 0.85, weather: 0, rough: 0.7 }); const hx = w / 2 - 0.06; k.box(0.045, 0.2, 0.012, hx, 1.02, z + 0.036, { b: 0.004 }); k.cyl([hx, 1.05, z + 0.03], [hx, 1.05, z + 0.085], 0.01, 0.01, 8); k.tube([[hx, 1.05, z + 0.085], [hx - 0.05, 1.05, z + 0.09], [hx - 0.12, 1.045, z + 0.088]], 0.01, 8, true); for (const y of [0.25, H - 0.25]) k.cyl([-w / 2 + 0.008, y - 0.05, z + 0.03], [-w / 2 + 0.008, y + 0.05, z + 0.03], 0.009, 0.009, 8);
  if (o.kind === 'front') { k.mat(L.plain, 0x7c5a3c, { weather: 0, vary: 0.05, rough: 1.3 }).box(0.78, 0.018, 0.48, 0, 0.009, 0.42, { b: 0.006 }); k.mat(L.plain, 0x4a3424, { weather: 0 }); for (const s of [-1, 1]) { k.box(0.72, 0.004, 0.014, 0, 0.019, 0.42 + s * 0.2, { b: 0 }); k.box(0.014, 0.004, 0.4, s * 0.35, 0.019, 0.42, { b: 0 }); }
    k.mat(L.plain, 0xf6f2e6, { weather: 0, rough: 0.5 }).box(0.085, 0.085, 0.012, -w / 2 - 0.22, 1.3, 0.006, { b: 0.006 }); k.box(0.03, 0.045, 0.01, -w / 2 - 0.22, 1.3, 0.014, { b: 0.004, r: [0.12, 0, 0] }); }
  k.pop();
}
/** The wall between hall and kitchen: plaster in the middle, a carved transom over the two ways past it. The upper part is made apart, so that it can be left out of the view from above. */
function across(low: Kit, up: Kit, h: Home, lit: Light, step: number) {
  const { z, w } = h.across!, W = w / 2, H = h.h, T = ACROSS / 2, over = 2.62, hw = h.w / 2, sh = (x: number, y: number) => edge(y, 0.4, 0.55) * edge(H - y, 0.7, 0.6);
  for (const s of S2) for (const k of [low, up]) {
    k.push(0, 0, z + s * T, s > 0 ? 0 : Math.PI); k.mat(L.plain, k === low ? h.look.dado : h.look.wall, { weather: 0, vary: 0, rough: k === low ? 0.62 : 1.2 }); plane(k, k === low ? cuts(-W, W, [], step) : cuts(-hw - 0.03, hw + 0.03, [-W, W], step), k === low ? cuts(-0.03, DADO, [], step) : cuts(DADO, H + 0.03, [over], step), (x, y) => Math.abs(x) > W && y < over, sh, lit);
    if (k === low) { k.mat(L.plain, h.look.line, { weather: 0, vary: 0, rough: 0.6 }).box(w + 0.012, 0.042, 0.006, 0, DADO, 0.001, { b: 0 }); k.mat(L.plain, h.look.border, { weather: 0, vary: 0.05, rough: 0.6 }); const n = Math.round(w / 0.2); for (let i = 0; i < n; i++) k.box(w / n - 0.003, 0.12, 0.016, -W + ((i + 0.5) * w) / n, 0.06, 0.006, { b: 0.004 }); } k.pop();
    k.push(s * W, 0, z, (s * Math.PI) / 2); k.mat(L.plain, k === low ? h.look.dado : h.look.wall, { weather: 0, vary: 0, rough: k === low ? 0.62 : 1.2 }); plane(k, [-T, T], k === low ? cuts(-0.03, DADO, [], step) : cuts(DADO, over, [], step), () => false, sh, lit); k.pop();
  }
  up.mat(L.wood, h.look.wood, { weather: 0, vary: 0.04 }); for (const s of S2) {
    const a = W, b = hw, m = (s * (a + b)) / 2, len = b - a; for (const [y, t] of [[over - 0.03, 0.09], [2.26, 0.06]]) up.box(len, t, ACROSS + (y > 2.4 ? 0.05 : 0), m, y, z, { b: 0.01 }); for (const e of [a + 0.03, b - 0.03]) up.box(0.06, 0.4, ACROSS, s * e, 2.42, z, { b: 0.008, g: 'y' });
    const n = Math.round((len - 0.12) / 0.09); for (let i = 1; i < n; i++) up.lathe([[0.008, 0], [0.013, 0.05], [0.008, 0.1], [0.017, 0.14], [0.008, 0.18], [0.013, 0.23], [0.008, 0.28]], 8, s * (a + 0.06 + ((len - 0.12) * i) / n), 2.29, z);
    for (const e of S2) { const x = m + e * (len / 2 - 0.062); up.tube(Array.from({ length: 15 }, (_, i): V3 => { const q = i / 14, t = q * 8.2, r = 0.13 * (1 - 0.8 * q); return [x - e * (0.13 - Math.cos(t) * r) * 1.1, 2.225 - 0.13 + Math.sin(t) * r, z]; }), q => 0.016 * (1 - 0.5 * q), 6); up.tube([[x, 1.98, z], [x - e * 0.03, 2.1, z], [x - e * 0.13, 2.2, z], [x - e * 0.27, 2.228, z]], q => 0.018 - 0.008 * Math.abs(2 * q - 1), 6); }
  }
}
/** Pierced cement bricks, as every old house here has over the kitchen. */
function vent(k: Kit, o: Opening, lit: Light) {
  const s = 0.2, nx = Math.round(o.w / s), ny = Math.round(o.h / s); k.push(o.a - o.w / 2, o.y, -0.05); const g = k.glowFn; k.glowFn = null; k.mat(L.plain, 0xffe9c4, { glow: 0.52, weather: 0, vary: 0 }); k.quad(k.v(0, 0, -0.08, 0, 0, 1, 0, 0), k.v(o.w, 0, -0.08, 0, 0, 1, 1, 0), k.v(o.w, o.h, -0.08, 0, 0, 1, 1, 1), k.v(0, o.h, -0.08, 0, 0, 1, 0, 1)); k.glowFn = g ?? ((x, y, z) => lit.warm(x, y, z));
  k.mat(L.plaster, 0xead9bd, { weather: 0, vary: 0.04 }); for (let i = 0; i <= nx; i++) k.box(0.022, o.h, 0.12, i * s, o.h / 2, 0, { b: 0.005 }); for (let i = 0; i <= ny; i++) k.box(o.w, 0.022, 0.12, o.w / 2, i * s, 0, { b: 0.005 });
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const c: V3 = [(i + 0.5) * s, (j + 0.5) * s, 0], q = s / 2 - 0.012; for (let a = 0; a < 4; a++) { const t = (a * Math.PI) / 2, x = c[0] + Math.cos(t) * q, y = c[1] + Math.sin(t) * q; let p: V3 | null = null; for (let b = 0; b <= 5; b++) { const v = t + Math.PI + ((b / 5) - 0.5) * 1.62, e: V3 = [x + Math.cos(v) * q * 0.86, y + Math.sin(v) * q * 0.86, 0]; if (p) k.beam(p, e, 0.1, 0.014, { b: 0 }); p = e; } } }
  k.pop();
}
/** The sink that comes with the kitchen: a tiled counter with a stone top. */
function sink(k: Kit, f: { x: number; z: number; w: number; d: number; yaw: number; h: number }, h: Home) {
  const { w, d } = f, W = w / 2, D = d / 2, y = f.h; k.push(f.x, 0, f.z, f.yaw + Math.PI);
  k.mat(L.plaster, 0xeee2cb, { weather: 0, vary: 0 }).box(w, y - 0.12, d - 0.06, 0, (y - 0.12) / 2 + 0.06, -0.03, { b: 0.006 }); k.mat(L.plain, 0x4a4038, { weather: 0 }).box(w, 0.07, d - 0.12, 0, 0.035, -0.06, { b: 0 });
  const sx = -W * 0.32, sw = 0.52, sd = 0.36; k.mat(L.stone, 0xe9dcc4, { weather: 0, vary: 0.01, rough: 0.5 }); const top: P2[] = [[-W - 0.01, -D], [W + 0.01, -D], [W + 0.01, D], [-W - 0.01, D]], ho: P2[] = [[sx - sw / 2, -sd / 2 - 0.02], [sx - sw / 2, sd / 2 - 0.02], [sx + sw / 2, sd / 2 - 0.02], [sx + sw / 2, -sd / 2 - 0.02]]; k.push(0, y - 0.02, 0, 0, -Math.PI / 2); k.poly(top, 0.045, { b: 0.008, holes: [ho] }); k.pop();
  k.mat(L.plain, 0xc9cecc, { metal: 0.85, weather: 0, rough: 0.7 }); const bz = 0.02; for (const [a, b, c, e, q] of [[sw, 0.17, sx, bz - sd / 2, 0], [sw, 0.17, sx, bz + sd / 2, Math.PI], [sd, 0.17, sx - sw / 2, bz, Math.PI / 2], [sd, 0.17, sx + sw / 2, bz, -Math.PI / 2]] as const) { k.push(c, y - 0.09, e, q); k.box(a, b, 0.006, 0, 0, 0, { b: 0 }); k.pop(); } k.box(sw, 0.006, sd, sx, y - 0.172, bz, { b: 0 }); k.mat(L.plain, 0x4a4f4e, { metal: 0.7, weather: 0 }).lathe([[0.001, 0], [0.035, 0], [0.035, 0.004], [0.001, 0.005]], 14, sx, y - 0.168, bz);
  k.mat(L.plain, 0xd5d9d6, { metal: 0.9, weather: 0, rough: 0.5 }).lathe([[0.03, 0], [0.028, 0.012], [0.014, 0.02], [0.013, 0.05]], 14, sx, y, -D + 0.08).tube([[sx, y + 0.02, -D + 0.08], [sx, y + 0.24, -D + 0.08], [sx, y + 0.3, -D + 0.12], [sx, y + 0.3, -D + 0.2], [sx, y + 0.25, -D + 0.23]], 0.011, 10); k.box(0.07, 0.012, 0.016, sx + 0.05, y + 0.075, -D + 0.08, { b: 0.004 });
  // doors under it, painted like the shutters
  k.mat(L.plain, h.look.paint, { weather: 0, vary: 0.04, rough: 0.55 }); const n = Math.round(w / 0.5), dw = (w - 0.06) / n; for (let i = 0; i < n; i++) { const x = -W + 0.03 + (i + 0.5) * dw; k.box(dw - 0.012, y - 0.2, 0.022, x, 0.43, D - 0.05, { b: 0.006, g: 'y' }); for (const s of [-1, 1]) k.box(0.05, y - 0.2, 0.012, x + s * (dw / 2 - 0.032), 0.43, D - 0.037, { b: 0.005 }); for (const s of [-1, 1]) k.box(dw - 0.1, 0.05, 0.012, x, 0.43 + s * ((y - 0.2) / 2 - 0.026), D - 0.037, { b: 0.005 }); k.lean = true; for (let t = 0.14; t < y - 0.22; t += 0.042) k.box(dw - 0.115, 0.007, 0.026, x, t, D - 0.04, { r: [0.7, 0, 0], b: 0 }); k.lean = false; }
  k.mat(L.plain, BRASS, { metal: 0.85, weather: 0 }); for (let i = 0; i < n; i++) k.rock(0.011, 0.011, 0.011, -W + 0.03 + (i + (i % 2 ? 0.12 : 0.88)) * dw, 0.62, D - 0.018, { det: 1, rough: 0, sq: 0 });
  // glazed tiles behind, a dish rack, a bottle, a chopping board
  const r = rng(5), t = 0.1; for (let j = 0; j < 6; j++) for (let i = 0; i < Math.round(w / t); i++) { k.mat(L.plain, j === 5 ? h.look.paint : r() < 0.5 ? 0xf4f0e4 : 0xe9e8dc, { weather: 0, vary: 0.02, rough: 0.28 }); k.box(t - 0.003, t - 0.003, 0.01, -W + (i + 0.5) * t, y + 0.055 + j * t, -D + 0.006, { b: 0.003 }); }
  k.mat(L.wood, 0xb98a58, { weather: 0 }).box(0.24, 0.36, 0.018, -W + 0.13, y + 0.18, -D + 0.06, { b: 0.006, r: [-0.14, 0, 0], g: 'y' }); k.mat(L.plain, 0x4e8f57, { weather: 0, rough: 0.3 }).lathe([[0.001, 0], [0.032, 0], [0.034, 0.1], [0.014, 0.14], [0.014, 0.17], [0.001, 0.17]], 14, -W + 0.05, y, -D + 0.16);
  for (const [x, c, s] of [[-W + 0.07, 0xe9dfca, 1], [-W + 0.17, 0x5f8f9a, 0.8]] as const) k.mat(L.plain, c, { weather: 0, rough: 0.35 }).lathe([[0.001, 0.004], [0.04 * s, 0], [0.046 * s, 0.09 * s], [0.042 * s, 0.09 * s], [0.036 * s, 0.012], [0.001, 0.01]], 16, x, y, 0.06);
  k.pop();
}
/** Lamp of woven rattan over the middle of the room. */
function pendant(k: Kit, h: Home) {
  const [x, y, z] = PENDANT(h), g = k.glowFn; k.mat(L.plain, 0x2b2520, { weather: 0 }).cyl([x, h.h, z], [x, y + 0.24, z], 0.005, 0.005, 6, false).lathe([[0.001, 0], [0.05, 0], [0.045, -0.03], [0.001, -0.035]], 14, x, h.h, z);
  k.glowFn = null; const R = (v: number) => 0.05 + 0.25 * Math.sin(Math.min(1, v * 1.02) * 1.5) ** 1.15, Y = (v: number) => y + 0.24 - v * 0.27; k.mat(L.wood, 0xd0a468, { weather: 0, glow: 0.34, vary: 0.05 });
  const n = k.detail > 0.6 ? 34 : 16; for (let i = 0; i < n; i++) for (const s of [-1, 1]) k.tube(Array.from({ length: 7 }, (_, j): V3 => { const v = j / 6, a = (i / n) * 6.283 + s * v * 0.55; return [x + Math.sin(a) * R(v), Y(v), z + Math.cos(a) * R(v)]; }), 0.0035, 4); for (const v of [0.02, 0.5, 1]) k.tube(Array.from({ length: 25 }, (_, i): V3 => { const a = (i / 24) * 6.283; return [x + Math.sin(a) * R(v), Y(v), z + Math.cos(a) * R(v)]; }), v === 1 ? 0.011 : 0.006, 6);
  k.mat(L.plain, 0xffe6b4, { weather: 0, glow: 1, vary: 0 }).rock(0.048, 0.06, 0.048, x, y + 0.08, z, { det: 2, rough: 0, sq: 0 }); k.glowFn = g;
}
/** What is seen from the windows: the neighbours across the street, the real ones. */
export function street(k: Kit, pl: Plants, h: Home, tier: number) {
  const b = BUILDINGS.find(q => q.id === h.building)!; if (b.zone === 'green') return garden(k, pl, h, tier);
  const no = new Kit(() => 0, 0.4, 1), sg = new Signs(4096), s = b.face === 's' ? 1 : -1; k.far = k.lean = true; k.push(-frontX(h), -h.floor - KERB, -b.z - (s < 0 ? h.d : 0));
  if (b.zone === 'front') { // the town hangs outside (Homes.look), all but its sand
    const X = 34, Z = 14, x0 = b.x - 85, w = 170, z0 = -143.5, d = 32, q = k.n; k.mat(L.sand, 0xffffff, { weather: 0, vary: 0 });
    for (let j = 0; j <= Z; j++) for (let i = 0; i <= X; i++) { const x = x0 + (w * i) / X, z = z0 - (d * j) / Z, y = heightAt(x, z), wet = Math.min(1, Math.max(0, (y - SEA_Y - 0.08) / 0.3)); k.v(x, y, z, 0, 1, 0, x, z, 0.62 + 0.38 * wet); }
    for (let j = 0; j < Z; j++) for (let i = 0; i < X; i++) { const a = q + j * (X + 1) + i; k.quad(a, a + X + 1, a + X + 2, a + 1); }
    k.pop(); return;
  }
  for (const o of BUILDINGS) { const dz = (o.z - b.z) * s; if (dz < 3 || dz > 26 || Math.abs(o.x - b.x) > (tier ? 15 : 10)) continue; house({ k, f: no, gl: no, pl: new Plants(() => 0, 0.01, 1), sg }, o); }
  k.mat(L.setts, 0xcfc4b0, { weather: 0 }); k.push(b.x, KERB, b.z + s * 4); k.quad(k.v(-22, 0, 4 * s, 0, 1, 0, 0, 0), k.v(22, 0, 4 * s, 0, 1, 0, 44, 0), k.v(22, 0, -4 * s, 0, 1, 0, 44, 8), k.v(-22, 0, -4 * s, 0, 1, 0, 0, 8)); k.pop();
  if (b.zone === 'west') for (let i = 0; i < 5; i++) { const x = b.x - 6 + i * 3.1, z = b.z + s * (2.6 + (i % 2) * 2); silkLantern(k, x, 4.9 + (i % 3) * 0.25, z, 0.24, [0xd9402f, 0xf0b63a, 0xe0723a, 0x3f9a78, 0xd0496a][i], 0.5, 6.4); }
  k.pop();
}

export interface Shell { /** Stops the sun at the joints between the walls. Never drawn, only casts. */ block: Kit; /** By wall, plus the ceiling, and the floor with all that stands on it. */ kits: Record<Wall | 'top' | 'base' | 'mid' | 'out', Kit>; glass: Kit; plants: Plants; light: Light; /** Polished parts, hung on the wall they belong to. */ stones?: { by: Wall | 'base'; s: Stuff; k: Kit; tier: number }[] }
export function buildRoom(h: Home, tier: number): Shell {
  if (h.roof) return terrace(h, tier); if (h.stands) return hall(h, tier);
  const flat = () => 0, detail = [0.55, 0.85, 1][tier], lit = roomLight(h), K = (seed: number) => { const k = new Kit(flat, detail, seed); k.aoFn = (x, y, z) => lit.day(x, y, z); k.glowFn = (x, y, z, a, b, c) => lit.warm(x, y, z, [a, b, c]); return k; }, step = [0.45, 0.3, 0.22][tier];
  const kits = { s: K(11), n: K(12), w: K(13), e: K(14), top: K(15), base: K(16), mid: K(21), out: new Kit(flat, tier ? 0.8 : 0.45, 17) }, glass = new Kit(flat, 1, 18), plants = new Plants(flat, [0.3, 0.7, 1][tier], 19), W = WALLS(h), hw = h.w / 2, { look } = h, stones: Shell['stones'] = [];
  const slab: Slabs = (by, s) => { let q = stones.find(q => q.by === by && q.s === s); if (!q) stones.push(q = { by, s, k: K(23 + stones.length), tier }); return q.k; };
  for (const id of ['s', 'n', 'w', 'e'] as const) {
    const k = kits[id], q = W[id]; k.push(q.x, 0, q.z, q.yaw + Math.PI); wall(k, h, id, lit, step); if (h.lux) { dressWall(k, glass, plants, slab, h, id, lit, tier); k.pop(); continue; } if (h.fine) { fields(k, h, id, 0.24, 0.86, look.line); fields(k, h, id, 1.2, h.h - 0.52, look.line); } if (h.fins?.wall === id) fins(k, h.fins.a, h.fins.w, h.h - 0.29, look.wood);
    for (const o of h.openings) if (o.wall === id) { if (arched(o)) windowIn(k, glass, plants, h, o, 31 + Math.round(o.a * 10)); else if (o.kind === 'vent') vent(k, o, lit); else doorIn(k, h, o); }
    k.pop();
  }
  // floor: patterned cement tiles inside a plain border
  const b = kits.base, B = 0.4, fl = (x0: number, x1: number, z0: number, z1: number, st = step) => { b.push(0, 0, 0, 0, -Math.PI / 2); plane(b, cuts(x0, x1, [], st), cuts(-z1, -z0, [], st), () => false, (x, y) => edge(Math.min(hw - Math.abs(x), y, h.d - y), 0.5, 0.6), lit, false); b.pop(); };
  if (h.lux) marbleFloor(b, slab, h, lit, tier); else if (h.fine) slabs(b, h, lit, look.tile, 0.34); else { b.mat(L.deco, look.tile, { weather: 0, vary: 0, rough: 0.36 }); fl(-hw + B, hw - B, -h.d + B, -B); b.mat(L.plain, look.border, { weather: 0, vary: 0, rough: 0.62 }); fl(-hw, hw, -B, 0); fl(-hw, hw, -h.d, -h.d + B); fl(-hw, -hw + B, -h.d + B, -B); fl(hw - B, hw, -h.d + B, -B);
  b.mat(L.plain, look.line, { weather: 0, vary: 0, rough: 0.5 }); for (const s of [-1, 1]) { b.box(0.03, 0.002, h.d - 2 * B, s * (hw - B), 0.0005, -h.d / 2, { b: 0 }); b.box(h.w - 2 * B, 0.002, 0.03, 0, 0.0005, -h.d / 2 + s * (h.d / 2 - B), { b: 0 }); } }
  if (!h.shop && !h.lux) for (const f of h.fixed) sink(b, f, h); if (h.across) across(b, kits.mid, h, lit, step);
  // ceiling: boards on beams
  const t = kits.top, r = rng(77); if (h.lux) crown(t, h, lit, step); else if (h.fine) { tray(t, h, lit, step); globes(t, h); } else { t.mat(look.ceiling === undefined ? L.wood : L.plain, look.ceiling ?? 0xd6b48e, { weather: 0, vary: look.ceiling === undefined ? 0.12 : 0.025, rough: 1 }); const nb = Math.round(h.w / 0.17), bw = h.w / nb, seg = Math.round(h.d / 0.75);
  for (let i = 0; i < nb; i++) { t.fresh1(); const x = -hw + (i + 0.5) * bw, ju = r() * 9, jv = r() * 9, y = h.h + r() * 0.004, s = t.n; for (let j = 0; j <= seg; j++) for (const q of [-1, 1]) { const z = (-h.d * j) / seg, n: V3 = [0, -1, 0]; const g = t.glowFn, a = t.aoFn; t.aoFn = null; t.glowFn = () => lit.warm(x, y, z, n) * 1.1; t.v(x + q * (bw / 2 - 0.003), y, z, 0, -1, 0, z + ju, q * bw * 0.5 + jv, lit.day(x, y, z, n) * edge(Math.min(hw - Math.abs(x), -z, h.d + z), 0.6, 0.6)); t.glowFn = g; t.aoFn = a; } for (let j = 0; j < seg; j++) t.quad(s + j * 2, s + j * 2 + 2, s + j * 2 + 3, s + j * 2 + 1); }
  t.mat(L.plain, 0x2a1d14, { weather: 0, vary: 0 }).box(h.w, 0.01, h.d, 0, h.h + 0.02, -h.d / 2, { b: 0 });
  t.mat(L.wood, look.wood, { weather: 0, vary: 0.05 }); const beams = Math.round(h.d / 1.15); for (let i = 0; i <= beams; i++) { const z = -0.09 - (i * (h.d - 0.18)) / beams; for (let j = 0; j < 4; j++) t.box(h.w / 4, 0.17, 0.12, -hw + (j + 0.5) * (h.w / 4), h.h - 0.085, z, { b: 0.012, uv: 'local', g: 'x' }); } for (const s of [-1, 1]) t.box(0.07, 0.12, h.d, s * (hw - 0.035), h.h - 0.06, -h.d / 2, { b: 0.01 });
  pendant(t, h); }
  street(kits.out, plants, h, tier);
  const X = new Kit(flat, 0.4, 20), H = h.h, T = 0.3, e = 0.004; for (const s of S2) { for (const z of [T / 2 + e, -h.d - T / 2 - e]) X.box(T, H + 2 * T, T, s * (hw + T / 2 + e), H / 2, z, { b: 0 }); for (const y of [-T / 2 - e, H + T / 2 + 0.03]) X.box(T * 1.2, T, h.d + 1, s * (hw + T * 0.6 + e - 0.02 * Number(y > 0)), y, -h.d / 2, { b: 0 }); for (const [y, z] of [[-T / 2 - e, T / 2 + e], [-T / 2 - e, -h.d - T / 2 - e], [H + T / 2 + 0.03, T / 2 + e], [H + T / 2 + 0.03, -h.d - T / 2 - e]]) X.box(h.w + 1, T, T, 0, y, z, { b: 0 }); } X.box(h.w + 0.6, 0.1, h.d + 0.6, 0, H + 0.1, -h.d / 2, { b: 0 });
  for (const p of piers(h)) X.box(p.w, H, p.d - 0.02, p.x, H / 2, p.z, { b: 0 }); if (h.across) X.box(h.w, H - 2.62, ACROSS - 0.02, 0, (H + 2.62) / 2, h.across.z, { b: 0 });
  // and the thickness of the walls, cut out round the openings: a bare face lets the sun creep round its edge
  for (const id of ['s', 'n', 'w', 'e'] as const) {
    const q = W[id], len = q.len / 2, O = h.openings.filter(o => o.wall === id).sort((a, b) => a.a - b.a), g = 0.006, slab = (x0: number, x1: number, y0: number, y1: number) => { if (x1 - x0 > 0.01 && y1 - y0 > 0.01) X.box(x1 - x0, y1 - y0, THICK - 0.02, (x0 + x1) / 2, (y0 + y1) / 2, -THICK / 2 - 0.006, { b: 0 }); }; let x = -len - 0.1; X.push(q.x, 0, q.z, q.yaw + Math.PI);
    for (const o of O) { const l = o.a - o.w / 2 - g, r = o.a + o.w / 2 + g, n = rise(o) ? 10 : 1; slab(x, l, -0.1, H + 0.1); slab(l, r, -0.1, o.y - g); for (let i = 0; i < n; i++) { const a = l + ((r - l) * i) / n, b = l + ((r - l) * (i + 1)) / n; slab(a, b, Math.max(curve(o, Math.max(l + g, a)), curve(o, Math.min(r - g, b))) + g, H + 0.1); } x = r; } slab(x, len + 0.1, -0.1, H + 0.1); X.pop();
  }
  return { kits, glass, plants, block: X, light: lit, stones };
}
/** Casts shadows and is not drawn. */
export const DARK = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, shadowSide: THREE.DoubleSide });
export interface RoomMeshes { by: Record<keyof Shell['kits'], THREE.Mesh>; block: THREE.Mesh; glass: THREE.Mesh; plants: THREE.Mesh }
export const shellMeshes = (s: Shell, built: THREE.Material, glass: THREE.Material, plant: THREE.Material): RoomMeshes => {
  const mk = (g: THREE.BufferGeometry, m: THREE.Material, name: string, cast: boolean) => { const o = new THREE.Mesh(g, m); o.name = name; o.castShadow = cast; o.receiveShadow = true; o.visible = !!g.index?.count; return o; };
  const by = Object.fromEntries(Object.entries(s.kits).map(([id, k]) => [id, mk(k.build(), built, `room-${id}`, id !== 'out')])) as Record<keyof Shell['kits'], THREE.Mesh>;
  for (const q of s.stones ?? []) by[q.by].add(mk(dress(q.k), stuff(q.s, q.tier), `stone-${q.s}`, false));
  const block = mk(s.block.build(), DARK, 'room-block', true); block.receiveShadow = false;
  const g = mk(s.glass.build(), glass, 'room-glass', false); g.renderOrder = 2; return { by, block, glass: g, plants: mk(s.plants.build(), plant, 'room-plants', false) };
};
