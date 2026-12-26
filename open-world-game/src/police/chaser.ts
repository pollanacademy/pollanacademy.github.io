/** How a police vehicle follows somebody: along the way they came, about as fast as they go, never into them, and with a slip now and then. No graphics. */
export interface Quarry { x: number; z: number; v: number; /** the fastest it goes, m/s */ top: number; /** which way it looks */ yaw?: number }
/** Nobody and nothing stands there; `wide` for a car. */
type Open = (x: number, z: number, wide: boolean) => boolean;
/** Where the one who flees has been, a mark every two metres. */
export class Trail {
  readonly x: number[] = []; readonly z: number[] = []; from = 0;
  add(x: number, z: number) { const n = this.x.length; if (n && Math.hypot(x - this.x[n - 1], z - this.z[n - 1]) < 2) return; if (n && Math.hypot(x - this.x[n - 1], z - this.z[n - 1]) > 30) this.clear(); this.x.push(x); this.z.push(z); if (this.x.length > 400) { this.x.shift(); this.z.shift(); this.from++; } }
  clear() { this.from += this.x.length; this.x.length = this.z.length = 0; }
  get end() { return this.from + this.x.length; }
  at(i: number): [number, number] | null { const k = i - this.from; return k >= 0 && k < this.x.length ? [this.x[k], this.z[k]] : null; }
  /** The mark closest to a place. */
  nearest(x: number, z: number) { let b = -1, d = 1e9; for (let i = 0; i < this.x.length; i++) { const e = (this.x[i] - x) ** 2 + (this.z[i] - z) ** 2; if (e <= d) { d = e; b = i; } } return b < 0 ? -1 : this.from + b; }
}
export class Chaser {
  on = false; x = 0; z = 0; yaw = 0; v = 0; steer = 0; rolled = 0; braking = false; readonly car: boolean; readonly half: number; readonly nose: number; /** where there is room beside the player: 1 right, -1 left, and how many metres out */ wing: { side: 1 | -1; out: number; ahead: number } | null = null;
  private mark = -1; private slip = 6; private tired = 0; private lane: number; private stuck = 0; private open: Open; private R: () => number;
  constructor(car: boolean, lane: number, size: { half: number; nose: number }, open: Open, seed = 1) { this.car = car; this.half = size.half; this.nose = size.nose; this.lane = lane; this.open = open; let n = seed * 7919 + 13; this.R = () => ((n = (n * 48271) % 2147483647) / 2147483647); }
  enter(x: number, z: number, yaw: number, trail: Trail) { this.on = true; this.x = x; this.z = z; this.yaw = yaw; this.v = 0; this.steer = this.stuck = this.tired = 0; this.slip = 5 + this.R() * 6; this.mark = trail.nearest(x, z); }
  leave() { this.on = false; this.v = 0; }
  /** `last` is the last mark of the trail the police have seen: from there on they only look about. */
  step(dt: number, q: Quarry, trail: Trail, last: number, others: readonly Chaser[]) {
    if (!this.on) return; const d = Math.hypot(q.x - this.x, q.z - this.z), sees = last >= trail.end - 1; let tx = this.x - Math.sin(this.yaw) * 5, tz = this.z - Math.cos(this.yaw) * 5, want = 0;
    // to the next marks; right behind the player, straight to a place beside them
    if (this.mark < trail.from) this.mark = trail.nearest(this.x, this.z); while (this.mark < trail.end - 1) { const p = trail.at(this.mark); if (!p || Math.hypot(p[0] - this.x, p[1] - this.z) < 3.2 + this.v * 0.35) this.mark++; else break; }
    const next = trail.at(Math.min(this.mark, last)), stay = 2.7 + this.nose + this.lane * 1.4; if (next) { tx = next[0]; tz = next[1]; } if (sees && d < 9) { tx = q.x; tz = q.z; }
    if ((this.slip -= dt) < 0) { this.slip = 7 + this.R() * 8; this.tired = 1.2 + this.R() * 1.6; } this.tired = Math.max(0, this.tired - dt);
    if (sees) { const gap = d - stay; want = gap < 0 ? 0 : Math.min(q.top * (d > 45 ? 1.05 : 0.96), Math.max(q.v, 2.2) + gap * 0.22, Math.sqrt(6 * gap)); if (this.tired > 0) want *= 0.62; } else if (this.mark < last) want = q.top * 0.8; else want = 0;
    // room beside the player: up to them on a line of its own, never across theirs
    const W = sees && d < 30 && q.yaw !== undefined ? this.wing : null; if (W) {
      const ax = -Math.sin(q.yaw!), az = -Math.cos(q.yaw!), rx = -az, rz = ax, along = (this.x - q.x) * ax + (this.z - q.z) * az, side = (this.x - q.x) * rx + (this.z - q.z) * rz, ahead = along + Math.max(6, this.v * 0.9), gap = W.ahead - along;
      tx = q.x + rx * W.side * W.out + ax * ahead; tz = q.z + rz * W.side * W.out + az * ahead; want = Math.max(0, Math.min(q.top * 1.05, q.v + Math.max(-3, Math.min(7, gap * 0.6)), q.v + Math.sqrt(6 * Math.max(0, gap)))); if (this.tired > 0) want *= 0.9; if (Math.abs(side) < 1.5 && along < 3 && along > -5 - this.v * 0.4) want = Math.min(want, q.v * 0.6);
    }
    // brake before people, vehicles and walls, and keep a length from one another
    const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw); const far = this.nose + 1.5 + (this.v * this.v) / 9 + this.v * 0.25, shut = (x: number, z: number, s: number) => { if (this.open(x, z, this.car)) return false; want = Math.min(want, Math.max(0, (s - this.nose - 0.9) * 0.9)); return true; };
    let clear = true; for (let s = this.nose + 0.5; clear && s < Math.min(far, this.nose + 2.6); s += 0.9) clear = !shut(this.x + fx * s, this.z + fz * s, s);
    if (W) { const l = Math.hypot(tx - this.x, tz - this.z) || 1; for (let s = this.nose + 3; clear && s < far; s += 1.6) clear = !shut(this.x + ((tx - this.x) / l) * s, this.z + ((tz - this.z) / l) * s, s); } else for (let k = this.mark, x = this.x, z = this.z, s = 0; clear && k <= last; k++) { const p = trail.at(k); if (!p) break; s += Math.hypot(p[0] - x, p[1] - z); [x, z] = p; if (s > far) break; if (s > this.nose + 2.6 && Math.hypot(x - q.x, z - q.z) > 2) clear = !shut(x, z, s); }
    for (const o of others) if (o !== this && o.on) { const x = o.x - this.x, z = o.z - this.z, a = x * fx + z * fz; if (a > 0 && a < 5 + this.nose + o.nose && Math.abs(x * fz - z * fx) < this.half + o.half + 0.4) want = Math.min(want, Math.max(0, o.v - 0.5)); }
    this.braking = want < this.v - 0.4; this.v += Math.max(-8 * dt, Math.min((this.car ? 4 : 4.6) * dt, want - this.v)); if (this.v < 0.02 && want < 0.05) this.v = 0;
    let a = Math.atan2(this.x - tx, this.z - tz) - this.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); const most = Math.min(this.car ? 1.5 : 2.4, this.v / (this.car ? 4.6 : 2)), turn = Math.max(-most, Math.min(most, a * 3.2)); this.yaw += turn * dt; this.steer = this.v > 0.3 ? Math.max(-0.6, Math.min(0.6, (turn * (this.car ? 2.6 : 1.3)) / this.v)) : 0;
    this.rolled = this.v * dt; this.x -= Math.sin(this.yaw) * this.rolled; this.z -= Math.cos(this.yaw) * this.rolled; this.stuck = sees && d > stay + 6 && this.v < 0.5 ? this.stuck + dt : 0;
  }
  /** Cannot get on: may come from somewhere else, out of sight. */ get lost() { return this.stuck > 5; }
}
