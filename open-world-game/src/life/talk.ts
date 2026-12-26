/** Who says what, and when. Rules only: no sound and no drawing. Everything said has a reason one can see: somebody comes by, is run into, sells, rides, waits, or stands with a friend. */
import { LINES, type Line, type Voice } from '../audio/lines.ts';
import { ITEMS, MARKET, STALLS } from '../core/town.ts';
import type { Look } from '../people/types.ts';
import { groupOf, VEHICLES } from '../vehicles/garage.ts';
import type { VehicleId } from '../vehicles/types.ts';

/** Somebody who can speak. `still`: stands or sits; `free`: may take out a phone; `sells`: a tradesperson, and of what. */
export interface Soul { id: number; who: Voice; x: number; y: number; z: number; still: boolean; free: boolean; sells?: Ware }
/** Only what there are words for; whoever sells anything else calls out nothing. */
export type Ware = 'fruit' | 'banhmi' | 'coffee' | 'noodles' | 'che';
/** What the rules need of the figures. */
export interface Cast { souls(x: number, z: number, r: number): readonly Soul[]; /** eyes on the player, a phone at the ear, or just staying where they are, for some seconds */ act(id: number, what: 'look' | 'phone' | 'stay', secs: number): void }
export interface Facts {
  x: number; z: number; /** on foot, m/s */ speed: number; /** what is ridden, and how fast */ on: VehicleId | null; v: number; /** the horn is held */ horn: boolean;
  /** a screen is open, or it is no time for small talk */ hush: boolean; /** in a house: only what comes in from the street */ inside: boolean; build: Look['build'];
}
/** One line being said. `soul` is the speaker, -1 the player, -2 nobody in sight: a doorway or the loudspeaker. */
export interface Saying { line: Line; soul: number; x: number; y: number; z: number; t: number; /** made to stop for something more urgent */ weak: boolean }
export const PLAYER = -1, NOBODY = -2, RIDER = 900;
/** Seconds before the same line may be heard again. */ export const AGAIN = 600;
const REACH = 13;

/** A voice to fit years and build, the same for each person always. */
export function voiceFor(l: Pick<Look, 'build' | 'age'>, i = 0): Voice {
  const age = l.age ?? 'adult', b = l.build === 'b'; if (age === 'child') return b ? 'be' : 'bo'; if (age === 'old') return b ? 'ba' : 'ong'; if (age === 'teen') return b ? 'teen' : 'trai';
  if (age === 'mid') return b ? 'co' : i & 1 ? 'chu' : 'tu'; return b ? (i >> 1) & 1 ? 'chi' : 'teen' : (i >> 1) & 1 ? 'trai' : 'anh';
}
/** The colour of the cart that sells fruit, see town/cart.ts; the others have cane juice, corn, coconuts or rice paper. */
export const FRUIT_CART = 0xc9503a;
/** What is sold at a keeper's place. */
export function wareAt(x: number, z: number): Ware | undefined { const cart = ITEMS.find(i => i.kind === 'cart' && Math.hypot(i.x - x, i.z - z) < 1.6); if (cart) return cart.c === FRUIT_CART ? 'fruit' : undefined; return STALLS.some(s => s.goods === 'fruit' && Math.hypot(s.x - x, s.z - z) < 1.8) ? 'fruit' : undefined; }
/** What people call the vehicle. */
export function talkOf(id: VehicleId): string { const g = groupOf(id); return g === 'bicycle' ? 'bicycle' : VEHICLES[id].kind === 'car' ? (g === 'sport' ? 'supercar' : 'car') : id === 'exciter155' || id === 'winnerr' ? 'sport' : 'scooter'; }

const TURN = /^([a-z]+)(\d)$/, TALES = new Map<string, Line[]>(); for (const l of LINES) { const m = TURN.exec(l.when); if (m) TALES.set(m[1], [...(TALES.get(m[1]) ?? []), l]); }
const BY = new Map<string, Line[]>(); for (const l of LINES) BY.set(l.when, [...(BY.get(l.when) ?? []), l]);
// these fit too
for (const [when, who, from] of [['car', 'teen', 'scooter'], ['car', 'anh', 'supercar'], ['sport', 'teen', 'scooter']] as const) BY.set(when, [...(BY.get(when) ?? []), ...LINES.filter(l => l.who === who && l.when === from)]);
/** The lines that may be said about something. */ export const linesOn = (when: string): readonly Line[] => BY.get(when) ?? [];
/** Where people gather: middle, radius, how much. */
const HUBS = [[(MARKET.x0 + MARKET.x1) / 2, (MARKET.z0 + MARKET.z1) / 2, 14, 0.75], [0, -90, 14, 0.45]] as const;
const far = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);

