/**
 * Inside Pollan Academy: the hall behind the front glass and a classroom behind it, after photos of the real rooms.
 * x runs from wall to wall, the glass front is z = 0, the rooms go back along -z. Light is worked out per corner of the
 * mesh; `sky()` gives the white light that fills it, to be set as the scene's environment while the player is inside.
 */
import * as THREE from 'three';
import type { Collider } from '../core/collide.ts';
import { rng } from '../core/noise.ts';
import { L } from '../world/bake.ts';
import { Kit, type V3 } from '../world/kit.ts';
import { Plants } from '../world/plants.ts';
import { at } from './bits.ts';
import { CAP, Ink, LOW, penguin, write, type SchoolMats } from './school.ts';

type P2 = [number, number]; type G = CanvasRenderingContext2D;
const PI = Math.PI, W = 2.9, H = 3.35, HALL = 8.4, T = 0.16, BACK = HALL + T, END = BACK + 6.8, DOOR = { x0: 1.35, x1: 2.45, h: 2.35 }, WHITE = 0xf4f5f5, LEAF = 0x1d4a36, INK = 0x23272a, flat = { b: 0 };
/** What stands on the floor: middle, half sizes, height. It is solid, and the floor round it is darker. */
const TABLES: P2[] = [[-1.35, -BACK - 2.0], [0.95, -BACK - 2.0], [-1.35, -BACK - 4.1], [0.95, -BACK - 4.1]];
const STAND: [x: number, z: number, hx: number, hz: number, h: number][] = [
  [-W + 0.2, -1.75, 0.2, 1.35, 2.9], [-W + 0.48, -5.3, 0.46, 1.1, 0.85], [0, -HALL + 0.32, 0.85, 0.26, 1.7], [W - 0.2, -2.3, 0.17, 0.45, 1.5], [-W + 0.35, -7.45, 0.2, 0.2, 1.6], [-W + 0.42, -3.75, 0.2, 0.2, 1.2], [W - 0.45, -6.9, 0.2, 0.2, 1.3],
  ...TABLES.map(([x, z]): [number, number, number, number, number] => [x, z, 0.72, 0.38, 0.72]), [-W + 0.3, -END + 0.5, 0.25, 0.4, 0.9],
];
export const roomColliders = (x: number, z: number): Collider[] => {
  const b = (cx: number, cz: number, hx: number, hz: number): Collider => ({ t: 'b', x: x + cx, z: z + cz, hx, hz, rot: 0 }), mid = -END / 2, D = -HALL - T / 2;
  return [b(-W - 0.2, mid, 0.2, END / 2 + 0.4), b(W + 0.2, mid, 0.2, END / 2 + 0.4), b(0, 0.2, W, 0.2), b(0, -END - 0.2, W, 0.2), b((-W + DOOR.x0) / 2, D, (DOOR.x0 + W) / 2, T / 2), b((W + DOOR.x1) / 2, D, (W - DOOR.x1) / 2, T / 2), ...STAND.map(([cx, cz, hx, hz]) => b(cx, cz, hx, hz))];
};
/** Where you stand after coming in, and where you go out. */
export const ROOM = { enter: { x: 0.6, z: -1.1, yaw: 0 }, leave: { x: 0.6, z: -0.3 }, size: { w: W * 2, d: END, h: H } };

