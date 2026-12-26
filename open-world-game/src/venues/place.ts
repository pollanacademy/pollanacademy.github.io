/** One large place on its own level ground: its frame, its paving, what stands on it and what is solid. */
import type { Collider } from '../core/collide.ts';
import { Library, type Brush, type Model, type Spot } from '../city/library.ts';
import { addFloor } from '../island/deck.ts';
import { SITES, SQUARE, inside, outside, ready, type Level } from '../island/plan.ts';
import { claim, dip, register } from '../island/squares.ts';
import { L } from '../world/bake.ts';
import { rect } from './draw.ts';

const RAD = Math.PI / 180, key = (x: number, z: number) => Math.floor(x / SQUARE) * 1000 + Math.floor(z / SQUARE);
/** What is solid of a thing in its own frame: [x, z, radius] or [x, z, half x, half z]; the last entry of a longer one is its height. */
export type Solid = readonly (readonly number[])[];
/** Paved ground: middle, half sizes, height over the land. */
export type Pave = readonly [u: number, v: number, hu: number, hv: number, up: number];
export class Site {
  readonly l: Level; readonly spots: Spot[] = []; readonly paves: Pave[] = []; readonly walls: Collider[] = []; private solid: Record<string, Solid>; private rot: number;
  constructor(id: string, solid: Record<string, Solid>) { this.l = SITES.find(s => s.id === id)!; this.solid = solid; this.rot = -this.l.angle * RAD; }
  /** From the frame of the place to the map; turns too. */
  at(u: number, v: number) { return outside(this.l, u, v); }
  turn(r: number) { return r + this.rot; }
  /** Floors that are no plain rectangles: steps, ramps, a winding track. */
  extra?: (u: number, v: number) => number;
  /** Height one stands at. */
  up(u: number, v: number): number { let h = this.extra ? this.extra(u, v) : 0; for (const p of this.paves) if (Math.abs(u - p[0]) <= p[2] && Math.abs(v - p[1]) <= p[3]) h = Math.max(h, p[4]); return h; }
  floor = (x: number, z: number): number => { const p = inside(this.l, x, z), h = this.up(p.u, p.v); return h > 0 ? this.l.y + h : -1e9; };
  put(id: string, u: number, v: number, rot = 0, more: Partial<Spot> = {}) { const p = this.at(u, v); this.spots.push({ id, x: p.x, y: this.l.y + this.up(u, v), z: p.z, rot: this.turn(rot), ...more }); }
  /** On the ground itself: paving and what is drawn from the height of the land. */
  lay(id: string, u: number, v: number, rot = 0, y = 0) { this.put(id, u, v, rot, { y: this.l.y + y }); }
  /** Mown grass wherever nothing is paved, as few long pieces round the middle of the place. */
  lawn(more: readonly Pave[] = []): (b: Brush) => void {
    const { hx, hz } = this.l, all = [...this.paves, ...more], cut = (i: 0 | 1, h: number) => [...new Set([-h, h, ...all.flatMap(p => [p[i] - p[i + 2], p[i] + p[i + 2]]).filter(q => Math.abs(q) < h)].map(q => Math.round(q * 100) / 100))].sort((a, b) => a - b), U = cut(0, hx), V = cut(1, hz), o: number[][] = [];
    for (let j = 0; j + 1 < V.length; j++) { let a = -1; for (let i = 0; i < U.length; i++) { const u = (U[i] + U[i + 1]) / 2, v = (V[j] + V[j + 1]) / 2, free = i + 1 < U.length && !all.some(p => Math.abs(u - p[0]) < p[2] && Math.abs(v - p[1]) < p[3]); if (free && a < 0) a = i; if (!free && a >= 0) { o.push([U[a], V[j], U[i], V[j + 1]]); a = -1; } } }
    return ({ k }) => { k.mat(L.clip, 0xf4ffe6, { weather: 0, vary: 0 }); for (const [a, b, c, d] of o) rect(k, a, b, c, d, 0.025); };
  }
  /** Something solid that is part of a larger thing. */
  block(u0: number, v0: number, u1: number, v1: number, top: number) { const p = this.at((u0 + u1) / 2, (v0 + v1) / 2); this.walls.push({ t: 'b', x: p.x, z: p.z, hx: Math.abs(u1 - u0) / 2, hz: Math.abs(v1 - v0) / 2, rot: this.rot, top: this.l.y + top }); }
  colliders = (o: Spot): Collider[] => {
    const list = this.solid[o.id] ?? this.solid[o.id.replace(/ \d+$/, '')] ?? []; const c = Math.cos(o.rot), s = Math.sin(o.rot), k = o.s?.[0] ?? 1;
    return list.map(p => { const [a, b] = p, x = o.x + (a * c + b * s) * k, z = o.z + (-a * s + b * c) * k; return p.length < 4 ? { t: 'c', x, z, r: p[2] * k, top: o.y + 2.6 } : { t: 'b', x, z, hx: p[2] * k, hz: p[3] * k, rot: o.rot, top: o.y + (p[4] ?? 2.6) }; });
  };
  all(): Collider[] { return [...this.spots.flatMap(this.colliders), ...this.walls]; }
  /** Plugs it into the island. The drawn land sinks a little under paving, so that it never shows through. */
  open(models: Record<string, Model>, sheet = 6, /** metres its floor goes on beyond the edge */ more = 0) {
    const { l } = this, a = l.angle * RAD, ex = Math.abs(Math.cos(a)) * l.hx + Math.abs(Math.sin(a)) * l.hz, ez = Math.abs(Math.sin(a)) * l.hx + Math.abs(Math.cos(a)) * l.hz, id = l.id;
    ready(id); claim({ x: l.x, z: l.z, hx: l.hx + 1, hz: l.hz + 1, angle: l.angle }); addFloor({ x0: l.x - ex - more, z0: l.z - ez - more, x1: l.x + ex + more, z1: l.z + ez + more }, this.floor);
    dip((x, z) => { if (Math.abs(x - l.x) > ex || Math.abs(z - l.z) > ez) return 0; const p = inside(l, x, z); let d = 0; for (const q of this.paves) d = Math.max(d, Math.min(1, Math.min(q[2] - Math.abs(p.u - q[0]), q[3] - Math.abs(p.v - q[1])) / 4 - 0.25)); return d * 0.3; });
    let lib: Library | undefined; const at = new Map<number, Spot[]>(), fixed = new Map<number, Collider[]>(); for (const s of this.spots) { const k = key(s.x, s.z), q = at.get(k); if (q) q.push(s); else at.set(k, [s]); }
    for (const c of this.walls) { const k = key(c.x, c.z), q = fixed.get(k); if (q) q.push(c); else fixed.set(k, [c]); if (!at.has(k)) at.set(k, []); }
    const { spots, colliders } = this;
    register({
      id: 'venue ' + id, radius: { low: 260, medium: 360, high: 500, ultra: 620 }, has: sq => at.has(sq.i * 1000 + sq.j),
      async start(h) { const n = lib = new Library(); await n.build(h.ctx, h, h.tier, models, spots.length + 8, 'venue ' + id, h.tier ? 2048 : 1024, sheet); if (lib !== n) return n.dispose(); h.root.add(n.group); },
      make(sq) { const k = sq.i * 1000 + sq.j, q = at.get(k); if (!q) return null; const b = lib!, on = b.add(q); return { colliders: [...q.flatMap(colliders), ...(fixed.get(k) ?? [])], dispose: () => b.remove(on) }; },
      update(eye) { lib?.update(eye); }, stop() { lib?.dispose(); lib = undefined; },
    });
  }
}
