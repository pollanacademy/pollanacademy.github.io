/** Works out where people stop beside the open roads, so that no drive is empty for long. Not in the game: dev/stops.ts writes its answer into stopdata.ts, and a test compares them. */
import { heightAt } from '../core/ground.ts';
import { hash2 } from '../core/noise.ts';
import { SEA_Y } from '../core/town.ts';
import { farms, middle } from './country/place.ts';
import { amount } from './grid.ts';
import { streamGap } from './height.ts';
import { PLACES, READY, ROADS, along, districtAt, onBridge, roadAt, siteAt, settledAt, type Road } from './plan.ts';
import { KINDS, SIZE, type Kind, type Stop } from './stops.ts';

/** Metres between two things worth a look: ten seconds or so on a scooter. */
const EVERY = 165;
const FIELD: readonly Kind[] = ['rest', 'fruit', 'bus', 'repair', 'rest', 'charge', 'view', 'repair', 'fruit'], WILD: readonly Kind[] = ['view', 'rest', 'fruit', 'view', 'bus', 'rest', 'charge'];
const near = (r: Road, s: number): boolean => { const p = along(r, s); return !!settledAt(p.x, p.z, 25) || (Math.abs(p.x) < 120 && p.z < -20 && p.z > -240) || onBridge(r, s, 5) || farms.some(f => { const m = middle(f); return Math.hypot(m[0] - p.x, m[1] - p.z) < 42; }) || PLACES.some(q => q.kind === 'spot' && READY.has(q.id) && Math.hypot(q.x - p.x, q.z - p.z) < 60); };
export function layStops(): Stop[] {
  const o: Stop[] = []; ROADS.forEach((r, n) => {
    let last = 0, turn = 0; for (let s = 20; s < r.length - 20; s += 5) {
      if (near(r, s) || o.some(q => { const p = along(r, s); return Math.hypot(q.x - p.x, q.z - p.z) < 60; })) { last = s; continue; } if (s - last < EVERY) continue;
      const p = along(r, s), wild = amount('forest', p.x, p.z) > 0.5 || p.y > 45, list = wild ? WILD : FIELD; let done = false;
      for (let k = 0; k < 3 && !done; k++) for (const side of hash2(n, Math.round(s)) < 0.5 ? [1, -1] : [-1, 1]) { const f = place(r, s, side as 1 | -1, list[(turn + k + Math.floor(hash2(n, 77) * 8)) % list.length]); if (!f) continue; o.push(f); turn++; last = s; done = true; break; }
    }
  });
  return o;
}
/** Ground of a place that is finished, or of the city, which is being built. Where nobody builds yet the road is open country. */
const taken = (x: number, z: number) => [districtAt(x, z, 14), siteAt(x, z, 14)].some(l => l && (READY.has(l.id) || l.id === 'city' || l.id === 'core'));
/** Level and open ground there, away from other roads, towns and water? */
function place(r: Road, s: number, side: 1 | -1, kind: Kind): Stop | undefined {
  const p = along(r, s), [w, d] = SIZE[kind], off = p.half + 1.5, x = p.x - p.dz * off * side, z = p.z + p.dx * off * side, rot = Math.atan2(p.dz * side, -p.dx * side), si = Math.sin(rot), co = Math.cos(rot);
  const q = along(r, Math.max(0, s - 14)), e = along(r, Math.min(r.length, s + 14)); if (Math.abs(q.dx * e.dz - q.dz * e.dx) > (w < 7 ? 0.42 : 0.2)) return; // not in a bend
  let hi = -1e9, lo = 1e9, front = 1e9; for (const u of [-w / 2 - 0.8, -w / 4, 0, w / 4, w / 2 + 0.8]) for (const v of [0.3, -d * 0.33, -d * 0.66, -d - 1]) {
    const X = x + u * co + v * si, Z = z - u * si + v * co, y = heightAt(X, Z); if (taken(X, Z) || (v < 0 && roadAt(X, Z, 0.8)) || streamGap(X, Z) < 1.5 || farms.some(f => { const m = middle(f); return Math.hypot(m[0] - X, m[1] - Z) < 22; })) return;
    if (y < SEA_Y + 0.6 || amount('rock', X, Z) > 0.5 || amount('snow', X, Z) > 0.3 || amount('terr', X, Z) > 0.4) return; hi = Math.max(hi, y); lo = Math.min(lo, y); if (v > 0) front = Math.min(front, y);
  }
  if (hi - lo > 1.9 || hi + 0.05 - front > 0.36) return; return { kind, x: +x.toFixed(2), y: +(hi + 0.05).toFixed(2), z: +z.toFixed(2), rot: +rot.toFixed(3) };
}
export const rowOf = (s: Stop): number[] => [KINDS.indexOf(s.kind), s.x, s.y, s.z, s.rot];
