/**
 * Nhà ống: narrow tube houses, one family upstairs and usually a shop below. A plot of the old town is cut into two of
 * them. The ground floor keeps the covered walk and the pillars of the arcade it replaces, so nothing solid moves.
 */
import { ARCADE, BUILDINGS, ROT, bays, type Building, type Trade } from '../core/town.ts';
import { rng } from '../core/noise.ts';
import { L } from '../world/bake.ts';
import type { Kit } from '../world/kit.ts';
import { wall, type Hole } from '../world/joinery.ts';
import { at, bananaPlant } from './bits.ts';
import type { Plants } from '../world/plants.ts';
import { aircon, awning, room, type Out } from './house.ts';
import type { Look } from './signs.ts';
import { camera, charger, heater, led, panels, qr } from './south.ts';

/** How a house is built. The old town and the tube houses stand; the other two wait for their part of the map. */
export type Kind = 'old town' | 'nhà ống' | 'city block' | 'country house';
/** Hung a little higher, further out, lower or faded. */
const HANG: [up: number, out: number, high: number, fade: number][] = [[0, 0, 0.98, 0], [0.2, 0.1, 0.86, 0], [-0.04, 0.03, 0.94, 0.55], [0.12, 0, 1.06, 0], [0.26, 0.05, 0.9, 0.3], [0.04, 0.14, 1, 0]];
export interface Unit {
  /** Edges on the plot, measured from its middle. */ x0: number; x1: number; floors: number; trade: Trade;
  wall: number; trim: number; /** Glazed tiles up the front instead of paint. */ tiled?: number;
  /** One letter per upper floor: b balcony, l loggia with washing, w flush window with a breeze-block panel. */ up: string;
  /** Glass doors in aluminium frames, or open to the walk. */ glass?: boolean; tin: number; rail: number; roof: 'tank' | 'room' | 'tin';
  sign?: [string, string, Look];
  /** Shop front on the street line and the floors above leaning out over the pavement, instead of a covered walk. */ straight?: boolean;
}
/** What the blank sides of a house are finished with. Drawn with weather 7 and the height of the roof edge in `glow`, see cement() in world/materials.ts. */
export function flank(k: Kit, u: Unit, top: number) {
  const w = u.x1 - u.x0, n = ((u.wall >> 4) + (u.trim >> 9) * 7 + u.floors * 13 + Math.round(w * 10) * 5) % 9, mix = (a: number, b: number, t: number) => [16, 8, 0].reduce((o, q) => o | (Math.round(((a >> q) & 255) * (1 - t) + ((b >> q) & 255) * t) << q), 0);
  k.mat(n === 5 ? L.brick : L.plaster, n === 5 ? 0xd09a80 : n > 6 ? mix(u.wall, 0xb8b4aa, 0.35) : [0xb9b5ab, 0xa9aaa7, 0xc6bfaf, 0xb3aea2, 0xbdbbb4, 0, 0xafb0aa][n], { weather: 7, vary: 0, glow: Math.min(25.5, top) / 25.5 });
}
/** Is there open space beside this end of a town plot, so that its wall is seen from the street? */
export function open(b: Building, s: number): boolean {
  if (b.id[0] === '#') return false; const c = Math.cos(ROT[b.face]), x = b.x + s * c * (b.w / 2 + 1.4), z = b.z - (c * b.d) / 2; return !BUILDINGS.some(o => o.id !== b.id && Math.abs(o.x - x) < o.w / 2 && Math.abs(o.z - (Math.cos(ROT[o.face]) * o.d) / 2 - z) < o.d / 2);
}
export const sidePaint = (u: Unit) => u.tiled && u.wall === 0xf3efe4 ? 0xe9c66a : u.wall;
/** A painted end wall that looks on to a street or a passage: windows with grilles and tin hoods, air conditioners, a drain pipe, a flowering creeper. Origin at the foot of its middle, `D` long, facing +Z; `f` 1 or -1 is the way to the front. */
function side(o: Out, b: Building, u: Unit, D: number, top: number, fr: number) {
  const { k, f, pl } = o, trim = u.trim === WHITE ? 0xf6f3ea : u.trim, r = rng(b.seed * 11 + (fr > 0 ? 5 : 9)), n = 3, pitch = (D - 1.7) / n;
  k.mat(L.plain, sidePaint(u), { weather: 3, vary: 0.01 }).box(D, top + 0.6, 0.02, 0, (top + 0.6) / 2, 0.01, { b: 0, uv: 'local' }); k.mat(L.stone, 0xb9a58c, { weather: 4 }).box(D, 0.85, 0.05, 0, 0.425, 0.02, { b: 0, uv: 'local' });
  k.mat(L.plain, trim, { weather: 3, vary: 0 }); for (let i = 0; i < u.floors; i++) k.box(D, 0.16, 0.1, 0, H0 + i * H1 - 0.02, 0.04, flat);
  for (let fl = 0; fl < u.floors; fl++) for (let i = 0; i < n; i++) {
    const x = fr * (D / 2 - 1.45 - (i + 0.5) * pitch), y = fl ? H0 + (fl - 1) * H1 + 0.95 : 1.15, big = !fl && !i, w = big ? 1.7 : 1.15, h = big ? 1.35 : 1.4; if (fl && i === 1 && (fl + b.seed) % 2) { if (!k.far) { aircon(f, x, y + 0.75, 0.05); f.mat(L.plain, 0xe9e6dc, { weather: 2 }).cyl([x + 0.4, y + 0.6, 0.08], [x + 0.4, y - 0.9, 0.08], 0.022, 0.022, 5, false); } continue; }
    k.mat(L.plain, 0x26323a, { weather: 0, rough: 0.25, vary: 0 }).box(w, h, 0.03, x, y + h / 2, 0.03, flat); k.mat(L.plain, trim, { weather: 1, vary: 0 }); for (const s of [-1, 0, 1]) k.box(s ? 0.09 : 0.05, h + 0.09, 0.08, x + (s * w) / 2, y + h / 2, 0.05, flat); for (const s of [0, 1]) k.box(w + 0.16, 0.09, s ? 0.08 : 0.2, x, y + s * h, s ? 0.05 : 0.1, flat);
    if (big) { awning(f, w + 0.7, x, y + h + 0.55, 0.05, 0.85, 0.42, u.sign ? parseInt(u.sign[2].bg.slice(1), 16) : u.tin); continue; } tin(k, w + 0.35, x, y + h + 0.32, 0.03, 0.55, 0.18, u.tin); if (k.far) continue;
    if (k.detail > 0.6) { k.mat(L.metal, u.rail, { metal: 0.3, weather: 1, vary: 0 }); for (let j = 1; j < 7; j++) k.box(0.018, h, 0.018, x - w / 2 + (w * j) / 7, y + h / 2, 0.17, flat); for (const q of [0.02, 0.5, 0.98]) k.box(w, 0.025, 0.03, x, y + h * q, 0.17, flat); }
    if (fl && r() < 0.6) { k.mat(L.plain, 0xb5643c, { weather: 3 }).box(w * 0.9, 0.2, 0.22, x, y - 0.03, 0.26, flat); const [a, c, d] = at(k, x, y + 0.08, 0.26), q = at(k, x + 1, y, 0.26), dx = q[0] - a, dz = q[2] - d; for (let j = -1; j <= 1; j++) { const e = j * w * 0.3; pl.bushy(a + dx * e, d + dz * e, 0.2, 0.3, 30, [0x3f7030, 0x5f9040], 0.09, c); for (let m = pl.count(9); m--;) pl.flower([a + dx * e + pl.r(-0.2, 0.2), c + pl.r(0.12, 0.34), d + dz * e + pl.r(-0.15, 0.15)], [pl.r(-1, 1), 0.8, pl.r(-1, 1)], 0.045, 5, [0xd9356a, 0xf2f0ea, 0xf0a02a][(fl + i) % 3], 0xf3e08a, { sway: 0.05 }); } }
  }
  k.mat(L.plain, 0xdedbd0, { weather: 3 }).cyl([-fr * (D / 2 - 0.35), 0.1, 0.09], [-fr * (D / 2 - 0.35), top + 0.3, 0.09], 0.055, 0.055, k.far ? 4 : 7, false); if (k.far) return;
  const big = k.detail > 0.9 ? 1.35 : 1.9, up = Math.min(top * 0.6, 5.6), foot = fr * (D / 2 - 0.75), N = at(k, 0, 0, 1), Q = at(k, 0, 0, 0), nn: [number, number, number] = [N[0] - Q[0], 0.25, N[2] - Q[2]], spot = () => { const h = Math.pow(pl.rnd(), 0.8) * up; return at(k, foot + (pl.rnd() - 0.5) * (0.4 + (h / up) * 1.3) - fr * (h / up) * 0.5, h + 0.15, 0.06 + pl.rnd() * 0.12); };
  pl.climber(k.detail > 0.9 ? 900 : 520, 0, () => ({ p: spot(), n: nn }), [0x3f7030, 0x4f8a3a, 0x5f9040, 0x7fa848], [0], 0.1 * big); const c = b.seed % 2 ? 0xd9307a : 0xe8603a; for (let i = pl.count(260); i--;) { const p = spot(); if (p[1] > up * 0.5 || pl.rnd() < 0.2) pl.flower([p[0] + nn[0] * 0.08, p[1], p[2] + nn[2] * 0.08], [nn[0] + pl.r(-0.5, 0.5), 0.4, nn[2] + pl.r(-0.5, 0.5)], 0.06 * Math.sqrt(big), 5, c, 0xf6e6c0, { sway: 0.04 }); }
}
/** How far those floors lean out. */
export const LEAN = 0.75;
const print = (bg: string, band: string, ink = '#ffffff', sub = '#ffffff', mark = false): Look => ({ bg, ink, sub, band, mark });
const WHITE = 0xf3f1ea, STEEL = 0xc9cdcc, GREY = 0xaaa598, DARK = 0x3a3f42, PI = Math.PI, /** White ceilings, tinted against the light of a lawn that the sky carries from below. */ UNDER = 0xd6cde6;
/** Plots of the old town that are tube houses now. The name parcels are sent to stays on its plot. */
export const TUBES: Record<string, Unit[]> = {
  pho: [
    { x0: -3.7, x1: -0.1, floors: 4, trade: 'noodles', wall: 0xf2e6c4, trim: WHITE, up: 'lbw', glass: true, tin: 0x3f6b8a, rail: 0x3f6b4d, roof: 'tin', sign: ['HỦ TIẾU ÚT HIỀN', 'Hủ tiếu Nam Vang · Mì · Hoành thánh', print('#12713f', '#f2c022', '#ffffff', '#12402a')] },
    { x0: -0.1, x1: 3.7, floors: 5, trade: 'noodles', wall: 0x8fcac4, trim: WHITE, tiled: 0xe6eeec, up: 'bbwb', tin: 0xb5523c, rail: WHITE, roof: 'room', sign: ['PHỞ BẾP LỬA', 'Phở bò · Phở gà · Bún riêu', print('#b3211f', '#f4c21b', '#ffe14a', '#6a1210')] },
  ],
  bakery: [
    { x0: -3.7, x1: 0.2, floors: 4, trade: 'bakery', wall: 0xf0a283, trim: WHITE, up: 'bwb', glass: true, tin: 0x2f8f6a, rail: DARK, roof: 'tank', sign: ['BÁNH MÌ GIÒN', 'Bánh mì thịt · Bánh mì trứng · Xôi', print('#d9481f', '#ffd84a', '#fff3c0', '#7a2408')] },
    { x0: 0.2, x1: 3.7, floors: 5, trade: 'books', wall: 0xf3efe4, trim: 0x3b6f94, tiled: 0xb9c9cc, up: 'wblb', glass: true, tin: 0x3f6b8a, rail: 0x3b6f94, roof: 'room', sign: ['NHÀ SÁCH NẮNG MAI', 'Sách · Vở · Đồ dùng học sinh', print('#1d5fae', '#ffd23f', '#ffffff', '#12305a')] },
  ],
  clothes: [
    { x0: -3.5, x1: 0.55, floors: 4, trade: 'clothes', wall: 0xa8d2c2, trim: WHITE, up: 'blb', glass: true, tin: 0x3f7f6a, rail: STEEL, roof: 'room', sign: ['NẮNG BOUTIQUE', 'Quần áo nam nữ · Đồ bộ · Áo dài', print('#d5346b', '#8e1c47', '#ffffff', '#ffe6ef')] },
    { x0: 0.55, x1: 3.5, floors: 3, trade: 'minimart', wall: 0xf1efe6, trim: 0x2f8f6a, tiled: 0xdfeae2, up: 'wb', glass: true, tin: 0x2f8f6a, rail: WHITE, roof: 'tank', sign: ['AN TÂM', 'NHÀ THUỐC · Tận tâm vì sức khỏe', print('#f7faf6', '#0d8a4e', '#0d8a4e', '#ffffff', true)] },
  ],
  bikes: [
    { x0: -3.3, x1: 0, floors: 3, trade: 'bikes', wall: 0x9cc3dc, trim: WHITE, up: 'bl', tin: 0x6f8790, rail: 0x3b6f94, roof: 'tin', sign: ['XE ĐẠP VUI', 'Sửa xe · Bơm vá · Thay nhớt', print('#1d5fae', '#e0a51c', '#ffe14a', '#1a2a44')] },
    { x0: 0, x1: 3.3, floors: 4, trade: 'minimart', wall: 0xecd48e, trim: 0xf6eed8, up: 'bwb', tin: 0xb5523c, rail: 0x9a4a3a, roof: 'tank', sign: ['TẠP HÓA CÔ BA', 'Gạo · Trứng · Bánh kẹo · Nước ngọt', print('#c8242c', '#f2c022', '#fff04a', '#7a1218')] },
  ],
  grill: [
    { x0: -4, x1: -0.55, floors: 3, trade: 'noodles', wall: 0xeeb39c, trim: WHITE, up: 'lb', tin: 0x8a9a96, rail: WHITE, roof: 'tin', sign: ['BÚN BÒ CÔ LAN', 'Bún bò Huế · Phở · Hủ tiếu', print('#f4c21b', '#b3211f', '#b3211f', '#ffffff')] },
    { x0: -0.55, x1: 4, floors: 5, trade: 'noodles', wall: 0xf4e7bd, trim: 0xb98a5a, tiled: 0xc79a78, up: 'bbwl', tin: 0x3f6b8a, rail: DARK, roof: 'room', sign: ['CƠM NHÀ', 'CƠM TẤM · Sườn bì chả · Canh chua', print('#12713f', '#f2c022', '#ffffff', '#12402a')] },
  ],
  seafood: [
    { x0: -6.3, x1: -3.02, floors: 3, trade: 'icecream', wall: 0xf6e3a8, trim: WHITE, up: 'bl', tin: 0x6f8790, rail: STEEL, roof: 'tank', sign: ['NƯỚC MÍA CÔ BẢY', 'Nước mía · Dừa tươi · Sinh tố', print('#2f9a4a', '#f6e04a', '#ffffff', '#1d5a2c')] },
    { x0: -3.02, x1: 3.02, floors: 4, trade: 'seafood', wall: 0x9fd0cf, trim: WHITE, tiled: 0xe6eeec, up: 'blb', tin: 0x2f6f9a, rail: 0x2f6f9a, roof: 'room', sign: ['HẢI SẢN THUYỀN VỀ', 'Tôm · Cua · Cá · Mực tươi mỗi sáng', print('#1262a8', '#e23a2c', '#ffffff', '#ffffff')] },
    { x0: 3.02, x1: 6.3, floors: 3, trade: 'minimart', wall: 0xe9b9a6, trim: 0xf6eed8, up: 'wl', tin: 0xb5523c, rail: WHITE, roof: 'tin', sign: ['ĐẶC SẢN BIỂN', 'Mực khô · Cá khô · Quà quê', print('#f2b51f', '#a8321f', '#8a1f14', '#ffffff')] },
  ],
  surf: [
    { x0: -3.7, x1: 0.75, floors: 3, trade: 'clothes', wall: 0xf3efe4, trim: 0x3b87a0, up: 'bb', tin: 0x3b87a0, rail: 0x3b87a0, roof: 'tank', sign: ['ĐỒ BIỂN', 'Nón lá · Phao bơi · Dép · Diều', print('#16a0b8', '#ffd23f', '#ffffff', '#0d4a5a')] },
    { x0: 0.75, x1: 3.7, floors: 5, trade: 'tailor', wall: 0xd9c3dc, trim: WHITE, up: 'wbbl', glass: true, tin: 0x8a9a96, rail: DARK, roof: 'room', sign: ['TIỆM TÓC MÂY', 'Cắt tóc nam nữ · Gội đầu', print('#2b3a55', '#e9a8b8', '#ffffff', '#2b3a55')] },
  ],
  homeF2: [
    { x0: -3.5, x1: 0.35, floors: 3, trade: 'home', wall: 0xb9dcb4, trim: WHITE, up: 'bb', glass: true, tin: 0x3f7f6a, rail: 0x3f6b4d, roof: 'tin' },
    { x0: 0.35, x1: 3.5, floors: 3, trade: 'cafe', wall: 0xc9a47e, trim: 0xf6eed8, tiled: 0x8a5f42, up: 'lb', tin: 0x7a4a30, rail: DARK, roof: 'tank', sign: ['CÀ PHÊ SÓNG NHỎ', 'Cà phê sữa đá · Trà tắc · Sinh tố', print('#4a2c1a', '#e2b260', '#ffe9c4', '#3a2416')] },
  ],
  homeF3: [
    { x0: -3.8, x1: 0.4, floors: 4, trade: 'home', wall: 0xf0b9b4, trim: WHITE, tiled: 0xe9dfd2, up: 'bwb', glass: true, tin: 0xb5523c, rail: WHITE, roof: 'room' },
    { x0: 0.4, x1: 3.8, floors: 3, trade: 'noodles', wall: 0xf2e2a6, trim: WHITE, up: 'lb', tin: 0x8a9a96, rail: 0x9a4a3a, roof: 'tank', sign: ['PHỞ BIỂN SỚM', 'Phở bò · Phở gà · Bún riêu', print('#b3211f', '#f4c21b', '#ffe14a', '#6a1210')] },
  ],
};
const LED = ['MỞ CỬA', 'GIẢM GIÁ HÔM NAY', 'GIAO HÀNG TẬN NHÀ'];
export const kindOf = (id: string): Kind => TUBES[id] ? 'nhà ống' : 'old town';

