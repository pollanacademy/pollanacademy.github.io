/** The hall in one mesh, with its light in the corners; the panes and the floor apart. */
import * as THREE from 'three';
import { hex, Kit, type V3 } from '../world/kit.ts';
import { rng } from '../core/noise.ts';
import { BAY, COURT, DOOR, FRONT, LAMPS, LIFTED, PARKED, ROOM as R, SLATS, WALL } from './plan.ts';
import { lit } from './light.ts';
import { FULL, M } from './skin.ts';
import { furniture, leaves } from './furniture.ts';

const INK = 0x1b1c1e, WOOD = 0x6d4c33, STONE = 0x4b4845, BRASS = 0xb08a52;
const set = (k: Kit, kind: number, c: number, rough = 1, metal = 0, vary = 0) => k.mat(kind, c, { weather: 0, vary, rough, metal });
/** A flat piece with enough corners to carry a soft change of light. `u` and `v` are whole edges, u x v points at the viewer. */
export function flat(k: Kit, o: V3, u: V3, v: V3, step: number) {
  const lu = Math.hypot(...u), lv = Math.hypot(...v), nu = Math.max(1, Math.round(lu / step)), nv = Math.max(1, Math.round(lv / step)), s = k.n, n: V3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  k.fresh1(); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = i / nu, b = j / nv; k.v(o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b, o[2] + u[2] * a + v[2] * b, n[0], n[1], n[2], a * lu, b * lv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = s + j * (nu + 1) + i; k.quad(a, a + 1, a + nu + 2, a + nu + 1); }
}
/** Upright laths in front of a wall that runs from `o` along `u`. */
function laths(k: Kit, o: V3, u: V3, h: number, w: number, gap: number, deep: number) {
  const len = Math.hypot(u[0], u[2]), d: V3 = [u[0] / len, 0, u[2] / len], out: V3 = [-d[2], 0, d[0]], n = Math.floor(len / (w + gap)), up: V3 = [0, h, 0];
  for (let i = 0; i < n; i++) {
    const a = (i + 0.5) * (len / n) - w / 2, p: V3 = [o[0] + d[0] * a + out[0] * deep, o[1], o[2] + d[2] * a + out[2] * deep]; k.ao = 1; k.fresh1(); const c = 0.86 + 0.24 * k.rnd();
    k.setTint(hex(WOOD).map(v => v * c) as V3); const shift = k.n; flat(k, p, [d[0] * w, 0, d[2] * w], up, 0.7); swap(k, shift, i * 0.37);
    k.ao = 0.42; for (const s of [0, 1]) { const q: V3 = [p[0] + d[0] * w * s, p[1], p[2] + d[2] * w * s]; flat(k, s ? q : [q[0] - out[0] * deep, q[1], q[2] - out[2] * deep], (s ? [-out[0] * deep, 0, -out[2] * deep] : [out[0] * deep, 0, out[2] * deep]) as V3, up, 1.2); } k.ao = 1;
  }
}
/** The grain runs upward. */
function swap(k: Kit, from: number, move: number) { const uv = (k as unknown as { uvs: Float32Array }).uvs; for (let i = from; i < k.n; i++) { const t = uv[i * 2]; uv[i * 2] = uv[i * 2 + 1] + move * 5; uv[i * 2 + 1] = t + move; } }