// --- pictures: the painted band of food words, the screen, the white board and the small line under the name
type Rect = readonly [x: number, y: number, w: number, h: number];
const PX = 2048, BAND: Rect[] = [[0, 0, 2048, 420], [0, 430, 2048, 420]], SCREEN: Rect = [0, 870, 900, 506], LINE: Rect = [920, 870, 900, 70], BOARD: Rect = [920, 950, 1000, 420], LOGO: Rect = [0, 1390, 300, 300];
/** A food with its word, drawn round 0,0 about 200 high: flat paint with a brush line round it. */
const FOOD: [string, number, (g: G) => void][] = (() => {
  const line = (g: G, d: string, fill?: string, w = 6) => { const p = new Path2D(d); if (fill) { g.fillStyle = fill; g.fill(p); } g.lineWidth = w; g.stroke(p); }, dot = (g: G, x: number, y: number, r: number, c: string, w = 0) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); if (w) { g.lineWidth = w; g.stroke(); } };
  const face = (g: G, x: number, y: number, s = 1) => { for (const e of [-1, 1]) { g.save(); g.translate(x + e * 17 * s, y); g.scale(0.75, 1); dot(g, 0, 0, 13 * s, '#fff', 3); dot(g, e * -2, 3, 6 * s, '#1b1d1f'); g.restore(); } g.fillStyle = '#d8434a'; g.beginPath(); g.arc(x, y + 20 * s, 17 * s, 0.1, PI - 0.1); g.closePath(); g.fill(); g.lineWidth = 3; g.stroke(); };
  const leaf = (g: G, x: number, y: number, a: number, s: number) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); line(g, 'M0 0C30 -34 90 -34 130 0C90 30 30 30 0 0Z', '#4f9a4a', 5); line(g, 'M8 0L118 0M40 0L56 -16M40 0L56 15M74 0L88 -14M74 0L88 13', undefined, 3); g.restore(); };
  const steam = (g: G, x: number, y: number) => { for (let i = 0; i < 3; i++) line(g, `M${x + i * 30} ${y}q-16 -16 0 -32q16 -16 0 -32q-12 -12 2 -26`, undefined, 4); };
  return [
    ['avocado', 190, g => { line(g, 'M0 -100C34 -100 38 -52 58 -14C84 34 60 96 0 96C-60 96 -84 34 -58 -14C-38 -52 -34 -100 0 -100Z', '#6d9a3c'); line(g, 'M0 -76C22 -76 26 -40 40 -8C58 36 40 74 0 74C-40 74 -58 36 -40 -8C-26 -40 -22 -76 0 -76Z', '#dfe3a0', 3); dot(g, 0, 48, 23, '#8a5a34', 4); face(g, 0, -20); }],
    ['banana', 220, g => { for (const [r, x] of [[-0.35, -14], [0.12, 14]]) { g.save(); g.rotate(r); g.translate(x, 0); line(g, 'M-84 -66C-70 10 -6 62 84 44L92 62C10 108 -92 60 -108 -58Z', '#f2b63a'); line(g, 'M-84 -66L-108 -58L-104 -84L-90 -88Z', '#7a5a2a', 4); g.restore(); } face(g, -20, 34, 0.9); }],
    ['watermelon', 250, g => { dot(g, 44, 0, 84, '#4f9a55', 6); for (const q of [-50, -14, 24, 58]) { const h = Math.sqrt(84 ** 2 - q * q); line(g, `M${44 + q} ${6 - h}q${q * 0.3 + 10} ${h} 0 ${2 * h - 12}`, undefined, 4); } line(g, 'M-128 -40L58 -8C40 66 -20 92 -72 74C-108 60 -128 18 -128 -40Z', '#4f9a55'); line(g, 'M-112 -34L40 -8C26 46 -20 72 -66 58C-94 48 -110 14 -112 -34Z', '#dd4a48', 4); g.fillStyle = '#1b1d1f'; for (const [x, y] of [[-92, -14], [-60, 40], [-26, 48], [8, 20], [-88, 18], [16, -2]]) { g.beginPath(); g.ellipse(x, y, 4, 7, 0.3, 0, 7); g.fill(); } face(g, -42, 0, 0.85); }],
    ['doughnut', 200, g => { dot(g, 0, 0, 94, '#33302f', 6); line(g, 'M0 -70C22 -84 46 -62 52 -46C80 -36 76 -8 66 6C76 34 52 52 38 52C22 78 -8 68 -14 62C-44 72 -60 44 -56 30C-80 12 -68 -18 -54 -26C-52 -56 -22 -70 0 -70Z', '#e79a5c', 4); dot(g, 0, 0, 28, '#33302f', 5); }],
    ['cupcake', 170, g => { line(g, 'M-58 10L58 10L44 88L-44 88Z', '#5fb4dc'); for (const x of [-30, 0, 30]) line(g, `M${x} 14L${x * 0.8} 86`, undefined, 4); line(g, 'M-72 12C-84 -22 -46 -30 -44 -40C-34 -70 34 -70 44 -40C46 -30 84 -22 72 12Z', '#f6d9b0'); dot(g, 0, -72, 17, '#e8893a', 5); line(g, 'M2 -88q6 -20 22 -20', undefined, 4); }],
    ['juice', 170, g => { line(g, 'M18 -60L34 -108L70 -98', undefined, 13); g.save(); g.strokeStyle = '#f0b040'; line(g, 'M18 -60L34 -108L70 -98', undefined, 6); g.restore(); line(g, 'M-58 -62L58 -62L46 98L-46 98Z', '#f0a5b4'); line(g, 'M-53 -24L53 -24L46 78L-46 78Z', '#e39a34', 4); g.beginPath(); g.ellipse(0, -62, 58, 15, 0, 0, 7); g.fillStyle = '#fbe9ea'; g.fill(); g.lineWidth = 5; g.stroke(); }],
    ['ice cream', 170, g => { dot(g, 0, -34, 46, '#f1e2c4', 6); line(g, 'M-56 -26L56 -26C54 30 22 42 10 44L10 76L34 90L-34 90L-10 76L-10 44C-22 42 -54 30 -56 -26Z', '#f0a0ae'); }],
    ['fried egg', 290, g => { leaf(g, -130, 62, 0.02, 1.05); leaf(g, 0, 66, 0.02, 1.0); line(g, 'M-122 22C-120 -22 -76 -20 -52 -36C-20 -50 4 -22 6 4C8 40 -30 48 -62 50C-92 56 -124 50 -122 22Z', '#fdfdfb'); line(g, 'M2 14C-4 -28 36 -46 68 -36C104 -30 132 -6 122 24C112 54 78 46 54 52C28 56 6 44 2 14Z', '#fdfdfb'); dot(g, -54, 8, 21, '#ee9a30', 4); dot(g, 64, 4, 21, '#ee9a30', 4); steam(g, -34, -60); }],
    ['meat', 240, g => { leaf(g, -124, 52, 0.1, 1); leaf(g, 10, 62, -0.1, 0.95); g.save(); g.scale(1.25, 0.78); dot(g, 0, -4, 86, '#e8935f', 6); g.restore(); line(g, 'M-84 -6C-80 -58 70 -66 84 -8C86 40 -46 50 -54 6C-54 -26 40 -34 46 -6C46 16 -14 20 -18 2', undefined, 5); g.save(); g.strokeStyle = '#fbe6d6'; line(g, 'M-70 6C-60 -40 56 -48 68 -4C66 26 -30 34 -38 4', undefined, 9); g.restore(); }],
    ['shrimp', 210, g => { line(g, 'M70 -70C10 -96 -72 -64 -78 14C-80 60 -52 84 -30 92L-18 70C-40 56 -44 26 -30 6C-10 -24 34 -26 58 -30Z', '#ec8a4c'); for (const d of ['M-14 -74L-2 -22', 'M-48 -48L-22 -6', 'M-72 -10L-36 18', 'M-76 32L-40 42']) line(g, d, undefined, 4); line(g, 'M-30 92L-66 104L-44 80ZM-30 92L-14 116L-14 84Z', '#ec8a4c', 4); dot(g, 52, -54, 6, '#1b1d1f'); line(g, 'M72 -66q34 -34 22 -52M70 -58q44 -10 50 -36M20 -24l8 26M-4 -14l8 26', undefined, 4); }],
    ['crab', 240, g => { for (const e of [-1, 1]) { line(g, `M${e * 62} 8L${e * 104} 30L${e * 112} 56M${e * 58} 26L${e * 90} 56L${e * 92} 80M${e * 62} -10L${e * 92} -40`, undefined, 9); g.save(); g.translate(e * 98, -66); g.scale(e, 1); line(g, 'M-14 28C-40 -4 -20 -44 14 -44L4 -12L34 -30C40 4 18 34 -14 28Z', '#ec6f3c'); g.restore(); line(g, `M${e * 20} -34L${e * 22} -52`, undefined, 4); dot(g, e * 22, -56, 8, '#fff', 4); dot(g, e * 22, -56, 3, '#1b1d1f'); } line(g, 'M-70 0C-66 -46 66 -46 70 0C70 50 -70 50 -70 0Z', '#ec6f3c'); g.beginPath(); g.arc(0, 4, 20, 0.2, PI - 0.2); g.lineWidth = 4; g.stroke(); }],
    ['fish', 250, g => { leaf(g, -110, 48, 0.05, 0.95); leaf(g, 6, 50, -0.05, 0.9); line(g, 'M-112 0C-72 -54 20 -56 66 -6L110 -40C102 -10 102 14 112 42L66 12C20 56 -72 50 -112 0Z', '#f2a58c'); line(g, 'M-66 -34C-48 -12 -48 14 -66 32', undefined, 4); for (const x of [-30, -4, 22]) line(g, `M${x} -26q14 14 0 28q14 12 0 26`, undefined, 3); dot(g, -86, -8, 6, '#1b1d1f'); }],
    ['noodles', 260, g => { steam(g, -34, -52); g.beginPath(); g.ellipse(0, 10, 112, 36, 0, 0, 7); g.fillStyle = '#5fa8d8'; g.fill(); g.lineWidth = 6; g.stroke(); line(g, 'M-84 4C-70 -40 70 -40 84 4C70 26 -70 26 -84 4Z', '#e8b04a'); for (let i = 0; i < 7; i++) line(g, `M${-66 + i * 18} ${4 + (i % 2) * 6}q14 -34 34 -10q8 18 -10 20`, undefined, 3); for (const [x, y] of [[-30, -16], [22, -10], [48, 6], [-52, 4]]) dot(g, x, y, 7, '#c5523a', 3); line(g, 'M64 62L148 26M70 72L152 40', undefined, 6); }],
    ['cheese', 230, g => { line(g, 'M-100 10L64 -66C92 -52 100 -26 100 4L-100 38Z', '#f2c14a'); line(g, 'M-100 10L100 4', undefined, 4); for (const [x, y, r] of [[-22, 22, 10], [34, 18, 13], [70, -20, 11], [30, -28, 8], [80, 20, 6]]) dot(g, x, y, r, '#d99a2c', 4); line(g, 'M-86 62L-30 62L-40 92L-96 92Z', '#f2c14a', 5); }],
  ];
})();
async function pictures(aniso: number, half: boolean): Promise<THREE.Texture> {
  const c = document.createElement('canvas'), s = half ? 0.5 : 1; c.width = c.height = PX * s; const g = c.getContext('2d')!, F = '"Be Vietnam Pro", sans-serif', D = '"Bricolage Grotesque Variable", "Bricolage Grotesque", sans-serif'; g.scale(s, s); await Promise.all([document.fonts.load(`600 40px ${F}`, 'Đ'), document.fonts.load(`700 40px ${D}`, 'Ơ')]).catch(() => {});
  g.fillStyle = '#eceef0'; g.fillRect(0, 0, PX, 860); g.lineJoin = g.lineCap = 'round'; g.textBaseline = 'middle'; g.textAlign = 'center';
  BAND.forEach(([, y], row) => { const list = FOOD.slice(row * 7, row * 7 + 7), gap = (PX - list.reduce((a, f) => a + f[1], 0)) / 7; let x = gap / 2; list.forEach(([word, w, put], i) => { const low = (i + row) % 2; g.save(); g.translate(x + w / 2, y + 200 + (low ? 30 : -22)); g.strokeStyle = '#2a2c2e'; put(g); g.restore(); g.fillStyle = '#33383c'; g.font = `italic 600 38px ${F}`; g.fillText(word, x + w / 2, y + (low ? 40 : 366)); x += w + gap; }); });
  const text = (t: string, x: number, y: number, z: number, col: string, f = D, w = 700) => { g.fillStyle = col; g.font = `${w} ${z}px ${f}`; g.fillText(t, x, y); };
  { const [x, y, w, h] = SCREEN; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = '#123c2c'; g.fillRect(x, y, w, h); g.fillStyle = '#1d5a40'; g.beginPath(); g.arc(x + w * 0.82, y + h * 0.95, 260, 0, 7); g.fill(); penguin(g, x + 170, y + 250, 125); text('Good morning!', x + 600, y + 165, 72, '#ffffff'); text('Unit 3 · Food we like', x + 600, y + 260, 42, '#f2c53d', F, 600); text('What do you like to eat?', x + 600, y + 340, 34, '#dfeee4', F, 600); g.restore(); }
  { const [x, y, w, h] = LOGO; g.fillStyle = '#ffffff'; g.fillRect(x, y, w, h); penguin(g, x + w / 2, y + h / 2, 196); }
  { const [x, y, w, h] = LINE; g.fillStyle = '#1d4a36'; g.fillRect(x, y, w, h); g.fillStyle = '#eef6f0'; g.font = `italic 600 40px ${F}`; g.fillText('Place of language learners and nature', x + w / 2, y + h / 2); }
  { const [x, y, w, h] = BOARD; g.fillStyle = '#fbfcfc'; g.fillRect(x, y, w, h); g.textAlign = 'left'; text('I like bananas.', x + 60, y + 90, 62, '#1d5fae', F, 600); text('She likes noodles.', x + 60, y + 190, 62, '#c0392f', F, 600); text('Do you like fish?  –  Yes, I do!', x + 60, y + 310, 50, '#1d6b45', F, 600); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t;
}
class Prints {
  private pos: number[] = []; private nor: number[] = []; private uv: number[] = []; private idx: number[] = [];
  put(k: Kit, [a, b, c, d]: Rect, w: number, h: number, x: number, y: number, z: number) { const n = new THREE.Vector3(0, 0, 1).transformDirection(k.m), i = this.pos.length / 3; for (const [q, t] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) { this.pos.push(...at(k, x + q * w, y + t * h, z)); this.nor.push(n.x, n.y, n.z); this.uv.push((a + (q + 0.5) * c) / PX, 1 - (b + (0.5 - t) * d) / PX); } this.idx.push(i, i + 1, i + 2, i, i + 2, i + 3); }
  build() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setIndex(this.idx); g.computeBoundingSphere(); return g; }
}

