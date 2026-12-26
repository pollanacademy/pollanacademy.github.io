/**
 * Fills the frame of a quarter (grid.ts): row houses along streets and lanes, what stands on the pavements, bikes, and room for
 * the special things. Houses, big buildings and street furniture go into the batches of Pollan City (city/district.ts), which
 * already has every one of them, so they cost no draw call of their own. Data only, the same every time.
 */
import type { Collider } from '../core/collide.ts';
import { rng } from '../core/noise.ts';
import { along, inside } from '../island/plan.ts';
import { FIRMS } from '../city/firms.ts';
import { FOOT, type CityKind } from '../city/blocks.ts';
import type { Lot } from '../city/index.ts';
import type { Spot } from '../city/library.ts';
import { gables } from '../city/gables.ts';
import { floorsOf, rowColliders, UPS, type House, type Row } from '../city/rows.ts';
import { STREET, roadOf, type Grid, type Rect } from './grid.ts';

const { PI, sin, cos, abs, max, min, hypot } = Math, H = PI / 2, SPAN = 30;
/** What is solid of a thing in its own frame: [x, z, radius] or [x, z, half x, half z, height]. */
export type Solid = readonly (readonly number[])[];
interface Box { u: number; v: number; r: number; w: number; d: number }
const corners = (o: Box): [number, number][] => { const s = sin(o.r), c = cos(o.r), h = o.w / 2; return ([[-h, 0], [h, 0], [h, -o.d], [-h, -o.d]] as const).map(([a, b]) => [o.u + a * c + b * s, o.v - a * s + b * c]); };
function meet(a: [number, number][], b: [number, number][]): boolean {
  for (const p of [a, b]) for (let i = 0; i < 2; i++) { const nx = p[i + 1][1] - p[i][1], nz = p[i][0] - p[i + 1][0]; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const q of a) { const t = q[0] * nx + q[1] * nz; a0 = min(a0, t); a1 = max(a1, t); } for (const q of b) { const t = q[0] * nx + q[1] * nz; b0 = min(b0, t); b1 = max(b1, t); } const e = 1e-3 * hypot(nx, nz); if (a1 <= b0 + e || b1 <= a0 + e) return false; } return true;
}
/** Who lives in a row: share of shops, which trades (numbers of FIRMS; none: all), share of low houses. */
export interface Mix { shops?: number; firms?: readonly string[]; low?: number; /** detail ends sooner: narrow lanes show many houses at once */ near?: number; /** share of plots left open */ gaps?: number; wide?: readonly [number, number] }
export class Quarter {
  readonly g: Grid; readonly houses: House[] = []; readonly rows: Row[] = []; readonly lots: Lot[] = []; /** for the street library of the city */ readonly things: Spot[] = []; /** for the library of the quarter */ readonly spots: Spot[] = []; readonly bikes: { x: number; z: number; rot: number }[] = []; readonly solid: Collider[] = []; readonly carts: { x: number; z: number; rot: number; seed: number }[] = [];
  private taken: { c: [number, number][]; u: number; v: number; r: number }[] = []; private seed: number; private kinds: Record<string, Solid>;
  constructor(g: Grid, seed: number, kinds: Record<string, Solid>) { this.g = g; this.seed = seed; this.kinds = kinds; }
  private hold(o: Box) { const c = corners(o); this.taken.push({ c, u: (c[0][0] + c[2][0]) / 2, v: (c[0][1] + c[2][1]) / 2, r: hypot(o.w, o.d) / 2 }); }
  /** Is this footprint free of others, of the streets and of the edge of the ground? */
  free(o: Box, street = this.g.walk - 0.35, lane = 0.25): boolean {
    const c = corners(o), u = (c[0][0] + c[2][0]) / 2, v = (c[0][1] + c[2][1]) / 2, r = hypot(o.w, o.d) / 2; if (this.taken.some(p => hypot(p.u - u, p.v - v) < p.r + r && meet(c, p.c))) return false;
    for (let i = 0; i < 4; i++) for (const t of [0, 0.25, 0.5, 0.75]) { const a = c[i], b = c[(i + 1) % 4], p = a[0] + (b[0] - a[0]) * t, q = a[1] + (b[1] - a[1]) * t, m = this.g.room(p, q); if (m.street < street || m.lane < lane || this.g.beyond(p, q) > 0) return false; } return true;
  }
  /** Keeps a piece of ground free of houses. */
  keep(...[u0, v0, u1, v1]: Rect) { this.hold({ u: (u0 + u1) / 2, v: v1, r: 0, w: u1 - u0, d: v1 - v0 }); }
  /** A big building of the city; its front line stands at (u, v). */
  lot(kind: CityKind, u: number, v: number, r: number) { const { w, d } = FOOT[kind], b = { u, v, r, w: w + 0.3, d }; if (!this.free(b, 0.5)) throw new Error(`${kind} has no room at ${u}, ${v}`); this.hold(b); const p = this.g.out(u, v); this.lots.push({ x: p.x, y: this.g.floor(u, v) , z: p.z, rot: this.g.turn(r), kind, seed: this.seed * 100 + this.lots.length }); }
  private house(u: number, v: number, r: number, w: number, m: Mix, R: () => number): boolean {
    const b = { u, v, r, w: w - 0.02, d: 12 }; if (!this.free(b)) return false; this.hold(b); const p = this.g.out(u, v), y = this.g.l.y + 0.222, n = this.houses.length, h: House = { x: p.x, y, z: p.z, rot: this.g.turn(r), w, seed: this.seed * 1000 + n * 3 + 1, ...(m.near && { near: m.near }) };
    this.houses.push(h); this.rows.push(this.settle(h, m, R)); return true;
  }
  /** Trade and name that no neighbour has, and an upper part unlike those next door. */
  private settle(h: House, m: Mix, r: () => number): Row {
    const near: [Row, number][] = []; for (let j = max(0, this.houses.length - 260); j < this.houses.length - 1; j++) { const q = this.houses[j], d = hypot(q.x - h.x, q.z - h.z); if (d < 72) near.push([this.rows[j], d]); }
    const low = r() < (m.low ?? 0.3), row: Row = { firm: -1, name: 0, up: 0, home: Math.floor(r() * 3), low }; { let best = 1e9; for (let i = 0; i < 12; i++) { const c = r() + near.reduce((a, [q, d]) => a + (q.up === i && q.low === low ? 30 / (d + 2) : 0), 0); if (c < best) { best = c; row.up = i; } } }
    if (r() < (m.shops ?? 0.75)) { let best = 1e9; FIRMS.forEach((f, i) => { if (m.firms && !m.firms.includes(f.id)) return; const c = r() * 4 + near.reduce((a, [q, d]) => a + (q.firm === i ? 60 * (1 - d / 76) : 0) + (q.firm >= 0 && d < 9 && FIRMS[q.firm].room === f.room ? 10 : 0), 0); if (c < best) { best = c; row.firm = i; } }); const same = near.filter(([q]) => q.firm === row.firm); row.name = r() < 0.5 ? 0 : 1; if (same.some(([q]) => q.name === row.name)) row.name = 1 - row.name; if (same.some(([q, d]) => d < 34 || q.name === row.name && d < 60)) row.firm = -1; }
    return row;
  }
  /** Houses wall to wall along a line; `at` gives front and turn at `s` metres. */
  private line(length: number, at: (s: number) => { u: number; v: number; r: number }, m: Mix) {
    const R = rng(this.seed * 31 + this.houses.length * 7 + Math.round(length)); let s = 0; while (s < length - 3.4) { const [a, b] = m.wide ?? [3.5, 4.7]; let w = Math.round((a + R() * (b - a)) * 10) / 10; if (length - s - w < 3.4 && length - s < b + 0.6) w = Math.round((length - s) * 10) / 10 - 0.05; if (s + w > length) break; if (R() < (m.gaps ?? 0)) { s += 2.4; continue; } const p = at(s + w / 2); if (this.house(p.u, p.v, p.r, w, m, R)) s += w; else s += 0.4; }
  }
  /** Fronts on the line v, from u0 to u1, looking to +v (face 1) or -v. */
  rowU(v: number, u0: number, u1: number, face: 1 | -1, m: Mix = {}) { this.line(u1 - u0, s => ({ u: u0 + s, v, r: face > 0 ? 0 : PI }), m); }
  rowV(u: number, v0: number, v1: number, face: 1 | -1, m: Mix = {}) { this.line(v1 - v0, s => ({ u, v: v0 + s, r: face > 0 ? H : -H }), m); }
  /** Along a road of the island, on its right (1) or left side. */
  rowRoad(id: string, s0: number, s1: number, side: 1 | -1, m: Mix = {}) { const r = roadOf(id); this.line(s1 - s0, s => { const p = along(r, s0 + s, 0), e = side * (p.half + 3.6), i = inside(this.g.l, p.x - p.dz * e, p.z + p.dx * e), j = inside(this.g.l, p.x, p.z), l = hypot(j.u - i.u, j.v - i.v); return { u: i.u, v: i.v, r: Math.atan2((j.u - i.u) / l, (j.v - i.v) / l) }; }, m); }
  /** Something of the quarter's own library; `y` over the ground of the land, else on the pavement. */
  put(id: string, u: number, v: number, r = 0, more: Partial<Spot> & { up?: number } = {}) { const p = this.g.out(u, v), { up = 0, ...o } = more; const s: Spot = { id, x: p.x, y: this.g.floor(u, v) + up, z: p.z, rot: this.g.turn(r), ...o }; this.spots.push(s); return s; }
  /** Something of the city's street library. */
  thing(id: string, u: number, v: number, r = 0, round = 0, more: Partial<Spot> = {}) { const p = this.g.out(u, v), s: Spot = { id, x: p.x, y: this.g.floor(u, v), z: p.z, rot: this.g.turn(r), ...more }; this.things.push(s); if (round) this.solid.push({ t: 'c', x: p.x, z: p.z, r: round }); return s; }
  bike(u: number, v: number, r: number) { const p = this.g.out(u, v); this.bikes.push({ x: p.x, z: p.z, rot: this.g.turn(r) }); }
  /** A row of `n` bikes side by side round (u, v), noses along r. */
  bikeRow(u: number, v: number, r: number, n: number, step = 0.84) { for (let i = 0; i < n; i++) { const e = (i - (n - 1) / 2) * step, j = ((i * 37 + n * 11) % 7 - 3) * 0.02; this.bike(u + e * cos(r), v - e * sin(r), r + j + (i % 5 === 3 ? PI : 0)); } }
  /** Something solid that is part of a larger thing. */
  block(...[u0, v0, u1, v1]: Rect) { const p = this.g.out((u0 + u1) / 2, (v0 + v1) / 2); this.solid.push({ t: 'b', x: p.x, z: p.z, hx: abs(u1 - u0) / 2, hz: abs(v1 - v0) / 2, rot: this.g.turn(0) }); }
  colliders = (o: Spot): Collider[] => { const l = this.kinds[o.id] ?? this.kinds[o.id.replace(/ \d+$/, '')] ?? [], c = cos(o.rot), s = sin(o.rot); return l.map(p => { const [a, b] = p, x = o.x + a * c + b * s, z = o.z - a * s + b * c; return p.length < 4 ? { t: 'c', x, z, r: p[2], top: o.y + 2.6 } : { t: 'b', x, z, hx: p[2], hz: p[3], rot: o.rot, top: o.y + (p[4] ?? 2.6) }; }); };