function shell(k: Kit) {
  // the wall with the name: big dark slabs, a slot of light above
  set(k, M.stone, STONE, 0.5); flat(k, [WALL.x0, 0, R.z0], [WALL.x1 - WALL.x0, 0, 0], [0, R.h, 0], 0.26);
  set(k, M.plain, INK, 1.2); k.box(WALL.x1 - WALL.x0, 0.2, 0.05, (WALL.x0 + WALL.x1) / 2, 4.98, -6.72, { b: 0.004 });
  set(k, M.metal, BRASS, 0.5, 0.9); k.box(0.03, R.h, 0.05, WALL.x1 + 0.02, R.h / 2, R.z0 + 0.03, { b: 0.004 }); k.box(0.03, R.h, 0.05, WALL.x0 - 0.02, R.h / 2, R.z0 + 0.03, { b: 0.004 });
  // timber behind the second gallery and behind the motorbikes
  set(k, M.plain, 0x0e0d0c, 1.6); flat(k, [R.x0 - 0.06, 0, R.z1], [0, 0, R.z0 - R.z1], [0, R.h, 0], 0.6);
  set(k, M.wood, WOOD, 0.9); laths(k, [R.x0 - 0.06, 0.1, R.z1 - 0.1], [0, 0, R.z0 - R.z1 + 0.1], R.h - 0.1, 0.055, 0.045, 0.06);
  // far side: slabs again, darker
  set(k, M.stone, 0x6d6964, 0.7); flat(k, [R.x1, 0, R.z0], [0, 0, R.z1 - R.z0], [0, R.h, 0], 0.5);
  set(k, M.plain, INK, 1.1); for (const [a, b] of [[R.x0, FRONT.x0], [FRONT.x1, R.x1]]) flat(k, [b, 0, R.z1], [a - b, 0, 0], [0, R.h, 0], 0.6); flat(k, [FRONT.x1, FRONT.h, R.z1], [FRONT.x0 - FRONT.x1, 0, 0], [0, R.h - FRONT.h, 0], 0.5);
  // ceiling: black, with deep black fins under it
  set(k, M.plain, 0x101113, 1.6); flat(k, [R.x0, R.h, R.z0], [R.x1 - R.x0, 0, 0], [0, 0, R.z1 - R.z0], 1.2);
  set(k, M.plain, 0x1c1d1f, 1.2); for (let x = R.x0 + 0.4; x < R.x1; x += 0.6) if (Math.abs(Math.abs(x) - 8.9) > 0.12) { const o: V3 = [x - 0.02, 5.2, R.z0 + 0.3], len = R.z1 - R.z0 - 0.3; k.box(0.035, 0.24, len, x, 5.08, o[2] + len / 2, { b: 0 }); }
  set(k, M.plain, 0x0c0c0d, 1.2); for (const [x, z, w, d] of [[(WALL.x0 + WALL.x1) / 2, R.z0 + 0.02, WALL.x1 - WALL.x0, 0.03], [R.x1 - 0.02, 1.1, 0.03, 16.6]]) k.box(w, 0.1, d, x, 0.05, z, { b: 0 });
}
/** Tall glass at the back, and the court behind it: a pale wall, gravel, bamboo, sky. Its light is that of the open air. */
function court(k: Kit) {
  const { x0, x1, h, deep } = COURT, z = R.z0, w = x1 - x0, back = z - deep; set(k, M.metal, INK, 0.8, 0.5); for (let i = 0; i <= 3; i++) k.box(0.05, h, 0.12, x0 + (w * i) / 3, h / 2, z, { b: 0.004 }); k.box(w, 0.06, 0.12, (x0 + x1) / 2, 0.03, z, { b: 0.004 }); k.box(w, 0.1, 0.12, (x0 + x1) / 2, h, z, { b: 0.004 });
  set(k, M.plain, INK, 1.1); flat(k, [x0 - 0.1, h, z + 0.02], [w + 0.2, 0, 0], [0, R.h - h, 0], 0.5);
  set(k, M.concrete, 0xd9d3c8, 1.6); flat(k, [x0 - 3, 0, back], [w + 10, 0, 0], [0, 3.1, 0], 0.5); k.box(w + 10, 0.08, 0.3, (x0 + x1) / 2 + 2, 3.14, back, { b: 0.01 }); set(k, M.concrete, 0x9b968c, 1.8); flat(k, [x0 - 3, -0.02, z - 0.07], [w + 10, 0, 0], [0, 0, back - z], 0.6);
  k.mat(M.lamp, 0xffffff, { weather: 0, vary: 0, glow: 2.3 / 24 }); k.setTint([0.80, 0.92, 1]); flat(k, [x0 - 9, 2.6, back - 3], [w + 18, 0, 0], [0, 9, 0], 9);
  const r = rng(41), n = k.detail > 0.6 ? 44 : 26; for (let i = 0; i < n; i++) {
    const x = x0 - 1 + ((i + r()) * (w + 4.5)) / n, y = back + 0.3 + r() * 1.3, tall = 3.4 + r() * 2, lx = (r() - 0.5) * 1.1, lz = 0.2 + r() * 0.8, at = (t: number): V3 => [x + lx * t * t, tall * t, y + lz * t * t];
    set(k, M.plain, [0x5f7a34, 0x74883e, 0x4c6a30][i % 3], 0.8); k.tube([at(0), at(0.5), at(1)], 0.012 + 0.008 * r(), 5); for (let j = 0; j < 7; j++) { const q = at(0.3 + j * 0.11); leaves(k, q[0], q[1], q[2], 5, 0.34 + 0.1 * r(), [0x47702c, 0x5f8638, 0x365a26][(i + j) % 3], i * 7 + j, 0.075); }
  }
  set(k, M.stone, 0x77736c, 1.4); for (const [x, s] of [[6.6, 0.34], [7.2, 0.2], [10.6, 0.42]]) k.lathe([[0.001, 0], [s, 0], [s * 1.06, s * 0.4], [s * 0.7, s * 0.8], [0.001, s * 0.9]], 12, x, -0.02, z - 1.5);
}
function lamps(k: Kit) {
  const shine = (l: (typeof LAMPS)[number]) => { const [r, g, b] = l.glow, top = Math.max(r, g, b); k.mat(M.lamp, 0xffffff, { weather: 0, vary: 0, glow: top / 24 }); k.setTint([Math.sqrt(r / top), Math.sqrt(g / top), Math.sqrt(b / top)]); const hu = Math.hypot(...l.u), hv = Math.hypot(...l.v); if (Math.abs(l.u[0]) > 0 && l.v[2]) face(k, l.at, hu, hv); };
  for (const l of LAMPS) if (!l.hidden) shine(l);
  set(k, M.metal, 0x1d1e20, 0.8, 0.5);
  for (let i = 0; i < SLATS.n; i++) { const z = SLATS.z + (i - (SLATS.n - 1) / 2) * SLATS.pitch, y = SLATS.y; for (const s of [-1, 1]) k.box(SLATS.half * 2 + 0.06, 0.075, 0.018, 0, y + 0.022, z + s * (SLATS.w + 0.009), { b: 0.003 }); k.box(SLATS.half * 2 + 0.06, 0.012, SLATS.w * 2 + 0.02, 0, y + 0.06, z, { b: 0 }); for (const s of [-1, 1]) { k.box(0.02, 0.075, SLATS.w * 2, s * (SLATS.half + 0.02), y + 0.022, z, { b: 0.002 }); k.cyl([s * 3.4, y + 0.06, z], [s * 3.4, R.h, z], 0.004, 0.004, 4, false); } }
  for (const l of LAMPS) if (Math.abs(l.at[1] - 3.5) < 0.01) { for (const s of [-1, 1]) { k.box(3.44, 0.05, 0.012, l.at[0], 3.512, l.at[2] + s * 0.096, { b: 0.002 }); k.cyl([l.at[0] + s * 1.2, 3.53, l.at[2]], [l.at[0] + s * 1.2, R.h, l.at[2]], 0.004, 0.004, 4, false); } k.box(3.44, 0.01, 0.2, l.at[0], 3.533, l.at[2], { b: 0 }); }
  for (const x of [-8.9, 8.9]) for (const s of [-1, 1]) k.box(0.02, 0.1, 15.2, x + s * 0.06, 5.02, 1.1, { b: 0 });
}
/** The shining side of a lamp, seen from below. */
function face(k: Kit, at: V3, hu: number, hv: number) { const s = k.n; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.v(at[0] + a * hu, at[1], at[2] + b * hv, 0, -1, 0, a, b); k.quad(s, s + 1, s + 2, s + 3); }