const H0 = 3.6, H1 = 3.2, DEEP = 1.05, T = 0.12, flat = { b: 0 };
/** Wavy tin sheet, falling `drop` over `out` metres towards +Z. */
export function tin(k: Kit, w: number, x: number, y: number, z: number, out: number, drop: number, c: number) {
  const n = Math.max(4, Math.round(w / (k.far ? 1.2 : k.detail > 0.9 ? 0.1 : k.detail > 0.6 ? 0.16 : 0.34))); k.mat(L.metal, c, { metal: 0.25, weather: 5, vary: 0.02 }).sheet(n, 1, (u, v) => [x + (u - 0.5) * w, y - drop * v + (k.far ? 0 : (Math.round(u * n) % 2) * 0.03), z + out * v], { two: true, flip: true });
}
/** Sliding window in an aluminium frame before a dark room, with plain curtains. Origin at the middle of the sill. */
function sliding(k: Kit, gl: Kit, w: number, h: number, n: number, frame: number, curtain: number) {
  k.mat(L.plain, 0x4a3d30, { glow: 0.1, weather: 0, vary: 0 }); k.quad(k.v(-w / 2, 0, -0.3, 0, 0, 1, 0, 0, 0.4), k.v(w / 2, 0, -0.3, 0, 0, 1, 1, 0, 0.4), k.v(w / 2, h, -0.3, 0, 0, 1, 1, 1, 0.3), k.v(-w / 2, h, -0.3, 0, 0, 1, 0, 1, 0.3)); if (k.far) { k.mat(L.plain, frame, { weather: 1, vary: 0 }).box(0.06, h, 0.05, 0, h / 2, -0.12, flat); return; }
  k.mat(L.plain, curtain, { weather: 0, vary: 0.02, glow: 0.05 }); const m = k.detail > 0.6 ? 12 : 5; for (const s of [-1, 1]) k.sheet(m, 1, (u, v) => [s * (w / 2) - u * w * 0.3 * (s > 0 ? 1 : -1), h - v * h, -0.22 + Math.sin(u * 22) * 0.025], { flip: s < 0 });
  k.mat(L.plain, frame, { weather: 1, vary: 0, rough: 0.7 }); for (const y of [0.03, h - 0.03]) k.box(w, 0.06, 0.08, 0, y, -0.1, flat); for (let i = 0; i <= n; i++) k.box(0.05, h, 0.07, -w / 2 + 0.025 + ((w - 0.05) * i) / n, h / 2, -0.1 - (i % 2) * 0.02, flat);
  gl.quad(gl.v(-w / 2, 0, -0.11, 0, 0, 1, 0, 0), gl.v(w / 2, 0, -0.11, 0, 0, 1, 1, 0), gl.v(w / 2, h, -0.11, 0, 0, 1, 1, 1), gl.v(-w / 2, h, -0.11, 0, 0, 1, 0, 1));
}
/** Welded steel railing: 0 uprights, 1 long rails, 2 crossed bars. */
function rail(k: Kit, x0: number, x1: number, y: number, z: number, c: number, kind: number) {
  k.mat(L.metal, c, { metal: 0.5, rough: 0.8, weather: 1, vary: 0.02 }); const w = x1 - x0, m = (x0 + x1) / 2; k.box(w, 0.045, 0.045, m, y + 0.98, z, flat);
  if (k.far) { k.box(w, 0.02, 0.02, m, y + 0.5, z, flat); return; }
  if (kind === 1 || k.detail < 0.6) { const q = k.detail < 0.6 ? 0.28 : 0.17; for (let h = 0.14; h < 0.9; h += q) k.box(w, 0.022, 0.022, m, y + h, z, flat); for (let i = 0; i <= 3; i++) k.box(0.035, 0.96, 0.035, x0 + 0.02 + ((w - 0.04) * i) / 3, y + 0.49, z, flat); return; }
  k.box(w, 0.025, 0.025, m, y + 0.1, z, flat); const n = Math.round(w / (kind ? 0.3 : 0.13)), s = w / n; for (let i = 0; i <= n; i++) k.box(kind ? 0.02 : 0.016, 0.88, 0.016, x0 + s * i, y + 0.54, z, flat);
  if (kind) for (let i = 0; i < n; i++) for (const e of [-1, 1]) k.beam([x0 + s * (i + 0.5 - e * 0.5), y + 0.12, z], [x0 + s * (i + 0.5 + e * 0.5), y + 0.95, z], 0.012, 0.012, flat);
}
/** Clothes on hangers and towels over a line. */
function wash(k: Kit, x0: number, x1: number, y: number, z: number, r: () => number) {
  const C = [0xf4f1e8, 0xd9604f, 0x3b7fa0, 0xe9c25a, 0x7fae8a, 0xe9a8b0, 0x40566f, 0xc9a0c4]; k.mat(L.metal, 0xb9bdbb, { metal: 0.6, weather: 1 }).cyl([x0, y, z], [x1, y, z], 0.011, 0.011, 5, false);
  for (let x = x0 + 0.24; x < x1 - 0.18;) {
    const tee = r() < 0.6, w = tee ? 0.42 : 0.3 + r() * 0.25, h = tee ? 0.58 : 0.45 + r() * 0.4, p = r() * 9; k.mat(L.plain, C[Math.floor(r() * 8)], { weather: 0, vary: 0.04 }).sheet(k.detail > 0.6 ? 4 : 2, k.detail > 0.6 ? 3 : 1, (u, v) => [x + (u - 0.5) * w * (tee ? 0.78 + 0.1 * v : 1), y - 0.03 - v * h - (tee ? 0.1 * Math.abs(u - 0.5) : 0), z + 0.03 * Math.sin(u * 7 + p) * (0.3 + v)], { two: true });
    if (tee) for (const s of [-1, 1]) k.sheet(1, 2, (u, v) => [x + s * (w * 0.36 + v * 0.14), y - 0.06 - v * 0.13 - u * 0.17, z + 0.02 * Math.sin(p + v)], { two: true }); x += w + 0.07 + r() * 0.12;
  }
}
/** Red floor altar of the shop god, its two little lamps always on. */
function altar(k: Kit, x: number, z: number) {
  k.push(x, 0, z); k.mat(L.wood, 0xa3231c, { weather: 0, glow: 0.14 }); for (const y of [0.03, 0.5]) k.box(0.46, 0.05, 0.36, 0, y, 0, flat); for (const s of [-1, 1]) k.box(0.04, 0.46, 0.36, s * 0.21, 0.27, 0, flat); k.box(0.42, 0.46, 0.02, 0, 0.27, -0.16, flat); if (k.detail < 0.6) { k.mat(L.plain, 0xff5a30, { weather: 0, glow: 0.85 }).box(0.3, 0.08, 0.02, 0, 0.12, 0.1, flat); k.pop(); return; } k.mat(L.plain, 0xe9b53a, { weather: 0, glow: 0.25 }).box(0.5, 0.09, 0.02, 0, 0.54, 0.18, flat);
  for (const s of [-1, 1]) { k.mat(L.plain, 0xff5a30, { weather: 0, glow: 0.85 }).lathe([[0.001, 0.06], [0.02, 0.08], [0.018, 0.13], [0.001, 0.17]], 6, s * 0.14, 0.02, 0.1); k.mat(L.plain, 0xf0d7b8, { weather: 0, glow: 0.2 }).lathe([[0.05, 0.05], [0.055, 0.14], [0.03, 0.22], [0.001, 0.24]], 8, s * 0.07, 0.01, -0.04); } k.pop();
}

