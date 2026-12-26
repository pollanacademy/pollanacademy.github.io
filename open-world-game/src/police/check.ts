/** A traffic stop: an officer waves somebody in, walks over, salutes, looks at licence and registration, writes a ticket or wishes a good trip. Only drivers of the town; the player's own offences are in rules.ts. */
import type { Guard } from './officer.ts';

/** What a stop needs of a vehicle and of the traffic. */
export interface Stopped { readonly i: number; on: boolean; x: number; z: number; fx: number; fz: number; v: number; half: number; car: boolean; tail: number; pull: unknown; heed: number }
export interface Stream { /** Somebody who can be waved in to stop beside this place, and is from then on. */ flag(x: number, z: number): Stopped | null; release(m: Stopped): void; /** stands where it was told to */ parked(m: Stopped): boolean }
export type Outcome = 'fine' | 'papers' | 'mirror' | 'lamp';
export type Line = 'halt' | 'ask' | 'here' | 'read' | 'bye' | 'thanks' | 'sorry' | Exclude<Outcome, 'fine'>;
export interface Speech { /** Shows what is said over a head for so many seconds. */ (who: 'officer' | 'driver', line: Line, x: number, y: number, z: number, secs: number): void }
type Step = 'flag' | 'walk' | 'salute' | 'hand' | 'read' | 'tell' | 'answer' | 'off';
/** Seconds each step lasts at most, or exactly. */ const LASTS: Record<Step, number> = { flag: 16, walk: 18, salute: 3.2, hand: 2.6, read: 6.5, tell: 4.2, answer: 2.4, off: 3 };

export class Check {
  /** Until the next one. */ wait = 5; step: Step | null = null; who: Stopped | null = null; found: Outcome = 'fine'; stops = 0;
  private t = 0; private said = false; private readonly rnd: () => number;
  constructor(rnd: () => number = Math.random) { this.rnd = rnd; }
  /** Beside the driver, on the side of the kerb. */
  private side(m: Stopped) { const r = m.half + 0.62; return { x: m.x - m.fz * r + m.fx * 0.15, z: m.z + m.fx * r + m.fz * 0.15 }; }
  private go(s: Step) { this.step = s; this.t = 0; this.said = false; }
  /** Lets everybody go at once. */
  end(S: Stream | null | undefined) { if (this.who) S?.release(this.who); this.who = null; if (this.step) this.wait = 14 + this.rnd() * 16; this.step = null; }
  /** One frame of officer `g`. True while the stop goes on and the officer is busy with it. */
  run(dt: number, g: Guard, S: Stream | null | undefined, say: Speech, solve: (p: { x: number; z: number }) => void, whistle: () => void): boolean {
    if (!S) return false;
    if (!this.step) { if ((this.wait -= dt) > 0) return false; this.who = S.flag(g.x, g.z); if (!this.who) { this.wait = 0.4; return false; } this.found = this.rnd() < 0.55 ? 'fine' : this.who.car ? (this.rnd() < 0.6 ? 'papers' : 'lamp') : (['papers', 'mirror', 'lamp'] as const)[Math.floor(this.rnd() * 3) % 3]; this.stops++; g.goal = null; g.motion.speed = 0; this.go('flag'); }
    const m = this.who!; if (!m.on) { this.end(S); return false; } this.t += dt; const over = this.t > LASTS[this.step!], once = (who: 'officer' | 'driver', l: Line, secs: number) => { if (this.said) return; this.said = true; if (who === 'officer') say(who, l, g.x, g.y + 2.02, g.z, secs); else say(who, l, m.x, g.y + (m.car ? 1.75 : 1.95), m.z, secs); };
    m.heed = this.step === 'flag' || this.step === 'off' ? 0 : 1; const to = this.side(m);
    switch (this.step) {
      case 'flag': g.motion.speed = 0; g.face(m.x, m.z, dt); if (Math.hypot(m.x - g.x, m.z - g.z) < 24) { if (!this.said) whistle(); g.pose = 'halt'; once('officer', 'halt', 3.5); } else g.pose = null; if (S.parked(m) && this.t > 1) this.go('walk'); else if (over) { this.end(S); return false; } break;
      case 'walk': g.goal = to; if (g.walk(dt, solve)) this.go('salute'); else if (over) { this.end(S); return false; } break;
      case 'salute': g.motion.speed = 0; g.face(m.x, m.z, dt); g.pose = 'salute'; once('officer', 'ask', 3.4); if (over) this.go('hand'); break;
      case 'hand': g.face(m.x, m.z, dt); g.pose = null; once('driver', 'here', 2.6); if (over) this.go('read'); break;
      case 'read': g.face(m.x, m.z, dt); g.pose = 'write'; once('officer', 'read', 4); if (over) this.go('tell'); break;
      case 'tell': g.face(m.x, m.z, dt); g.pose = this.found === 'fine' ? 'salute' : 'write'; once('officer', this.found === 'fine' ? 'bye' : this.found, 4.4); if (over) this.go('answer'); break;
      case 'answer': g.face(m.x, m.z, dt); g.pose = null; once('driver', this.found === 'fine' ? 'thanks' : 'sorry', 2.6); if (over) { S.release(m); this.go('off'); } break;
      case 'off': g.pose = Math.hypot(m.x - g.x, m.z - g.z) < 12 ? 'waveon' : null; if (over) { this.end(S); return false; } break;
    }
    return true;
  }
}
