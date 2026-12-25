/** Works out where the farms, bridges, buffalo and straw stacks of the open country go. Not in the game: dev/countryside.ts writes its answer into data.ts, and a test compares them. */
import { heightAt } from '../../core/ground.ts';
import { hash2, rng, vnoise } from '../../core/noise.ts';
import { SEA_Y } from '../../core/town.ts';
import { BANK, C, CANAL_W, ROW, S, TRACK, TRACK_W, plotAt } from '../fields.ts';
import { amount } from '../grid.ts';
import { canalAt } from '../height.ts';
import { ROADS, along, districtAt, roadAt, siteAt } from '../plan.ts';
import { YARD, middle, spot, type Farm, type Thing } from './place.ts';

const LONELY = new Set(['rice', 'delta', 'lake', 'mangrove', 'waddle', 'sprout', 'fishing', 'terrace']);
/** Every farm of the island. */
export function layFarms(): Farm[] {
  const list: Farm[] = [], at = new Map<string, [number, number][]>(), key = (x: number, z: number) => `${Math.floor(x / 64)},${Math.floor(z / 64)}`;
  ROADS.forEach((r, n) => {
    if (!LONELY.has(r.id)) return;
    for (const side of [1, -1] as const) for (let s = 40, i = 0; s < r.length - 40; s += YARD.w + 1.5, i++) {
      const R = rng(n * 5003 + i * 2 + (side > 0 ? 1 : 0)), a = R(), b = R(), c = R(), crowd = vnoise(s * 0.0085 + n * 31 + side * 7, n * 3.7); if (a > (crowd - 0.34) * 2.4) continue;
      const p = along(r, s, 0), off = p.half + 2.6, back = side > 0 ? 1 : -1, x = p.x - p.dz * off * back, z = p.z + p.dx * off * back, rot = Math.atan2(p.dz * back, -p.dx * back);
      const f: Farm = { x, y: 0, z, rot, kind: b < 0.42 ? 'tile' : b < 0.8 ? 'tin' : 'leaf', seed: Math.floor(c * 9973), road: r.id };
      if (!fits(f)) continue; const [mx, mz] = middle(f); let near = false; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of at.get(key(mx + i * 64, mz + j * 64)) ?? []) if (Math.hypot(q[0] - mx, q[1] - mz) < YARD.w) near = true; if (near) continue;
      const k = key(mx, mz), l = at.get(k); if (l) l.push([mx, mz]); else at.set(k, [[mx, mz]]); list.push(f);
    }
  });
  return list;
}
/** Dry, level and open ground, away from towns, water and other roads? Sets the height of the yard. */
function fits(f: Farm): boolean {
  let lo = 1e9, hi = -1e9, sum = 0;
  for (const u of [-12, 0, 12]) for (const v of [-1, -11, -21, -30]) {
    const [x, z] = spot(f, u, v); if (districtAt(x, z, 14) || siteAt(x, z, 14) || (Math.abs(x) < 95 && z < -30 && z > -230)) return false;
    if (amount('forest', x, z) > 0.55 || amount('sand', x, z) > 0.4 || amount('rock', x, z) > 0.15 || amount('snow', x, z) > 0.1 || amount('red', x, z) > 0.3 || amount('terr', x, z) > 0.3 || amount('tea', x, z) > 0.3) return false;
    if (v < -3 && roadAt(x, z, 1.5)) return false; const y = heightAt(x, z); if (y < SEA_Y + 0.45) return false; lo = Math.min(lo, y); hi = Math.max(hi, y); sum += y;
  }
  f.y = Math.max(sum / 12, hi - 0.12); return hi - lo < 1.5;
}

/** What stands out in the fields: plank bridges over the canals where a bank between two plots begins, buffalo on the tracks, straw stacks beside them. */
export function layThings(farms: readonly Farm[]): Thing[] {
  const o: Thing[] = [], W = (u: number, v: number): [number, number] => [u * C - v * S, u * S + v * C], clear = (x: number, z: number, r: number) => amount('farm', x, z) > 0.6 && !roadAt(x, z, r) && !districtAt(x, z, r) && !siteAt(x, z, r) && !farms.some(f => { const m = middle(f); return Math.hypot(m[0] - x, m[1] - z) < 21 + r; }) && !o.some(q => Math.hypot(q.x - x, q.z - z) < r + 5), rot = Math.atan2(-S, C);
  for (let row = -200; row < 200; row++) { if (((row % TRACK) + TRACK) % TRACK) continue; const v = row * ROW, w = 34 + 34 * hash2(row, 71), off = 60 * hash2(row, 13); let last = -1e9;
    for (let col = -80; col < 80; col++) {
      const u = col * w - off, R = rng(((row + 300) * 1009 + col + 300) >>> 0), a = R(), b = R(), c = R(), [x, z] = W(u, v + TRACK_W + CANAL_W / 2);
      if (u - last > 75 && a < 0.8 && clear(x, z, 6) && [-2.5, 0, 2.5].every(d => canalAt(...W(u + d, v + TRACK_W + CANAL_W / 2)) > 0.95)) { const l = heightAt(...W(u, v + TRACK_W - 0.5)), r = heightAt(...W(u, v + TRACK_W + CANAL_W + 0.4)); if (Math.abs(l - r) < 0.35) { o.push({ kind: 'bridge', x, y: Math.max(l, r), z, rot, seed: Math.floor(a * 997) }); last = u; } }
      const h = u + w * (0.3 + 0.4 * b), p = W(h, v + 0.95); if (b < 0.36 && plotAt(...p).track && clear(...p, 6)) o.push({ kind: b < 0.24 ? 'grazing' : 'standing', x: p[0], y: heightAt(...p), z: p[1], rot: rot + (c < 0.5 ? 0 : Math.PI) + (b - 0.18) * 1.4, seed: Math.floor(c * 997) });
      const s = W(u + w * 0.62, v - BANK - 2.1); if (c < 0.3 && clear(...s, 5)) o.push({ kind: 'stack', x: s[0], y: heightAt(...s) - 0.05, z: s[1], rot: c * 20, seed: Math.floor(b * 997) });
    } }
  return o;
}
