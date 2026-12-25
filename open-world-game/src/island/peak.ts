/**
 * Penguin Mountain in numbers only: a tower of limestone 300 m tall that sits there like a penguin, looking south-east.
 * peakAt() is the rock itself (below 0 inside it), reshape() makes the land round its foot. Drawing is in ./mountain.ts.
 * Local axes: s towards the penguin's left (north-east), y up from its seat, f out in front of its breast.
 */
export const PEAK = { x: -1490, z: -402, y: 50, fx: 0.6, fz: 0.8, tall: 300, r: 150 } as const;
export const toLocal = (x: number, z: number): [number, number] => { const a = x - PEAK.x, b = z - PEAK.z; return [a * PEAK.fz - b * PEAK.fx, a * PEAK.fx + b * PEAK.fz]; };
export const toWorld = (s: number, f: number): [number, number] => [PEAK.x + s * PEAK.fz + f * PEAK.fx, PEAK.z - s * PEAK.fx + f * PEAK.fz];

const H = (x: number, y: number, z: number) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Smooth noise in space, 0..1. */
export function n3(x: number, y: number, z: number): number {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); w *= w * (3 - 2 * w);
  const a = H(i, j, k), b = H(i + 1, j, k), c = H(i, j + 1, k), d = H(i + 1, j + 1, k), e = H(i, j, k + 1), f = H(i + 1, j, k + 1), g = H(i, j + 1, k + 1), h = H(i + 1, j + 1, k + 1);
  const p = a + (b - a) * u, q = c + (d - c) * u, r = e + (f - e) * u, t = g + (h - g) * u, m = p + (q - p) * v, n = r + (t - r) * v; return m + (n - m) * w;
}
const ss = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const egg = (x: number, y: number, z: number, a: number, b: number, c: number) => { const k0 = Math.hypot(x / a, y / b, z / c), k1 = Math.hypot(x / (a * a), y / (b * b), z / (c * c)); return k1 < 1e-9 ? -Math.min(a, b, c) : k0 * (k0 - 1) / k1; };
const join = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
/** A limb between two points, thinner towards the end; `flat` squeezes it across its width (s). */
function limb(s: number, y: number, f: number, A: readonly number[], B: readonly number[], ra: number, rb: number, flat: number): number {
  const bx = B[0] - A[0], by = B[1] - A[1], bz = B[2] - A[2], px = s - A[0], py = y - A[1], pz = f - A[2], t = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)));
  return Math.hypot((px - bx * t) * flat, py - by * t, pz - bz * t) / 1 - (ra + (rb - ra) * t);
}
/** The clean shape, before weather has worked on it. */
export function bodyAt(s: number, y: number, f: number): number {
  const m = Math.abs(s);
  let d = egg(s, y - 70, f + 2, 108, 100, 102);
  d = join(d, egg(s, y - 140, f + 6, 90, 82, 80), 40);
  d = join(d, egg(s, y - 234, f - 4, 62, 58, 59), 26);
  d = join(d, limb(m, y, f, [82, 150, 0], [126, 58, 16], 24, 13, 1.1), 9 + 26 * ss(95, 160, y)); // flippers
  d = join(d, limb(m, y, f, [44, 4, 86], [64, 0, 146], 30, 21, 0.8), 14); // feet
  d = join(d, limb(s, y, f, [0, 20, -84], [0, -6, -150], 34, 14, 0.8), 40); // tail
  const t = Math.min(1, Math.max(0, (f - 40) / 62)); d = join(d, Math.max(Math.hypot(s / 1.45, y - 226 + 15 * t * t) - (17.5 - 14.5 * t ** 1.15), f - 100), 12); // beak
  for (const q of EYES) d = -join(-d, Math.hypot(s - q[0], y - q[1], f - q[2]) - 9, 5); // caves for eyes
  return d;
}
export const EYES = [[-29, 246, 53], [29, 246, 53]] as const;
/** Where the pale breast is, 1 inside. The shader has the same lines. */
export function breast(s: number, y: number, f: number): number { const e = Math.hypot(s / (66 + 20 * ss(150, 50, y)), (y - 92) / 100); return ss(1.06, 0.94, e) * ss(0, 24, f); }

