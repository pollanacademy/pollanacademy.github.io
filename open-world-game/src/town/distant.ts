/** Houses from across town: little more than painted boxes, with their openings, roofs and boards as flat colour. */
import { ARCADE, KERB, ROT, type Building } from '../core/town.ts';
import { L } from '../world/bake.ts';
import type { Kit } from '../world/kit.ts';
import { south } from './south.ts';
import { civic } from './shade.ts';
import { flank, LEAN, open, sidePaint, TUBES, unitOf, type Unit } from './tube.ts';

const flat = { b: 0, uv: 'local' } as const, H0 = 3.6, H1 = 3.2, DARK = 0x4a4038;
/** A picture on the front: a rectangle facing +Z. */
function face(k: Kit, w: number, h: number, x: number, y: number, z: number, c: number, layer: number = L.plain) { k.mat(layer, c, { weather: 0, vary: 0 }); k.quad(k.v(x - w / 2, y - h / 2, z, 0, 0, 1, 0, 0), k.v(x + w / 2, y - h / 2, z, 0, 0, 1, w, 0), k.v(x + w / 2, y + h / 2, z, 0, 0, 1, w, h), k.v(x - w / 2, y + h / 2, z, 0, 0, 1, 0, h)); }
const hexOf = (s: string) => parseInt(s.slice(1), 16);

