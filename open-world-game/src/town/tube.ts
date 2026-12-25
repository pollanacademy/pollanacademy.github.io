/**
 * Nhà ống: narrow tube houses, one family upstairs and usually a shop below. A plot of the old town is cut into two of
 * them. The ground floor keeps the covered walk and the pillars of the arcade it replaces, so nothing solid moves.
 */
import { ARCADE, bays, type Building, type Trade } from '../core/town.ts';
import { L } from '../world/bake.ts';
import type { Kit } from '../world/kit.ts';
import { wall, windowUnit, type Hole } from '../world/joinery.ts';
import { potPlant } from './bits.ts';
import { aircon, room, type Out } from './house.ts';
import type { Look } from './signs.ts';

/** How a house is built. The old town and the tube houses stand; the other two wait for their part of the map. */
export type Kind = 'old town' | 'nhà ống' | 'city block' | 'country house';
export interface Unit {
  /** Edges on the plot, measured from its middle. */ x0: number; x1: number; floors: number; trade: Trade;
  wall: number; trim: number; /** Glazed tiles up the front instead of paint. */ tiled?: number;
  /** One letter per upper floor: b balcony, l loggia with washing, w flush window with a breeze-block panel. */ up: string;
  /** Glass doors in aluminium frames, or open to the walk. */ glass?: boolean; tin: number; rail: number; roof: 'tank' | 'room' | 'tin';
  sign?: [string, string, Look];
}
const print = (bg: string, band: string, ink = '#ffffff', sub = '#ffffff', mark = false): Look => ({ bg, ink, sub, band, mark });
const WHITE = 0xf3f1ea, STEEL = 0xc9cdcc, GREY = 0xaaa598, DARK = 0x3a3f42, PI = Math.PI;
/** Plots of the old town that are tube houses now. The name parcels are sent to stays on its plot. */
export const TUBES: Record<string, Unit[]> = {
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
    { x0: -0.55, x1: 4, floors: 4, trade: 'noodles', wall: 0xf4e7bd, trim: 0xb98a5a, tiled: 0xc79a78, up: 'bbl', tin: 0x3f6b8a, rail: DARK, roof: 'room', sign: ['CƠM NHÀ', 'CƠM TẤM · Sườn bì chả · Canh chua', print('#12713f', '#f2c022', '#ffffff', '#12402a')] },
  ],
};
export const kindOf = (id: string): Kind => TUBES[id] ? 'nhà ống' : 'old town';

