/** The tall buildings of Pollan City. Each kind is made from a seed; x runs along the front, z = 0 is the front line, the building stands behind it. */
import { rng } from '../core/noise.ts';
import { L } from '../world/bake.ts';
import type { Kit } from '../world/kit.ts';
import type { Plants } from '../world/plants.ts';
import { door } from './front.ts';
import type { Goods } from './firms.ts';
import { awning } from '../town/house.ts';
import { potPlant } from '../town/bits.ts';
import type { Look, Signs } from '../town/signs.ts';
import { block, F, rounded, skin, slab, wrap, type P2, type Skin } from './facade.ts';

/** lod 0 near, 1 middle, 2 far. `w` walls with windows, `k` big solid parts, `f` small things, `gl` clear glass. */
export interface Site { /** height of the roof, for `CROWNS` */ roof?: number; w: Kit; k: Kit; f: Kit; gl: Kit; pl: Plants; sg: Signs; lod: 0 | 1 | 2 }

export const flat = { b: 0 } as const, WHITE = 0xe9e6dc;
export type R = () => number;
/** Upright and level plates without thickness, for whatever is too far away to show any. */
export const plate = (k: Kit, x0: number, x1: number, y0: number, y1: number, z: number) => k.quad(k.v(x0, y0, z, 0, 0, 1, x0, y0), k.v(x1, y0, z, 0, 0, 1, x1, y0), k.v(x1, y1, z, 0, 0, 1, x1, y1), k.v(x0, y1, z, 0, 0, 1, x0, y1));
export const shelf = (k: Kit, x0: number, x1: number, y: number, z0: number, z1: number, up = 1) => { const a = k.v(x0, y, z1, 0, up, 0, x0, z1), b = k.v(x1, y, z1, 0, up, 0, x1, z1), c = k.v(x1, y, z0, 0, up, 0, x1, z0), d = k.v(x0, y, z0, 0, up, 0, x0, z0); if (up > 0) k.quad(a, b, c, d); else k.quad(a, d, c, b); };
export const pick = <T>(r: R, a: readonly T[]) => a[Math.floor(r() * a.length)];