export function distantTube(k: Kit, u: Unit, d: number, b?: Building) {
  const w = u.x1 - u.x0, top = H0 + H1 * (u.floors - 1), O = u.straight ? LEAN : 0, zg = u.straight ? -0.3 : -ARCADE; k.push((u.x0 + u.x1) / 2, 0, 0);
  flank(k, u, top + 0.6); k.box(w, H0, d + zg, 0, H0 / 2, (zg - d) / 2, flat); k.box(w, top + 0.6 - H0, d - 1.05 + O, 0, (H0 + top + 0.6) / 2, (O - 1.05 - d) / 2, flat); face(k, w - 0.3, 2.7, 0, 1.4, zg + 0.02, DARK);
  if (b) for (const s of [-1, 1]) if (Math.abs((u.x0 + u.x1) / 2 + (s * w) / 2) > b.w / 2 - 0.01 && open(b, s)) { k.push((s * w) / 2 + s * 0.02, 0, -d / 2, (s * PI) / 2); face(k, d, top + 0.6, 0, (top + 0.6) / 2, 0, sidePaint(u)); for (let f = 0; f < u.floors; f++) for (let i = 0; i < 3; i++) if (!f || i !== 1 || !((f + b.seed) % 2)) face(k, f || i ? 1.15 : 1.7, 1.4, -s * (d / 2 - 1.45 - ((i + 0.5) * (d - 1.7)) / 3), f ? H0 + (f - 1) * H1 + 1.65 : 1.85, 0.02, 0x36444b); k.pop(); }
  k.push(0, 0, -d - 0.02, Math.PI); for (let i = 0; i < u.floors; i++) face(k, 1.0, 1.1, -w * 0.18, (i ? H0 + (i - 1) * H1 : 0) + 1.75, 0, 0x3f474a); k.pop();
  if (!u.straight) for (const s of [-1, 1]) k.mat(L.plain, u.trim, { weather: 3, vary: 0 }).box(0.4, H0, 0.4, s * (w / 2 - 0.2), H0 / 2, -0.22, flat); k.push(0, 0, O); k.mat(L.plain, u.tin, { weather: 4 }).box(w, 0.04, 0.95, 0, 3.02, 0.45, flat);
  if (u.sign) { face(k, w - 0.1, 0.72, 0, 4.0, 0.34, hexOf(u.sign[2].bg)); face(k, w - 0.1, 0.28, 0, 3.5, 0.34, hexOf(u.sign[2].band ?? u.sign[2].bg)); face(k, w * 0.66, 0.34, 0, 4.02, 0.35, hexOf(u.sign[2].ink)); }
  for (let i = 0; i < u.floors - 1; i++) {
    const y = H0 + i * H1, flush = u.up[i] === 'w', z = flush ? 0 : -1.03, e = i % 2 ? 1 : -1; face(k, w, H1, 0, y + H1 / 2, z, u.wall); face(k, w * 0.48, flush ? 1.5 : 2.3, e * w * 0.2, y + (flush ? 1.7 : 1.3), z + 0.02, 0x4a5458);
    if (!flush) { k.mat(L.plain, u.wall, { weather: 2, vary: 0 }); for (const s of [-1, 1]) k.box(0.12, H1, 1.1, s * (w / 2 - 0.06), y + H1 / 2, -0.5, flat); } k.mat(L.plain, u.trim, { weather: 3, vary: 0 }).box(w, 0.22, flush ? 0.3 : 1.32, 0, y, flush ? 0 : -0.42, flat); if (!flush) for (const q of [0.55, 1.05]) face(k, w, 0.06, 0, y + q, 0.13, u.rail);
  }
  k.mat(L.plain, u.wall, { weather: 3, vary: 0 }).box(w, 0.7, 0.14, 0, top + 0.35, 0.04, flat); if (u.roof !== 'tank') k.mat(L.metal, u.tin, { weather: 5 }).box(w * (u.roof === 'tin' ? 1 : 0.7), 0.05, 4, 0, top + 2.6, u.roof === 'tin' ? -2.2 : -5, flat); k.mat(L.metal, 0xdfe3e2, { metal: 0.7, weather: 1 }).box(1.4, 0.85, 0.9, 0, top + 1.3, -7, flat); k.pop(); k.pop();
}
/** Roof as four or two bare slopes. `T` rise to run, `ov` overhang. */
function slopes(k: Kit, W: number, D: number, top: number, T: number, ov: number, hip: boolean) {
  k.mat(L.tile, 0xa8583a, { weather: 5, vary: 0 }); const half = (hip ? Math.min(W, D) : D) / 2 + ov, y0 = top - ov * T, y1 = y0 + half * T;
  for (const [ry, len, x, z] of [[0, W, 0, 0], [PI, W, 0, -D], ...(hip ? [[PI / 2, D, W / 2, -D / 2], [-PI / 2, D, -W / 2, -D / 2]] : [])]) { k.push(x, 0, z, ry); const a = len / 2 + (hip ? ov : 0), b = hip ? Math.max(0, a - half) : a, n = Math.hypot(1, T), v = (px: number, py: number, pz: number) => k.v(px, py, pz, 0, 1 / n, T / n, px, pz * n); k.quad(v(-a, y0, ov), v(a, y0, ov), v(b, y1, ov - half), v(-b, y1, ov - half)); k.pop(); }
  if (!hip) for (const s of [-1, 1]) { const v = (y: number, z: number) => k.v((s * W) / 2, y, z, s, 0, 0, z, y), a = v(top - 0.3, 0), b = v(top - 0.3, -D), c = v(y1 - 0.15, -D / 2); k.mat(L.plaster, 0xffffff, { weather: 5 }); if (s > 0) k.tri(a, b, c); else k.tri(b, a, c); }
}
const PI = Math.PI;
function oldHouse(k: Kit, b: Building) {
  const W = b.w, D = b.d, n = b.floors, st = b.style, top = st === 'hoian' ? H0 + 2.75 : st === 'modern' ? H0 + 3.3 : H0 + H1 * (n - 1) + (st === 'villa' ? 0.1 : 0.25), wall = () => k.mat(L.plaster, b.wall, { weather: 5, vary: 0 }), trim = () => k.mat(L.plaster, b.trim, { weather: 4, vary: 0 });
  wall().box(W, top, D, 0, top / 2, -D / 2, flat); if (st !== 'modern') slopes(k, W, D, top + 0.16, st === 'villa' ? 0.62 : st === 'arcade' ? 0.52 : 0.56, st === 'villa' ? 0.7 : 0.55, st === 'villa');
  if (st === 'villa') {
    const q = (len: number, x: number, z: number, ry: number, front: boolean) => { k.push(x, 0, z, ry); const m = front ? Math.max(3, Math.round(W / 2.9) | 1) : Math.max(2, Math.round(len / 3)), s = (len - 0.6) / m; for (let f = 0; f < n; f++) for (let i = 0; i < m; i++) { const c = -len / 2 + 0.3 + (i + 0.5) * s, y = (f ? H0 + (f - 1) * H1 : 0) + (f ? 1.42 : 1.7); face(k, 1.45, 2.05, c, y, 0.03, b.trim); face(k, 1.25, 1.85, c, y, 0.05, i % 2 ? b.wood : DARK); } k.pop(); };
    q(W, 0, 0, 0, true); q(D, W / 2, -D / 2, PI / 2, false); q(D, -W / 2, -D / 2, -PI / 2, false); trim(); for (let f = 0; f < n; f++) k.box(W + 0.2, 0.2, D + 0.2, 0, H0 + f * H1 - 0.02, -D / 2, flat); k.box(3.6, 0.34, 1.9, 0, H0 - 0.3, 0.95, flat); for (const s of [-1, 1]) k.box(0.34, H0 - 0.4, 0.34, s * 1.5, (H0 - 0.4) / 2, 1.65, flat); face(k, 1.5, 2.6, 0, 1.3, 0.06, DARK); if (b.sign) face(k, 3.4, 0.6, 0, H0 - 0.3, 1.97, b.wood); return;
  }
  if (st === 'modern') { face(k, W - 0.6, 2.8, 0, 1.55, 0.03, 0x6a6a5c); for (const c of [-W * 0.3, 0, W * 0.3]) face(k, 2.4, 1.6, c, 5.45, 0.03, DARK); k.mat(L.plain, b.awning ?? b.wood, { weather: 2, vary: 0 }).box(W + 0.12, 0.9, 0.55, 0, 3.5, 0.1, flat); wall().box(W, 0.5, 0.2, 0, top + 0.25, -0.1, flat); return; }
  const arcade = st === 'arcade', m = arcade ? (W > 9 ? 4 : W > 6.7 ? 3 : 2) : 1, s = (W - 0.5) / m; for (let i = 0; i < m; i++) { const c = -W / 2 + 0.25 + (i + 0.5) * s; face(k, s - 0.55, 2.75, c, 1.4, 0.03, DARK); if (arcade) face(k, s - 1.2, 0.3, c, 2.92, 0.03, DARK); }
  const up = arcade ? m : 2, us = (W - 0.5) / up; for (let f = 0; f < (arcade ? n - 1 : 1); f++) for (let i = 0; i < up; i++) { const c = -W / 2 + 0.25 + (i + 0.5) * us, y = H0 + f * H1 + 1.6; face(k, 1.5, 2.0, c, y, 0.03, b.trim); face(k, 1.3, 1.8, c, y, 0.05, b.wood); }
  trim(); if (arcade) { k.box(W + 0.05, 0.22, 0.2, 0, H0 + 0.05, 0.05, flat); k.box(W + 0.05, 0.25, 0.25, 0, top, 0.06, flat); } else { k.box(W, 0.18, 1.2, 0, 3.3, 0.6, flat); k.box(W + 0.05, 0.2, 0.3, 0, top + 0.08, 0.05, flat); wall().box(W, 0.62, 0.2, 0, top + 0.45, -0.1, flat); k.box(W * 0.5, 0.5, 0.2, 0, top + 1, -0.1, flat); }
  if (b.sign) face(k, arcade ? Math.min(W * 0.6, 3) : W * 0.78, 0.46, 0, arcade ? H0 + 0.5 : 3.72, arcade ? 0.2 : 0.12, b.wood);
}
/** Any house of the town at its place, or one that stands at 0,0 for a library. */
export function distant(k: Kit, b: Building) {
  b = civic(south(b)); k.push(b.x, b.zone === 'green' ? 0.02 : KERB, b.z, ROT[b.face]); const T = TUBES[b.id] ?? (b.id[0] === '#' && b.trade === 'home' ? [{ ...unitOf(b.seed, b.w), straight: b.id === '#straight' }] : null); if (T) for (const u of T) distantTube(k, u, b.d, b); else oldHouse(k, b); k.pop();
}