export class Talk {
  /** What is being said now. */ readonly now: Saying[] = [];
  /** Still to come. */ private later: { t: number; f: () => void; /** seconds it may wait for somebody to finish */ hold: number }[] = []; private tale: { lines: Line[]; at: number; cast: Map<Voice, number>; wait: number } | null = null;
  private told = new Map<number, number>(); private rest = new Map<string, number>(); private clock = 0; private gap = 4; private f: Facts | null = null; private near: readonly Soul[] = [];
  private fast = 0; private toX = 0; private toZ = 0; private lastX = NaN; private lastZ = 0; private stood = 0; private ridden = 1e9; private horn = false; private seen = new Map<number, number>(); private fare = { phase: '', t: 0, wait: 0 };
  private cast: Cast; private ready: (line: number) => boolean; private rnd: () => number;
  constructor(cast: Cast, ready: (line: number) => boolean = () => true, rnd: () => number = Math.random) { this.cast = cast; this.ready = ready; this.rnd = rnd; }

  /** How much talk is in the air, too far to be understood, 0 to 1: more where the town gathers, and with more people about. */ crowd = 0;
  private fresh(l: Line) { return this.clock - (this.told.get(l.id) ?? -1e9) > AGAIN && this.ready(l.id); }
  private pick(when: string, who?: Voice): Line | null { const l = (BY.get(when) ?? []).filter(l => (!who || l.who === who) && this.fresh(l)); return l.length ? l[Math.min(l.length - 1, Math.floor(this.rnd() * l.length))] : null; }
  private due(key: string, secs: number) { if (this.clock < (this.rest.get(key) ?? -1)) return false; this.rest.set(key, this.clock + secs); return true; }
  private busy(id: number) { return this.now.some(s => s.soul === id); }
  /** Begin a line. One voice at a time; small talk gives way to what has just happened. */
  private say(l: Line, soul: number, at: { x: number; y: number; z: number }, weak: boolean): boolean {
    if (!this.f || this.now.length && (weak || !this.now[0].weak)) return false; if (this.now.length) this.stop(0);
    this.told.set(l.id, this.clock); this.now.push({ line: l, soul, x: at.x, y: at.y, z: at.z, t: 0, weak }); return true;
  }
  private stop(i: number) { const s = this.now.splice(i, 1)[0]; if (this.tale?.lines.includes(s.line)) this.tale = null; }
  /** The nearest who has something to say about it. */
  private react(when: string, reach: number, only?: (s: Soul) => boolean, look = true): boolean {
    const f = this.f!; for (const s of [...this.near].sort((a, b) => far(a, f) - far(b, f))) { if (far(s, f) > reach) break; if (only && !only(s)) continue; const l = this.pick(when, s.who); if (l && this.say(l, s.id, s, false)) { if (look) this.cast.act(s.id, 'look', l.len + 0.6); return true; } } return false;
  }
  private mine(when: string, wait: number) { this.after(wait, () => { const f = this.f!, l = this.pick('me-' + when, f.build === 'b' ? 'nu' : 'nam'); if (l) this.say(l, PLAYER, { x: f.x, y: 1.5, z: f.z }, false); }); }
  private after(t: number, f: () => void) { this.later.push({ t, f, hold: 3.5 }); }

