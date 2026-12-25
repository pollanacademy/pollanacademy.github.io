/**
 * Pollan Academy, the outside. Built round its own origin: the short front looks down +Z to the road, the corner
 * by the drive is at (W, 0), the long side runs back from it to z = -D and faces +X. Nothing here places it in the town.
 */
import * as THREE from 'three';
import { lighten } from '../core/device.ts';
import type { Ctx } from '../core/types.ts';
import type { Collider } from '../core/collide.ts';
import { rng } from '../core/noise.ts';
import { L } from '../world/bake.ts';
import { Kit, norm, type V3 } from '../world/kit.ts';
import { GREEN, Plants } from '../world/plants.ts';
import { wall, type Hole } from '../world/joinery.ts';
import { at, bananaPlant } from './bits.ts';

/** Metres, measured off the door, the gate post and the people in the pictures. */
export const SCHOOL = { w: 8, d: 19, soffit: 4.05, ledge: 4.5, top: 6.1, porch: 2.95, floor: 0.12, gate: 8, site: { x0: -5.2, x1: 18, z0: -23, z1: 8.2 } } as const;
const W = SCHOOL.w / 2, D = SCHOOL.d, S0 = SCHOOL.soffit, S1 = SCHOOL.ledge, TOP = SCHOOL.top, F0 = SCHOOL.floor, IN = 0.85, SPRING = 2.5;
const WHITE = 0xf8faff, FRAME = 0x23272a, TEAL = 0x00a2b2, BLUE = 0x3a5a9e, LEAF = 0x1d4a36, G = SCHOOL.gate;
/** Openings of the long side, by distance `s` from the corner: middle, half width, rise of the arch. */
const ARCHES = [{ c: 1.72, r: 0.83, up: 0.95 }, { c: 4.97, r: 1.63, up: 0.95 }, { c: 10.35, r: 1.55, up: 0.93 }, { c: 17.1, r: 0.8, up: 0.95 }], BAY = { a: 12.9, b: 15.5 }, DISC = { s: 14.2, o: 0.35, r: 2.0, f: 0.9 };
type P2 = [number, number];
interface Plan { x: number; z: number; nx: number; nz: number; s: number }

// --- shapes
/** Skin over rows of points: `P[along][across]`. Smooth along, creased across; two equal rows in a run make a sharp corner. */
function loft(k: Kit, P: V3[][], ao = 1) {
  k.fresh1(); const n = P.length, m = P[0].length, d2 = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), same = (i: number, j: number) => d2(P[i][0], P[j][0]) + d2(P[i][m - 1], P[j][m - 1]) < 1e-4;
  const U = [0]; for (let i = 1; i < n; i++) U.push(U[i - 1] + d2(P[i][0], P[i - 1][0])); let v = 0;
  for (let j = 0; j + 1 < m; j++) {
    const st = k.n, w = d2(P[0][j], P[0][j + 1]);
    for (let i = 0; i < n; i++) { const a = i && !same(i, i - 1) ? i - 1 : i, b = i + 1 < n && !same(i, i + 1) ? i + 1 : i, p = P[i][j], q = P[i][j + 1], e = [q[0] - p[0], q[1] - p[1], q[2] - p[2]]; for (const c of [j, j + 1]) { const t = [P[b][c][0] - P[a][c][0], P[b][c][1] - P[a][c][1], P[b][c][2] - P[a][c][2]], N = norm([t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]]); k.v(...P[i][c], ...N, U[i], v + (c > j ? w : 0), ao); } }
    for (let i = 0; i + 1 < n; i++) if (!same(i, i + 1)) { const a = st + i * 2; k.quad(a, a + 2, a + 3, a + 1); } v += w;
  }
}
/** Once round the building, anticlockwise from the front left corner; the corner by the drive is round. */
function plan(step: number, round = 0.8): Plan[] {
  const o: Plan[] = [], run = (x0: number, z0: number, x1: number, z1: number, nx: number, nz: number, a: V3, b: V3, s0 = -1) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / step)); for (let i = 0; i <= n; i++) { const t = i / n, e = i === 0 ? a : i === n ? b : [nx, 0, nz]; o.push({ x: x0 + (x1 - x0) * t, z: z0 + (z1 - z0) * t, nx: e[0], nz: e[2], s: s0 < 0 ? -1 : s0 + l * t }); } };
  run(-W, 0, W - round, 0, 0, 1, [-1, 0, 1], [0, 0, 1]);
  const n = step < 1 ? 9 : 5; for (let i = 1; i < n; i++) { const a = (i / n) * Math.PI / 2; o.push({ x: W - round + Math.sin(a) * round, z: -round + Math.cos(a) * round, nx: Math.sin(a), nz: Math.cos(a), s: -1 }); }
  run(W, -round, W, -D, 1, 0, [1, 0, 0], [1, 0, -1], round); run(W, -D, -W, -D, 0, -1, [1, 0, -1], [-1, 0, -1]); run(-W, -D, -W, 0, -1, 0, [-1, 0, -1], [-1, 0, 1]);
  return o;
}
/** How far the ledge stands out: over the entrance it swells into a round canopy, with hollow curves either side. */
function reach(p: Plan): number {
  const base = 0.5; if (p.s < 0) return base; const x = Math.abs(p.s - DISC.s), q = base + DISC.f - DISC.o, e = Math.sqrt((DISC.r + DISC.f) ** 2 - q * q), touch = (e * DISC.r) / (DISC.r + DISC.f);
  if (x >= e) return base; return x > touch ? base + DISC.f - Math.sqrt(Math.max(0, DISC.f ** 2 - (e - x) ** 2)) : DISC.o + Math.sqrt(DISC.r ** 2 - x * x);
}
const ring = (P: Plan[], prof: (p: Plan) => P2[]): V3[][] => P.map(p => prof(p).map(([o, y]): V3 => [p.x + p.nx * o, y, p.z + p.nz * o]));

