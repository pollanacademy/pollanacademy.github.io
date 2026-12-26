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
  d = join(d, egg(s, y - 134, f + 5, 88, 84, 78), 40);
  d = join(d, egg(s, y - 234, f - 4, 62, 58, 59), 26);
  d = join(d, limb(m, y, f, [80, 134, 2], [121, 30, 20], 24, 10, 1.1), 9 + 24 * ss(80, 140, y)); // flippers
  d = join(d, limb(m, y, f, [44, 4, 86], [64, 0, 146], 30, 21, 0.8), 14); // feet
  d = join(d, limb(s, y, f, [0, 20, -84], [0, -6, -150], 34, 14, 0.8), 40); // tail
  const t = Math.min(1, Math.max(0, (f - 40) / 62)); d = join(d, Math.max(Math.hypot(s / (2 - 0.5 * t), y - beakAt(f)) - (15.5 - 11.5 * t ** 1.3), f - 95, 10 - f), 12); // beak
  for (const q of EYES) d = -join(-d, Math.hypot(s - q[0], (y - q[1]) * (y > q[1] ? 1.25 : 0.9), f - q[2]) - 8.5, 5); // caves for eyes
  return d;
}
/** Height of the middle of the beak, which hangs a little. */
export const beakAt = (f: number): number => { const t = Math.min(1, Math.max(0, (f - 40) / 62)); return 226 - 13 * t * t; };
export const EYES = [[-29, 246, 53], [29, 246, 53]] as const;
/** Where the pale breast is, 1 inside. The shader has the same lines. */
export function breast(s: number, y: number, f: number): number { const e = Math.hypot(s / (66 + 20 * ss(150, 50, y)), (y - 92) / 100); return ss(1.06, 0.94, e) * ss(0, 24, f); }

/** The waterfall comes down between breast and left flipper; its place along s at a height. */
export const fallAt = (y: number): number => 80 + 9 * Math.sin(y / 27) + 0.05 * (120 - y);
/** Distance to the rock, roughly in metres. `fine` leaves out what a coarse mesh cannot show. */
export function peakAt(s: number, y: number, f: number, fine = 1): number {
  const d = bodyAt(s, y, f); if (d > 20 || d < -20) return d;
  const head = ss(178, 205, y), calm = 1 - 0.45 * head, b = breast(s, y, f), beak = ss(56, 70, f) * head;
  let o = ((n3(s / 62 + 7, y / 80, f / 62) - 0.5) * 24 - blocks(s / 25 + 5, y / 46, f / 25) * 7.5) * calm;
  const wave = n3(s / 48, y / 60 + 9, f / 48), t = y / 23 + wave * 1.5 + s * 0.0016, q = t - Math.floor(t), crown = ss(262, 280, y), ledge = q < 0.82 ? q / 0.82 : (1 - q) / 0.18; // slabs that lean out and break off
  o += (ledge - 0.5) * (4 + 8 * n3(s / 40 + 3, y / 30, f / 40)) * (1 - 0.2 * b) * calm * (1 - crown);
  if (f > 0 && y < 176) o += 10 * Math.exp(-(((s - fallAt(y)) / 7) ** 2)) * ss(176, 160, y); // the bed of the waterfall
  const g = 1 - Math.abs(n3(s / 17 + 20, y / 85, f / 17) * 2 - 1); o += (0.72 - g) * 11 * (1 - 0.3 * b) * calm; // gullies worn by rain
  if (fine > 0) { o -= blocks(s / 13, y / 8, f / 13) * 5.5 * fine * calm; const c = 1 - Math.abs(n3(s / 6.5, y / 15, f / 6.5 + 4) * 2 - 1); o += ((0.7 - c) * 2.6 + (n3(s / 4.2, y / 3.1, f / 4.2) - 0.5) * 1.5) * fine; }
  return d + o * (1 - 0.35 * beak);
}