  /** Something the player did. `at` is where the answer comes from when nobody is to be seen there, `saw` who saw it. */
  event(e: 'wave' | 'dance' | 'pet' | 'parcel' | 'late' | 'cast' | 'bite' | 'gone' | 'sandal' | 'big' | 'dealer' | 'sold' | 'clothes' | 'home' | 'homeSold' | 'wow', at?: { x: number; y: number; z: number }, n = 0) {
    const door = (when: string, who?: Voice) => { const l = this.pick(when, who) ?? this.pick(when); if (l && at) this.say(l, NOBODY, at, false); };
    if (e === 'wave') { this.mine('hi', 0.35); this.after(1.3, () => void this.react('hi', 8)); }
    else if (e === 'dance') this.after(1.8, () => void this.react('dance', 9));
    else if (e === 'pet') this.after(1.2, () => void this.react('pet', 10));
    else if (e === 'parcel') { this.after(0.3, () => door('parcel', (['co', 'ong', 'teen'] as const)[n % 3])); this.mine('thanks', 4); }
    else if (e === 'late') this.after(0.3, () => door('parcel-late'));
    else if (e === 'cast') this.after(3, () => void this.react('fishing', 9, undefined, false));
    else if (e === 'bite' || e === 'gone') this.react('fish-' + e, 9);
    else if (e === 'sandal' || e === 'big') this.after(0.5, () => void this.react('fish-' + e, 9));
    else if (e === 'dealer') this.react('dealer', 6);
    else if (e === 'sold') { this.after(0.6, () => void this.react('dealer-sold', 9)); this.mine('thanks', 4.2); }
    else if (e === 'clothes') this.after(0.8, () => void this.react('clothes', 7));
    else if (e === 'home') { if (this.due('home', 90)) this.after(0.6, () => door('home')); }
    else if (e === 'homeSold') this.after(1, () => door('home-sold'));
    else this.mine('wow', 0.5);
  }
  /** Every frame with a motorbike taxi about: how far things are, whose voice it is, and where they are. */
  taxi(dt: number, phase: 'none' | 'calls' | 'boards' | 'rides' | 'leaves', who: Voice, at: { x: number; y: number; z: number } | null, v: number, jolt: boolean) {
    const a = this.fare, f = this.f; if (phase !== a.phase) { if (phase === 'rides') this.fareSays('on', who, at); if (phase === 'leaves') { this.fareSays('off', who, at); this.mine('thanks', 3.8); } a.phase = phase; a.t = 0; a.wait = 9 + this.rnd() * 7; } a.t += dt; if (!f || !at) return; for (const s of this.now) if (s.soul === RIDER) { s.x = at.x; s.y = at.y; s.z = at.z; }
    if (phase === 'calls' && far(at, f) < 17 && this.due('call', 25)) this.fareSays('call', who, at);
    if (phase === 'rides' && a.t > 3 && (v > 13 || jolt) && this.due('hurry', 60)) this.fareSays('fast', who, at); else if (phase === 'rides' && a.t > a.wait && v > 3) { a.wait = 1e9; this.fareSays('ride', who, at); }
  }
  private fareSays(when: string, who: Voice, at: { x: number; y: number; z: number } | null) { const l = this.pick('taxi-' + when, who); if (l && at) this.say(l, RIDER, at, false); }

  update(dt: number, f: Facts) {
    this.f = f; this.clock += dt; this.near = this.cast.souls(f.x, f.z, 22); const of = new Map(this.near.map(s => [s.id, s])); this.crowd = Math.min(1, this.near.reduce((n, s) => n + +(far(s, f) > 6), 0) / 14 + HUBS.reduce((m, [x, z, r, k]) => Math.max(m, k * Math.min(1, Math.max(0, 1 - (Math.hypot(f.x - x, f.z - z) - r) / 24))), 0));
    for (let i = this.now.length; i--;) { const s = this.now[i], b = of.get(s.soul); if (b) { s.x = b.x; s.y = b.y; s.z = b.z; } if (s.soul === PLAYER) { s.x = f.x; s.z = f.z; } s.t += dt; if (s.t > s.line.len + 0.12) { this.now.splice(i, 1); this.gap = Math.max(this.gap, 7 + this.rnd() * 11); } else if (s.soul >= 0 && s.soul < RIDER && !b) this.stop(i); }
    for (const l of [...this.later]) if ((l.t -= dt) <= 0) { if (this.now.some(s => !s.weak) && (l.hold -= dt) > 0) continue; this.later.splice(this.later.indexOf(l), 1); l.f(); }
    if (!f.inside) this.happens(dt, f); this.goOn(dt, f, of);
    if (this.now.length || this.tale || this.later.length) return; if ((this.gap -= dt) > 0) return; this.gap = f.hush || !this.small(f) ? 1.5 : 1e-3;
  }

  /** What the player does to people. */
  private happens(dt: number, f: Facts) {
    const dx = f.x - this.lastX, dz = f.z - this.lastZ, step = Math.hypot(dx, dz); this.lastX = f.x; this.lastZ = f.z; if (!(step < 3) || dt <= 0) { this.fast = 0; return; }
    const v = step / dt; if (v > this.fast * 0.85) { this.toX = dx / (step || 1); this.toZ = dz / (step || 1); } this.fast = Math.max(v, this.fast - dt * 9); this.ridden += f.on ? step : 0; const horn = f.horn && !this.horn; this.horn = f.horn;
    for (const s of this.near) {
      const d = far(s, f), was = this.seen.get(s.id) ?? 1e9; this.seen.set(s.id, d); if (d > 4 || s.id >= RIDER) continue; const ahead = ((s.x - f.x) * this.toX + (s.z - f.z) * this.toZ) / (d || 1), only = (q: Soul) => q === s;
      if (!f.on) {
        if (d < 0.74 && was >= 0.74 && this.fast > 1.1 && ahead > 0.45) { if (this.due('bump', 6) && this.rnd() < 0.8 && this.react('bump', 1, only)) this.mine('sorry', 1.5); }
        else if (this.fast > 4 && d < 3.4 && was >= d && was - d < 1 && ahead < 0.75 && this.due('run', 40) && this.rnd() < 0.6) this.react('run', 3.5, only);
      } else if (this.fast > 5 && d < (VEHICLES[f.on].kind === 'car' ? 2.3 : 1.6) && this.due('near', 14)) this.react('near', 2.4, only);
    }
    if (f.on && horn && this.near.some(s => far(s, f) < 9) && this.due('horn', 20)) this.after(0.45, () => void this.react('horn', 9));
    this.stood = f.on && Math.abs(f.v) < 2 ? this.stood + dt : 0; if (f.on && this.stood > 0.9 && this.ridden > 25 && !f.hush && this.near.some(s => far(s, f) < 7)) { const id = f.on, what = talkOf(id); if (!this.due('ride', 40) || this.rnd() > 0.65) this.ridden = 0; else if (this.react(what, 7, s => s.who !== 'ong' && s.who !== 'chu' || what !== 'bicycle' || id === 'bicycle' || (s.who === 'chu' && id === 'phuonghoang'))) this.ridden = 0; else this.stood = -4; }
  }

