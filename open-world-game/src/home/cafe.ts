/** The café below the shop house: counter, tables and sign as far as they are paid for, somebody behind the counter, and guests who sit down. */
import * as THREE from 'three';
import type { Collider } from '../core/collide.ts';
import { BENCH, Human, randomLook } from '../people/human.ts';
import type { Motion } from '../people/types.ts';
import { roundTable, stool } from '../town/bits.ts';
import { Signs } from '../town/signs.ts';
import { L } from '../world/bake.ts';
import { Kit, type V3 } from '../world/kit.ts';
import { BRASS, S, chrome, gloss, lamp, soft, wood } from './craft.ts';
import { roomAt, type Home } from './home.ts';
import type { Light } from './light.ts';
import { UPGRADES, has, type ShopSave } from './shop.ts';

const TABLES: [number, number][] = [[-1.75, -6.5], [-1.75, -4.5], [0.05, -6.5], [0.05, -4.5]], OUT = 0.6, BOARD = { bg: '#2a1b12', ink: '#ffe9c4', sub: '#e2b260' };
/** Table and side; those of the added tables come last. */
const GUESTS: [number, 1 | -1][] = [[0, -1], [0, 1], [1, 1], [2, 1], [2, -1], [3, -1]], [CX, CZ] = [-0.95, -1.72];
const open = (s: ShopSave) => (has(s, 'tables') ? 4 : 2);
/** Coffee with milk over ice, the way it is drunk here. */
function glass(k: Kit, x: number, y: number, z: number, kind = 0) { gloss(k, [0xb98a5a, 0xd9a860, 0xe08a4a, 0x9fb85a][kind % 4], 0.12).lathe([[0.001, 0.004], [0.026, 0], [0.034, 0.1], [0.001, 0.1]], 12, x, y, z); gloss(k, 0xeef3f3, 0.08).lathe([[0.034, 0.1], [0.036, 0.122], [0.033, 0.122], [0.031, 0.1]], 12, x, y, z); for (let i = 0; i < 3; i++) k.box(0.018, 0.018, 0.018, x + Math.cos(i * 2.1) * 0.014, y + 0.1, z + Math.sin(i * 2.1) * 0.014, { r: [i, i * 2, 0], b: 0.003 }); k.mat(L.plain, 0xf4f1e6, { weather: 0 }).cyl([x, y + 0.03, z], [x + 0.03, y + 0.18, z + 0.01], 0.003, 0.003, 5); }

