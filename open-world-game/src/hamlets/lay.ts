/** Laying out a place on one of the level DISTRICTS of island/plan.ts, measured along its own sides: u to the right, v towards the front, both from its middle. No graphics. */
import type { Model, Spot } from '../city/library.ts';
import type { Collider } from '../core/collide.ts';
import { DISTRICTS, SITES, inside, outside, type District } from '../island/plan.ts';
import type { Area } from '../island/squares.ts';
import type { Extra, Scene } from '../life/scenes.ts';

const { PI, sin, cos, atan2 } = Math;
/** What is in the way, in the frame of the thing: x, z, radius; or x, z, half sizes along x and z, and perhaps its height. */
export type Solid = readonly (readonly number[])[];
export interface Thing extends Model { solid?: Solid }
type Who = Omit<Extra, 'scene'>; export type Group = Omit<Scene, 'x' | 'z' | 'who'> & { who: Who[] };
/** Ground of ours that lies higher than the land: middle, half sizes, height over the land at both ends along u or v. */
export interface Pad { u: number; v: number; hu: number; hv: number; h: (u: number, v: number) => number }

export class Plot {
  readonly spots: Spot[] = []; readonly groups: Group[] = []; readonly claims: Area[] = []; readonly pads: Pad[] = []; readonly bars: Collider[] = []; readonly lamps: { x: number; y?: number; z: number; rot: number }[] = [];
  readonly d: District; readonly models: Record<string, Thing>; readonly a: number;
  constructor(id: string, models: Record<string, Thing>) { this.d = ([...DISTRICTS, ...SITES] as District[]).find(q => q.id === id)!; this.models = Object.fromEntries(Object.entries(models).map(([k, m]) => [k, { ...m, draw: b => m.draw(b.tier || b.lod ? b : { ...b, lod: 1 }) } satisfies Thing])); // on low nothing is drawn finer than from some way off
     this.a = this.d.angle * PI / 180; }
  at(u: number, v: number) { return outside(this.d, u, v); }
  /** The things as the library gets them: on low they turn plain a little sooner. */
  fit(tier: number): Record<string, Thing> { return tier ? this.models : Object.fromEntries(Object.entries(this.models).map(([k, m]) => [k, { ...m, reach: [m.reach[0] * 0.7, m.reach[1] * 0.7, ...m.reach.slice(2)] as unknown as Thing['reach'] }])); }
  /** Height over the land of what one walks on. */
  lift(u: number, v: number): number { let h = 0; for (const p of this.pads) if (Math.abs(u - p.u) <= p.hu && Math.abs(v - p.v) <= p.hv) h = Math.max(h, p.h(u - p.u, v - p.v)); return h; }
  only(p: Pad, x: number, z: number): number { const q = inside(this.d, x, z); return Math.abs(q.u - p.u) <= p.hu && Math.abs(q.v - p.v) <= p.hv ? this.d.y + p.h(q.u - p.u, q.v - p.v) : -1e9; }
  floor = (x: number, z: number): number => { const p = inside(this.d, x, z), h = this.lift(p.u, p.v); return h > 0 ? this.d.y + h : -1e9; };
  pad(u: number, v: number, hu: number, hv: number, h: number | ((u: number, v: number) => number)) { this.pads.push({ u, v, hu, hv, h: typeof h === 'number' ? () => h : h }); }
  /** `turn` 0 looks along +v. `up` in metres over the land; left out, it stands on what is there. */
  put(id: string, u: number, v: number, turn = 0, up?: number, s?: number): this { const p = this.at(u, v); this.spots.push({ id, x: p.x, z: p.z, y: this.d.y + (up ?? this.lift(u, v)), rot: turn - this.a, ...(s ? { s: [s, s, s] as const } : {}) }); return this; }
  /** A lamp with its light: see lampsAt. */
  light(u: number, v: number, turn = 0, up?: number) { const p = this.at(u, v); this.lamps.push({ x: p.x, z: p.z, y: this.d.y + (up ?? this.lift(u, v)), rot: turn - this.a }); }
  claim(u: number, v: number, hx: number, hz: number) { const p = this.at(u, v); this.claims.push({ x: p.x, z: p.z, hx, hz, angle: this.d.angle }); }
  /** Something low and long in the way from one point to another. */
  bar(u0: number, v0: number, u1: number, v1: number, thick: number, top: number) { const n = Math.max(1, Math.ceil(Math.hypot(u1 - u0, v1 - v0) / 8)), l = Math.hypot(u1 - u0, v1 - v0) / n / 2; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, p = this.at(u0 + (u1 - u0) * t, v0 + (v1 - v0) * t); this.bars.push({ t: 'b', x: p.x, z: p.z, hx: l, hz: thick, rot: -this.a - atan2(v1 - v0, u1 - u0), top: this.d.y + top }); } }
  /** Somebody at (u, v) who looks at the point (tu, tv). */
  who(does: Extra['does'], role: Extra['role'], u: number, v: number, tu: number, tv: number, more: Partial<Who> = {}): Who { const p = this.at(u, v); return { does, role, x: p.x, z: p.z, yaw: atan2(u - tu, v - tv) - this.a, ...more }; }
  group(worth: number, who: Who[], ring?: readonly [u: number, v: number, r: number]) { const p = ring && this.at(ring[0], ring[1]); this.groups.push({ worth, who, ...(ring ? { ring: [p!.x, p!.z, ring[2]] as const } : {}) }); }
  /** A point of a thing that stands at (u, v) turned by `turn`. */
  of(u: number, v: number, turn: number, x: number, z: number): [number, number] { return [u + x * cos(turn) + z * sin(turn), v - x * sin(turn) + z * cos(turn)]; }
  colliders = (o: Spot): Collider[] => (this.models[o.id].solid ?? []).map(p => { const k = o.s?.[0] ?? 1, c = cos(o.rot) * k, s = sin(o.rot) * k, x = o.x + p[0] * c + p[1] * s, z = o.z - p[0] * s + p[1] * c; return p.length < 4 ? { t: 'c', x, z, r: p[2] * k, top: o.y + 2.6 } : { t: 'b', x, z, hx: p[2] * k, hz: p[3] * k, rot: o.rot, top: o.y + (p[4] ?? 2.6) }; });
}