function workshop(k: Kit) {
  const B = BAY, r = rng(12); set(k, M.concrete, 0x8a8f91, 0.6); flat(k, [B.x0, 0.004, B.z1], [B.x1 - B.x0, 0, 0], [0, 0, B.z0 - B.z1], 0.4);
  set(k, M.plain, 0x9da3a5, 1.3); flat(k, [B.x0, 0, B.z0], [B.x1 - B.x0, 0, 0], [0, B.h, 0], 0.4); flat(k, [B.x0, 0, B.z1], [0, 0, B.z0 - B.z1], [0, B.h, 0], 0.5); flat(k, [B.x1, 0, B.z0], [0, 0, B.z1 - B.z0], [0, B.h, 0], 0.5);
  set(k, M.plain, 0x1a1b1d, 1.5); flat(k, [B.x0, B.h, B.z0], [B.x1 - B.x0, 0, 0], [0, 0, B.z1 - B.z0], 0.8);
  // hazard line round the lift
  set(k, M.plain, 0xd9a520, 0.9); for (const z of [-11.05, -8.75]) k.box(3.5, 0.004, 0.06, LIFTED.x, 0.008, z, { b: 0 }); for (const x of [-1.75, 1.75]) k.box(0.06, 0.004, 2.36, LIFTED.x + x, 0.008, -9.9, { b: 0 });
  // lift: a table on crossed arms
  k.push(LIFTED.x, 0, LIFTED.z, LIFTED.yaw - Math.PI / 2); set(k, M.metal, 0xb3261c, 0.7, 0.2); k.box(2.3, 0.05, 0.62, 0, LIFTED.y - 0.026, 0, { b: 0.008 }); set(k, M.metal, 0x55595c, 0.9, 0.5); for (let i = -5; i <= 5; i++) k.box(0.02, 0.006, 0.5, i * 0.2, LIFTED.y + 0.002, 0, { b: 0 });
  set(k, M.metal, 0xb3261c, 0.7, 0.2); k.box(2.1, 0.07, 0.6, 0, 0.05, 0, { b: 0.01 }); for (const z of [-0.24, 0.24]) { k.beam([-0.85, 0.1, z], [0.85, LIFTED.y - 0.07, z], 0.03, 0.07, { b: 0.004 }); k.beam([0.85, 0.1, z * 0.86], [-0.85, LIFTED.y - 0.07, z * 0.86], 0.03, 0.07, { b: 0.004 }); } set(k, M.metal, 0xc9ccce, 0.5, 0.9); k.cyl([-0.3, 0.12, 0], [0.25, LIFTED.y - 0.25, 0], 0.035, 0.022, 10); k.pop();
  // bench along the back with drawers, a vice, a board of tools
  const bx = -9.2, bz = B.z0 + 0.36; set(k, M.wood, 0xa87c50, 0.8, 0, 0.03); k.box(4.6, 0.05, 0.72, bx, 0.92, bz, { b: 0.008 }); set(k, M.plain, 0xb3261c, 0.6); for (const x of [-1.75, 1.75]) { k.box(0.9, 0.86, 0.62, bx + x, 0.46, bz, { b: 0.01 }); }
  for (const x of [-1.75, 1.75]) for (let i = 0; i < 5; i++) { set(k, M.plain, 0xc22c20, 0.6); k.box(0.84, 0.145, 0.02, bx + x, 0.14 + i * 0.162, bz + 0.318, { b: 0.005 }); set(k, M.metal, 0xd8dadb, 0.5, 0.9); k.box(0.7, 0.014, 0.022, bx + x, 0.195 + i * 0.162, bz + 0.335, { b: 0.003 }); }
  set(k, M.plain, 0x2c3033, 1.1); k.box(4.4, 1.1, 0.025, bx, 1.72, B.z0 + 0.03, { b: 0.004 });
  for (let i = 0; i < 13; i++) { const x = bx - 2.05 + i * 0.16, l = 0.16 + (i % 7) * 0.035; set(k, M.metal, 0xc6cacc, 0.5, 0.95); k.box(0.02, l, 0.008, x, 2.12 - l / 2, B.z0 + 0.055, { b: 0.002 }); for (const e of [0, 1]) k.push(x, 2.12 - l * e, B.z0 + 0.055, 0, Math.PI / 2).lathe([[0.012, -0.005], [0.024, -0.005], [0.024, 0.005], [0.012, 0.005], [0.012, -0.005]], 10).pop(); }
  for (let i = 0; i < 7; i++) { const x = bx + 0.35 + i * 0.13; set(k, M.plain, [0xc22c20, 0xe0a91e, 0x2a5fa8][i % 3], 0.7); k.cyl([x, 2.14, B.z0 + 0.06], [x, 2.02, B.z0 + 0.06], 0.014, 0.017, 8); set(k, M.metal, 0xc6cacc, 0.5, 0.95); k.cyl([x, 2.02, B.z0 + 0.06], [x, 1.84 + (i % 3) * 0.03, B.z0 + 0.06], 0.005, 0.004, 6); }
  for (let i = 0; i < 6; i++) { const x = bx + 1.38 + i * 0.13, d = 0.03 + i * 0.004; set(k, M.metal, 0xa9adb0, 0.6, 0.9); k.push(x, 1.95, B.z0 + 0.07, 0, Math.PI / 2).lathe([[0.001, -0.02], [d, -0.02], [d, 0.02], [0.001, 0.02]], 12).pop(); }
  set(k, M.metal, 0x2a4c74, 0.7, 0.4); k.box(0.16, 0.12, 0.2, bx - 0.4, 1.01, bz + 0.12, { b: 0.012 }); k.box(0.12, 0.1, 0.05, bx - 0.4, 1.1, bz + 0.25, { b: 0.008 }); for (let i = 0; i < 6; i++) { set(k, M.plain, [0xd8d6cf, 0x2a5fa8, 0xe0a91e, 0x32353a][i % 4], 0.6); k.lathe([[0.001, 0], [0.036, 0], [0.036, 0.16], [0.018, 0.2], [0.018, 0.22], [0.001, 0.22]], 12, bx + 0.3 + i * 0.1, 0.946, bz - 0.2 + r() * 0.05); }
  // tyres on a rack
  set(k, M.metal, 0x3a3d40, 0.8, 0.5); for (const z of [-12.3, -10.4]) for (const x of [-5.55, -5.15]) k.box(0.045, 2.3, 0.045, x, 1.15, z, { b: 0.004 }); for (const y of [0.25, 0.98, 1.7]) for (const x of [-5.5, -5.2]) k.box(0.035, 0.035, 1.9, x, y, -11.35, { b: 0 });
  for (const [y, n] of [[0.25, 7], [0.98, 9], [1.7, 9]]) for (let i = 0; i < n; i++) { const w = 1.7 / n, z = -12.2 + (i + 0.5) * w; k.push(-5.35, y + 0.27, z, 0, Math.PI / 2); set(k, M.plain, 0x222325, 1.7, 0, 0.05); const h = w * 0.42; k.lathe([[0.17, -h], [0.27, -h], [0.295, -h * 0.6], [0.295, h * 0.6], [0.27, h], [0.17, h], [0.17, -h]], 20); k.pop(); }
  // the glass wall: slim black frame, sheets with green edges, a door
  set(k, M.metal, INK, 0.8, 0.5); const w = B.x1 - B.x0; k.box(w, 0.07, 0.06, B.x0 + w / 2, 0.035, B.z1, { b: 0.004 }); k.box(w, 0.1, 0.07, B.x0 + w / 2, 3.35, B.z1, { b: 0.004 }); k.box(0.06, 3.4, 0.07, B.x0 + 0.03, 1.7, B.z1, { b: 0.004 });
  set(k, M.plain, 0x1a1b1d, 1.2); flat(k, [B.x0, 3.4, B.z1 + 0.01], [w, 0, 0], [0, R.h - 3.4, 0], 0.5);
  for (let i = 1; i < 5; i++) { const x = B.x0 + (w * i) / 5; set(k, M.plain, 0x4f8a74, 0.3); k.box(0.012, 3.24, 0.014, x, 1.69, B.z1, { b: 0 }); }
  set(k, M.metal, 0xc6cacc, 0.5, 0.95); const dx = B.x0 + w * 0.8 - 0.12; for (const z of [-0.05, 0.05]) k.cyl([dx, 0.7, B.z1 + z], [dx, 1.6, B.z1 + z], 0.012, 0.012, 10);
}
function front(k: Kit) {
  const n = 12, w = (FRONT.x1 - FRONT.x0) / n, z = R.z1 - 0.06; set(k, M.metal, INK, 0.8, 0.5); k.box(FRONT.x1 - FRONT.x0, 0.06, 0.12, 0, 0.03, z, { b: 0.004 }); k.box(FRONT.x1 - FRONT.x0, 0.12, 0.14, 0, FRONT.h - 0.02, z, { b: 0.004 });
  for (let i = 0; i <= n; i++) { const x = FRONT.x0 + i * w; if (Math.abs(x - DOOR.x) < DOOR.w / 2 - 0.1) { k.box(0.05, FRONT.h - DOOR.h, 0.12, x, (FRONT.h + DOOR.h) / 2, z, { b: 0.004 }); continue; } k.box(0.05, FRONT.h, 0.12, x, FRONT.h / 2, z, { b: 0.004 }); }
  for (const s of [-1, 1]) k.box(0.07, DOOR.h, 0.14, DOOR.x + (s * DOOR.w) / 2, DOOR.h / 2, z, { b: 0.004 }); k.box(DOOR.w, 0.08, 0.14, DOOR.x, DOOR.h, z, { b: 0.004 });
}
const pane = (k: Kit, o: V3, u: V3, v: V3) => { const s = k.n, n: V3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) k.v(o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b, o[2] + u[2] * a + v[2] * b, ...n, a, b); k.quad(s, s + 1, s + 2, s + 3); };

