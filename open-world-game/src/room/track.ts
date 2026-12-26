/** Where a friend is right now, out of frames that come late, uneven or not at all. Two ways: `dense` frames (directly, 15 to 20 a second) are shown a moment behind, on a curve through them; `sparse` ones (through the server, two a second at most) are carried on along the way they point, and the sender only speaks up when that guess goes wrong. */
import { still, type Frame, type Pose } from './proto.ts';

/** Seconds behind, for frames that come in slightly uneven. */
export const DELAY = 0.12, SPARSE_DELAY = 0.06;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Further than this between two frames is no walking or driving, but the ferry, the map or a cheat: once in a while it is let through, as a cut. */
const JUMP = 9, JUMP_EVERY = 2.5, G = 14;
/** Seconds a sparse frame is carried on at most; the sender repeats itself before that. */
export const HOLD = 3.5;
/** Speed over the ground, in the world. */
const go = (p: Pose): [number, number] => { const s = Math.sin(p.yaw), c = Math.cos(p.yaw), r = p.kind === 1 ? p.side : 0; return [-s * p.v + c * r, -c * p.v - s * r]; };

/** `e` seconds after `p`, if nothing happens: on with the same speed, and round the bend that was begun, which opens again little by little. The sender works out the very same, so both know what the other one sees. */
export function ahead(p: Pose, e: number, o: Pose): Pose {
  if (o !== p) Object.assign(o, p); if (e <= 0) return o; const k = Math.min(e, HOLD), fade = Math.max(0, 1 - Math.max(0, e - HOLD) * 3);
  if (p.kind === 2) {
    // yaw = w * T * (1 - exp(-t / T)): in two steps, exact enough for a bend
    const T = 1.1, w = p.side, turn = (t: number) => w * T * (1 - Math.exp(-t / T)), n = Math.max(1, Math.ceil(k / 0.25)), h = k / n; let x = p.x, z = p.z; for (let i = 0; i < n; i++) { const a = p.yaw + turn((i + 0.5) * h); x -= Math.sin(a) * p.v * h; z -= Math.cos(a) * p.v * h; }
    o.x = x; o.z = z; o.yaw = wrap(p.yaw + turn(k)); const s = Math.exp(-k / T); o.side = w * s; o.steer = p.steer * s; o.roll = p.roll * s;
  } else if (p.kind === 1) { const [x, z] = go(p); o.x += x * k; o.z += z * k; if (p.air !== null) { o.y += p.air * k - G / 2 * k * k; o.air = p.air - G * k; } if (e > HOLD) o.side *= fade; }
  o.v *= fade; return o;
}

export class Track {
  /** shown now; do not keep it */ readonly pose = still();
  /** how often it was put elsewhere at once: the picture should cut, not glide */ cuts = 0; sparse = false;
  /** height of the ground, for carrying a sparse frame up and down hills */ ground: ((x: number, z: number) => number) | null = null;
  private list: { t: number; p: Pose }[] = []; private n = -1; private at0 = 0; private off = Infinity; private jumped = -9; private ex = 0; private ez = 0; private ey = 0; private ea = 0; private seen = -1e9; private lift = 0; private slope = 0;
  /** seconds since the last frame */ quiet(now: number) { return now - this.seen; }
  get empty() { return !this.list.length; }