// --- the rooms
/** How much light reaches a point: less in corners, under the ceiling and beside what stands on the floor. */
function shade(x: number, y: number, z: number) {
  const e = (d: number, r: number, lo: number) => lo + (1 - lo) * Math.min(1, Math.max(0, d) / r) ** 0.7, back = z < -HALL - T / 2, zs = back ? Math.min(-BACK - z, END + z) : Math.min(-z + 0.6, HALL + z); let a = e(W - Math.abs(x), 0.5, 0.72) * e(zs, 0.5, 0.72) * e(y, 0.35, 0.8) * e(H - y, 0.5, 0.82);
  if (y < 0.12) for (const [cx, cz, hx, hz, h] of STAND) a *= 1 - (h > 0.8 ? 0.42 : 0.3) * Math.exp(-Math.hypot(Math.max(0, Math.abs(x - cx) - hx), Math.max(0, Math.abs(z - cz) - hz)) / 0.22);
  return a;
}
/** Flat field in the kit's XY plane facing +Z, fine enough for the shading. */
function field(k: Kit, x0: number, y0: number, x1: number, y1: number, step = k.detail < 0.6 ? 0.6 : 0.35) { const nx = Math.max(1, Math.round((x1 - x0) / step)), ny = Math.max(1, Math.round((y1 - y0) / step)), s = k.n; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = x0 + ((x1 - x0) * i) / nx, y = y0 + ((y1 - y0) * j) / ny; k.v(x, y, 0, 0, 0, 1, x, y); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = s + j * (nx + 1) + i; k.quad(a, a + 1, a + nx + 2, a + nx + 1); } }
const arch = (w: number, h: number, up = w / 2, n = 16): P2[] => [[-w / 2, 0], [w / 2, 0], ...Array.from({ length: n + 1 }, (_, i): P2 => { const a = (PI * i) / n; return [(Math.cos(a) * w) / 2, h - up + Math.sin(a) * up]; })];
/** Frame between two arches that stand on the same line, open at the foot. */
const hoop = (a: P2[], b: P2[]): P2[] => [b[1], a[1], ...a.slice(2), a[0], b[0], ...b.slice(2).reverse()];
const paint = (k: Kit, c: number, rough = 0.8) => k.mat(L.plain, c, { weather: 0, vary: 0, rough });
function shell(k: Kit) {
  const white = () => paint(k, WHITE, 1.1), D0 = 1.55;
  // pale polished porcelain, 80 cm
  k.push(0, 0, 0, 0, -PI / 2); paint(k, 0xdfe2e4, 0.22); field(k, -W, 0, W, END, k.detail < 0.6 ? 0.5 : 0.25); k.pop(); paint(k, 0xb4babd); for (let x = -2.4; x < W; x += 0.8) k.box(0.005, 0.002, END, x, 0.001, -END / 2, flat); for (let z = 0.8; z < END; z += 0.8) k.box(W * 2, 0.002, 0.005, 0, 0.001, -z, flat);
  for (const [z, len] of [[0, HALL], [-BACK, END - BACK]]) for (const s of [-1, 1]) { // side walls, tiled as high as a child reaches
    k.push(s * W, 0, s < 0 ? z : z - len, (-s * PI) / 2); white(); field(k, 0, D0, len, H); paint(k, 0xe9ecee, 0.35); field(k, 0, 0, len, D0); paint(k, 0xcfd4d7); for (let y = 0.3; y < D0; y += 0.3) k.box(len, 0.003, 0.002, len / 2, y, 0.001, flat); for (let x = 0.6; x < len; x += 0.6) k.box(0.003, D0, 0.002, x, D0 / 2, 0.001, flat); k.box(len, 0.012, 0.012, len / 2, D0 + 0.004, 0.004, flat); k.pop();
  }
  // wall between the rooms with its opening, and the far wall
  for (const [z, ry] of [[-HALL, 0], [-BACK, PI], [-END, 0]]) { k.push(0, 0, z, ry); white(); const a = ry ? -DOOR.x1 : DOOR.x0, b = ry ? -DOOR.x0 : DOOR.x1; if (z === -END) field(k, -W, 0, W, H); else { field(k, -W, 0, a, H); field(k, b, 0, W, H); field(k, a, DOOR.h, b, H); } k.pop(); }
  white(); for (const [x, ry] of [[DOOR.x0, PI / 2], [DOOR.x1, -PI / 2]]) { k.push(x, 0, -HALL - T / 2, ry); field(k, -T / 2, 0, T / 2, DOOR.h); k.pop(); } k.push((DOOR.x0 + DOOR.x1) / 2, DOOR.h, -HALL, 0, PI / 2); field(k, -0.55, -T, 0.55, 0); k.pop();
  // ceilings: a tray with hidden light all round
  for (const [z0, z1] of [[0, HALL], [BACK, END]]) {
    const m = 0.75, cz = -(z0 + z1) / 2, hx = W - m, hh = (z1 - z0) / 2, hz = hh - m; k.push(0, H, cz, 0, PI / 2); white(); field(k, -W, -hh, W, -hz); field(k, -W, hz, W, hh); field(k, -W, -hz, -hx, hz); field(k, hx, -hz, W, hz); k.pop(); k.push(0, H + 0.22, cz, 0, PI / 2); paint(k, 0xe6e9ea); field(k, -hx - 0.3, -hz - 0.3, hx + 0.3, hz + 0.3); k.pop();
    paint(k, 0xffffff); for (const s of [-1, 1]) { k.box(hx * 2 + 0.06, 0.09, 0.06, 0, H + 0.03, cz + s * hz, flat); k.box(0.06, 0.09, hz * 2, s * hx, H + 0.03, cz, flat); }
  }
}
const LAMPS: V3[] = [[0, HALL], [BACK, END]].flatMap(([a, b]) => [0, 1, 2, 3].flatMap(i => [-1, 1].map((s): V3 => [s * (W - 0.38), H, -a - 0.4 - ((b - a - 0.8) * i) / 3])));
function fan(k: Kit, x: number, z: number, ry: number, c: number, h = 1.05) {
  k.push(x, 0, z, ry); paint(k, c, 0.6); k.lathe([[0.2, 0], [0.19, 0.02], [0.06, 0.05], [0.001, 0.05]], 20, 0, 0, 0); k.cyl([0, 0.03, 0], [0, h - 0.1, 0], 0.02, 0.016, 10); k.box(0.1, 0.14, 0.05, 0, h - 0.32, 0.02, { b: 0.01 }); k.cyl([0, h, -0.14], [0, h, 0.02], 0.055, 0.06, 14); for (let i = 0; i < 3; i++) { k.push(0, h, 0.05, 0, 0, i * 2.094); k.sheet(4, 3, (u, v) => [(u - 0.5) * 0.13 * (0.5 + v), 0.03 + v * 0.13, (u - 0.5) * 0.05], { two: true }); k.pop(); }
  k.mat(L.metal, 0xcfd4d6, { metal: 0.6, weather: 0, vary: 0 }); const ring = k.detail < 0.6 ? 12 : 24; for (const [r, q] of [[0.2, 0], [0.2, 0.11], [0.13, -0.02], [0.13, 0.13]]) k.tube(Array.from({ length: ring + 1 }, (_, i): V3 => [Math.cos((i / ring) * 2 * PI) * r, h + Math.sin((i / ring) * 2 * PI) * r, q]), 0.004, 4); for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI, s = Math.sin(a), q = Math.cos(a); k.beam([q * 0.03, h + s * 0.03, 0.135], [q * 0.2, h + s * 0.2, 0.11], 0.003, 0.003, flat); } k.pop();
}
function tv(k: Kit, p: Prints, w: number, x: number, y: number, z: number, on: boolean) { const h = (w * 9) / 16; paint(k, 0x111315, 0.5).box(w + 0.03, h + 0.03, 0.05, x, y, z, { b: 0.008 }); if (on) p.put(k, SCREEN, w, h, x, y, z + 0.028); else paint(k, 0x0b0d10, 0.12).box(w, h, 0.004, x, y, z + 0.026, flat); }
function cooler(k: Kit, x: number, y: number, z: number, ry: number) { k.push(x, y, z, ry); paint(k, 0xf7f8f8, 0.6).box(0.95, 0.3, 0.2, 0, 0, 0.1, { b: 0.03 }); paint(k, 0x8f979b); for (let i = 0; i < 4; i++) k.box(0.84, 0.006, 0.01, 0, -0.07 - i * 0.018, 0.2, flat); k.pop(); }
function clock(k: Kit, x: number, y: number, z: number, ry: number) { k.push(x, y, z, ry); k.push(0, 0, 0, 0, PI / 2); paint(k, INK).lathe([[0.15, 0], [0.15, 0.03], [0.13, 0.03], [0.13, 0.02]], 28); paint(k, 0xfbfbf8).lathe([[0.13, 0.02], [0.001, 0.02]], 28); k.pop(); paint(k, INK); k.beam([0, 0, 0.025], [0.05, 0.05, 0.025], 0.008, 0.004, flat); k.beam([0, 0, 0.027], [-0.02, 0.1, 0.027], 0.006, 0.004, flat); for (let i = 0; i < 12; i++) k.box(0.008, 0.014, 0.003, Math.cos((i * PI) / 6) * 0.112, Math.sin((i * PI) / 6) * 0.112, 0.022, flat); k.pop(); }

