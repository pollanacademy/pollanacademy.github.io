/**
 * The frame of a quarter outside the city (Khu Tây, Khu Bắc, Khu Nam, Cảng Băng): its streets and lanes, kerbs, pavements and
 * where they open into the island's roads. (u, v) are metres along the two sides of its district in plan.ts. Data only.
 */
import { heightAt } from '../core/ground.ts';
import { DISTRICTS, ROADS, along, eachRoad, inside, outside, type District, type Road } from '../island/plan.ts';

/** Kerb over the asphalt, flagstones the island's roads bring along, radius of a kerb round a corner. */
export const KERB = 0.16, FLAGS = 1.6, ROUND = 2.6, STREET = 3.25, LANE = 2.1;
/** A street, or a lane (hẻm) between the houses, which has no pavement. */
export interface Way { id: string; vi: string; /** runs along u or v */ axis: 'u' | 'v'; at: number; a: number; b: number; half: number }
export interface Mouth { x: number; z: number; dx: number; dz: number; half: number; to?: readonly [number, number]; way: Way; road: Road; /** metres along the road and along the way */ s: number; q: number }
/** Paved ground: a rectangle, or a strip along a road of the island. */
export type Part = { u0: number; v0: number; u1: number; v1: number } | { road: string; s0: number; s1: number; reach: number };
export type Rect = readonly [u0: number, v0: number, u1: number, v1: number];
export interface Cross { u: number; v: number; a: Way; b: Way }
const DEG = Math.PI / 180;
export const roadOf = (id: string): Road => { const r = ROADS.find(o => o.id === id); if (!r) throw new Error(`no road ${id}`); return r; };
/** Metres along a road where it passes (u, v) of a district. */
export function passes(l: District, id: string, u: number, v: number): number { const r = roadOf(id), p = outside(l, u, v); let b = 1e9, s = 0; for (let i = 0; i < r.n; i++) { const d = Math.hypot(r.x[i] - p.x, r.z[i] - p.z); if (d < b) { b = d; s = r.s[i]; } } return s; }
export const way = (id: string, vi: string, axis: 'u' | 'v', at: number, a: number, b: number, half = STREET): Way => ({ id, vi, axis, at, a, b, half });

