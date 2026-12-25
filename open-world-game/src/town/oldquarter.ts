/**
 * Chợ Cũ, the old quarter of Penguin Island: southern shophouses in coloured cement on both sides of the road 'oldQuarter', the market
 * hall with its clock tower on a square between them, tamarinds, lanterns across the street, and a quiet lane behind the houses on either side. Importing this file is enough to have it built.
 */
import * as THREE from 'three';
import { THINGS } from '../city/things.ts';
import { Library, type Brush, type Model, type Spot } from '../city/library.ts';
import type { Collider } from '../core/collide.ts';
import { rng } from '../core/noise.ts';
import { escooter } from '../island/country/village.ts';
import { addFloor } from '../island/deck.ts';
import { ROADS, VERGE, along, ready } from '../island/plan.ts';
import { claim, register } from '../island/squares.ts';
import { L } from '../world/bake.ts';
import { Kit, type V3 } from '../world/kit.ts';
import { bench, bicycle, item, lamp, lowTable, plasticStool, pole, potPlant, silkLantern, stall } from './bits.ts';
import { HALL, STANDS, hall, hallSolids } from './market.ts';
import { Quarter, plotColliders, type Plot } from './quarter.ts';
import type { Place } from './school.ts';
import { at, beside, paving, type Side } from './street.ts';

const R = ROADS.find(r => r.id === 'oldQuarter')!, EDGE = along(R, 300).half + VERGE, LINE = EDGE + 2.6, UP = 0.05, PI = Math.PI;
/** Metres along the road: the street, and the square of the market with half its width and its depth. */
const FROM = 236, TO = 432, MID = 334, HALF = 16.5, FRONT = 9, DEEP = FRONT + HALL.d + 3;
/** Lanes behind the houses: metres from the road to their middle, half their width; the two alleys that lead to them; where they end. */
const LANE = { [-1]: 30, 1: 47 }, NARROW = 2.4, ALLEYS = [[250, 253.4], [414, 417.4]], L0 = 249.9, L1 = 417.5;
export const MARKET: Place = beside(R, MID, 1, EDGE);
const IN: Place = { ...at(MARKET, 0, -FRONT), y: MARKET.y, rot: MARKET.rot };

/** Walls at the ends of the rows: house, and which side of it. */
const ENDS: [Plot, Side][] = []; let main = 0;
export const SHOPS: Plot[] = (() => {
  const o: Plot[] = [], r = rng(818), row = (a: number, b: number, side: Side, out = LINE, back = false) => {
    const d0 = o.length, end = (h: Plot, up: Side) => { const p = along(R, a); ENDS.push([h, (up * Math.sign(Math.cos(h.rot) * p.dx - Math.sin(h.rot) * p.dz)) as Side]); };
    let s = a, n = 0, gap = 9; while (true) {
      const wide = r() < (out > LINE ? 0.08 : 0.24), w = (wide ? [6, 7.2] : [5.2, 5.6, 6.2, 6.6, 7])[Math.floor(r() * (wide ? 2 : 5))]; if (s + w > b) break;
      let p = beside(R, s + w / 2, side, out); if (gap < 9) for (let i = 0; i < 3; i++) { s += gap + (o.at(-1)!.w + w) / 2 - Math.hypot(p.x - o.at(-1)!.x, p.z - o.at(-1)!.z); p = beside(R, s + w / 2, side, out); } // wall to wall also in the bend
      o.push({ x: p.x, y: p.y + UP, z: p.z, rot: p.rot + (back ? PI : 0), w, kind: 'old town', seed: 40 + o.length * 7, ...(wide ? {} : { walk: 0 as const }) }); s += w; gap = ++n % 7 ? 0 : 1.7; if (o.length - 1 === d0) end(o[d0], -1); s += gap;
    } end(o.at(-1)!, 1);
  };
  const [[a0, a1], [b0, b1]] = ALLEYS, m0 = MID - HALF - 0.4, m1 = MID + HALF + 0.4; row(FROM, a0, 1); row(a1, m0, 1); row(m1, b0, 1); row(b1, TO, 1); row(FROM, a0, -1); row(a1, b0, -1); row(b1, TO, -1); main = o.length;
  row(a1 + 0.6, m0, 1, LANE[1] - NARROW, true); row(m1, b0 - 0.6, 1, LANE[1] - NARROW, true); row(a1 + 0.6, b0 - 0.6, -1, LANE[-1] - NARROW, true); for (const side of [-1, 1] as Side[]) row(L0 - 4, L1 + 4, side, LANE[side] + NARROW); return o;
})();