export interface Shop { a: string; b: string; bg: string; ink: string; sub?: string }
/** What one sees inside, see `fShop`. */
const TRADE = [0, 1, 2, 3, 4, 5, 1, 6, 0, 1, 4, 0, 1, 5, 1, 5, 4, 1, 3, 0, 6, 5, 3, 2];
/** What stands at their doors, see front.ts. */
const GOODS: Goods[] = ['cups', 'cart', 'bench', 'crates', 'books', 'boxes', 'cart', 'bench', 'cups', 'cart', 'boxes', 'cups', 'cart', 'boxes', 'bench', 'tyres', 'pots', 'cart', 'boxes', 'cups', 'clothes', 'boxes', 'pots', 'buckets'];
/** Which of the small firms they are most like: decides the food on the cart and what is on the rack. */
const SELLS: Record<number, string> = { 1: 'cơm tấm', 5: 'điện thoại', 6: 'bánh mì', 9: 'hủ tiếu', 10: 'giày dép', 12: 'bún chay', 13: 'điện máy', 17: 'bún mắm', 18: 'đồ chơi', 21: 'máy tính' };
export const SHOPS: Shop[] = [
  { a: 'Trà Sữa Gấu Nhỏ', b: 'Trà sữa · Trân châu', bg: '#7a5aa8', ink: '#ffffff' }, { a: 'Cơm Tấm Cô Ba', b: 'Sườn · Bì · Chả · Cơm hộp mang về', bg: '#c22f22', ink: '#ffe27a', sub: '#ffffff' }, { a: 'Nhà thuốc Minh Tâm', b: 'Dược sĩ tư vấn · Giao tận nhà', bg: '#0f7f5f', ink: '#ffffff', sub: '#d8f5c8' },
  { a: 'Nhà Mart', b: 'Đồ tươi về mỗi sáng', bg: '#0f8587', ink: '#ffffff' }, { a: 'Nhà Sách Trang Giấy', b: 'Sách · Văn phòng phẩm', bg: '#2f5f8a', ink: '#ffffff' }, { a: 'Alô Bốn Phương', b: 'Điện thoại · Laptop · Phụ kiện', bg: '#ff8f45', ink: '#2b1a4a' },
  { a: 'Bánh Mì Ổ Nóng', b: 'Bánh mì thịt · Chả lụa', bg: '#f3b61f', ink: '#a3161a' }, { a: 'Tóc Nam Kéo Bén', b: 'Cắt tóc nam · Gội đầu', bg: '#2a3a44', ink: '#ffffff' }, { a: 'Cà Phê Đồi Gió', b: 'Cà phê phin · Trà hoa', bg: '#24506b', ink: '#ffffff', sub: '#f4dcc0' }, { a: 'Hủ Tiếu Chú Sáu', b: 'Hủ tiếu · Phở · Bún bò', bg: '#8c2418', ink: '#ffe9c2' },
  { a: 'Giày Sải Bước', b: 'Êm từng bước chân', bg: '#3a4a8a', ink: '#ffffff' }, { a: 'Kem Cô Tuyết', b: 'Kem tươi · Trà chanh', bg: '#2f8fc0', ink: '#ffffff' }, { a: 'Bếp Chay An Lành', b: 'Cơm chay · Bún · Lẩu nấm', bg: '#3f6f35', ink: '#fdf6d8', sub: '#d9e8a0' },
  { a: 'Điện Máy Đom Đóm', b: 'Máy lạnh · Tủ lạnh · Tivi', bg: '#1f7a5a', ink: '#ffffff', sub: '#ffe27a' }, { a: 'Lò Bánh Sớm Mai', b: 'Ra lò từ 5 giờ sáng', bg: '#6a4a2a', ink: '#ffffff', sub: '#e6d3a0' }, { a: 'Xe Điện Gió Nam', b: 'Xe máy điện · Ô tô điện', bg: '#1d7f9a', ink: '#ffffff' },
  { a: 'Nội Thất Gỗ Mộc', b: 'Bàn ghế · Chăn ga gối nệm', bg: '#5a4430', ink: '#ffffff' }, { a: 'Bún Mắm Cô Tám', b: 'Bún mắm · Bún riêu · Gỏi cuốn', bg: '#7a1f3a', ink: '#ffe9b0' }, { a: 'Đồ Chơi Tò He', b: 'Xếp hình · Gấu bông', bg: '#ffcf5a', ink: '#5b3fa0' },
  { a: 'Lộc Trà', b: 'Trà và cà phê', bg: '#7a5a1e', ink: '#ffffff' }, { a: 'Áo Cưới Trăng Non', b: 'Áo cưới · Áo dài · Chụp hình', bg: '#f6f1ea', ink: '#8a6a3a' }, { a: 'Máy Tính Dế Mèn', b: 'Laptop · Điện thoại · Sửa chữa', bg: '#3f4f9a', ink: '#ffffff' },
  { a: 'Cá Kiểng Bong Bóng', b: 'Cá kiểng · Hồ kiếng · Cây thủy sinh', bg: '#0a7f93', ink: '#eafcff' }, { a: 'Nhà Bông Mây Hồng', b: 'Bông bó · Bông khai trương', bg: '#c9446f', ink: '#ffffff', sub: '#ffe3ec' },
];
export const UPPER: Shop[] = [
  { a: 'Anh Ngữ Chim Én', b: 'Thiếu nhi · Luyện thi · Tầng 2', bg: '#1d63b0', ink: '#ffffff', sub: '#ffe06a' }, { a: 'Nha Khoa Cười Xinh', b: 'Niềng răng · Trám răng', bg: '#ffffff', ink: '#0f86a8', sub: '#36505a' }, { a: 'Lớp Vẽ Bút Chì', b: 'Thiếu nhi · Người lớn · Tầng 3', bg: '#f5e6c4', ink: '#c0442c' }, { a: 'Phòng Tập Khoẻ', b: 'Yoga · Thể hình · Nhảy', bg: '#17181c', ink: '#f7d417', sub: '#ffffff' },
  { a: 'Phòng Gym Sức Bật', b: 'Thể hình · Yoga', bg: '#1a1a1c', ink: '#ffffff', sub: '#e4002b' }, { a: 'Âm Nhạc Dế Mèn', b: 'Piano · Guitar · Trống', bg: '#5b2a6f', ink: '#ffe7a8' }, { a: 'Mắt Kính Sáng', b: 'Đo mắt miễn phí', bg: '#e8f1f6', ink: '#173a63' }, { a: 'May Đo Kim Chỉ', b: 'Áo dài · Đồng phục', bg: '#a3243f', ink: '#ffe9d6' }, { a: 'Võ Thuật Tre Xanh', b: 'Vovinam · Lớp thiếu nhi', bg: '#0e5a46', ink: '#ffffff' },
];
const look = (s: Shop): Look => ({ bg: s.bg, ink: s.ink, sub: s.sub });
/** Sign board with its case; hung on the wall at z. */
export function board(o: Site, s: Shop, w: number, h: number, x: number, y: number, z: number) { o.k.mat(L.metal, 0x3a3d40, { metal: .4, weather: 2 }).box(w + .08, h + .08, .16, x, y, z + .08, flat); if (o.lod < 2) o.sg.face(o.k, w, h, x, y, z + .165, s.a, s.b, look(s)); else o.k.mat(L.plain, parseInt(s.bg.slice(1), 16), { weather: 0, vary: 0 }).box(w, h, .02, x, y, z + .17, flat); }
/** Narrow board standing out from the wall, read from both ends of the street. */
export function flag(o: Site, s: Shop, w: number, h: number, x: number, y: number, z: number) {
  o.k.mat(L.metal, 0x3a3d40, { metal: .4, weather: 2 }).box(.18, h + .08, w + .08, x, y, z + w / 2 + .25, flat); if (o.lod === 2) return; for (const e of [-1, 1]) o.f.box(.05, .05, .3, x, y + e * h * .4, z + .12, flat);
  for (const e of [-1, 1]) { o.k.push(x + e * .092, y, z + w / 2 + .25, e * Math.PI / 2); o.sg.face(o.k, w, h, 0, 0, 0, s.a, s.b, look(s)); o.k.pop(); }
}
/** Outdoor half of an air conditioner on two brackets, with its pipe. */
export function cooler(o: Site, x: number, y: number, z: number, fine = true) {
  const { f } = o; if (!fine) { f.mat(L.metal, 0xdcdcd4, { weather: 3 }).box(.82, .56, .32, x, y + .3, z + .22, flat); f.mat(L.plain, 0x3b4041, { weather: 0 }); plate(f, x - .33, x + .09, y + .09, y + .51, z + .385); return; } f.push(x, y, z); f.mat(L.metal, 0xdcdcd4, { weather: 3 }).box(.82, .56, .32, 0, .3, .22, { b: .02 }); f.mat(L.plain, 0x25292a, { weather: 0 }).cyl([-.12, .3, .375], [-.12, .3, .384], .22, .22, 14); f.mat(L.metal, 0xb9bcb8, { weather: 2 }); for (const i of [-1, 0, 1]) { f.box(.44, .014, .012, -.12, .3 + i * .1, .392, flat); f.box(.014, .44, .012, -.12 + i * .1, .3, .394, flat); }
  f.mat(L.metal, 0x8d8f8c, { weather: 4 }); for (const e of [-.3, .3]) f.box(.04, .04, .4, e, 0, .2, flat); f.mat(L.plain, 0xe5e2d6, { weather: 3 }).cyl([.36, .12, .1], [.36, -.7, .06], .025, .025, 5, false); f.pop();
}
const TIN = [0x9fb0b4, 0x4f7f6a, 0xa8613f, 0x5f7f9c];
const CLOTH = [0xf2f0ea, 0x3f6fa8, 0xd9483b, 0xf0c94b, 0x2c3440, 0xe79ab0, 0x5fa37a, 0x9db7d6, 0xf4f4f0, 0x7a4d8f, 0xe8772f];
/** Washing on a pole: shirts on hangers, trousers and towels, each hanging a little differently. */
export function washing(f: Kit, x0: number, x1: number, y: number, z: number, r: R, fine: boolean) {
  if (!fine) { for (let x = x0 + .2; x < x1 - .3; x += .5) { f.mat(L.clip, pick(r, CLOTH), { weather: 0, vary: .04, rough: 1.4 }); plate(f, x, x + .4, y - .55 - r() * .25, y - .06, z + r() * .05); } return; }
  f.mat(L.metal, 0xc9cccb, { metal: .7, weather: 1 }).cyl([x0, y, z], [x1, y, z], .014, .014, 5, false);
  for (let x = x0 + .2; x < x1 - .25;) {
    const c = pick(r, CLOTH), t = r(), a = (r() - .5) * .7, lean = (r() - .5) * .08; f.push(x + .22, y, z, a); f.mat(L.clip, c, { weather: 0, vary: .04, rough: 1.4 }); const wave = (u: number, v: number) => Math.sin(u * 9 + v * 3 + x * 7) * .022 * v;
    if (t < .55) { const h = .56 + r() * .14, n = 6; f.sheet(n, 2, (u, v) => { const s = (u - .5) * 2, body = .23 - .02 * v, sl = v < .34 ? Math.max(0, Math.abs(s) - .55) / .45 : 0; return [s * (body + sl * .13) , -.06 - v * h * (1 - sl * .62) - Math.abs(s) * .07 * (1 - v), wave(u, v) + lean * v]; }, { two: true }); f.mat(L.plain, 0x55606a, { weather: 0 }).tube([[-.2, -.1, 0], [0, -.02, 0], [.2, -.1, 0]], .008, 4); }
    else if (t < .8) for (const e of [-1, 1]) f.sheet(2, 2, (u, v) => [e * .085 + (u - .5) * (.17 - .04 * v), -v * .85, wave(u, v) + lean * v], { two: true });
    else f.sheet(3, 2, (u, v) => [(u - .5) * .5, -v * .62, wave(u, v) + lean * v], { two: true });
    f.pop(); x += t < .8 ? .5 + r() * .14 : .62;
  }
}
/** Balcony rail along x at the outer edge, returns to the wall at both ends. */
export function rail(k: Kit, x0: number, x1: number, y: number, z: number, back: number, h: number, c: number, fine: boolean) {
  k.mat(L.metal, c, { metal: .5, rough: .8, weather: 2, vary: .02 }); const w = x1 - x0, m = (x0 + x1) / 2; if (!fine) { plate(k, x0, x1, y + h - .03, y + h + .03, z); plate(k, x0, x1, y + h * .45, y + h * .45 + .03, z); plate(k, x0, x1, y + .05, y + .08, z); for (let i = 0; i <= 8; i++) plate(k, x0 + (w - .03) * i / 8, x0 + .03 + (w - .03) * i / 8, y, y + h, z); return; } k.box(w, .05, .05, m, y + h, z, flat); for (const x of [x0 + .025, x1 - .025]) k.box(.05, .05, z - back, x, y + h, (z + back) / 2, flat);
  k.box(w, .03, .03, m, y + .06, z, flat); const n = Math.round(w / .125); for (let i = 0; i <= n; i++) k.box(.016, h - .06, .016, x0 + .02 + (w - .04) * i / n, y + h / 2 + .03, z, flat);
  for (const x of [x0 + .025, x1 - .025]) { const q = Math.round((z - back) / .14); for (let i = 1; i < q; i++) k.box(.016, h - .06, .016, x, y + h / 2 + .03, back + (z - back) * i / q, flat); }
}
/** The welded cage many families put round a balcony: a net of bars with a hatch, a small tin roof and things kept behind it. */
export function cage(o: Site, x0: number, x1: number, y0: number, y1: number, z: number, back: number, c: number, r: R, fine: boolean) {
  const { f } = o, w = x1 - x0, h = y1 - y0, m = (x0 + x1) / 2; f.mat(L.metal, c, { metal: .35, weather: 5, vary: .03 }); if (!fine) { for (let i = 0; i <= 8; i++) { const x = x0 + (w - .03) * i / 8; plate(f, x, x + .03, y0, y1, z); } for (let j = 0; j <= 4; j++) plate(f, x0, x1, y0 + (h - .035) * j / 4, y0 + (h - .035) * j / 4 + .035, z + .01); if (r() < .6) { f.mat(L.metal, pick(r, TIN), { metal: .25, weather: 5 }); shelf(f, x0 - .08, x1 + .08, y1 + .1, z - .2, z + .55); shelf(f, x0 - .08, x1 + .08, y1 + .09, z - .2, z + .55, -1); } return; }
  const nx = Math.round(w / .14), ny = 5, t = .014;
  for (let i = 0; i <= nx; i++) f.box(t, h, t, x0 + w * i / nx, y0 + h / 2, z, flat); for (let j = 0; j <= ny; j++) f.box(w, .026, .026, m, y0 + h * j / ny, z + .012, flat);
  for (const x of [x0, x1]) { const q = Math.round((z - back) / .16); for (let i = 0; i < q; i++) f.box(t, h, t, x, y0 + h / 2, back + (z - back) * (i + .5) / q, flat); for (let j = 0; j <= ny; j++) f.box(.026, .026, z - back, x, y0 + h * j / ny, (z + back) / 2, flat); }
  { f.box(.6, .04, .04, x0 + w * .3, y0 + h * .2, z + .02, flat); f.box(.6, .04, .04, x0 + w * .3, y0 + h * .8, z + .02, flat); for (const e of [-.3, .3]) f.box(.04, h * .6, .04, x0 + w * .3 + e, y0 + h / 2, z + .02, flat); }
  if (r() < .6) { f.mat(L.metal, pick(r, TIN), { metal: .25, weather: 5 }); f.push(m, y1 + .1, z + .22, 0, .3); f.box(w + .16, .03, .75, 0, 0, 0, flat); f.pop(); }
}
/** Water tanks, lift house, aerials and what else stands on every flat roof. */
export function roofs(o: Site, w: number, d: number, y: number, zc: number, r: R, color: number, tanks: number) {
  const { k, f, lod } = o, hx = -w * .18 + r() * w * .1; skin(o.w, [hx - 3.2, zc + 2.42], [hx + 3.2, zc + 2.42], y, y + 4.4, { kind: F.blank, color, age: .5 }); block(o.w, 6.4, 4.8, hx, zc + 2.4, y, y + 4.4, { kind: F.plain, color, age: .5 }); k.mat(L.stone, 0xaaa599, { weather: 5 }).box(6.9, .22, 5.3, hx, y + 4.45, zc, flat); if (lod === 2) return;
  for (let i = 0; i < tanks; i++) { const x = w * .12 + i * 1.9, z = zc + (r() - .5) * 2; k.mat(L.metal, 0xdfe3e2, { metal: .8, rough: .5, weather: 1 }).cyl([x, y + 1.15, z - 1], [x, y + 1.15, z + 1], .62, .62, 14); f.mat(L.metal, 0x6c7072, { weather: 4 }); for (const e of [-.7, .7]) for (const s of [-.45, .45]) f.box(.06, .7, .06, x + s, y + .35, z + e, flat); }
  if (lod === 0) { f.mat(L.metal, 0x9a9c9a, { metal: .6, weather: 3 }).cyl([hx + 2, y + 4.5, zc], [hx + 2, y + 8.6, zc], .03, .02, 5); for (let i = 0; i < 5; i++) f.box(1.1 - i * .14, .02, .02, hx + 2, y + 8.4 - i * .28, zc, flat); }
}
/** Where the food carts stand before such a row, along the front. */
export const cartsAt = (kind: string, look: number, W: number): number[] => { const [n, from] = kind === 'shop block' ? [4, [0, 1, 2, 12][look % 4]] : [6, 12 + look]; return Array.from({ length: n }, (_, i) => i).filter(i => GOODS[(from + i * 3) % SHOPS.length] === 'cart').map(i => -W / 2 + (i + .5) * W / n); };
/** What is on those carts, in the same order. */
export const dishesAt = (kind: string, look: number): string[] => { const [n, from] = kind === 'shop block' ? [4, [0, 1, 2, 12][look % 4]] : [6, 12 + look]; return Array.from({ length: n }, (_, i) => (from + i * 3) % SHOPS.length).filter(g => GOODS[g] === 'cart').map(g => SELLS[g] ?? ''); };
/** Row of shops along a front from x0 to x1: windows with rooms behind, piers, boards, awnings and shutter boxes. */
export function shops(o: Site, x0: number, x1: number, z: number, h: number, n: number, r: R, pier: number, from: number) {
  const { k, f, lod } = o, s = (x1 - x0) / n, bh = 1.05; for (let i = 0; i < n; i++) skin(o.w, [x0 + i * s, z - .35], [x0 + (i + 1) * s, z - .35], .12, h - bh, { kind: F.shop, color: 0xd8d2c4, age: .2, cell: [s / 2, h - bh - .12], ao: .75, v: TRADE[(from + i * 3) % SHOPS.length] });
  k.mat(L.stone, 0x8f8a80, { weather: 4 }).box(x1 - x0, .14, .7, (x0 + x1) / 2, .07, z - .1, { b: .01 }); k.mat(L.stone, pier, { weather: 3, vary: .02 }); for (let i = 0; i <= n; i++) k.box(.5, h, .55, x0 + i * s, h / 2, z - .16, { b: .015 });
  for (let i = 0; i < n; i++) { const r = rng(from * 61 + i * 7 + 1), x = x0 + (i + .5) * s, g = (from + i * 3) % SHOPS.length, q = SHOPS[g]; board(o, q, s - .56, bh, x, h - bh / 2 - .02, z - .1); if (lod === 2) continue; f.push(x, 0, z); door({ k: f, pl: o.pl, sg: o.sg, lod: f.detail < .6 ? 0 : lod /* phones have no nearer version than this */ }, { id: SELLS[g] ?? '', goods: GOODS[g], look: { bg: q.bg } }, from * 7 + i, false); f.pop();
    if (r() < .6) { awning(f, s - .7, x, h - bh - .06, z + .02, 1.25, .42, parseInt(q.bg.slice(1), 16), 0xf2eee2); } if (lod === 0) { f.mat(L.metal, 0x2f3336, { metal: .5, weather: 1 }).box(.05, h - bh - .8, .05, x - .55, (h - bh) / 2, z - .3, flat); f.mat(L.metal, 0xc9cccb, { metal: .8, weather: 0 }).cyl([x - .42, .85, z - .3], [x - .42, 1.45, z - .3], .018, .018, 6); if (r() < .7) potPlant(f, o.pl, x0 + i * s + .55, 0, z + .32, .75 + r() * .3, pick(r, [0xb3643c, 0xd8d4c8, 0x37514a])); }
  }
}

