/**
 * What stands on the island is built square by square (64 m) as the player comes near, and taken away again behind.
 *
 *   register({ id: 'school', radius: 320, make: sq => ({ group, colliders, dispose }) });   // when your module loads
 *   claim({ x: 432, z: 235, hx: 66, hz: 120 });                                             // my trees, grass and crops stay out
 *
 * `make` is called once for every square inside the radius and gives null where it has nothing. If it takes longer than about
 * 3 ms, write it as a generator (`*make(sq) { ...; yield; ... return { group } }`): it goes on in the next frame at every `yield`.
 * One batch for a whole district instead of a group for each square: put it into the scene in `start`, let `make` add and `dispose` remove its
 * instances, and choose levels in `update`. `start` runs when the first square of the builder comes near, not while the game loads.
 * Rules: put only what lies inside the square into it (see `holds`), at world coordinates; same square, same result (use `sq.seed`);
 * share materials and geometry between squares and free only what is your own in `dispose`; group.matrixAutoUpdate is switched off here.
 */
import type * as THREE from 'three';
import { TOUCH } from '../core/device.ts';
import type { Collider, Collision } from '../core/collide.ts';
import type { Ctx, QualityId } from '../core/types.ts';
import type { Shared } from '../world/materials.ts';
import { SQUARE, inside } from './plan.ts';

export interface Square {
  /** Number of the square: it covers x from i*64 to (i+1)*64, z from j*64 to (j+1)*64. */ i: number; j: number;
  x0: number; z0: number; x1: number; z1: number; /** its middle */ x: number; z: number;
  /** Always the same for the same square. */ seed: number;
  /** 0 phones, 1 medium, 2 high and ultra. */ tier: number; quality: QualityId;
  holds(x: number, z: number): boolean;
}
export interface Made { group?: THREE.Object3D; /** solid while the square stands */ colliders?: readonly Collider[]; /** called when the square goes */ dispose?(): void; /** called every frame with the distance from the camera to the square (0 inside), to swap in a simpler version */ see?(distance: number): void }
type Make = Made | null | void;
/** What a builder may use: the group everything of the island hangs in, and the materials the town is built with. */
export interface Host { root: THREE.Object3D; ctx: Ctx; quality: QualityId; tier: number; built: THREE.Material; plant: THREE.Material; glass: THREE.Material; shared: Shared }
export interface Builder {
  id: string;
  /** Metres from the camera to the nearest edge of the square; one number, or one for each quality. */ radius: number | Record<QualityId, number>;
  make(sq: Square): Make | Generator<void, Make>;
  /** Is there anything of yours on this square? With it `start` waits until such a square is not far, and a phone calls `stop` long after the last one is left behind. Without it `start` runs as soon as the island opens, wherever that is. */ has?(sq: Square): boolean;
  /** Once, before its first square: build what all squares share. `make` waits until a promise given back is done. */ start?(host: Host): void | Promise<void>;
  /** Every frame after `start`. */ update?(eye: THREE.Vector3, dt: number): void;
  /** For a landmark seen from everywhere: `start` runs as soon as the island opens, wherever the player is. */ always?: boolean;
  /** Undo `start`: all squares are gone, the quality changes or the game ends. */ stop?(): void;
}
const builders: Builder[] = [];
/** From now on `b` builds its part of every square. Order counts: who registers first is built first. */
export function register(b: Builder): void { const i = builders.findIndex(o => o.id === b.id); if (i < 0) builders.push(b); else builders[i] = b; }

export interface Area { x: number; z: number; hx: number; hz: number; /** degrees, as in plan.ts */ angle?: number }
const areas: (Area & { angle: number; r: number })[] = [];
/** Keep trees, bushes, grass and crops of the open country off a piece of ground. A district nobody has claimed stays a meadow. */
export function claim(a: Area): void { areas.push({ ...a, angle: a.angle ?? 0, r: Math.hypot(a.hx, a.hz) }); }
const dips: ((x: number, z: number) => number)[] = [], covers: ((x: number, z: number) => boolean)[] = [], shelters: ((x: number, y: number, z: number) => number)[] = [];
/** Lower the drawn land under ground of your own, so that grass never shows through it: metres to take off at a point. Feet and wheels keep the true height. */
export function dip(f: (x: number, z: number) => number): void { dips.push(f); }
/** Ground of your own hides the land completely here, whatever the angle: close to the eye the land is not drawn there at all. Your ground must stand by the time the eye is 300 m away. */
export function cover(f: (x: number, z: number) => boolean): void { covers.push(f); }
export function covered(x: number, z: number): boolean { for (const f of covers) if (f(x, z)) return true; return false; }
/** Where houses close the view the land may be coarser: 1 for an open view down to about 0.45 in a narrow street, for an eye at x, y, z. */
export function shelter(f: (x: number, y: number, z: number) => number): void { shelters.push(f); }
export function openness(x: number, y: number, z: number): number { let k = 1; for (const f of shelters) k = Math.min(k, f(x, y, z)); return Math.max(0.35, k); }
export function dipAt(x: number, z: number): number { let d = 0; for (const f of dips) d = Math.max(d, f(x, z)); return d; }
const mouths: { x: number; z: number; half: number; to?: readonly [number, number] }[] = [];
/** A street of yours meets one of the ROADS here (a point on its middle line or its edge): kerb, edge line and flagstones stay open over `half` metres to both sides. `to`: for a street that ends here, square to the road towards its side; the other side stays closed. Call it when the module loads. */
export function mouth(x: number, z: number, half: number, to?: readonly [number, number]): void { mouths.push({ x, z, half, to }); }
/** Metres along the road to the nearest such opening; below 0 inside it. `edge`: for a point at the edge of the road, only openings on its side count. */
export function toMouth(x: number, z: number, side: number, edge = false): number { let d = 99; for (const m of mouths) { if (edge && m.to && (x - m.x) * m.to[0] + (z - m.z) * m.to[1] < 0) continue; const e = Math.hypot(m.x - x, m.z - z); if (e < side + 9) d = Math.min(d, e - m.half); } return d; }
/** Is this ground taken, or closer than `more` metres to ground that is? */
export function claimed(x: number, z: number, more = 0): boolean {
  for (const a of areas) { if (Math.abs(x - a.x) > a.r + more || Math.abs(z - a.z) > a.r + more) continue; const p = inside({ id: '', y: 0, ...a }, x, z); if (Math.abs(p.u) < a.hx + more && Math.abs(p.v) < a.hz + more) return true; }
  return false;
}