/** Is there pavement `d` metres out on this side? */
function paved(s: number, side: Side, d: number) { if (d > EDGE && d < LINE + 0.4) return true; const c = LANE[side]; return s > L0 - 4.2 && s < L1 + 4.2 && (Math.abs(d - c) < NARROW + 0.1 || (d > LINE && d < c && ALLEYS.some(([a, b]) => s > a && s < b)) || (side > 0 && Math.abs(s - MID) < HALF && d > EDGE + DEEP - 0.1 && d < c)); }
{ // ground that is taken, and the pavements one walks on
  const deg = (dx: number, dz: number) => (Math.atan2(dz, dx) * 180) / PI, m = along(R, (FROM + TO) / 2), q = at(MARKET, 0, -DEEP / 2); claim({ x: m.x, z: m.z, hx: (TO - FROM) / 2 + 5, hz: LINE + 11.5, angle: deg(m.dx, m.dz) }); { const c = along(R, MID, 8.5); claim({ x: c.x, z: c.z, hx: (L1 - L0) / 2 + 7, hz: 53, angle: deg(m.dx, m.dz) }); }
  const y = m.y + UP, N = 48, A = FROM - 4, B = TO + 4, S = Array.from({ length: N + 1 }, (_, i) => A + ((B - A) * i) / N), P = S.map(s => along(R, s)), cs = Math.cos(MARKET.rot), sn = Math.sin(MARKET.rot);
  // half a dozen boxes along the bent line; in each the nearest piece of the road tells how far out a point lies
  for (let g = 0; g < N; g += 8) { const l = P.slice(g, g + 9), pad = LANE[1] + 4, x = l.map(p => p.x), z = l.map(p => p.z); addFloor({ x0: Math.min(...x) - pad, x1: Math.max(...x) + pad, z0: Math.min(...z) - pad, z1: Math.max(...z) + pad }, (px, pz) => { let best = 1e9, d = 0, s = 0; l.forEach((p, i) => { const u = (px - p.x) * p.dx + (pz - p.z) * p.dz; if (Math.abs(u) < best) { best = Math.abs(u); d = (pz - p.z) * p.dx - (px - p.x) * p.dz; s = S[g + i] + u; } }); return best < 2.8 && paved(s, d < 0 ? -1 : 1, Math.abs(d)) ? y : -1e9; }); }
  addFloor({ x0: q.x - 27, x1: q.x + 27, z0: q.z - 27, z1: q.z + 27 }, (px, pz) => { const dx = px - MARKET.x, dz = pz - MARKET.z, u = dx * cs - dz * sn, v = dx * sn + dz * cs; return Math.abs(u) < HALF && v < 0 && v > -DEEP ? y : -1e9; });
  ready('oldQuarter');
}