// --- lettering, drawn as strokes in units of the capital height
type Glyph = { w: number; put: (I: Ink) => void };
export class Ink {
  k: Kit; d: number; b: number; w = 0.19; sx = 1; ox = 0; n: number; h = 1; y = 0;
  constructor(k: Kit, d: number, b: number, n: number) { this.k = k; this.d = d; this.b = b; this.n = n; }
  shape(p: P2[], hole?: P2[]) { const f = (q: P2): P2 => [this.ox + q[0] * this.h * this.sx, this.y + q[1] * this.h]; this.k.poly(p.map(f), this.d, { b: this.b, back: false, uv: 'local', holes: hole ? [hole.map(f)] : [] }); }
  /** Straight stroke with level ends. */
  bar(x0: number, y0: number, x1: number, y1: number, w = this.w) { const l = Math.hypot(x1 - x0, y1 - y0), h = Math.abs(y1 - y0) < 0.02 ? 0 : (w / 2) * (l / Math.abs(y1 - y0)); if (!h) this.shape([[Math.min(x0, x1), y0 - w / 2], [Math.max(x0, x1), y0 - w / 2], [Math.max(x0, x1), y0 + w / 2], [Math.min(x0, x1), y0 + w / 2]]); else { if (y0 > y1) [x0, y0, x1, y1] = [x1, y1, x0, y0]; this.shape([[x0 - h, y0], [x0 + h, y0], [x1 + h, y1], [x1 - h, y1]]); } }
  arc(cx: number, cy: number, r: number, a0: number, a1: number): P2[] { const n = Math.max(2, Math.round((Math.abs(a1 - a0) / 6.283) * this.n)); return Array.from({ length: n + 1 }, (_, i): P2 => { const a = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }); }
  o(cx: number, cy: number, r: number) { this.shape(this.arc(cx, cy, r + this.w / 2, 0, 6.2832).slice(0, -1), this.arc(cx, cy, r - this.w / 2, 0, -6.2832).slice(0, -1)); }
  /** Stroke along a bent line, one even width all the way. */
  line(p: P2[], w = this.w) {
    const A: P2[] = [], B: P2[] = []; p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], c = p[Math.min(p.length - 1, i + 1)], u = norm([q[0] - a[0], q[1] - a[1], 0]), v = norm([c[0] - q[0], c[1] - q[1], 0]), t = norm([u[0] + v[0], u[1] + v[1], 0]), m = (w / 2) / Math.max(0.5, i && i < p.length - 1 ? t[0] * u[0] + t[1] * u[1] : 1); A.push([q[0] + t[1] * m, q[1] - t[0] * m]); B.push([q[0] - t[1] * m, q[1] + t[0] * m]); });
    this.shape([...A, ...B.reverse()]);
  }
}
const PI = Math.PI, R = 0.255, X = 0.35;
export const LOW: Record<string, Glyph> = {
  P: { w: 0.66, put: I => { I.bar(0.085, 0, 0.085, 1); I.line([[0.1, 0.915], [0.34, 0.915], ...I.arc(0.35, 0.685, 0.23, PI / 2, -PI / 2), [0.34, 0.455], [0.1, 0.455]]); } },
  A: { w: 0.84, put: I => I.shape([[0, 0], [0.19, 0], [0.255, 0.2], [0.585, 0.2], [0.65, 0], [0.84, 0], [0.52, 1], [0.32, 1]], [[0.31, 0.35], [0.42, 0.72], [0.53, 0.35]]) },
  o: { w: 0.7, put: I => I.o(X, X, R) }, l: { w: 0.17, put: I => I.bar(0.085, 0, 0.085, 1) },
  a: { w: 0.7, put: I => { I.o(X, X, R); I.bar(0.615, 0, 0.615, 0.7); } }, d: { w: 0.7, put: I => { I.o(X, X, R); I.bar(0.615, 0, 0.615, 1); } },
  c: { w: 0.63, put: I => I.line(I.arc(X, X, R, 0.72, 6.283 - 0.72)) }, e: { w: 0.7, put: I => { I.line(I.arc(X, X, R, 0, 5.5)); I.bar(0.1, 0.34, 0.69, 0.34, 0.13); } },
  n: { w: 0.62, put: I => { I.bar(0.085, 0, 0.085, 0.7); I.line([[0.085, 0.36], ...I.arc(0.31, 0.39, 0.225, PI, 0), [0.535, 0]]); } },
  m: { w: 0.99, put: I => { I.bar(0.085, 0, 0.085, 0.7); for (const x of [0.085, 0.495]) I.line([[x, 0.38], ...I.arc(x + 0.205, 0.41, 0.205, PI, 0), [x + 0.41, 0]]); } },
  y: { w: 0.66, put: I => { I.bar(0.1, 0.7, 0.36, 0.03); I.bar(0.56, 0.7, 0.24, -0.2); } },
};
const u = (I: Ink) => I.line([[0.1, 1], ...I.arc(0.3, 0.3, 0.2, PI, 2 * PI), [0.5, 1]]);
export const CAP: Record<string, Glyph> = {
  T: { w: 0.56, put: I => { I.bar(0, 0.9, 0.56, 0.9); I.bar(0.28, 0, 0.28, 0.85); } }, H: { w: 0.6, put: I => { I.bar(0.1, 0, 0.1, 1); I.bar(0.5, 0, 0.5, 1); I.bar(0.1, 0.5, 0.5, 0.5); } }, U: { w: 0.6, put: u },
  R: { w: 0.6, put: I => { I.bar(0.1, 0, 0.1, 1); I.line([[0.1, 0.9], [0.3, 0.9], ...I.arc(0.31, 0.71, 0.19, PI / 2, -PI / 2), [0.1, 0.52]]); I.bar(0.31, 0.5, 0.5, 0); } }, N: { w: 0.62, put: I => { I.bar(0.1, 0, 0.1, 1); I.bar(0.52, 0, 0.52, 1); I.bar(0.13, 1, 0.49, 0); } },
  G: { w: 0.6, put: I => I.line([...I.arc(0.3, 0.7, 0.2, 0.25, PI), ...I.arc(0.3, 0.3, 0.2, PI, 2 * PI), [0.5, 0.5], [0.3, 0.5]]) }, A: { w: 0.7, put: I => I.shape([[0, 0], [0.2, 0], [0.245, 0.2], [0.455, 0.2], [0.5, 0], [0.7, 0], [0.46, 1], [0.24, 1]], [[0.285, 0.37], [0.35, 0.68], [0.415, 0.37]]) },
  Â: { w: 0.7, put: I => { CAP.A.put(I); I.line([[0.16, 1.1], [0.35, 1.28], [0.54, 1.1]], 0.12); } }, M: { w: 0.78, put: I => { I.bar(0.1, 0, 0.1, 1); I.bar(0.68, 0, 0.68, 1); I.bar(0.14, 1, 0.39, 0.25); I.bar(0.64, 1, 0.39, 0.25); } },
  Ữ: { w: 0.72, put: I => { u(I); I.line([[0.5, 0.86], [0.64, 0.9], [0.68, 1.08]], 0.12); I.line([[0.08, 1.14], [0.2, 1.24], [0.36, 1.16], [0.5, 1.26]], 0.11); } },
};
/** Raised letters standing on y = 0 of the kit's frame, starting at x. Returns where they end. */
export function write(I: Ink, set: Record<string, Glyph>, t: string, x: number, h: number, gap: number, space: number): number { I.h = h; for (const c of t) { if (c === ' ') { x += space * h; continue; } const g = set[c]; I.ox = x; g.put(I); x += (g.w * I.sx + gap) * h; } return x - gap * h; }

// --- flat pictures: one small canvas for the door, the logo and the plates
const ART = 1024, SLOT = { door: [0, 0, 300, 800], hall: [310, 0, 500, 560], plate: [310, 570, 260, 150], note: [580, 570, 150, 210], logo: [740, 570, 280, 280], post: [310, 730, 260, 90] } as const;
export function penguin(g: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  g.save(); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.translate(cx, cy); g.scale(r / 215, r / 215); g.translate(-262, -258);
  const p = (c: string, d: string) => { g.fillStyle = c; g.fill(new Path2D(d)); }, dark = '#173f2a';
  p('#e2b23a', 'M240 384C242 372 258 360 274 358L306 384Z M336 384L374 358C392 360 404 372 405 384Z'); p(dark, 'M240 199C250 170 280 156 304 159C336 164 346 190 352 214C358 232 364 242 371 248C380 238 384 214 381 190C384 184 392 188 398 194C420 218 424 268 393 293C398 336 372 374 323 388C284 384 256 356 253 324C232 328 206 318 213 304C224 292 268 268 286 238C300 214 308 194 296 180C280 168 256 176 250 226C242 220 238 210 240 199Z');
  p('#fff', 'M254 226C246 196 262 176 284 176C304 178 306 200 292 226C280 244 262 262 246 274C262 252 262 240 254 226Z'); p(dark, 'M268 201a10 10 0 1 0 20 0a10 10 0 1 0-20 0Z'); p('#e2b23a', 'M216 207L241 197C239 204 240 212 243 219Z'); p(dark, 'M271 127L330 123L371 164L363 165L364 194L354 194L356 166L342 164L346 180C330 160 306 152 284 158L292 142Z');
  p('#1c7f3e', 'M182 384C158 330 170 254 226 254C250 256 248 276 232 284C200 298 180 320 182 384Z M182 384C160 350 136 354 110 352C88 344 96 322 124 321C152 322 170 340 182 384Z'); g.restore();
}
async function art(aniso: number): Promise<THREE.Texture> {
  const c = document.createElement('canvas'); c.width = c.height = ART; const g = c.getContext('2d')!, F1 = '"Bricolage Grotesque Variable", "Bricolage Grotesque", sans-serif', F2 = '"Be Vietnam Pro", sans-serif'; await Promise.all([document.fonts.load(`700 40px ${F1}`, 'ANH NGỮ'), document.fonts.load(`600 20px ${F2}`, 'Đ')]).catch(() => {});
  const box = (s: readonly number[], bg: string) => { g.fillStyle = bg; g.fillRect(s[0], s[1], s[2], s[3]); }, text = (t: string, x: number, y: number, s: number, col: string, f = F1, max = 1e4) => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; do { g.font = `700 ${s}px ${f}`; s *= 0.96; } while (g.measureText(t).width > max); g.fillText(t, x, y); };
  box(SLOT.door, '#1d4a36'); penguin(g, 150, 150, 104); text('ANH NGỮ', 150, 312, 50, '#f2c53d', F1, 250); text('Pollan Academy', 150, 372, 40, '#ffffff', F1, 262); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(70, 410, 160, 3); text('Place of language', 150, 440, 22, '#dfeee4', F2, 240); text('learners and nature', 150, 468, 22, '#dfeee4', F2, 240);
  box(SLOT.hall, '#1d4a36'); penguin(g, 560, 170, 124); text('ANH NGỮ', 560, 350, 62, '#f2c53d', F1, 380); text('Pollan Academy', 560, 425, 58, '#ffffff', F1, 430); text('Place of language learners and nature', 560, 485, 24, '#dfeee4', F2, 430);
  box(SLOT.plate, '#2b3036'); g.strokeStyle = '#e9ecec'; g.lineWidth = 5; g.strokeRect(320, 580, 240, 130); text('339', 440, 648, 92, '#ffffff', F1);
  box(SLOT.note, '#f7f6f0'); g.fillStyle = '#9aa3a6'; for (let i = 0; i < 9; i++) g.fillRect(598, 624 + i * 16, 60 + ((i * 37) % 55), 5); text('THÔNG BÁO', 655, 600, 19, '#c0392f', F2); box(SLOT.logo, '#ffffff'); penguin(g, 880, 710, 136); box(SLOT.post, '#c9ced0'); text('THƯ', 440, 775, 44, '#3a4246', F2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; lighten(t); return t;
}
class Decals {
  pos: number[] = []; nor: number[] = []; uv: number[] = []; idx: number[] = [];
  put(k: Kit, s: keyof typeof SLOT, w: number, h: number, x: number, y: number, z: number, round = false) {
    const [a, b, c, d] = SLOT[s], n = new THREE.Vector3(0, 0, 1).transformDirection(k.m), i = this.pos.length / 3, P: P2[] = round ? Array.from({ length: 24 }, (_, j): P2 => [Math.cos((j / 24) * 6.2832) / 2, Math.sin((j / 24) * 6.2832) / 2]) : [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]];
    for (const [q, t] of P) { this.pos.push(...at(k, x + q * w, y + t * h, z)); this.nor.push(n.x, n.y, n.z); this.uv.push((a + (q + 0.5) * c) / ART, 1 - (b + (0.5 - t) * d) / ART); } for (let j = 1; j + 1 < P.length; j++) this.idx.push(i, i + j, i + j + 1);
  }
  build() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setIndex(this.idx); g.computeBoundingSphere(); return g; }
}

