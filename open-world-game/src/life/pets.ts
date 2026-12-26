/** The town's cats and dogs: where they live, what they do with the day, and how they get out of the way. The same seed always gives the same day. */
import * as THREE from 'three';
import type { Collision } from '../core/collide.ts';
import { floorAt } from '../core/ground.ts';
import { rng } from '../core/noise.ts';
import { BONES, bones, poseOf, stride, toward, type Act, type Coat, type Herd, type Pose, type Stir } from './beast.ts';
import type { Mover, Ridden, Watcher } from './crowd.ts';
import type { Feet } from './feet.ts';
import { onRoad } from './paths.ts';

/** `sleeper` spends the day lying in the one spot. */
interface Home extends Coat { x: number; z: number; yaw: number; r: number; sleeper?: boolean }
const CAT = { nose: 0xc98a80 }, TAN = { kind: 'dog', mark: 0, dark: 0x7a4c26, light: 0xe6d3b2, eye: 0x4a2611, nose: 0x14110f } as const;
export const HOMES: readonly Home[] = [
  { ...CAT, kind: 'cat', mark: 1, base: 0x8d7a62, dark: 0x2c231b, light: 0xcbbda4, eye: 0xa9b23c, x: -18.9, z: -103.4, yaw: 2.6, r: 5 },
  { ...CAT, kind: 'cat', mark: 2, base: 0xc7803a, dark: 0x211d1c, light: 0xeee8dd, eye: 0xc79a2e, x: -39.6, z: -92.6, yaw: -1.2, r: 5.5 },
  { ...CAT, kind: 'cat', mark: 3, base: 0x1f1e20, dark: 0x141315, light: 0xefece6, eye: 0xb8bb3a, x: 38.2, z: -79.3, yaw: 2.9, r: 5 },
  { ...CAT, kind: 'cat', mark: 1, base: 0xcf8f4c, dark: 0x9c5522, light: 0xf0dcc0, eye: 0xc98f2c, x: 20.6, z: -108.2, yaw: 0.6, r: 5 },
  { ...TAN, base: 0xc08a4e, x: -13.75, z: -105, yaw: -1.25, r: 4, sleeper: true },
  { kind: 'dog', mark: 3, base: 0x232020, dark: 0x151313, light: 0xb87a42, eye: 0x4a2611, nose: 0x100e0d, x: 9.6, z: -97.4, yaw: -0.8, r: 8 },
  { ...TAN, mark: 4, base: 0xa5683a, dark: 0x2c1a10, light: 0xc99a6a, x: -26.6, z: -140.1, yaw: 0.4, r: 8 },
];
/** Half a body's width, for walls. */
const WIDE = { cat: 0.13, dog: 0.24 }, FAST = { cat: 5.4, dog: 6 }, EASY = { cat: 0.62, dog: 1.05 };
const PI2 = Math.PI * 2, turn = (a: number) => { a %= PI2; return a > Math.PI ? a - PI2 : a < -Math.PI ? a + PI2 : a; }, clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

export class Pet {
  readonly i: number; readonly home: Home; x: number; z: number; y: number; yaw: number; /** m/s really covered */ v = 0; act: Act; clock = 0;
  gx = 0; gz = 0; pace = 0; /** seconds it still eats, and how far the head is down at the bowl */ eat = 0; dip = 0; /** seconds before it may be startled anew */ calm = 0; look = 0; gaze = 0; glance = 0; blink = 3; phase = 0; bend = 0; wag = 0; keen = 0; slope = 0; stuck = 0; pose: Pose; hid = false; /** seconds yet of being petted, how much it shows (0..1), and how long it stays unafraid of who did it */ fond = 0; joy = 0; trust = 0;
  constructor(i: number, h: Home) { this.i = i; this.home = h; this.x = h.x; this.z = h.z; this.yaw = h.yaw; this.y = floorAt(h.x, h.z); this.act = h.sleeper ? 'sleep' : i % 2 ? 'sit' : 'stand'; this.pose = poseOf(h.kind, this.act); this.clock = 3 + i * 2.3; }
  get moving() { return this.act === 'walk' || this.act === 'run'; }
}
interface Walker { x: number; z: number; vx: number; vz: number }
interface Wheels { x: number; z: number; yaw: number; v: number; r: number }

export class Pets {
  readonly all: Pet[] = HOMES.map((h, i) => new Pet(i, h)); private col: Collision; private R = rng(29); private q = { x: 0, z: 0 }; private wheels: Wheels[] = []; private n = 0; private time = 0;
  constructor(col: Collision) { this.col = col; }

