/** Streets of Pollan City on the ground: asphalt, kerbs, paved walks, yards, lane paint and zebra crossings, one square at a time. */
import { L } from '../world/bake.ts';
import type { Kit } from '../world/kit.ts';
import { asphalt, beyond, CITY, CROSSINGS, GROUND, HALF_STREET, kerb, lift, onRoads, STREETS, verge, WALK } from './grid.ts';

type P = [x: number, z: number, kerb: number, beyond: number, road: number, verge: number];
/** The part of a polygon where number `i` of its points is below (or above) `v`. */
function cut(p: P[], i: 2 | 3 | 4 | 5, v: number, below = true): P[] {
  const o: P[] = [], f = (q: P) => below ? q[i] - v : v - q[i]; for (let a = 0; a < p.length; a++) { const q = p[a], n = p[(a + 1) % p.length], fq = f(q), fn = f(n); if (fq <= 0) o.push(q); if ((fq < 0 && fn > 0) || (fq > 0 && fn < 0)) { const t = fq / (fq - fn); o.push(q.map((e, j) => e + (n[j] - e) * t) as P); } } return o;
}
const fan = (k: Kit, p: P[], up: boolean) => { if (p.length < 3) return; const i = p.map(q => k.v(q[0], asphalt(q[4]) + (up ? lift(q[4]) : 0), q[1], 0, 1, 0, q[0], q[1])); for (let j = 1; j + 1 < p.length; j++) k.tri(i[0], i[j], i[j + 1]); };
/** Writes the ground between x0..x1 and z0..z1. The island's roads bring their own asphalt and flagstones. */
export function* ground(k: Kit, x0: number, z0: number, x1: number, z1: number): Generator<void, void> {
  const C = 2, yards: P[][] = [], walk: P[][] = [], street: P[][] = [], edge: [P, P][] = [], at = (x: number, z: number): P => { const r = onRoads(x, z); return [x, z, kerb(x, z), beyond(x, z), r, verge(x, z, r)]; };
  // a cell whose edges are straight needs no smaller ones
  const even = (p: P[], x: number, z: number, s: number) => { for (const [u, v] of [[.5, .5], [.5, 0], [0, .5], [1, .5], [.5, 1], [.25, .75], [.75, .25]]) { const m = at(x + u * s, z + v * s); for (const i of [2, 3, 4, 5] as const) { const q = p[3][i] * (1 - u) * (1 - v) + p[2][i] * u * (1 - v) + p[0][i] * (1 - u) * v + p[1][i] * u * v; if (Math.abs(q - m[i]) > .04) return false; } } return true; };
  const cell = (x: number, z: number, s: number) => {
    const p: P[] = [at(x, z + s), at(x + s, z + s), at(x + s, z), at(x, z)], lo = Math.min(...p.map(q => q[2])), hi = Math.max(...p.map(q => q[2])), b = Math.max(...p.map(q => q[3])), r = Math.max(...p.map(q => q[4])), g = Math.max(...p.map(q => q[5])); if (Math.min(...p.map(q => q[3])) >= 0) return;
    if (s > C && !(b < -s && hi < -WALK - s * .75) && !even(p, x, z, s)) { const h = s / 2; for (const a of [0, h]) for (const c of [0, h]) cell(x + a, z + c, h); return; }
    const w = b > 0 ? cut(p, 3, 0) : p;
    if (lo < 0) { const dry = hi > 0 ? cut(w, 2, 0) : w, land = g > 0 ? cut(dry, 5, 0) : dry, yard = lo < -WALK ? cut(land, 2, -WALK) : [], pave = hi > -WALK ? cut(land, 2, -WALK, false) : []; if (yard.length > 2) yards.push(yard); if (pave.length > 2) walk.push(pave); }
    if (hi > 0) { const e = lo < 0 ? cut(w, 2, 0, false) : w; if (lo < 0) { const q = e.filter(v => Math.abs(v[2]) < 1e-6 && v[5] < .01 && v[4] < 1); if (q.length === 2) edge.push([q[0], q[1]]); } const a = r > .25 ? cut(e, 4, .25) : e; if (a.length > 2) street.push(a); }
  };
  for (let z = z0; z < z1; z += 8) { for (let x = x0; x < x1; x += 8) cell(x, z, 8); yield; }
  k.mat(L.asphalt, 0xffffff, { weather: 1, vary: 0 }); for (const p of street) fan(k, p, false); k.mat(L.deco, 0xc9b9a2, { weather: 3, vary: 0 }); for (const p of walk) fan(k, p, true); k.mat(L.stone, 0xb1ada2, { weather: 4, vary: 0 }); for (const p of yards) fan(k, p, true); yield;
  // kerb stones: a face to the street and a pale top
  k.mat(L.stone, 0xc4c0b4, { weather: 4, vary: 0 }); const W = .26; for (let [a, b] of edge) {
    const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l < 1e-4) continue; let nx = dz / l, nz = -dx / l; if (kerb((a[0] + b[0]) / 2 + nx * .4, (a[1] + b[1]) / 2 + nz * .4) < 0) { nx = -nx; nz = -nz; } if (dx * nz - dz * nx < 0) [a, b] = [b, a]; // `a` on the left when seen from the street
    const u = a[0] + a[1], v = u + l, ya = asphalt(a[4]) + lift(a[4]) + .012, yb = asphalt(b[4]) + lift(b[4]) + .012; k.quad(k.v(a[0], GROUND - .1, a[1], nx, 0, nz, u, 0), k.v(b[0], GROUND - .1, b[1], nx, 0, nz, v, 0), k.v(b[0], yb, b[1], nx, 0, nz, v, .3), k.v(a[0], ya, a[1], nx, 0, nz, u, .3)); k.quad(k.v(a[0], ya, a[1], 0, 1, 0, u, 0), k.v(b[0], yb, b[1], 0, 1, 0, v, 0), k.v(b[0] - nx * W, yb, b[1] - nz * W, 0, 1, 0, v, W), k.v(a[0] - nx * W, ya, a[1] - nz * W, 0, 1, 0, u, W)); }
  yield; paint(k, x0, z0, x1, z1);
}
/** Dashes down the middle, zebra stripes and stop lines. */
function paint(k: Kit, x0: number, z0: number, x1: number, z1: number) {
  k.mat(L.plain, 0xe9e6da, { weather: 3, vary: 0 }); const mark = (x: number, z: number, w: number, d: number) => { if (x < x0 || x >= x1 || z < z0 || z >= z1 || onRoads(x, z) > -1 || beyond(x, z) > -1) return; const p = ([[-w, d], [w, d], [w, -d], [-w, -d]] as const).map(([u, v]) => k.v(x + u / 2, asphalt(onRoads(x + u / 2, z + v / 2)) + .01, z + v / 2, 0, 1, 0, u, v)); k.quad(p[0], p[1], p[2], p[3]); };
  const near = CROSSINGS.filter(c => c.x > x0 - 24 && c.x < x1 + 24 && c.z > z0 - 24 && c.z < z1 + 24);
  for (const s of STREETS) for (let u = s.a + 2; u < s.b; u += 6) { const x = s.axis === 'x' ? u : s.at, z = s.axis === 'x' ? s.at : u; if (onRoads(x, z) > -10 || near.some(c => Math.abs(c.x - x) < c.hx + 8 && Math.abs(c.z - z) < c.hz + 8)) continue; mark(x, z, s.axis === 'x' ? 2.4 : .12, s.axis === 'x' ? .12 : 2.4); }
  for (const c of near) if (c.lights) { const skew = Math.abs(Math.tan(c.rot)) * HALF_STREET, main = c.hz !== HALF_STREET || c.rot !== 0; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (dx && main) continue; // zebras lie across the city's streets; a road of the island keeps its own paint
    const off = (dx ? c.hx : c.hz / Math.cos(c.rot) + skew) + 1.2, n = 9; for (let i = 0; i < n; i++) { const t = (i - (n - 1) / 2) * (HALF_STREET * 2 - .6) / n, d = off + 1.5; mark(c.x + dx * d + (dz ? t : 0), c.z + dz * d + (dx ? t : 0), dx ? 2.6 : .46, dx ? .46 : 2.6); }
    // people drive on the right: the stop line lies on the half that comes towards the crossing
    const d = off + 3.6, h = HALF_STREET / 2; mark(c.x + dx * d + (dz ? dz * h : 0), c.z + dz * d - (dx ? dx * h : 0), dx ? .3 : HALF_STREET - .5, dx ? HALF_STREET - .5 : .3); } }
}
export const inCity = (x0: number, z0: number, x1: number, z1: number) => x1 > CITY.x0 && x0 < CITY.x1 && z1 > CITY.z0 && z0 < CITY.z1;
