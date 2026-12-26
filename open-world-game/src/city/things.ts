/** Models of the pavements of Pollan City for library.ts. Houses lie at -z, the kerb at +z. */
import { item } from '../town/bits.ts';
import { L } from '../world/bake.ts';
import type { Kit, V3 } from '../world/kit.ts';
import { GABLES } from './gables.ts';
import { STREETS } from './grid.ts';
import type { Brush, Model } from './library.ts';
import { busStop, namePlates, trafficPost } from './street.ts';
import { flat } from './towers.ts';
import { TREES } from './trees.ts';
import { css, FIRM_IDS, FIRMS, type Firm } from '../life/couriers.ts';
import { WARDS } from '../quarters/all.ts';

export const SPAN = 30;
export const STOPS = ['Đại Lộ Pollan', 'Công Viên Hoa Sứ', 'Chợ Bến Mới', 'Nhà Hát Sao Mai', 'Bến Tàu Cánh Diều'];
const LINES = ['01 · 05 · 19', '03 · 08', '05 · 12 · 27', '01 · 14', '08 · 19 · 31'];
export const NAMES = [...STREETS.map(s => s.vi), 'Đại lộ Pollan', 'Đường Hàng Dừa', 'Cánh Cụt', 'Dấu Chân', ...Object.keys(WARDS)];
const steel = { metal: .55, rough: .8, weather: 2, vary: .02 };
const sag = (k: Kit, y: number, z: number, drop: number, r: number, n: number, seg: number) => k.tube(Array.from({ length: n + 1 }, (_, i): V3 => { const t = i / n; return [t * SPAN, y - drop * 4 * t * (1 - t), z]; }), r, seg);