// --- the building
interface Out { /** always shown */ k: Kit; /** near only */ f: Kit; gl: Kit; pl: Plants; art: Decals; /** letters and lamps, which can light up */ lit: Kit }
const white = (k: Kit, weather = 1) => k.mat(L.plain, WHITE, { weather, vary: 0, rough: 0.95 });
const archTop = (a: (typeof ARCHES)[number], s: number) => SPRING + a.up * Math.sqrt(Math.max(0, 1 - ((s - a.c) / a.r) ** 2));

/** Frame and glass filling a hole; `bars` are the uprights as shares of the width. */
function glazing(o: Out, h: Hole, bars: number[], z = -0.1) {
  const { k, gl } = o, w = h.x1 - h.x0, H = h.y1 - h.y0, cx = (h.x0 + h.x1) / 2, cy = (h.y0 + h.y1) / 2; k.mat(L.plain, FRAME, { weather: 0, vary: 0, rough: 0.55 });
  for (const y of [h.y0 + 0.03, h.y1 - 0.03]) k.box(w, 0.06, 0.07, cx, y, z, { b: 0.006 }); for (const x of [0, ...bars, 1]) k.box(0.055, H, 0.07, h.x0 + 0.0275 + (w - 0.055) * x, cy, z, { b: 0.006 });
  gl.m.copy(k.m); gl.quad(gl.v(h.x0, h.y0, z, 0, 0, 1, 0, 0), gl.v(h.x1, h.y0, z, 0, 0, 1, 1, 0), gl.v(h.x1, h.y1, z, 0, 0, 1, 1, 1), gl.v(h.x0, h.y1, z, 0, 0, 1, 0, 1));
}
const FRONT: Hole[] = [{ x0: -3.0, y0: F0, x1: 0.5, y1: 2.9 }, { x0: 1.5, y0: F0, x1: 3.05, y1: 2.9 }];
const SIDE: Hole[] = [{ x0: 3.95, y0: F0, x1: 6.7, y1: 2.95 }, { x0: 8.5, y0: F0, x1: 11.0, y1: 2.95 }, { x0: 16.6, y0: F0, x1: 17.6, y1: 2.6 }];
/** Into the frame of the long side: x runs back from the corner, z points out over the drive. */
const side = (k: Kit) => k.push(W, 0, 0, PI / 2);
const boxy = (k: Kit, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, b = 0.012) => k.box(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, { b, uv: 'local' });
/** Moulded capital round a pillar. */
function capital(k: Kit, x0: number, x1: number, z0: number, z1: number, y = SPRING) { for (const [e, a, b] of [[0.03, -0.16, -0.11], [0.055, -0.11, -0.03], [0.085, -0.03, 0.03]]) boxy(k, x0 - e, x1 + e, y + a, y + b, z0 - e, z1 + e, 0.01); }

function shell(o: Out, far: boolean) {
  const { k, f, art: A } = o, P = plan(far ? 3 : 0.95);
  // parapet, its cornice, and the roof behind
  white(k); loft(k, ring(P, () => [[0, S1 - 0.05], [0, 5.79], [0.06, 5.8], [0.06, 5.87], [0.13, 5.9], [0.13, 5.97], [0.2, 6.0], [0.2, TOP], [-0.22, TOP], [-0.22, 5.55]]));
  k.mat(L.stone, 0xd9d6cc, { weather: 4, vary: 0 }); k.quad(k.v(-W, 5.56, 0, 0, 1, 0, 0, 0), k.v(W - 0.1, 5.56, 0, 0, 1, 0, 8, 0), k.v(W - 0.1, 5.56, -D, 0, 1, 0, 8, D), k.v(-W, 5.56, -D, 0, 1, 0, 0, D));
  // ledge, swelling into the canopy
  const Q = far ? P : plan(0.22); white(k); loft(k, ring(Q, p => { const e = reach(p); return [[-0.45, S0], [e, S0], [e, S0 + 0.24], [e + 0.05, S0 + 0.27], [e + 0.05, S0 + 0.32], [e + 0.1, S0 + 0.35], [e + 0.1, S0 + 0.42], [0, S1]]; }));
  k.quad(k.v(-W, S0, 0, 0, -1, 0, 0, 0, 0.8), k.v(-W, S0, -D, 0, -1, 0, 0, D, 0.8), k.v(W, S0, -D, 0, -1, 0, 8, D, 0.8), k.v(W, S0, 0, 0, -1, 0, 8, 0, 0.8));
  // floor of porch and arcade, one low step above the tarmac
  k.mat(L.flags, 0xffffff, { weather: 1, vary: 0 }); boxy(k, -W, W + 0.12, -0.2, F0, -D, 0.12, 0.02);
  // back, left and end walls
  white(k, 2); k.push(-W, 0, -D / 2, -PI / 2); wall(k, -D / 2, 0, D / 2, S0, [], 0, 3); k.pop(); k.push(0, 0, -D, PI); wall(k, -W, 0, W, S0, [], 0, 3); k.pop();
  // front: end pier, slim column, beam; the corner pillar belongs to the arcade
  white(k); boxy(k, -W, -W + 0.32, F0, S0, -0.42, 0); boxy(k, 0.99, 1.31, F0, S0, -0.32, 0); boxy(k, -W, W, S0 - 0.14, S0, -0.34, -0.01, 0.01); k.push(-W + 0.02, 0, -SCHOOL.porch / 2, PI / 2); wall(k, -SCHOOL.porch / 2, F0, SCHOOL.porch / 2, S0, [], 0, 1.2); k.pop();
  k.push(0, 0, -SCHOOL.porch); wall(k, -W, F0, W - 0.4, S0, FRONT, 0.1, 1.1, (_x, y) => 0.72 + 0.28 * Math.min(1, Math.abs(y - 1.2) / 1.4)); glazing(o, FRONT[0], [0.36, 0.68]); glazing(o, FRONT[1], [0.5]); if (!far) { f.m.copy(k.m); f.mat(L.metal, 0xd9dcdc, { metal: 0.8, weather: 0 }); for (const x of [-0.72, -0.56]) f.cyl([x, 0.95, -0.02], [x, 1.5, -0.02], 0.014, 0.014, 6); } k.pop(); f.m.copy(k.m);
  // arcade: one thick wall cut by the arches
  white(k); side(k); { const n = far ? 8 : 20, p: P2[] = [[0, F0]]; for (const a of ARCHES) { p.push([a.c - a.r, F0]); for (let i = 0; i <= n; i++) { const t = PI * (1 - i / n); p.push([a.c + Math.cos(t) * a.r, SPRING + Math.sin(t) * a.up]); } p.push([a.c + a.r, F0]); if (a.c === 10.35) p.push([BAY.a, F0], [BAY.a, S0], [BAY.b, S0], [BAY.b, F0]); } p.push([D, F0], [D, S0], [0, S0]); k.push(0, 0, -0.21); k.poly(p, 0.42, { b: 0.012, uv: 'local' }); k.pop(); }
  white(k); if (!far) { // mouldings round the arches, capitals on every pillar
    for (const a of ARCHES) { const n = 26; loft(k, Array.from({ length: n + 1 }, (_, i) => { const t = PI * (1 - i / n), c = Math.cos(t), q = Math.sin(t); return ([[0, 0], [0, 0.045], [0.055, 0.045], [0.07, 0.025], [0.125, 0.025], [0.135, 0]] as P2[]).map(([r, z]): V3 => [a.c + c * (a.r + r), SPRING + q * (a.up + r), z]); })); }
    const E = [0, ...ARCHES.slice(0, 3).flatMap(a => [a.c - a.r, a.c + a.r]), BAY.a, BAY.b, ARCHES[3].c - ARCHES[3].r, ARCHES[3].c + ARCHES[3].r, D]; for (let i = 0; i < E.length; i += 2) capital(k, E[i], E[i + 1], -0.42, 0);
  }
  // wall behind the arcade with its dark frames
  k.push(0, 0, -IN); white(k); wall(k, SCHOOL.porch, F0, D, S0, SIDE, 0.1, 1.1, (_s, y) => 0.62 + 0.3 * Math.min(1, Math.abs(y - 1.4) / 1.6)); glazing(o, SIDE[0], [0.52]); glazing(o, SIDE[2], []);
  { const h = SIDE[1]; glazing(o, { ...h, x1: 9.72 }, [0.5]); k.mat(L.plain, FRAME, { weather: 0, vary: 0 }); boxy(k, 9.72, 11, F0, 2.95, -0.16, -0.06, 0.008); k.mat(L.plain, LEAF, { weather: 0, vary: 0 }); boxy(k, 9.78, 10.94, F0 + 0.07, 2.88, -0.08, -0.035, 0.006); if (!far) A.put(k, 'door', 1.08, 2.72, 10.36, 1.53, -0.03); f.m.copy(k.m); if (!far) f.mat(L.metal, 0xdfe2e2, { metal: 0.8, weather: 0 }).cyl([9.86, 0.95, 0.03], [9.86, 1.55, 0.03], 0.016, 0.016, 6); } k.pop();
  // the entrance bay goes a little deeper, with the red bell, a notice and an easel
  if (!far) { f.m.copy(k.m); f.push(0, 0, -IN + 0.01); f.mat(L.plain, 0xd23a30, { weather: 0, vary: 0, rough: 0.5 }); f.push(14.5, 2.95, 0.0, 0, PI / 2); f.lathe([[0.11, 0], [0.11, 0.03], [0.07, 0.06], [0.001, 0.065]], 14); f.pop(); f.box(0.1, 0.1, 0.05, 14.55, 1.5, 0.02, { b: 0.01 }); f.mat(L.plain, 0xe4e3dd, { weather: 0, vary: 0 }); f.box(0.022, 1.4, 0.022, 14.52, 2.22, 0.012, { b: 0 }); f.box(0.26, 0.38, 0.09, 14.95, 1.62, 0.045); A.put(k, 'note', 0.22, 0.31, 14.95, 1.62, -IN + 0.105);
    f.mat(L.wood, 0xb9824f, { weather: 0 }); f.push(13.75, F0, 0.42, 0, -0.16); f.box(0.62, 0.8, 0.02, 0, 1.0, 0, { b: 0.006 }); for (const e of [-1, 1]) f.beam([e * 0.1, 1.5, -0.01], [e * 0.3, 0, 0.03], 0.03, 0.03, { b: 0 }); f.beam([0, 1.4, -0.03], [0, 0.1, -0.4], 0.03, 0.03, { b: 0 }); f.pop(); f.pop(); }
  k.pop(); f.m.copy(k.m);
}