const OFFICE = [{ a: 'Cao Ốc Hải Âu', b: 'Văn phòng cho thuê' }, { a: 'Tháp Bình Minh', b: 'Trung tâm thương mại · Văn phòng' }, { a: 'Tháp Sóng Biển', b: 'Văn phòng hạng A' }, { a: 'Cao Ốc Cánh Buồm', b: 'Văn phòng · Hội nghị' }];
/** Glass office tower: a tall lobby, floors of glass between fins, a crown that hides the machines. */
export function* office(o: Site, seed: number, W: number, D: number) {
  const r = rng(seed * 31 + 7), { k, f, lod } = o, form = seed % 3, H0 = 8.4, H = 3.9, n = 22 + Math.floor(r() * 10), top = H0 + n * H, tint = Math.floor(r() * 4), metal = pick(r, [0xb8bdc0, 0x8f979c, 0x54595d, 0xd9d6cc]), stone = pick(r, [0xb9b0a0, 0x8d8a84, 0xcfc8b8]), g: Skin = { kind: F.curtain, color: metal, v: tint, from: 2 }, name = OFFICE[seed % OFFICE.length], inset = 1.6, wb = W - 2 * inset, db = D - 2 * inset;
  // stone base with a two-storey lobby
  const lobby: Skin = { kind: F.lobby, color: 0x3b3f42 }; block(o.w, wb - 3, db - 3, 0, -inset - 1.5, .3, H0 - .5, lobby); k.mat(L.stone, stone, { weather: 2, vary: .02 }); slab(k, rounded(W - .6, D - .6, 0, -.3, .4, 1), 0, .3); k.mat(L.stone, 0x9d968a, { weather: 3 }).box(9, .15, 1.2, 0, .075, .2, { b: .01 });
  for (const [x0, z0, x1, z1] of [[-1, 0, 1, 0], [1, 0, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 0]]) for (let i = 0; i < 5; i++) { const t = i / 5, x = (x0 + (x1 - x0) * t) * (wb / 2 - .8), z = -inset - .8 + (z0 + (z1 - z0) * t) * (db - 1.6); k.mat(L.stone, stone, { weather: 2, vary: .02 }).box(1.05, H0 - .3, 1.05, x, H0 / 2, z, { b: .03 }); }
  if (form === 0) {
    const R = 5, a = rounded(wb, db, 0, -inset, R, lod === 2 ? 3 : 7), ring = rounded(wb + .5, db + .5, 0, -inset + .25, R + .25, lod === 2 ? 2 : 5); wrap(o.w, a, H0, top + 5, g); k.mat(L.metal, metal, { metal: .7, rough: .7, weather: 0, vary: 0 }); slab(k, ring, H0 - .5, H0 + .35);
    if (lod < 2) for (let i = 1; i <= n; i++) slab(k, ring, H0 + i * H - .09, H0 + i * H + .09); slab(k, rounded(wb - .4, db - .4, 0, -inset - .2, R - .2, 3), top + 1.2, top + 1.3); slab(k, ring, top + 5, top + 5.3);
  } else if (form === 1) {
    const cut = wb * .36, hi = top + 6, xl = -wb / 2, xr = wb / 2, dark: Skin = { ...g, v: 4, color: 0x33383d }; // two leaves, one taller, with a shadow gap between
    block(o.w, wb - cut - .5, db, xl + (wb - cut - .5) / 2, -inset, H0, hi, g); block(o.w, cut, db - 3, xr - cut / 2, -inset - 1.6, H0, top - H * 3, dark); k.mat(L.metal, 0x24282b, { weather: 0 }).box(.6, top - H * 3 - H0, db - 5, xr - cut - .25, (top - H * 3 + H0) / 2, -inset - db / 2, flat);
    const x0 = xl, x1 = xr - cut - .5, m = (x0 + x1) / 2; k.mat(L.stone, 0xe6e2d8, { weather: 2, vary: 0 }); for (const x of [x0 - .1, x1 + .1]) for (const z of [-inset, -inset - db]) k.box(.9, hi - H0 + 1, .9, x, (hi + H0 + 1) / 2, z, { b: .02 }); for (const z of [-inset, -inset - db]) for (const y of [H0 - .1, hi + .6]) k.box(x1 - x0 + 1, .9, .9, m, y, z, { b: .02 }); for (const x of [x0 - .1, x1 + .1]) for (const y of [H0 - .1, hi + .6]) k.box(.9, .9, db, x, y, -inset - db / 2, flat);
    if (lod < 2) { k.mat(L.metal, 0xcfd3d4, { metal: .7, rough: .7, weather: 0, vary: 0 }); const q = Math.round((x1 - x0 - 1) / 1.5); for (let i = 1; i < q; i++) for (const z of [.14, -db - .14]) k.box(.07, hi - H0 - .8, .28, x0 + .5 + (x1 - x0 - 1) * i / q, (hi + H0) / 2, -inset + z, flat); k.mat(L.metal, 0x33383d, { metal: .6, weather: 0 }); for (let i = 1; H0 + i * H < top - H * 3; i++) k.box(cut + .3, .14, .5, xr - cut / 2, H0 + i * H, -inset - 1.45, flat); }
    slab(k.mat(L.stone, 0xa9a498, { weather: 5 }), rounded(cut, db - 3, xr - cut / 2, -inset - 1.6, .2, 1), top - H * 3, top - H * 3 + .5); k.box(x1 - x0, .3, db, m, hi - 3, -inset - db / 2, flat);
  } else {
    const s: Skin = { kind: F.strip, color: pick(r, [0xd8d0c0, 0xc9bfae, 0xb7b9b8]), v: tint, age: .35, from: 2 }, step = Math.round(n * .72); block(o.w, wb, db, 0, -inset, H0, H0 + step * 3.7, s); block(o.w, wb * .7, db * .8, 0, -inset - db * .1, H0 + step * 3.7, H0 + n * 3.7, s); const y1 = H0 + step * 3.7, y2 = H0 + n * 3.7; k.mat(L.plaster, s.color, { weather: 4, vary: 0 });
    for (const [w, d, z, a, b] of [[wb, db, -inset, H0, y1], [wb * .7, db * .8, -inset - db * .1, y1, y2]]) { for (const x of [-1, 1]) for (const e of [0, 1]) k.box(1.7, b - a + 1.1, 1.7, x * (w / 2 - .6), (a + b + 1.1) / 2, z - .6 - e * (d - 1.2), { b: .03 }); for (const e of [0, 1]) { k.box(w, 1.1, .3, 0, b + .55, z - .15 - e * (d - .3), flat); if (lod < 2) { const q = 4; for (let i = 1; i < q; i++) k.box(.7, b - a, .5, -w / 2 + w * i / q, (a + b) / 2, z + (e ? -d - .1 : .1), flat); } } k.box(.3, 1.1, d, -w / 2 + .15, b + .55, z - d / 2, flat); k.box(.3, 1.1, d, w / 2 - .15, b + .55, z - d / 2, flat); k.box(w - .2, .2, d - .2, 0, b, z - d / 2, flat); }
    roofs(o, wb * .7, db * .8, y2, -D / 2, r, s.color, 0);
  }
  yield; if (form < 2) o.roof = form ? top + 7.1 : top + 5.3; // canopy over the door, name over the canopy
  k.mat(L.metal, 0x4a4f53, { metal: .6, weather: 1 }).box(9.4, .32, 4.6, 0, 4.7, .3, { b: .02 }); k.mat(L.plain, 0xfff1cf, { weather: 0, glow: .5 }).box(8.6, .03, 3.8, 0, 4.53, .3, flat); if (lod < 2) { f.mat(L.metal, 0xb8bdc0, { metal: .8, weather: 0 }); for (const x of [-4.2, 4.2]) f.cyl([x, .15, 2.2], [x, 4.6, 2.2], .13, .13, 12, false); }
  if (lod < 2) { k.mat(L.metal, 0x23272a, { metal: .4, weather: 0 }).box(7.4, 1.05, .2, 0, 5.38, 2.3, { b: .02 }); o.sg.face(k, 7.2, .95, 0, 5.38, 2.41, name.a, name.b, { bg: '#1c2226', ink: '#f2ead6', sub: '#cdbf9c' }); }
  if (lod === 0) for (const x of [-6.2, 6.2, -9, 9]) potPlant(f, o.pl, x, .3, -.9, 1.7, 0xd6d2c6, x % 2 ? 1 : 3);
}