function hall(k: Kit, pl: Plants, p: Prints, r: () => number) {
  const pick = <V>(a: readonly V[]) => a[Math.floor(r() * a.length)], BOOK = [0xd9583f, 0xeec35a, 0x3f8fa8, 0x5b9a5a, 0xe9e3d3, 0xb5527a, 0xe58f3f, 0x2f6b8a, 0x12b08f, 0x6a4f9a], X = -0.05;
  // the green panel: straight at the top, round at the foot; round white penguin and the name in raised letters
  k.push(X, 0, -HALL + 0.02); const w = 1.86, y0 = 1.1, y1 = H - 0.12, up = 0.62; paint(k, LEAF, 0.9).poly([[w / 2, y1], [-w / 2, y1], ...Array.from({ length: 19 }, (_, i): P2 => { const a = PI + (PI * i) / 18; return [(Math.cos(a) * w) / 2, y0 + up + Math.sin(a) * up]; })], 0.05, { b: 0.006, back: false }); k.pop();
  k.push(X, 2.82, -HALL + 0.07, 0, PI / 2); paint(k, 0xffffff).lathe([[0.3, 0], [0.3, 0.02], [0.285, 0.026], [0.001, 0.026]], 40); k.pop();
  { const I = new Ink(k, 0.03, 0, 14); k.push(X, 2.27, -HALL + 0.085); paint(k, 0xf2c53d); write(I, CAP, 'ANH NGỮ', -0.46, 0.155, 0.16, 0.5); k.pop(); k.push(X, 2.03, -HALL + 0.085); paint(k, 0xffffff); I.sx = 0.92; write(I, LOW, 'Pollan Academy', -0.77, 0.165, 0.055, 0.3); k.pop(); p.put(k, LINE, 1.35, 0.105, X, 1.9, -HALL + 0.074); p.put(k, LOGO, 0.4, 0.4, X, 2.82, -HALL + 0.099); }
  // screen on its stand before a green counter
  paint(k, 0x9aa1a5, 0.6); k.box(0.9, 0.05, 0.42, 0, 0.09, -HALL + 0.34, { b: 0.01 }); for (const s of [-1, 1]) { k.box(0.05, 1.3, 0.05, s * 0.3, 0.72, -HALL + 0.3, { b: 0.006 }); for (const q of [-0.18, 0.18]) k.cyl([s * 0.4 - 0.015, 0.035, -HALL + 0.34 + q], [s * 0.4 + 0.015, 0.035, -HALL + 0.34 + q], 0.035, 0.035, 10); } tv(k, p, 1.45, 0, 1.24, -HALL + 0.37, true); paint(k, LEAF).box(1.5, 0.62, 0.2, 0, 0.45, -HALL + 0.12, { b: 0.01 }); paint(k, WHITE).box(1.56, 0.04, 0.24, 0, 0.78, -HALL + 0.13, { b: 0.008 });
  // tall glass in a black frame, left of it
  k.push(-1.95, 0, -HALL); paint(k, INK); for (const s of [-1, 1]) k.box(0.05, 1.75, 0.06, s * 0.36, 1.72, 0.03, { b: 0.006 }); for (const y of [0.87, 2.57]) k.box(0.77, 0.05, 0.06, 0, y, 0.03, { b: 0.006 }); paint(k, 0xc3d2cf, 0.12).box(0.68, 1.66, 0.01, 0, 1.72, 0.012, flat); k.pop();
  // white shelves with rounded heads; doors below with a green arch each
  k.push(-W, 0, -1.75, PI / 2); const s = 0.9, d = 0.36, top = 2.85;
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * s; k.push(x, 0.92, 0); paint(k, 0xfafbfb, 0.7).poly(hoop(arch(s - 0.01, top - 0.92, 0.34), arch(s - 0.1, top - 1.0, 0.3)), d, { back: false, b: 0.006, uv: 'local' }); paint(k, 0xeceff0).box(s - 0.08, top - 1.1, 0.012, 0, (top - 1.05) / 2, 0.01, flat);
    for (let j = 0; j < 4; j++) {
      const y = 0.02 + j * 0.44; paint(k, 0xfafbfb, 0.7).box(s - 0.09, 0.025, d - 0.03, 0, y, d / 2, { b: 0.003 }); if (j === 3) { for (let q = -0.25; q < 0.3; q += 0.17) paint(k, pick([0xe6d6b8, 0xcfe0dc, 0xf2c9b8]), 0.5).lathe([[0.001, 0], [0.04, 0], [0.055, 0.06], [0.03, 0.12], [0.036, 0.14]], 12, q, y + 0.015, d / 2); continue; }
      for (let bx = -s / 2 + 0.07; bx < s / 2 - 0.12;) { if (r() < 0.14) { bx += 0.1; continue; } const t = 0.018 + r() * 0.03, h = 0.22 + r() * 0.13, lean = r() < 0.1 ? 0.12 : 0; k.push(bx + t / 2, y + 0.013, d / 2 + 0.03, 0, 0, -lean); paint(k, pick(BOOK), 0.7).box(t, h, 0.2, 0, h / 2, 0, flat); paint(k, 0xf7f3e6).box(t * 0.7, h * 0.12, 0.002, 0, h * 0.72, 0.101, flat); k.pop(); bx += t + 0.003 + lean * 0.3; }
    } k.pop();
    paint(k, 0xfafbfb, 0.7).box(s - 0.01, 0.9, d + 0.02, x, 0.46, d / 2 + 0.01, { b: 0.006 }); for (const e of [-1, 1]) { k.push(x + e * 0.21, 0.16, d + 0.02); paint(k, LEAF, 0.7).poly(arch(0.2, 0.52), 0.012, { back: false }); k.pop(); paint(k, INK).box(0.012, 0.1, 0.02, x + e * 0.045, 0.62, d + 0.03, { b: 0.003 }); } paint(k, 0xc9ced1).box(0.004, 0.84, 0.002, x, 0.46, d + 0.021, flat);
  } k.pop();
  // grey sofa with cushions, a clock over it
  k.push(-W + 0.03, 0, -5.3, PI / 2); { const cl = (c: number) => k.mat(L.plain, c, { weather: 0, vary: 0.01, rough: 1.4 }); cl(0x9a9fa3).box(2.14, 0.2, 0.84, 0, 0.23, 0.46, { b: 0.04 }); for (const e of [-1, 0, 1]) { cl(0xa6abae).box(0.6, 0.17, 0.66, e * 0.61, 0.41, 0.53, { b: 0.055 }); cl(0x9ca1a5).box(0.6, 0.44, 0.2, e * 0.61, 0.66, 0.16, { b: 0.07 }); } for (const e of [-1, 1]) cl(0x92979b).box(0.17, 0.46, 0.84, e * 1.0, 0.4, 0.46, { b: 0.06 }); for (const [x, a, c] of [[-0.72, 0.25, 0xc4c8ca], [0.35, -0.2, 0xb4babd], [0.72, 0.18, 0xd2d6d8]]) { k.push(x, 0.68, 0.36, 0, -0.35, a); cl(c).box(0.4, 0.4, 0.13, 0, 0, 0, { b: 0.055 }); k.pop(); } paint(k, INK); for (const x of [-0.95, 0.95]) for (const z of [0.12, 0.8]) k.cyl([x, 0, z], [x, 0.14, z], 0.018, 0.022, 8); } k.pop(); clock(k, -W + 0.005, 2.15, -4.6, PI / 2);
  fan(k, -W + 0.42, -3.75, 1.2, 0xc4473f); fan(k, W - 0.45, -6.9, -0.7, 0x2fa3b8, 1.12);
  // climbing plant by the screen
  { const x = -W + 0.35, z = -7.45, R0 = 0.17; paint(k, 0xf5f6f4, 0.6).lathe([[0.001, 0], [R0 * 0.75, 0], [R0, 0.34], [R0 * 0.9, 0.34], [R0 * 0.86, 0.31], [0.001, 0.3]], 20, x, 0, z); k.mat(L.bark, 0x6a5238, { weather: 0 }).cyl([x, 0.3, z], [x, 1.55, z], 0.035, 0.03, 8); const q = at(k, x, 0, z), n = pl.count(110); for (let i = 0; i < n; i++) { const a = i * 2.4, R = 0.06 + 0.03 * (i % 3); pl.leaf([q[0] + Math.cos(a) * R, 0.36 + (i / n) * 1.25, q[2] + Math.sin(a) * R], [Math.cos(a), 0.15, Math.sin(a)], [Math.cos(a) * 0.4, 0.9, Math.sin(a) * 0.4], 0.17, 0.1, [0x3f7a35, 0x57964a, 0x6fae56][i % 3], { droop: 0.4 }); } }
  // right wall: a tall green arch painted as a band, a wall screen, cool air, a bamboo rack
  k.push(W, 0, -5.2, -PI / 2); paint(k, LEAF, 0.95).poly(hoop(arch(1.9, 2.75), arch(1.32, 2.42)), 0.006, { back: false }); tv(k, p, 1.1, 0, 1.75, 0.09, false); paint(k, 0x2a2d30).box(0.3, 0.2, 0.05, 0, 1.75, 0.03, flat); k.pop(); cooler(k, W, 2.85, -3.1, -PI / 2);
  k.push(W - 0.2, 0, -2.3, -PI / 2); k.mat(L.wood, 0xc99a5c, { weather: 0, vary: 0.04 }); for (const x of [-0.42, 0.42]) for (const z of [-0.14, 0.14]) k.cyl([x, 0, z], [x, 1.5, z], 0.016, 0.016, 8); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) k.cyl([-0.44, 0.2 + j * 0.4, -0.125 + i * 0.05], [0.44, 0.2 + j * 0.4, -0.125 + i * 0.05], 0.011, 0.011, 6, false);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const y = 0.213 + j * 0.4, x = -0.27 + i * 0.27; if (j === 1) { paint(k, pick(BOOK), 0.7).box(0.2, 0.03 + r() * 0.05, 0.22, x, y + 0.03, 0, { b: 0.004 }); continue; } paint(k, 0xffffff, 0.6).lathe([[0.001, 0], [0.05, 0], [0.065, 0.1], [0.055, 0.1], [0.001, 0.08]], 12, x, y, 0); const o = at(k, x, y + 0.09, 0); for (let e = pl.count(16); e--;) { const f = e * 2.4; pl.blade(o, [Math.cos(f) * 0.5, 1, Math.sin(f) * 0.5], pl.r(0.12, 0.2), 0.014, e % 3 ? 0x4f8a3f : 0x8fb45a, { bend: 0.5, dir: [Math.cos(f), 0, Math.sin(f)] }); } } k.pop();
}
/** The classroom: tiled walls, the painted food words above, yellow tables with blue chairs, a white board. */
function classroom(k: Kit, p: Prints) {
  const len = END - BACK, h = (len * BAND[0][3]) / BAND[0][2]; for (const [s, z] of [[-1, -BACK], [1, -END]]) { k.push(s * W, 0, z, (-s * PI) / 2); p.put(k, BAND[s < 0 ? 0 : 1], len, h, len / 2, 1.58 + h / 2, 0.004); k.pop(); }
  k.push(0, 0, -END); paint(k, 0xc9ced1, 0.5).box(2.5, 1.12, 0.03, -0.75, 1.55, 0.016, { b: 0.006 }); p.put(k, BOARD, 2.42, 1.04, -0.75, 1.55, 0.034); paint(k, 0xc9ced1, 0.5).box(1.2, 0.025, 0.07, -0.75, 1.0, 0.05, { b: 0.004 }); for (const [x, c] of [[-1.0, 0xc0392f], [-0.8, 0x1d5fae], [-0.6, 0x1d6b45]]) paint(k, c).cyl([x, 1.022, 0.06], [x + 0.12, 1.022, 0.06], 0.009, 0.009, 8); tv(k, p, 1.25, 1.65, 1.62, 0.05, true); k.pop(); cooler(k, -1.6, 2.95, -END, 0); clock(k, 0.2, 2.75, -BACK - 0.005, PI);
  const chair = (x: number, z: number, ry: number) => { k.push(x, 0, z, ry); paint(k, 0x2456a8, 0.6).box(0.36, 0.03, 0.34, 0, 0.38, 0, { b: 0.012 }); k.sheet(6, 4, (u, v) => [(u - 0.5) * (0.36 - 0.04 * v), 0.42 + v * 0.32, -0.17 - 0.05 * v + 0.05 * (2 * u - 1) ** 2], { two: true, thick: 0.02 }); for (const s of [-1, 1]) { k.beam([s * 0.17, 0, 0.17], [s * 0.15, 0.37, 0.13], 0.035, 0.035, flat); k.beam([s * 0.18, 0, -0.2], [s * 0.15, 0.37, -0.14], 0.035, 0.035, flat); } k.pop(); };
  for (const [x, z] of TABLES) {
    k.mat(L.wood, 0xe0a13c, { weather: 0, vary: 0.02, rough: 0.55 }).box(1.44, 0.035, 0.76, x, 0.7, z, { b: 0.01 }); k.mat(L.metal, 0xd5dadd, { metal: 0.6, weather: 0, vary: 0 }); for (const s of [-1, 1]) for (const q of [-1, 1]) { k.cyl([x + s * 0.64, 0, z + q * 0.31], [x + s * 0.64, 0.69, z + q * 0.31], 0.018, 0.018, 8); } for (const s of [-1, 1]) for (const q of [-1, 1]) chair(x + s * 0.36, z + q * 0.62 + s * 0.02, q > 0 ? PI : 0);
    paint(k, 0xfdfdfb).box(0.2, 0.006, 0.28, x - 0.35, 0.722, z + 0.12, flat); paint(k, 0x12b08f).box(0.19, 0.016, 0.26, x + 0.32, 0.727, z - 0.12, { b: 0.003 }); for (const [e, c] of [[0, 0xd9402f], [0.03, 0x2f6fb0], [0.06, 0xeec35a]]) paint(k, c).cyl([x + e, 0.724, z - 0.05], [x + e + 0.03, 0.724, z + 0.1], 0.004, 0.004, 6);
  }
  k.push(-W + 0.3, 0, -END + 0.5, PI / 2); paint(k, 0xfafbfb, 0.7).box(0.8, 0.9, 0.5, 0, 0.45, 0, { b: 0.01 }); for (const [x, c] of [[-0.25, 0xd9583f], [0, 0xeec35a], [0.25, 0x3f8fa8]]) paint(k, c, 0.6).box(0.2, 0.16, 0.3, x, 0.98, 0, { b: 0.015 }); k.pop();
}