/** The waterfall comes down between breast and left flipper; its place along s at a height. */
export const fallAt = (y: number): number => 80 + 9 * Math.sin(y / 27) + 0.05 * (120 - y);
/** Distance to the rock, roughly in metres. `fine` leaves out what a coarse mesh cannot show. */
export function peakAt(s: number, y: number, f: number, fine = 1): number {
  const d = bodyAt(s, y, f); if (d > 22 || d < -26) return d;
  const head = ss(178, 205, y), calm = 1 - 0.45 * head, b = breast(s, y, f), beak = ss(56, 70, f) * head;
  let o = ((n3(s / 62 + 7, y / 80, f / 62) - 0.5) * 24 + (n3(s / 30 + 40, y / 34, f / 30) - 0.5) * 13) * calm;
  const wave = n3(s / 48, y / 60 + 9, f / 48), t = y / 23 + wave * 1.5 + s * 0.0016, q = t - Math.floor(t), crown = ss(262, 280, y), ledge = q < 0.82 ? q / 0.82 : (1 - q) / 0.18; // slabs that lean out and break off
  o += (ledge - 0.5) * (4 + 8 * n3(s / 40 + 3, y / 30, f / 40)) * (1 - 0.2 * b) * calm * (1 - crown);
  if (f > 0 && y < 176) o += 10 * Math.exp(-(((s - fallAt(y)) / 7) ** 2)) * ss(176, 160, y); // the bed of the waterfall
  const g = 1 - Math.abs(n3(s / 17 + 20, y / 85, f / 17) * 2 - 1); o += (0.72 - g) * 11 * (1 - 0.3 * b) * calm; // gullies worn by rain
  if (fine > 0) { const c = 1 - Math.abs(n3(s / 6.5, y / 15, f / 6.5 + 4) * 2 - 1); o += ((0.7 - c) * 2.6 + (n3(s / 4.2, y / 3.1, f / 4.2) - 0.5) * 1.5) * fine; }
  return d + o * (1 - 0.35 * beak);
}

export interface Grid { x: number; z: number; w: number; h: number; step: number }
const HILLS = { x0: -1720, x1: -640, z0: -700, z1: 90 };
/** Height the land gets here instead of `h`: lower hills, so that the penguin shows over them, and a foot that carries it. */
export function landAt(x: number, z: number, h: number): number {
  if (x < HILLS.x0 || x > HILLS.x1 || z < HILLS.z0 || z > HILLS.z1) return h;
  const in0 = ss(HILLS.x0, HILLS.x0 + 60, x) * ss(HILLS.x1, HILLS.x1 - 160, x) * ss(HILLS.z0, HILLS.z0 + 90, z) * ss(HILLS.z1, HILLS.z1 - 120, z);
  let y = h > 46 ? h + (46 + 34 * (1 - Math.exp(-(h - 46) / 48)) - h) * in0 : h;
  const [s, f] = toLocal(x, z), r = Math.hypot(s, f * (f > 0 ? 0.86 : 1)); // the foot
  const k = 1 - ss(118, 252, r); y += (PEAK.y + 6 - y) * k * in0; return y;
}
export function reshape(c: Float32Array, g: Grid): Float32Array {
  for (let j = Math.floor((HILLS.z0 - g.z) / g.step); j <= (HILLS.z1 - g.z) / g.step; j++) for (let i = Math.floor((HILLS.x0 - g.x) / g.step); i <= (HILLS.x1 - g.x) / g.step; i++) { const k = j * g.w + i; c[k] = landAt(g.x + i * g.step, g.z + j * g.step, c[k]); }
  return c;
}

