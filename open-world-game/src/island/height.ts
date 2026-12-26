import { fbm, vnoise } from '../core/noise.ts';
import { SEA_Y } from '../core/town.ts';
import { bayHeight } from '../core/ground.ts';
import { plotAt } from './fields.ts';
import { amount, clay } from './grid.ts';
import { dune } from '../shores/dune.ts';
import { DISTRICTS, RIVERS, SITES, VERGE, eachRoad, type Level } from './plan.ts';

const ss = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** 1 where the ground is the town's own, to the centimetre as it always was; 0 where the island has its own. */
export function townShare(x: number, z: number): number { const d = Math.max(Math.abs(x) - 77, z > -56.4 ? z + 56.4 : 0, z < -212 ? (-212 - z) * 0.5 : 0); return 1 - ss(0, 46, d); }

/** The bare land: no roads on it yet. */
export function wildAt(x: number, z: number): number {
  let h = clay(x, z); const dry = h - SEA_Y;
  if (dry > 0.25) {
    const calm = amount('flat', x, z), rock = amount('rock', x, z), up = ss(0.3, 3, dry) * (1 - calm);
    if (up > 0) h += up * ((fbm(x * 0.045 + 3, z * 0.045 + 8, 2) - 0.5) * 1.3 + (vnoise(x * 0.22, z * 0.22) - 0.5) * 0.16);
    if (rock > 0.02) { // ribs and ledges
      const r = 1 - Math.abs(fbm(x * 0.06 + 11, z * 0.06 + 5, 3) * 2 - 1), c = vnoise(x * 0.31 + 7, z * 0.31);
      h += rock * ((r - 0.75) * 7 + (c - 0.5) * 1.1);
    }
  }
  return h;
}
// Level ground is level to the centimetre: the last small waves are taken out inside every district and site, fading over 24 m round it.
// Water and its banks inside a district stay as they are, and a road that has to climb to a bridge does too.
const LEVELS = [...DISTRICTS, ...SITES].map((l: Level) => { const a = l.angle * Math.PI / 180; return { l, c: Math.cos(a), s: Math.sin(a), r: Math.hypot(l.hx, l.hz) + 24 }; });
let flatness = 0;
function levelled(x: number, z: number, h: number): number {
  flatness = 0;
  const dry = ss(0.4, 1.5, h - SEA_Y); if (dry <= 0) return h; let y = 0, w = 0, top = 0;
  for (const q of LEVELS) {
    const p = x - q.l.x, o = z - q.l.z; if (p * p + o * o > q.r * q.r) continue;
    const e = Math.hypot(Math.max(0, Math.abs(p * q.c + o * q.s) - q.l.hx), Math.max(0, Math.abs(o * q.c - p * q.s) - q.l.hz)); if (e >= 24) continue;
    const k = 1 - ss(0, 24, e), f = k / (0.001 + e * e); y += q.l.y * f; w += f; top = Math.max(top, k);
  }
  flatness = top; return w > 0 ? h + (y / w - h) * top * Math.min(1, dry * (q01(h, y / w))) : h;
}
/** A bank that is far below the level is a bank, not a wave to flatten. */
const q01 = (h: number, y: number) => 1 - ss(0.35, 0.8, (y - h) / Math.max(1, y - SEA_Y));
/** Depth of the canals in the rice plain. */
export const CANAL = 0.6;
let roadGap = 99;
/** How much of a canal is here, 0..1: 1 on its bed. They run beside the wide tracks and end before roads, towns, sites and the sea. */
export function canalAt(x: number, z: number): number {
  const farm = amount('farm', x, z); if (farm < 0.55) return 0; const p = plotAt(x, z); if (p.canal <= 0) return 0;
  roadGap = 99; eachRoad(x, z, (r, i, _u, d) => { roadGap = Math.min(roadGap, d - r.half[i]); });
  return cut(farm, p.canal, roadGap, levelGap(x, z)) * ss(0.75, 1.15, clay(x, z) - SEA_Y);
}
const cut = (farm: number, bank: number, road: number, level: number) => ss(0, 1.1, bank) * ss(0.55, 0.8, farm) * ss(4, 9, road) * ss(3, 12, level);
/** Metres to the nearest district or site. */
function levelGap(x: number, z: number): number { let g = 99; for (const q of LEVELS) { const p = x - q.l.x, o = z - q.l.z; if (p * p + o * o > q.r * q.r) continue; g = Math.min(g, Math.hypot(Math.max(0, Math.abs(p * q.c + o * q.s) - q.l.hx), Math.max(0, Math.abs(o * q.c - p * q.s) - q.l.hz))); } return g; }
// The two streams that come down from the mountain are too narrow for the baked map: their beds are cut here. Their water follows the land and only ever falls.
interface Bit { ax: number; az: number; dx: number; dz: number; ll: number; ya: number; yb: number; ha: number; hb: number }
let bits: Map<number, Bit[]> | undefined; const CELL = 32, NEAR = 26, cellOf = (x: number, z: number) => Math.floor(x / CELL) * 4096 + Math.floor(z / CELL);
function beds(): Map<number, Bit[]> {
  const m = new Map<number, Bit[]>(), flat = (x: number, z: number) => levelled(x, z, wildAt(x, z));
  for (const r of RIVERS) if (r.falls) {
    let y = r.y[0]; for (const o of RIVERS) { if (o === r) break; if (o.falls) for (let i = 0; i < o.n; i++) if (Math.hypot(o.x[i] - r.x[0], o.z[i] - r.z[0]) < o.half[i] + 4) y = Math.min(y, o.y[i] - 0.03); } // a branch starts just under the water it leaves
    for (let i = 0; i < r.n; i++) {
      const a = Math.max(0, i - 1), b = Math.min(r.n - 1, i + 1), dx = r.x[b] - r.x[a], dz = r.z[b] - r.z[a], l = Math.hypot(dx, dz) || 1, w = r.half[i] * 0.9; let low = 1e9;
      for (const s of [-w, 0, w]) low = Math.min(low, flat(r.x[i] - dz / l * s, r.z[i] + dx / l * s)); const end = Math.max(0, i - (r.n - 13)) / 12;
      y = Math.max(SEA_Y, Math.min(y - 0.004, i < 3 ? y : low - 0.45)); r.y[i] = y + (SEA_Y - y) * end;
    }
    for (let k = 0; k < 2; k++) for (let i = 1; i < r.n - 1; i++) r.y[i] = Math.min(r.y[i], (r.y[i - 1] + r.y[i] * 2 + r.y[i + 1]) / 4); // no steps in the water
    for (let i = 1; i < r.n; i++) r.y[i] = Math.min(r.y[i], r.y[i - 1]);
    for (let i = 0; i + 1 < r.n; i++) {
      const dx = r.x[i + 1] - r.x[i], dz = r.z[i + 1] - r.z[i], q: Bit = { ax: r.x[i], az: r.z[i], dx, dz, ll: dx * dx + dz * dz || 1, ya: r.y[i], yb: r.y[i + 1], ha: r.half[i], hb: r.half[i + 1] };
      for (let a = Math.floor((Math.min(q.ax, q.ax + dx) - NEAR) / CELL); a <= (Math.max(q.ax, q.ax + dx) + NEAR) / CELL; a++) for (let b = Math.floor((Math.min(q.az, q.az + dz) - NEAR) / CELL); b <= (Math.max(q.az, q.az + dz) + NEAR) / CELL; b++) { const k = a * 4096 + b, o = m.get(k); if (o) o.push(q); else m.set(k, [q]); }
    }
  }
  return m;
}
/** Takes the bed of a stream and its banks out of the land. */
function bedded(x: number, z: number, h: number): number {
  bits ??= beds(); const l = bits.get(cellOf(x, z)); if (!l) return h; let best = 1e9, y = 0, w = 0;
  for (const q of l) { const px = x - q.ax, pz = z - q.az, u = Math.min(1, Math.max(0, (px * q.dx + pz * q.dz) / q.ll)), d = Math.hypot(px - q.dx * u, pz - q.dz * u); if (d < best) { best = d; y = q.ya + (q.yb - q.ya) * u; w = q.ha + (q.hb - q.ha) * u; } }
  if (best > NEAR) return h; const e = best - w; if (e < 0) return Math.min(h, y - 0.12 - 0.6 * (1 - (best / w) ** 2)); // bed
  const bank = y - 0.12 + e * 0.5 + e * e * 0.045; return bank < h ? bank + (h - bank) * ss(NEAR * 0.55, NEAR, best) : h;
}
/** Metres from the edge of the nearest stream's water, below 0 in it; 99 when none is near. */
export function streamGap(x: number, z: number): number {
  bits ??= beds(); let g = 99; for (const q of bits.get(cellOf(x, z)) ?? []) { const px = x - q.ax, pz = z - q.az, u = Math.min(1, Math.max(0, (px * q.dx + pz * q.dz) / q.ll)); g = Math.min(g, Math.hypot(px - q.dx * u, pz - q.dz * u) - q.ha - (q.hb - q.ha) * u); }
  return g;
}
/** Fits the water of the streams to the land; whoever draws them calls this first. */
export function fitStreams(): void { bits ??= beds(); }
let roadY = 0, roadW = 0, side = 0, deck = 0, under = 0;
/** Height of the ground of the island. Roads lie in it: level across, with the land running up to them on both sides. */
export function islandHeight(x: number, z: number): number {
  const t = townShare(x, z); let h = t < 1 ? wildAt(x, z) : 0;
  if (t < 1) h = bedded(x, z, levelled(x, z, h)) + dune(x, z);
  if (t > 0) h = h * (1 - t) + bayHeight(x, z) * t;
  if (Math.abs(x) < 69.2 && z < -57.6 && z > -210) return h; // streets of the town
  roadY = roadW = side = under = 0; const wide = 13 - 9 * (t < 1 ? flatness : 0); // on level ground a road takes only a narrow strip
  eachRoad(x, z, (r, i, u, d) => {
    const s = r.s[i] + (r.s[i + 1] - r.s[i]) * u, e = Math.max(0, d - r.half[i] - VERGE); if (e > wide) return;
    const y = r.y[i] + (r.y[i + 1] - r.y[i]) * u; let k = 1 - ss(0, wide, e);
    for (const b of r.bridges) { // no ground right under a bridge
      const off = Math.min(ss(b[0] - 1, b[0] + 5, s), ss(b[1] + 1, b[1] - 5, s)); if (off <= 0) continue;
      const c = (1 - ss(0, 6, e)) * off; if (c > under) { under = c; deck = y - 0.7; } k *= 1 - off;
    }
    if (k <= 0) return;
    const w = k / (0.05 + e * e); roadY += y * w; roadW += w; side = Math.max(side, k);
  });
  if (under > 0) h -= Math.max(0, h - deck) * under;
  if (roadW > 0) { if (Math.abs(x) < 78 && z < -57 && z > -210) side *= ss(69.2, 72, Math.abs(x)); h = h * (1 - side) + roadY / roadW * side; }
  const k = canalAt(x, z); if (k > 0) h -= CANAL * k;
  return h;
}