export class Grid {
  readonly l: District; readonly ward: string; readonly ways: Way[]; readonly parts: readonly Part[]; readonly holes: readonly Rect[]; /** decks over the water, drawn as things */ readonly piers: readonly Rect[]; readonly walk: number; readonly mouths: Mouth[] = []; readonly crossings: Cross[] = [];
  /** Box round all of it on the map, and in its own frame. */ readonly box = { x0: 1e9, z0: 1e9, x1: -1e9, z1: -1e9 }; readonly own = { u0: 1e9, v0: 1e9, u1: -1e9, v1: -1e9 };
  constructor(id: string, ward: string, o: { ways: Way[]; parts: Part[]; /** lawns, where the land itself is seen */ holes?: Rect[]; walk?: number; piers?: Rect[] }) {
    this.l = DISTRICTS.find(d => d.id === id)!; this.ward = ward; this.ways = o.ways; this.parts = o.parts; this.holes = o.holes ?? []; this.walk = o.walk ?? 3; this.piers = o.piers ?? [];
    for (const w of this.ways) this.meet(w);
    for (const a of this.ways) for (const b of this.ways) if (a.axis === 'u' && b.axis === 'v' && b.at >= a.a - 1 && b.at <= a.b + 1 && a.at >= b.a - 1 && a.at <= b.b + 1) this.crossings.push({ u: b.at, v: a.at, a, b });
    const grow = (u: number, v: number) => { const p = this.out(u, v), x = this.box, m = this.own; x.x0 = Math.min(x.x0, p.x); x.x1 = Math.max(x.x1, p.x); x.z0 = Math.min(x.z0, p.z); x.z1 = Math.max(x.z1, p.z); m.u0 = Math.min(m.u0, u); m.u1 = Math.max(m.u1, u); m.v0 = Math.min(m.v0, v); m.v1 = Math.max(m.v1, v); };
    for (const p of this.parts) if ('road' in p) { const r = roadOf(p.road); for (let s = p.s0; s <= p.s1 + 5; s += 5) for (const e of [-p.reach, p.reach]) { const q = along(r, Math.min(s, p.s1), e), i = inside(this.l, q.x, q.z); grow(i.u, i.v); } } else for (const u of [p.u0, p.u1]) for (const v of [p.v0, p.v1]) grow(u, v);
    for (const [a, b, c, d] of this.piers) for (const u of [a, c]) for (const v of [b, d]) grow(u, v);
  }
  /** Where a way comes to a road of the island: it ends on the middle of the road, and the road's kerb stays open there. */
  private meet(w: Way) {
    const U = w.axis === 'u'; for (const r of ROADS) for (let i = 0; i + 1 < r.n; i++) {
      const p = inside(this.l, r.x[i], r.z[i]), n = inside(this.l, r.x[i + 1], r.z[i + 1]), c0 = (U ? p.v : p.u) - w.at, c1 = (U ? n.v : n.u) - w.at; if (c0 * c1 > 0 || c0 === c1) continue;
      const t = c0 / (c0 - c1), q = U ? p.u + (n.u - p.u) * t : p.v + (n.v - p.v) * t; if (q < w.a - 14 || q > w.b + 14) continue; const end = Math.abs(q - w.a) < 14 ? -1 : Math.abs(q - w.b) < 14 ? 1 : 0; if (end < 0) w.a = q; if (end > 0) w.b = q;
      const m = this.out(U ? q : w.at, U ? w.at : q), l = Math.hypot(r.x[i + 1] - r.x[i], r.z[i + 1] - r.z[i]), dx = (r.x[i + 1] - r.x[i]) / l, dz = (r.z[i + 1] - r.z[i]) / l, g = this.out(U ? q + 1 : w.at, U ? w.at : q + 1), across = Math.abs((g.x - m.x) * dx + (g.z - m.z) * dz), side = Math.sign(-(g.x - m.x) * dz + (g.z - m.z) * dx) * -end;
      this.mouths.push({ ...m, dx, dz, half: (w.half + r.half[i] * across) / Math.sqrt(1 - across * across) + ROUND, to: end ? [-dz * side, dx * side] : undefined, way: w, road: r, s: r.s[i] + l * t, q });
    }
  }
  out(u: number, v: number) { return outside(this.l, u, v); }
  own2(x: number, z: number) { return inside(this.l, x, z); }
  /** A turn in the frame of the quarter on the map: 0 looks along +v, PI / 2 along +u. */
  turn(r: number) { return r - this.l.angle * DEG; }
  /** Metres inside the asphalt of the island's roads (below 0: outside); a road that ends, ends square and 2.5 m early, so that nothing gapes there. */
  road(x: number, z: number): number { let m = -30; eachRoad(x, z, (r, i, t, d) => { let e = r.half[i] + (r.half[i + 1] - r.half[i]) * t - d; if ((t >= 1 && i === r.n - 2) || (t <= 0 && i === 0)) { const k = t > 0 ? i + 1 : 0, o = t > 0 ? i : 1, l = Math.hypot(r.x[k] - r.x[o], r.z[k] - r.z[o]); e = Math.min(e, -((x - r.x[k]) * (r.x[k] - r.x[o]) + (z - r.z[k]) * (r.z[k] - r.z[o])) / l - 2.5); } m = Math.max(m, e); }); return m; }
  /** Metres inside its own streets, the two nearest of them; `lanes` false: only real streets. */
  private onWays(u: number, v: number, lanes = true): [number, number] {
    let a = -99, b = -99; for (const w of this.ways) { if (!lanes && w.half < STREET) continue; const p = w.axis === 'u' ? u : v, q = w.axis === 'u' ? v : u, past = Math.max(w.a - p, p - w.b, 0), e = w.half - Math.abs(q - w.at), d = past > 0 ? Math.min(e, -past) : e; if (d > a) { b = a; a = d; } else if (d > b) b = d; } return [a, b];
  }
  /** Metres from the kerb: above 0 on asphalt, below 0 on pavements and between the houses. */
  kerb(u: number, v: number, road = 1e9): number {
    if (road > 1e8) { const p = this.out(u, v); road = this.road(p.x, p.z); } let [a, b] = this.onWays(u, v); if (road > a) { b = a; a = road; } else if (road > b) b = road;
    return a > 0 || a < -ROUND || b < -ROUND ? a : Math.hypot(ROUND + a, ROUND + b) - ROUND;
  }
  /** Metres to the asphalt of streets and roads, and to that of the lanes. */
  room(u: number, v: number): { street: number; lane: number } { const p = this.out(u, v); return { street: -Math.max(this.onWays(u, v, false)[0], this.road(p.x, p.z)), lane: -this.onWays(u, v)[0] }; }
  isLane(u: number, v: number): boolean { return this.onWays(u, v, false)[0] < 0 && this.onWays(u, v)[0] > -0.01; }
  /** Metres past the edge of what is paved (above 0: outside). */
  beyond(u: number, v: number): number {
    let m = 1e9; for (const p of this.parts) {
      if (!('road' in p)) { m = Math.min(m, Math.max(p.u0 - u, u - p.u1, p.v0 - v, v - p.v1)); continue; }
      const { x, z } = this.out(u, v); eachRoad(x, z, (r, i, t, d) => { if (r.id !== p.road) return; const s = r.s[i] + (r.s[i + 1] - r.s[i]) * t; m = Math.min(m, Math.max(d - p.reach, p.s0 - s, s - p.s1)); });
    }
    for (const [a, b, c, d] of this.holes) m = Math.max(m, Math.min(u - a, c - u, v - b, d - v)); return m;
  }
  /** Metres inside the strip along the island's roads that the road paves itself. */
  verge(u: number, v: number, road: number): number { let e = road + FLAGS; if (e > -3) { const { x, z } = this.out(u, v); for (const m of this.mouths) { const a = x - m.x, b = z - m.z; if (a * a + b * b < 900) { const n = m.to ? a * m.to[0] + b * m.to[1] : 1; if (n > 0) e = Math.min(e, Math.abs(a * m.dx + b * m.dz) - m.half); } } } return e; }
  land(u: number, v: number): number { const { l } = this; if (Math.abs(u) < l.hx - 1 && Math.abs(v) < l.hz - 1) { const p = this.out(u, v); if (this.road(p.x, p.z) < -14) return l.y; return heightAt(p.x, p.z); } const p = this.out(u, v); return heightAt(p.x, p.z); }
  /** Height of the pavement over the asphalt: it rises from the flagstones of a road. */
  lift(road: number): number { return KERB * Math.min(1, Math.max(0, (-road - FLAGS) / 1.4)); }
  asphalt(road: number): number { return 0.012 + 0.05 * Math.min(1, Math.max(0, -road / 3)); }
  onPier(u: number, v: number): boolean { return this.piers.some(([a, b, c, d]) => u >= a && u <= c && v >= b && v <= d); }
  /** Height one stands at, or -1e9 where nothing of it lies. */
  deck = (x: number, z: number): number => { const { u, v } = this.own2(x, z), m = this.own; if (u < m.u0 || u > m.u1 || v < m.v0 || v > m.v1) return -1e9; if (this.onPier(u, v)) return this.l.y + 0.062 + KERB; if (this.beyond(u, v) > 0) return -1e9; const r = this.road(x, z); return r > 0.25 ? -1e9 : this.land(u, v) + this.asphalt(r) + (this.kerb(u, v, r) < 0 ? this.lift(r) : 0); };
  /** Pavement or yard at a point, whatever lies there. */
  floor(u: number, v: number): number { const p = this.out(u, v), y = this.deck(p.x, p.z); return y > -1e8 ? y : heightAt(p.x, p.z); }
  /** How far the drawn land may lie lower here, so that it never shows through. */
  under = (x: number, z: number): number => { const { u, v } = this.own2(x, z), m = this.own; return u < m.u0 || u > m.u1 || v < m.v0 || v > m.v1 ? 0 : 0.5 * Math.min(1, Math.max(0, Math.min(-this.beyond(u, v) - 1, -this.road(x, z) - 3) / 5)); };
}