  /** The next turn of the scene two people are in. */
  private goOn(dt: number, f: Facts, of: Map<number, Soul>) {
    const T = this.tale; if (!T) return; if (T.at && this.now.some(s => s.line === T.lines[T.at - 1])) return; if (T.at >= T.lines.length) { this.tale = null; return; }
    const l = T.lines[T.at], s = of.get(T.cast.get(l.who)!); if (!s || far(s, f) > 17 || [...T.cast.values()].some(i => !of.has(i) || far(of.get(i)!, s) > 9)) { this.tale = null; return; }
    if ((T.wait -= dt) > 0) return; if (this.say(l, s.id, s, true)) { T.at++; T.wait = 0.12 + this.rnd() * 0.4; } else if (T.wait < -2.5) this.tale = null;
  }
  /** Small talk; false when there is none to be had. */
  private small(f: Facts): boolean {
    const can: { w: number; go: () => boolean }[] = [], near = this.near.filter(s => s.id < RIDER && far(s, f) < REACH && !this.busy(s.id)), slow = !f.on && f.speed < 2.6, one = (s: Soul, l: Line | null, w: number, go?: () => void) => { if (l) can.push({ w, go: () => { const ok = this.say(l, s.id, s, true); if (ok) go?.(); return ok; } }); };
    for (const lines of TALES.values()) { // told once in ten minutes, by the two it is meant for
      const [a, b] = [...new Set(lines.map(l => l.who))]; for (const p of near) { if (p.who !== a || !p.still) continue; const q = near.filter(q => q.who === b && q.still && far(p, q) < 6.5).sort((x, y) => far(x, p) - far(y, p))[0]; if (!q) continue; if (!lines.every(l => this.fresh(l))) break;
        can.push({ w: 5, go: () => { this.tale = { lines, at: 0, cast: new Map([[a, p.id], [b, q.id]]), wait: 0 }; const all = lines.reduce((n, l) => n + l.len + 0.5, 1); this.cast.act(p.id, 'stay', all); this.cast.act(q.id, 'stay', all); return true; } }); break; }
    }
    for (const s of near) {
      const d = far(s, f); if (s.sells && d < 11) { const l = this.pick('sell-' + s.sells, s.who); one(s, l, 4, d < 5 ? () => this.cast.act(s.id, 'look', l!.len) : undefined); }
      if (d < 4.2 && slow && this.clock >= Math.max(this.rest.get('hi') ?? 0, this.rest.get('hi' + s.id) ?? 0)) one(s, this.pick('hi', s.who), 3, () => { this.due('hi', 45); this.due('hi' + s.id, 420); this.cast.act(s.id, 'look', 3); }); if (d < 8) one(s, this.pick('alone', s.who), 1.2);
      if (d < 9 && s.free && !s.sells) { const l = this.pick('phone', s.who); one(s, l, 1.6, () => this.cast.act(s.id, 'phone', l!.len + 0.8)); }
    }
    const mx = (MARKET.x0 + MARKET.x1) / 2, mz = (MARKET.z0 + MARKET.z1) / 2, loa = Math.hypot(f.x - mx, f.z - mz) < 34 && this.clock > (this.rest.get('loa') ?? 0) ? this.pick('market') : null; if (loa) can.push({ w: 2, go: () => this.due('loa', 240) && this.say(loa, NOBODY, { x: mx, y: 4, z: mz }, true) });
    let k = this.rnd() * can.reduce((n, c) => n + c.w, 0); for (const c of can) if ((k -= c.w) < 0) return c.go(); return false;
  }
  /** Everybody falls silent: a journey, or back to the title. */
  clear() { this.now.length = 0; this.later.length = 0; this.tale = null; this.fast = 0; this.lastX = NaN; }
}