const H0 = 3.6, H1 = 3.2, DEEP = 1.05, T = 0.12, flat = { b: 0 };
/** Wavy tin sheet, falling `drop` over `out` metres towards +Z. */
export function tin(k: Kit, w: number, x: number, y: number, z: number, out: number, drop: number, c: number) {
  const n = Math.max(4, Math.round(w / (k.far ? 0.5 : k.detail > 0.9 ? 0.09 : 0.14))); k.mat(L.metal, c, { metal: 0.25, weather: 5, vary: 0.02 }).sheet(n, 1, (u, v) => [x + (u - 0.5) * w, y - drop * v + (k.far ? 0 : (Math.round(u * n) % 2) * 0.03), z + out * v], { two: true, flip: true });
}
/** Welded steel railing: 0 uprights, 1 long rails, 2 crossed bars. */
function rail(k: Kit, x0: number, x1: number, y: number, z: number, c: number, kind: number) {
  k.mat(L.metal, c, { metal: 0.5, rough: 0.8, weather: 1, vary: 0.02 }); const w = x1 - x0, m = (x0 + x1) / 2; k.box(w, 0.045, 0.045, m, y + 0.98, z, flat);
  if (k.far) { k.box(w, 0.02, 0.02, m, y + 0.5, z, flat); return; }
  if (kind === 1) { for (let i = 0; i < 5; i++) k.box(w, 0.022, 0.022, m, y + 0.14 + i * 0.17, z, flat); for (let i = 0; i <= 3; i++) k.box(0.035, 0.96, 0.035, x0 + 0.02 + ((w - 0.04) * i) / 3, y + 0.49, z, flat); return; }
  k.box(w, 0.025, 0.025, m, y + 0.1, z, flat); const n = Math.round(w / (kind ? 0.3 : 0.13)), s = w / n; for (let i = 0; i <= n; i++) k.box(kind ? 0.02 : 0.016, 0.88, 0.016, x0 + s * i, y + 0.54, z, flat);
  if (kind) for (let i = 0; i < n; i++) for (const e of [-1, 1]) k.beam([x0 + s * (i + 0.5 - e * 0.5), y + 0.12, z], [x0 + s * (i + 0.5 + e * 0.5), y + 0.95, z], 0.012, 0.012, flat);
}
/** Clothes on hangers and towels over a line. */
function wash(k: Kit, x0: number, x1: number, y: number, z: number, r: () => number) {
  const C = [0xf4f1e8, 0xd9604f, 0x3b7fa0, 0xe9c25a, 0x7fae8a, 0xe9a8b0, 0x40566f, 0xc9a0c4]; k.mat(L.metal, 0xb9bdbb, { metal: 0.6, weather: 1 }).cyl([x0, y, z], [x1, y, z], 0.011, 0.011, 5, false);
  for (let x = x0 + 0.24; x < x1 - 0.18;) {
    const tee = r() < 0.6, w = tee ? 0.42 : 0.3 + r() * 0.25, h = tee ? 0.58 : 0.45 + r() * 0.4, p = r() * 9; k.mat(L.plain, C[Math.floor(r() * 8)], { weather: 0, vary: 0.04 }).sheet(4, 3, (u, v) => [x + (u - 0.5) * w * (tee ? 0.78 + 0.1 * v : 1), y - 0.03 - v * h - (tee ? 0.1 * Math.abs(u - 0.5) : 0), z + 0.03 * Math.sin(u * 7 + p) * (0.3 + v)], { two: true });
    if (tee) for (const s of [-1, 1]) k.sheet(1, 2, (u, v) => [x + s * (w * 0.36 + v * 0.14), y - 0.06 - v * 0.13 - u * 0.17, z + 0.02 * Math.sin(p + v)], { two: true }); x += w + 0.07 + r() * 0.12;
  }
}
/** Red floor altar of the shop god, its two little lamps always on. */
function altar(k: Kit, x: number, z: number) {
  k.push(x, 0, z); k.mat(L.wood, 0xa3231c, { weather: 0, glow: 0.14 }); for (const y of [0.03, 0.5]) k.box(0.46, 0.05, 0.36, 0, y, 0, flat); for (const s of [-1, 1]) k.box(0.04, 0.46, 0.36, s * 0.21, 0.27, 0, flat); k.box(0.42, 0.46, 0.02, 0, 0.27, -0.16, flat); k.mat(L.plain, 0xe9b53a, { weather: 0, glow: 0.25 }).box(0.5, 0.09, 0.02, 0, 0.54, 0.18, flat);
  for (const s of [-1, 1]) { k.mat(L.plain, 0xff5a30, { weather: 0, glow: 0.85 }).lathe([[0.001, 0.06], [0.02, 0.08], [0.018, 0.13], [0.001, 0.17]], 6, s * 0.14, 0.02, 0.1); k.mat(L.plain, 0xf0d7b8, { weather: 0, glow: 0.2 }).lathe([[0.05, 0.05], [0.055, 0.14], [0.03, 0.22], [0.001, 0.24]], 8, s * 0.07, 0.01, -0.04); } k.pop();
}