function draw(k: Kit, sg: Signs, neon: Signs, h: Home, s: ShopSave) {
  const g = k.glowFn, dark = (f: () => void) => { k.glowFn = null; f(); k.glowFn = g; };
  // counter: fluted timber, a stone top, a foot rail
  k.push(CX, 0, CZ, Math.PI); wood(k, 0x7a4a30); k.box(2.8, 0.94, 0.5, 0, 0.5, 0, { b: 0.01 }); const n = k.detail < 0.6 ? 24 : 46; for (let i = 0; i < n; i++) k.box((2.8 / n) * 0.62, 0.84, 0.03, -1.4 + ((i + 0.5) * 2.8) / n, 0.52, 0.255, { b: k.detail < 0.6 ? 0 : 0.01, g: 'y' }); gloss(k, 0x211d1a, 0.6).box(2.7, 0.09, 0.46, 0, 0.045, 0, { b: 0 }); k.mat(L.stone, 0xece7dd, { weather: 0, rough: 0.3 }).box(2.94, 0.045, 0.66, 0, 0.995, 0.01, { b: 0.01 }); chrome(k, BRASS, 0.5).cyl([-1.35, 0.17, 0.36], [1.35, 0.17, 0.36], 0.014, 0.014, 10); dark(() => k.mat(L.plain, 0xffdca0, { weather: 0, vary: 0, glow: 0.7 }).box(2.76, 0.012, 0.012, 0, 0.962, 0.3, { b: 0 }));
  // till with a screen, and the stand for paying by phone: a pattern made up here, no code of anybody
  gloss(k, 0x24282b, 0.4); k.push(-0.9, 1.02, 0.02, Math.PI).box(0.3, 0.1, 0.32, 0, 0.05, 0, { b: 0.01 }); k.push(0, 0.1, -0.02, 0, -0.35).box(0.3, 0.21, 0.016, 0, 0.12, 0, { b: 0.006 }); dark(() => { lamp(k, 0xeaf2f4, 0.55).box(0.276, 0.186, 0.002, 0, 0.12, 0.009, { b: 0 }); lamp(k, 0x3f8f7a, 0.6).box(0.276, 0.03, 0.002, 0, 0.198, 0.0095, { b: 0 }); for (let i = 0; i < 6; i++) lamp(k, [0xe2b260, 0x9ac0a8, 0xd98c6a][i % 3], 0.5).box(0.076, 0.05, 0.002, -0.088 + (i % 3) * 0.088, 0.142 - Math.floor(i / 3) * 0.062, 0.0095, { b: 0 }); }); k.pop(); k.pop();
  k.push(-0.52, 1.02, 0.18, 0, -0.2); gloss(k, 0x2f8f7a, 0.35).box(0.13, 0.19, 0.008, 0, 0.1, 0, { b: 0.004 }).box(0.13, 0.012, 0.09, 0, 0.006, -0.03, { b: 0.004 }); gloss(k, 0xfafaf7, 0.5).box(0.11, 0.11, 0.002, 0, 0.095, 0.005, { b: 0 }); k.mat(L.plain, 0x1c2426, { weather: 0, vary: 0 }); for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { const c = (i < 3 && j < 3) || (i > 5 && j > 5); if (c ? (i % 6) !== 1 || (j % 6) !== 1 : (i * 7 + j * 11 + i * j * 3) % 5 < 2) k.box(0.0105, 0.0105, 0.001, -0.044 + i * 0.011, 0.051 + j * 0.011, 0.0065, { b: 0 }); } k.pop();
  // phin filters and glasses waiting
  for (let i = 0; i < 3; i++) { const x = -0.2 + i * 0.13; chrome(k, 0xc9cdcd, 0.4).lathe([[0.05, 0.1], [0.052, 0.104], [0.036, 0.106], [0.036, 0.16], [0.04, 0.162], [0.001, 0.172]], 14, x, 1.02, -0.02); gloss(k, 0x3a2114, 0.15).lathe([[0.001, 0.003], [0.03, 0], [0.036, 0.1], [0.001, 0.05]], 14, x, 1.02, -0.02); }
  if (has(s, 'counter')) {
    // a glass case with what was baked this morning, and the big machine
    gloss(k, 0x2b211a, 0.4).box(1.0, 0.03, 0.44, 0.78, 1.03, 0.02, { b: 0.006 }).box(1.0, 0.03, 0.36, 0.78, 1.46, -0.02, { b: 0.006 }); chrome(k, BRASS, 0.5); for (const e of S) { k.beam([0.78 + e * 0.49, 1.04, 0.22], [0.78 + e * 0.49, 1.45, 0.14], 0.012, 0.012, { b: 0 }); k.box(0.012, 0.42, 0.012, 0.78 + e * 0.49, 1.25, -0.18, { b: 0 }); } gloss(k, 0xe9efee, 0.1).box(0.96, 0.008, 0.36, 0.78, 1.245, 0, { b: 0 }); dark(() => k.mat(L.plain, 0xffdca0, { weather: 0, vary: 0, glow: 0.85 }).box(0.92, 0.01, 0.014, 0.78, 1.44, 0.1, { b: 0 }));
    for (let i = 0; i < 6; i++) { k.mat(L.plain, 0xd6974e, { weather: 0, vary: 0.05, rough: 0.7 }); soft(k, 0.2, 0.06, 0.07, 0.42 + (i % 3) * 0.13, 1.085, -0.06 + Math.floor(i / 3) * 0.13, { r: 0.028, puff: 0.012, n: 4, rot: [0, 1.4, 0] }); } for (let i = 0; i < 5; i++) { gloss(k, [0xe9c25a, 0x8a5a3c, 0xf0e0c4][i % 3], 0.6).lathe([[0.001, 0], [0.05, 0], [0.052, 0.045], [0.001, 0.05]], 12, 0.42 + i * 0.17, 1.25, 0.02); gloss(k, 0xc4382e, 0.3).rock(0.012, 0.012, 0.012, 0.42 + i * 0.17, 1.306, 0.02, { det: 1, rough: 0, sq: 0 }); } for (let i = 0; i < 4; i++) { k.mat(L.plain, 0xe6bd76, { weather: 0, vary: 0.05, rough: 0.8 }).rock(0.045, 0.03, 0.045, 0.9 + (i % 2) * 0.13, 1.075, -0.06 + Math.floor(i / 2) * 0.13, { det: 1, rough: 0.05, sq: 0 }); }
    k.push(0.2, 1.018, -0.06); chrome(k, 0xd9dcdc, 0.45); soft(k, 0.5, 0.36, 0.38, 0, 0.23, -0.02, { r: 0.05, n: 5 }); gloss(k, 0x7f2a22, 0.25).box(0.46, 0.09, 0.02, 0, 0.32, 0.17, { b: 0.008 }); gloss(k, 0x24282b, 0.4).box(0.48, 0.03, 0.2, 0, 0.03, 0.2, { b: 0.006 }); chrome(k, 0xb9bdbd, 0.4); for (const e of S) { k.cyl([e * 0.12, 0.2, 0.2], [e * 0.12, 0.15, 0.2], 0.032, 0.032, 12); k.mat(L.plain, 0x24201d, { weather: 0 }).cyl([e * 0.12, 0.165, 0.22], [e * 0.12, 0.15, 0.36], 0.012, 0.014, 8); chrome(k, 0xb9bdbd, 0.4); } for (let i = 0; i < 8; i++) gloss(k, 0xf6f3ea, 0.3).lathe([[0.001, 0], [0.022, 0], [0.034, 0.05], [0.001, 0.05]], 10, -0.18 + (i % 4) * 0.12, 0.41, -0.1 + Math.floor(i / 4) * 0.1); k.pop();
  } else { k.push(0.7, 1.018, -0.02); gloss(k, 0xd9dedb, 0.3).lathe([[0.001, 0], [0.09, 0], [0.095, 0.24], [0.06, 0.3], [0.001, 0.31]], 18); gloss(k, 0x2f6f8f, 0.4).lathe([[0.096, 0.05], [0.097, 0.17]], 18); k.mat(L.plain, 0xcfa35c, { weather: 0, rough: 1.2 }).lathe([[0.14, 0], [0.17, 0.09], [0.16, 0.09], [0.13, 0.01]], 20, 0.4, 0, 0.02); for (let i = 0; i < 5; i++) { k.mat(L.plain, 0xd6974e, { weather: 0, vary: 0.05, rough: 0.7 }); soft(k, 0.2, 0.06, 0.07, 0.36 + i * 0.022, 0.07 + (i % 2) * 0.04, -0.05 + i * 0.03, { r: 0.028, puff: 0.012, n: 4, rot: [0, i * 0.7, 0] }); } k.pop(); }
  k.pop();
  // shelves at the back wall, the list of drinks over them
  k.push(CX, 0, 0, Math.PI); wood(k, 0x7a4a30); k.box(2.9, 0.86, 0.42, 0, 0.43, 0.22, { b: 0.01 }); k.mat(L.stone, 0xece7dd, { weather: 0, rough: 0.3 }).box(2.94, 0.04, 0.46, 0, 0.88, 0.23, { b: 0.008 }); wood(k, 0x8a5f42); for (const y of [1.3, 1.68]) { k.box(2.8, 0.035, 0.24, 0, y, 0.12, { b: 0.006 }); dark(() => k.mat(L.plain, 0xffdca0, { weather: 0, vary: 0, glow: 0.62 }).box(2.7, 0.008, 0.01, 0, y - 0.022, 0.22, { b: 0 })); wood(k, 0x8a5f42); }
  for (let i = 0; i < 22; i++) { const x = -1.28 + (i % 11) * 0.255, y = i < 11 ? 1.318 : 1.698, c = [0x5a3420, 0xe2c08a, 0x8fa05a, 0xb5543a, 0xf0ead8][(i * 3) % 5]; if (i % 4 === 3) { gloss(k, 0xf4f1e8, 0.3); for (let j = 0; j < 3; j++) k.lathe([[0.03, j * 0.05], [0.042, j * 0.05 + 0.07], [0.038, j * 0.05 + 0.07]], 12, x, y, 0.12); } else { gloss(k, c, 0.25).lathe([[0.001, 0], [0.05, 0], [0.052, 0.13], [0.04, 0.15], [0.001, 0.15]], 14, x, y, 0.12); wood(k, 0xb98a5a).lathe([[0.043, 0.15], [0.043, 0.175], [0.001, 0.178]], 14, x, y, 0.12); } }
  gloss(k, 0x2a1b12, 0.7).box(2.86, 0.72, 0.03, 0, 2.36, 0.02, { b: 0.006 }); wood(k, 0x8a5f42); for (const e of S) k.box(2.92, 0.04, 0.05, 0, 2.36 + e * 0.37, 0.025, { b: 0.006 }); [['CÀ PHÊ SỮA ĐÁ', '25.000 ₫'], ['BẠC XỈU', '29.000 ₫'], ['TRÀ ĐÀO', '35.000 ₫'], ['SINH TỐ BƠ', '39.000 ₫']].forEach(([a, b], i) => sg.face(k, 1.3, 0.31, (i % 2 ? 1 : -1) * 0.7, 2.525 - Math.floor(i / 2) * 0.33, 0.037, a, b, BOARD)); k.pop();
  // tables
  for (let i = 0; i < open(s); i++) { const [x, z] = TABLES[i]; roundTable(k, x, z, 0.33, 0xa06a44); for (const e of S) { stool(k, x + e * OUT, z, 0x8a5f42, 0); if (GUESTS.some(([t, u]) => t === i && u === e)) glass(k, x + e * 0.17, 0.735, z - 0.1 * e, i + (e > 0 ? 1 : 0)); } gloss(k, 0x7fae9a, 0.3).lathe([[0.001, 0], [0.03, 0], [0.034, 0.05], [0.018, 0.09], [0.022, 0.1]], 12, x, 0.735, z + 0.02); k.mat(L.plain, 0x4f8a45, { weather: 0 }); for (let j = 0; j < 3; j++) k.cyl([x, 0.82, z + 0.02], [x + Math.sin(j * 2.1) * 0.05, 0.98, z + 0.02 + Math.cos(j * 2.1) * 0.05], 0.002, 0.002, 4); gloss(k, 0xf6e6a0, 0.8); for (let j = 0; j < 3; j++) k.rock(0.02, 0.014, 0.02, x + Math.sin(j * 2.1) * 0.05, 0.985, z + 0.02 + Math.cos(j * 2.1) * 0.05, { det: 1, rough: 0.15, sq: 0 }); }
  // a glass globe over every table, and pictures along the wall
  TABLES.slice(0, open(s)).forEach(([x, z]) => { gloss(k, 0x2a211a, 0.5).cyl([x, 2.12, z], [x, h.h, z], 0.004, 0.004, 5, false); chrome(k, BRASS, 0.5).lathe([[0.001, 0], [0.035, 0], [0.03, 0.06], [0.001, 0.065]], 14, x, 2.07, z); dark(() => k.mat(L.plain, 0xffe6bd, { weather: 0, vary: 0, glow: 0.72 }).rock(0.11, 0.11, 0.11, x, 1.98, z, { det: k.detail < 0.6 ? 1 : 3, rough: 0, sq: 0 })); });
  [-3.4, -4.55, -5.5, -6.45].forEach((z, i) => { const w = i ? 0.62 : 0.9, t = i ? 0.82 : 0.62; k.push(-h.w / 2, 1.95, z, Math.PI / 2); wood(k, 0x4a2c1a).box(w + 0.06, t + 0.06, 0.026, 0, 0, 0.014, { b: 0.005 }); gloss(k, [0xe7d9bd, 0x2f6355, 0xf1e4cd, 0xd98c5a][i], 1).box(w, t, 0.004, 0, 0, 0.028, { b: 0 }); const disc = (c: number, r: number, x: number, y: number, d = 0.031) => { gloss(k, c, 1).cyl([x, y, 0.028], [x, y, d], r, r, 28); };
    if (i === 0) { disc(0xe0703a, 0.13, 0.12, 0.08); for (let j = 0; j < 3; j++) { gloss(k, [0x2f6f7f, 0x4f97a0, 0x9cc7c6][j], 1); const y = -0.02 - j * 0.09; k.sheet(24, 1, (u, v) => [(u - 0.5) * w, (1 - v) * y + v * -t / 2 + (1 - v) * 0.025 * Math.sin(u * 14 + j * 1.7), 0.0315 + j * 0.001], { two: true }); } }
    else if (i === 1) { gloss(k, 0xf4ead2, 1); k.sheet(14, 1, (u, v) => [(u - 0.5) * (0.34 - 0.12 * v), 0.02 - v * 0.2, 0.032], { two: true }); k.box(0.42, 0.018, 0.003, 0, -0.2, 0.032, { b: 0 }); for (const e of [-0.08, 0, 0.08]) k.tube(Array.from({ length: 9 }, (_, j): V3 => [e + 0.018 * Math.sin(j * 1.1), 0.07 + j * 0.022, 0.031]), 0.005, 4); }
    else if (i === 2) { gloss(k, 0x3f7a55, 1); for (let j = 0; j < 7; j++) { const a = -1.2 + j * 0.4; k.sheet(8, 2, (u, v) => { const r = u * 0.3, b = (v - 0.5) * 0.09 * Math.sin(Math.PI * Math.min(1, u * 1.02)); return [Math.sin(a) * r + Math.cos(a) * b, -0.24 + Math.cos(a) * r - Math.sin(a) * b, 0.0315 + j * 0.0004]; }, { two: true }); } }
    else { disc(0xf4ead2, 0.2, 0, 0.02); disc(0x5a3420, 0.15, 0, 0.02, 0.033); disc(0xd9b48a, 0.06, 0.03, 0.04, 0.035); } k.pop(); });
  // cold air and a camera, as everywhere now
  k.push(h.w / 2, 2.85, -2.2, -Math.PI / 2); gloss(k, 0xf5f6f4, 0.4); soft(k, 0.9, 0.28, 0.21, 0, 0, 0.11, { r: 0.045, n: 5 }); dark(() => lamp(k, 0xbfeaf5, 0.6).box(0.05, 0.02, 0.002, 0.3, 0.02, 0.216, { b: 0 })); k.pop(); k.push(-h.w / 2 + 0.12, 3.2, -h.d + 0.12, 2.4); gloss(k, 0xf2f3f1, 0.4).rock(0.06, 0.05, 0.06, 0, 0, 0, { det: 2, rough: 0, sq: 0 }); gloss(k, 0x17191b, 0.1).rock(0.035, 0.03, 0.03, 0, -0.014, 0.036, { det: 1, rough: 0, sq: 0 }); k.pop();
  // the wall people take pictures of: slats, waves of light, the name
  k.push(h.w / 2, 0, -4.5, -Math.PI / 2); if (has(s, 'sign')) {
    gloss(k, 0x23312f, 0.9).box(2.5, 1.5, 0.02, 0, 1.85, 0.012, { b: 0 }); wood(k, 0x8a5f42); const m = k.detail < 0.6 ? 20 : 38; for (let i = 0; i < m; i++) k.box(0.036, 1.5, 0.03, -1.23 + (i * 2.46) / (m - 1), 1.85, 0.035, { b: 0, g: 'y' }); neon.face(k, 1.7, 0.4, 0, 2.08, 0.075, 'Sóng Nhỏ', 'Cà phê nhà mình', { bg: '#3a2114', ink: '#ffe3ad', sub: '#ffc56b', line: '#ffc56b' });
    dark(() => [0x7fe0e6, 0xf6f8ff, 0xffb86a].forEach((c, j) => lamp(k, c, 0.95).tube(Array.from({ length: 29 }, (_, i): V3 => [-1.05 + (i / 28) * 2.1, 1.62 - j * 0.12 + 0.055 * Math.sin(i * 0.67 + j * 0.8), 0.085]), 0.011, 6)));
    for (const e of S) { gloss(k, 0x23211f, 0.4).cyl([e * 1.0, 2.72, 0.02], [e * 1.0, 2.72, 0.2], 0.01, 0.01, 6); dark(() => k.mat(L.plain, 0xffe0a8, { weather: 0, vary: 0, glow: 0.9 }).rock(0.05, 0.06, 0.05, e * 1.0, 2.66, 0.2, { det: 2, rough: 0, sq: 0 })); }
  } else { gloss(k, 0xb9aa92, 1).box(1.2, 0.7, 0.012, 0, 1.75, 0.008, { b: 0 }); sg.face(k, 1.12, 0.3, 0, 1.85, 0.016, 'CÀ PHÊ SÓNG NHỎ', 'Cà phê sữa đá · Trà đào · Sinh tố', { bg: '#4a2c1a', ink: '#ffe9c4', sub: '#e2b260', line: '#e2b260' }); } k.pop();
}

