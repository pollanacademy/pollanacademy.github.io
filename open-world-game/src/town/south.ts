/** What makes a street of southern Vietnam one of today: colours of the old shophouses, and small things of 2026 that cost a few triangles each. */
import type { Building } from '../core/town.ts';
import { L } from '../world/bake.ts';
import type { Kit } from '../world/kit.ts';
import type { Signs } from './signs.ts';

const flat = { b: 0 }, CREAM = 0xf6ecd4, WHITE = 0xf4f0e6;
/** Coloured cement of Chợ Lớn and Sa Đéc: wall, trim, joinery. */
const CEMENT: Record<string, [number, number, number]> = { lantern: [0xeac268, CREAM, 0x7a3f2a], tailor: [0x9fcdbf, WHITE, 0x2f6b66], pottery: [0xe6ab97, CREAM, 0x6a4230], books: [0xa9c9dc, WHITE, 0x35566f], flowers: [0xf0d9b0, 0xb9705a, 0x3f6b4d], sweets: [0xecca78, WHITE, 0x8a3226], craft: [0xbfd3a0, CREAM, 0x5a4a30], herbs: [0xd3ccbb, 0x7f9a90, 0x3a4a44] };
export const south = (b: Building): Building => { const c = CEMENT[b.id]; return c ? { ...b, wall: c[0], trim: c[1], wood: c[2] } : b; };

/** A plate to pay by phone. The pattern is made up and means nothing to a scanner. */
export function qr(k: Kit, sg: Signs, x: number, y: number, z: number, s = 1) {
  k.mat(L.plain, 0xf2f4f2, { weather: 0, vary: 0 }).box(0.17 * s, 0.23 * s, 0.012, x, y, z, flat); sg.face(k, 0.16 * s, 0.22 * s, x, y, z + 0.008, 'QR', '', { bg: '#ffffff', ink: '#16323a', qr: true });
}
/** The same plate standing on a counter, leaning back a little. */
export function qrStand(k: Kit, sg: Signs, x: number, y: number, z: number, ry = 0) { k.push(x, y, z, ry, -0.2); qr(k, sg, 0, 0.115, 0); k.pop(); }
export function camera(k: Kit, x: number, y: number, z: number, ry = 0) {
  k.mat(L.plain, 0xf0f1ee, { weather: 1, vary: 0 }).box(0.05, 0.05, 0.12, x, y, z + 0.06, flat); k.push(x, y - 0.05, z + 0.13, ry, 0.35); k.box(0.09, 0.09, 0.2, 0, 0, 0.05, flat); k.mat(L.plain, 0x15181a, { weather: 0, vary: 0, rough: 0.3 }).box(0.07, 0.07, 0.01, 0, 0, 0.153, flat); k.pop();
}
/** Running letters of light over a door. */
export function led(k: Kit, sg: Signs, w: number, x: number, y: number, z: number, text: string) {
  k.mat(L.plain, 0x1b1d1f, { weather: 0, vary: 0 }).box(w, 0.2, 0.06, x, y, z, flat); sg.face(k, w - 0.05, 0.17, x, y, z + 0.033, text, '', { bg: '#120e0e', ink: '#ff6a3c' });
}
/** Water heated by the sun: a rack of dark tubes with its steel tank, sloping towards +Z. */
export function heater(k: Kit, x: number, y: number, z: number) {
  k.mat(L.metal, 0x8f9694, { metal: 0.4, weather: 3 }); for (const s of [-1, 1]) k.box(0.05, 0.95, 0.05, x + s * 0.6, y + 0.47, z - 0.75, flat);
  k.push(x, y + 0.55, z, 0, 0.52); k.mat(L.plain, 0x1c2733, { weather: 1, rough: 0.35, vary: 0 }).box(1.35, 0.05, 1.7, 0, 0, 0, flat); if (k.detail > 0.6 && !k.far) { k.mat(L.plain, 0x3f566a, { weather: 0, rough: 0.3, vary: 0 }); for (let i = -4; i <= 4; i++) k.box(0.05, 0.03, 1.62, i * 0.145, 0.03, 0, flat); } k.pop();
  k.push(x - 0.72, y + 1.12, z - 0.82, 0, 0, -Math.PI / 2); k.mat(L.metal, 0xdfe3e2, { metal: 0.85, rough: 0.5, weather: 1, vary: 0.02 }).lathe([[0.001, 0], [0.24, 0.02], [0.27, 0.08], [0.27, 1.36], [0.24, 1.42], [0.001, 1.44]], k.far ? 7 : k.detail > 0.6 ? 14 : 9); k.pop();
}
/** Solar panels lying on a roof that falls `slope` radians towards +Z. */
export function panels(k: Kit, w: number, d: number, x: number, y: number, z: number, slope: number) {
  k.push(x, y, z, 0, slope); k.mat(L.plain, 0x1d3350, { weather: 1, rough: 0.3, vary: 0 }).box(w, 0.04, d, 0, 0, 0, flat); if (!k.far) { k.mat(L.plain, 0xc9d2d6, { weather: 0, vary: 0 }); const n = Math.max(2, Math.round(w / 1.05)); for (let i = 0; i <= n; i++) k.box(0.03, 0.046, d, -w / 2 + (i * w) / n, 0, 0, flat); k.box(w, 0.046, 0.03, 0, 0, 0, flat); } k.pop();
}
/** Charging point for electric scooters, hung on a pillar. */
export function charger(k: Kit, sg: Signs, x: number, y: number, z: number) {
  k.mat(L.plain, 0xf3f5f3, { weather: 1, vary: 0, rough: 0.6 }).box(0.32, 0.56, 0.14, x, y, z + 0.07, { b: 0.012 }); k.mat(L.plain, 0x23a566, { weather: 0, vary: 0, glow: 0.35 }).box(0.33, 0.045, 0.145, x, y + 0.19, z + 0.07, flat); k.mat(L.plain, 0x14202a, { weather: 0, vary: 0, rough: 0.2 }).box(0.2, 0.12, 0.01, x, y + 0.05, z + 0.142, flat);
  k.mat(L.plain, 0x1b1c1c, { weather: 0, vary: 0 }).tube([[x - 0.06, y - 0.26, z + 0.08], [x - 0.09, y - 0.62, z + 0.14], [x + 0.04, y - 0.76, z + 0.15], [x + 0.13, y - 0.5, z + 0.13], [x + 0.1, y - 0.16, z + 0.15]], 0.012, 5); sg.face(k, 0.4, 0.13, x, y + 0.42, z + 0.03, 'SẠC XE ĐIỆN', '', { bg: '#1f9a5e', ink: '#ffffff' });
}