/** Three silk lanterns to each side on a line from house to house, one in the middle. */
function string({ k, lod }: Brush) {
  const W = LINE - 0.1, y = 5.7, sag = (x: number) => y - 0.75 * (1 - (x / W) ** 2); k.mat(L.plain, 0x2a2a28, { weather: 0 }).tube(Array.from({ length: lod ? 7 : 15 }, (_, i): V3 => { const x = -W + (2 * W * i) / (lod ? 6 : 14); return [x, sag(x), 0]; }), lod ? 0.016 : 0.01, lod ? 3 : 4);
  for (let i = -3; i <= 3; i++) { const x = i * 1.75, c = [0xd9402f, 0xf0b63a, 0x3f9a78, 0xe58aa0][(i + 3) % 4], r = i % 2 ? 0.2 : 0.26; if (lod < 2) silkLantern(k, x, sag(x) - 0.42, 0, r, c, 0.5, sag(x)); else k.mat(L.plain, c, { weather: 0, vary: 0, glow: 0.3 }).rock(r, r * 0.8, r, x, sag(x) - 0.42, 0, { det: 0, rough: 0, sq: 0 }); }
}
const block = (k: Kit, c: number, w: number, h: number, d: number, y: number) => k.mat(L.plain, c, { weather: 0, vary: 0 }).box(w, h, d, 0, y, 0, { b: 0 });
const scooter = (c: number): Model => ({ draw: ({ k, lod }) => { if (lod < 2) escooter(k, c); else { block(k, c, 1.1, 0.35, 0.24, 0.52); k.box(0.2, 0.6, 0.3, 0.5, 0.7, 0, { b: 0 }); } }, reach: [14, 45, 110] });
const TOP = { fruit: 0xdf8f3a, veg: 0x6f9a42, fish: 0xa9bac2, spice: 0xb8843a, baskets: 0xc99c62, flowers: 0xd9608a };
const goods = Object.keys(TOP) as (keyof typeof TOP)[];
const MODELS: Record<string, Model> = {
  hall: { draw: hall, reach: [45, 130] }, string: { draw: string, reach: [30, 80, 220] },
  ...Object.fromEntries(['me 1', 'me 2', 'me 3', 'bins'].map(n => [n, THINGS[n]])),
  pole: { draw: ({ k, lod }) => { if (lod < 2) pole(k); else k.mat(L.stone, 0xb9b7b0, { weather: 4 }).cyl([0, 0, 0], [0, 8.3, 0], 0.17, 0.1, 5, false).box(1.5, 0.08, 0.08, 0, 7.75, 0.12, { b: 0 }); }, reach: [22, 70, 260] }, wires: THINGS.wires,
  ...Object.fromEntries(goods.map((g, i) => [`stall ${g}`, { draw: ({ k, pl, lod }) => { if (lod < 2) stall(k, pl, g, i); else { block(k, 0x8f6d4c, 2.8, 0.8, 1.4, 0.4); block(k, TOP[g], 2.5, 0.16, 1.1, 0.9); } }, reach: [11, 32, 90] } satisfies Model])),
  ...Object.fromEntries([0xe9e6dc, 0xc8453a, 0x9fd0cc, 0x3a5f8a].map((c, i) => [`xe ${i}`, scooter(c)])),
  bike: { draw: ({ k, lod }) => { k.push(0, 0, 0, 0, 0.1); if (lod < 2) bicycle(k, 0x3f7f8a); else block(k, 0x3f7f8a, 1.2, 0.5, 0.05, 0.55); k.pop(); }, reach: [12, 35, 80] },
  table: { draw: ({ k, lod }) => { if (lod === 2) return void block(k, 0x2f6fb0, 0.6, 0.5, 0.6, 0.25); lowTable(k, 0x2f6fb0); for (let j = 0; j < 4; j++) plasticStool(k, Math.cos(j * 1.57 + 0.3) * 0.68, Math.sin(j * 1.57 + 0.3) * 0.62, [0xc9402f, 0x2f6fb0, 0x2f8f6a][j % 3]); }, reach: [13, 36, 90] },
  pots: { draw: ({ k, pl, lod }) => { if (lod === 2) return void block(k, 0x4f7a32, 0.9, 0.6, 0.4, 0.5); potPlant(k, pl, 0, 0, 0, 1.25, 0xb5643c, 1); potPlant(k, pl, 0.42, 0, 0.12, 0.8, 0x4f7a86, 2); potPlant(k, pl, -0.36, 0, 0.18, 0.7, 0xd9cbb0, 3); }, reach: [14, 40, 80] },
  bench: { draw: ({ k, lod }) => { if (lod < 2) bench(k); else block(k, 0xb07c4c, 1.8, 0.1, 0.5, 0.45); }, reach: [14, 45, 120] }, lamp: { draw: ({ k, lod }) => { if (lod < 2) lamp(k); else k.mat(L.plain, 0x2c3a38, { weather: 0 }).cyl([0, 0, 0], [0, 3.1, 0], 0.06, 0.05, 4, false); }, reach: [18, 60, 160] },
  ...Object.fromEntries([0xc9503a, 0x3a7f8c, 0x3f8f86].map((c, i) => [`cart ${i}`, { draw: ({ k, pl, sg, lod }) => { if (lod < 2) item(k, k, pl, sg, { kind: 'cart', x: 0, z: 0, rot: 0, r: 1, c, zone: 'plaza' }, 0); else { block(k, c, 1.7, 0.7, 0.9, 0.75); block(k, c, 1.95, 0.25, 1.25, 2.35); } }, reach: [16, 50, 130] } satisfies Model])),
};
const { spots, solid } = (() => {
  const spots: Spot[] = [], solid: Collider[] = [], r = rng(431), put = (id: string, p: { x: number; z: number; rot: number }, turn = 0, s?: Spot['s']) => spots.push({ id, x: p.x, y: MARKET.y! + UP, z: p.z, rot: p.rot + turn, ...(s ? { s } : {}) }), post = (p: { x: number; z: number }, q: number) => solid.push({ t: 'c', x: p.x, z: p.z, r: q }), box = (p: { x: number; z: number; rot: number }, hx: number, hz: number, h?: number, turn = 0) => solid.push({ t: 'b', x: p.x, z: p.z, hx, hz, rot: p.rot + turn, ...(h ? { top: MARKET.y! + UP + h } : {}) });
  const G = (x: number, z: number, rot = 0) => ({ ...at(MARKET, x, z), rot: MARKET.rot + rot }), I = (x: number, z: number, rot = 0) => ({ ...at(IN, x, z), rot: IN.rot + rot });
  put('hall', I(0, 0)); for (const s of STANDS) put(`stall ${s.goods}`, I(s.x, s.z, s.rot)); for (const c of hallSolids()) solid.push({ ...c, ...I(c.x, c.z) } as Collider);
  // poles with their cables on the far side, trees on both, never one before the other
  const P: { x: number; z: number }[] = []; for (let s = FROM + 3; s < TO; s += 27) { const p = beside(R, s, -1, EDGE + 0.45); put('pole', p); post(p, 0.18); P.push(p); } for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z); put('wires', { x: a.x, z: a.z, rot: Math.atan2(a.z - b.z, b.x - a.x) }, 0, [l / 30, 1, 1]); }
  let n = 0; for (const side of [-1, 1] as Side[]) for (let s = FROM + 16.5; s < TO - 4; s += 27) { if (side > 0 && Math.abs(s - MID) < HALF + 3) continue; const p = beside(R, s, side, EDGE + 0.72); put(`me ${1 + (n++ % 3)}`, p); post(p, 0.27); }
  for (let s = FROM + 9; s < TO; s += 13.5) { const p = beside(R, s, 1, 0); put('string', p); }
  // what stands before the shops
  SHOPS.forEach((h, i) => { if (i >= main) { const t = r(), e = i % 2 ? 1 : -1, q = (x: number, z: number, a = 0) => ({ ...at(h as Place, x, z), rot: h.rot + a }); if (t < 0.4) put('pots', q(e * h.w * 0.36, 0.4)); else if (t < 0.62) { const p = q(e * h.w * 0.14, 0.62, 0.06); put(t < 0.52 ? 'bike' : `xe ${i % 4}`, p); box(p, 0.8, 0.22, 0.9); } return; }
    const t = r(), side = i % 2 ? 1 : -1, p = (x: number, z: number, rot = 0) => ({ ...at(h as Place, x, z), rot: h.rot + rot }), z = h.walk === 0 ? 1.55 : 1.3; if (Math.min(...spots.filter(o => /^(me|pole)/.test(o.id)).map(o => Math.hypot(o.x - h.x, o.z - h.z))) < 3.4) { if (t < 0.6) put('pots', p(side * h.w * 0.36, 0.45)); return; }
    if (t < 0.3) { for (let j = 0; j < 2; j++) { const q = p(side * (0.4 + j * 0.8), z, PI / 2 + 0.08 * side); put(`xe ${Math.floor(r() * 4)}`, q); box(q, 0.8, 0.22, 0.9); } } else if (t < 0.58) { const q = p(side * h.w * 0.22, z); put('table', q); box(q, 0.3, 0.3, 0.5); } else if (t < 0.72) put('bike', p(-side * h.w * 0.2, z, 0.1)); if (r() < 0.5) put('pots', p(-side * h.w * 0.38, 0.42)); });
  // poles down the lanes, trees in the yards between
  for (const side of [-1, 1] as Side[]) { const Q: { x: number; z: number }[] = []; for (let s = L0 + 6; s < L1; s += 26) { const p = beside(R, s, side, LANE[side] + NARROW - 0.28); put('pole', p); post(p, 0.18); Q.push(p); } for (let i = 0; i + 1 < Q.length; i++) { const [a, b] = side < 0 ? [Q[i + 1], Q[i]] : [Q[i], Q[i + 1]], l = Math.hypot(b.x - a.x, b.z - a.z); put('wires', { x: a.x, z: a.z, rot: Math.atan2(a.z - b.z, b.x - a.x) }, 0, [l / 30, 1, 1]); } }
  for (let s = 262, i = 0; s < 410; s += 11, i++) { if (Math.abs(s - MID) < HALF + 4) continue; const p = beside(R, s, 1, 24 + (i % 2) * 5); put(`me ${1 + (i % 3)}`, p, i, [1, 0.9 + 0.05 * (i % 4), 1]); post(p, 0.27); }
  // the square before the hall
  for (const [x, z] of [[-12.6, -4.6], [12.6, -4.6]]) { const q = G(x, z); put(x < 0 ? 'me 2' : 'me 1', q); post(q, 0.27); } for (const [x, z, a] of [[-8.6, -4.2, 0], [8.6, -4.2, 0]]) { const q = G(x, z, a); put('bench', q); box(q, 0.92, 0.36, 0.55); } for (const x of [-5.2, 5.2]) { const q = G(x, -1.3); put('lamp', q); post(q, 0.17); }
  for (const [i, x, z, a] of [[0, -14.4, -11.6, 0.35], [1, 14.4, -11.6, -0.35], [2, 13.9, -17.4, -PI / 2]]) { const q = G(x, z, a); put(`cart ${i}`, q); box(q, 0.95, 0.55); } for (const [x, z] of [[-13.4, -15], [-13.2, -18.4]]) { const q = G(x, z, 0.4); put('table', q); box(q, 0.3, 0.3, 0.5); } for (let i = 0; i < 6; i++) { const q = G(-12.6 + i * 0.85, -1.5, PI / 2 + 0.06); put(`xe ${i % 4}`, q); box(q, 0.8, 0.22, 0.9); } put('bins', G(10.9, -1.0)); return { spots, solid };
})();
/** All that is solid in Chợ Cũ. */
export const quarterSolids = (): Collider[] => [...plotColliders(SHOPS), ...solid];