  /** Trees, lamps or poles with their cables, bins, plants and bikes along every street, names at the corners. `skip`: where a special place needs its front free. */
  furnish(o: { lamps?: boolean; trees?: readonly string[]; skip?: readonly Rect[]; bikes?: number } = {}) {
    const { g } = this, R = rng(this.seed * 17 + 5), trees = o.trees ?? ['me 1', 'me 2', 'me 3'], out = (u: number, v: number) => (o.skip ?? []).some(([a, b, c, d]) => u > a && u < c && v > b && v < d); let n = 0;
    for (const c of g.crossings) if (c.a.half >= STREET && c.b.half >= STREET) { for (const e of [1, -1]) { const u = c.u + e * (c.b.half + 1.1), v = c.v + e * (c.a.half + 1.1), k = g.kerb(u, v); if (k > -0.3 || k < -2.2 || g.beyond(u, v) > -0.4) continue; this.plates(u, v, c.a.vi, c.b.vi, e); break; } }
    for (const m of g.mouths) if (m.way.half >= STREET) { const U = m.way.axis === 'u', e = m.to ? (m.q - m.way.a < 1 ? 1 : -1) : 1; for (let d = 6; d < 24; d += 0.5) { const q = m.q + e * d, w = m.way.at + (m.way.half + 0.8), u = U ? q : w, v = U ? w : q, p = g.out(u, v), k = g.kerb(u, v); if (g.road(p.x, p.z) > -2.2 || k > -0.35 || k < -1.2 || g.beyond(u, v) > -0.4) continue; this.plates(u, v, m.way.axis === 'u' ? m.way.vi : '', m.way.axis === 'v' ? m.way.vi : '', e); break; } }
    for (const w of g.ways) { if (w.half < STREET) continue; const U = w.axis === 'u'; for (const e of [1, -1]) {
      n++; let last: { q: number } | undefined, i = 0; const at = (q: number, off: number): [number, number] => { const s = w.at + e * (w.half + off); return U ? [q, s] : [s, q]; }, face = U ? (e > 0 ? PI : 0) : e > 0 ? -H : H; // looks at the street
      const good = (q: number, half: number) => { for (const d of half ? [-half, 0, half] : [0]) { const [u, v] = at(q + d, 0.75), k = g.kerb(u, v); if (k > -0.6 || k < -0.9 || g.beyond(u, v) > -0.8 || out(u, v)) return false; const [a, b] = at(q + d, 2.4); if (g.kerb(a, b) > -0.5) return false; const p = g.out(u, v); if (g.road(p.x, p.z) > -5) return false; } return !g.crossings.some(c => { const D = U ? c.u - q : c.v - q, S = U ? c.v - w.at : c.u - w.at; return abs(S) < 1 && abs(D) < (U ? c.b.half : c.a.half) + 3.2 + half; }); };
      for (let q = w.a + 8; q < w.b - 6; q += 5.25, i++) {
        if (i % 2 === 0) { if (!good(q, 0)) continue; const [u, v] = at(q, 0.85); if (i % 4 === (n % 2) * 2) { const s = 0.72 + R() * 0.2; this.thing(trees[(i + n) % trees.length], u, v, R() * 6, 0.24, { s: [s, s + R() * 0.12, s] }); } else if (o.lamps ? (i + n) % 8 < 4 : e > 0) { const id = o.lamps ? 'lamp' : 'pole', [a, b] = at(q, 0.5); this.thing(id, a, b, face, 0.16); if (!o.lamps) { if (last && q - last.q < 46) { const back = cos(face) * (U ? 1 : 0) + (U ? 0 : -sin(face)) > 0, f = back ? last.q : q, [x, z] = at(f, 0.5); this.thing('wires', x, z, face, 0, { s: [(q - last.q) / SPAN, 1, 1] }); } last = { q }; } } continue; }
        if (!good(q, 1.6)) continue; const t = R(), many = o.bikes ?? 0.5; if (t < many) { const k = 1 + Math.floor(R() * 3), [u, v] = at(q, 1.02); this.bikeRow(u, v, face + (R() < 0.15 ? PI : 0), k); } else if (t < many + 0.14) { const [u, v] = at(q, 0.55); this.thing(R() < 0.45 ? 'bins' : 'planter', u, v, face); this.solid.push({ t: 'b', ...g.out(u, v), hx: 1.2, hz: 0.4, rot: g.turn(face) }); }
      }
    } }
  }
  private plates(u: number, v: number, a: string, b: string, e: number) { const y = this.thing('corner', u, v, 0, 0.07).y; if (a) this.thing(`name ${a}`, u, v, e > 0 ? PI : 0, 0, { y: y + 3.02 }); if (b) this.thing(`name ${b}`, u, v, e > 0 ? H : -H, 0, { y: y + (a ? 2.46 : 3.02) }); }
  /** Bikes along the walls of the lanes. */
  laneBikes(share = 0.3) { const R = rng(this.seed * 13 + 3); for (const w of this.g.ways) { if (w.half >= STREET) continue; for (let q = w.a + 9; q < w.b - 9; q += 4.2) { if (R() > share) continue; const e = R() < 0.5 ? 1 : -1, s = w.at + e * (w.half - 0.3), U = w.axis === 'u', u = U ? q : s, v = U ? s : q; if (this.g.crossings.some(c => hypot(c.u - u, c.v - v) < 8)) continue; const p = this.g.out(u, v); if (this.houses.some((h, i) => hypot(h.x - p.x, h.z - p.z) < 5 && rowColliders(h, this.rows[i]).some(c => c.t === 'c' && hypot(c.x - p.x, c.z - p.z) < c.r + 0.34))) continue; this.bike(u, v, (U ? H : 0) + (R() < 0.5 ? PI : 0)); } } }
  /** Paint, windows and boards on side walls that can be seen from a street; needs all houses. */
  sides() { const open = new Set<number>(), g = this.g, all = gables(this.houses, this.lots, open, (x, z) => { const p = g.own2(x, z); return max(g.kerb(p.u, p.v), g.road(x, z)); }, [1, 0, 5, 3, 4, 0, 5, 1, 4]); this.things.push(...all); const three = Array.from({ length: UPS[0] }, (_, i) => i).filter(i => floorsOf(i) === 3); let n = 0; for (const i of open) Object.assign(this.rows[i], { low: false, up: three[n++ % three.length] }); }
  /** Everything solid that is not a house or a lot. */
  all(): Collider[] { return [...this.solid, ...this.spots.flatMap(this.colliders)]; }
}