/** What can be seen through the glass until the inside is built. It shares the lamps' material: dim by day, lit up after dark. */
function inside(o: Out, far: boolean) {
  const { k, lit: f, art: A } = o, dim = (c: number, d = 0.3) => new THREE.Color(c).multiplyScalar(d).getHex(), z0 = -SCHOOL.porch - 0.12, z1 = -12.6, x1 = W - IN - 0.12, q = (a: V3, b: V3, c: V3, d: V3, n: V3) => f.quad(f.v(...a, ...n, 0, 0), f.v(...b, ...n, 3, 0), f.v(...c, ...n, 3, 3), f.v(...d, ...n, 0, 3)), g = 0.27;
  f.mat(L.plain, dim(0xf3f1ea), { weather: 0, vary: 0, glow: g }); q([-W, F0, z1], [x1, F0, z1], [x1, 3.5, z1], [-W, 3.5, z1], [0, 0, 1]); q([-W + 0.05, F0, z0], [-W + 0.05, F0, z1], [-W + 0.05, 3.5, z1], [-W + 0.05, 3.5, z0], [1, 0, 0]); q([-W, 3.5, z1], [x1, 3.5, z1], [x1, 3.5, z0], [-W, 3.5, z0], [0, -1, 0]);
  f.mat(L.plain, dim(0xcfd2d0), { weather: 0, vary: 0, glow: g, rough: 0.3 }); q([-W, F0 + 0.01, z0], [x1, F0 + 0.01, z0], [x1, F0 + 0.01, z1], [-W, F0 + 0.01, z1], [0, 1, 0]); if (far) return;
  const r = rng(41), arch = (w: number, h: number, up: number, n = 12): P2[] => [[-w / 2, 0], [w / 2, 0], ...Array.from({ length: n + 1 }, (_, i): P2 => { const a = (PI * i) / n; return [Math.cos(a) * w / 2, h - up + Math.sin(a) * up]; })];
  f.push(-0.7, F0, z1 + 0.05); f.mat(L.plain, dim(LEAF), { weather: 0, vary: 0, glow: g }).poly(arch(3.1, 3.0, 0.9), 0.05, { back: false }); f.pop(); f.push(0, 0, 0); A.put(k, 'hall', 1.9, 2.1, -0.7, 1.95, z1 + 0.085); f.pop();
  // arched white bookcase in the first big arch
  f.push(W - IN - 0.75, F0, -5.32, PI / 2); f.mat(L.plain, dim(0xf6f5f0), { weather: 0, vary: 0, glow: g }); { const [a, b, ...top] = arch(2.3, 2.6, 0.35), [c, d, ...low] = arch(2.06, 2.46, 0.3); f.poly([d, b, ...top, a, c, ...low.reverse()], 0.34, { back: false, b: 0.008 }); f.box(2.1, 2.3, 0.02, 0, 1.2, -0.16, { b: 0 }); for (let i = 0; i < 5; i++) f.box(2.06, 0.03, 0.3, 0, 0.1 + i * 0.44, 0, { b: 0 }); }
  const C = [0xd9583f, 0xeec35a, 0x3f8fa8, 0x5b9a5a, 0xe9e3d3, 0xb5527a, 0xe58f3f, 0x2f6b8a, 0x12b08f]; for (let i = 0; i < 5; i++) for (let x = -0.96; x < 0.9;) { if (r() < 0.12) { x += 0.16; continue; } const w = 0.045 + r() * 0.05, h = 0.2 + r() * 0.13; f.mat(L.plain, dim(C[Math.floor(r() * C.length)]), { weather: 0, glow: g }).box(w, h, 0.18, x + w / 2, 0.115 + i * 0.44 + h / 2, 0.02, { b: 0 }); x += w + 0.006; } f.pop();
  // desk and grey sofa behind the front glass
  f.mat(L.plain, dim(0xf3f2ec), { weather: 0, vary: 0, glow: g }).box(2.0, 1.02, 0.6, -2.0, F0 + 0.51, -5.3, { b: 0.02 }); f.mat(L.wood, dim(0xc79a66), { weather: 0, glow: g }).box(2.1, 0.05, 0.7, -2.0, F0 + 1.045, -5.3); f.mat(L.plain, dim(0x7d8488), { weather: 0, glow: g }); f.box(1.9, 0.42, 0.85, 1.6, F0 + 0.24, -6.4, { b: 0.06 }); f.box(1.9, 0.5, 0.22, 1.6, F0 + 0.62, -6.74, { b: 0.06 }); for (const s of [-1, 1]) f.box(0.2, 0.62, 0.85, 1.6 + s * 0.95, F0 + 0.33, -6.4, { b: 0.05 });
}