function ground(k: Kit) {
  const { strip, kerb, round } = paving(k, R, EDGE, LINE, UP), stone = () => k.mat(L.flags, 0xd6c6ac, { weather: 3, vary: 0 });
  for (const side of [-1, 1] as Side[]) { stone(); round(FROM - 4, -1, side); round(TO + 4, 1, side); stone(); strip(FROM - 4, TO + 4, side * EDGE, side * (LINE + 0.4), UP); kerb(FROM - 4, TO + 4, side); const c = LANE[side]; k.mat(L.stone, 0xb5afa3, { weather: 7, vary: 0 }); strip(L0 - 4.2, L1 + 4.2, side * (c - NARROW - 0.1), side * (c + NARROW + 0.1), UP); for (const [a, b] of ALLEYS) strip(a - 0.1, b + 0.1, side * (LINE + 0.4), side * (c - NARROW - 0.1), UP); if (side > 0) strip(MID - HALF, MID + HALF, EDGE + DEEP, c - NARROW - 0.1, UP); }
  // the last house of a row shows its side: a string course, shutters, a pipe
  for (const [h, e] of ENDS) { k.push(h.x, h.y!, h.z, h.rot); k.push((e * h.w) / 2, 0, -4.5, (e * PI) / 2); const C = [0x7a3f2a, 0x2f6b66, 0x35566f, 0x3f6b4d][h.seed % 4]; k.mat(L.plaster, 0xf1e8d4, { weather: 5 }); k.box(8.6, 0.14, 0.12, 0, 3.6, 0.04, { b: 0 }); k.mat(L.stone, 0xc9c0ae, { weather: 7 }).box(8.9, 0.5, 0.08, 0, 0.25, 0.02, { b: 0 }); for (const [x, y] of [[-2.7, 4.35], [0, 4.35], [2.7, 4.35], [2.7, 1.2]]) { for (const s of [-1, 1]) { k.mat(L.paint, C, { weather: 2 }).box(0.47, 1.45, 0.03, x + s * 0.24, y + 0.72, 0.02, { b: 0 }); k.mat(L.louvre, C, { weather: 1 }).box(0.38, 1.34, 0.02, x + s * 0.24, y + 0.72, 0.03, { g: 'x', uv: 'local', b: 0 }); } k.mat(L.plaster, 0xf1e8d4, { weather: 4 }); k.box(1.24, 0.09, 0.18, x, y - 0.05, 0.07, { b: 0 }); k.box(1.24, 0.12, 0.14, x, y + 1.52, 0.05, { b: 0 }); } k.mat(L.plain, 0xb9bdb6, { weather: 3 }).cyl([-4.1, 0.1, 0.08], [-4.1, 6, 0.08], 0.045, 0.045, 6, false); if (h.seed % 2) { k.mat(L.metal, 0xe6e6de, { weather: 3 }).box(0.8, 0.55, 0.3, -1.4, 2.7, 0.2, { b: 0 }); k.mat(L.plain, 0x4a4e4c, { weather: 0 }).box(0.42, 0.42, 0.01, -1.5, 2.7, 0.352, { b: 0 }); } k.pop(); k.pop(); }
  const Q = MARKET; k.push(Q.x, Q.y!, Q.z, Q.rot); const field = (x0: number, z0: number, x1: number, z1: number, y: number) => { const n = Math.ceil((x1 - x0) / 4), m = Math.ceil((z1 - z0) / 4), s = k.n; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, z = z0 + ((z1 - z0) * j) / m; k.v(x, y, z, 0, 1, 0, x, z); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = s + j * (n + 1) + i; k.quad(a, a + n + 1, a + n + 2, a + 1); } };
  k.mat(L.flags, 0xe6d8be, { weather: 3, vary: 0 }); field(-HALF, -DEEP, HALF, -LINE + EDGE - 0.4, UP); k.mat(L.setts, 0xb8705a, { weather: 2, vary: 0 }); field(-1.7, -FRONT + 0.1, 1.7, -0.3, UP + 0.006);
  // low wall round the back of the square
  k.mat(L.stone, 0xd9cdb8, { weather: 6 }); for (const s of [-1, 1]) k.box(0.24, 0.7, DEEP - 14, s * (HALF - 0.12), UP + 0.35, -(DEEP + 14) / 2 + 0, { b: 0.015 }); for (const s of [-1, 1]) k.box(HALF - 1.8, 0.7, 0.24, (s * (HALF + 1.8)) / 2, UP + 0.35, -DEEP + 0.12, { b: 0.015 }); k.pop();
}
for (const s of [-1, 1]) solid.push({ t: 'b', ...at(MARKET, s * (HALF - 0.12), -(DEEP + 14) / 2), hx: 0.12, hz: (DEEP - 14) / 2, rot: MARKET.rot, top: MARKET.y! + 0.75 }); for (const s of [-1, 1]) solid.push({ t: 'b', ...at(MARKET, (s * (HALF + 1.8)) / 2, -DEEP + 0.12), hx: (HALF - 1.8) / 2, hz: 0.12, rot: MARKET.rot, top: MARKET.y! + 0.75 });