/** The rock as triangles with cells of `cell` metres (surface nets). A generator, so that it can be spread over many frames. */
export interface Rock { pos: Float32Array; nor: Float32Array; /** light lost in hollows, 0..1 */ ao: Float32Array; index: number[]; n: number }
export function* growRock(cell: number, fine: number): Generator<void, Rock> {
  const lo = [-165, -40, -175], nx = Math.ceil(330 / cell), ny = Math.ceil(350 / cell), nz = Math.ceil(345 / cell), X = nx + 1, Y = ny + 1, at = (i: number, j: number, k: number) => (k * Y + j) * X + i;
  const D = new Float32Array(X * Y * (nz + 1)).fill(1e3), B = 6, reach = B * cell * 0.87 + 14;
  for (let k = 0; k <= nz; k += B) { for (let j = 0; j <= ny; j += B) for (let i = 0; i <= nx; i += B) {
    const c = bodyAt(lo[0] + (i + B / 2) * cell, lo[1] + (j + B / 2) * cell, lo[2] + (k + B / 2) * cell), far = Math.abs(c) > reach;
    for (let a = k; a < Math.min(k + B, nz + 1); a++) for (let b = j; b < Math.min(j + B, ny + 1); b++) for (let e = i; e < Math.min(i + B, nx + 1); e++) D[at(e, b, a)] = far ? c : peakAt(lo[0] + e * cell, lo[1] + b * cell, lo[2] + a * cell, fine);
  } yield; }
  const id = new Int32Array(D.length).fill(-1), pos: number[] = [], index: number[] = [];
  for (let k = 0; k < nz; k++) { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    let m = 0, n = 0, x = 0, y = 0, z = 0; for (let c = 0; c < 8; c++) if (D[at(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))] < 0) m |= 1 << c; if (m === 0 || m === 255) continue;
    for (let c = 0; c < 8; c++) for (let a = 0; a < 3; a++) { if (c & (1 << a)) continue; const e = c | (1 << a), p = D[at(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))], q = D[at(i + (e & 1), j + ((e >> 1) & 1), k + (e >> 2))]; if (p < 0 === q < 0) continue; const t = p / (p - q); x += (c & 1) + (a === 0 ? t : 0); y += ((c >> 1) & 1) + (a === 1 ? t : 0); z += (c >> 2) + (a === 2 ? t : 0); n++; }
    id[at(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + x / n) * cell, lo[1] + (j + y / n) * cell, lo[2] + (k + z / n) * cell);
  } if (k % 4 === 0) yield; }
  for (let k = 1; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) {
    const s = D[at(i, j, k)] < 0, quad = (a: number, b: number, c: number, d: number, turn: boolean) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (turn) index.push(a, c, b, b, c, d); else index.push(a, b, c, c, b, d); };
    if (s !== D[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j - 1, k)], id[at(i, j, k)], !s);
    if (s !== D[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], s);
    if (s !== D[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i - 1, j, k)], id[at(i, j, k)], !s);
  }
  const n = pos.length / 3, nor = new Float32Array(n * 3), ao = new Float32Array(n), e = cell * 0.4;
  for (let v = 0; v < n; v++) {
    let x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2]; const g = (r: number) => { const a = peakAt(x + r, y, z, fine) - peakAt(x - r, y, z, fine), b = peakAt(x, y + r, z, fine) - peakAt(x, y - r, z, fine), c = peakAt(x, y, z + r, fine) - peakAt(x, y, z - r, fine), l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l, l / (2 * r)]; };
    let q = g(e); const d = Math.max(-cell * 0.5, Math.min(cell * 0.5, peakAt(x, y, z, fine) / Math.max(0.6, q[3]))); x -= q[0] * d; y -= q[1] * d; z -= q[2] * d; q = g(e); pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z; nor.set([q[0], q[1], q[2]], v * 3);
    let o = 0; for (const r of [9, 22]) o += Math.max(0, r - peakAt(x + q[0] * r, y + q[1] * r + r * 0.3, z + q[2] * r, 0)) / r; ao[v] = Math.max(0, 1 - o * 0.62); if (v % 700 === 0) yield;
  }
  return { pos: new Float32Array(pos), nor, ao, index, n };
}
/** How likely a tree stands here on the rock; `up` is how far the ground there looks up. */
export function treeShare(s: number, y: number, f: number, up: number): number {
  if (y < -14 || up < 0.12) return 0; const b = breast(s, y, f), head = ss(196, 212, y), beak = ss(54, 64, f) * head, face = head * ss(14, 34, f) * ss(276, 262, y), feet = ss(100, 116, f) * ss(40, 20, y);
  return ss(0.12, 0.5, up) * (1 - b * (1 - 0.8 * ss(0.5, 0.75, up))) * (1 - beak) * (1 - face) * (Math.abs(s - fallAt(y)) < 7 && f > 0 && y < 170 ? 0 : 1) * (1 - 0.6 * feet);
}