/** Potted plant for balconies and roofs, seen from the street only: a cheap pot under the same leaves. */
function upPot(k: Kit, pl: Plants, x: number, y: number, z: number, s: number, c: number, kind: number) {
  k.mat(L.plain, c, { weather: 4 }).lathe([[0.17 * s, 0], [0.24 * s, 0.34 * s], [0.27 * s, 0.35 * s], [0.27 * s, 0.4 * s], [0.001, 0.37 * s]], 8, x, y, z); const [a, b, d] = at(k, x, y + 0.36 * s, z);
  if (kind === 0) bananaPlant(pl, a, b, d, 1.1 * s); else if (kind === 2) for (let i = pl.count(24); i--;) { const q = i * 2.4; pl.blade([a, b, d], [Math.cos(q) * 0.5, 1, Math.sin(q) * 0.5], pl.r(0.5, 0.85) * s, 0.036 * s, i % 3 ? 0x4f7f3a : 0x9fb45a, { bend: 0.5, dir: [Math.cos(q), 0, Math.sin(q)], sway: 0.06 }); }
  else { pl.bushy(a, d, 0.29 * s, 0.62 * s, Math.round(70 * s), [0x3f7030, 0x4f8a3a, 0x6f9f48], 0.11 * s, b); if (kind === 1) for (let i = pl.count(12); i--;) { const q = i * 2.4; pl.flower([a + Math.cos(q) * 0.24 * s, b + (0.25 + (i % 5) * 0.09) * s, d + Math.sin(q) * 0.24 * s], [Math.cos(q), 0.6, Math.sin(q)], 0.05, 5, 0xd9356a, 0xf3e08a, { sway: 0.06 }); } }
}
function ground(o: Out, u: Unit, r: () => number) {
  const { k, f, gl } = o, w = u.x1 - u.x0 - T * 2, hh = 2.78, back = u.straight ? -0.34 : -ARCADE; k.push(0, 0, back); f.push(0, 0, back);
  room(o, u.trade, w, hh, 2.5, r); altar(f, -w / 2 + 0.32, -0.36 - r() * 0.3);
  k.mat(L.plain, u.wall, { weather: 3, vary: 0 }); wall(k, -w / 2, hh, w / 2, H0 - 0.12, [], 0, 1.4);
  // box of the rolling shutter, its last slats still hanging down, and a folding gate pushed to both sides
  k.mat(L.metal, 0xb4b9b7, { metal: 0.4, weather: 3, vary: 0.02 }).box(w, 0.36, 0.3, 0, hh + 0.06, 0.16, { b: 0.02 }); k.mat(L.louvre, 0xc3c8c6, { weather: 2, vary: 0 }).box(w - 0.08, 0.34, 0.03, 0, hh - 0.26, 0.1, { g: 'x', uv: 'local', b: 0 });
  k.mat(L.metal, 0x8f9593, { metal: 0.5, weather: 2 }); for (const s of [-1, 1]) k.box(0.06, hh, 0.09, s * (w / 2 - 0.03), hh / 2, 0.1, flat); k.box(w - 0.08, 0.05, 0.05, 0, hh - 0.44, 0.1, flat);
  k.mat(L.metal, 0x5f7f8c, { metal: 0.35, weather: 2, vary: 0.03 }); if (k.detail > 0.6 && !k.far) for (const s of [-1, 1]) for (let i = 0; i < 7; i++) k.box(0.022, 2.25, 0.03, s * (w / 2 - 0.08 - i * 0.045), 1.13, 0.2 + (i % 2) * 0.035, flat);
  if (u.glass) {
    const h = 2.3, n = w > 3.4 ? 4 : 3, s = w / n, a = -w / 2, c = w / 2 - s; k.mat(L.plain, 0xd8dcdb, { rough: 0.7, weather: 0, vary: 0 }); for (let i = 0; i <= n; i++) k.box(0.05, h, 0.05, a + s * i, h / 2, -0.04, flat); for (const y of [0.04, h - 0.03]) k.box(w, 0.07, 0.05, 0, y, -0.04, flat);
    gl.m.copy(k.m); gl.quad(gl.v(a, 0.06, -0.04, 0, 0, 1, 0, 0), gl.v(c, 0.06, -0.04, 0, 0, 1, 1, 0), gl.v(c, h, -0.04, 0, 0, 1, 1, 1), gl.v(a, h, -0.04, 0, 0, 1, 0, 1));
  }
  if (u.sign && !k.far) { qr(f, o.sg, w / 2 - 0.22, 1.32, 0.3, 1.15); if (r() < 0.4) led(f, o.sg, Math.min(1.7, w * 0.5), -w * 0.18, hh + 0.06, 0.35, LED[Math.floor(r() * 3)]); }
  k.pop(); f.pop();
}
function storey(o: Out, b: Building, u: Unit, i: number, r: () => number) {
  const { k, f, pl } = o, t = u.up[i], w = u.x1 - u.x0 - T * 2, y0 = H0 + i * H1, y1 = y0 + H1, flush = t === 'w', ceil = y1 - 0.14;
  k.mat(L.plain, u.trim, { weather: 4, vary: 0.01 }); k.box(w + T * 2, 0.22, flush ? 0.3 : DEEP + 0.32, 0, y0 - 0.02, flush ? 0 : (0.22 - DEEP) / 2 + 0.05, { b: 0.012 });
  if (!flush) { k.mat(L.plain, UNDER, { weather: 1, vary: 0 }); k.quad(k.v(-w / 2, ceil, -DEEP, 0, -1, 0, 0, 0, 0.6), k.v(w / 2, ceil, -DEEP, 0, -1, 0, 1, 0, 0.6), k.v(w / 2, ceil, 0.1, 0, -1, 0, 1, 1), k.v(-w / 2, ceil, 0.1, 0, -1, 0, 0, 1)); }
  // the door or window stands to one side, `q` is the middle of what is left beside it
  const e = (i + b.seed) % 2 ? 1 : -1, dw = Math.min(1.7, w * 0.5), dx = e * (w / 2 - dw / 2 - 0.22), rest = w - dw - 0.34, q = -e * (w / 2 - rest / 2 - 0.06), g: Hole = { x0: dx - dw / 2, y0: y0 + (flush ? 0.95 : 0.12), x1: dx + dw / 2, y1: y0 + 2.45 };
  k.push(0, 0, flush ? -0.06 : -DEEP); f.m.copy(k.m); k.mat(L.plain, u.wall, { weather: 3, vary: 0 }); wall(k, -w / 2, y0, w / 2, y1, [g], 0.12, k.far ? 3 : 0.8, (_x, y) => flush ? 1 : 0.5 + 0.5 * Math.min(1, (y1 - y) / 1.8));
  k.push(dx, g.y0, 0); o.gl.m.copy(k.m); sliding(k, o.gl, dw, g.y1 - g.y0, dw > 1.5 ? 3 : 2, [0xe8ebea, 0x4a5052, 0x7a5a42][b.seed % 3], [0xe9dfca, 0xb9cbd6, 0xd9b8a0, 0xc9d3b0][Math.floor(r() * 4)]); k.pop();
  if (flush) { // breeze blocks beside the window and a thin concrete eave above it
    const m = Math.max(2, Math.floor((rest - 0.1) / 0.24)), W = m * 0.24; k.mat(L.plain, 0x4a463f, { weather: 0, vary: 0 }).box(W, 1.44, 0.01, q, y0 + 1.7, 0.004, flat); k.mat(L.plain, u.trim, { weather: 3, vary: 0.02 });
    if (!k.far) { for (let x = 0; x <= m; x++) k.box(0.035, 1.46, 0.08, q - W / 2 + x * 0.24, y0 + 1.7, 0.03, flat); for (let y = 0; y <= 6; y++) k.box(W + 0.03, 0.035, 0.08, q, y0 + 0.98 + y * 0.24, 0.03, flat); for (let x = 0; x < m; x++) for (let y = 0; y < 6; y++) k.box(0.12, 0.12, 0.05, q - W / 2 + (x + 0.5) * 0.24, y0 + 1.1 + y * 0.24, 0.02, { b: 0, r: [0, 0, 0.785] }); }
    k.box(dw + 0.5, 0.08, 0.5, dx, y0 + 2.58, 0.24, flat); aircon(f, -e * (w / 2 - 0.5), y0 + 0.62, 0);
  } else {
    if (u.tiled) { k.mat(L.plain, u.tiled, { weather: 1, rough: 0.5, vary: 0.02 }).box(rest, 2.9, 0.03, q, y0 + 1.6, 0.01, flat); if (!k.far && k.detail > 0.6) { k.mat(L.plain, 0xf4f1ea, { weather: 1, vary: 0 }); for (let y = 0.5; y < 2.9; y += 0.4) k.box(rest, 0.008, 0.034, q, y0 + 0.15 + y, 0.01, flat); } }
    aircon(f, -e * (w / 2 - 0.55), y0 + 2.35, 0);
  }
  k.pop(); f.m.copy(k.m); if (flush) return;
  rail(k, -w / 2 - 0.04, w / 2 + 0.04, y0 + 0.1, 0.12, u.rail, (b.seed + (u.x0 > -1 ? 1 : 0)) % 3); if (k.far) return;
  if (t === 'l') wash(f, -w / 2 + 0.1, w / 2 - 0.1, y1 - 0.42, -0.12, r);
  const C = [0xb5643c, 0xf0eee6, 0x4f7a86, 0xd9cbb0]; const wide = k.detail < 0.6 ? 2.2 : k.detail < 0.9 ? 1.5 : 1; for (let x = -w / 2 + 0.24, j = 0; x < w / 2 - 0.1; x += (0.6 + r() * 0.75) * wide, j++) if (t === 'b' || j % 2) upPot(f, pl, x, y0 + 0.1, -0.12, 0.5 + r() * 0.25, C[Math.floor(r() * 4)], [2, 1, 3, 1][Math.floor(r() * 4)]);
}
function roof(o: Out, b: Building, u: Unit, r: () => number) {
  const { k, f, pl } = o, w = u.x1 - u.x0, D = b.d, y = H0 + H1 * (u.floors - 1);
  k.mat(L.stone, 0xb9b4a8, { weather: 7, vary: 0.02 }).box(w - 0.02, 0.16, D, 0, y, -D / 2, { b: 0, uv: 'local' }); k.mat(L.plain, u.wall, { weather: 4, vary: 0 }).box(w, 0.62, 0.12, 0, y + 0.35, 0.04, { b: 0.01, uv: 'local' }); k.mat(L.plain, u.trim, { weather: 4 }); k.box(w + 0.1, 0.09, 0.26, 0, y + 0.69, 0.06, { b: 0.012 }); k.box(w + 0.08, 0.16, 0.2, 0, y - 0.02, 0.09, { b: 0.012 });
  k.mat(L.plaster, GREY, { weather: 7, vary: 0.02 }).box(w, 0.7, 0.12, 0, y + 0.35, -D + 0.06, flat); rail(k, -w / 2 + 0.05, w / 2 - 0.05, y + 0.02, 0.06, u.rail, 1);
  /** Steel water tank lying on its stand. */
  const tank = (x: number, z: number, h: number) => {
    k.mat(L.metal, 0x6f7672, { weather: 4 }); for (const e of [-1, 1]) { for (const q of [-1, 1]) k.box(0.05, h, 0.05, x + e * 0.5, y + h / 2, z + q * 0.32, flat); k.box(1.1, 0.05, 0.05, x, y + h, z + e * 0.32, flat); }
    k.push(x - 0.72, y + h + 0.5, z, 0, 0, -PI / 2); k.mat(L.metal, 0xdfe3e2, { metal: 0.85, rough: 0.5, weather: 1, vary: 0.02 }).lathe([[0.001, 0], [0.3, 0.02], [0.46, 0.12], [0.47, 0.35], [0.485, 0.36], [0.485, 0.4], [0.47, 0.41], [0.47, 1.03], [0.485, 1.04], [0.485, 1.08], [0.47, 1.09], [0.46, 1.32], [0.3, 1.42], [0.001, 1.44]], k.far ? 7 : k.detail > 0.6 ? 16 : 10); k.pop();
  };
  if (u.roof === 'room') { // the stair comes out in a hut of its own
    const d = 3.4, h = 2.5, rw = w * 0.62, x = -(w - rw) / 2 + T; k.mat(L.plaster, GREY, { weather: 6, vary: 0.02 }); for (const e of [-1, 1]) k.box(0.1, h, d, x + e * (rw / 2 - 0.05), y + h / 2, -3.2 - d / 2, { b: 0, uv: 'local' }); k.box(rw, h, 0.1, x, y + h / 2, -3.2 - d, { b: 0, uv: 'local' });
    k.mat(L.plain, u.wall, { weather: 5, vary: 0 }).box(rw, h, 0.1, x, y + h / 2, -3.2, { b: 0, uv: 'local' }); k.mat(L.plain, 0x5a6a70, { weather: 2 }).box(0.85, 2.0, 0.04, x + 0.2, y + 1.05, -3.13, flat); tin(k, rw + 0.5, x, y + h + 0.3, -3.5 - d, d + 1.0, 0.3, u.tin); tank(w / 2 - 1.0, -7.6, 0.4);
  } else if (u.roof === 'tin') { // washing dries under a tin roof on posts
    k.mat(L.metal, 0x7f8784, { metal: 0.4, weather: 3 }); for (const e of [-1, 1]) for (const [z, h] of [[-0.6, 2.2], [-3.6, 2.6]]) k.box(0.06, h, 0.06, e * (w / 2 - 0.15), y + h / 2, z, flat); tin(k, w + 0.1, 0, y + 2.75, -4.1, 4.1, 0.62, u.tin); wash(f, -w / 2 + 0.2, w / 2 - 0.2, y + 1.95, -1.6, r); if (b.seed % 2) panels(k, w * 0.72, 2.2, 0, y + 2.5, -2.2, 0.15); tank(0, -6.6, 0.9);
  } else { heater(k, -w / 2 + 1.0, y + 0.08, -2.2); k.mat(L.plain, 0x2f6fb0, { weather: 2, rough: 0.7 }).lathe([[0.001, 0], [0.42, 0], [0.45, 0.1], [0.45, 0.95], [0.34, 1.08], [0.14, 1.12], [0.14, 1.18], [0.001, 1.18]], k.far ? 8 : 14, w / 2 - 0.7, y + 0.08, -5.6); }
  if (k.far) return;
  { const x = w / 2 - 0.3, z = -4.8, h = y + 3.1; f.mat(L.metal, 0xb9bdbb, { metal: 0.5, weather: 1 }).cyl([x, y, z], [x, h, z], 0.016, 0.014, 5, false); f.box(1, 0.014, 0.014, x, h - 0.1, z, flat); for (let i = -3; i <= 3; i++) f.box(0.01, 0.01, 0.5 - Math.abs(i) * 0.05, x + i * 0.15, h - 0.1, z, flat); }
  if (k.detail > 0.6) for (let x = -w / 2 + 0.4; x < w / 2 - 0.2; x += 1 + r() * 0.6) upPot(f, pl, x, y + 0.08, -0.32, 0.7 + r() * 0.3, 0xb5643c, Math.floor(r() * 3) + 1);
}
export function tubes(o: Out, b: Building, units: Unit[], r: () => number) {
  const { k, f, sg } = o, W = b.w, straight = !!units[0].straight, A = straight ? 0.34 : ARCADE, O = straight ? LEAN : 0, D = b.d + O, c0 = H0 - 0.12; b = { ...b, d: D };
  // the covered walk they share, on the pillars of the plot
  k.mat(L.flags, 0xe9dcc8, { weather: 2, vary: 0 }); k.quad(k.v(-W / 2, 0.015, 0, 0, 1, 0, 0, 0), k.v(W / 2, 0.015, 0, 0, 1, 0, W, 0), k.v(W / 2, 0.015, -A, 0, 1, 0, W, A, 0.55), k.v(-W / 2, 0.015, -A, 0, 1, 0, 0, A, 0.55));
  k.mat(L.plain, UNDER, { weather: 1, vary: 0 }); k.quad(k.v(-W / 2, c0, -A, 0, -1, 0, 0, 0, 0.55), k.v(W / 2, c0, -A, 0, -1, 0, W, 0, 0.55), k.v(W / 2, c0, 0, 0, -1, 0, W, 2, 0.8), k.v(-W / 2, c0, 0, 0, -1, 0, 0, 2, 0.8));
  if (!straight) for (const p of W < 5 ? [-W / 2, W / 2] : bays(b)) { const c = Math.max(-W / 2 + 0.22, Math.min(W / 2 - 0.22, p)), u = units.find(q => c <= q.x1) ?? units[0]; k.mat(L.plain, u.tiled ?? u.trim, { weather: 4, vary: 0.02 }).box(0.42, H0 - 0.1, 0.4, c, (H0 - 0.1) / 2, -0.22, { b: 0.012 }); k.mat(L.stone, 0x8f8a80, { weather: 5 }).box(0.46, 0.62, 0.44, c, 0.31, -0.22, { b: 0.012 }); }
  for (const u of units) {
    const cx = (u.x0 + u.x1) / 2, w = u.x1 - u.x0, top = H0 + H1 * (u.floors - 1), long = { b: 0, uv: 'local', g: 'z' } as const; k.push(cx, 0, 0); f.push(cx, 0, 0);
    // bare rendered side walls; only their front edge is painted
    for (const s of [-1, 1]) {
      const x = s * (w / 2 - T / 2), z0 = Math.abs(cx + (s * w) / 2) > W / 2 - 0.01 ? 0 : -A; flank(k, u, top + 0.66); k.box(T, H0, D - O + z0, x, H0 / 2, (z0 - D + O) / 2, long); k.box(T, top - H0 + 0.66, D - DEEP, x, (H0 + top + 0.66) / 2, O - (D + DEEP) / 2, long);
      k.mat(L.plain, u.wall, { weather: 4, vary: 0 }).box(T, top - H0 + 0.6, DEEP + 0.06, x, (H0 + top + 0.6) / 2, O + 0.03 - DEEP / 2, { b: 0, uv: 'local' });
    }
    for (const s of [-1, 1]) if (Math.abs(cx + (s * w) / 2) > W / 2 - 0.01 && open(b, s)) { k.push((s * w) / 2, 0, -D / 2, (s * PI) / 2); f.m.copy(k.m); side(o, b, u, D, top, -s); k.pop(); f.m.copy(k.m); }
    k.push(0, 0, O - D, PI); flank(k, u, top); wall(k, -w / 2, 0, w / 2, top, [], 0, 2.4);
    for (let fl = 0; fl < u.floors; fl++) { const y = (fl ? H0 + (fl - 1) * H1 : 0) + 1.2, x = -w * 0.18; k.mat(L.plain, 0x2a2f30, { weather: 0, rough: 0.3 }).box(1.0, 1.1, 0.03, x, y + 0.5, 0, flat); k.mat(L.metal, 0x9aa09e, { metal: 0.4, weather: 3 }); if (!k.far && k.detail > 0.6) for (let j = 0; j <= 7; j++) k.box(0.014, 1.1, 0.014, x - 0.5 + j / 7, y + 0.5, 0.1, flat); for (const q of [0, 1.1]) k.box(1.04, 0.03, 0.12, x, y - 0.05 + q, 0.05, flat); } k.pop();
    ground(o, u, r); k.push(0, 0, O); f.push(0, 0, O); for (let j = 0; j < u.floors - 1; j++) storey(o, b, u, j, r); roof(o, b, u, r);
    // printed board across the whole front with its lamps, a strip of tin below it
    if (u.sign) { const [up, far, h, fade] = HANG[(b.seed + (u.x0 > -W / 2 + 0.1 ? (u.x1 < W / 2 - 0.1 ? 3 : 1) : 0)) % HANG.length], y = H0 + 0.24 + up; k.push(0, 0, far); f.m.copy(k.m); k.mat(L.plain, 0xdfe2e0, { weather: 1, vary: 0 }).box(w - 0.06, h + 0.05, 0.16, 0, y, 0.27, { b: 0.01 }); sg.face(k, w - 0.12, h, 0, y, 0.352, u.sign[0], u.sign[1], fade ? { ...u.sign[2], fade } : u.sign[2]); if (!k.far) for (let j = -1; j < 2; j++) { const x = j * w * 0.32, t = y + h / 2; k.mat(L.metal, DARK, { weather: 1 }).beam([x, t, 0.3], [x, t + 0.16, 0.72], 0.018, 0.018, flat); k.box(0.16, 0.06, 0.1, x, t + 0.15, 0.74, flat); } k.pop(); f.m.copy(k.m); }
    if (!k.far && u.sign && (b.seed + u.floors) % 2) camera(f, w / 2 - 0.3, 3.36, 0.1, -0.5); if (b.id === 'bikes' && u.x0 < -1 && !k.far) charger(f, sg, -w / 2 + 0.22, 1.35, -0.02 - O);
    tin(k, w - 0.1, 0, 3.16, 0, 0.95, 0.3, u.tin); if (!k.far) { k.mat(L.metal, 0x6a6f6c, { metal: 0.4, weather: 2 }); for (const s of [-1, 0, 1]) k.beam([s * (w / 2 - 0.25), 2.62, 0.02], [s * (w / 2 - 0.25), 2.86, 0.9], 0.025, 0.025, flat); k.box(w - 0.12, 0.03, 0.03, 0, 2.86, 0.92, flat); }
    k.pop(); f.pop(); k.pop(); f.pop();
  }
}

