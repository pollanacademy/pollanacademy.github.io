/** Small things townspeople sit at, carry and transport. All share the paint of the vehicles. Metres. Children play this: no alcohol, and no money on the board. */
import * as THREE from 'three';
import { Kit } from '../world/kit.ts';
import { on, Z } from '../vehicles/paint.ts';
import { geometry } from '../vehicles/model.ts';
import { css, FIRMS, type Firm } from './couriers.ts';

type P = [number, number, number];
const kit = (detail: number, seed = 3) => new Kit(() => 0, detail, seed), PL = (k: Kit, c: number, r = 0.4) => on(k, Z.plain, c, r), good = (k: Kit) => k.detail > 0.35;
/** Low plastic stool, 0.27 m high and wide. The town's own are the same. */
export const STOOL = 0.27, PLASTIC = [0xc9402f, 0x2f6fb0, 0x2f8f6a];
export function stool(k: Kit, x: number, y: number, z: number, yaw: number, color: number) {
  const fine = good(k); PL(k, color, 0.36); k.push(x, y, z, yaw); k.box(0.25, 0.024, 0.25, 0, STOOL - 0.012, 0, { b: 0.009 }); k.box(0.262, 0.03, 0.262, 0, STOOL - 0.035, 0, { b: 0.006 });
  for (const a of [-1, 1]) for (const b of [-1, 1]) k.beam([a * 0.112, STOOL - 0.045, b * 0.112], [a * 0.13, 0, b * 0.13], 0.036, 0.036, { b: fine ? 0.007 : 0 });
  if (fine) for (const s of [-1, 1]) { k.box(0.2, 0.02, 0.008, 0, 0.1, s * 0.123, { b: 0 }); k.box(0.008, 0.02, 0.2, s * 0.123, 0.1, 0, { b: 0 }); } k.pop();
}
/** Cờ tướng half played, [line, row, red]. */
const GAME: [number, number, 0 | 1][] = [[4, 0, 0], [3, 0, 0], [5, 1, 0], [2, 0, 0], [6, 2, 0], [0, 0, 0], [7, 2, 0], [2, 2, 0], [0, 3, 0], [4, 3, 0], [6, 4, 0], [4, 9, 1], [3, 8, 1], [5, 9, 1], [6, 9, 1], [2, 7, 1], [1, 7, 1], [8, 8, 1], [6, 7, 1], [0, 6, 1], [4, 5, 1], [8, 6, 1]];
/** The board on its low table; the players sit to the east and west of it. */
export function chess(k: Kit, x: number, y: number, z: number) {
  const fine = good(k), H = 0.42, C = 0.043, w = 0.0022, at = H + 0.0044; k.push(x, y, z, Math.PI / 2);
  PL(k, 0x7a4c2a, 0.6); k.box(0.44, 0.028, 0.46, 0, H - 0.02, 0, { b: 0.006 }); for (const a of [-1, 1]) { for (const b of [-1, 1]) k.box(0.034, H - 0.03, 0.034, a * 0.18, (H - 0.03) / 2, b * 0.19, { b: 0.004 }); k.box(0.36, 0.035, 0.014, 0, H - 0.055, a * 0.19, { b: 0 }); }
  PL(k, 0xd9b27a, 0.55); k.box(0.4, 0.01, 0.43, 0, H - 0.001, 0, { b: 0.002 });
  // nine lines by ten, with the river between
  PL(k, 0x3b2415, 0.7); for (let i = 0; i < 10; i++) k.box(C * 8, 0.0006, w, 0, at, (i - 4.5) * C, { b: 0 }); for (let i = 0; i < 9; i++) for (const s of i % 8 ? [-1, 1] : [0]) k.box(w, 0.0006, s ? C * 4 : C * 9, (i - 4) * C, at, s * 2.5 * C, { b: 0 });
  if (fine) for (const s of [-1, 1]) for (const d of [-1, 1]) k.beam([-C, at, s * (3.5 - d) * C], [C, at, s * (3.5 + d) * C], w, 0.0006, { b: 0 });
  for (const [c, r, red] of GAME) {
    const px = (c - 4) * C, pz = (r - 4.5) * C, t = H + 0.015, n = fine ? 12 : 6, ink = () => PL(k, red ? 0xb3261c : 0x1f2a24, 0.5), disc = (a: number, b: number, q: number) => k.cyl([px, a, pz], [px, b, pz], q, q, n);
    PL(k, 0xefdcb0, 0.35); disc(H + 0.004, t, 0.0175); ink(); disc(t, t + 0.0005, 0.0125); PL(k, 0xefdcb0, 0.35); disc(t + 0.0004, t + 0.0009, 0.01); if (fine) { ink(); k.box(0.0095, 0.0005, 0.002, px, t + 0.0012, pz - 0.002, { b: 0 }); k.box(0.002, 0.0005, 0.012, px, t + 0.0012, pz, { b: 0 }); }
  }
  k.pop();
}
/** Plain glass of iced coffee with milk, or of iced tea: full and with a straw, so nobody takes it for beer. */
export function drink(k: Kit, x: number, y: number, z: number, tea = false) {
  const n = good(k) ? 12 : 6; PL(k, tea ? 0xa8561f : 0x7a4a2c, 0.12); k.cyl([x, y, z], [x, y + (tea ? 0.1 : 0.08), z], 0.024, tea ? 0.032 : 0.031, n); PL(k, 0xdfe7e6, 0.08); k.lathe(tea ? [[0.032, 0.1], [0.033, 0.106], [0.0315, 0.106], [0.031, 0.101]] : [[0.031, 0.08], [0.033, 0.112], [0.0305, 0.112], [0.029, 0.082]], n, x, y, z); if (tea) { PL(k, 0x2f9e78, 0.3); k.cyl([x - 0.004, y + 0.07, z], [x + 0.03, y + 0.17, z + 0.008], 0.0035, 0.0035, 6); } PL(k, 0xcfd8d8, 0.1); k.box(0.022, 0.016, 0.022, x + 0.006, y + (tea ? 0.104 : 0.085), z - 0.004, { r: [0.3, 0.5, 0], b: 0 });
}
/** A bowl of phở with chopsticks across it. */
export function bowl(k: Kit, x: number, y: number, z: number) {
  const n = good(k) ? 18 : 9, R = () => k.rnd() - 0.5; PL(k, 0xf2efe6, 0.18); k.lathe([[0.034, 0], [0.036, 0.012], [0.07, 0.04], [0.086, 0.074], [0.083, 0.074], [0.066, 0.044]], n, x, y, z); PL(k, 0x34507e, 0.2); k.lathe([[0.0862, 0.068], [0.087, 0.075], [0.0835, 0.075]], n, x, y, z); PL(k, 0xb9824a, 0.15); k.cyl([x, y + 0.03, z], [x, y + 0.058, z], 0.02, 0.0765, n);
  if (good(k)) { PL(k, 0xefe3c4, 0.5); for (let i = 0; i < 6; i++) k.box(0.07, 0.004, 0.006, x + R() * 0.04, y + 0.059, z + R() * 0.07, { r: [0, k.rnd() * 3, 0], b: 0 }); PL(k, 0x4f8a3a, 0.7); for (let i = 0; i < 9; i++) k.box(0.013, 0.004, 0.009, x + R() * 0.09, y + 0.062, z + R() * 0.09, { r: [0.3, k.rnd() * 3, 0], b: 0 }); }
  PL(k, 0x7a4424, 0.5); for (const s of [0, 0.012]) k.cyl([x - 0.11, y + 0.079, z + 0.03 + s], [x + 0.11, y + 0.079, z + 0.05 + s * 0.4], 0.0026, 0.0018, 5);
}
function fruit(k: Kit, x: number, y: number, z: number, r: number, color: number) { const m = good(k) ? 5 : 3; PL(k, color, 0.45); k.lathe(Array.from({ length: m + 1 }, (_, j): [number, number] => { const t = (j / m) * Math.PI; return [Math.max(0.0005, Math.sin(t) * r * (0.94 + 0.1 * k.rnd())), y - Math.cos(t) * r * 0.94]; }), good(k) ? 9 : 6, x, 0, z); }
/** One leaf of a bunch, from its foot outward along `a`. */
function leaf(k: Kit, x: number, y: number, z: number, a: number, color: number) { PL(k, color, 0.75); k.sheet(2, 3, (u, v) => { const w = (u - 0.5) * 0.085 * Math.sin((v * 0.85 + 0.15) * Math.PI) ** 0.7, q = v * 0.085; return [x + Math.cos(a) * q - Math.sin(a) * w, y + Math.sin(v * 2.2) * 0.05 - Math.abs(u - 0.5) * 0.02, z + Math.sin(a) * q + Math.cos(a) * w]; }, { two: true }); }

