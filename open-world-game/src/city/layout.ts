/**
 * Who stands where in Pollan City. Walks along every side of every street, the avenue first, and puts up a building where one
 * fits; town houses fill what is left. Takes seconds, so the game reads the finished list in lots.ts; `node dev/city.plan.ts`
 * writes that file again after a change here, and a test compares the two.
 */
import { rng } from '../core/noise.ts';
import type { Plot } from '../town/quarter.ts';
import { RAILWAY } from '../island/plan.ts';
import { FOOT, type CityKind } from './blocks.ts';
import type { Lot } from './index.ts';
import { PARK } from './park.ts';
import { beyond, FLOOR, kerb, sides, WALK } from './grid.ts';

type Rect = { x: number; z: number; rot: number; w: number; d: number };
interface Put { c: [number, number][]; x: number; z: number; r: number }
const corners = (o: Rect, grow = 0): [number, number][] => { const s = Math.sin(o.rot), c = Math.cos(o.rot), h = o.w / 2 + grow; return ([[-h, 0], [h, 0], [h, -o.d - grow], [-h, -o.d - grow]] as const).map(([u, v]) => [o.x + u * c + v * s, o.z - u * s + v * c]); };
/** Do two rectangles share ground? */
function meet(a: [number, number][], b: [number, number][]): boolean {
  for (const p of [a, b]) for (let i = 0; i < 2; i++) { const nx = p[i + 1][1] - p[i][1], nz = p[i][0] - p[i + 1][0]; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const q of a) { const t = q[0] * nx + q[1] * nz; a0 = Math.min(a0, t); a1 = Math.max(a1, t); } for (const q of b) { const t = q[0] * nx + q[1] * nz; b0 = Math.min(b0, t); b1 = Math.max(b1, t); } const e = 1e-3 * Math.hypot(nx, nz); if (a1 <= b0 + e || b1 <= a0 + e) return false; } return true;
}
/** On firm building ground: behind the pavement all round, off the railway and the park. */
function firm(o: Rect): boolean {
  const s = Math.sin(o.rot), c = Math.cos(o.rot), nu = Math.max(2, Math.ceil(o.w / 6)), nv = Math.max(2, Math.ceil(o.d / 6));
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { if (i && i < nu && j && j < nv) continue; const u = (i / nu - .5) * o.w, v = -j / nv * o.d, x = o.x + u * c + v * s, z = o.z - u * s + v * c; if (kerb(x, z) > -(WALK - .3) || beyond(x, z) > -10 || (x > PARK.x0 - 4 && x < PARK.x1 + 4 && z > PARK.z0 - 4 && z < PARK.z1 + 4)) return false; for (let k = 0; k + 1 < RAILWAY.length; k++) { const [ax, az] = RAILWAY[k], vx = RAILWAY[k + 1][0] - ax, vz = RAILWAY[k + 1][1] - az, t = Math.min(1, Math.max(0, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz))); if (Math.hypot(x - ax - vx * t, z - az - vz * t) < 4.5) return false; } } return true;
}
export function plan(): { lots: Lot[]; houses: Plot[] } {
  const lots: Lot[] = [], houses: Plot[] = [], cells = new Map<string, Put[]>(), near = (x: number, z: number) => { const o: Put[] = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) o.push(...(cells.get(`${Math.floor(x / 60) + i}:${Math.floor(z / 60) + j}`) ?? [])); return o; };
  const free = (o: Rect, gap: number) => { const c = corners(o, gap), mx = (c[0][0] + c[2][0]) / 2, mz = (c[0][1] + c[2][1]) / 2, r = Math.hypot(o.w, o.d) / 2 + gap; return near(mx, mz).every(p => Math.hypot(p.x - mx, p.z - mz) > p.r + r || !meet(c, p.c)); };
  const put = (o: Rect) => { const c = corners(o), x = (c[0][0] + c[2][0]) / 2, z = (c[0][1] + c[2][1]) / 2, k = `${Math.floor(x / 60)}:${Math.floor(z / 60)}`; cells.set(k, [...(cells.get(k) ?? []), { c, x, z, r: Math.hypot(o.w, o.d) / 2 }]); };
  let n = 0; const all = sides(), y = FLOOR, malls: [number, number][] = [];
  // the landmark first: on the avenue, as near to the middle of the towers as its ground allows
  { let best: { x: number; z: number; rot: number } | undefined, near = 1e9; const { w, d } = FOOT.landmark; for (const side of all.filter(s => s.rank === 0)) for (let s = w / 2; s < side.length - w / 2; s += .5) { const m = side.at(s), q = Math.hypot(m.x - 1066, m.z - 128); if (q < near && firm({ ...m, w, d })) { near = q; best = m; } } if (best) { put({ ...best, w: w + .5, d }); lots.push({ ...best, y, kind: 'landmark', seed: ++n }); } }
  // then what every quarter needs, each near its own place
  for (const [i, [kind, rank, X, Z]] of ([['petrol', 1, 812, 130], ['petrol', 2, 1130, 290], ['clinic', 2, 880, 20], ['bank', 1, 1010, 130], ['bank', 2, 860, 250], ['site', 2, 1110, 20], ['site', 3, 800, -60]] as [CityKind, number, number, number][]).entries()) { const { w, d } = FOOT[kind]; let best: { x: number; z: number; rot: number } | undefined, near = 1e9; for (const side of all.filter(s => s.rank <= rank)) for (let s = w / 2 + 1; s < side.length - w / 2; s += 1) { const m = side.at(s), q = Math.hypot(m.x - X, m.z - Z); if (q < near && firm({ ...m, w: w + .5, d }) && free({ ...m, w: w + .5, d }, 0)) { near = q; best = m; } } if (best) { put({ ...best, w: w + .5, d }); lots.push({ ...best, y, kind, seed: 900 + i }); } }
  all.forEach((side, si) => {
    const r = rng(si * 97 + 11); let s = 2, last: CityKind | '' = '', run = 0; const quota = side.rank === 0 ? 1 : side.rank === 1 ? .9 : side.rank === 2 ? .62 : .3;
    while (s < side.length - 2) {
      const p = side.at(s), high = Math.max(0, 1 - Math.hypot(p.x - 1085, p.z - 130) / 260); if (kerb(p.x, p.z) > -WALK + .3 || beyond(p.x, p.z) > 0) { s += 1; continue; }
      const want: [CityKind, number][] = [['office', high ** 2 * (side.rank < 2 ? 9 : 2.2)], ['hotel', side.rank < 2 ? 1.1 + high * 1.6 : .45 + high * .6], ['chung cư', 1.05 - high * .8], ['shop block', .95], ['khu tập thể', side.rank < 2 ? 0 : .6 * (1 - high) ** 1.5], ['mall', side.rank < 2 ? 3 : .5]]; let done = false;
      if (run <= 0 && r() < quota) {
        const list = want.filter(([k, v]) => v > 0 && !(k === last && k !== 'shop block')).map(([k, v]) => [k, v * (.4 + r())] as const).sort((a, b) => b[1] - a[1]);
        for (const [k] of list) { const { w, d } = FOOT[k], m = side.at(s + w / 2 + .3), o = { ...m, w: w + .5, d }; if (k === 'mall' && malls.some(q => Math.hypot(q[0] - m.x, q[1] - m.z) < 240)) continue; if (s + w > side.length || !firm(o) || !free(o, 0)) continue; put(o); if (k === 'mall') malls.push([m.x, m.z]); lots.push({ x: m.x, y, z: m.z, rot: m.rot, kind: k, seed: ++n }); s += w + .6; last = k; done = true; run = side.rank < 2 ? 0 : r() < .5 ? 0 : 3 + Math.floor(r() * 7); break; }
      }
      if (done) continue; const w = Math.round((3.4 + r() * 1.2) * 10) / 10, m = side.at(s + w / 2), o = { ...m, w, d: 12 }; if (firm(o) && free(o, -.01)) { put(o); houses.push({ x: m.x, y, z: m.z, rot: m.rot, w, kind: 'nhà ống', seed: ++n, walk: 0 }); s += w; run--; last = ''; } else s += .5;
    }
  });
  return { lots, houses };
}