let quarter: Quarter | undefined, things: Library | undefined, floor: THREE.Mesh | undefined;
register({
  id: 'old quarter', radius: { low: 190, medium: 280, high: 420, ultra: 520 },
  async start(h) {
    const m = { built: h.built, plant: h.plant, glass: h.glass }, q = quarter = new Quarter(); await q.build(h.ctx, m, h.tier, SHOPS.length, ['old town'], ['old town']); if (quarter !== q) return q.dispose(); h.root.add(q.group);
    const t = things = new Library(); await t.build(h.ctx, m, h.tier, MODELS, spots.length, 'old quarter'); if (things !== t) return t.dispose(); h.root.add(t.group);
    const k = new Kit(() => 0, [0.45, 0.8, 1][h.tier], 811); ground(k); floor = new THREE.Mesh(k.build(), h.built); floor.name = 'old quarter ground'; floor.receiveShadow = true;
  },
  make(sq) {
    const mine = SHOPS.filter(p => sq.holds(p.x, p.z)), s = spots.filter(p => sq.holds(p.x, p.z)), c = solid.filter(p => sq.holds(p.x, p.z)), home = sq.holds(MARKET.x, MARKET.z); if (!mine.length && !s.length && !c.length && !home) return null;
    const a = quarter!.add(mine), b = things!.add(s), group = new THREE.Group(); if (home) group.add(floor!); return { group, colliders: [...plotColliders(mine), ...c], dispose: () => { quarter?.remove(a); things?.remove(b); group.clear(); } };
  },
  update(eye) { quarter?.update(eye); things?.update(eye); },
  stop() { quarter?.dispose(); things?.dispose(); floor?.geometry.dispose(); quarter = things = floor = undefined; },
});