  /** @param now seconds, own clock. False if it was not used: too old, twice, or an impossible leap. */
  push(f: Frame, now: number, sparse = false): boolean {
    if (this.n >= 0) { const d = (f.n - this.n) & 0xffff; if (d === 0 || d > 0x8000) return false; }
    let ms = f.at; if (this.list.length) { ms = this.at0 + ((f.at - (this.at0 >>> 0)) | 0); if (ms <= this.at0) return false; if (ms - this.at0 > 6e5) { this.clear(); ms = f.at; } }
    const t = ms / 1000, last = this.list.at(-1), late = now - t; let cut = !last;
    if (last && last.p.kind && f.p.kind) { const dt = t - last.t, far = Math.hypot(f.p.x - last.p.x, f.p.z - last.p.z), most = Math.max(Math.abs(f.p.v), Math.abs(last.p.v), 6) * 1.6 * Math.max(dt, 0.05) + 3; if (far > JUMP && far > most) { if (now - this.jumped < JUMP_EVERY) return false; cut = true; this.jumped = now; } }
    else if (last && !last.p.kind && f.p.kind) cut = true;
    // the quickest way a frame ever took is the clock; it is forgotten slowly, for clocks that drift
    const b = cut ? null : { ...this.at(now) }; this.n = f.n; this.at0 = ms; this.seen = now; this.off = Math.min(late, this.off + (last ? Math.min(5, t - last.t) * 0.002 : 0)); this.sparse = sparse;
    if (cut) { this.list.length = 0; this.ex = this.ez = this.ey = this.ea = 0; this.cuts++; }
    this.list.push({ t, p: f.p }); if (this.list.length > 40) this.list.shift(); this.lift = this.ground && f.p.air === null ? f.p.y - this.ground(f.p.x, f.p.z) : 0;
    if (b) { const c = this.at(now); this.ex += b.x - c.x; this.ez += b.z - c.z; this.ey += b.y - c.y; this.ea = wrap(this.ea + b.yaw - c.yaw); if (Math.hypot(this.ex, this.ez) > 14) this.ex = this.ez = this.ey = this.ea = 0; }
    return true;
  }
  /** Start again: the friend came back with a new clock. */
  clear() { this.list.length = 0; this.n = -1; this.off = Infinity; this.ex = this.ez = this.ey = this.ea = 0; }

  private o = still(); private at(now: number): Pose { return this.sparse ? this.carried(now) : this.between(now); }
  private carried(now: number): Pose {
    const a = this.list[this.list.length - 1], o = ahead(a.p, now - this.off - SPARSE_DELAY - a.t, this.o), g = this.ground; if (!g || !o.kind) return o;
    const y = g(o.x, o.z) + this.lift; if (o.air !== null) { if (o.y <= y) { o.y = y; o.air = null; } } else o.y = Math.abs(this.lift) < 1.5 ? y : a.p.y;
    if (o.kind === 2) { const s = Math.sin(o.yaw) * 0.7, c = Math.cos(o.yaw) * 0.7; o.pitch = Math.atan2(g(o.x - s, o.z - c) - g(o.x + s, o.z + c), 1.4); } return o;
  }
  /** Without the soft correction. */
  private between(now: number): Pose {
    const o = this.o, l = this.list, t = now - this.off - DELAY; let i = l.length - 1; while (i > 0 && l[i].t > t) i--; const a = l[i], b = l[i + 1]; if (i > 8) l.splice(0, i - 8);
    if (b && t > a.t) {
      const h = b.t - a.t, k = (t - a.t) / h, A = a.p, B = b.p; Object.assign(o, k < 0.5 ? A : B);
      // a curve through both places with the speeds they had there, so that bends stay round although little is sent
      const k2 = k * k, k3 = k2 * k, h1 = k3 - 2 * k2 + k, h2 = k3 - k2, s = 3 * k2 - 2 * k3, [ax, az] = go(A), [bx, bz] = go(B), bend = h < 1.2 && A.kind === B.kind;
      o.x = mix(A.x, B.x, bend ? s : k) + (bend ? (h1 * ax + h2 * bx) * h : 0); o.z = mix(A.z, B.z, bend ? s : k) + (bend ? (h1 * az + h2 * bz) * h : 0); o.y = mix(A.y, B.y, k); o.yaw = wrap(A.yaw + wrap(B.yaw - A.yaw) * k);
      o.v = mix(A.v, B.v, k); o.side = mix(A.side, B.side, k); o.steer = mix(A.steer, B.steer, k); o.pitch = mix(A.pitch, B.pitch, k); o.roll = mix(A.roll, B.roll, k); return o;
    }
    // nothing newer is here yet: on as before, for a moment
    const over = Math.max(0, t - a.t), most = a.p.kind === 2 ? 0.3 : 0.18; Object.assign(o, a.p); if (!over) return o; const e = Math.min(over, most), stop = Math.max(0, 1 - Math.max(0, over - most) * 4);
    if (a.p.kind === 2) { const w = a.p.side, m = a.p.yaw + w * e / 2; o.x -= Math.sin(m) * a.p.v * e; o.z -= Math.cos(m) * a.p.v * e; o.yaw = wrap(a.p.yaw + w * e); } else { const [x, z] = go(a.p); o.x += x * e; o.z += z * e; }
    o.v *= stop; if (a.p.kind === 1) o.side *= stop; return o;
  }
  /** Move on to now. @param dt seconds since the last call */
  step(now: number, dt: number): Pose {
    if (!this.list.length) { this.pose.kind = 0; return this.pose; }
    const p = Object.assign(this.pose, this.at(now)), k = Math.exp(-dt * (this.sparse ? 4.5 : 7)); this.ex *= k; this.ez *= k; this.ey *= k; this.ea *= k; p.x += this.ex; p.z += this.ez; p.y += this.ey; p.yaw = wrap(p.yaw + this.ea);
    // put right while standing: the feet move with the ground they cover
    if (this.sparse && p.kind === 1 && Math.hypot(p.v, p.side) < 0.1) { const s = Math.hypot(this.ex, this.ez) * 4.5; if (s > 0.25) p.v = Math.min(3, s) * (-this.ex * -Math.sin(p.yaw) - this.ez * -Math.cos(p.yaw) >= 0 ? 1 : -1); } return p;
  }
}

