/** What a delta village has of today: tube houses and a tạp hóa, sun power, an electric scooter, boats with motors, ducks. */
import type { Building } from '../../core/town.ts';
import { palmCrown, palmTrunk, pole, sampan, waterCoconut } from '../../town/bits.ts';
import { distantTube } from '../../town/distant.ts';
import { aircon } from '../../town/house.ts';
import { camera, heater, panels, qrStand } from '../../town/south.ts';
import { tubes, type Unit } from '../../town/tube.ts';
import { L } from '../../world/bake.ts';
import { Kit, type V3 } from '../../world/kit.ts';
import { YARD } from './place.ts';
import type { Out } from './farm.ts';

const flat = { b: 0 }, WHITE = 0xf4f0e6;
type Print = [string, string, string, string, string, string];
const SHOPS: Print[] = [['TẠP HÓA BA LÀNH', 'Gạo · Trứng · Bánh kẹo · Nước ngọt', '#c8242c', '#f2c022', '#fff04a', '#7a1218'], ['TẠP HÓA ÚT MƯỜI', 'Mắm muối · Mì gói · Nước đá · Đồ gia dụng', '#1d6fae', '#f2c022', '#ffffff', '#1a2a44']];
/** Newer house of concrete, two floors and a roof terrace, `shop`: with the village store below. */
const unit = (shop: boolean, v: number): Unit => { const s = SHOPS[v % 2]; return { x0: -2.5, x1: 2.5, floors: shop ? 2 : 3, trade: shop ? 'minimart' : 'home', wall: [0xa8d2c2, 0xecd48e, 0x9cc3dc, 0xeeb39c][(v + (shop ? 1 : 0)) % 4], trim: WHITE, tiled: v % 2 ? 0xdfeae2 : undefined, up: shop ? 'b' : 'bw', glass: !shop, tin: [0x3f6b8a, 0xb5523c][v % 2], rail: WHITE, roof: shop ? 'tin' : v % 2 ? 'room' : 'tank', straight: true, sign: shop ? [s[0], s[1], { bg: s[2], ink: s[4], sub: s[5] === '#1a2a44' ? '#1a2a44' : s[5], band: s[3] }] : undefined }; };
/** Its front line is at z = `z`. */
export function tubeHouse(o: Out, shop: boolean, v: number, z: number, r: () => number) {
  const u = unit(shop, v), b: Building = { id: '#straight', x: 0, z: 0, face: 's', w: 5, d: 12, floors: u.floors, style: 'arcade', trade: u.trade, wall: u.wall, trim: u.trim, wood: 0x35566f, zone: 'green', seed: v * 2 + 1 }; o.k.push(0, 0.05, z); o.f.push(0, 0.05, z); if (o.near === 2) distantTube(o.k, u, 12); else tubes(o, b, [u], r); o.f.pop(); o.k.pop();
  if (shop && !o.near) { // the owner's table on the pavement with cold drinks and the plate to pay by phone
    const { k, sg } = o; k.push(1.9, 0.06, z + 1.4); k.mat(L.metal, 0xc9cfce, { metal: 0.7, rough: 0.35, weather: 1 }).box(1.0, 0.03, 0.6, 0, 0.78, 0, { b: 0.006 }); for (const a of [-1, 1]) for (const c of [-1, 1]) k.box(0.03, 0.78, 0.03, a * 0.46, 0.39, c * 0.26, flat); qrStand(k, sg, 0.28, 0.8, 0.12); for (let i = 0; i < 8; i++) { k.mat(L.plain, [0xe8a02c, 0xd23a2c, 0x3b9a4e, 0x7a4a2a][i % 4], { weather: 0, rough: 0.25 }).lathe([[0.001, 0], [0.032, 0], [0.034, 0.12], [0.014, 0.17], [0.014, 0.2], [0.001, 0.2]], 9, -0.4 + (i % 4) * 0.09, 0.795, -0.1 + Math.floor(i / 4) * 0.12); } k.pop();
    k.mat(L.plain, 0xd8443a, { weather: 1, rough: 0.5 }).box(0.75, 0.5, 0.5, -1.9, 0.38, z + 1.2, { b: 0.04 }); k.mat(L.plain, 0xf2f2ee, { weather: 1 }).box(0.79, 0.09, 0.54, -1.9, 0.67, z + 1.2, { b: 0.03 });
  }
}
/** Sun power on the roof, a dish, an air conditioner, a camera at the door, a steel water tank. `W` width, `zf` front wall, `ey` eave, `t` pitch, `d` depth of a one-storey house. */
export function today(o: Out, W: number, zf: number, ey: number, t: number, d: number, v: number) {
  const { k, near } = o, R = Math.atan(t), y = (z: number) => ey + (zf - z) * t + 0.2; if (v % 2 === 0 || near < 2) panels(k, 3.9, 2.4, (v % 2 ? -1 : 1) * 2.4, y(zf - 1.65), zf - 1.65, R); if (near === 2) return;
  k.push(W / 2 + 0.02, 0, zf - 1.7, Math.PI / 2); aircon(k, 0, 0.95, 0); k.pop();
  if (v % 2) heater(k, 2.6, y(zf - 2.6) - 0.35, zf - 1.9); // dish on the eave
  k.push(-W / 2 + 0.7, y(zf - 0.4) + 0.05, zf - 0.4, -0.5); k.mat(L.metal, 0x9aa09e, { metal: 0.5, weather: 2 }).cyl([0, -0.25, 0], [0, 0.55, 0], 0.022, 0.022, 6); k.push(0, 0.62, 0.05, 0, 0.95); k.mat(L.plain, 0xd8dbd8, { weather: 2, rough: 0.5 }).sheet(near ? 8 : 20, 3, (a, b) => { const q = a * 6.2832, e = b * 0.36; return [Math.cos(q) * e, e * e * 0.8, Math.sin(q) * e]; }, { two: true }); k.mat(L.metal, 0x8a908e, { metal: 0.4 }).cyl([0, 0.02, 0.3], [0, 0.4, 0], 0.01, 0.01, 4); k.box(0.07, 0.07, 0.1, 0, 0.4, 0, flat); k.pop(); k.pop();
  k.push(-W / 2 - 4.6, 0, zf - 4.2); k.mat(L.metal, 0x7f8784, { metal: 0.4, weather: 4 }); for (const a of [-1, 1]) for (const c of [-1, 1]) k.beam([a * 0.5, 0, c * 0.5], [a * 0.42, 2.0, c * 0.42], 0.06, 0.06, flat); for (const h of [0.9, 1.98]) for (const c of [-1, 1]) { k.box(1, 0.05, 0.05, 0, h, c * 0.45, flat); k.box(0.05, 0.05, 1, c * 0.45, h, 0, flat); } k.mat(L.metal, 0xd5dad9, { metal: 0.85, rough: 0.35, weather: 1 }).lathe([[0.001, 2.03], [0.46, 2.03], [0.5, 2.1], [0.5, 3.1], [0.36, 3.25], [0.18, 3.3], [0.16, 3.36], [0.001, 3.38]], near ? 12 : 26); k.pop();
  if (!near) camera(k, 1.1, 2.75, zf + 0.02, 0.3);
}
/** Electric scooter on its stand, front along +x. */
export function escooter(k: Kit, color: number) {
  const M = (c: number, rough = 0.35) => k.mat(L.plain, c, { weather: 0, vary: 0, rough }), wheel = (x: number) => { k.push(x, 0.225, 0, 0, Math.PI / 2); M(0x17181a, 0.8).lathe([[0.17, -0.045], [0.215, -0.04], [0.225, 0], [0.215, 0.04], [0.17, 0.045]], 22); M(0xb9bfbf).lathe([[0.03, -0.05], [0.05, -0.02], [0.165, -0.03], [0.175, 0], [0.165, 0.03], [0.05, 0.02], [0.03, 0.05]], 18); k.pop(); };
  wheel(-0.6); wheel(0.62); M(color); const hull = (P: [number, number, number, number][], seg = 14) => k.sheet(seg, P.length * 3 - 3, (u, v) => { const t = v * (P.length - 1), i = Math.min(P.length - 2, Math.floor(t)), f = t - i, e = f * f * (3 - 2 * f), q = [0, 1, 2, 3].map(c => P[i][c] + (P[i + 1][c] - P[i][c]) * e), a = u * 6.2832, s = (n: number) => Math.sign(n) * Math.abs(n) ** 0.75; return [q[0], q[1] + s(Math.sin(a)) * q[3], s(Math.cos(a)) * q[2]]; }, { flip: true });
  hull([[-0.86, 0.66, 0.02, 0.02], [-0.78, 0.62, 0.1, 0.07], [-0.5, 0.52, 0.16, 0.16], [-0.18, 0.46, 0.17, 0.2], [0.02, 0.36, 0.13, 0.12], [0.06, 0.34, 0.02, 0.05]]); k.push(0.44, 0.56, 0, 0, 0, -1.2); hull([[-0.38, 0, 0.1, 0.03], [-0.2, 0, 0.21, 0.05], [0.15, 0, 0.2, 0.06], [0.4, 0, 0.11, 0.05], [0.46, 0, 0.02, 0.02]]); k.pop(); k.box(0.5, 0.07, 0.26, 0.2, 0.27, 0, { b: 0.02 }); M(0x2a2a2c, 0.7); hull([[-0.72, 0.72, 0.05, 0.03], [-0.6, 0.74, 0.13, 0.05], [-0.25, 0.7, 0.13, 0.05], [0.0, 0.69, 0.08, 0.03]]);
  M(color); k.push(0.62, 0.36, 0, 0, 0, -0.1); hull([[-0.22, -0.02, 0.05, 0.02], [0, 0.1, 0.075, 0.03], [0.2, 0.02, 0.05, 0.02]]); k.pop(); M(0x9aa0a2); k.cyl([0.62, 0.24, 0], [0.4, 0.98, 0], 0.028, 0.026, 8); M(0x1c1d1f, 0.7).cyl([0.36, 1.0, -0.3], [0.36, 1.0, 0.3], 0.017, 0.017, 7); M(color); k.push(0.42, 0.95, 0); hull([[-0.1, 0.02, 0.05, 0.05], [0, 0.03, 0.11, 0.08], [0.1, 0, 0.09, 0.06], [0.13, 0, 0.03, 0.02]]); k.pop(); M(0xf6f8f8, 0.1).box(0.02, 0.05, 0.12, 0.545, 0.95, 0, { b: 0.008 }); M(0xc8281f).box(0.02, 0.05, 0.13, -0.84, 0.64, 0, { b: 0.008 });
  for (const s of [-1, 1]) { M(0x1c1d1f).cyl([0.38, 1.0, s * 0.22], [0.33, 1.2, s * 0.3], 0.007, 0.007, 5); k.rock(0.015, 0.045, 0.065, 0.33, 1.22, s * 0.31, { det: 1, rough: 0 }); } M(0x2a2a2c).beam([-0.12, 0.26, 0.1], [-0.2, 0.0, 0.2], 0.025, 0.025, flat);
}
/** The town's sampan with a motor and its long shaft at the stern. */
export function motorSampan(k: Kit) {
  sampan(k); k.mat(L.plain, 0xb8342a, { weather: 2, rough: 0.4 }).box(0.42, 0.26, 0.3, -2.45, 0.78, 0, { b: 0.03 }); k.mat(L.metal, 0x3a3d3e, { metal: 0.5, weather: 3 }).cyl([-2.45, 0.9, 0], [-2.45, 1.02, 0], 0.09, 0.09, 8); k.cyl([-2.6, 0.7, 0], [-4.1, 0.1, 0.1], 0.03, 0.025, 6); k.cyl([-2.3, 0.86, 0], [-1.75, 1.05, 0.12], 0.018, 0.018, 5); k.box(0.02, 0.2, 0.05, -4.1, 0.1, 0.1, { r: [0.6, 0, 0], b: 0 });
}
export function nipa(o: Out) { for (const [x, z, s] of [[0, 0, 1.5], [1.5, 0.35, 1.2], [-1.4, 0.25, 1.35], [2.8, 0.1, 1.0], [0.7, 0.75, 1.1]]) waterCoconut(o.pl, x, 0, z, s, Math.round(x * 7 + 40)); }
/** A flock, some heads down. Water or ground at y = 0. */
export function ducks(k: Kit, near: 0 | 1 | 2) {
  const r = k.rnd, n = near === 2 ? 5 : 11, det = near ? 0 : 2, seg = near ? 5 : 9; for (let i = 0; i < n; i++) {
    const a = i * 2.4, q = 0.45 * Math.sqrt(i) * (1.2 + r() * 0.5), white = r() < 0.6; k.push(Math.cos(a) * q, 0.05, Math.sin(a) * q, r() * 1.6 - 0.8, 0, 0, 0.95 + r() * 0.15); k.mat(L.plain, white ? 0xf1ece0 : 0x9a7a58, { weather: 0, vary: 0.03 });
    k.rock(0.19, 0.105, 0.12, 0, 0.09, 0, { det, rough: 0.02, sq: 0 }); if (near === 2) { k.pop(); continue; } k.push(-0.17, 0.13, 0, 0, 0, 2.7).rock(0.075, 0.03, 0.05, 0, 0, 0, { det: near ? 0 : 1, rough: 0, sq: 0 }).pop();
    const down = i % 4 === 3, h: V3 = down ? [0.3, 0.03, 0] : [0.2, 0.36, 0]; k.tube([[0.12, 0.12, 0], down ? [0.24, 0.2, 0] : [0.19, 0.22, 0], h], 0.035, seg); k.rock(0.055, 0.045, 0.042, h[0] + 0.015, h[1] + 0.01, 0, { det: near ? 0 : 1, rough: 0, sq: 0 }); k.mat(L.plain, 0xe8a030, { weather: 0 }).box(0.075, 0.016, 0.04, h[0] + 0.09, h[1], 0, { b: near ? 0 : 0.006, r: [0, 0, down ? -1 : -0.1] }); if (!near) { k.mat(L.plain, 0x15120f, { weather: 0, rough: 0.2 }); for (const s of [-1, 1]) k.rock(0.007, 0.007, 0.005, h[0] + 0.035, h[1] + 0.022, s * 0.036, { det: 0, rough: 0 }); } k.pop();
  }
}

