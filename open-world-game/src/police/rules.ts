/** What the traffic police do about somebody who breaks the rules of the road: who is stopped, what it costs, when they are chased and when that is over. Rules only, no drawing. Nobody is ever hurt and nobody loses a vehicle. */
import { groupOf, VEHICLES } from '../vehicles/garage.ts';
import type { VehicleId } from '../vehicles/types.ts';

export const OFFENCES = ['red', 'wrong', 'pavement', 'fast'] as const;
export type Offence = (typeof OFFENCES)[number];
export type Class = 'pedal' | 'bike' | 'car' | 'super';
export const classOf = (id: VehicleId): Class => { const g = groupOf(id); return g === 'bicycle' ? 'pedal' : g === 'bike' || VEHICLES[id].kind === 'bike' ? 'bike' : g === 'sport' ? 'super' : 'car'; };
/** Every number there is. Money in units of 500 đồng (ui/strings.ts), times in seconds, ways in metres. */
export const LAW = {
  fine: { pedal: 100, bike: 400, car: 1000, super: 2000 } as Record<Class, number>, /** the second one on the same day */ again: 2, /** never more of what one has */ share: 0.2, /** for the way home from the yard */ fee: 100,
  /** an officer sees that far */ sight: 45, /** between two tickets */ quiet: 180, /** a new game only gets explanations */ grace: 600, /** time to pull over */ stop: 8, /** standing still counts below this speed */ slow: 0.8, /** slow enough for an arrest */ held: 1.4, beside: 4.5, reach: 1.6, hold: 2,
  /** fleeing so long brings the second and the third level */ up: [30, 75], /** out of sight so long and one has got away, by level */ hide: [20, 30, 40], /** nobody is chased for longer */ longest: 180, /** another offence on the run counts only so often */ more: 8,
  /** how much too fast, for how long; against the traffic; on the pavement */ over: 1.3, fast: 2, wrong: 2.5, pavement: 1.5, /** tickets waiting on the phone */ keep: 5,
} as const;
export interface Ticket { what: Offence; on: Class; /** ms */ at: number; again: boolean; /** 1, or more after an arrest */ times: number }
export interface PoliceSave { /** seconds driven and walked so far */ played: number; day: number; count: number; owed: Ticket[]; /** in the middle of a chase */ run?: Ticket }
export const newRecord = (): PoliceSave => ({ played: 0, day: 0, count: 0, owed: [] });
const dayOf = (t: number) => { const d = new Date(t); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
/** What is to pay, by what one has: the fine, and the yard after an arrest. */
export function due(t: Ticket, money: number): { fine: number; fee: number; sum: number } {
  const most = Math.max(0, Math.floor(money * LAW.share)), fine = Math.min(most, LAW.fine[t.on] * (t.again ? LAW.again : 1) * t.times), fee = t.times > 1 ? Math.min(most - fine, LAW.fee) : 0; return { fine, fee, sum: fine + fee };
}
const ok = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
function ticket(v: unknown): Ticket | null { const t = v as Partial<Ticket> | null; return t && typeof t === 'object' && OFFENCES.includes(t.what as Offence) && typeof t.on === 'string' && Object.hasOwn(LAW.fine, t.on) && ok(t.at) ? { what: t.what!, on: t.on, at: t.at, again: t.again === true, times: 1 } : null; }
/** Whoever leaves in the middle of a chase finds the plain ticket on the phone. */
export function parseRecord(v: unknown): PoliceSave {
  const r = newRecord(); if (!v || typeof v !== 'object') return r; const d = v as Partial<PoliceSave>; r.played = ok(d.played) ? Math.max(0, d.played) : 0; r.day = ok(d.day) ? Math.floor(d.day) : 0; r.count = ok(d.count) ? Math.max(0, Math.floor(d.count)) : 0;
  for (const q of [d.run, ...(Array.isArray(d.owed) ? d.owed : [])]) { const t = ticket(q); if (t && r.owed.length < LAW.keep) r.owed.push(t); } return r;
}

/** What one drives over just now. `lamp` is the light one passes at this moment, `against` how squarely one drives towards the others on their side (0 to 1), `off` metres beside the road where people walk, 0 elsewhere. */
export interface Place { v: number; /** m/s allowed here */ limit: number; lamp: 'red' | 'yellow' | 'green' | null; against: number; off: number; pedal: boolean }
/** Watches one driver. Says an offence once when it happens, and again only after it has stopped. */
export class Judge {
  private t: Record<'wrong' | 'pavement' | 'fast', number> = { wrong: 0, pavement: 0, fast: 0 };
  private long(k: 'wrong' | 'pavement' | 'fast', yes: boolean, dt: number): boolean { const was = this.t[k], now = this.t[k] = yes ? was + dt : Math.max(0, was - dt * 3); return yes && was < LAW[k] && now >= LAW[k]; }
  step(p: Place, dt: number): Offence | null {
    const fast = this.long('fast', p.v > p.limit * LAW.over, dt), wrong = this.long('wrong', p.v > 2.5 && p.against > 0.7, dt), beside = this.long('pavement', p.off > 0.7 && p.v > (p.pedal ? 4 : 2.2), dt);
    return p.lamp === 'red' && p.v > 1 ? 'red' : wrong ? 'wrong' : beside ? 'pavement' : fast ? 'fast' : null;
  }
  clear() { this.t.wrong = this.t.pavement = this.t.fast = 0; }
}

/** What the police know of the player in this frame. */
export interface Sight {
  /** what is driven, or null on foot */ on: Class | null; v: number; offence: Offence | null; /** a camera hangs there */ camera: boolean; /** somebody of the police sees the player now */ seen: boolean; /** to the nearest police vehicle in the chase */ near: number; /** to the nearest officer on foot */ foot: number;
  /** at home, in a shop, in the school */ safe: boolean; money: number; now: number;
}
export type Phase = 'calm' | 'stop' | 'card' | 'chase' | 'station';
export type News = 'whistle' | 'explain' | 'card' | 'phone' | 'chase' | 'level' | 'lost' | 'arrest';
export class Case {
  phase: Phase = 'calm'; level: 0 | 1 | 2 | 3 = 0; ticket: Ticket | null = null; /** seconds in this phase */ t = 0; /** seconds out of sight */ hid = 0; readonly save: () => PoliceSave;
  private quiet = 0; private still = 0; private more = 0; private news: News[] = []; private bonus = 0;
  constructor(save: () => PoliceSave) { this.save = save; }
  private go(p: Phase, n?: News) { this.phase = p; this.t = this.still = this.hid = 0; if (n) this.news.push(n); }
  private write(what: Offence, s: Sight): Ticket { const r = this.save(), d = dayOf(s.now); if (d !== r.day) { r.day = d; r.count = 0; } const t: Ticket = { what, on: s.on ?? 'bike', at: s.now, again: r.count > 0, times: 1 }; r.count++; return t; }
  private phone(t: Ticket) { const r = this.save(); r.owed.unshift({ ...t, times: 1 }); if (r.owed.length > LAW.keep) r.owed.length = LAW.keep; }
  private end(n?: News) { this.level = 0; this.ticket = null; this.quiet = LAW.quiet; delete this.save().run; this.go('calm', n); }
  /** How long they have looked for somebody they cannot see, 0 to 1. */ get search() { return this.phase === 'chase' ? Math.min(1, this.hid / LAW.hide[this.level - 1]) : 0; }
  step(s: Sight, dt: number): readonly News[] {
    this.news = []; const r = this.save(); r.played += dt; this.t += dt; if (this.phase === 'calm') this.quiet = Math.max(0, this.quiet - dt); const resting = s.v < LAW.slow;
    if (this.phase === 'calm') {
      if (!s.offence || !s.on || s.safe || this.quiet > 0 || !(s.seen || (s.camera && s.offence === 'red'))) return this.news;
      if (r.played < LAW.grace) { this.quiet = 45; this.news.push('explain'); return this.news; }
      const t = this.write(s.offence, s); if (!s.seen) { this.phone(t); this.end('phone'); return this.news; } this.ticket = t; r.run = t; this.go('stop', 'whistle');
    } else if (this.phase === 'stop') {
      this.still = resting ? this.still + dt : 0; if (this.still > 0.8 || !s.on) { delete r.run; this.go('card', 'card'); } else if (s.safe) { this.phone(this.ticket!); this.end('phone'); } else if (this.t >= LAW.stop) { this.level = 1; this.more = this.bonus = 0; this.go('chase', 'chase'); }
    } else if (this.phase === 'chase') {
      this.more = Math.max(0, this.more - dt); if (s.offence && s.seen && this.more <= 0 && this.t > 3) { this.more = LAW.more; this.bonus += 10; } // each one brings the next level ten seconds nearer
      const run = this.t + this.bonus, level = run > LAW.up[1] ? 3 : run > LAW.up[0] ? 2 : 1; if (level > this.level && s.seen) { this.level = level; this.news.push('level'); }
      this.hid = s.seen && !s.safe ? 0 : this.hid + dt; this.still = !s.safe && (s.on ? s.v < LAW.held && s.near < LAW.beside : s.foot < LAW.reach) ? this.still + dt : 0;
      if (this.still >= (s.on ? LAW.hold : 0.4)) { this.ticket!.times = this.level + 1; delete r.run; this.go('station', 'arrest'); } else if (this.hid >= LAW.hide[this.level - 1] || this.t >= LAW.longest) { this.phone(this.ticket!); this.end('lost'); }
    }
    return this.news;
  }
  /** Paid at the kerb or at the station: what to take from the purse. */
  pay(money: number): number { const t = this.ticket; if (!t || (this.phase !== 'card' && this.phase !== 'station')) return 0; const n = due(t, money).sum; this.end(); return n; }
  /** Paid on the phone. */
  settle(i: number, money: number): number { const r = this.save(), t = r.owed[i]; if (!t) return 0; r.owed.splice(i, 1); return due(t, money).sum; }
  /** The game was left, or something else goes on: no chase then. */
  drop() { if (this.phase === 'stop' || this.phase === 'chase') this.phone(this.ticket!); if (this.phase !== 'calm') this.end(); }
}
