/** What a small shop keeps at its door and inside: carts, crates, racks, pots, a folding board with today's dish. Within 45 cm of the wall, for people walk along the houses. */
import { L } from '../world/bake.ts';
import type { Kit } from '../world/kit.ts';
import { rng } from '../core/noise.ts';
import { plasticStool, potPlant } from '../town/bits.ts';
import type { Signs } from '../town/signs.ts';
import { qr } from '../town/south.ts';
import type { Plants } from '../world/plants.ts';
import { TODAY, type Firm, type Goods } from './firms.ts';

const flat = { b: 0 }, steel = { metal: .6, rough: .6, weather: 1, vary: .02 }, BRIGHT = [0xd9583f, 0xeec35a, 0x3f8fa8, 0x5b9a5a, 0xe9e3d3, 0xb5527a, 0xe58f3f];
export interface Shelf { k: Kit; pl: Plants; sg: Signs; lod: number }
const pick = <T>(r: () => number, a: readonly T[]) => a[Math.floor(r() * a.length)];

/** Folding board on the pavement, seen from both ends of the street. */
export function aboard({ k, sg, lod }: Shelf, x: number, z: number, text: string, ry: number) {
  k.push(x, 0, z, ry); for (const s of [-1, 1]) { k.push(0, 0, 0, s < 0 ? Math.PI : 0); k.push(0, 0, .17, 0, -.2); k.mat(L.wood, 0x8a5f3c, { weather: 2 }); if (lod) k.box(.5, .84, .03, 0, .44, 0, flat); else { for (const e of [-1, 1]) k.box(.035, .9, .03, e * .235, .45, 0, flat); k.box(.5, .035, .03, 0, .86, 0, flat).box(.5, .035, .03, 0, .12, 0, flat).box(.44, .72, .012, 0, .49, -.004, flat); } if (!lod) sg.face(k, .43, .7, 0, .49, .006, text, '', { bg: '#1f2b28', ink: '#f6f0dc', chalk: true }); k.pop(); k.pop(); } k.pop();
}
/** Glass case on wheels with the food of the day, bowls and a parasol-free roof of its own. */
function cart(o: Shelf, x: number, color: number, r: () => number, bread: boolean) {
  const { k, lod } = o, w = 1.25, d = .42, z = .24; k.push(x, 0, z); k.mat(L.metal, 0xc4cac9, steel).box(w, .62, d, 0, .55, 0, flat); k.mat(L.plain, color, { weather: 1, vary: 0 }).box(w - .08, .36, .012, 0, .58, d / 2 + .004, flat); k.mat(L.metal, 0xd4d9d8, steel).box(w + .04, .03, d + .04, 0, .87, 0, flat).box(w + .06, .035, d + .08, 0, 1.52, 0, flat);
  for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(.025, .64, .025, a * (w / 2 - .02), 1.2, b * (d / 2 - .02), flat); if (!lod) k.box(w, .015, d - .06, 0, 1.2, 0, flat); if (lod) { k.mat(L.plain, bread ? 0xc98a45 : 0xb5652f, { weather: 0, glow: .1 }).box(w - .2, .12, d - .14, 0, .95, 0, flat); k.pop(); return; }
  for (let i = 0; i < 7; i++) for (const y of [.89, 1.21]) { const X = -w / 2 + .14 + i * .163; if (bread) k.mat(L.plain, pick(r, [0xc98a45, 0xd9a05a, 0xb5753a]), { weather: 0, glow: .14 }).rock(.06, .045, .15, X, y + .045, 0, { det: 0, rough: .1 }); else { k.mat(L.metal, 0xdfe3e2, steel).box(.145, .06, .3, X, y + .03, 0, flat); k.mat(L.plain, pick(r, [0xb5652f, 0x6f9a3a, 0xe9d9a8, 0xc8452c, 0xd9a03a, 0xf0ead8]), { weather: 0, glow: .14 }).rock(.065, .04, .13, X, y + .06, 0, { det: 0, rough: .5 }); } }
  k.mat(L.plain, 0x1d1d1b, { weather: 0 }); for (const a of [-1, 1]) for (const b of [-1, 1]) k.cyl([a * (w / 2 - .14), .11, b * .15 - .015], [a * (w / 2 - .14), .11, b * .15 + .015], .11, .11, 10); k.mat(L.metal, 0x9aa09e, steel).box(w - .1, .03, d - .06, 0, .24, 0, flat); k.pop();
}
function crates({ k, lod }: Shelf, x: number, r: () => number, fruit: boolean) {
  const n = lod ? 1 : 3; k.push(x, 0, .21); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
    const X = -.42 + i * .42, y = fruit ? .12 + j * .36 : j * .33, z = fruit ? .1 - j * .16 : 0, c = pick(r, [0xc8453a, 0x2f6fb0, 0xe0a62a, 0x2f8a4e]); k.mat(L.plain, c, { weather: 2, vary: .03 }).box(.4, .28, .34, X, y + .14, z, flat);
    if (fruit) { const f = pick(r, [0xf0b428, 0xd9402f, 0x7fa83a, 0xe58f2f, 0x7a2f4a, 0xd9d05a]); k.mat(L.plain, f, { weather: 0, vary: .12, rough: .6 }); if (lod) k.box(.36, .06, .3, X, y + .3, z, flat); else for (let q = 0; q < 12; q++) k.rock(.052, .05, .052, X - .14 + (q % 4) * .093, y + .3 + (q % 3) * .012, z - .1 + Math.floor(q / 4) * .1, { det: 0, rough: .15 }); }
    else if (j) { if (lod) continue; for (let q = 0; q < 8; q++) k.mat(L.plain, pick(r, BRIGHT), { weather: 0, vary: .04, rough: .5 }).cyl([X - .14 + (q % 4) * .093, y + .2, z - .08 + (q >> 2) * .15], [X - .14 + (q % 4) * .093, y + .42, z - .08 + (q >> 2) * .15], .032, .03, 6); }
  } if (!fruit && n > 1) for (let i = 0; i < 2; i++) { const X = .76, y = i * .47; k.mat(L.plain, 0x5fa9d6, { weather: 0, rough: .25, vary: .02 }).lathe([[.001, 0], [.13, .01], [.14, .3], [.1, .37], [.035, .4], [.035, .45], [.001, .45]], 12, X, y, 0); } k.pop();
}
function buckets({ k, pl, lod }: Shelf, x: number, r: () => number) {
  for (let i = 0; i < 6; i++) { const X = x - .5 + (i % 3) * .46, back = i > 2, y = back ? .34 : 0, z = back ? .12 : .32, c = pick(r, [0xe58aa0, 0xf0cf5a, 0xf4f0e6, 0xd0496a, 0xb58ad0, 0xe8803f]); k.mat(L.plain, pick(r, [0x2f6f9a, 0x3f8a5a, 0xe9e6dc]), { weather: 1, rough: .5 }).lathe([[.001, 0], [.1, 0], [.14, .3], [.12, .3], [.001, .26]], lod ? 6 : 12, X, y, z); if (back && !lod) k.mat(L.wood, 0x9a7048, { weather: 2 }).box(.4, .34, .26, X, .17, z, flat);
    const p = k.m.elements, X2 = p[12] + X, Z2 = p[14] + z; if (lod) { k.mat(L.plain, c, { weather: 0, vary: .1 }).rock(.17, .13, .15, X, y + .46, z, { det: 0, rough: .4 }); continue; } const m = Math.round(6 + 16 * pl.density); for (let q = 0; q < m; q++) { const a = q * 2.4, s = Math.sqrt(q / m) * .19, P: [number, number, number] = [X2 + Math.cos(a) * s, p[13] + y + .52 - s * .5 + r() * .05, Z2 + Math.sin(a) * s * .8]; if (q % 3 === 2) pl.leaf([P[0], P[1] - .12, P[2]], [Math.cos(a), .7, Math.sin(a)], [0, 1, .3], .13, .06, 0x5f8f3a, { sway: .03 }); else pl.flower(P, [Math.cos(a) * .4, 1, Math.sin(a) * .4 + .3], .034 + .3 / (m + 8), pl.density < .4 ? 4 : 5, c, 0xf3e08a, { sway: .03 }); } }
}
function hangers({ k, lod }: Shelf, x: number, r: () => number) {
  k.mat(L.metal, 0xc9cecd, steel); for (const e of [-.55, .55]) k.box(.025, 1.5, .025, x + e, .75, .22, flat).box(.03, .03, .4, x + e, .03, .22, flat); k.box(1.2, .025, .025, x, 1.5, .22, flat); const n = lod ? 5 : 11; for (let i = 0; i < n; i++) { const X = x - .48 + i * .96 / (n - 1), l = .55 + r() * .3; k.mat(L.plain, pick(r, [0xf2ece0, 0xd98a78, 0x3b6f94, 0xe6c266, 0x7fa88a, 0x2f3f52, 0xc9a0a8, 0xd9402f]), { weather: 0, vary: .03 }).sheet(1, lod ? 1 : 3, (u, v) => [X + Math.sin(u * 5 + v * 3) * .012, 1.46 - v * l, .22 + (u - .5) * (.3 + v * .08)], { two: true }); }
}
function tyres({ k, lod }: Shelf, x: number) {
  k.mat(L.plain, 0x1c1c1b, { weather: 1, vary: .03 }); const N = lod ? 8 : 18; for (let i = 0; i < 5; i++) k.tube(Array.from({ length: N + 1 }, (_, q): [number, number, number] => { const a = q / N * 6.2832; return [x + Math.cos(a) * .25, .05 + i * .095, .26 + Math.sin(a) * .2]; }), .048, lod ? 3 : 6); if (lod) return;
  k.mat(L.metal, 0xc8332a, { metal: .3, weather: 2 }).cyl([x + .5, .02, .2], [x + .5, .5, .2], .05, .05, 10).box(.34, .03, .03, x + .5, .78, .2, flat); k.mat(L.metal, 0xc9cecd, steel).cyl([x + .5, .5, .2], [x + .5, .78, .2], .012, .012, 6).box(.3, .02, .1, x + .5, .01, .2, flat); k.mat(L.plain, 0xe0a62a, { weather: 1 }).box(.36, .22, .24, x + .95, .11, .2, { b: .01 });
}
function racks({ k, lod }: Shelf, x: number, r: () => number) {
  k.mat(L.wood, 0x9a7048, { weather: 1 }); for (let j = 0; j < 3; j++) { const y = .28 + j * .36, z = .3 - j * .1; k.mat(L.wood, 0x9a7048, { weather: 1 }).box(1.2, .03, .2, x, y, z, flat); if (lod) { k.mat(L.plain, BRIGHT[j], { weather: 0 }).box(1.1, .22, .08, x, y + .12, z, flat); continue; } for (let i = 0; i < 9; i++) { k.mat(L.plain, pick(r, BRIGHT), { weather: 0, vary: .06 }); k.push(x - .52 + i * .13, y + .13, z, 0, -.25); k.box(.115, .22, .02, 0, 0, 0, flat); k.mat(L.plain, 0xf6f0dc, { weather: 0 }).box(.08, .05, .004, 0, .04, .012, flat); k.pop(); } } for (const e of [-1, 1]) k.box(.03, 1.05, .34, x + e * .61, .53, .19, flat);
}
function boxes({ k, lod }: Shelf, x: number, r: () => number) { for (let i = 0; i < (lod ? 3 : 7); i++) { const w = .28 + r() * .14, h = .2 + r() * .12, X = x - .4 + (i % 3) * .4, y = Math.floor(i / 3) * .3; k.mat(L.plain, 0xbf9360, { weather: 1, vary: .07 }).box(w, h, .32, X, y + h / 2, .2, flat); if (!lod) k.mat(L.plain, 0xe6d3a4, { weather: 0 }).box(w * .16, h + .004, .325, X, y + h / 2, .2, flat); } }
function stools({ k, lod }: Shelf, x: number, c: number) { if (lod) { k.mat(L.plain, c, { weather: 0 }).box(.24, .7, .24, x, .35, .22, flat); return; } for (let i = 0; i < 6; i++) { k.push(0, i * .075, 0); plasticStool(k, x, .22, c); k.pop(); } }
function bench({ k, lod }: Shelf, x: number) { k.mat(L.metal, 0xb9bfbe, steel); for (const e of [-.5, .5]) k.box(.05, .42, .32, x + e, .21, .22, flat); if (lod) k.box(1.2, .04, .34, x, .44, .22, flat); else for (let i = 0; i < 4; i++) k.box(1.2, .03, .07, x, .44, .09 + i * .088, flat); }