export class SchoolRoom {
  readonly group = new THREE.Group(); private own: { dispose(): void }[] = [];
  /** `tier` 0 phones, 1 medium, 2 high. Stands where `group` is put. */
  async build(m: SchoolMats, tier: number, aniso: number) {
    const detail = [0.45, 0.8, 1][tier], K = (s: number) => new Kit(() => 0, detail, s), k = K(77), pl = new Plants(() => 0, [0.35, 0.7, 1][tier], 78), p = new Prints(), lamp = K(80), day = K(81); k.aoFn = shade; shell(k); hall(k, pl, p, rng(79)); classroom(k, p); 
    k.mat(L.metal, 0xe2e6e8, { metal: 0.4, weather: 0, vary: 0 }); for (const [x, y, z] of LAMPS) { k.lathe([[0.055, -0.004], [0.075, -0.004], [0.08, 0.002]], 16, x, y, z); lamp.lathe([[0.001, 0], [0.055, 0]], 16, x, y - 0.004, z); }
    for (const [a, b] of [[0, HALL], [BACK, END]]) { const hz = (b - a) / 2 - 0.75, hx = W - 0.75, cz = -(a + b) / 2, y = H + 0.1; for (const s of [-1, 1]) { lamp.box(hx * 2 + 0.3, 0.02, 0.02, 0, y, cz + s * (hz + 0.12), flat); lamp.box(0.02, 0.02, hz * 2 + 0.24, s * (hx + 0.12), y, cz, flat); } }
    // the glass front with daylight behind it
    k.push(0, 0, 0, PI); paint(k, INK, 0.55); for (const x of [-W + 0.04, -1.5, -0.05, 1.4, W - 0.04]) k.box(0.07, H, 0.09, x, H / 2, 0.02, { b: 0.006 }); for (const y of [0.04, 2.35, H - 0.04]) k.box(W * 2, 0.07, 0.09, 0, y, 0.02, { b: 0.006 }); k.pop(); day.push(0, 0, 0.5, PI); field(day, -W - 0.6, -0.2, W + 0.6, H + 0.3, 9);
    const map = await pictures(aniso, tier === 0), pic = new THREE.MeshStandardMaterial({ map, roughness: 0.7 }), on = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.35, 2.25), fog: false }), out = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.15, 1.3, 1.35), fog: false }); this.own.push(map, pic, on, out);
    for (const [g, mat, n] of [[k.build(), m.built, 'room'], [pl.build(), m.plant, 'plants'], [p.build(), pic, 'pictures'], [lamp.build(), on, 'lamps'], [day.build(), out, 'daylight']] as const) { const q = new THREE.Mesh(g, mat); q.name = `school-in-${n}`; this.group.add(q); this.own.push(g); }
  }
  /** The light of the rooms: bright from above, a little from the glass. Set it as `scene.environment` while inside. */
  sky(renderer: THREE.WebGLRenderer): THREE.Texture {
    const s = new THREE.Scene(), box = (w: number, h: number, d: number, x: number, y: number, z: number, c: number, e: number) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(e), side: THREE.DoubleSide })); q.position.set(x, y, z); s.add(q); };
    box(6, 3.4, 9, 0, 0, 0, 0xf2f4f6, 0.72); box(5.8, 0.02, 8.8, 0, -1.66, 0, 0xdfe2e4, 0.62); box(4, 0.02, 7, 0, 1.64, 0, 0xfffaf0, 1.5); for (const x of [-1.9, 1.9]) for (const z of [-3, -1, 1, 3]) box(0.3, 0.03, 0.3, x, 1.62, z, 0xfff6e6, 9); box(5, 2.4, 0.02, 0, 0, 4.45, 0xdcebf2, 1.8);
    const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, 0.02); g.dispose(); s.traverse(o => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); o.material.dispose(); } }); this.own.push(t); return t.texture;
  }
  dispose() { for (const o of this.own) o.dispose(); this.group.removeFromParent(); this.group.clear(); }
}