  step(dt: number, player: Watcher, on: Ridden | null | undefined, traffic: readonly Mover[], people: readonly Walker[] = [], out = people.length) {
    this.time += dt; this.n = 0; if (on && Math.abs(on.v) > 1.2) this.drive(on.x, on.z, on.yaw, on.v, on.r ?? 0.4); for (const m of traffic) if (m.v > 1.2) this.drive(m.x, m.z, m.yaw, m.v, m.half);
    for (const p of this.all) this.live(p, dt, player, !on, people, out);
  }
  /** The one within an arm's reach that would let itself be petted now. */
  near(x: number, z: number): Pet | null {
    let best: Pet | null = null, most = 1.35; for (const p of this.all) { const h = this.head(p), d = p.act === 'lie' || p.act === 'sleep' ? Math.hypot(h.x - x, h.z - z) + 0.45 : Math.hypot(p.x - x, p.z - z); if (d < most && p.fond <= 0 && p.act !== 'run' && Math.abs(floorAt(x, z) - p.y) < 0.4) { most = d; best = p; } } return best;
  }
  /** Where its head is, near enough. */
  head(p: Pet) { const l = p.home.kind === 'cat' ? 0.16 : 0.32; return { x: p.x - Math.sin(p.yaw) * l, z: p.z - Math.cos(p.yaw) * l }; }
  /** Somebody at this place pets it: it comes up to the hand, unless it is lying down, looks up and enjoys it for a moment. */
  /** Who was petted last: that one is fed. */ last: Pet | null = null;
  /** Eats from a bowl for some seconds, and is trusting for a while after. */
  feed() { const p = this.last; if (p) { p.eat = 9; p.fond = 10; p.trust = 40; if (p.act === 'lie' || p.act === 'sleep') p.act = 'stand'; p.clock = 12; } return p; }
  pet(p: Pet, x: number, z: number) {
    this.last = p;     p.fond = 3.4; p.trust = 9; const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), far = d - (p.home.kind === 'cat' ? 0.54 : 0.76);
    if (far > 0.05 && p.act !== 'lie' && p.act !== 'sleep' && this.reach(p, dx / d, dz / d, far) > far - 0.02) { this.go(p, dx / d, dz / d, far, EASY[p.home.kind] * 1.35); p.keen = 0; return; }
    this.rest(p);
  }
  private rest(p: Pet) { p.act = p.act === 'sleep' ? 'lie' : p.act === 'groom' ? 'sit' : p.act === 'walk' || p.act === 'stretch' ? 'stand' : p.act; p.clock = p.fond + 1.5 + this.R() * 2; }
  private drive(x: number, z: number, yaw: number, v: number, r: number) { const w = (this.wheels[this.n++] ??= { x: 0, z: 0, yaw: 0, v: 0, r: 0 }); if (v < 0) { yaw += Math.PI; v = -v; } w.x = x; w.z = z; w.yaw = yaw; w.v = v; w.r = r; }
  /** The vehicle that will come too close soonest, if it keeps going the way it goes. */
  private threat(p: Pet): Wheels | null {
    let best: Wheels | null = null, soon = 1.7; const room = p.act === 'sleep' ? 0.9 : p.home.kind === 'cat' ? 2 : 1.4;
    for (let i = 0; i < this.n; i++) { const w = this.wheels[i], dx = p.x - w.x, dz = p.z - w.z; if (dx * dx + dz * dz > 900) continue; const s = Math.sin(w.yaw), c = Math.cos(w.yaw), along = -s * dx - c * dz, off = Math.abs(c * dx - s * dz); if (off > w.r + room || along < -1.3) continue; const t = Math.max(0, along - 1.2) / w.v; if (t < soon) { soon = t; best = w; } }
    return best;
  }
  private free(p: Pet, x: number, z: number): boolean { const q = this.q, r = WIDE[p.home.kind]; q.x = x; q.z = z; this.col.resolve(q, r); return Math.abs(q.x - x) + Math.abs(q.z - z) < 0.004 && onRoad(x, z) < -0.45; }
  /** How far one can go in a straight line before something is in the way, up to `most`. */
  private reach(p: Pet, sx: number, sz: number, most: number): number {
    let d = 0, y = floorAt(p.x, p.z); while (d < most) { const n = Math.min(most, d + 0.18), x = p.x + sx * n, z = p.z + sz * n, h = floorAt(x, z); if (Math.abs(h - y) > 0.07 || !this.free(p, x, z)) break; y = h; d = n; } return d;
  }
  private go(p: Pet, sx: number, sz: number, d: number, pace: number) { p.gx = p.x + sx * d; p.gz = p.z + sz * d; p.pace = pace; p.act = pace > 2 ? 'run' : 'walk'; p.clock = d / pace + 1.5; p.stuck = 0; }
  private flee(p: Pet, w: Wheels) {
    const s = Math.sin(w.yaw), c = Math.cos(w.yaw), side = c * (p.x - w.x) - s * (p.z - w.z) < 0 ? -1 : 1, off = this.R() * 0.4; let best = -1e9, bx = 0, bz = 0, bd = 0;
    for (let i = 0; i < 16; i++) { const a = (i + off) / 16 * PI2, x = Math.sin(a), z = Math.cos(a), d = this.reach(p, x, z, 5.5); if (d < 0.35) continue; const out = (c * x - s * z) * side, score = Math.min(out * d, 2.6) * 2 + d * 0.35 + (-s * x - c * z) * 0.6 - Math.abs(turn(Math.atan2(-x, -z) - p.yaw)) * 0.25 - Math.hypot(p.x + x * d - p.home.x, p.z + z * d - p.home.z) * 0.08; if (score > best) { best = score; bx = x; bz = z; bd = d; } }
    if (bd) this.go(p, bx, bz, bd, FAST[p.home.kind]); p.calm = 0.35; p.keen = 4;
  }
  private yieldTo(p: Pet, x: number, z: number, fast: boolean) {
    const dx = p.x - x, dz = p.z - z, a0 = Math.atan2(dx, dz); let best = 0, ba = a0; for (const t of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) { const d = this.reach(p, Math.sin(a0 + t), Math.cos(a0 + t), 2.2) - Math.abs(t) * 0.35; if (d > best) { best = d; ba = a0 + t; } }
    if (best > 0.3) this.go(p, Math.sin(ba), Math.cos(ba), best, fast ? FAST[p.home.kind] * 0.8 : EASY[p.home.kind] * 1.7); p.calm = 0.8;
  }
  /** Something to do next. */
  private choose(p: Pet, pl: Watcher, afoot: boolean) {
    const h = p.home, r = this.R(), was = p.act, cat = h.kind === 'cat', away = Math.hypot(p.x - h.x, p.z - h.z);
    if (h.sleeper && !(away > 0.25)) { p.act = 'sleep'; p.clock = 1e9; return; }
    if ((was === 'lie' || was === 'sit') && r < 0.4) { p.act = 'stretch'; p.clock = 2.6; return; }
    const near = Math.hypot(pl.x - p.x, pl.z - p.z), kind = !cat && afoot && near < 7 && near > 1.9 && Math.hypot(pl.vx, pl.vz) < 0.6;
    if (h.sleeper || kind && r < 0.45 || was !== 'walk' && r < 0.8) for (let i = 0; i < 9; i++) {
      let gx = h.x, gz = h.z; if (kind && i < 2) { gx = pl.x + (p.x - pl.x) / near * 1.3; gz = pl.z + (p.z - pl.z) / near * 1.3; } else if (!(h.sleeper && i < 1)) { const a = this.R() * PI2, d = (h.sleeper ? 1.6 : h.r) * Math.sqrt(this.R()); gx += Math.sin(a) * d; gz += Math.cos(a) * d; }
      const dx = gx - p.x, dz = gz - p.z, d = Math.hypot(dx, dz); if (d < (h.sleeper ? 0.1 : 0.8)) continue; if (this.reach(p, dx / d, dz / d, d) >= d - 0.01) { this.go(p, dx / d, dz / d, d, EASY[h.kind] * (0.85 + this.R() * 0.4)); return; }
    }
    const k = this.R(); p.act = cat ? (k < 0.45 ? 'sit' : k < 0.65 ? 'groom' : k < 0.88 ? 'lie' : 'stand') : k < 0.4 ? 'sit' : k < 0.65 ? 'lie' : 'stand'; p.clock = p.act === 'stand' ? 2 + this.R() * 3 : 6 + this.R() * 12;
  }
  private live(p: Pet, dt: number, pl: Watcher, afoot: boolean, people: readonly Walker[], out: number) {
    const h = p.home; p.clock -= dt; p.calm -= dt; p.keen -= dt; p.fond -= dt; p.trust -= dt; const sx = p.x, sz = p.z;
    if (p.calm <= 0) {
      const w = this.threat(p); if (w) { p.fond = p.trust = p.eat = 0; this.flee(p, w); }
      else if (p.act !== 'run' && p.fond <= 0) {
        const d = Math.hypot(pl.x - p.x, pl.z - p.z), v = Math.hypot(pl.vx, pl.vz); if (afoot && p.trust <= 0 && Math.abs(pl.y - p.y) < 1.2 && (d < (h.kind === 'cat' ? 0.6 : 0.7) || h.kind === 'cat' && v > 3 && d < 1.8)) this.yieldTo(p, pl.x, pl.z, v > 3);
        else for (let i = 0; i < out; i++) { const q = people[i], dx = p.x - q.x, dz = p.z - q.z; if (Math.abs(dx) > 0.9 || Math.abs(dz) > 0.9) continue; if (dx * q.vx + dz * q.vz > 0.05 && dx * dx + dz * dz < 0.75) { this.yieldTo(p, q.x, q.z, false); break; } }
      }
    }
    if (p.clock <= 0) this.choose(p, pl, afoot);
    let bend = 0; if (p.moving) {
      const dx = p.gx - p.x, dz = p.gz - p.z, d = Math.hypot(dx, dz); if (d < 0.12 && p.fond > 0) this.rest(p); else if (d < 0.12) { p.act = p.act === 'run' ? 'stand' : 'walk'; p.clock = 0; if (p.keen > 0) { p.act = 'stand'; p.clock = 1.6 + this.R() * 2; } else this.choose(p, pl, afoot); }
      else {
        const a = turn(Math.atan2(-dx, -dz) - p.yaw), fast = p.act === 'run', rate = (fast ? 11 : 3.2) * dt, st = clamp(a, -rate, rate); p.yaw = turn(p.yaw + st); bend = clamp(a, -1, 1);
        const want = Math.min(p.pace, d * 5 + 0.15) * clamp(1.25 - Math.abs(a) * (fast ? 0.35 : 0.9), 0.12, 1), v = p.v + clamp(want - p.v, -14 * dt, (fast ? 22 : 2.6) * dt), hx = fast ? dx / d : -Math.sin(p.yaw), hz = fast ? dz / d : -Math.cos(p.yaw), q = this.q;
        q.x = p.x + hx * v * dt; q.z = p.z + hz * v * dt; this.col.resolve(q, WIDE[h.kind]); p.x = q.x; p.z = q.z; const real = Math.hypot(p.x - sx, p.z - sz) / dt; p.v = v; if (real < v * 0.3 && v > 0.2) { p.stuck += dt; if (p.stuck > 0.5) { p.act = 'stand'; p.clock = 0.8; } } else p.stuck = 0;
      }
    }
    if (!p.moving) p.v = Math.max(0, p.v - 9 * dt); const real = Math.hypot(p.x - sx, p.z - sz) / Math.max(dt, 1e-4);
    p.phase = (p.phase + Math.min(real, p.v + 0.5) * dt / stride(h.kind, real)) % 1; p.y += (floorAt(p.x, p.z) - p.y) * Math.min(1, dt * 14); p.bend += (bend * (p.moving ? 1 : 0) - p.bend) * Math.min(1, dt * 6);
    // where it looks: at whoever is close, else about
    const px = pl.x - p.x, pz = pl.z - p.z, d = Math.hypot(px, pz); p.glance -= dt; if (p.glance <= 0) { p.glance = 1.5 + this.R() * 4; p.gaze = (this.R() - 0.5) * 1.7; }
    const at = turn(Math.atan2(-px, -pz) - p.yaw), see = d < (p.keen > 0 ? 14 : 5.5) && Math.abs(at) < 2, still = p.act === 'groom' || p.act === 'sleep' || p.act === 'run' || p.act === 'stretch', want = p.fond > 0 ? clamp(at, -1.15, 1.15) : p.act === 'sleep' && h.kind === 'dog' ? 0.32 : still ? 0 : see && !p.moving ? clamp(at, -1.15, 1.15) : p.moving ? bend * 0.5 : p.gaze; p.look += (want - p.look) * Math.min(1, dt * 4.5);
    if (p.eat > 0 && !p.moving) p.eat -= dt; p.dip += ((p.eat > 0 && !p.moving ? 1 : 0) - p.dip) * Math.min(1, dt * 4); if (p.dip > 0.01) p.look *= 1 - p.dip;
    p.joy += ((p.fond > 0 && p.eat <= 0 && !p.moving ? 1 : 0) - p.joy) * Math.min(1, dt * 3.5); p.wag += ((h.kind === 'dog' && afoot && d < 3.5 && !still ? 1 : 0) - p.wag) * Math.min(1, dt * 3); p.blink -= dt; if (p.blink < -0.16) p.blink = 1.5 + this.R() * 5;
    toward(p.pose, TARGET[h.kind][p.act], 1 - Math.exp(-dt * (p.act === 'run' ? 14 : p.act === 'sleep' || p.act === 'lie' ? 2.6 : 5)));
  }
  /** Put one into a mood, for pictures and tests. */
  force(i: number, act: Act, seconds = 1e9) { const p = this.all[i]; p.act = act; p.clock = seconds; p.v = 0; p.gx = p.x; p.gz = p.z; }

  /** `seen` gives the distance, or -1 for what need not be drawn. */
  draw(herd: Herd, feet: Feet, seen: (x: number, z: number) => number, beat: number) {
    let any = false;
    for (const p of this.all) {
      const d = seen(p.x, p.z), o = p.i * BONES; if (d < 0 || d > 60) { if (!p.hid) { p.hid = true; for (let i = 0; i < BONES; i++) herd.mats[o + i].makeScale(0, 0, 0); } continue; } any = true; const cat = p.home.kind === 'cat';
      const lie = p.act === 'sleep', dark = Math.min(1, (30 - d) / 10); if (dark > 0) feet.add(p.x, p.y, p.z, dark, p.yaw + (lie ? Math.PI / 2 : 0), 1, cat ? 0.5 : lie ? 1.1 : 0.85);
      if (!p.hid && d > 25 && (beat + p.i) % 2) continue; p.hid = false; const s = Math.sin(p.yaw), c = Math.cos(p.yaw), l = cat ? 0.13 : 0.22, up = Math.atan((floorAt(p.x - s * l, p.z - c * l) - floorAt(p.x + s * l, p.z + c * l)) / (2 * l)); p.slope += (clamp(up, -0.5, 0.5) - p.slope) * 0.25;
      stir.phase = p.phase; stir.speed = p.moving ? p.v : 0; stir.time = this.time + p.i * 3.1; stir.look = p.look; stir.bend = p.bend; stir.wag = p.wag; stir.blink = p.blink < 0 ? Math.sin(clamp(-p.blink / 0.16, 0, 1) * Math.PI) : 0;
      const g = p.pose, nod = p.act === 'groom' && cat ? Math.sin(this.time * 7) * 0.13 : 0, { head, lids, up: tail, ears, neck } = g; g.head += nod;
      if (p.dip > 0.01) { g.neck -= p.dip * (cat ? 1.0 : 1.15); g.head -= p.dip * (0.75 + 0.09 * Math.sin(this.time * 9)); }
      if (p.joy > 0.01) { const j = p.joy, rub = Math.sin(this.time * (cat ? 3.4 : 2.2)) * j; g.head += j * (cat ? 0.4 : 0.3) + rub * 0.1; g.neck += j * 0.1; g.lids = Math.max(lids, j * (cat ? 0.85 : 0.35)); g.ears -= j * (cat ? 0.1 : 0.45); if (cat && p.act === 'stand') g.up += j * 1.75; stir.look += rub * 0.22; }
      bones(p.home.kind, g, stir, world.makeRotationFromEuler(tilt.set(p.slope, p.yaw, 0, 'YXZ')).setPosition(p.x, p.y, p.z), herd.mats, o); g.head = head; g.lids = lids; g.up = tail; g.ears = ears; g.neck = neck;
    }
    herd.mesh.visible = any;
  }
}
const stir: Stir = { phase: 0, speed: 0, time: 0, look: 0, bend: 0, wag: 0, blink: 0 }, world = new THREE.Matrix4(), tilt = new THREE.Euler();
const ACTS: Act[] = ['stand', 'sit', 'lie', 'sleep', 'stretch', 'groom', 'walk', 'run'], TARGET = { cat: Object.fromEntries(ACTS.map(a => [a, poseOf('cat', a)])) as Record<Act, Pose>, dog: Object.fromEntries(ACTS.map(a => [a, poseOf('dog', a)])) as Record<Act, Pose> };
