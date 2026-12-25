/** Works out where the farms, bridges, buffalo and straw stacks of the open country go. Not in the game: dev/countryside.ts writes its answer into data.ts, and a test compares them. */
import { heightAt } from '../../core/ground.ts';
import { hash2, rng, vnoise } from '../../core/noise.ts';
import { SEA_Y } from '../../core/town.ts';
import { BANK, C, CANAL_W, ROW, S, TRACK, TRACK_W, plotAt } from '../fields.ts';
import { amount } from '../grid.ts';
import { CANAL, canalAt } from '../height.ts';
import { ROADS, along, districtAt, roadAt, siteAt } from '../plan.ts';
import { LOW } from './water.ts';
import { YARD, middle, spot, type Farm, type Thing } from './place.ts';

const kindOf = (b: number): Farm['kind'] => (b < 0.38 ? 'tile' : b < 0.72 ? 'tin' : b < 0.78 ? 'leaf' : b < 0.92 ? 'tube' : 'shop');
/** From the pattern of the fields, along and across the rows, to the map. */
const W = (u: number, v: number): [number, number] => [u * C - v * S, u * S + v * C];
const LONELY = new Set(['rice', 'delta', 'lake', 'mangrove', 'waddle', 'sprout', 'fishing', 'terrace']);
/** Every farm of the island. */
export function layFarms(): Farm[] {
  const list: Farm[] = [], at = new Map<string, [number, number][]>(), key = (x: number, z: number) => `${Math.floor(x / 64)},${Math.floor(z / 64)}`;
  ROADS.forEach((r, n) => {
    if (!LONELY.has(r.id)) return;
    for (const side of [1, -1] as const) for (let s = 40, i = 0; s < r.length - 40; s += YARD.w + 1.5, i++) {
      const R = rng(n * 5003 + i * 2 + (side > 0 ? 1 : 0)), a = R(), b = R(), c = R(), crowd = vnoise(s * 0.0085 + n * 31 + side * 7, n * 3.7); if (a > (crowd - 0.34) * 2.4) continue;
      const p = along(r, s, 0), off = p.half + 2.6, back = side > 0 ? 1 : -1, x = p.x - p.dz * off * back, z = p.z + p.dx * off * back, rot = Math.atan2(p.dz * back, -p.dx * back);
      const f: Farm = { x, y: 0, z, rot, kind: kindOf(b), seed: Math.floor(c * 9973), road: r.id };
      if (!fits(f)) continue; const [mx, mz] = middle(f); let near = false; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of at.get(key(mx + i * 64, mz + j * 64)) ?? []) if (Math.hypot(q[0] - mx, q[1] - mz) < YARD.w) near = true; if (near) continue;
      const k = key(mx, mz), l = at.get(k); if (l) l.push([mx, mz]); else at.set(k, [[mx, mz]]); list.push(f);
    }
  });
  // hamlets on the lanes beside the canals, all looking over the water
  for (let row = -200; row < 200; row += TRACK) for (let u = -1900 + ((row * 7) % 26), i = 0; u < 1200; u += YARD.w + 2.2, i++) {
    const v = row * ROW, crowd = vnoise(u * 0.0062 + row * 3.1, row * 1.7), R = rng(((row + 300) * 2003 + i) >>> 0), a = R(), b = R(), c = R(); if (a > (crowd - 0.52) * 4) continue;
    if (![-11, 0, 11].every(d => canalAt(...W(u + d, v + TRACK_W + CANAL_W / 2)) > 0.6)) continue; const [x, z] = W(u, v - 1.8), f: Farm = { x, y: 0, z, rot: Math.atan2(-S, C), kind: kindOf(b), seed: Math.floor(c * 9973), road: 'lane' };
    if (!fits(f)) continue; const m = middle(f); if (!list.some(g => { const n = middle(g); return Math.hypot(n[0] - m[0], n[1] - m[1]) < YARD.w + (g.road === 'lane' ? 0 : 9); })) list.push(f);
  }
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
  f.y = hi + 0.12; return hi - lo < 1.5;
}