interface Person { man: Human; motion: Motion; clock: number }
export class Cafe {
  readonly group = new THREE.Group(); private made: THREE.Mesh[] = []; private key = ''; private people: Person[] = []; private wait = 0;
  private home: Home; private light: Light; private tier: number; private mat: THREE.Material; private aniso: number;
  constructor(home: Home, light: Light, tier: number, mat: THREE.Material, aniso: number) { this.home = home; this.light = light; this.tier = tier; this.mat = mat; this.aniso = aniso; this.group.name = 'cafe'; }
  /** Bring the room in line with what is paid for. True if something changed. */
  sync(s: ShopSave): boolean {
    const key = UPGRADES.map(u => +has(s, u.id)).join(''); if (key === this.key) return false; this.key = key; this.clear(); const k = new Kit(() => 0, [0.55, 0.85, 1][this.tier], 71), l = this.light, sg = new Signs(1024), neon = new Signs(512); k.aoFn = (x, y, z) => l.day(x, y, z); k.glowFn = (x, y, z, a, b, c) => l.warm(x, y, z, [a, b, c]);
    draw(k, sg, neon, this.home, s); const m = new THREE.Mesh(k.build(), this.mat); m.castShadow = m.receiveShadow = true; m.name = 'cafe-things'; this.add(m);
    for (const [g, lit] of [[sg, false], [neon, true]] as const) if (!lit || has(s, 'sign')) void g.build(Math.min(8, this.aniso)).then(q => { const p = q.material as THREE.MeshStandardMaterial; p.emissive.set(0xffffff); p.emissiveMap = p.map; p.emissiveIntensity = lit ? 0.9 : 0.12; q.matrixAutoUpdate = true; if (this.key === key) this.add(q); else { q.geometry.dispose(); p.map?.dispose(); p.dispose(); } });
    const want = this.crowd(s); while (this.people.length > want) this.people.pop()!.man.dispose(); return true;
  }
  private add(m: THREE.Mesh) { this.made.push(m); this.group.add(m); m.updateMatrixWorld(true); }
  /** One behind the counter, and guests: fewer on a phone. */
  private crowd(s: ShopSave) { return 1 + (this.tier ? GUESTS.filter(([t]) => t < open(s)).length : has(s, 'tables') ? 3 : 2); }
  /** Solid while the café stands like this, in the world. */
  solids(s: ShopSave): Collider[] { const o = roomAt(this.home), n = this.crowd(s) - 1; return [...TABLES.slice(0, open(s)).map(([x, z]): Collider => ({ t: 'c', x: o.x + x, z: o.z + z, r: 0.38 })), ...GUESTS.slice(0, n).map(([t, e]): Collider => ({ t: 'c', x: o.x + TABLES[t][0] + e * OUT, z: o.z + TABLES[t][1], r: 0.26 }))]; }
  /** The stools nobody has taken, in the room's own measure. */
  free(s: ShopSave) { const n = this.crowd(s) - 1, got = GUESTS.slice(0, n); return TABLES.slice(0, open(s)).flatMap(([x, z], t) => S.filter(e => !got.some(([a, b]) => a === t && b === e)).map(e => ({ x: x + e * OUT, z, yaw: (e * Math.PI) / 2, h: 0.465, from: [{ x: x + e * OUT, z: z + 0.6 }, { x: x + e * OUT, z: z - 0.6 }] }))); }
  /** Every frame inside. People arrive one at a time, so that no picture waits long. */
  update(dt: number, s: ShopSave) {
    if ((this.wait -= dt) <= 0 && this.people.length < this.crowd(s)) {
      this.wait = 0.12; const i = this.people.length - 1, man = new Human({ ...randomLook(i < 0 ? 5 : 31 + i * 17), hat: 'none', bag: 'none' }, [0.25, 0.5, 0.65][this.tier]), motion: Motion = { speed: 0, side: 0, air: null, seat: null, helmet: false, hold: null, emote: null };
      if (i < 0) { man.root.position.set(-1.1, 0, -0.98); } else { const [t, e] = GUESTS[i], [x, z] = TABLES[t]; man.root.position.set(x + e * OUT, 0, z); man.root.rotation.y = (e * Math.PI) / 2; motion.seat = { kind: 'bench', seat: { ...BENCH, hands: [[0.13, 0.76, -0.3], [-0.12, 0.7, -0.26]] }, t: 1, steer: 0, axisAt: [0, 0, 0], axis: [0, 1, 0], speed: 0 }; }
      this.group.add(man.root); this.people.push({ man, motion, clock: (i + 1) * 5.3 });
    }
    this.people.forEach((p, i) => { p.clock += dt; const c = p.clock % 17; p.motion.emote = !i ? null : c < 3.4 ? 'sip' : i % 3 === 2 && c > 7 && c < 13 ? 'phone' : null; p.man.gaze = 0.4 * Math.sin(p.clock * 0.35 + i); p.man.update(Math.min(dt, 0.1), p.motion); });
  }
  private clear() { for (const m of this.made) { m.removeFromParent(); m.geometry.dispose(); if (m.name === 'signs') { const p = m.material as THREE.MeshStandardMaterial; p.map?.dispose(); p.dispose(); } } this.made = []; }
  dispose() { this.key = ''; this.clear(); for (const p of this.people) p.man.dispose(); this.people = []; this.group.removeFromParent(); }
}