/** Where the lamps are: under the ledge shining down, on the ledge shining up at the sign. */
interface Lamp { p: V3; d: V3; e: number }
const LAMPS: Lamp[] = [
  ...[1.1, 3.0, 5.2, 7.7, 10.3, 16.8, 18.4].map((s): Lamp => ({ p: [W + 0.24, S0 - 0.07, -s], d: [0, -1, 0], e: 1 })), ...[-3.2, -1.3, 0.9, 2.7].map((x): Lamp => ({ p: [x, S0 - 0.07, 0.24], d: [0, -1, 0], e: 1 })), ...[-2.6, -0.4, 2.2].map((x): Lamp => ({ p: [x, S0 - 0.07, -1.5], d: [0, -1, 0], e: 1.1 })),
  ...[5.0, 7.1, 8.9, 10.7].map((s): Lamp => ({ p: [W + 0.44, S1 + 0.02, -s], d: norm([-0.5, 1, 0]), e: 0.55 })), ...[-2.6, -0.9, 0.8, 2.4].map((x): Lamp => ({ p: [x, S1 + 0.02, 0.44], d: norm([0, 1, -0.5]), e: 0.55 })), { p: [W + DISC.o + 0.3, S0 - 0.04, -DISC.s], d: [0, -1, 0], e: 2.6 },
];
function fittings(o: Out) {
  const { f, lit } = o; for (const l of LAMPS) { const [x, y, z] = l.p; if (l.e > 2) continue; if (l.d[1] < 0) { f.mat(L.plain, 0x5a4030, { weather: 0, vary: 0, rough: 0.6 }).lathe([[0.075, -0.0], [0.095, 0.0], [0.095, 0.075]], 14, x, y - 0.005, z); lit.mat(L.plain, 0xfff0d8, { vary: 0, glow: 1 }).lathe([[0.001, 0], [0.074, 0]], 12, x, y - 0.006, z); } else { f.push(x, y, z, z > 0 ? 0 : PI / 2, -0.45); f.mat(L.plain, 0x2a2c2e, { weather: 0, vary: 0, rough: 0.6 }).box(0.2, 0.07, 0.12, 0, 0.05, 0, { b: 0.008 }); f.pop(); lit.push(x, y, z, z > 0 ? 0 : PI / 2, -0.45); lit.mat(L.plain, 0xfff0d8, { vary: 0, glow: 0.7 }).box(0.17, 0.004, 0.09, 0, 0.088, 0, { b: 0 }); lit.pop(); } }
  // the shining round under the canopy, set in a ring
  const cx = W + DISC.o + 0.3, z = -DISC.s; white(f, 0).lathe([[1.02, 0], [1.02, -0.035], [1.1, -0.045], [1.16, -0.02], [1.16, 0]], 40, cx, S0, z); lit.mat(L.plain, 0xe4e6ff, { vary: 0, glow: 0.42 }).lathe([[0.001, 0], [1.02, 0]], 40, cx, S0 - 0.006, z);
}
function signs(o: Out, far: boolean) {
  const { lit } = o, n = far ? 10 : 20; for (const s of [0, 1]) {
    if (s) lit.push(W, S1 + 0.27, 0, PI / 2); else lit.push(0, S1 + 0.27, 0);
    const big = new Ink(lit, 0.08, far ? 0 : 0.008, n), small = new Ink(lit, 0.04, 0, n); small.w = 0.2; big.sx = 0.92; const x = s ? 7.35 : -3.3;
    lit.push(0, 0, 0.09); lit.mat(L.plain, TEAL, { vary: 0, glow: 0.25 }); write(big, LOW, 'Pollan Academy', x, 0.72, 0.06, 0.3); lit.pop(); lit.push(0, s ? 0.65 : 0.77, 0.05); lit.mat(L.plain, BLUE, { vary: 0, glow: 0.22 }); write(small, CAP, 'TRUNG TÂM ANH NGỮ', s ? 3.95 : -3.3, s ? 0.21 : 0.18, 0.24, 0.7); lit.pop(); lit.pop();
  }
}