const TIER: Record<QualityId, number> = { low: 0, medium: 1, high: 2, ultra: 2 };
export function squareAt(i: number, j: number, quality: QualityId): Square {
  const x0 = i * SQUARE, z0 = j * SQUARE, x1 = x0 + SQUARE, z1 = z0 + SQUARE;
  return { i, j, x0, z0, x1, z1, x: x0 + SQUARE / 2, z: z0 + SQUARE / 2, seed: ((i + 512) * 7919 + (j + 512) * 104729) % 1000003, tier: TIER[quality], quality, holds: (x, z) => x >= x0 && x < x1 && z >= z0 && z < z1 };
}

/** Metres before its first square comes into reach that a builder starts: many for a short reach, few for a long one. And ms without any square after which a phone lets it go. */
const lead = (reach: number) => Math.max(60, Math.min(300, 640 - reach)), REST = 60000;
interface Slot { b: Builder; sq: Square; run?: Generator<void, Make>; made?: Make; done: boolean }
const isRun = (v: unknown): v is Generator<void, Make> => typeof (v as Generator)?.next === 'function';

/** Builders whose start is still under way, also from an island that has just been cleared away: they keep one state each, so the next start waits for it. */
const starting = new Set<Builder>();

/** Builds and removes; one of these runs in the game. */
export class Squares {
  private live = new Map<string, Slot>(); private want: { k: string; b: Builder; i: number; j: number; d: number }[] = [];
  private at = { i: NaN, j: NaN, n: -1 }; private quality: QualityId; private root: THREE.Object3D; private col?: Collision; private host?: Host; private state = new Map<Builder, 'wait' | 'ready' | 'broken'>();
  private known = new Map<Builder, Map<number, boolean>>(); /** Builders with something ahead. */ private soon = new Set<Builder>(); /** Since when a builder has had nothing to do. */ private idle = new Map<Builder, number>(); private look = 0; private small: boolean;
  constructor(root: THREE.Object3D, quality: QualityId, col?: Collision, host?: Host, small = TOUCH) { this.small = small; this.root = root; this.quality = quality; this.col = col; this.host = host; }
  /** The colliders of the game may come later than the pictures. */
  solids(col: Collision) { if (this.col === col) return; this.col = col; for (const s of this.live.values()) if (s.made?.colliders) col.add(s.made.colliders); }
  setQuality(q: QualityId) { if (q === this.quality) return; this.quality = q; this.clear(); }
  clear() { for (const [k, s] of this.live) this.drop(k, s); this.at.i = NaN; this.known.clear(); this.idle.clear(); for (const [b, st] of this.state) { this.state.delete(b); if (st === 'ready') b.stop?.(); } } // one that is still starting is stopped as soon as it has started
  /** Is this builder ready for squares? Starts it the first time. */
  private ready(b: Builder): boolean {
    if (!b.start || !this.host) return true; const st = this.state.get(b); if (st) return st === 'ready'; if (starting.has(b)) return false;
    // three.js measures a batch once, before the first house stands in it, and would never show it again: each piece is tested by itself instead
    const go = () => { this.state.set(b, 'ready'); this.host!.root.traverse(o => { if ((o as THREE.BatchedMesh).isBatchedMesh) o.frustumCulled = false; }); };
    const bad = (e: unknown) => { starting.delete(b); console.error(`island: start of ${b.id}`, e); if (this.state.get(b) === 'wait') this.state.set(b, 'broken'); }; this.state.set(b, 'wait');
    try { const p = b.start(this.host); if (!p) go(); else { starting.add(b); p.then(() => { starting.delete(b); if (this.state.get(b) === 'wait') go(); else b.stop?.(); }, bad); } } catch (e) { bad(e); }
    return this.state.get(b) === 'ready';
  }
  /** Squares still to build near the camera. */
  get open(): number { return this.want.filter(w => this.state.get(w.b) !== 'broken').length; }
  /** The same, only within `m` metres. */
  openIn(m: number): number { return this.want.filter(w => w.d <= m && this.state.get(w.b) !== 'broken').length; }
  get count(): number { return this.live.size; }