const FLATS = [['Chung Cư Hoa Phượng', 'Lô A'], ['Chung Cư Sen Hồng', 'Lô B'], ['Chung Cư Ánh Dương', 'Lô C'], ['Chung Cư Gió Biển', 'Lô A']];
/** Chung cư: shops below, homes above. Deep balconies in columns between plain piers; every family keeps theirs its own way. */
export function* flats(o: Site, seed: number, W: number, D: number) {
  const r = rng(seed * 53 + 11), { k, f, lod } = o, H0 = 4.6, H = 3.2, n = 17 + Math.floor(r() * 8), base = H0 + 3.6, top = base + n * H, [wall, deep, trim] = [[0xf1efe8, 0xb06450, 0xf8f6ef], [0xc3d2da, 0x4f7890, 0xf4f5f2], [0xeccf92, 0x8a5f40, 0xf8f3e4], [0xe2b9a4, 0x6b4a48, 0xf7efe8]][seed % 4], rec = 1.35, zf = -1.6, age = .45 + r() * .4;
  // bays: windows stand forward, balconies lie back; mirrored about the middle
  const half: ('w' | 'b')[] = pick(r, [['w', 'b', 'w', 'b'], ['b', 'w', 'b', 'w'], ['b', 'w', 'b', 'b']] as ('w' | 'b')[][]), bays = [...half, ...[...half].reverse()], bw = W / bays.length, plain: Skin = { kind: F.plain, color: wall, age };
  const face = (sg: 1 | -1) => { o.w.push(0, 0, sg > 0 ? 0 : -D, sg > 0 ? 0 : Math.PI); k.pushM(o.w.m); f.pushM(o.w.m);
    bays.forEach((b, i) => { const x = -W / 2 + (i + .5) * bw, a: P2 = [x - bw / 2, zf], c: P2 = [x + bw / 2, zf]; if (b === 'w') { const col = i === 0 || i === bays.length - 1 ? deep : wall; skin(o.w, a, c, base, top, { kind: F.flat, color: col, age, v: 0, cell: [bw, H] }); return; }
      const z = zf - rec; skin(o.w, [a[0], z], [c[0], z], base, top, { kind: F.loggia, color: wall, age: age * .7, cell: [bw, H], ao: .62 }); if (bays[i - 1] !== 'b') skin(o.w, a, [a[0], z], base, top, { ...plain, ao: .7 }); if (bays[i + 1] !== 'b') skin(o.w, [c[0], z], c, base, top, { ...plain, ao: .7 }); else { k.mat(L.plaster, wall, { weather: 4, vary: 0 }).box(.16, top - base, rec, c[0], (top + base) / 2, zf - rec / 2, flat); }
      for (let j = 0; j < n; j++) { const r = rng(seed * 977 + i * 131 + j * 7 + (sg > 0 ? 0 : 5e4)), y = base + j * H, x0 = a[0] + .06, x1 = c[0] - .06, near = lod === 0 && j < 6 && sg > 0, seen = lod === 0 && j < 12 && sg > 0, out = zf + .12; k.mat(L.plaster, 0xdfe1f4, { weather: 2, vary: .01 }); if (seen) k.box(bw - .02, .16, rec + .24, x, y, zf - rec / 2 + .1, flat); else { shelf(k, x0, x1, y + .08, z, out); if (lod < 2 || j < 8) shelf(k, x0, x1, y - .08, z, out, -1); }
        const solid = (i + (half.length === 4 && i > 3 ? 1 : 0)) % 2 === 0, ph = solid ? .92 : .22; k.mat(L.plaster, solid ? deep : trim, { weather: 4, vary: .02 }); if (seen) k.box(bw - .1, ph + .16, .11, x, y + ph / 2, out, near ? { b: .012 } : flat); else { plate(k, x0, x1, y - .08, y + ph, out + .055); if (lod < 2) shelf(k, x0, x1, y + ph, out - .055, out + .055); } if (lod === 2) continue; if (!solid) rail(k, x0, x1, y + ph, out, zf, .72, 0x4b5052, near);
        const u = r(); if (sg < 0) { if (u < .5) cooler(o, x + bw * .28, y + .1, z + .02, false); continue; }
        if (u < .34) cage(o, x0 + .04, x1 - .04, y + ph + (solid ? .08 : .1), y + H - .3, out + .02, zf - .2, pick(r, [0xd8d6cc, 0x7f8c8f, 0x8fa9a0, 0x5c6a70]), r, near); else if (u < .72 && lod === 0) washing(f, x0 + .15, x1 - .3, y + 2.35, zf - .28, r, near); else if (u < .72) washing(f, x0 + .15, x1 - .3, y + 2.35, zf - .28, r, false);
        if (r() < .55 && lod === 0) { if (r() < .5) cooler(o, x1 - .55, y + 2.05, z + .02, near); else cooler(o, x1 - .55, y + ph + .1, out - .05, near); }
        if (near && r() < .5) for (let q = 0; q < 2; q++) if (r() < .7) potPlant(f, o.pl, x0 + .35 + q * .42, y + ph + (solid ? -.35 : .02), out - .22, .55, pick(r, [0xb3643c, 0x4d7fa0, 0xe6e1d2]), 1 + Math.floor(r() * 3));
      } });
    // floor lines on the plain bays keep the scale readable from afar
    if (lod < 2) { k.mat(L.plaster, trim, { weather: 4, vary: 0 }); bays.forEach((b, i) => { if (b === 'w') for (let j = 0; j <= n; j++) plate(k, -W / 2 + i * bw, -W / 2 + (i + 1) * bw, base + j * H - .05, base + j * H + .05, zf + .03); }); if (lod === 0 && sg > 0) bays.forEach((b, i) => { if (b === 'w') for (let j = 0; j < n; j++) { const r = rng(seed * 331 + i * 131 + j * 7), x = -W / 2 + (i + .5) * bw, y = base + j * H; k.mat(L.plaster, trim, { weather: 4, vary: 0 }).box(bw * .66, .09, .5, x, y + 2.68, zf + .24, flat).box(bw * .64, .06, .14, x, y + .86, zf + .06, flat); if (r() < .45) cooler(o, x + (r() < .5 ? -1 : 1) * .3, y + .12, zf, j < 6); } }); }
    o.w.pop(); k.pop(); f.pop(); };
  face(1); yield; face(-1); yield; const L4 = (D + 2 * zf) / 4; for (const s of [-1, 1]) for (const [p, q, c] of [[0, 2, wall], [2, 3, deep], [3, 4, wall]]) { const a: P2 = [s * W / 2, zf - p * L4], b: P2 = [s * W / 2, zf - q * L4], end: Skin = c === deep ? { kind: F.flat, color: c, age, v: 4, cell: [L4, H] } : { kind: F.blank, color: c, age, from: 1, cell: [L4, H] }; if (s > 0) skin(o.w, a, b, base, top, end); else skin(o.w, b, a, base, top, end); }
  // two floors of shops, wider than the tower
  shops(o, -W / 2, W / 2, 0, H0, 6, r, 0x9c9284, 12 + seed); const pod: Skin = { kind: F.strip, color: trim, age: .4, v: 0, cell: [1.7, 3.2] }; skin(o.w, [-W / 2, 0], [W / 2, 0], H0, base - .4, pod); for (const s of [-1, 1]) { const a: P2 = [s * W / 2, 0], b: P2 = [s * W / 2, -D]; if (s > 0) skin(o.w, a, b, 0, base - .4, plain); else skin(o.w, b, a, 0, base - .4, plain); } skin(o.w, [W / 2, -D], [-W / 2, -D], 0, base - .4, { kind: F.blank, color: wall, age });
  k.mat(L.plaster, trim, { weather: 4, vary: 0 }).box(W + .3, .5, D + .3, 0, base - .2, -D / 2, flat); for (const e of [0, 1]) k.box(W, .35, .25, 0, H0 + .05, .02 - e * D, flat);
  o.roof = top + .4; // crown
  k.box(W + .5, .5, D - 2.4, 0, top + .15, -D / 2, flat); k.mat(L.plaster, wall, { weather: 5, vary: 0 }); for (const e of [0, 1]) k.box(W, 1.1, .2, 0, top + .9, zf + .1 - e * (D - 3.2) - e * .2, flat); for (const e of [-1, 1]) k.box(.2, 1.1, D - 3.2, e * (W / 2 - .1), top + .9, -D / 2, flat); roofs(o, W, D, top + .4, -D / 2, r, wall, 4);
  if (lod < 2) { const q = FLATS[seed % FLATS.length]; k.mat(L.metal, 0x2f3437, { weather: 1 }).box(10.4, 1.75, .2, 0, top + 1.6, zf + .3, flat); o.sg.face(k, 10.2, 1.6, 0, top + 1.6, zf + .41, q[0], q[1], { bg: '#f4efe2', ink: '#8c2f22', sub: '#3f4a4c' }); }
}