const PLASTIC = [0xc8332a, 0x2f6fc0, 0x2f8a4e, 0xe0a62a];
/** Goods to the left of the way in and a board or pots to its right; the front is 4 m wide and looks along +z. */
export function door(o: Shelf, f: Pick<Firm, 'goods' | 'room'> & { look: { bg: string } }, seed: number, sells = true) {
  const r = rng(seed * 57 + 5), L0 = -1.12, R0 = 1.4, { k, pl } = o, pot = (x: number, s: number) => { const c = pick(r, [0xb5643c, 0xe9e5da, 0x37514a, 0x4f7a86]), t = 1 + Math.floor(r() * 3); if (o.lod) { k.mat(L.tile, c, { weather: 4 }).cyl([x, 0, .24], [x, .38 * s, .24], .17 * s, .25 * s, 6); k.mat(L.leafy, 0x55803a, { weather: 0, vary: .1 }).rock(.3 * s, .34 * s, .28 * s, x, .72 * s, .24, { det: 1, rough: .5 }); } else potPlant(k, pl, x, 0, .24, s, c, t); }, g: Record<Goods, () => void> = {
    cart: () => { cart(o, L0, parseInt(f.look.bg.slice(1), 16), r, f.room === 'bakery'); stools(o, 1.68, pick(r, PLASTIC)); }, cups: () => { pot(-1.62, .8); stools(o, -1.1, pick(r, PLASTIC)); pot(1.7, .7); }, crates: () => crates(o, L0 - .1, r, false), fruit: () => { crates(o, L0 - .1, r, true); }, buckets: () => { buckets(o, L0, r); pot(1.7, .8); }, clothes: () => hangers(o, L0, r), tyres: () => tyres(o, L0 - .3), books: () => racks(o, L0, r), pots: () => { for (const [x, s] of [[-1.65, 1], [-1.15, .7], [-.72, .55], [1.72, .9]]) pot(x, s); }, boxes: () => boxes(o, L0, r), bench: () => { bench(o, L0); pot(1.7, .8); } };
  g[f.goods](); if (sells) aboard(o, R0 - (f.goods === 'cart' ? .3 : .12), .24, TODAY[f.goods], Math.PI / 2 - .5);
}
/** Inside, between the door and the back wall: shelves along one side, a till with its plate for paying by phone, tubes of light. */
export function inside(o: Shelf, f: Firm, seed: number) {
  const { k, sg, lod } = o, r = rng(seed * 41 + 9), food = ['noodles', 'cafe', 'icecream'].includes(f.room); k.mat(L.plain, 0xfdfcf4, { weather: 0, vary: 0, glow: .9 }); for (const x of [-.9, .9]) k.box(.09, .05, 1.3, x, 2.72, -1.5, flat);
  if (food) { for (const [x, z] of [[-.95, -.95], [.75, -1.05]]) { const c = pick(r, [0xb9bfbe, 0xc8332a, 0x2f6fc0]); k.mat(L.metal, 0xc4cac9, { ...steel, glow: .08 }).box(.95, .035, .55, x, .72, z, flat); for (const e of [-.42, .42]) k.box(.035, .72, .45, x + e, .36, z, flat); for (const e of lod ? [0] : [-.28, .28]) { if (lod) k.mat(L.plain, c, { weather: 0 }).box(.8, .3, .22, x, .15, z + .5, flat); else { plasticStool(k, x + e, z + .42, c); } }
      if (!lod) { k.mat(L.plain, 0xc8332a, { weather: 0, rough: .4 }).cyl([x - .3, .74, z - .12], [x - .3, .92, z - .12], .03, .02, 8); k.mat(L.metal, 0xcfd4d3, steel).cyl([x - .18, .74, z - .14], [x - .18, .86, z - .14], .04, .04, 8); k.mat(L.wood, 0xc79a60, { weather: 0 }).box(.05, .2, .03, x - .18, .9, z - .14, flat); } } return; }
  if (f.room !== 'bikes' && f.room !== 'tailor') for (let j = 0; j < 5; j++) { const y = .18 + j * .4; k.mat(L.wood, 0xd9d2c2, { weather: 0, glow: .12 }).box(.34, .03, 1.75, -1.62, y, -1.5, flat); if (lod) { k.mat(L.plain, BRIGHT[j], { weather: 0, vary: .1, glow: .15 }).box(.24, .22, 1.6, -1.62, y + .13, -1.5, flat); continue; } for (let z = -2.3; z < -.72;) { const w = .09 + r() * .1, h = .14 + r() * .17; k.mat(L.plain, pick(r, BRIGHT), { weather: 0, vary: .06, glow: .18 }).box(.24, h, w - .012, -1.6, y + .015 + h / 2, z + w / 2, flat); z += w; } }
  k.mat(L.wood, 0xb98a5a, { weather: 0, glow: .1 }).box(.95, .92, .42, 1.22, .46, -1.0, flat); k.mat(L.stone, 0xf0ece2, { weather: 0, glow: .12 }).box(1.02, .04, .5, 1.22, .94, -1.0, flat); if (lod) return; k.mat(L.plain, 0x15191c, { weather: 0, rough: .3 }).box(.34, .24, .02, 1.36, 1.14, -1.06, flat).box(.04, .1, .04, 1.36, 1.0, -1.06, flat); k.mat(L.plain, pick(r, BRIGHT), { weather: 0, glow: .1 }).box(.2, .12, .14, .98, 1.02, -1.02, flat); qr(k, sg, .82, 1.09, -.8, .9);
}