/** Blocks of rock between their joints: each stands out a little more or less than the next. */
function blocks(x: number, y: number, z: number): number {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let a = 9, b = 9, v = 0;
  for (let p = i - 1; p <= i + 1; p++) for (let q = j - 1; q <= j + 1; q++) { // whole columns that lie too far off are not looked at
    const ax = p > x ? p + 0.15 - x : x - p - 0.85, ay = q > y ? q + 0.15 - y : y - q - 0.85, m = (ax > 0 ? ax * ax : 0) + (ay > 0 ? ay * ay : 0); if (m >= b) continue;
    for (let r = k - 1; r <= k + 1; r++) { const az = r > z ? r + 0.15 - z : z - r - 0.85; if (m + (az > 0 ? az * az : 0) >= b) continue; const h = H(p, q, r), g = H(p + 57, q + 13, r + 91), u = p + 0.15 + 0.7 * h - x, w = q + 0.15 + 0.7 * g - y, t = r + 0.15 + 0.7 * ((h * 7.3 + g * 3.1) % 1) - z, l = u * u + w * w + t * t; if (l < a) { b = a; a = l; v = (h * 13.7) % 1; } else if (l < b) b = l; }
  }
  const e = Math.sqrt(b) - Math.sqrt(a); return (v - 0.5) * Math.min(1, e * 5) - 0.35 * (1 - Math.min(1, e * 6));
}

export interface Grid { x: number; z: number; w: number; h: number; step: number }
/** The pool under the waterfall: middle, half its width and the height of its water. */
export const POOL = { s: 92, f: 114, r: 19, y: 55 } as const;
/** The look-out: level ground, turned towards the penguin. */
export const LOOKOUT = { x: -1322, z: -288, hx: 20, hz: 13, angle: -36.87, y: 64 } as const;
const HILLS = { x0: -1720, x1: -640, z0: -700, z1: 90 };
/** Height the land gets here instead of `h`: lower hills, so that the penguin shows over them, and a foot that carries it. */
export function landAt(x: number, z: number, h: number): number {
  if (x < HILLS.x0 || x > HILLS.x1 || z < HILLS.z0 || z > HILLS.z1) return h;
  const in0 = ss(HILLS.x0, HILLS.x0 + 60, x) * ss(HILLS.x1, HILLS.x1 - 160, x) * ss(HILLS.z0, HILLS.z0 + 90, z) * ss(HILLS.z1, HILLS.z1 - 120, z);
  let y = h > 46 ? h + (46 + 34 * (1 - Math.exp(-(h - 46) / 48)) - h) * in0 : h;
  const [s, f] = toLocal(x, z), r = Math.hypot(s, f * (f > 0 ? 0.86 : 1)); // the foot
  const k = 1 - ss(118, 252, r); y += (PEAK.y + 6 - y) * k * in0;
  // wooded slopes of fallen rock lean against the walls, highest behind; in front lies the pool of the waterfall
  const open = Math.exp(-(((s - POOL.s) / 58) ** 2) - ((f - POOL.f) / 62) ** 2), back = ss(60, -90, f), n = n3(x / 34, 3, z / 34);
  y += (1 - ss(88, 172, Math.hypot(s, f))) * (22 + 42 * back + 26 * (n - 0.4)) * (1 - 0.96 * open);
  const p = Math.hypot(s - POOL.s, f - POOL.f) / (POOL.r * (0.85 + 0.35 * n3(x / 13, 8, z / 13))); y += (POOL.y - 2.6 * ss(1.02, 0.5, p) - y) * ss(1.9, 1.02, p); return y;
}
export function reshape(c: Float32Array, g: Grid): Float32Array {
  for (let j = Math.floor((HILLS.z0 - g.z) / g.step); j <= (HILLS.z1 - g.z) / g.step; j++) for (let i = Math.floor((HILLS.x0 - g.x) / g.step); i <= (HILLS.x1 - g.x) / g.step; i++) { const k = j * g.w + i; c[k] = landAt(g.x + i * g.step, g.z + j * g.step, c[k]); }
  return c;
}