/** Light for every corner of a mesh; corners that share a place and a side share the work. */
export function* bake(g: THREE.BufferGeometry): Generator<number> {
  const p = g.getAttribute('position'), n = g.getAttribute('normal'), s = g.getAttribute('aSurf'), out = new Uint8Array(p.count * 3), seen = new Map<number, number>(), l: V3 = [0, 0, 0];
  for (let i = 0; i < p.count; i++) {
    if ((s.getX(i) & 31) === M.lamp) continue; const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = n.getX(i), b = n.getY(i), c = n.getZ(i), q = (v: number, m: number) => Math.round(v * m), key = ((((q(x + 13, 12) * 90 + q(y, 12)) * 300 + q(z + 13, 12)) * 5 + q(a, 2) + 2) * 5 + q(b, 2) + 2) * 5 + q(c, 2) + 2, old = seen.get(key);
    if (old !== undefined) { out.copyWithin(i * 3, old * 3, old * 3 + 3); continue; } seen.set(key, i); if (z < R.z0 - 0.065 && x > WALL.x1 - 3.1 && !(x < WALL.x1 && z > R.z0 - 0.5)) { const e = 0.8 + 0.6 * b + 0.45 * Math.max(0, c) + 0.2 * y * (1 - Math.abs(b)); l[0] = e * 1.0; l[1] = e * 1.02; l[2] = e * 0.98; } else lit([x, y, z], [a, b, c], l); for (let j = 0; j < 3; j++) out[i * 3 + j] = Math.min(255, Math.sqrt(l[j] / FULL) * 255); if (seen.size % 400 === 0) yield i / p.count;
  }
  g.setAttribute('aLit', new THREE.BufferAttribute(out, 3, true)); g.deleteAttribute('aH');
}
/** How much light is left under and close around what is parked, so that it stands on the floor. */
function under(x: number, z: number) {
  let s = 1; for (const p of PARKED) { const car = p.id === 'gt3', hx = car ? 0.84 : 0.14, hz = car ? 2.1 : 0.85, c = Math.cos(p.yaw), n = Math.sin(p.yaw), a = Math.abs((x - p.x) * c - (z - p.z) * n) - hx, b = Math.abs((x - p.x) * n + (z - p.z) * c) - hz, g = Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0), t = Math.min(1, Math.max(0, (g + 0.3) / 0.45)); s *= 1 - (car ? 1 : 0.7) * (0.62 * (1 - t * t * (3 - 2 * t)) + 0.33 * Math.exp(-Math.max(g + 0.1, 0) * 2.8)); }
  return Math.max(0.03, s);
}
/** The same for the floor, as a picture. */
export function* floorLight(step: number): Generator<number, THREE.DataTexture> {
  const w = Math.round((R.x1 - R.x0) / step), h = Math.round((R.z1 - R.z0) / step), d = new Uint16Array(w * h * 4), l: V3 = [0, 0, 0], half = THREE.DataUtils.toHalfFloat;
  for (let j = 0; j < h; j++) { for (let i = 0; i < w; i++) { const x = R.x0 + ((i + 0.5) * (R.x1 - R.x0)) / w, z = R.z0 + ((j + 0.5) * (R.z1 - R.z0)) / h, s = under(x, z); lit([x, 0, z], [0, 1, 0], l); for (let c = 0; c < 3; c++) l[c] *= s; const q = (j * w + i) * 4; for (let c = 0; c < 3; c++) d[q + c] = half(l[c]); d[q + 3] = half(1); } yield j / h; }
  const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
export function hall(detail: number): { solid: THREE.BufferGeometry; glass: THREE.BufferGeometry } {
  const k = new Kit(() => 0, detail, 77), g = new Kit(() => 0, detail, 78); shell(k); lamps(k); workshop(k); front(k); court(k); furniture(k);
  for (let i = 0; i < 5; i++) { const w = (BAY.x1 - BAY.x0) / 5; pane(g, [BAY.x0 + i * w + 0.01, 0.07, BAY.z1], [w - 0.02, 0, 0], [0, 3.24, 0]); }
  const w = (FRONT.x1 - FRONT.x0) / 6; for (let i = 0; i < 6; i++) pane(g, [FRONT.x0 + i * w, 0.06, R.z1 - 0.06], [w, 0, 0], [0, FRONT.h - 0.06, 0]);
  const glass = g.build(); for (const a of ['aCol', 'aSurf', 'aH', 'uv']) glass.deleteAttribute(a); return { solid: k.build(), glass };
}