// --- pots, forecourt, gate, hedge
function planter(k: Kit, r: number, h: number, c = 0xf6f5f0) { k.mat(L.plain, c, { weather: 2, vary: 0.02, rough: 0.7 }).lathe([[0.001, 0], [r * 0.72, 0], [r * 0.98, h * 0.93], [r * 1.04, h * 0.94], [r * 1.04, h], [r * 0.9, h], [r * 0.86, h * 0.9]], 18); k.mat(L.dirt, 0xffffff, { weather: 0 }).lathe([[r * 0.88, h * 0.9], [0.001, h * 0.92]], 12); }
/** Kinds: 0 leafy shrub, 1 sword leaves, 2 feather palm. */
function plantPot(o: Out, x: number, y: number, z: number, s: number, kind: number, c?: number) {
  const { f, pl } = o; f.push(x, y, z); planter(f, 0.25 * s, 0.52 * s, c); const [a, b, d] = at(f, 0, 0.47 * s, 0);
  if (kind === 0) { f.mat(L.bark, 0x8a7458, { weather: 0 }); for (let i = 0; i < 3; i++) f.cyl([0, 0.4 * s, 0], [Math.cos(i * 2.1) * 0.1, 0.95 * s, Math.sin(i * 2.1) * 0.1], 0.014, 0.01, 5, false); f.mat(L.leafy, 0x6f9440, { weather: 0, vary: 0.1 }).rock(0.17 * s, 0.24 * s, 0.17 * s, 0, 1.06 * s, 0, { det: 1, rough: 0.28, sq: 0 }); const g = pl.density < 1 ? 1.25 : 1; pl.bushy(a, d, 0.32 * s, 0.86 * s, Math.round(230 / (g * g)), [GREEN.deep, GREEN.mid, 0x5f9a42, 0x4f8a3a], 0.125 * s * g, b + 0.17 * s, { low: 0.2 }); }
  else if (kind === 1) for (let i = pl.count(34); i--;) { const t = i * 2.4; pl.blade([a, b, d], [Math.cos(t) * 0.55, 1.1, Math.sin(t) * 0.55], pl.r(0.5, 0.95) * s, 0.05 * s, i % 3 ? 0x4f7f3a : 0xa9b860, { bend: 0.75, dir: [Math.cos(t), 0, Math.sin(t)], sway: 0.05 }); }
  else for (let i = 0; i < 9; i++) { const t = i * 2.4, up = 1.35 - i * 0.07; let p: V3 = [a, b, d], e = up; const len = pl.r(0.95, 1.25) * s, m = 11; for (let j = 0; j < m; j++) { const q: V3 = [Math.cos(t) * Math.cos(e), Math.sin(e), Math.sin(t) * Math.cos(e)], n: V3 = [p[0] + (q[0] * len) / m, p[1] + (q[1] * len) / m, p[2] + (q[2] * len) / m]; pl.blade(p, q, len / m * 1.1, 0.014, 0x7f9a4a, { bend: 0, seg: 1, sway: 0.03, tip: 0.9 }); if (j > 2) for (const g of [-1, 1]) pl.blade(p, norm([-Math.sin(t) * g + q[0] * 0.8, q[1] * 0.8 + 0.1, Math.cos(t) * g + q[2] * 0.8]), 0.3 * s * Math.sin(PI * (0.15 + (j / m) * 0.8)), 0.032, [0x4f8a3a, 0x5f9a42, 0x437a34][i % 3], { bend: 0.4, seg: 2, sway: 0.05 }); p = n; e -= 0.16; } }
  f.pop();
}
const slab = (k: Kit, x0: number, z0: number, x1: number, z1: number, y: number, step = 2.2) => { const nx = Math.max(1, Math.round((x1 - x0) / step)), nz = Math.max(1, Math.round((z1 - z0) / step)), s = k.n; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + ((x1 - x0) * i) / nx, z = z0 + ((z1 - z0) * j) / nz, d = Math.hypot(Math.max(0, Math.abs(x) - W), Math.max(0, z, -D - z)); k.v(x, y, z, 0, 1, 0, x, z, 0.6 + 0.4 * Math.min(1, d / 1.2)); } for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = s + j * (nx + 1) + i; k.quad(a, a + nx + 1, a + nx + 2, a + 1); } };
/** White gate post with its three columns of round holes, the number plate and the letter box. */
function gatePost(o: Out, x: number, w: number, main: boolean) {
  const { k, f, art: A } = o, h = 2.25; k.push(x, 0, G); white(k, 2); boxy(k, -w / 2, w / 2, 0, h, -0.16, 0.16, 0.015); boxy(k, -w / 2 - 0.03, w / 2 + 0.03, h, h + 0.05, -0.19, 0.19, 0.012);
  f.m.copy(k.m); const dot = (cx: number, cy: number, r: number, n: number) => { const s = f.n; for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832; f.v(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0.163, 0, 0, 1, 0, 0, 0.7); } for (let i = 1; i + 1 < n; i++) f.tri(s, s + i, s + i + 1); };
  for (let r = 0; r < 7; r++) for (const c of [-1, 0, 1]) { const cx = c * 0.205, cy = 2.03 - r * 0.19; if (main && r < 2 && c > -1) continue; f.mat(L.plain, 0x3a4046, { weather: 0, vary: 0 }); if ((r + c) % 2) { dot(cx, cy, 0.068, 14); f.push(cx, cy, 0.161, 0, PI / 2); white(f, 0).lathe([[0.068, 0.012], [0.08, 0.012], [0.084, 0]].reverse() as P2[], 14); f.pop(); } else for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(cx + a * 0.045, cy + b * 0.045, 0.014, 6); }
  if (main) { f.mat(L.plain, 0x2b3036, { weather: 0, vary: 0, rough: 0.5 }).box(0.42, 0.28, 0.03, 0.12, 1.95, 0.175, { b: 0.006 }); A.put(k, 'plate', 0.38, 0.24, 0.12, 1.95, 0.192); f.mat(L.stone, 0xb9b5a8, { weather: 3 }).box(0.94, 0.62, 0.03, 0, 0.33, 0.165, { b: 0.006 }); f.mat(L.metal, 0xa9b0b2, { metal: 0.5, weather: 1 }).box(0.42, 0.34, 0.2, 0.02, 0.36, 0.25, { b: 0.012 }); f.mat(L.plain, 0x23272a, { weather: 0 }).box(0.3, 0.022, 0.01, 0.02, 0.46, 0.352, { b: 0 }); A.put(k, 'post', 0.26, 0.09, 0.02, 0.33, 0.352); }
  k.pop(); f.m.copy(k.m);
}
/** Grey steel gate leaf, `l` long from its hinge along +x of the frame. */
function leaf(k: Kit, l: number, h = 1.95) { k.mat(L.plain, 0x6f777c, { weather: 1, vary: 0.02, rough: 0.55 }); for (const x of [0.03, l - 0.03]) k.box(0.06, h, 0.06, x, h / 2 + 0.06, 0, { b: 0.006 }); for (const y of [0.1, 0.5, h]) k.box(l, 0.05, 0.05, l / 2, y + 0.03, 0, { b: 0.005 }); const n = Math.round(l / 0.115); for (let i = 1; i < n; i++) k.box(0.022, h + 0.22, 0.022, (i * l) / n, h / 2 + 0.2, 0, { b: 0 }); }
/** Heliconia hedge: long upright leaves in clumps with orange flower spikes above them. */
function hedge(pl: Plants, x0: number, x1: number, z0: number, z1: number, h: number) {
  const low = pl.density < 1, n = pl.count(Math.round((x1 - x0) * (z1 - z0) * 105)), C = [0x4f8a34, 0x6ba03c, 0x3f762c, 0x86b04a, 0x5a9238];
  for (let i = 0; i < n; i++) { const x = pl.r(x0, x1), t = pl.rnd(), z = z0 + (z1 - z0) * t, a = pl.rnd() * 6.283, l = h * pl.r(0.55, 1.1) * (1 - 0.42 * t * t), out = 0.2 + 0.6 * t; pl.blade([x, 0, z], norm([Math.cos(a) * 0.3, 1, Math.sin(a) * 0.15 + out * 0.4]), l, pl.r(0.15, 0.24) * (low ? 1.5 : 1), C[Math.floor(pl.rnd() * 5)], { bend: pl.r(0.5, 1.15), dir: norm([Math.cos(a) * 0.9, 0, Math.sin(a) * 0.4 + out]), seg: 3, sway: 0.12, ao: 0.95 }); }
  for (let i = pl.count(Math.round((x1 - x0) * 5)); i--;) { const x = pl.r(x0, x1), z = z0 + (z1 - z0) * pl.r(0.45, 1.05), y = h * pl.r(0.5, 0.86), d = norm([pl.r(-0.4, 0.4), 1, pl.r(0.1, 0.5)]); pl.blade([x, y - 0.5, z], d, 0.55, 0.016, 0x7f9a3a, { bend: 0.05, seg: 1, sway: 0.1, tip: 0.8 }); for (let j = 0; j < 4; j++) { const s = j % 2 ? 1 : -1, p: V3 = [x + d[0] * j * 0.055, y + j * 0.06, z + d[2] * j * 0.055]; pl.spindle(p, norm([s * 0.9, 0.55, 0.35]), 0.17 - j * 0.02, 0.026, j % 2 ? 0xf0862a : 0xe85f1e, 0.12); } }
}
function parasol(k: Kit, x: number, z: number) {
  k.push(x, 0, z); k.mat(L.plain, 0x8a9094, { weather: 0, metal: 0.3 }).cyl([0, 0.05, 0], [0, 2.52, 0], 0.024, 0.02, 8, false); k.mat(L.stone, 0xb9b5a8, { weather: 3 }).lathe([[0.001, 0], [0.32, 0], [0.32, 0.05], [0.05, 0.09]], 18); const n = 8, r = 1.4, c = (i: number): V3 => [Math.sin((i / n) * 6.2832) * r, 1.98, Math.cos((i / n) * 6.2832) * r];
  for (let i = 0; i < n; i++) { const a = c(i), b = c(i + 1); k.mat(L.plain, 0xf1e6cc, { weather: 0, vary: 0.015 }).sheet(4, 4, (u, v) => { const sag = 0.06 * Math.sin(u * PI) * v; return [(a[0] + (b[0] - a[0]) * u) * v, 2.55 - 0.57 * Math.pow(v, 1.2) - sag, (a[2] + (b[2] - a[2]) * u) * v]; }, { two: true }); k.sheet(4, 1, (u, v) => [a[0] + (b[0] - a[0]) * u, 1.98 - 0.06 * Math.sin(u * PI) - v * (0.13 + 0.04 * Math.sin(u * PI)), a[2] + (b[2] - a[2]) * u], { two: true }); k.mat(L.wood, 0xc9a478, { weather: 0 }).beam([0, 2.5, 0], [a[0] * 0.98, 1.95, a[2] * 0.98], 0.014, 0.014, { b: 0 }); } k.pop();
}
function yard(o: Out, far: boolean) {
  const { k, f, pl } = o, Q = SCHOOL.site; k.mat(L.asphalt, 0xffffff, { weather: 2, vary: 0 }); slab(k, Q.x0, 0.05, 8.2, G + 0.2, 0.012); slab(k, W, Q.z0, 8.2, 0.05, 0.012);
  k.mat(L.paint, 0xf2f1ea, { weather: 2, vary: 0.02 }); for (const z of [-3.6, -9.4, -15.2]) for (let x = 4.9; x < 8; x += 0.62) slab(k, x, z - 0.07, x + 0.36, z + 0.07, 0.02, 4); k.mat(L.stone, 0xdedbd1, { weather: 3, vary: 0.02 }); boxy(k, Q.x0, 8.2, -0.1, 0.03, G + 0.18, G + 0.42, 0.01);
  // grey block wall on the left, low white wall and lawn on the right
  k.push(-5, 0, 0, PI / 2); { const l0 = -G, l1 = -Q.z0, h = 2.05, K = 0x9a9c9b; for (const s of [1, -1]) { k.mat(L.plain, K, { weather: 4, vary: 0 }); k.quad(k.v(s > 0 ? l0 : l1, 0, s * 0.1, 0, 0, s, 0, 0, 0.8), k.v(s > 0 ? l1 : l0, 0, s * 0.1, 0, 0, s, 30, 0, 0.8), k.v(s > 0 ? l1 : l0, h, s * 0.1, 0, 0, s, 30, 2), k.v(s > 0 ? l0 : l1, h, s * 0.1, 0, 0, s, 0, 2)); } k.mat(L.stone, 0xc9c8c0, { weather: 4 }); boxy(k, l0, l1, h, h + 0.08, -0.14, 0.14, 0.012);
    if (!far) { f.m.copy(k.m); f.lean = true; f.mat(L.plain, 0x7b7d7d, { weather: 0, vary: 0 }); for (let y = 0.205; y < h; y += 0.205) f.box(l1 - l0, 0.014, 0.004, (l0 + l1) / 2, y, 0.101, { b: 0 }); for (let r = 0; r < 10; r++) for (let x = l0 + (r % 2) * 0.21; x < 1.2; x += 0.42) f.box(0.012, 0.2, 0.004, x, r * 0.205 + 0.1, 0.101, { b: 0 }); f.lean = false; } } k.pop(); f.m.copy(k.m);
  white(k, 3); boxy(k, 8.05, Q.x1, 0, 2.0, G - 0.1, G + 0.1, 0.012); boxy(k, 8.0, Q.x1, 2.0, 2.06, G - 0.14, G + 0.14, 0.012); k.mat(L.turf, 0x86a852, { weather: 0, vary: 0 }); slab(k, 8.35, Q.z0, Q.x1, G - 0.1, 0.03, 3); k.mat(L.stone, 0xdedbd1, { weather: 4 }); boxy(k, 8.2, 8.36, -0.1, 0.1, Q.z0, G - 0.1, 0.015);
  gatePost(o, 7.3, 1.25, true); /* well to the side: the opening frames the door */ gatePost(o, -4.35, 0.95, false); white(k, 2); boxy(k, 7.95, 8.35, 0, 2.15, G - 0.2, G + 0.2, 0.012);
  k.push(7.82, 0, G - 0.22, PI / 2 + 0.06); leaf(k, 3.3); k.pop(); k.push(7.6, 0, G - 0.35, PI / 2 + 0.12); leaf(k, 3.1); k.pop();
  if (far) return;
  parasol(k, -2.7, 3.1); f.mat(L.wood, 0x5a4636, { weather: 2 }); for (let i = 0; i < 4; i++) f.box(1.7, 0.04, 0.11, -3.4, 0.42, 1.55 + i * 0.125, { b: 0.006 }); for (const x of [-4.1, -2.7]) f.box(0.07, 0.4, 0.42, x, 0.2, 1.74, { b: 0.008 });
  // small coloured chairs and a table in the porch
  f.mat(L.plain, 0xf4f3ee, { weather: 0 }).lathe([[0.001, 0.52], [0.36, 0.52], [0.36, 0.55], [0.001, 0.555]], 18, -3.05, F0, -1.35); f.cyl([-3.05, F0, -1.35], [-3.05, F0 + 0.52, -1.35], 0.03, 0.03, 8, false); for (const [x, z, a, c] of [[-3.55, -1.1, 1.2, 0x5fc04a], [-2.5, -1.2, -1.4, 0xe8447a], [-3.0, -2.0, 0, 0xf0b63a]]) { f.push(x, F0, z, a); f.mat(L.plain, c, { weather: 0, vary: 0.02, rough: 0.6 }); f.box(0.32, 0.03, 0.3, 0, 0.32, 0, { b: 0.01 }); f.box(0.32, 0.26, 0.025, 0, 0.5, -0.15, { b: 0.01, r: [-0.12, 0, 0] }); for (const i of [-1, 1]) for (const j of [-1, 1]) f.box(0.03, 0.32, 0.03, i * 0.13, 0.16, j * 0.12, { b: 0 }); f.pop(); }
  for (const p of POTS) plantPot(o, p[0], p[1], p[2], p[3], p[4], p[5]);
  f.mat(L.leafy, 0x5a7a34, { weather: 0 }); boxy(f, 8.8, Q.x1 - 0.2, 0, 1.0, G + 0.14, G + 0.6, 0.1); hedge(pl, 8.45, Q.x1, G + 0.2, G + 1.3, 2.25); hedge(pl, -5.35, -4.5, G + 0.3, G + 1.1, 1.5);
  for (let i = 0; i < 4; i++) bananaPlant(pl, 10.2 + (i % 2) * 1.4, 0, [6, 3.4, -17.5, -20.5][i], 1.2 + (i % 3) * 0.16);
}
/** x, y, z, size, kind, colour */
const POTS: [number, number, number, number, number, number?][] = [[W + 0.42, 0.01, -0.45, 1.05, 1], [W + 0.4, 0.01, -2.95, 1.15, 0], [W + 0.4, 0.01, -7.15, 1.2, 0, 0x33383b], [W + 0.4, 0.01, -8.25, 1.0, 1], [W + 0.38, 0.01, -12.4, 1.15, 0], [W - 0.45, F0, -13.4, 1.3, 2], [W + 0.4, 0.01, -15.95, 1.1, 1], [1.05, F0, -2.5, 1.2, 0], [-3.62, 0.01, 0.5, 1.0, 2]];