function ground(o: Out, u: Unit, r: () => number) {
  const { k, f, gl } = o, w = u.x1 - u.x0 - T * 2, hh = 2.78; k.push(0, 0, -ARCADE); f.push(0, 0, -ARCADE);
  room(o, u.trade, w, hh, 2.5, r); altar(f, -w / 2 + 0.32, -0.36 - r() * 0.3);
  k.mat(L.plain, u.wall, { weather: 3, vary: 0 }); wall(k, -w / 2, hh, w / 2, H0 - 0.12, [], 0, 1.4);
  // box of the rolling shutter, its last slats still hanging down, and a folding gate pushed to both sides
  k.mat(L.metal, 0xb4b9b7, { metal: 0.4, weather: 3, vary: 0.02 }).box(w, 0.36, 0.3, 0, hh + 0.06, 0.16, { b: 0.02 }); k.mat(L.louvre, 0xc3c8c6, { weather: 2, vary: 0 }).box(w - 0.08, 0.34, 0.03, 0, hh - 0.26, 0.1, { g: 'x', uv: 'local', b: 0 });
  k.mat(L.metal, 0x8f9593, { metal: 0.5, weather: 2 }); for (const s of [-1, 1]) k.box(0.06, hh, 0.09, s * (w / 2 - 0.03), hh / 2, 0.1, flat); k.box(w - 0.08, 0.05, 0.05, 0, hh - 0.44, 0.1, flat);
  k.mat(L.metal, 0x5f7f8c, { metal: 0.35, weather: 2, vary: 0.03 }); if (!k.far) for (const s of [-1, 1]) for (let i = 0; i < 7; i++) k.box(0.022, 2.25, 0.03, s * (w / 2 - 0.08 - i * 0.045), 1.13, 0.2 + (i % 2) * 0.035, flat);
  if (u.glass) {
    const h = 2.3, n = w > 3.4 ? 4 : 3, s = w / n, a = -w / 2, c = w / 2 - s; k.mat(L.plain, 0xd8dcdb, { rough: 0.7, weather: 0, vary: 0 }); for (let i = 0; i <= n; i++) k.box(0.05, h, 0.05, a + s * i, h / 2, -0.04, flat); for (const y of [0.04, h - 0.03]) k.box(w, 0.07, 0.05, 0, y, -0.04, flat);
    gl.m.copy(k.m); gl.quad(gl.v(a, 0.06, -0.04, 0, 0, 1, 0, 0), gl.v(c, 0.06, -0.04, 0, 0, 1, 1, 0), gl.v(c, h, -0.04, 0, 0, 1, 1, 1), gl.v(a, h, -0.04, 0, 0, 1, 0, 1));
  }
  k.pop(); f.pop();
}
function storey(o: Out, b: Building, u: Unit, i: number, r: () => number) {
  const { k, f, pl } = o, t = u.up[i], w = u.x1 - u.x0 - T * 2, y0 = H0 + i * H1, y1 = y0 + H1, flush = t === 'w', ceil = y1 - 0.14;
  k.mat(L.plain, u.trim, { weather: 4, vary: 0.01 }); k.box(w + T * 2, 0.22, flush ? 0.3 : DEEP + 0.32, 0, y0 - 0.02, flush ? 0 : (0.22 - DEEP) / 2 + 0.05, { b: 0.012 });
  if (!flush) { k.mat(L.plain, WHITE, { weather: 2, vary: 0 }); k.quad(k.v(-w / 2, ceil, -DEEP, 0, -1, 0, 0, 0, 0.6), k.v(w / 2, ceil, -DEEP, 0, -1, 0, 1, 0, 0.6), k.v(w / 2, ceil, 0.1, 0, -1, 0, 1, 1), k.v(-w / 2, ceil, 0.1, 0, -1, 0, 0, 1)); }
  // the door or window stands to one side, `q` is the middle of what is left beside it
  const e = (i + b.seed) % 2 ? 1 : -1, dw = Math.min(1.7, w * 0.5), dx = e * (w / 2 - dw / 2 - 0.22), rest = w - dw - 0.34, q = -e * (w / 2 - rest / 2 - 0.06), g: Hole = { x0: dx - dw / 2, y0: y0 + (flush ? 0.95 : 0.12), x1: dx + dw / 2, y1: y0 + 2.45 };
  k.push(0, 0, flush ? -0.06 : -DEEP); f.m.copy(k.m); k.mat(L.plain, u.wall, { weather: 3, vary: 0 }); wall(k, -w / 2, y0, w / 2, y1, [g], 0.12, k.far ? 3 : 0.8, (_x, y) => flush ? 1 : 0.5 + 0.5 * Math.min(1, (y1 - y) / 1.8));
  k.push(dx, g.y0, 0); o.gl.m.copy(k.m); windowUnit(k, o.gl, dw, g.y1 - g.y0, { rows: flush ? 1 : 2, lights: dw > 1.5 ? 3 : 2, frame: [0xe8ebea, 0x4a5052, 0x7a5a42][b.seed % 3], curtain: [0xe9dfca, 0xb9cbd6, 0xd9b8a0, 0xc9d3b0][Math.floor(r() * 4)], glow: 0.18, sill: false }); k.pop();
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
  const C = [0xb5643c, 0xf0eee6, 0x4f7a86, 0xd9cbb0]; for (let x = -w / 2 + 0.24, j = 0; x < w / 2 - 0.1; x += 0.5 + r() * 0.75, j++) if (t === 'b' || j % 2) potPlant(f, pl, x, y0 + 0.1, -0.12, 0.5 + r() * 0.25, C[Math.floor(r() * 4)], [2, 1, 3, 1][Math.floor(r() * 4)]);
}
function roof(o: Out, b: Building, u: Unit, r: () => number) {
  const { k, f, pl } = o, w = u.x1 - u.x0, D = b.d, y = H0 + H1 * (u.floors - 1);
  k.mat(L.stone, 0xb9b4a8, { weather: 7, vary: 0.02 }).box(w - 0.02, 0.16, D, 0, y, -D / 2, { b: 0, uv: 'local' }); k.mat(L.plain, u.wall, { weather: 4, vary: 0 }).box(w, 0.62, 0.12, 0, y + 0.35, 0.04, { b: 0.01, uv: 'local' }); k.mat(L.plain, u.trim, { weather: 4 }); k.box(w + 0.1, 0.09, 0.26, 0, y + 0.69, 0.06, { b: 0.012 }); k.box(w + 0.08, 0.16, 0.2, 0, y - 0.02, 0.09, { b: 0.012 });
  k.mat(L.plaster, GREY, { weather: 7, vary: 0.02 }).box(w, 0.7, 0.12, 0, y + 0.35, -D + 0.06, flat); rail(k, -w / 2 + 0.05, w / 2 - 0.05, y + 0.02, 0.06, u.rail, 1);
  /** Steel water tank lying on its stand. */
  const tank = (x: number, z: number, h: number) => {
    k.mat(L.metal, 0x6f7672, { weather: 4 }); for (const e of [-1, 1]) { for (const q of [-1, 1]) k.box(0.05, h, 0.05, x + e * 0.5, y + h / 2, z + q * 0.32, flat); k.box(1.1, 0.05, 0.05, x, y + h, z + e * 0.32, flat); }
    k.push(x - 0.72, y + h + 0.5, z, 0, 0, -PI / 2); k.mat(L.metal, 0xdfe3e2, { metal: 0.85, rough: 0.5, weather: 1, vary: 0.02 }).lathe([[0.001, 0], [0.3, 0.02], [0.46, 0.12], [0.47, 0.35], [0.485, 0.36], [0.485, 0.4], [0.47, 0.41], [0.47, 1.03], [0.485, 1.04], [0.485, 1.08], [0.47, 1.09], [0.46, 1.32], [0.3, 1.42], [0.001, 1.44]], k.far ? 10 : 18); k.pop();
  };
  if (u.roof === 'room') { // the stair comes out in a hut of its own
    const d = 3.4, h = 2.5, rw = w * 0.62, x = -(w - rw) / 2 + T; k.mat(L.plaster, GREY, { weather: 6, vary: 0.02 }); for (const e of [-1, 1]) k.box(0.1, h, d, x + e * (rw / 2 - 0.05), y + h / 2, -3.2 - d / 2, { b: 0, uv: 'local' }); k.box(rw, h, 0.1, x, y + h / 2, -3.2 - d, { b: 0, uv: 'local' });
    k.mat(L.plain, u.wall, { weather: 5, vary: 0 }).box(rw, h, 0.1, x, y + h / 2, -3.2, { b: 0, uv: 'local' }); k.mat(L.plain, 0x5a6a70, { weather: 2 }).box(0.85, 2.0, 0.04, x + 0.2, y + 1.05, -3.13, flat); tin(k, rw + 0.5, x, y + h + 0.3, -3.5 - d, d + 1.0, 0.3, u.tin); tank(w / 2 - 1.0, -7.6, 0.4);
  } else if (u.roof === 'tin') { // washing dries under a tin roof on posts
    k.mat(L.metal, 0x7f8784, { metal: 0.4, weather: 3 }); for (const e of [-1, 1]) for (const [z, h] of [[-0.6, 2.2], [-3.6, 2.6]]) k.box(0.06, h, 0.06, e * (w / 2 - 0.15), y + h / 2, z, flat); tin(k, w + 0.1, 0, y + 2.75, -4.1, 4.1, 0.62, u.tin); wash(f, -w / 2 + 0.2, w / 2 - 0.2, y + 1.95, -1.6, r); tank(0, -6.6, 0.9);
  } else { tank(-w / 2 + 1.0, -2.4, 0.5); k.mat(L.plain, 0x2f6fb0, { weather: 2, rough: 0.7 }).lathe([[0.001, 0], [0.42, 0], [0.45, 0.1], [0.45, 0.95], [0.34, 1.08], [0.14, 1.12], [0.14, 1.18], [0.001, 1.18]], k.far ? 8 : 14, w / 2 - 0.7, y + 0.08, -5.6); }
  if (k.far) return;
  { const x = w / 2 - 0.3, z = -4.8, h = y + 3.1; f.mat(L.metal, 0xb9bdbb, { metal: 0.5, weather: 1 }).cyl([x, y, z], [x, h, z], 0.016, 0.014, 5, false); f.box(1, 0.014, 0.014, x, h - 0.1, z, flat); for (let i = -3; i <= 3; i++) f.box(0.01, 0.01, 0.5 - Math.abs(i) * 0.05, x + i * 0.15, h - 0.1, z, flat); }
  for (let x = -w / 2 + 0.4; x < w / 2 - 0.2; x += 0.8 + r() * 0.5) potPlant(f, pl, x, y + 0.08, -0.32, 0.7 + r() * 0.3, 0xb5643c, Math.floor(r() * 3) + 1);
}
export function tubes(o: Out, b: Building, units: Unit[], r: () => number) {
  const { k, f, sg } = o, W = b.w, D = b.d, A = ARCADE, c0 = H0 - 0.12;
  // the covered walk they share, on the pillars of the plot
  k.mat(L.flags, 0xe9dcc8, { weather: 2, vary: 0 }); k.quad(k.v(-W / 2, 0.015, 0, 0, 1, 0, 0, 0), k.v(W / 2, 0.015, 0, 0, 1, 0, W, 0), k.v(W / 2, 0.015, -A, 0, 1, 0, W, A, 0.55), k.v(-W / 2, 0.015, -A, 0, 1, 0, 0, A, 0.55));
  k.mat(L.plain, WHITE, { weather: 2, vary: 0 }); k.quad(k.v(-W / 2, c0, -A, 0, -1, 0, 0, 0, 0.55), k.v(W / 2, c0, -A, 0, -1, 0, W, 0, 0.55), k.v(W / 2, c0, 0, 0, -1, 0, W, 2, 0.8), k.v(-W / 2, c0, 0, 0, -1, 0, 0, 2, 0.8));
  for (const p of bays(b)) { const c = Math.max(-W / 2 + 0.22, Math.min(W / 2 - 0.22, p)), u = units.find(q => c <= q.x1) ?? units[0]; k.mat(L.plain, u.tiled ?? u.trim, { weather: 4, vary: 0.02 }).box(0.42, H0 - 0.1, 0.4, c, (H0 - 0.1) / 2, -0.22, { b: 0.012 }); k.mat(L.stone, 0x8f8a80, { weather: 5 }).box(0.46, 0.62, 0.44, c, 0.31, -0.22, { b: 0.012 }); }
  for (const u of units) {
    const cx = (u.x0 + u.x1) / 2, w = u.x1 - u.x0, top = H0 + H1 * (u.floors - 1), long = { b: 0, uv: 'local', g: 'z' } as const; k.push(cx, 0, 0); f.push(cx, 0, 0);
    // bare rendered side walls; only their front edge is painted
    for (const s of [-1, 1]) {
      const x = s * (w / 2 - T / 2), z0 = Math.abs(cx + (s * w) / 2) > W / 2 - 0.01 ? 0 : -A; k.mat(L.plaster, GREY, { weather: 7, vary: 0.02 }); k.box(T, H0, D + z0, x, H0 / 2, (z0 - D) / 2, long); k.box(T, top - H0 + 0.66, D - DEEP, x, (H0 + top + 0.66) / 2, -(D + DEEP) / 2, long);
      k.mat(L.plain, u.wall, { weather: 4, vary: 0 }).box(T, top - H0 + 0.6, DEEP + 0.06, x, (H0 + top + 0.6) / 2, 0.03 - DEEP / 2, { b: 0, uv: 'local' });
    }
    k.push(0, 0, -D, PI); k.mat(L.plaster, GREY, { weather: 7, vary: 0.02 }); wall(k, -w / 2, 0, w / 2, top, [], 0, 2.4);
    for (let fl = 0; fl < u.floors; fl++) { const y = (fl ? H0 + (fl - 1) * H1 : 0) + 1.2, x = -w * 0.18; k.mat(L.plain, 0x2a2f30, { weather: 0, rough: 0.3 }).box(1.0, 1.1, 0.03, x, y + 0.5, 0, flat); k.mat(L.metal, 0x9aa09e, { metal: 0.4, weather: 3 }); if (!k.far) for (let j = 0; j <= 7; j++) k.box(0.014, 1.1, 0.014, x - 0.5 + j / 7, y + 0.5, 0.1, flat); for (const q of [0, 1.1]) k.box(1.04, 0.03, 0.12, x, y - 0.05 + q, 0.05, flat); } k.pop();
    ground(o, u, r); for (let j = 0; j < u.floors - 1; j++) storey(o, b, u, j, r); roof(o, b, u, r);
    // printed board across the whole front with its lamps, a strip of tin below it
    if (u.sign) { const h = 0.98, y = H0 + 0.24; k.mat(L.plain, 0xdfe2e0, { weather: 1, vary: 0 }).box(w - 0.06, h + 0.05, 0.16, 0, y, 0.27, { b: 0.01 }); sg.face(k, w - 0.12, h, 0, y, 0.352, ...u.sign); if (!k.far) for (let j = -1; j < 2; j++) { const x = j * w * 0.32, t = y + h / 2; k.mat(L.metal, DARK, { weather: 1 }).beam([x, t, 0.3], [x, t + 0.16, 0.72], 0.018, 0.018, flat); k.box(0.16, 0.06, 0.1, x, t + 0.15, 0.74, flat); } }
    tin(k, w - 0.1, 0, 3.16, 0, 0.95, 0.3, u.tin); if (!k.far) { k.mat(L.metal, 0x6a6f6c, { metal: 0.4, weather: 2 }); for (const s of [-1, 0, 1]) k.beam([s * (w / 2 - 0.25), 2.62, 0.02], [s * (w / 2 - 0.25), 2.86, 0.9], 0.025, 0.025, flat); k.box(w - 0.12, 0.03, 0.03, 0, 2.86, 0.92, flat); }
    k.pop(); f.pop();
  }
}