/** What stands out in the fields: plank bridges over the canals where a bank between two plots begins, buffalo on the tracks, straw stacks beside them. */
export function layThings(farms: readonly Farm[]): Thing[] {
  const o: Thing[] = []; for (const f of farms) { // trees of the yards, and the line that brings the power
    const R = rng(f.seed + 11), put = (kind: Thing['kind'], u: number, v: number, dy = 0) => { const [x, z] = spot(f, u, v); o.push({ kind, x, y: f.y + dy, z, rot: kind === 'pole' || kind === 'lastPole' ? f.rot : R() * 6.28, seed: Math.floor(R() * 997) }); };
    put('coconut', 11.2, -3 - R() * 3); put('coconut', -11.2, -20 - R() * 4); if (R() < 0.6) put('coconut', 11.4, -13.6); put('mango', -9.4, -15.8 + (f.kind === 'tube' || f.kind === 'shop' ? 0 : -7.4)); if (f.kind === 'tube' || f.kind === 'shop') put('mango', -8.6, -22);
    if (f.road !== 'lane') continue; const next = farms.some(g => { const [a, b] = spot(f, YARD.w + 2.2, 0); return g.road === 'lane' && Math.hypot(g.x - a, g.z - b) < 3; }), left = farms.some(g => { const [a, b] = spot(f, -YARD.w - 2.2, 0); return g.road === 'lane' && Math.hypot(g.x - a, g.z - b) < 3; });
    const at = (kind: Thing['kind'], u: number) => { const [x, z] = spot(f, u, 1.15); o.push({ kind, x, y: heightAt(x, z), z, rot: f.rot, seed: 0 }); }; if (!left) at('pole', -13.6); at(next ? 'pole' : 'lastPole', 13.6);
    if (R() < 0.4 || !left) { const V = 1.8 + TRACK_W + CANAL_W / 2, [x, z] = spot(f, -6, V); if (canalAt(x, z) > 0.95) o.push({ kind: 'slab', x, y: Math.max(heightAt(...spot(f, -6, V - CANAL_W / 2 - 0.4)), heightAt(...spot(f, -6, V + CANAL_W / 2 + 0.4))), z, rot: f.rot, seed: 0 }); }
  }
  const wet = (u: number, v: number) => { const [x, z] = W(u, v); return heightAt(x, z) + CANAL * canalAt(x, z) - LOW; }, full = (u: number, v: number) => canalAt(...W(u, v)) > 0.95, clear = (x: number, z: number, r: number) => amount('farm', x, z) > 0.6 && !roadAt(x, z, r) && !districtAt(x, z, r) && !siteAt(x, z, r) && !farms.some(f => { const m = middle(f); return Math.hypot(m[0] - x, m[1] - z) < 21 + r; }) && !o.some(q => Math.hypot(q.x - x, q.z - z) < r + 5), rot = Math.atan2(-S, C);
  for (let row = -200; row < 200; row++) { if (((row % TRACK) + TRACK) % TRACK) continue; const v = row * ROW, w = 34 + 34 * hash2(row, 71), off = 60 * hash2(row, 13); let last = -1e9;
    for (let col = -80; col < 80; col++) {
      const u = col * w - off, R = rng(((row + 300) * 1009 + col + 300) >>> 0), a = R(), b = R(), c = R(), [x, z] = W(u, v + TRACK_W + CANAL_W / 2);
      if (u - last > 75 && a < 0.8 && clear(x, z, 6) && [-2.5, 0, 2.5].every(d => canalAt(...W(u + d, v + TRACK_W + CANAL_W / 2)) > 0.95)) { const l = heightAt(...W(u, v + TRACK_W - 0.5)), r = heightAt(...W(u, v + TRACK_W + CANAL_W + 0.4)); if (Math.abs(l - r) < 0.35) { o.push({ kind: 'bridge', x, y: Math.max(l, r), z, rot, seed: Math.floor(a * 997) }); last = u; } }
      const mid = v + TRACK_W + CANAL_W / 2;
      for (let q = u + 5; q < u + w - 5; q += 9) { const k = R(), n = R(), at = (V: number) => W(q, V), free = (X: number, Z: number) => !o.some(t => Math.hypot(t.x - X, t.z - Z) < (t.kind === 'slab' ? 6.5 : t.kind === 'coconut' ? 2 : 5.5)); if (!full(q - 3, mid) || !full(q + 3, mid)) continue;
        const near = farms.some(f => f.road === 'lane' && Math.hypot(f.x - at(mid)[0], f.z - at(mid)[1]) < 15); if (k < (near ? 0.16 : 0.05)) { const [X, Z] = at(mid - 0.3); if (free(X, Z)) o.push({ kind: 'sampan', x: X, y: wet(q, mid) - 0.12, z: Z, rot: rot + (n < 0.5 ? 0 : Math.PI) + (n - 0.5) * 0.1, seed: Math.floor(n * 997) }); }
        if (n > 0.62) { const [X, Z] = at(v + TRACK_W + CANAL_W - 0.35); if (free(X, Z)) o.push({ kind: 'nipa', x: X, y: wet(q, mid) - 0.3, z: Z, rot: rot + k * 0.4, seed: Math.floor(k * 997) }); } }
      const h = u + w * (0.3 + 0.4 * b), p = W(h, v + 0.95); if (b < 0.36 && plotAt(...p).track && clear(...p, 6)) o.push({ kind: b < 0.24 ? 'grazing' : 'standing', x: p[0], y: heightAt(...p), z: p[1], rot: rot + (c < 0.5 ? 0 : Math.PI) + (b - 0.18) * 1.4, seed: Math.floor(c * 997) });
      const d = W(u + w * (0.35 + 0.3 * a), v + ROW * 0.6), dp = plotAt(...d); if (dp.crop === 'flooded' && dp.edge > 3 && clear(...d, 5)) o.push({ kind: 'ducks', x: d[0], y: heightAt(...d) + 0.05, z: d[1], rot: a * 6, seed: Math.floor(a * 997) });
      const s = W(u + w * 0.62, v - BANK - 2.1); if (c < 0.3 && clear(...s, 5)) o.push({ kind: 'stack', x: s[0], y: heightAt(...s) - 0.05, z: s[1], rot: c * 20, seed: Math.floor(b * 997) });
    } }
  return o;
}