// --- the same house from nothing but a seed, for streets that need hundreds
type Shop = [Trade, string, string, string, string, string, string, boolean?];
const SHOPS: Shop[] = [
  ['minimart', 'TẠP HÓA NĂM LÀI', 'Gạo · Trứng · Bánh kẹo · Nước ngọt', '#c8242c', '#f2c022', '#fff04a', '#7a1218'], ['noodles', 'PHỞ GỐC ME', 'Phở bò · Phở gà · Hủ tiếu', '#f4c21b', '#b3211f', '#b3211f', '#ffffff'],
  ['noodles', 'CƠM TẤM ÚT HẠNH', 'Sườn bì chả · Cơm gà · Canh chua', '#12713f', '#f2c022', '#ffffff', '#12402a'], ['cafe', 'CÀ PHÊ HIÊN NHÀ', 'Cà phê sữa đá · Sinh tố · Trà tắc', '#5a3a26', '#e2b260', '#ffe9c4', '#3a2416'],
  ['bikes', 'SỬA XE TƯ LÀNH', 'Vá xe · Thay nhớt · Rửa xe', '#1d5fae', '#e0a51c', '#ffe14a', '#1a2a44'], ['minimart', 'MINH TÂM', 'NHÀ THUỐC · Tận tâm vì sức khỏe', '#f7faf6', '#0d8a4e', '#0d8a4e', '#ffffff', true],
  ['clothes', 'VẢI HỒNG NHUNG', 'Áo dài · Đồ bộ · May đo lấy liền', '#8a3f9a', '#f3b9d6', '#ffffff', '#5a1f66'], ['books', 'SÁCH VỞ BÚT CHÌ', 'Văn phòng phẩm · Đồ dùng học sinh', '#e8542a', '#fbe3a0', '#ffffff', '#7a2a10'],
  ['bakery', 'BÁNH MÌ CÔ TƯ', 'Bánh mì thịt · Bánh mì trứng · Xôi', '#d9481f', '#ffd84a', '#fff3c0', '#7a2408'], ['flowers', 'BÔNG TƯƠI AN NHIÊN', 'Bông bó · Bông cưới · Cây kiểng', '#e86a92', '#3f8a5a', '#ffffff', '#ffffff'],
  ['icecream', 'CHÈ KEM MÁT LẠNH', 'Chè ba màu · Kem dừa · Sữa chua', '#19a0b0', '#fff0a8', '#ffffff', '#0d5a66'], ['icecream', 'TRÀ SỮA BÔNG GÒN', 'Trà sữa · Trà trái cây · Kem', '#f7c9d6', '#7a4a3a', '#7a2f4a', '#ffffff'], ['tailor', 'TIỆM TÓC MÂY', 'Cắt tóc nam nữ · Gội đầu', '#2b3a55', '#e9a8b8', '#ffffff', '#2b3a55'],
];
const PAINT: [number, number][] = [[0xa8d2c2, WHITE], [0xecd48e, 0xf6eed8], [0x9cc3dc, WHITE], [0xeeb39c, WHITE], [0xf4e7bd, 0xb98a5a], [0xf1efe6, 0x4f7f8f], [0xcfe0b0, WHITE], [0xe3c3d0, WHITE], [0xd9d4c8, 0x8a5a44], [0xb9cfe6, 0xf6eed8]];
/** One tube house `w` metres wide, always the same for the same seed. `shop` 0..1 is how likely a shop is below. */
export function unitOf(seed: number, w: number, shop = 0.7): Unit {
  const r = rng(seed * 31 + 7), pick = <V>(a: readonly V[]) => a[Math.floor(r() * a.length)], floors = pick([3, 3, 4, 4, 5]), [paint, trim] = pick(PAINT), s = r() < shop ? pick(SHOPS) : undefined;
  return { x0: -w / 2, x1: w / 2, floors, trade: s ? s[0] : 'home', wall: paint, trim, tiled: r() < 0.3 ? pick([0xdfeae2, 0xc79a78, 0xb9c9cc, 0xd9b8a0]) : undefined, up: Array.from({ length: floors - 1 }, () => pick(['b', 'b', 'l', 'w'])).join(''), glass: r() < 0.4 || !s, tin: pick([0x3f7f6a, 0x6f8790, 0xb5523c, 0x3f6b8a, 0x8a9a96]), rail: pick([STEEL, WHITE, DARK, 0x3b6f94]), roof: pick(['tank', 'room', 'tin'] as const), sign: s ? [s[1], s[2], print(s[3], s[4], s[5], s[6], !!s[7])] : undefined };
}