/** Shoulder pole (đòn gánh), lying along z with its middle at the origin and bent by the load; its ends are `POLE` away and `SAG` lower. */
export const POLE = 0.72, SAG = 0.06;
export function pole(detail: number) {
  const k = kit(detail), n = good(k) ? 12 : 6; PL(k, 0xb08a4a, 0.55); k.tube(Array.from({ length: n + 1 }, (_, i): P => { const u = (i / n) * 2 - 1; return [0, 0.012 - SAG * u * u, u * (POLE + 0.05)]; }), u => 0.0165 - 0.005 * Math.abs(u * 2 - 1), good(k) ? 8 : 5, true);
  if (good(k)) { PL(k, 0x7a5a2a, 0.7); for (const u of [-0.8, -0.45, 0.45, 0.8]) { const z = u * POLE, y = 0.012 - SAG * u * u; k.cyl([0, y, z - 0.004], [0, y, z + 0.004], 0.018, 0.018, 8); } } return geometry(k);
}
/** A fishing rod: held at the origin, pointing along -z. */
export function rod(detail: number) {
  const k = kit(detail), n = good(k) ? 9 : 4; PL(k, 0x3b2a20, 0.35); k.tube(Array.from({ length: n + 1 }, (_, i): P => { const u = i / n; return [0, 0.1 * u * u, 0.25 - 2.3 * u]; }), u => 0.0095 - 0.0075 * u, good(k) ? 7 : 4, true); PL(k, 0xb98a5a); k.tube([[0, 0, 0.26], [0, 0.001, 0], [0, 0.003, -0.16]], 0.016, good(k) ? 8 : 5, true);
  PL(k, 0xe8ecec); k.tube([[0, 0.1, -2.05], [0, -0.9, -2.35], [0, -1.9, -2.5]], 0.0022, 3); return geometry(k);
}
const DROP = 0.78;
/** One side of the load: strings from the origin on the pole, a shallow basket `DROP` below, and what is for sale. */
export function basket(detail: number, colors: number[], leaves: boolean) {
  const k = kit(detail, colors[0] & 63), fine = good(k), y = -DROP, seg = fine ? 28 : 12; PL(k, 0x8c6a36, 0.8); for (let i = 0; i < 4; i++) { const a = (i / 4 + 0.125) * Math.PI * 2; k.cyl([0, 0, 0], [Math.cos(a) * 0.215, y - 0.02, Math.sin(a) * 0.215], 0.0035, 0.0035, 4, false); }
  // woven side: rings that stand out and in by turns
  const rows = fine ? 9 : 3, side: [number, number][] = [[0.001, y - 0.15], [0.13, y - 0.15]]; for (let i = 0; i <= rows; i++) { const t = i / rows; side.push([0.14 + 0.09 * t ** 0.6 + (fine ? (i % 2 ? 0.003 : -0.003) : 0), y - 0.145 + 0.145 * t]); }
  PL(k, 0xc79c58, 0.85); k.lathe(side, seg); PL(k, 0xa2773a, 0.85); k.lathe([[0.222, y - 0.012], [0.24, y - 0.008], [0.24, y + 0.008], [0.222, y + 0.012], [0.214, y - 0.004], [0.205, y - 0.05], [0.001, y - 0.06]], seg);
  if (leaves) { for (let i = 0, n = fine ? 26 : 10; i < n; i++) { const a = i * 2.4, r = 0.17 * Math.sqrt((i + 0.5) / n); leaf(k, Math.cos(a) * r, y + 0.02 + 0.05 * k.rnd(), Math.sin(a) * r, a, colors[i % colors.length]); } return geometry(k); }
  let i = 0; const ring = (n: number, r: number, h: number, o: number) => { for (let j = 0; j < n; j++) { const a = (j / n) * Math.PI * 2 + o; fruit(k, Math.cos(a) * r, y - 0.05 + h + k.rnd() * 0.008, Math.sin(a) * r, 0.036, colors[i++ % colors.length]); } };
  for (const [n, r, h, o] of fine ? [[13, 0.17, 0.03, 0], [8, 0.1, 0.045, 0.3], [8, 0.125, 0.085, 0.1], [4, 0.055, 0.095, 0.2], [1, 0, 0.14, 0]] : [[8, 0.155, 0.03, 0], [5, 0.08, 0.06, 0.3], [1, 0, 0.1, 0]]) ring(n, r, h, o); return geometry(k);
}
/** Goods on the back of a motorbike, standing on the seat at the origin: a white cool box, two crates of oranges and greens, or bags at both sides. */
export type Load = 'box' | 'crates' | 'bags' | 'meal' | 'parcels';
export function load(kind: Load, detail: number, firm: Firm = FIRMS.canh): THREE.BufferGeometry {
  const k = kit(detail, 9), fine = good(k), R = () => k.rnd() - 0.5;
  if (kind === 'box') { PL(k, 0xeef0ee, 0.75); k.box(0.46, 0.27, 0.36, 0, 0.145, 0, { b: 0.012 }); k.box(0.48, 0.05, 0.38, 0, 0.3, 0, { b: 0.012 }); PL(k, 0x9aa0a0, 0.5); k.box(0.5, 0.012, 0.4, 0, 0.004, 0, { b: 0 }); PL(k, 0x1d1d1f, 0.8); for (const z of [-0.09, 0.09]) { k.box(0.486, 0.004, 0.022, 0, 0.327, z, { b: 0 }); for (const s of [-1, 1]) k.box(0.004, 0.325, 0.022, s * 0.242, 0.163, z, { b: 0 }); } }
  else if (kind === 'meal') { PL(k, 0x9aa0a0, 0.5); k.box(0.42, 0.012, 0.42, 0, 0.004, 0, { b: 0 }); PL(k, firm.body, 0.8); k.box(0.44, 0.42, 0.44, 0, 0.22, 0, { b: fine ? 0.025 : 0 }); PL(k, 0xf3f4f0, 0.6); k.box(0.45, 0.025, 0.45, 0, 0.36, 0, { b: 0 }); PL(k, firm.dark, 0.8); k.box(0.45, 0.03, 0.45, 0, 0.435, 0, { b: 0.008 }); }
  else if (kind === 'parcels') { // a wide bag on the rack, cardboard strapped on top of it
    PL(k, 0x9aa0a0, 0.5); k.box(0.5, 0.012, 0.42, 0, 0.004, 0, { b: 0 }); PL(k, firm.body, 0.85); k.box(0.52, 0.42, 0.44, 0, 0.22, 0, { b: fine ? 0.025 : 0 }); PL(k, firm.dark, 0.85); k.box(0.53, 0.03, 0.45, 0, 0.42, 0, { b: 0 });
    const B: [number, number, number, number, number, number, number, number][] = [[0.4, 0.17, 0.32, -0.03, 0.52, 0, 0.06, 0xc79a62], [0.3, 0.13, 0.26, 0.04, 0.67, 0.02, -0.16, 0xb98850], [0.2, 0.09, 0.18, -0.05, 0.78, -0.01, 0.3, 0xe9e4d8]];
    for (const [w, h, d, x, y, z, r, c] of B) { PL(k, c, 0.85); k.box(w, h, d, x, y, z, { r: [0, r, 0], b: 0 }); if (fine) { PL(k, 0xe3cf9f, 0.5); k.box(w + 0.003, 0.003, 0.045, x, y + h / 2, z, { r: [0, r, 0], b: 0 }); PL(k, 0xf6f5f0, 0.7); k.box(0.09, 0.003, 0.06, x + 0.05, y + h / 2 + 0.002, z + 0.06, { r: [0, r, 0], b: 0 }); } }
    PL(k, 0x1d1d1f, 0.8); for (const e of [-0.12, 0.12]) { for (const q of [-1, 1]) k.beam([e, 0.42, q * 0.226], [e * 0.6, 0.745, q * 0.13], 0.02, 0.005, { b: 0 }); k.box(0.02, 0.005, 0.27, e * 0.6, 0.745, 0, { b: 0 }); }
  }
  else if (kind === 'crates') for (let n = 0; n < 2; n++) {
    const y = 0.01 + n * 0.215; PL(k, n ? 0x2f6fb0 : 0xc9402f, 0.45); for (const s of [-1, 1]) for (const [h, t] of fine ? [[0.024, 0.04], [0.09, 0.04], [0.156, 0.04], [0.196, 0.02]] : [[0.05, 0.07], [0.165, 0.07]]) { k.box(0.48, t, 0.012, 0, y + h, s * 0.164, { b: 0 }); k.box(0.012, t, 0.316, s * 0.234, y + h, 0, { b: 0 }); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(0.03, 0.205, 0.03, a * 0.228, y + 0.103, b * 0.158, { b: 0 }); k.box(0.46, 0.008, 0.31, 0, y + 0.006, 0, { b: 0 }); PL(k, n ? 0x3f6e2c : 0xc9761f, 0.8); k.box(0.45, 0.14, 0.3, 0, y + 0.08, 0, { b: 0 });
    if (n) for (let i = 0, m = fine ? 28 : 12; i < m; i++) leaf(k, R() * 0.36, y + 0.16 + k.rnd() * 0.03, R() * 0.22, k.rnd() * 6.28, [0x4f8a3a, 0x6fa64a, 0x3d7434][i % 3]); else if (fine) for (let i = 0; i < 24; i++) fruit(k, ((i % 6) - 2.5) * 0.072, y + 0.15, (Math.floor(i / 6) - 1.5) * 0.07, 0.036, [0xe58a24, 0xeb9a2f][i % 2]);
  }
  else for (const s of [-1, 1]) { PL(k, s > 0 ? 0xd9808f : 0xe9e6dc, 0.45); k.push(s * 0.25, 0, 0); k.lathe([[0.001, -0.36], [0.1, -0.35], [0.135, -0.28], [0.125, -0.16], [0.07, -0.06], [0.03, 0.0], [0.045, 0.03]], fine ? 12 : 7, 0, 0, 0, 0.75, 1.2); k.pop(); k.cyl([s * 0.25, 0, 0], [s * 0.12, 0.03, 0], 0.012, 0.012, 5, false); }
  return geometry(k);
}
/** A cardboard parcel as it is carried in both arms, its middle at the origin. */
export function box(k: Kit) { PL(k, 0xc79a62, 0.85); k.box(0.36, 0.26, 0.3, 0, 0, 0, { b: 0.006 }); PL(k, 0xe3cf9f, 0.5); k.box(0.362, 0.003, 0.05, 0, 0.13, 0, { b: 0 }); PL(k, 0xf6f5f0, 0.7); k.box(0.11, 0.003, 0.07, 0.08, 0.132, 0.08, { b: 0 }); }
/** The name of a delivery service, on the back and both sides of its box. */
export function plate(firm: Firm = FIRMS.canh): THREE.Mesh {
  const wide = firm.load === 'parcels' ? 0.04 : 0;
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d')!; x.fillStyle = css(firm.body); x.fillRect(0, 0, 256, 128); x.textAlign = 'center'; x.fillStyle = firm.ink; x.font = '800 50px system-ui, sans-serif'; x.fillText(firm.name, 128, 66, 236); x.fillStyle = firm.small; x.font = '600 30px system-ui, sans-serif'; x.fillText(firm.sub, 128, 106, 220);
  const P: number[] = [], U: number[] = [], I: number[] = [], N: number[] = []; for (const [nx, nz] of [[0, 1], [1, 0], [-1, 0]]) { const n = P.length / 3; for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { P.push(nx * (0.2235 + wide) + nz * a * 0.2, 0.09 + b * 0.2, nz * 0.2235 - nx * a * 0.2); U.push((a + 1) / 2, b); N.push(nx, 0, nz); } I.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: 0.75 })); m.name = 'load'; return m;
}
/** A low folding table, its middle at (x, z). */
export function little(k: Kit, x: number, y: number, z: number) { const fine = good(k); PL(k, PLASTIC[1], 0.4); k.box(0.42, 0.022, 0.42, x, y + 0.44, z, { b: 0.008 }); k.box(0.38, 0.05, 0.38, x, y + 0.405, z, { b: 0 }); for (const a of [-1, 1]) for (const b of [-1, 1]) k.beam([x + a * 0.17, y + 0.4, z + b * 0.17], [x + a * 0.19, y, z + b * 0.19], 0.035, 0.035, { b: fine ? 0.006 : 0 }); }
/** Shuttlecock: a rubber foot and three feathers, a good deal larger than life so that one sees it fly. */
export function feather(k: Kit) { PL(k, 0xd9402f, 0.6); k.cyl([0, 0, 0], [0, 0.035, 0], 0.045, 0.045, 8); PL(k, 0xf6f1e2, 0.8); for (let i = 0; i < 3; i++) { const a = i * 2.094; k.beam([Math.sin(a) * 0.01, 0.03, Math.cos(a) * 0.01], [Math.sin(a) * 0.075, 0.2, Math.cos(a) * 0.075], 0.05, 0.008, { b: 0 }); } }
/** Two stools side by side facing +z, the street, and a low table with iced coffee between them. */
export function corner(detail: number): THREE.BufferGeometry { return still(detail, k => { for (const [s, c] of [[-1, 0], [1, 2]]) stool(k, s * 0.58, 0, 0, s * 0.1, PLASTIC[c]); little(k, 0, 0, 0.1); drink(k, -0.09, 0.451, 0.05); drink(k, 0.1, 0.451, 0.16, true); }); }
/** All that stands still, merged: `draw` puts it down in place. */
export function still(detail: number, draw: (k: Kit) => void) { const k = kit(detail); draw(k); return geometry(k); }

