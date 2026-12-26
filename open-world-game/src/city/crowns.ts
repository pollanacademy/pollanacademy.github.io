/** What stands on the flat roofs: billboards, masts, water tanks, gardens, a pad for helicopters. Origin in the middle on the roof, front along +z. */
import { rng } from '../core/noise.ts';
import { L } from '../world/bake.ts';
import type { CityKind } from './blocks.ts';
import type { Shop, Site } from './towers.ts';

const flat = { b: 0 }, ADS: Shop[] = [{ a: 'Nước Dừa Cánh Cụt', b: 'Mát lành từ biển', bg: '#0e8f7f', ink: '#ffffff', sub: '#fff3a0' }, { a: 'Xe Điện Gió Nam', b: 'Chạy êm · Sạc nhanh', bg: '#123a7a', ink: '#ffffff', sub: '#7fe0ff' }, { a: 'Kem Bông Tuyết', b: 'Hai mươi vị trái cây', bg: '#ff9fb8', ink: '#7a1f45', sub: '#ffffff' }, { a: 'Thư Viện Pollan', b: 'Mượn sách miễn phí', bg: '#f6c22a', ink: '#5a1f12', sub: '#5a1f12' }];
type Draw = (o: Site) => void;
const billboard = (s: Shop): Draw => ({ k, sg, lod }) => {
  k.mat(L.metal, 0x5a6266, { metal: .4, weather: 4 }); if (lod < 2) { for (const x of [-5, -2.5, 0, 2.5, 5]) { k.box(.16, 6.2, .16, x, 3.1, -.25, flat); k.beam([x, .1, -2.3], [x, 4.4, -.3], .12, .12, flat); } k.box(11, .14, .14, 0, 1.2, -.3, flat); k.box(11, .06, .8, 0, 1.45, .5, flat); for (const x of [-4, -1.35, 1.35, 4]) { k.beam([x, 6.6, 0], [x, 7, 1.1], .06, .06, flat); k.box(.5, .12, .24, x, 7, 1.15, flat); } } else k.box(9, 1.4, .2, 0, .7, -.3, flat);
  k.mat(L.metal, 0x34393c, { weather: 2 }).box(11.4, 4.9, .22, 0, 4.05, 0, flat); sg.face(k, 11.1, 4.6, 0, 4.05, .13, s.a, s.b, { bg: s.bg, ink: s.ink, sub: s.sub });
};
const mast: Draw = ({ k, lod }) => {
  const H = 15; for (let i = 0; i < 5; i++) { k.mat(L.metal, i % 2 ? 0xf0efe9 : 0xc9382a, { metal: .2, weather: 3 }); const y0 = i * H / 5, y1 = y0 + H / 5, a = .75 - y0 * .035, b = .75 - y1 * .035; for (const s of [-1, 1]) for (const q of [-1, 1]) { k.beam([s * a, y0, q * a], [s * b, y1, q * b], lod === 2 ? .2 : .1, lod === 2 ? .2 : .1, flat); } if (lod < 2) for (const q of [-1, 1]) { k.beam([-a, y0, q * a], [b, y1, q * b], .05, .05, flat).beam([q * a, y0, a], [q * b, y1, -b], .05, .05, flat); k.box(2 * b, .06, .06, 0, y1, q * b, flat).box(.06, .06, 2 * b, q * b, y1, 0, flat); } }
  k.mat(L.plain, 0xe6e8e6, { weather: 1, vary: 0 }); if (lod < 2) for (let i = 0; i < 3; i++) { const a = i * 2.094; k.push(Math.sin(a) * .75, 12.6, Math.cos(a) * .75, a); k.box(.34, 2, .16, 0, 0, 0, flat); k.pop(); } else k.box(1.5, 2, 1.5, 0, 12.6, 0, flat); k.mat(L.plain, 0xff4a30, { weather: 0, glow: .9 }).box(.3, .4, .3, 0, H + .2, 0, flat);
};
/** Steel and blue plastic water tanks on a frame, sun heaters beside them. */
const tanks: Draw = ({ k, lod }) => {
  k.mat(L.metal, 0x7a8285, { metal: .3, weather: 4 }); k.box(6.4, .12, 2.2, 0, 2.1, 0, flat); for (const x of [-3, 0, 3]) for (const z of [-.9, .9]) k.box(.14, 2.1, .14, x, 1.05, z, flat);
  for (let i = 0; i < 4; i++) { const x = -2.4 + i * 1.6; if (i === 3) k.mat(L.plain, 0x2f6fb0, { weather: 2, rough: .7 }); else k.mat(L.metal, 0xdfe3e2, { metal: .8, rough: .5, weather: 1 }); k.cyl([x, 2.2, 0], [x, 4.5, 0], .72, .72, lod === 2 ? 6 : 14); if (lod < 2) k.cyl([x, 4.5, 0], [x, 4.85, 0], .72, .2, 14); }
  for (let i = 0; i < 3; i++) { k.push(-2.2 + i * 2.2, 1, 2.9, 0, .5); k.mat(L.plain, 0x1c2733, { weather: 1, rough: .35, vary: 0 }).box(1.8, .08, 2.2, 0, 0, 0, flat); k.pop(); k.mat(L.metal, 0xdfe3e2, { metal: .8, rough: .5, weather: 1 }).cyl([-3.1 + i * 2.2, 1.75, 1.9], [-1.3 + i * 2.2, 1.75, 1.9], .26, .26, lod === 2 ? 5 : 10); }
};
/** Families grow things here: raised beds, small trees, a pergola with creepers. */
const garden: Draw = ({ k, lod }) => {
  k.mat(L.wood, 0x9a7048, { weather: 3 }); for (const x of [-2.8, 2.8]) for (const z of [-1.8, 1.8]) k.box(.18, 2.7, .18, x, 1.35, z, flat); const n = lod === 2 ? 3 : 8; for (let i = 0; i < n; i++) k.box(.12, .16, 4.4, -2.8 + 5.6 * i / (n - 1), 2.78, 0, flat); for (const [x, z, w, d] of [[-4.6, 0, 1.4, 5], [4.6, 0, 1.4, 5], [0, -2.9, 6, 1]]) { k.mat(L.stone, 0xb5674a, { weather: 4 }).box(w, .6, d, x, .3, z, flat); }
  const r = rng(5), m = lod === 2 ? 7 : 26; for (let i = 0; i < m; i++) { const bed = i % 3, x = bed < 2 ? (bed ? 4.6 : -4.6) + (r() - .5) * .8 : (r() - .5) * 5.4, z = bed < 2 ? (r() - .5) * 4.4 : -2.9, s = (lod === 2 ? 1.5 : .8) * (.7 + r() * .9); k.mat(L.leafy, [0x4f7a32, 0x6a9a3e, 0x3f6a2c, 0xc23a78][i % 7 === 6 ? 3 : i % 3], { weather: 0, vary: .12 }).rock(s * .75, s * .8, s * .7, x, .7 + s * .5, z, { det: lod === 2 ? 0 : 1, rough: .4 }); } k.mat(L.leafy, 0x56843a, { weather: 0, vary: .1 }).rock(2.9, .3, 1.9, 0, 2.95, 0, { det: 1, rough: .5 });
};
const helipad: Draw = ({ k, lod }) => {
  const n = lod === 2 ? 12 : 40, R = 8; k.mat(L.stone, 0x5d6468, { weather: 3 }).cyl([0, .8, 0], [0, 1.3, 0], R, R, n); k.mat(L.metal, 0x8a9296, { metal: .4, weather: 3 }); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; k.beam([Math.cos(a) * R * .7, -2.4, Math.sin(a) * R * .7], [Math.cos(a) * R * .85, .9, Math.sin(a) * R * .85], .3, .3, flat); }
  k.mat(L.plain, 0xf4f3ec, { weather: 2, vary: 0 }); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832; k.push(Math.cos(a) * 6.4, 1.312, Math.sin(a) * 6.4, -a); k.box(.4, .02, 1.46, 0, 0, 0, flat); k.pop(); } for (const x of [-1.6, 1.6]) k.box(.8, .03, 5.2, x, 1.315, 0, flat); k.box(2.6, .03, .8, 0, 1.315, 0, flat); if (lod < 2) { k.mat(L.plain, 0xffd84a, { weather: 0, glow: .8 }); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; k.box(.18, .16, .18, Math.cos(a) * 7.8, 1.38, Math.sin(a) * 7.8, flat); } }
};
export const CROWNS: Draw[] = [...ADS.map(billboard), mast, tanks, garden, helipad];
/** Which of them stand on this roof: number, place, turn and size. */
export function crownsOf(kind: CityKind, seed: number, proto: number): { n: number; x: number; z: number; ry: number; s: number }[] {
  const r = rng(seed * 37 + 3), u = r(), ad = Math.floor(r() * 4), e = r() < .5 ? -1 : 1, at = (n: number, x: number, z: number, ry = 0, s = 1) => ({ n, x, z, ry, s });
  if (kind === 'office') return proto === 0 ? [u < .6 ? at(7, 0, -14) : at(4, 6, -18, 0, 1.3)] : proto === 1 ? [at(4, -5, -14, 0, 1.5)] : [];
  if (kind === 'chung cư') return [...(u < .45 ? [at(ad, e * 13.2, -10, e * Math.PI / 2, 1.15)] : u < .7 ? [at(4, e * 11.5, -7)] : []), at(r() < .5 ? 5 : 6, u < .45 ? -e * 10.5 : 11, -13.5, 0, .85)];
  if (kind === 'hotel') return [u < .5 ? at(6, 5.5, -7, 0, .8) : u < .8 ? at(5, 6, -8, 0, .85) : at(4, 8, -16, 0, .8)];
  if (kind === 'shop block') return [...(u < .5 ? [at(ad, -5, -1.3, 0, .82)] : u < .65 ? [at(4, -8, -3.5, 0, .7)] : []), ...(r() < .5 ? [at(u < .75 ? 5 : 6, -5.6, -5.4, 0, .6)] : [])]; return [];
}
/** Towers of the same kind are not all as high as each other. */
export const tall = (kind: CityKind, seed: number): number => { const a = { office: .16, 'chung cư': .17, hotel: .08, 'shop block': 0, mall: 0, 'khu tập thể': 0, landmark: 0, petrol: 0, clinic: 0, bank: 0, site: 0 }[kind]; return 1 + a * (rng(seed * 19 + 1)() * 2 - 1); };