/** Beyond this nobody sees more of a friend than a dot on the map. */
export const SEEN = 260;
/** Decides when a sparse frame is worth sending: friends carry the last one on by themselves, and only hear again when that would be wrong by more than they would notice. Whoever stands still says so twice, and then nothing. */
export class Scout {
  private last: Pose | null = null; private t = 0; private o = still(); private left = 6; private sure = false;
  /** Never quicker than this, seconds. */ static LEAST = 0.4;
  /** @param gap seconds between two on average, as the server allows; a few may come quickly one after the other @param far metres to the nearest friend who sees it */
  due(p: Pose, now: number, gap: number, far: number): boolean {
    const l = this.last, e = now - this.t; if (!l) return true; if (e < Scout.LEAST) return false; const left = Math.min(6, this.left + e / gap); if (left < 1) return false;
    if (l.kind !== p.kind || l.id !== p.id || l.with !== p.with) return true; if (!p.kind || p.kind === 3) return !this.sure && e > 2.5;
    const o = ahead(l, e, this.o), off = Math.hypot(o.x - p.x, o.z - p.z); if (far > SEEN) return off > 25;
    if (l.horn !== p.horn || l.emote !== p.emote || l.hold !== p.hold || l.sits !== p.sits || l.paint !== p.paint || (p.air !== null && l.air === null) || ((l.head !== p.head || l.left !== p.left || l.right !== p.right || l.reverse !== p.reverse) && far < 90)) return true;
    const easy = (1 + Math.max(0, far - 15) / 35) * (left < 3 ? 1.8 : 1), turned = Math.abs(wrap(o.yaw - p.yaw)), v = Math.hypot(p.v, p.kind === 1 ? p.side : 0), going = v > 0.15, went = Math.hypot(l.v, l.kind === 1 ? l.side : 0) > 0.15;
    if (!going && !went) return off > 0.25 || turned > 0.5 || (!this.sure && e > 2.5);
    return off > (p.kind === 2 ? 0.45 + v * 0.045 : 0.4) * easy || (going !== went && far < 60) || turned > (p.kind === 2 ? 0.22 : 0.5) * easy || e > HOLD - 0.4;
  }
  sent(p: Pose, now: number, gap: number) { const rests = (q: Pose | null) => !!q && (!q.kind || q.kind === 3 || Math.hypot(q.v, q.kind === 1 ? q.side : 0) <= 0.15); this.sure = rests(this.last) && rests(p) && this.last!.kind === p.kind; this.left = Math.min(6, this.left + (this.last ? (now - this.t) / gap : 0)) - 1; this.last = Object.assign(this.last ?? still(), p); this.t = now; }
  /** Somebody new listens: tell it again. */ forget() { this.last = null; }
}
