/** Which of the street scenes are on: there are many more than people for them, so they go where the player is and looks. A scene begins and ends only out of sight. No graphics. */
import { roomOf, SCENES } from './scenes.ts';

export class Stage {
  /** Who plays each of EXTRAS: the number of a figure, or -1. */ readonly part: Int16Array;
  /** Whom each figure plays: a number in EXTRAS, or -1. */ readonly plays: number[] = [];
  /** 2 where the player can see somebody standing, 1 hidden ahead, less elsewhere. */ view: (x: number, z: number) => number = () => 0;
  /** Nobody stands there. */ free: (x: number, z: number, r: number) => boolean = () => true;
  /** A figure gets a part, or gives it up (-1). */ onPart: (figure: number, extra: number) => void = () => {};
  /** Figures there are for this. */ most = 0; /** Scenes begin within this many metres. */ reach = 90;
  private first: number[] = []; private on: boolean[]; private list: { i: number; w: number }[] = []; private beat = 0; private x = 1e4; private z = 1e4;
  constructor() { let n = 0; for (const s of SCENES) { this.first.push(n); n += s.who.length; } this.part = new Int16Array(n).fill(-1); this.on = SCENES.map(() => false); }
  private worth(i: number, x: number, z: number, fx: number, fz: number): number {
    const s = SCENES[i], dx = s.x - x, dz = s.z - z, d = Math.hypot(dx, dz); if (d > this.reach || s.who[0].always) return 0; const ahead = d < 4 ? 1 : (dx * fx + dz * fz) / d;
    return (s.worth / (1 + d / 20)) * (1.05 + 0.45 * ahead) * (this.on[i] ? 1.6 : 1);
  }
  private seen(i: number) { return SCENES[i].who.some(e => this.view(e.x, e.z) === 2); }
  private end(i: number) { this.on[i] = false; for (let k = 0; k < SCENES[i].who.length; k++) { const e = this.first[i] + k, f = this.part[e]; this.part[e] = -1; if (f >= 0) { this.plays[f] = -1; this.onPart(f, -1); } } }
  private begin(i: number) { this.on[i] = true; let f = 0; for (let k = 0; k < SCENES[i].who.length; k++) { while (this.plays[f] >= 0) f++; const e = this.first[i] + k; this.plays[f] = e; this.part[e] = f; this.onPart(f, e); } }
  private get idle() { let n = 0; for (let f = 0; f < this.most; f++) if (this.plays[f] < 0) n++; return n; }
  /** Everything ends now, and begins anew with the next step, also in plain sight. */
  clear(most: number) { this.on.forEach((on, i) => { if (on) this.end(i); }); this.most = most; this.plays.length = 0; for (let i = 0; i < most; i++) this.plays.push(-1); this.x = 1e4; }
  /** (fx, fz) is the way the player looks. */
  update(dt: number, x: number, z: number, fx: number, fz: number) {
    const jump = Math.hypot(x - this.x, z - this.z) > 15; this.x = x; this.z = z; if (!jump && (this.beat -= dt) > 0) return; this.beat = 0.3; if (jump) this.on.forEach((on, i) => { if (on) this.end(i); });
    const L = this.list; L.length = 0; for (let i = 0; i < SCENES.length; i++) { const w = this.worth(i, x, z, fx, fz); if (w > 0) L.push({ i, w }); } L.sort((a, b) => b.w - a.w); let left = this.most; const want = new Set<number>(); for (const { i } of L) { const n = SCENES[i].who.length; if (n <= left) { want.add(i); left -= n; } }
    for (const i of want) {
      if (this.on[i]) continue; const s = SCENES[i]; if (!jump && this.seen(i)) continue; if (!jump && !s.who.every(e => { const r = roomOf(e); return this.free(r.x, r.z, r.r + 0.35); })) continue;
      for (let k = 0; k < this.on.length && this.idle < s.who.length; k++) if (this.on[k] && !want.has(k) && !this.seen(k)) this.end(k); if (this.idle < s.who.length) continue; this.begin(i); if (!jump) return; // one at a time
    }
  }
}

/** Two children round a ring, one after the other. They stop for whoever is in the way, turn about, and get their breath back. */
export class Ring {
  a = 0; /** m/s, and which way about */ v = 0; dir: 1 | -1 = 1; /** how far the second is behind, in metres */ gap = 2; private t = 7; /** which of the two is in front */ private lead: 0 | 1 = 0; private run = true; private n = 0; private r: number;
  constructor(r: number) { this.r = r; }
  /** `busy`: somebody stands within reach of this angle. */
  step(dt: number, busy: (angle: number) => boolean) {
    this.t -= dt; if (this.t <= 0) { this.run = !this.run; this.n++; this.t = this.run ? 6 + ((this.n * 5) % 7) : 2.6; if (this.run && this.n % 4 === 2) { this.a -= (this.dir * this.gap) / this.r; this.dir = -this.dir as 1 | -1; this.lead = this.lead ? 0 : 1; } }
    let stop = !this.run; for (const o of [0.25, 0.8, 1.3]) if (!stop && busy(this.a + (this.dir * o) / this.r)) stop = true; if (this.run && !stop && busy(this.a - (this.dir * (this.gap - 0.5)) / this.r)) stop = true;
    this.v += Math.max(-7 * dt, Math.min(3 * dt, (stop ? 0 : 2.3) - this.v)); this.a += (this.dir * this.v * dt) / this.r;
  }
  /** Angle of the first (0) or the second (1). */ at(k: 0 | 1) { return this.a - (k === this.lead ? 0 : (this.dir * this.gap) / this.r); }
}
/** Seconds from one foot to the other. */ export const BEAT = 1.15;
/** The shuttlecock at time `t`: how far it is from the first child to the second (0..1), how high, and seconds since each last kicked. */
export function flight(t: number): { u: number; y: number; since: [number, number] } { const n = Math.floor(t / BEAT), f = t / BEAT - n, u = n % 2 ? 1 - f : f; return { u, y: 0.42 + 6.4 * f * (1 - f), since: n % 2 ? [f * BEAT + BEAT, f * BEAT] : [f * BEAT, f * BEAT + BEAT] }; }