  private drop(k: string, s: Slot) { this.live.delete(k); const m = s.made; if (!m) return; if (m.group) this.root.remove(m.group); if (m.colliders) this.col?.remove(m.colliders); m.dispose?.(); }
  private finish(s: Slot, m: Make) {
    s.done = true; s.made = m; s.run = undefined; if (!m) return;
    if (m.group) { m.group.updateMatrixWorld(true); m.group.traverse(o => { o.matrixAutoUpdate = false; o.matrixWorldAutoUpdate = false; }); this.root.add(m.group); }
    if (m.colliders) this.col?.add(m.colliders);
  }
  private has(b: Builder, i: number, j: number): boolean { if (!b.has) return true; let m = this.known.get(b); if (!m) this.known.set(b, m = new Map()); const k = i * 4096 + j; let y = m.get(k); if (y === undefined) m.set(k, y = b.has(squareAt(i, j, this.quality))); return y; }
  /** A phone has no room for the city, the villages and the coast at once: what has been out of reach for a while goes, and is built again on the way back. */
  private tidy(now: number) {
    if (now < this.look) return; this.look = now + 2000; const busy = new Set<Builder>(this.soon); for (const s of this.live.values()) busy.add(s.b); for (const w of this.want) busy.add(w.b);
    for (const [b, st] of this.state) { if (st !== 'ready' || !b.has || b.always || busy.has(b)) { this.idle.delete(b); continue; } const t = this.idle.get(b); if (t === undefined) this.idle.set(b, now); else if (now - t > REST) { this.idle.delete(b); this.state.delete(b); b.stop?.(); } }
  }
  private reach(b: Builder) { return typeof b.radius === 'number' ? b.radius : b.radius[this.quality]; }
  private plan(x: number, z: number) {
    const gap = (i: number, j: number) => Math.hypot(Math.max(i * SQUARE - x, 0, x - (i + 1) * SQUARE), Math.max(j * SQUARE - z, 0, z - (j + 1) * SQUARE)); this.want.length = 0; this.soon.clear();
    for (const b of builders) {
      const r = this.reach(b), far = b.has ? r + lead(r) : r, n = Math.ceil(far / SQUARE) + 1, ci = this.at.i, cj = this.at.j;
      for (let i = ci - n; i <= ci + n; i++) for (let j = cj - n; j <= cj + n; j++) { const d = gap(i, j); if (d > far || !this.has(b, i, j)) continue; if (b.has) this.soon.add(b); if (d > r) continue; const k = `${b.id}:${i}:${j}`; if (!this.live.get(k)?.done) this.want.push({ k, b, i, j, d }); }
    }
    this.want.sort((a, b) => a.d - b.d);
    for (const [k, s] of this.live) if (gap(s.sq.i, s.sq.j) > this.reach(s.b) + SQUARE * 0.75) this.drop(k, s);
  }
  /** Goes on building for about `ms` milliseconds. Call every frame; with a large number while the game loads. */
  update(x: number, z: number, ms: number, eye?: THREE.Vector3, dt = 0) {
    if (eye) for (const [b, st] of this.state) if (st === 'ready') b.update?.(eye, dt);
    const i = Math.floor(x / SQUARE), j = Math.floor(z / SQUARE);
    if (i !== this.at.i || j !== this.at.j || builders.length !== this.at.n) { this.at.i = i; this.at.j = j; this.at.n = builders.length; this.plan(x, z); }
    for (const b of builders) if (b.always || this.soon.has(b)) this.ready(b);
    if (this.small) this.tidy(performance.now());
    const end = performance.now() + ms;
    while (this.want.length) {
      const at = this.want.findIndex(w => this.ready(w.b)); if (at < 0) break; const w = this.want[at]; let s = this.live.get(w.k);
      try {
        if (!s) { this.live.set(w.k, s = { b: w.b, sq: squareAt(w.i, w.j, this.quality), done: false }); const m = w.b.make(s.sq); if (isRun(m)) s.run = m; else this.finish(s, m); }
        if (s.run) { const r = s.run.next(); if (r.done) this.finish(s, r.value); }
      } catch (e) { console.error(`island: ${w.k}`, e); this.finish(s!, null); } // one bad square must not stop the rest
      if (s!.done) this.want.splice(at, 1);
      if (performance.now() > end) break;
    }
    for (const s of this.live.values()) if (s.made?.see) { const q = s.sq; s.made.see(Math.hypot(Math.max(q.x0 - x, 0, x - q.x1), Math.max(q.z0 - z, 0, z - q.z1))); }
  }
}