/** Pavement outside the gate: red pavers with the yellow guiding strip, and the young tree on its stakes. For the bench, or wherever the school ends up. */
export function pavement(k: Kit, pl: Plants, z1 = 14, X0 = -13, X1 = 20) {
  const z0 = G + 0.42; k.mat(L.setts, 0xb5645a, { weather: 2, vary: 0 }); slab(k, X0, z0, X1, z1, 0.0, 2); k.mat(L.plain, 0xd9953c, { weather: 4, vary: 0.02 }); slab(k, X0, z0 + 1.5, X1, z0 + 2.05, 0.008, 2); k.mat(L.stone, 0xd3d0c6, { weather: 4 }); boxy(k, X0, X1, -0.16, 0.02, z1, z1 + 0.28, 0.03);
  const tx = -2.3, tz = 12.3; k.mat(L.dirt, 0xffffff, { weather: 0 }); slab(k, tx - 0.5, tz - 0.5, tx + 0.5, tz + 0.5, 0.012, 1); k.mat(L.stone, 0xc4c6c4, { weather: 3 }); for (const s of [-1, 1]) boxy(k, tx + s * 0.46 - 0.38, tx + s * 0.46 + 0.38, 0, 0.24, tz + 0.55, tz + 0.95, 0.02);
  const r = rng(12), trunk: V3[] = [[tx, 0, tz], [tx + 0.03, 1.0, tz], [tx - 0.05, 2.0, tz - 0.03], [tx + 0.04, 2.9, tz]]; k.mat(L.bark, 0xb9a488, { weather: 2 }).tube(trunk, t => 0.095 - 0.03 * t, 10); k.mat(L.wood, 0xa58a68, { weather: 3 }); for (const s of [-1, 1]) k.cyl([tx + s * 0.42, 0, tz - 0.1], [tx + s * 0.09, 1.9, tz], 0.03, 0.026, 7);
  for (let i = 0; i < 11; i++) { const a = i * 2.4, l = 1.5 + r() * 1.3, up = 0.75 + r() * 0.5, o: V3 = [tx, 2.1 + (i / 11) * 0.8, tz], e: V3 = [o[0] + Math.cos(a) * l, o[1] + l * up, o[2] + Math.sin(a) * l], m: V3 = [o[0] + Math.cos(a) * l * 0.42, o[1] + l * up * 0.62, o[2] + Math.sin(a) * l * 0.42]; k.mat(L.bark, 0xa8937a, { weather: 1 }).tube([o, m, e], t => 0.036 * (1 - 0.8 * t), 6);
    // feathery leaves: paired leaflets along drooping stalks
    for (let j = 0; j < 15; j++) { const t = 0.3 + 0.7 * (j / 14), p: V3 = t < 0.5 ? [o[0] + (m[0] - o[0]) * t * 2, o[1] + (m[1] - o[1]) * t * 2, o[2] + (m[2] - o[2]) * t * 2] : [m[0] + (e[0] - m[0]) * (t * 2 - 1), m[1] + (e[1] - m[1]) * (t * 2 - 1), m[2] + (e[2] - m[2]) * (t * 2 - 1)], b = a + (r() - 0.5) * 3.4, n = pl.density < 1 ? 7 : 10, len = 0.75 + r() * 0.5; let q = p, el = 0.35; for (let s = 0; s < n; s++) { const d: V3 = [Math.cos(b) * Math.cos(el), Math.sin(el), Math.sin(b) * Math.cos(el)]; for (const g of [-1, 1]) pl.leaf(q, norm([d[0] * 0.5 - Math.sin(b) * g, d[1] * 0.5 - 0.1, d[2] * 0.5 + Math.cos(b) * g]), [0, 1, 0], 0.19, 0.085, [0x6fa23c, 0x5a8f34, 0x86b348][(i + s) % 3], { sway: 0.12, droop: 0.2 }); q = [q[0] + (d[0] * len) / n, q[1] + (d[1] * len) / n, q[2] + (d[2] * len) / n]; el -= 0.16; } } }
}

// --- light falling on walls and ground after dark: added on top, so by day it costs nothing
function pools(): THREE.BufferGeometry {
  const pos: number[] = [], col: number[] = [], idx: number[] = [], C = new THREE.Color(1, 0.74, 0.42);
  const out = (p: V3) => Math.hypot(Math.max(0, p[0] - W), Math.max(0, p[2], -p[2] - D)), grid = (P: V3[][], n: V3 | ((i: number) => V3), of = (_p: V3) => 1) => { const s = pos.length / 3, w = P[0].length; P.forEach((R, i) => { const N = typeof n === 'function' ? n(i) : n; for (const p of R) { let e = 0; for (const l of LAMPS) { const v: V3 = [p[0] - l.p[0], p[1] - l.p[1], p[2] - l.p[2]], q = Math.max(0.05, v[0] ** 2 + v[1] ** 2 + v[2] ** 2), r = Math.sqrt(q), c = (v[0] * l.d[0] + v[1] * l.d[1] + v[2] * l.d[2]) / r, i2 = -(v[0] * N[0] + v[1] * N[1] + v[2] * N[2]) / r; if (c > 0.45 && i2 > 0) { const t = Math.min(1, (c - 0.45) / 0.45); e += (l.e * i2 * t * t * (3 - 2 * t)) / (q + 0.25); } } e *= of(p); pos.push(p[0] + N[0] * 0.012, p[1] + N[1] * 0.012, p[2] + N[2] * 0.012); col.push(C.r * e, C.g * e, C.b * e); } }); for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j + 1 < w; j++) { const a = s + i * w + j; idx.push(a, a + w, a + w + 1, a, a + w + 1, a + 1); } };
  const span = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n), P = plan(0.25).filter(p => p.s >= 0 || p.nz > 0.01), face = P.filter(p => !(p.nx < 0));
  grid(face.map(p => span(S1, 5.76, 9).map((y): V3 => [p.x, y, p.z])), i => norm([face[i].nx, 0, face[i].nz]));
  // the arcade between, over and beside its arches
  const E = [0, ...ARCHES.slice(0, 3).flatMap(a => [a.c - a.r, a.c + a.r]), BAY.a, BAY.b, ARCHES[3].c - ARCHES[3].r, ARCHES[3].c + ARCHES[3].r, D]; for (let i = 0; i < E.length; i += 2) grid(span(E[i], E[i + 1], Math.ceil((E[i + 1] - E[i]) / 0.2)).map(s => span(F0, S0, 14).map((y): V3 => [W, y, -s])), [1, 0, 0]); for (const a of ARCHES) grid(span(a.c - a.r, a.c + a.r, 18).map(s => span(archTop(a, s), S0, 7).map((y): V3 => [W, y, -s])), [1, 0, 0]);
  const B = -SCHOOL.porch; grid(span(-W, W - 0.42, 26).map(x => span(2.92, S0, 6).map((y): V3 => [x, y, B])), [0, 0, 1]); for (const [a, b] of [[-W, -3.0], [0.5, 1.5]]) grid(span(a, b, 5).map(x => span(F0, 2.92, 9).map((y): V3 => [x, y, B])), [0, 0, 1]);
  // dark tarmac gives back little, and the light dies away before the sheet ends; the pale floor gives more
  const up: V3 = [0, 1, 0], tar = (p: V3) => 0.3 * Math.max(0, 1 - Math.max(0, out(p) - 0.6) / 2.4) ** 2 * Math.min(1, Math.max(0, p[0] + W + 1.4)), pale = () => 0.6;
  grid(span(-22, 3, 84).map(z => span(W + 0.13, W + 3, 10).map((x): V3 => [x, 0.02, z])).reverse(), up, tar); grid(span(0.13, 3, 10).map(z => span(-W - 1.4, W + 0.13, 34).map((x): V3 => [x, 0.02, z])).reverse(), up, tar);
  grid(span(-19, 0.1, 76).map(z => span(W - IN, W + 0.12, 4).map((x): V3 => [x, F0, z])).reverse(), up, pale); grid(span(B, 0.12, 13).map(z => span(-W, W - IN, 30).map((x): V3 => [x, F0, z])).reverse(), up, pale);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeBoundingSphere(); return g;
}