/** A long broom of palm ribs, held at the origin; it reaches forward (-z) and down to the ground. */
export function broom(detail: number) { const k = kit(detail), n = good(k) ? 8 : 5; PL(k, 0xb98a4a, 0.6); k.cyl([0, 0.22, 0.28], [0, -0.62, -0.72], 0.014, 0.014, n); PL(k, 0x8a6a34, 0.9); for (let i = 0; i < (good(k) ? 9 : 5); i++) { const u = i / (good(k) ? 8 : 4) - 0.5; k.beam([u * 0.04, -0.58, -0.68], [u * 0.42, -0.93, -1.02 - 0.05 * Math.cos(u * 3)], 0.03, 0.014, { b: 0 }); } PL(k, 0x9c3a2c, 0.6); k.cyl([0, -0.57, -0.665], [0, -0.63, -0.735], 0.026, 0.034, n); return geometry(k); }
/** Fallen leaves swept together, before a broom. */
export function pile(k: Kit, x: number, y: number, z: number) { for (let i = 0, n = good(k) ? 34 : 14; i < n; i++) { const a = i * 2.4, r = 0.3 * Math.sqrt((i + 0.5) / n); PL(k, [0xb5782c, 0x8c5a24, 0xc99a3a, 0x6f7a34][i % 4], 0.85); k.box(0.075, 0.004, 0.042, x + Math.cos(a) * r, y + 0.012 + 0.07 * (1 - r / 0.3) * k.rnd(), z + Math.sin(a) * r, { r: [(k.rnd() - 0.5) * 0.9, a, (k.rnd() - 0.5) * 0.9], b: 0 }); } }
/** The street cleaners' green bin on two wheels. */
export function bin(k: Kit, x: number, y: number, z: number, yaw: number) {
  k.push(x, y, z, yaw); PL(k, 0x2d7a45, 0.5); for (const [w, h, at] of [[0.62, 0.42, 0.42], [0.7, 0.42, 0.83]]) k.box(w, h, w * 1.25, 0, at, 0, { b: 0.02 }); PL(k, 0x235f37, 0.5); k.box(0.76, 0.05, 0.95, 0, 1.06, 0, { b: 0.01 }); PL(k, 0x1b1d1c, 0.8); for (const s of [-1, 1]) k.cyl([s * 0.34, 0.2, 0.18], [s * 0.4, 0.2, 0.18], 0.2, 0.2, good(k) ? 16 : 9); PL(k, 0x8f9694, 0.4); k.cyl([-0.34, 0.98, 0.62], [0.34, 0.98, 0.62], 0.018, 0.018, 7); for (const s of [-1, 1]) k.cyl([s * 0.34, 0.96, 0.4], [s * 0.34, 0.98, 0.62], 0.016, 0.016, 6); PL(k, 0xf2efe6, 0.6); k.box(0.44, 0.09, 0.012, 0, 0.86, -0.442, { b: 0 }); k.pop();
}
/** Glass case on wheels with bánh tráng trộn, a press for sugar cane, and a parasol; the seller stands north of it, children south. */
export function snacks(k: Kit, x: number, y: number, z: number) {
  const fine = good(k); k.push(x, y, z, 0); PL(k, 0xd9dedc, 0.3); k.box(1.5, 0.5, 0.62, 0, 0.6, 0, { b: 0.012 }); k.box(1.56, 0.035, 0.7, 0, 0.87, 0, { b: 0.008 }); PL(k, 0xd9402f, 0.5); k.box(1.42, 0.34, 0.012, 0, 0.6, 0.317, { b: 0 }); PL(k, 0xffe27a, 0.5); k.box(1.2, 0.05, 0.012, 0, 0.7, 0.325, { b: 0 }); k.box(0.86, 0.05, 0.012, 0, 0.56, 0.325, { b: 0 });
  PL(k, 0x1b1d1c, 0.8); for (const s of [-1, 1]) k.cyl([s * 0.62, 0.19, 0.3], [s * 0.62, 0.19, 0.35], 0.19, 0.19, fine ? 16 : 8);
  PL(k, 0x9aa3a2, 0.3); for (const a of [-0.72, 0.12]) for (const b of [-0.3, 0.3]) k.box(0.022, 0.5, 0.022, a, 1.13, b, { b: 0 }); k.box(0.88, 0.025, 0.64, -0.3, 1.385, 0, { b: 0 }); k.box(0.84, 0.012, 0.58, -0.3, 1.12, 0, { b: 0 });
  // trays: rice paper strips, mango, quail eggs, herbs; above them bags ready to go
  ([[0xe9b25a, 0], [0xf3c94a, 1], [0xe9e2cf, 2], [0x4f8a3a, 3]] as const).forEach(([c, i]) => { PL(k, c, 0.8); k.box(0.17, 0.09, 0.44, -0.62 + i * 0.21, 0.94, 0, { b: fine ? 0.02 : 0 }); if (fine) for (let j = 0; j < 8; j++) k.box(0.05, 0.02, 0.06, -0.62 + i * 0.21 + (k.rnd() - 0.5) * 0.1, 0.99, (k.rnd() - 0.5) * 0.36, { r: [k.rnd(), k.rnd() * 3, 0], b: 0 }); });
  for (let i = 0; i < 5; i++) { PL(k, [0xe08a3a, 0xd9602f, 0xf0c04a][i % 3], 0.35); k.box(0.12, 0.15, 0.07, -0.62 + i * 0.16, 1.2, 0.08, { b: fine ? 0.02 : 0 }); }
  PL(k, 0xb8c0bf, 0.25); k.box(0.34, 0.42, 0.4, 0.48, 1.1, 0, { b: 0.012 }); for (const h of [1.05, 1.17]) k.cyl([0.3, h, 0.24], [0.66, h, 0.24], 0.05, 0.05, fine ? 14 : 7); PL(k, 0xa9b04a, 0.7); for (let i = 0; i < 6; i++) k.cyl([0.36 + i * 0.045, 0.88, -0.26], [0.4 + i * 0.045, 1.95, -0.2], 0.018, 0.018, 6);
  PL(k, 0x8f9694, 0.4); k.cyl([-0.05, 0.88, -0.28], [-0.05, 2.35, -0.28], 0.02, 0.02, 7); const R = 1.05, n = fine ? 16 : 8; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2; PL(k, i % 2 ? 0xf6f1e6 : 0xd9402f, 0.7); k.sheet(1, 1, (u, v) => { const q = a + (b - a) * u; return [-0.05 + Math.cos(q) * R * v, 2.38 - 0.34 * v * v, -0.1 + Math.sin(q) * R * v]; }, { two: true }); }
  k.pop();
}