/** Coconut palm with its nuts. The crown grows at 0, `top` says where it belongs. */
export function coconut(o: Out) {
  const { k, near } = o; o.top = palmTrunk(near === 2 ? new Kit(() => 0, 0.45, 1) : k, 0, 0, 0, 8.4, 0.8, near < 2); const [x, y, z] = o.top;
  if (near === 2) k.mat(L.plaster, 0x9c8a72, { weather: 3 }).tube([[0, -0.2, 0], [x * 0.32, y * 0.5, z * 0.32], [x, y, z]], 0.14, 4); palmCrown(o.pl, 3, near ? 0.5 : Math.max(0.5, o.pl.density), near);
}
/** Mango tree: a short trunk, a round dense crown, fruit hanging below it. */
export function mango(o: Out) {
  const { k, pl, near } = o, r = k.rnd; k.mat(L.bark, 0x8a7a66, { weather: 3 }).tube([[0, -0.2, 0], [0.05, 0.9, 0.03], [0.0, 1.9, 0]], t => 0.2 - 0.05 * t, near ? 6 : 12); for (const [a, l] of [[0.4, 1.3], [2.4, 1.5], [4.5, 1.2]]) k.tube([[0, 1.6, 0], [Math.cos(a) * l * 0.5, 2.3, Math.sin(a) * l * 0.5], [Math.cos(a) * l, 3.0, Math.sin(a) * l]], t => 0.1 - 0.05 * t, near ? 4 : 8);
  const R: [number, number, number, number][] = [[0.1, 3.5, 0, 1.55], [1.7, 2.9, 0.6, 1.15], [-1.6, 3.1, 0.9, 1.25], [0.3, 2.8, -1.75, 1.2], [0.5, 4.55, 0.3, 1.0], [-0.9, 4.1, -0.8, 0.95], [0.4, 2.7, 1.8, 0.95]], big = near === 2 ? 3 : near ? 1.9 : pl.density < 0.3 ? 1.6 : 1, n = near === 2 ? 60 : near ? 170 : pl.density < 0.3 ? 260 : 760;
  for (const [x, y, z, q] of R) {
    k.mat(L.leafy, 0x6f9440, { weather: 0, vary: 0.08 }).rock(q * 0.8, q * 0.66, q * 0.8, x, y, z, { det: near === 2 ? 1 : 2, rough: 0.4, sq: 0 });
    for (let i = n; i--;) { const a = r() * 6.283, u = r() * 1.8 - 0.8, c = Math.sqrt(Math.max(0, 1 - u * u)), d: V3 = [Math.cos(a) * c, u, Math.sin(a) * c], f = 0.88 + r() * 0.2; pl.leaf([x + d[0] * q * f, y + d[1] * q * f * 0.86, z + d[2] * q * f], [d[0] * 0.8 + (r() - 0.5) * 0.8, -0.35 + r() * 0.5, d[2] * 0.8 + (r() - 0.5) * 0.8], [d[0], d[1] + 0.6, d[2]], 0.24 * big * (0.8 + r() * 0.4), 0.075 * big, [0x64943a, 0x7cab46, 0x527f30, 0x9aa052][Math.floor(r() * 3.25)], { droop: 0.3, sway: 0.1, soft: [d[0] * 0.8, 0.5 + d[1] * 0.5, d[2] * 0.8] }); }
  }
  if (near < 2) for (let i = 0; i < 16; i++) { const a = i * 2.4, q = 1.2 + r() * 1.0, x = Math.cos(a) * q, z = Math.sin(a) * q, y = 2.0 + r() * 0.35; k.mat(L.plain, 0x6b7a3a, { weather: 0 }).cyl([x, y, z], [x, y + 0.5, z], 0.006, 0.006, 3, false); k.mat(L.plain, i % 3 ? 0xa9b84a : 0xe0a83a, { weather: 0, rough: 0.45 }).rock(0.055, 0.085, 0.05, x, y - 0.06, z, { det: near ? 0 : 1, rough: 0, sq: 0 }); }
}
/** Distance of the poles along a lane. */
export const SPAN = YARD.w + 2.2;
/** Concrete pole of the village line; `wires`: two cables to the next one along +x. */
export function lanePole(o: Out, wires: boolean) {
  const { k, near } = o; if (near === 2) k.mat(L.stone, 0xb9b7b0, { weather: 3 }).cyl([0, 0, 0], [0, 8.3, 0], 0.15, 0.1, 4); else { k.push(0, 0, 0, Math.PI); pole(k); k.pop(); } if (!wires) return;
  k.mat(L.plain, 0x1d1d1b, { weather: 0, vary: 0 }); for (const [z, y, q] of [[-0.12, 7.85, 0.55], [0.0, 6.2, 0.8], [0.06, 5.9, 0.95]]) k.tube(Array.from({ length: near === 2 ? 5 : 11 }, (_, i, m = near === 2 ? 4 : 10): V3 => { const t = i / m; return [t * SPAN, y - 4 * q * t * (1 - t), z]; }), near === 2 ? 0.02 : 0.013, 3);
}