/** Solid parts in the school's own frame. */
const SOLID: Collider[] = [
  ...((): Collider[] => { const E = [0, ...ARCHES.slice(0, 3).flatMap(a => [a.c - a.r, a.c + a.r]), BAY.a, BAY.b, ARCHES[3].c - ARCHES[3].r, ARCHES[3].c + ARCHES[3].r, D], o: Collider[] = []; for (let i = 0; i < E.length; i += 2) o.push({ t: 'b', x: W - 0.21, z: -(E[i] + E[i + 1]) / 2, hx: 0.23, hz: (E[i + 1] - E[i]) / 2, rot: 0 }); return o; })(),
  { t: 'b', x: (W - IN - W) / 2, z: -(SCHOOL.porch + D) / 2, hx: W - IN / 2, hz: (D - SCHOOL.porch) / 2, rot: 0 }, { t: 'b', x: -W + 0.02, z: -SCHOOL.porch / 2, hx: 0.05, hz: SCHOOL.porch / 2, rot: 0 }, { t: 'b', x: -W + 0.16, z: -0.21, hx: 0.17, hz: 0.22, rot: 0 }, { t: 'b', x: 1.15, z: -0.16, hx: 0.17, hz: 0.17, rot: 0 },
  { t: 'b', x: 7.3, z: G, hx: 0.65, hz: 0.18, rot: 0 }, { t: 'b', x: -4.35, z: G, hx: 0.5, hz: 0.18, rot: 0 }, { t: 'b', x: -5, z: (G + SCHOOL.site.z0) / 2, hx: 0.13, hz: (G - SCHOOL.site.z0) / 2, rot: 0 }, { t: 'b', x: 8.2, z: G, hx: 0.26, hz: 0.22, rot: 0 }, { t: 'b', x: (8.05 + SCHOOL.site.x1) / 2, z: G + 0.6, hx: (SCHOOL.site.x1 - 8.05) / 2, hz: 0.75, rot: 0 }, { t: 'b', x: 7.72, z: G - 1.8, hx: 0.28, hz: 1.7, rot: 0 },
  { t: 'c', x: -2.7, z: 3.1, r: 0.32, top: 0.3 }, { t: 'b', x: -3.4, z: 1.74, hx: 0.85, hz: 0.27, rot: 0, top: 0.45 }, { t: 'c', x: -3.05, z: -1.35, r: 0.4, top: 0.7 }, ...POTS.map((p): Collider => ({ t: 'c', x: p[0], z: p[2], r: 0.27 * p[3], top: 0.9 })),
];
export interface Place { x: number; y?: number; z: number; /** turn about Y; 0 = front looks down +Z */ rot: number }
const move = (p: Place, x: number, z: number) => { const c = Math.cos(p.rot), s = Math.sin(p.rot); return { x: p.x + x * c + z * s, z: p.z - x * s + z * c }; };
export const schoolColliders = (p: Place): Collider[] => SOLID.map(c => c.t === 'c' ? { ...c, ...move(p, c.x, c.z) } : { ...c, ...move(p, c.x, c.z), rot: c.rot + p.rot });
/** Where to stand to go in, and which way is in: the green door in the arcade, and the glass doors in the porch. */
export const schoolDoors = (p: Place) => ({ side: { ...move(p, W + 0.55, -10.35), yaw: p.rot + PI / 2 }, front: { ...move(p, -0.64, -1.9), yaw: p.rot } });

/** The sky light is green from below, made for a lawn. This stands on grey tarmac, so its white undersides are tinted back. */
function cool(g: THREE.BufferGeometry) { const c = g.getAttribute('aCol'), n = g.getAttribute('normal'); for (let i = 0; i < c.count; i++) { const d = Math.max(0, -n.getY(i)); if (d > 0.05 && Math.min(c.getX(i), c.getY(i), c.getZ(i)) > 0.9) { c.setX(i, c.getX(i) * (1 - 0.25 * d)); c.setY(i, c.getY(i) * (1 - 0.27 * d)); } } return g; }
export interface SchoolMats { built: THREE.Material; plant: THREE.Material; glass: THREE.Material }
export class School {
  readonly group = new THREE.Group(); private near: THREE.Object3D[] = []; private far: THREE.Object3D[] = []; private lamp = { value: 0 }; private own: { dispose(): void }[] = []; private wash?: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; private swap = 60; private ctx: Ctx;
  constructor(ctx: Ctx, p: Place = { x: 0, z: 0, rot: 0 }) { this.ctx = ctx; this.group.name = 'school'; this.group.position.set(p.x, p.y ?? 0, p.z); this.group.rotation.y = p.rot; this.group.updateMatrixWorld(); }
  /** `tier` 0 phones, 1 medium, 2 high. */
  async build(m: SchoolMats, tier: number) {
    const detail = [0.45, 0.8, 1][tier], zero = () => 0, make = (far: boolean): Out => { const K = (s: number) => { const k = new Kit(zero, far ? 0.45 : detail, s); k.far = far; return k; }; return { k: K(901), f: K(902), gl: K(903), pl: new Plants(zero, [0.16, 0.55, 1][tier], 904), art: new Decals(), lit: K(905) }; };
    const a = make(false), b = make(true); for (const o of [a, b]) { const far = o === b; shell(o, far); inside(o, far); signs(o, far); yard(o, far); if (!far) fittings(o); }
    const map = await art(Math.min(8, this.ctx.renderer.capabilities.getMaxAnisotropy())), pic = new THREE.MeshStandardMaterial({ map, roughness: 0.6 }), lit = this.litMaterial(); this.own.push(map, pic, lit); this.swap = [34, 48, 62][tier];
    const put = (g: THREE.BufferGeometry, mat: THREE.Material, name: string, cast: boolean, to: THREE.Object3D[]) => { const q = new THREE.Mesh(g, mat); q.name = `school-${name}`; q.castShadow = cast; q.receiveShadow = true; this.group.add(q); to.push(q); this.own.push(g); return q; }, tint = (k: Kit) => { const g = k.build(), c = g.getAttribute('aCol'), s = g.getAttribute('aSurf'), v = new Float32Array(c.count * 4); for (let i = 0; i < c.count; i++) v.set([c.getX(i) ** 2, c.getY(i) ** 2, c.getZ(i) ** 2, s.getW(i) / 255], i * 4); for (const n of ['aCol', 'aSurf', 'aH', 'uv']) g.deleteAttribute(n); g.setAttribute('aInk', new THREE.BufferAttribute(v, 4)); return g; };
    put(cool(a.k.join(a.f).build()), m.built, 'near', true, this.near); put(a.pl.build(), m.plant, 'plants', tier > 0, this.near); put(tint(a.lit), lit, 'letters', false, this.near); put(a.art.build(), pic, 'art', false, this.near); put(cool(b.k.build()), m.built, 'far', true, this.far); put(tint(b.lit), lit, 'letters-far', false, this.far);
    put(a.gl.build(), m.glass, 'glass', false, this.near).renderOrder = 2;
    this.setLamps(this.lamp.value); this.update();
  }
  private litMaterial() {
    const m = new THREE.MeshStandardMaterial({ roughness: 0.45 }); m.onBeforeCompile = s => { s.uniforms.uLamp = this.lamp; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aInk; varying vec4 vInk;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvInk = aInk;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vInk; uniform float uLamp;').replace('#include <map_fragment>', 'diffuseColor.rgb = vInk.rgb;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vInk.rgb*(vInk.a*vInk.a*uLamp*14.);'); }; m.customProgramCacheKey = () => 'school-letters'; return m;
  }
  /** 0 by day, 1 after dark: sign, downlights and the light they throw. */
  setLamps(v: number) {
    this.lamp.value = v; if (v > 0 && !this.wash) { const m = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }), g = pools(); this.wash = new THREE.Mesh(g, m); this.wash.name = 'school-light'; this.wash.renderOrder = 1; this.group.add(this.wash); this.own.push(g, m); }
    if (this.wash) { this.wash.visible = v > 0; this.wash.material.color.setScalar(v * 1.15); }
  }
  update() { const c = this.ctx.camera.position, g = this.group.position, near = Math.hypot(c.x - g.x, c.z - g.z) < this.swap; for (const o of this.near) o.visible = near; for (const o of this.far) o.visible = !near; }
  dispose() { for (const o of this.own) o.dispose(); this.group.removeFromParent(); this.group.clear(); }
}
