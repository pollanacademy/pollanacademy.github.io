import { fbm, vnoise } from '../core/noise.ts';
import { SEA_Y } from '../core/town.ts';
import { bayHeight } from '../core/ground.ts';
import { plotAt } from './fields.ts';
import { amount, clay } from './grid.ts';
import { DISTRICTS, SITES, VERGE, eachRoad, type Level } from './plan.ts';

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
let roadY = 0, roadW = 0, side = 0, deck = 0, under = 0;
/** Height of the ground of the island. Roads lie in it: level across, with the land running up to them on both sides. */
export function islandHeight(x: number, z: number): number {
  const t = townShare(x, z); let h = t < 1 ? wildAt(x, z) : 0;
  if (t < 1) h = levelled(x, z, h);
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
