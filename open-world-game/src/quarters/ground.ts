/** The ground of a quarter as the player sees it: asphalt, lanes of concrete, kerbs, paved walks, yards and paint, one piece of 64 m at a time in its own frame. After city/ground.ts. */
import { L } from '../world/bake.ts';
import type { Kit } from '../world/kit.ts';
import { STREET, type Grid } from './grid.ts';

type P = [u: number, v: number, kerb: number, beyond: number, road: number, verge: number];
export const TILE = 64;
function cut(p: P[], i: 2 | 3 | 4 | 5, v: number, below = true): P[] {
  const o: P[] = [], f = (q: P) => (below ? q[i] - v : v - q[i]); for (let a = 0; a < p.length; a++) { const q = p[a], n = p[(a + 1) % p.length], fq = f(q), fn = f(n); if (fq <= 0) o.push(q); if ((fq < 0 && fn > 0) || (fq > 0 && fn < 0)) { const t = fq / (fq - fn); o.push(q.map((e, j) => e + (n[j] - e) * t) as P); } } return o;
}
export interface Tint { walk: number; yard: number; lane: number }
export function* ground(k: Kit, g: Grid, t: Tint, u0: number, v0: number): Generator<void, void> {
  const C = 2, W = g.walk, yards: P[][] = [], walk: P[][] = [], street: P[][] = [], lane: P[][] = [], edge: [P, P][] = [], rim: [P, P][] = [];
  const at = (u: number, v: number): P => { const { x, z } = g.out(u, v), r = g.road(x, z); return [u, v, g.kerb(u, v, r), g.beyond(u, v), r, g.verge(u, v, r)]; };
  const y = (q: P, up: boolean) => g.land(q[0], q[1]) + g.asphalt(q[4]) + (up ? g.lift(q[4]) : 0), dot = (q: P, up: boolean, ny = 1, nx = 0, nz = 0, a = q[0], b = q[1], dy = 0) => { const p = g.out(q[0], q[1]); return k.v(p.x, y(q, up) + dy, p.z, nx, ny, nz, a, b); };
  const fan = (p: P[], up: boolean) => { if (p.length < 3) return; const i = p.map(q => dot(q, up)); for (let j = 1; j + 1 < p.length; j++) k.tri(i[0], i[j], i[j + 1]); };
  // two numbers that differ matter only near a line where something ends
  const far = (i: number, a: number, b: number) => (i === 2 ? (a > 0.4 && b > 0.4) || (a < -W - 0.4 && b < -W - 0.4) : (a > 0.4 && b > 0.4) || (a < -0.4 && b < -0.4));
  const even = (p: P[], u: number, v: number, s: number) => { for (let e = 0; e < 25; e++) { const a = (e % 5) / 4, b = Math.floor(e / 5) / 4; if (a % 1 === 0 && b % 1 === 0) continue; const m = at(u + a * s, v + b * s); for (const i of [2, 3, 4, 5] as const) { const q = p[3][i] * (1 - a) * (1 - b) + p[2][i] * a * (1 - b) + p[0][i] * (1 - a) * b + p[1][i] * a * b; if (Math.abs(q - m[i]) > 0.04 && !far(i, q, m[i])) return false; } } return true; };
  const cell = (u: number, v: number, s: number) => {
    const p: P[] = [at(u, v + s), at(u + s, v + s), at(u + s, v), at(u, v)], lo = Math.min(...p.map(q => q[2])), hi = Math.max(...p.map(q => q[2])), b = Math.max(...p.map(q => q[3])), r = Math.max(...p.map(q => q[4])), e = Math.max(...p.map(q => q[5]));
    if (s > C && !even(p, u, v, s)) { const h = s / 2; for (const a of [0, h]) for (const c of [0, h]) cell(u + a, v + c, h); return; } if (Math.min(...p.map(q => q[3])) >= 0) return;
    const w = b > 0 ? cut(p, 3, 0) : p; if (b > 0) { const q = w.filter(o => Math.abs(o[3]) < 1e-6 && o[4] < -0.2 && o[5] < 0.01); if (q.length === 2) rim.push([q[0], q[1]]); }
    if (lo < 0) { const dry = hi > 0 ? cut(w, 2, 0) : w, land = e > 0 ? cut(dry, 5, 0) : dry, yard = lo < -W ? cut(land, 2, -W) : [], pave = hi > -W ? cut(land, 2, -W, false) : []; if (yard.length > 2) yards.push(yard); if (pave.length > 2) walk.push(pave); }
    if (hi > 0) { const q = lo < 0 ? cut(w, 2, 0, false) : w; if (lo < 0) { const d = q.filter(o => Math.abs(o[2]) < 1e-6 && o[5] < 0.01 && o[4] < 1); if (d.length === 2) edge.push([d[0], d[1]]); } const a = r > 0.25 ? cut(q, 4, 0.25) : q; if (a.length > 2) { const m = a.reduce((n, o) => [n[0] + o[0] / a.length, n[1] + o[1] / a.length], [0, 0]); (g.isLane(m[0], m[1]) ? lane : street).push(a); } }
  };
  for (let v = v0; v < v0 + TILE; v += 8) { for (let u = u0; u < u0 + TILE; u += 8) cell(u, v, 8); yield; }
  k.mat(L.asphalt, 0xffffff, { weather: 1, vary: 0 }); for (const p of street) fan(p, false); k.mat(L.concrete, t.lane, { weather: 4, vary: 0 }); for (const p of lane) fan(p, false); k.mat(L.deco, t.walk, { weather: 3, vary: 0 }); for (const p of walk) fan(p, true); k.mat(L.stone, t.yard, { weather: 4, vary: 0 }); for (const p of yards) fan(p, true); yield;
  // upright faces with a pale top: kerbs towards the street, and the outer edge towards the land
  k.mat(L.stone, 0xc4c0b4, { weather: 4, vary: 0 }); const face = (list: [P, P][], higher: (u: number, v: number) => boolean, foot: number, top: number) => { for (let [a, b] of list) {
    const du = b[0] - a[0], dv = b[1] - a[1], l = Math.hypot(du, dv); if (l < 1e-4) continue; let nu = dv / l, nv = -du / l; if (!higher((a[0] + b[0]) / 2 - nu * 0.3, (a[1] + b[1]) / 2 - nv * 0.3)) { nu = -nu; nv = -nv; } if (du * nv - dv * nu < 0) [a, b] = [b, a];
    const o = g.out(0, 0), n = g.out(nu, nv), nx = n.x - o.x, nz = n.z - o.z, s = a[0] + a[1], e = s + l, up = foot > -0.15 || g.kerb((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[4]) < 0, i = (q: P): P => [q[0] - nu * top, q[1] - nv * top, q[2], q[3], q[4], q[5]];
    k.quad(dot(a, false, 0, nx, nz, s, 0, foot), dot(b, false, 0, nx, nz, e, 0, foot), dot(b, up, 0, nx, nz, e, 0.3, 0.012), dot(a, up, 0, nx, nz, s, 0.3, 0.012)); if (top && up) k.quad(dot(a, true, 1, 0, 0, s, 0, 0.012), dot(b, true, 1, 0, 0, e, 0, 0.012), dot(i(b), true, 1, 0, 0, e, top, 0.012), dot(i(a), true, 1, 0, 0, s, top, 0.012)); } };
  face(edge, (u, v) => g.kerb(u, v) < 0, -0.1, 0.24); face(rim, (u, v) => g.beyond(u, v) < 0, -0.35, 0.2); yield;
  // paint: dashes down the middle, a zebra where a street opens into a main road
  k.mat(L.plain, 0xe9e6da, { weather: 3, vary: 0 }); const mark = (u: number, v: number, du: number, dv: number) => { if (u < u0 || u >= u0 + TILE || v < v0 || v >= v0 + TILE) return; const c: P[] = ([[-1, 1], [1, 1], [1, -1], [-1, -1]] as const).map(([a, b]) => { const s = u + a * du / 2, w = v + b * dv / 2, p = g.out(s, w); return [s, w, 1, 0, g.road(p.x, p.z), 0]; }); const i = c.map(q => dot(q, false, 1, 0, 0, q[0], q[1], 0.01)); k.quad(i[0], i[1], i[2], i[3]); };
  for (const w of g.ways) { if (w.half < STREET) continue; const U = w.axis === 'u'; for (let q = w.a + 3; q < w.b - 2; q += 6) { const u = U ? q : w.at, v = U ? w.at : q, p = g.out(u, v); if (g.road(p.x, p.z) > -9 || g.beyond(u, v) > -1.5 || g.crossings.some(c => c.a.half >= STREET && c.b.half >= STREET && Math.abs((U ? c.u : c.v) - q) < 8 && Math.abs((U ? c.v : c.u) - w.at) < 1)) continue; mark(u, v, U ? 2.4 : 0.12, U ? 0.12 : 2.4); } }
  for (const m of g.mouths) { const w = m.way, U = w.axis === 'u'; if (w.half < STREET || m.road.kind !== 'main') continue; for (const e of [1, -1]) { if (m.to && (e > 0) !== (m.q - w.a < 1)) continue; for (let d = 9; d < 26; d += 0.5) { const q = m.q + e * d, p = g.out(U ? q : w.at, U ? w.at : q), side = [-1, 1].map(s => g.out(U ? q : w.at + s * 3, U ? w.at + s * 3 : q)); if (Math.max(g.road(p.x, p.z), ...side.map(s => g.road(s.x, s.z))) > -2.4) continue; for (let i = 0; i < 7; i++) { const t = (i - 3) * 0.86, s = q + e * 1.2; mark(U ? s : w.at + t, U ? w.at + t : s, U ? 2.4 : 0.44, U ? 0.44 : 2.4); } const s = q + e * 3.4, h = STREET / 2 * e; mark(U ? s : w.at + h, U ? w.at - h : s, U ? 0.28 : STREET - 0.4, U ? STREET - 0.4 : 0.28); break; } } }
}
