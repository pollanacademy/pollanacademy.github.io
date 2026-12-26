/** What stands on the pavements of Pollan City and where: trees in rows, lamps, poles with their cables, lights, stops, bikes. Data only, the same every time. */
import type { Collider } from '../core/collide.ts';
import { rng } from '../core/noise.ts';
import { asphalt, beyond, CROSSINGS, HALF_STREET, kerb, KERB, lift, onRoads, sides, WALK } from './grid.ts';
import type { Lot } from './index.ts';
import { PARK } from './park.ts';
import type { Spot } from './library.ts';
import type { Post } from './street.ts';

/** Half the way in that stays open before these. */
const SERVES: Partial<Record<Lot['kind'], number>> = { petrol: 16, clinic: 11, bank: 4, site: 7 }, SPAN = 30, STEP = 10.5, STOPS = 5;
export interface Bike { x: number; z: number; rot: number; /** of the delivery service */ box?: true }
export interface Street { spots: Spot[]; posts: Post[]; bikes: Bike[]; solid: Collider[] }
/** Heights of the pavement here. */
const floor = (x: number, z: number) => { const r = onRoads(x, z); return asphalt(r) + (kerb(x, z) < 0 ? lift(r) : 0); };
export function* furnishing(lots: readonly Lot[]): Generator<void, Street> {
  const o: Street = { spots: [], posts: [], bikes: [], solid: [] }, doors = lots.filter(l => l.kind === 'office' || l.kind === 'hotel' || l.kind === 'mall' || l.kind === 'landmark' || SERVES[l.kind]), taken = new Map<number, [number, number, number][]>(), cell = (x: number, z: number) => Math.floor(x / 8) * 1000 + Math.floor(z / 8), hold = (x: number, z: number, r: number) => { const k = cell(x, z), l = taken.get(k); if (l) l.push([x, z, r]); else taken.set(k, [[x, z, r]]); };
  const free = (x: number, z: number, r: number) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const t of taken.get(cell(x + i * 8, z + j * 8)) ?? []) if (Math.hypot(t[0] - x, t[1] - z) <= t[2] + r) return false; return true; }, put = (id: string, x: number, z: number, rot: number, r: number, s?: Spot['s']) => { o.spots.push({ id, x, y: floor(x, z), z, rot, s }); if (r > 0) hold(x, z, r); }, round = (x: number, z: number, r: number) => o.solid.push({ t: 'c', x, z, r });
  // crossings: lights where the streets are busy, names at every corner
  for (const c of CROSSINGS) {
    const cut = Math.cos(c.rot), slope = Math.abs(Math.tan(c.rot)), arms: [number, number, number, number, 0 | 1][] = []; for (const e of [1, -1]) { arms.push([e * Math.cos(c.rot), e * Math.sin(c.rot), HALF_STREET / cut + slope * c.hz, c.hz, 0]); arms.push([0, e, c.hz / cut + slope * HALF_STREET, HALF_STREET, 1]); }
    if (c.lights) for (const [dx, dz, off, half, axis] of arms) { // the light hangs beyond the crossing, over the right half, for those who drive along (dx, dz)
      for (let q = 4.6; q < 9; q += .6) { const x = c.x + dx * (off + q) - dz * (half + .8), z = c.z + dz * (off + q) + dx * (half + .8), k = kerb(x, z); if (k > -.45 || k < -1.7 || beyond(x, z) > -1 || !free(x, z, .4)) continue; const rot = Math.atan2(-dx, -dz), arm = half > 5 ? 6.4 : 4.6; o.posts.push({ x, y: floor(x, z), z, rot, axis, shift: c.shift, arm }); put('post', x, z, rot, .5); round(x, z, .16); break; }
    }
    for (const [ex, ez] of [[1, 1], [-1, -1]]) { const x = c.x + ex * (HALF_STREET + 2.7), z = c.z + ez * (c.hz / cut + 2.7) + ex * (HALF_STREET + 2.7) * Math.tan(c.rot), k = kerb(x, z); if (k > -.4 || beyond(x, z) > -1 || !free(x, z, .5)) continue; const y = floor(x, z); put('corner', x, z, 0, .5); o.spots.push({ id: `name ${c.a}`, x, y: y + 2.92, z, rot: (ex > 0 ? Math.PI : 0) - c.rot }, { id: `name ${c.b}`, x, y: y + 2.52, z, rot: ez > 0 ? Math.PI / 2 : -Math.PI / 2 }); round(x, z, .07); }
  }
  // the green square: paths between beds, trees all round and a double row in the middle
  for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) { const x = PARK.x0 + 5 + i * (PARK.x1 - PARK.x0 - 10) / 7, z = PARK.z0 + 5 + j * (PARK.z1 - PARK.z0 - 10) / 4, y = floor(x, z); if (j === 2) { if (i % 2) { put('planter', x, z, i % 4 === 1 ? 0 : Math.PI, 2); o.solid.push({ t: 'b', x, z, hx: 1.3, hz: .4, rot: 0 }); } continue; } if ((i === 3 || i === 4) && (j === 1 || j === 3)) continue; o.spots.push({ id: j === 0 || j === 4 ? `dầu ${1 + i % 2}` : `me ${1 + (i + j) % 3}`, x, y, z, rot: i * 1.3 + j }); round(x, z, .3); }
  let stop = 0, n = 0; const at = [0, 0];
  for (const side of sides()) {
    const r = rng(n * 131 + 7), main = side.rank < 2, one = side.id.endsWith('+'); let last: Spot | undefined, i = 0, since = 40; n++; yield;
    const spot = (s: number, off: number) => { const p = side.at(s), x = p.x + Math.sin(p.rot) * off, z = p.z + Math.cos(p.rot) * off; return { x, z, rot: p.rot }; };
    /** Pavement on both sides of this place, the street before it, no crossing near. */
    const good = (s: number, half: number) => { for (const e of half ? [-half, half] : [0]) { const a = spot(s + e, WALK - .8), b = spot(s + e, WALK + 2); const k = kerb(a.x, a.z); if (k > -.5 || k < -1.3 || kerb(b.x, b.z) < .5 || beyond(a.x, a.z) > -2) return false; } const p = spot(s, WALK); return CROSSINGS.every(c => Math.abs(c.x - p.x) > c.hx + 6.5 + half || Math.abs(c.z - p.z) > c.hz + 6.5 + half); };
    const door = (s: number, w: number) => { const p = spot(s, 0); return doors.some(l => { const d = Math.hypot(l.x - p.x, l.z - p.z); return d < (SERVES[l.kind] ?? 5) + w && Math.abs(Math.sin(l.rot - p.rot)) < .3; }); };
    for (let s = 6; s < side.length - 5; s += STEP, i++, since += STEP) {
      const p = spot(s, WALK - .85), tall = main || (side.rank === 2 && n % 3 === 0); if (good(s, 0) && !door(s, .8) && free(p.x, p.z, 1.6)) { put(tall ? `dầu ${1 + (i + n) % 2}` : `me ${1 + (i * 2 + n) % 3}`, p.x, p.z, p.rot + (r() - .5) * .5, .7, (q => beyond(p.x, p.z) > -14 && q[1] % .02 < .012 ? [1.3, 1.3 + q[1] % .02 * 45, 1.3] : q)([.92 + r() * .14, .92 + r() * .16, 0].map((v, k, a) => k ? k > 1 ? a[0] : v : v) as [number, number, number]) /* tall ones along the edge break the even line of the wood outside */); round(p.x, p.z, .3); }
      const m = s + STEP / 2, a = spot(m, WALK - .6), old = !main && (a.x < 930 || Math.abs(a.z - 130) > 190) && Math.hypot(a.x - 1085, a.z - 130) > 170; if (!good(m, 0)) continue;
      const busy = Math.max(0, 1 - Math.hypot(a.x - 1060, a.z - 130) / 330), wide = good(m, 3.6) && !door(m, 3.4) && free(a.x, a.z, 3.6);
      if (main && wide && since > 150 && stop < 8) { const q = spot(m, WALK - 1.75); put(`stop ${stop % STOPS}`, q.x, q.z, q.rot, 3.9); stop++; since = 0; const s1 = Math.sin(q.rot), c1 = Math.cos(q.rot); o.solid.push({ t: 'b', x: q.x - s1 * .62, z: q.z - c1 * .62, hx: 2.3, hz: .08, rot: q.rot }); continue; }
      if (i % 3 === 1 && free(a.x, a.z, .5)) { if (old && one) { const e = spot(m, WALK - .5), now: Spot = { id: 'pole', x: e.x, y: floor(e.x, e.z), z: e.z, rot: e.rot }; o.spots.push(now); hold(e.x, e.z, .5); round(e.x, e.z, .18);
          if (last) { const d = Math.hypot(now.x - last.x, now.z - last.z), ahead = (now.x - last.x) * Math.cos(last.rot) - (now.z - last.z) * Math.sin(last.rot) > 0, f = ahead ? last : now; if (d < 66 && Math.abs(Math.sin(now.rot - last.rot)) < .1) o.spots.push({ id: 'wires', x: f.x, y: f.y, z: f.z, rot: f.rot, s: [d / SPAN, 1, 1] }); } last = now; continue; }
        if (!old) { put('lamp', a.x, a.z, a.rot, .5); round(a.x, a.z, .12); continue; } }
      if (!wide) continue; const u = r();
      if (u < .10 + .24 * busy) { const many = 3 + Math.floor(r() * 4), flip = r() < .2; for (let j = 0; j < many; j++) { const b = spot(m + (j - (many - 1) / 2) * .84 + (r() - .5) * .06, WALK - 1.32 + (r() - .5) * .16); o.bikes.push({ x: b.x, z: b.z, rot: b.rot + (flip ? Math.PI : 0) + (r() - .5) * .16 }); } hold(a.x, a.z, 2.6); }
      else if (u < .72 && busy > .1) { const id = ['planter', 'scooters', 'bins', 'delivery', 'charge', 'planter', 'delivery'][at[0]++ % 7], q = spot(m, id === 'charge' ? WALK - .55 : id === 'scooters' ? WALK - 1.22 : id === 'delivery' ? WALK - 1.0 : WALK - .75), s1 = Math.sin(q.rot), c1 = Math.cos(q.rot); put(id, q.x, q.z, q.rot, 1.9); const leave = (x: number, z: number, turn: number, box?: true) => o.bikes.push({ x: q.x + c1 * x + s1 * z, z: q.z - s1 * x + c1 * z, rot: q.rot + turn, box }); if (id === 'delivery') { leave(-.5, -.1, -.07, true); leave(.5, -.1, .07, true); continue; } if (id === 'scooters') for (const j of [0, 1, 3]) leave(-1.26 + j * .84, .2, .02 * j);
        const [hx, hz, back] = id === 'planter' ? [1.3, .4, 0] : id === 'scooters' ? [1.75, .15, -.95] : id === 'bins' ? [.76, .21, 0] : [.24, .16, 0]; o.solid.push({ t: 'b', x: q.x + s1 * back, z: q.z + c1 * back, hx, hz, rot: q.rot }); }
      else if (u > .9) { const e = spot(m, WALK - .45), id = ['speed', 'parking', 'crossing'][at[1]++ % 3]; put(id, e.x, e.z, e.rot - Math.PI / 2, .4); round(e.x, e.z, .06); }
    }
  }
  return o;
}
export function furnish(lots: readonly Lot[]): Street { const g = furnishing(lots); for (;;) { const r = g.next(); if (r.done) return r.value; } }