/** The way to the sun, which never moves (env/atmosphere.ts), in local axes. */
const SUN = (() => { const e = 31 * Math.PI / 180, c = Math.cos(e), x = -0.8 * c, z = 0.6 * c; return [x * PEAK.fz - z * PEAK.fx, Math.sin(e), x * PEAK.fx + z * PEAK.fz]; })();
/** The rock as triangles with cells of `cell` metres (surface nets). A generator, so that it can be spread over many frames. */
export interface Rock { pos: Float32Array; nor: Float32Array; /** light lost in hollows, 0..1 */ ao: Float32Array; /** 0 in the great shadow of the mountain itself */ sun: Float32Array; index: number[]; n: number }
export function* growRock(cell: number, fine: number): Generator<void, Rock> {
  const lo = [-165, -40, -175], nx = Math.ceil(330 / cell), ny = Math.ceil(350 / cell), nz = Math.ceil(362 / cell), X = nx + 1, Y = ny + 1, at = (i: number, j: number, k: number) => (k * Y + j) * X + i;
  const D = new Float32Array(X * Y * (nz + 1)).fill(1e3), B = 6, reach = B * cell * 0.87 + 14; let work = 0;
  for (let k = 0; k <= nz; k += B) { for (let j = 0; j <= ny; j += B) for (let i = 0; i <= nx; i += B) {
    const c = bodyAt(lo[0] + (i + B / 2) * cell, lo[1] + (j + B / 2) * cell, lo[2] + (k + B / 2) * cell), far = Math.abs(c) > reach;
    for (let a = k; a < Math.min(k + B, nz + 1); a++) for (let b = j; b < Math.min(j + B, ny + 1); b++) for (let e = i; e < Math.min(i + B, nx + 1); e++) D[at(e, b, a)] = far ? c : peakAt(lo[0] + e * cell, lo[1] + b * cell, lo[2] + a * cell, fine);
    if (!far && ++work % 2 === 0) yield;
  } }
  yield; const id = new Int32Array(D.length).fill(-1), pos: number[] = [], index: number[] = [];
  for (let k = 0; k < nz; k++) { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    let m = 0, n = 0, x = 0, y = 0, z = 0; for (let c = 0; c < 8; c++) if (D[at(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))] < 0) m |= 1 << c; if (m === 0 || m === 255) continue;
    for (let c = 0; c < 8; c++) for (let a = 0; a < 3; a++) { if (c & (1 << a)) continue; const e = c | (1 << a), p = D[at(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))], q = D[at(i + (e & 1), j + ((e >> 1) & 1), k + (e >> 2))]; if (p < 0 === q < 0) continue; const t = p / (p - q); x += (c & 1) + (a === 0 ? t : 0); y += ((c >> 1) & 1) + (a === 1 ? t : 0); z += (c >> 2) + (a === 2 ? t : 0); n++; }
    id[at(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + x / n) * cell, lo[1] + (j + y / n) * cell, lo[2] + (k + z / n) * cell);
  } yield; }
  for (let k = 1; k < nz; k++) { yield; for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) {
    const s = D[at(i, j, k)] < 0, quad = (a: number, b: number, c: number, d: number, turn: boolean) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (turn) index.push(a, c, b, b, c, d); else index.push(a, b, c, c, b, d); };
    if (s !== D[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j - 1, k)], id[at(i, j, k)], !s);
    if (s !== D[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], s);
    if (s !== D[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i - 1, j, k)], id[at(i, j, k)], !s);
  } }
  // slopes straight from the grid of distances, light from the clean shape: no more noise to work out
  const n = pos.length / 3, nor = new Float32Array(n * 3), ao = new Float32Array(n), sun = new Float32Array(n), val = (x: number, y: number, z: number) => {
    const i = Math.min(nx - 1, Math.floor(x)), j = Math.min(ny - 1, Math.floor(y)), k = Math.min(nz - 1, Math.floor(z)), u = x - i, v = y - j, w = z - k, q = at(i, j, k), r = q + Y * X;
    return ((D[q] * (1 - u) + D[q + 1] * u) * (1 - v) + (D[q + X] * (1 - u) + D[q + X + 1] * u) * v) * (1 - w) + ((D[r] * (1 - u) + D[r + 1] * u) * (1 - v) + (D[r + X] * (1 - u) + D[r + X + 1] * u) * v) * w;
  };
  for (let v = 0; v < n; v++) {
    const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2], gx = (x - lo[0]) / cell, gy = (y - lo[1]) / cell, gz = (z - lo[2]) / cell, h = 0.55;
    let a = 0, b = 0, c = 0, l = 1; if (gx > 1 && gy > 1 && gz > 1 && gx < nx - 1 && gy < ny - 1 && gz < nz - 1) { a = val(gx + h, gy, gz) - val(gx - h, gy, gz); b = val(gx, gy + h, gz) - val(gx, gy - h, gz); c = val(gx, gy, gz + h) - val(gx, gy, gz - h); l = Math.hypot(a, b, c) || 1; } else b = 1;
    a /= l; b /= l; c /= l; nor[v * 3] = a; nor[v * 3 + 1] = b; nor[v * 3 + 2] = c;
    let o = 0; for (const r of [7, 18]) o += Math.max(0, r - bodyAt(x + a * r, y + b * r + r * 0.3, z + c * r)) / r; ao[v] = Math.max(0.24, 1 - o * 0.5);
    let s = 1; for (let t = 16; t < 150; t *= 1.5) s = Math.min(s, (bodyAt(x + a * 7 + SUN[0] * t, y + b * 7 + SUN[1] * t, z + c * 7 + SUN[2] * t) + 3) / (t * 0.11)); sun[v] = Math.min(1, Math.max(0, s)); if (v % 250 === 0) yield;
  }
  return { pos: new Float32Array(pos), nor, ao, sun, index, n };
}
/** How likely a tree stands here on the rock; `up` is how far the ground there looks up. */
export function treeShare(s: number, y: number, f: number, up: number): number {
  if (y < -14 || up < 0.12) return 0; const b = breast(s, y, f), head = ss(196, 212, y), beak = ss(54, 64, f) * head, face = head * ss(14, 34, f) * ss(276, 262, y), feet = ss(100, 116, f) * ss(40, 20, y);
  return ss(0.12, 0.5, up) * (1 - b * (1 - 0.85 * ss(0.4, 0.66, up))) * (1 - beak) * (1 - face) * (Math.abs(s - fallAt(y)) < 7 && f > 0 && y < 170 ? 0 : 1) * (1 - 0.6 * feet);
}
/** How much of a kind of ground there is, 0..1, instead of `v`: no snow in the south, forest right up to the walls. */
export function kindAt(name: string, x: number, z: number, v: number): number {
  if (name === 'snow') return 0;
  if (x < HILLS.x0 || x > HILLS.x1 || z < HILLS.z0 || z > HILLS.z1) return v;
  const [s, f] = toLocal(x, z), r = Math.hypot(s, f), foot = 1 - ss(190, 270, r), pool = ss(2.2, 1.3, Math.hypot(s - POOL.s, f - POOL.f) / POOL.r);
  if (name === 'forest') return Math.max(v, Math.max(foot, 0.92 * ss(18, 34, landAt(x, z, 40)))) * (1 - pool);
  if (name === 'rock') return Math.max(v * 0.4, 0.5 * (1 - ss(120, 175, r)), pool * 0.8);
  if (name === 'pines') return v * 0.25 + 0.3 * foot * ss(0.4, 0.6, n3(x / 40, 5, z / 40));
  if (name === 'larch') return 0;
  return v;
}
