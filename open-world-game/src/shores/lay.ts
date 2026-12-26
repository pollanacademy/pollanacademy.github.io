/** Places by the sea: a Plot as in hamlets/lay.ts, and ways that follow the land: ramps, paths, boardwalks. No graphics. */
import type { Kit, V3 } from '../world/kit.ts';
import type { Brush } from '../city/library.ts';
import { heightAt } from '../core/ground.ts';
import { SEA_Y } from '../core/town.ts';
import { Plot } from '../hamlets/lay.ts';

/** A point in the middle of a way: where, which way is to the side, metres from its start. */
export interface Step { x: number; y: number; z: number; sx: number; sz: number; s: number }
/** A piece of a way in its own frame, drawn at the place of its middle step. */
export interface Run { p: Step[]; half: number; /** a point `c` half widths to the side of step `i` (which may lie between two), `up` over it */ at(i: number, c: number, up?: number): V3 }
export interface Piece { x0: number; z0: number; x1: number; z1: number; f(x: number, z: number): number }
export interface WayOpts { /** metres over the land */ up?: number; /** how eagerly dips are filled: 0 lies on the ground */ fill?: number; /** sides with a railing one cannot walk through: -1, 1 */ rails?: readonly number[]; /** metres left open at start and end */ open?: readonly [number, number]; /** heights of its two ends where they meet something of ours */ from?: number; to?: number; /** only to look at */ bare?: boolean; reach?: readonly [number, number, number]; claim?: number }

const N = 14, LONG = 1.5;
export class Shore extends Plot {
  readonly floors: Piece[] = []; readonly lines: Record<string, Step[]> = {};
  /** On the water. */
  float(id: string, u: number, v: number, turn = 0): this { return this.put(id, u, v, turn, SEA_Y - this.d.y); }
  /** On whatever ground there is. */
  drop(id: string, u: number, v: number, turn = 0, up = 0, s?: number, tilt?: number): this { const p = this.at(u, v); this.put(id, u, v, turn, Math.max(heightAt(p.x, p.z), this.floor(p.x, p.z), this.on(p.x, p.z)) - this.d.y + up, s); if (tilt) this.spots[this.spots.length - 1].tilt = tilt; return this; }
  /** Height of the ways here, -1e9 where there is none. */
  on(x: number, z: number): number { let y = -1e9; for (const f of this.floors) if (x >= f.x0 && x <= f.x1 && z >= f.z0 && z <= f.z1) y = Math.max(y, f.f(x, z)); return y; }
  way(id: string, pts: readonly (readonly [number, number])[], half: number, draw: (b: Brush, r: Run) => void, o: WayOpts = {}): Step[] {
    const w = pts.map(([u, v]) => this.at(u, v)), q: Step[] = []; let s = 0;
    w.forEach((a, i) => { const b = w[i + 1]; if (!b) { q.push({ ...a, y: 0, sx: 0, sz: 0, s }); return; } const l = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.round(l / LONG)); for (let k = 0; k < n; k++) q.push({ x: a.x + (b.x - a.x) * k / n, z: a.z + (b.z - a.z) * k / n, y: 0, sx: 0, sz: 0, s: s + l * k / n }); s += l; });
    q.forEach((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; p.sx = -(b.z - a.z) / l; p.sz = (b.x - a.x) / l; let y = -1e9; for (const c of [-1, -0.5, 0, 0.5, 1]) y = Math.max(y, heightAt(p.x + p.sx * half * c, p.z + p.sz * half * c)); p.y = y + (o.up ?? 0.07); });
    for (let n = o.fill ?? 0; n--;) for (let i = 1; i + 1 < q.length; i++) q[i].y = Math.max(q[i].y, (q[i - 1].y + q[i + 1].y) / 2);
    if (o.to !== undefined) { const e = q.length - 1; for (let i = 0; i <= e; i++) q[i].y = i > e - 2 ? o.to : Math.max(q[i].y, o.to - (q[e].s - q[i].s) * 0.3); }
    if (o.from !== undefined) { const d = q[0].y - o.from; for (let i = 0; i < 5; i++) q[i].y -= d * (1 - i / 5); }
    this.lines[id] = q; const open = o.open ?? [0, 0];
    for (let i = 0, n = 0; i + 1 < q.length; i += N, n++) {
      const p = q.slice(i, i + N + 1), last = i + N + 1 >= q.length, m = p[p.length >> 1], name = `${id} ${n}`, rel = p.map(e => ({ ...e, x: e.x - m.x, y: e.y - m.y, z: e.z - m.z }));
      const run: Run = { p: rel, half, at: (t, c, up = 0) => { const a = rel[Math.min(rel.length - 1, Math.floor(t))], b = rel[Math.min(rel.length - 1, Math.floor(t) + 1)], k = t - Math.floor(t), g = (e: keyof Step) => a[e] + (b[e] - a[e]) * k; return [g('x') + g('sx') * half * c, g('y') + up, g('z') + g('sz') * half * c]; } };
      this.models[name] = { reach: o.reach ?? [26, 90, 420], draw: b => draw(b, run) }; this.spots.push({ id: name, x: m.x, y: m.y, z: m.z, rot: 0 });
      if (o.claim !== undefined) for (let j = 0; j + 1 < p.length; j += 4) { const a = p[j], b = p[Math.min(p.length - 1, j + 4)]; this.claims.push({ x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, hx: Math.hypot(b.x - a.x, b.z - a.z) / 2 + 0.6, hz: half + o.claim, angle: Math.atan2(b.z - a.z, b.x - a.x) * 180 / Math.PI }); }
      if (o.bare) continue;
      this.floors.push({ x0: Math.min(...p.map(e => e.x)) - half, x1: Math.max(...p.map(e => e.x)) + half, z0: Math.min(...p.map(e => e.z)) - half, z1: Math.max(...p.map(e => e.z)) + half, f: (x, z) => {
        let best = half * half, y = -1e9; for (let j = 0; j + 1 < p.length; j++) { const a = p[j], b = p[j + 1], dx = b.x - a.x, dz = b.z - a.z, raw = ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), t = Math.min(1, Math.max(0, raw)); const d = (x - a.x - dx * t) ** 2 + (z - a.z - dz * t) ** 2; if (d <= best) { best = d; y = (!j && i && raw < -0.1) || (j + 2 === p.length && !last && raw > 1.1) ? -1e9 :  a.y + (b.y - a.y) * t; } } return y; } });
      for (const c of o.rails ?? []) for (let j = 0; j + 1 < p.length; j += 2) { const a = p[j], b = p[Math.min(p.length - 1, j + 2)]; if (a.s < open[0] || b.s > s - open[1]) continue; const ax = a.x + a.sx * half * c, az = a.z + a.sz * half * c, bx = b.x + b.sx * half * c, bz = b.z + b.sz * half * c; this.bars.push({ t: 'b', x: (ax + bx) / 2, z: (az + bz) / 2, hx: Math.hypot(bx - ax, bz - az) / 2, hz: 0.05, rot: -Math.atan2(bz - az, bx - ax), top: Math.max(a.y, b.y) + 1 }); }
    }
    return q;
  }
}
/** The top of a way with its two sides going down into the ground. */
export function strip(k: Kit, r: Run, lod: number, deep: number) {
  const n = r.p.length - 1, m = lod > 1 ? Math.ceil(n / 2) : n; k.sheet(m, 1, (u, v) => r.at(u * n, 1 - 2 * v), { two: true }); if (deep) for (const c of [-1, 1]) k.sheet(m, 1, (u, v) => r.at(u * n, c, -deep * v), { two: true });
}