/** Mixed block of 6 to 9 floors on a corner of the shopping streets: shops, then classes and clinics with their boards, then homes. */
export function* shopBlock(o: Site, seed: number, W: number, D: number) {
  const r = rng(seed * 71 + 5), { k, f, lod } = o, H0 = 4.4, H = 3.5, n = 5 + Math.floor(r() * 4), top = H0 + n * H, wall = [0xeceae4, 0xe5cf98, 0xd3dfe2, 0xe8c4ac][seed % 4], acc = [0x35606b, 0x9a4b36, 0x39424a, 0x55624a][seed % 4], bays = 3, bw = W / bays, age = .5 + r() * .4; shops(o, -W / 2, W / 2, 0, H0, 4, r, 0x7f7a72, [0, 1, 2, 12][seed % 4]);
  const ang: Skin = { kind: F.strip, color: wall, age, v: 1, cell: [1.4, H] }, homes: Skin = { kind: F.loggia, color: wall, age, cell: [bw / 2, H], ao: .7 }, mid = Math.min(3, n - 2), y1 = H0 + mid * H;
  skin(o.w, [-W / 2, 0], [W / 2, 0], H0, y1, ang); skin(o.w, [-W / 2, -1.2], [W / 2, -1.2], y1, top, homes); for (const s of [-1, 1]) { const z = 0, a: P2 = [s * W / 2, z], b: P2 = [s * W / 2, -D], q: Skin = { kind: F.flat, color: wall, age, cell: [D / 4, H] }; if (s > 0) { skin(o.w, a, b, H0, top, q); skin(o.w, a, b, 0, H0, { ...q, kind: F.plain }); } else { skin(o.w, b, a, H0, top, q); skin(o.w, b, a, 0, H0, { ...q, kind: F.plain }); } } skin(o.w, [W / 2, -D], [-W / 2, -D], 0, top, { kind: F.blank, color: wall, age });
  k.mat(L.plaster, WHITE, { weather: 4, vary: 0 }); for (let i = 0; i <= n; i++) k.box(W + .1, .24, i >= mid ? 1.7 : .5, 0, H0 + i * H, i >= mid ? -.55 : .02, flat); k.mat(L.plaster, acc, { weather: 4, vary: .01 }); for (let i = 0; i <= bays; i++) k.box(.55, top - H0 + 1.2, 1.5, -W / 2 + .27 + (W - .55) * i / bays, (top + H0 + 1.2) / 2, -.55, lod === 0 ? { b: .02 } : flat);
  yield; o.roof = top + .12; // boards in rows on the lower floors, each firm its own size
  const deck = [...UPPER].sort(() => r() - .5); let q = 0; for (let i = 0; i < mid; i++) for (let j = 0; j < bays; j++) { if (r() < .18) continue; const s = deck[q++ % deck.length], x = -W / 2 + bw * (j + .5), wide = bw - 1 - r() * .8; board(o, s, wide, .95 + r() * .25, x + (r() - .5) * .3, H0 + i * H + .62, .06); }
  flag(o, SHOPS[(seed + 6) % SHOPS.length], .95, 3.4, -W / 2 + .3, H0 + 3, .2); flag(o, UPPER[(seed + 3) % UPPER.length], 1, 4.2, W / 2 - .3, H0 + 4.4, .2);
  for (let i = mid; i < n; i++) for (let j = 0; j < bays * 2; j++) { const r = rng(seed * 577 + i * 131 + j * 7), x0 = -W / 2 + .3 + (W - .6) * j / (bays * 2) + (j % 2 ? .02 : .28), x1 = -W / 2 + .3 + (W - .6) * (j + 1) / (bays * 2) - (j % 2 ? .28 : .02), y = H0 + i * H + .12; if (lod === 2) { k.mat(L.metal, 0x5a6164, { weather: 3 }).box(x1 - x0, .95, .04, (x0 + x1) / 2, y + .5, .22, flat); continue; }
    const u = r(); if (j % 2) k.mat(L.plaster, WHITE, { weather: 4, vary: 0 }).box(.12, H - .3, 1.2, x0 - .06, y + (H - .3) / 2, -.6, flat); if (u < .42) cage(o, x0, x1, y, y + H - .75, .24, -1.1, pick(r, [0xd8d6cc, 0x7f8c8f, 0x4f6a72]), r, lod === 0); else { rail(k, x0, x1, y, .22, -1.1, 1, pick(r, [0x3a4144, 0xd9d6cc, 0x6b3a2a]), lod === 0); if (lod === 0 && u < .8) washing(f, x0 + .15, x1 - .2, y + 2.3, -.25, r, true); }
    if (lod === 0) { if (r() < .6) cooler(o, x1 - .5, y + 2.3, -1.18); if (r() < .6) for (let g = 0; g < 2; g++) potPlant(f, o.pl, x0 + .35 + g * .45, y, -.05, .7, pick(r, [0xb3643c, 0x4d7fa0, 0xe6e1d2])); } }
  if (lod === 0) for (let i = 0; i < mid; i++) for (let j = 0; j < 4; j++) if ((i * 7 + j * 3 + seed) % 10 < 7) cooler(o, -W / 2 + 1.6 + j * 5.4 + ((i * 5 + j * 3) % 7) / 7, H0 + i * H + 1.35, .02);
  k.mat(L.plaster, wall, { weather: 5, vary: 0 }); k.box(W, 1.2, .2, 0, top + .6, -.1, flat).box(W, 1.2, .2, 0, top + .6, -D + .1, flat); for (const e of [-1, 1]) k.box(.2, 1.2, D, e * (W / 2 - .1), top + .6, -D / 2, flat); k.mat(L.stone, 0xb4aea0, { weather: 5 }).box(W - .3, .12, D - .3, 0, top + .06, -D / 2, flat);
  k.mat(L.metal, pick(r, [0x4f7f9c, 0x9c4f3a, 0x5f8a6a]), { metal: .25, weather: 4 }); k.push(W * .2, top + 3.1, -D * .45, 0, .08); k.box(W * .5, .06, D * .5, 0, 0, 0, flat); k.pop(); f.mat(L.metal, 0x7c8082, { weather: 3 }); if (lod < 2) for (const a of [-1, 1]) for (const b of [-1, 1]) f.box(.09, 3, .09, W * .2 + a * W * .23, top + 1.55, -D * .45 + b * D * .22, flat); roofs(o, W, D, top + .1, -D * .62, r, wall, 2);
}