/** LED street lamp of a main street: tapered steel column, one arm over the road, a small one over the pavement. */
function lamp({ k, lod }: Brush) {
  k.mat(L.metal, 0xa9aeb0, steel).cyl([0, 0, 0], [0, 9.2, 0], .105, .06, [12, 8, 5][lod]); if (lod < 2) { k.box(.34, .03, .34, 0, .015, 0, flat).box(.15, .36, .03, 0, .9, .105, flat); k.mat(L.stone, 0x9f9a8e, { weather: 4 }).box(.5, .1, .5, 0, .03, 0, { b: .01 }); }
  k.mat(L.metal, 0xa9aeb0, steel).beam([0, 8.95, 0], [0, 9.45, 2.1], .07, .07, flat).beam([0, 5.4, 0], [0, 5.6, -.95], .05, .05, flat); for (const [y, z, l] of [[9.47, 2.35, .7], [5.62, -1.15, .42]]) { k.mat(L.metal, 0x5d6468, steel).box(.26, .07, l, 0, y, z, lod ? flat : { b: .015 }); k.mat(L.plain, 0xfff4dc, { weather: 0, vary: 0, glow: .5 }).box(.19, .012, l * .74, 0, y - .04, z, flat); }
  if (lod === 0) for (const y of [3.4, 4.6]) { k.mat(L.metal, 0x5d6468, steel).box(.03, .03, .62, 0, y, -.3, flat); }
}
/** Cables between two poles of the older streets, a thick tangle below and four wires above. */
function wires({ k, lod }: Brush) {
  k.mat(L.plain, 0x1f1f1e, { weather: 0, vary: .03 }); if (lod === 2) { sag(k, 6, .16, .85, .06, 5, 3); return; } const n = lod ? 6 : 12, seg = lod ? 3 : 5; for (const z of lod ? [.1] : [.02, .08, .16, .22]) sag(k, 7.94, z, .55 + z, .012, n, seg); for (let j = 0; j < (lod ? 3 : 8); j++) sag(k, 6.15 - j * .065, .14 + (j % 3) * .03, .7 + ((j * 37) % 11) * .06, lod ? .028 : .012 + (j % 3) * .007, n, seg);
}
/** Bay for motorbikes: a rail to stand them at and a sign. The bikes in it are parked ones, see furnish.ts and src/life/parked.ts. */
function scooters({ k, sg, lod }: Brush) {
  const b = lod ? flat : { b: .012 }; k.mat(L.plain, 0xeceeed, { metal: .2, rough: .6, weather: 1, vary: 0 }).box(3.4, .12, .16, 0, .72, -.95, b); for (const x of [-1.6, 0, 1.6]) k.box(.09, .72, .09, x, .36, -.95, flat); k.mat(L.plain, 0x1f6fb5, { weather: 0, vary: 0 }).box(3.4, .03, .17, 0, .8, -.95, flat);
  k.mat(L.plain, 0xb9bfbf, { metal: .3, rough: .6, weather: 1, vary: 0 }).box(.06, 2.1, .06, 2.05, 1.05, -.95, flat).box(.62, .4, .025, 2.05, 1.95, -.91, flat); if (lod < 2) sg.face(k, .6, .38, 2.05, 1.95, -.896, 'GIỮ XE MÁY', '5.000 đ / lượt', { bg: '#1f6fb5', ink: '#ffffff', sub: '#ffe27a' }); if (lod === 2) return;
  k.mat(L.plain, 0xf6f3ea, { weather: 4, vary: 0 }); for (let i = 0; i <= 4; i++) k.box(.05, .008, 1.7, -1.68 + i * .84, .006, .1, flat); if (!lod) for (let i = 0; i < 4; i++) { k.push(-1.26 + i * .84, .006, 1.1, 0, -Math.PI / 2); sg.face(k, .3, .22, 0, 0, .006, String(12 + i), '', { bg: '#77736b', ink: '#f6f3ea', chalk: true }); k.pop(); } // chalk on the flagstones
  k.mat(L.plain, 0x2f6fc0, { weather: 1, rough: .5 }).box(.3, .03, .3, 2.05, .43, -.55, flat); for (const [x, z] of [[-.11, -.11], [.11, -.11], [-.11, .11], [.11, .11]]) k.box(.035, .42, .035, 2.05 + x, .21, -.55 + z, flat); k.mat(L.plain, 0xc8332a, { weather: 0 }).box(.2, .07, .14, 2.05, .48, -.55, flat); k.mat(L.plain, 0xf0e2a0, { weather: 0 }).box(.13, .02, .08, 2.05, .525, -.55, flat); // stool with the ticket block
}
/** The insulated boxes of the delivery services, on the seats of two parked scooters: they stand as in furnish.ts and lean as in src/life/parked.ts. */
const delivery = (firm: Firm) => ({ k, sg, lod }: Brush) => {
  for (const e of [-1, 1]) { k.push(e * .5, 0, -.1, .07 * e, 0, .13).push(0, 0, .5); k.mat(L.plain, firm.body, { weather: 1, vary: 0, rough: .8 }).box(.44, .44, .44, 0, 1.03, 0, lod ? flat : { b: .025 }); if (lod < 2) { k.mat(L.plain, 0xf3f4f0, { weather: 0, vary: 0 }).box(.45, .025, .45, 0, 1.17, 0, flat); sg.face(k, .4, .2, 0, 1.02, .226, firm.name, firm.sub, { bg: css(firm.body), ink: firm.ink, sub: firm.small }); } k.pop().pop(); }
};
/** Charging post for a car at the kerb. */
function charge({ k, sg, lod }: Brush) {
  k.mat(L.stone, 0x9f9a8e, { weather: 4 }).box(.6, .1, .5, 0, .05, 0, flat); k.mat(L.plain, 0xf1f3f2, { metal: .2, rough: .5, weather: 1, vary: 0 }).box(.44, 1.6, .28, 0, .9, 0, lod ? flat : { b: .03 }); k.mat(L.plain, 0x1f7fd0, { weather: 0, vary: 0, glow: .3 }).box(.45, .05, .29, 0, 1.55, 0, flat); if (lod === 2) return; k.mat(L.plain, 0x10181d, { weather: 0, rough: .2, vary: 0 }).box(.28, .2, .01, 0, 1.32, .143, flat); sg.face(k, .4, .18, 0, .98, .144, 'SẠC XE HƠI', '', { bg: '#1f7fd0', ink: '#ffffff' });
  if (!lod) k.mat(L.plain, 0x18191a, { weather: 0 }).tube([[.22, 1.1, .02], [.34, .8, .06], [.36, .35, .06], [.27, .22, .04], [.25, .55, .02], [.24, 1.2, .02]], .017, 6);
}
/** Three bins side by side, as the wards set them up, and a planter with clipped green. */
function bins({ k, sg, lod }: Brush) { [[0x2f8a4e, 'Hữu cơ'], [0xe0a62a, 'Tái chế'], [0x5d6468, 'Khác']].forEach(([c, t], i) => { const x = (i - 1) * .52; k.mat(L.plain, c as number, { weather: 2, vary: 0, rough: .6 }).box(.44, .82, .42, x, .47, 0, lod ? flat : { b: .03 }).box(.46, .06, .46, x, .9, -.01, lod ? flat : { b: .02 }); if (lod < 2) sg.face(k, .36, .16, x, .62, .214, t as string, '', { bg: '#f4f5f1', ink: '#23302a' }); if (!lod) k.mat(L.plain, 0x1c1d1e, { weather: 1 }).box(.3, .05, .02, x, .79, .21, flat); }); }
function planter({ k, pl, lod }: Brush) {
  k.mat(L.stone, 0xd8d3c6, { weather: 4, vary: .02 }).box(2.6, .5, .8, 0, .25, 0, lod ? flat : { b: .025 }); k.mat(L.stone, 0x5d4a38, { weather: 0 }).box(2.4, .02, .6, 0, .5, 0, flat); k.mat(L.leafy, 0x4f7a32, { weather: 0 }).box(2.3, .22, .5, 0, .6, 0, flat);
  const n = [360, 70, 14][lod], big = [1, 2.1, 4.5][lod]; for (let i = 0; i < n; i++) { const x = pl.r(-1.2, 1.2), z = pl.r(-.32, .32), y = .55 + pl.rnd() * .32, red = i % 5 === 0; pl.leaf([x, y, z], [pl.r(-1, 1), pl.r(.1, 1), pl.r(-1, 1)], [0, 1, .2], .1 * big, .055 * big, red ? 0xd8456f : [0x5f8f3a, 0x4a7a30, 0x78a548][i % 3], { ao: .5 + (y - .5) * 1.4, sway: .03 }); }
}
const far: Model['reach'] = [22, 70, 190];
export const THINGS: Record<string, Model> = {
  ...TREES, ...GABLES,
  post: { draw: b => { if (b.lod < 2) trafficPost(b.k, 5.2, b.lod === 0); else { b.k.mat(L.metal, 0xb9bcb8, steel).cyl([0, 0, 0], [0, 6.5, 0], .1, .08, 4, false).beam([0, 6.3, 0], [-5.4, 6.58, 0], .08, .08, flat); b.k.mat(L.metal, 0x1d2022, { weather: 0 }); for (const [x, y] of [[-5.2, 5.75], [-2.7, 5.75]]) b.k.box(.4, 1.08, .22, x, y, .05, flat); b.k.box(.4, 1.6, .22, 0, 2.9, .38, flat); } }, reach: [24, 80, 320] },
  lamp: { draw: lamp, reach: [22, 80, 320] },
  pole: { draw: b => { b.k.push(0, 0, 94.3); if (b.lod < 2) item(b.k, b.k, b.pl, b.sg, { kind: 'lamp', x: 0, z: -94.3, rot: 0, r: .18, zone: 'east' }, 0); else b.k.mat(L.stone, 0xb9b7b0, { weather: 4 }).cyl([0, 0, -94.3], [0, 8.3, -94.3], .17, .1, 5, false).box(1.5, .08, .08, 0, 7.75, -94.18, flat); b.k.pop(); }, reach: [22, 70, 260] },
  wires: { draw: wires, reach: [34, 90, 190] },
  scooters: { draw: scooters, reach: [16, 48, 150] }, ...Object.fromEntries(FIRM_IDS.map(id => [`delivery ${id}`, { draw: delivery(FIRMS[id]), reach: [16, 40, 75] as [number, number, number] }])), charge: { draw: charge, reach: far }, bins: { draw: bins, reach: [16, 50, 120] }, planter: { draw: planter, reach: [16, 55, 150] },
  ...Object.fromEntries(STOPS.map((n, i) => [`stop ${i}`, { draw: (b: Brush) => busStop(b.k, b.gl, b.sg, n, LINES[i], b.lod === 0), reach: [24, 90, 260] }])),
  corner: { draw: b => { b.k.mat(L.metal, 0xb9bcb8, steel).cyl([0, 0, 0], [0, 3.32, 0], .038, .038, b.lod ? 5 : 10); }, reach: far },
  ...Object.fromEntries(NAMES.map(n => [`name ${n}`, { draw: (b: Brush) => namePlates(b.k, b.sg, n, WARDS[n]), reach: far }])),
};
