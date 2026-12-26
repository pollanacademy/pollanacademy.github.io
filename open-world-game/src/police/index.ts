/** The traffic police: they direct the traffic where the player is, stop those who break the rules, and follow those who drive off. What is decided is in rules.ts. */
import * as THREE from 'three';
import { Human } from '../people/human.ts';
import type { Collider, Collision } from '../core/collide.ts';
import { floorAt } from '../core/ground.ts';
import type { Ctx, GameState } from '../core/types.ts';
import { signal } from '../city/street.ts';
import { onRoad } from '../life/paths.ts';
import { streets, type Lane } from '../life/streets.ts';
import { plainBike } from '../life/parked.ts';
import { asphalt, SCHOOL_ZEBRA } from '../life/ways.ts';
import { groupOf, VEHICLES } from '../vehicles/garage.ts';
import type { VehicleId } from '../vehicles/types.ts';
import { Card } from './card.ts';
import { Check, type Line, type Speech, type Stream } from './check.ts';
import { Chaser, Trail } from './chaser.ts';
import { Garage, SIZE, type Kind, type Patrol } from './vehicles/index.ts';
import { Guard } from './officer.ts';
import { BIKE, CAR, CROSS, OFFICER, Road, type Spot } from './place.ts';
import { Case, classOf, Judge, LAW, type News, type Offence, type Sight } from './rules.ts';
import { DOOR, LORRY, solids, Still, YARD } from './scene.ts';
import { Siren } from './siren.ts';
import { OFFICERS, STOP, WORDS } from './words.ts';

const { hypot, PI } = Math;
/** Who directs at the crossing; the first four go with the vehicles (words.ts). */
const LEAD = 4, TRUCK = 3;

/** What the police ask of the game. */
export interface Beat {
  ctx: Ctx; col: Collision; built: THREE.Material; state(): GameState; lang(): 'vi' | 'en'; touch: boolean; sound(): { ac: BaseAudioContext; out: AudioNode } | null;
  /** Takes the fine out of the purse and writes it down. */ pay(n: number): void; save(): void; /** The job that runs is over. */ off(): void; /** Player and vehicle to the yard. */ bring(car: Spot, foot: Spot): void;
  life(): Folk | null;
}
export interface Folk { /** 2 in the picture, 1 hidden, less behind the camera */ sight?(x: number, z: number): number; /** no house between two places */ clear?(ax: number, az: number, bx: number, bz: number): boolean; /** those with blue lights, whom others let pass */ sirens?: { x: number; z: number }[]; /** where an officer holds up the traffic */ stopped?: { x: number; z: number }[]; /** the traffic, for stopping somebody */ readonly stream?: Stream | null; /** an officer is at the school's zebra */ led?: { on: boolean }; /** who is near, on the road or on foot */ around?(x: number, z: number, r: number, what: 'car' | 'foot'): { x: number; z: number } | null; /** nobody drives over it now */ zebra?(c: { x: number; z: number; alongZ: boolean }): boolean }
/** The player in this frame. `id` is what they drive, null on foot. */
export interface Me { x: number; z: number; yaw: number; v: number; id: VehicleId | null; playing: boolean; /** a menu lies over the picture */ menu?: boolean; safe: boolean }
/** Where a squad does its duty: who directs, and what stands beside them. */
interface Duty { x: number; z: number; lead: Spot; bikes: readonly [Spot, Spot | null]; car: Spot | null; what: 'lights' | 'zebra' | 'road'; /** counts as so much nearer */ near: number }
const DUTIES: readonly Duty[] = [{ ...CROSS, lead: OFFICER, bikes: [BIKE, null], car: CAR, what: 'lights', near: 0.6 },
  { x: SCHOOL_ZEBRA.x, z: SCHOOL_ZEBRA.z, lead: { x: SCHOOL_ZEBRA.x - 2.7, z: SCHOOL_ZEBRA.z - 4.2, yaw: PI }, bikes: [{ x: SCHOOL_ZEBRA.x + 4.6, z: SCHOOL_ZEBRA.z + 4.7, yaw: PI / 2 }, null], car: null, what: 'zebra', near: 1 },
  { x: -9, z: -137.6, lead: { x: -7.6, z: -137.5, yaw: PI + 0.3 }, bikes: [{ x: -10.2, z: -137.7, yaw: PI / 2 }, null], car: null, what: 'road', near: 1 }];
const KINDS: readonly Kind[] = ['bike', 'bike', 'car', 'car'], off = (c: Collider) => { c.x = c.z = 1e5; };

export class Police {
  readonly case: Case; readonly card: Card; readonly chasers: Chaser[]; seen = false; /** where they saw the player last */ readonly lastSeen = { x: 0, z: 0 };
  private host: Beat; private still!: Still; private garage!: Garage; private cars: Patrol[] = []; private lorry!: Patrol; /** motorbikes in its bed */ private towed: THREE.Mesh[] = []; private men: Guard[] = []; private shells: Collider[]; private solid: Collider[] = []; private blocks: Collider[] = []; private blocked = false; private group = new THREE.Group(); private probe = { x: 0, z: 0 }; private ready = false;
  private judge = new Judge(); private road = new Road(); private siren: Siren; private trail = new Trail(); private last = -1; private duty: Duty | null = null; private near: Lane[] = []; private offence: Offence | null = null; private t = 0; private wait = 0; private busy = 0; private thanks = 0; private taken = 0;
  constructor(host: Beat, home: HTMLElement) {
    this.host = host; this.case = new Case(() => host.state().police); this.card = new Card(home); this.siren = new Siren(() => host.sound());
    const open = (x: number, z: number, wide: boolean) => this.free(x, z, wide ? 0.95 : 0.45); this.chasers = KINDS.map((k, i) => new Chaser(k !== 'bike', i % 2, SIZE[k], open, i + 1)); this.shells = KINDS.map(k => ({ t: 'b', x: 1e5, z: 1e5, hx: SIZE[k].half, hz: SIZE[k].long, rot: 0, no: true }));
  }
  async init(pause: () => Promise<unknown>) {
    const { ctx, col, built } = this.host, q = ctx.quality.id, detail = q === 'low' ? 0.4 : q === 'high' ? 1 : 0.7; this.still = new Still(ctx.uniforms.uTime, built, detail); await pause(); await this.still.build(detail, Math.min(4, ctx.renderer.capabilities.getMaxAnisotropy())); await pause(); this.garage = new Garage(q === 'high');
    for (const k of KINDS) { const c = this.garage.make(k); c.hide(); this.cars.push(c); this.group.add(c.model.root); await pause(); } for (let n = 0; n < 5; n++) { this.men.push(new Guard(n, n === 0, q === 'high' ? 1 : 0.5, this.group)); await pause(); }
    { const c = this.lorry = this.garage.make('truck'); c.hide(); this.group.add(c.model.root); await pause(); for (const [i, id] of (['wavealpha110', 'vision110', 'airblade160'] as const).entries()) { const m = plainBike(id), s = c.load[i]; m.position.set(s.x, s.y, s.z); m.rotation.y = s.yaw; c.model.tilt.add(m); this.towed.push(m); await pause(); } } this.solid = solids(); this.solid.push({ t: 'b', x: LORRY.x, z: LORRY.z, hx: SIZE.truck.half, hz: SIZE.truck.long, rot: LORRY.yaw }); col.loose.push(...this.solid, ...this.shells); ctx.scene.add(this.still.root, this.group); this.ready = true; void Human.police().catch(console.warn);
  }
  /** Runs on the clock of the lights. */ private get clock() { return this.host.ctx.uniforms.uTime.value; }
  /** The vehicle of the player has to stand. */ get hold() { return this.case.phase === 'card' || this.case.phase === 'station'; }
  /** Blue dots on the map, and where they look for the player. */
  dots(): readonly { x: number; z: number }[] { return this.case.phase === 'chase' ? this.chasers.filter(c => c.on) : []; }
  get search(): { x: number; z: number; r: number } | null { return this.case.phase === 'chase' && this.case.hid > 1.5 ? { ...this.lastSeen, r: 28 + this.case.search * 50 } : null; }
  private sight(x: number, z: number) { return this.host.life()?.sight?.(x, z) ?? 2; }
  private clear(ax: number, az: number, bx: number, bz: number) { return this.host.life()?.clear?.(ax, az, bx, bz) ?? true; }
  private solve = (p: { x: number; z: number }) => this.host.col.resolve(p, 0.28);

  private news(e: News, me: Me) {
    const w = WORDS[this.host.lang()], c = this.case, { card } = this;
    if (e === 'whistle') { this.siren.whistle(); card.say(w.halt, w.haltSub, LAW.stop + 1, true, true); this.host.save(); }
    else if (e === 'explain') { this.siren.whistle(0.6); card.say(w.halt, w.explain[this.offence!], 7); }
    else if (e === 'card') { card.hush(); this.busy = 0; const g = this.nearest(me); if (g) g.goal = { ...this.side(me), run: hypot(g.x - me.x, g.z - me.z) > 9 }; }
    else if (e === 'phone') { card.say(w.phone, '', 5); this.host.save(); }
    else if (e === 'chase') { card.say(w.chase, this.radio(0, w.radio.chase), 5); this.last = this.trail.end - 1; this.lastSeen.x = me.x; this.lastSeen.z = me.z; this.host.save(); }
    else if (e === 'level') card.say(c.level > 2 ? w.block : w.more, c.level > 2 ? this.radio(TRUCK, w.radio.block) : this.radio(1, w.radio.more), 5);
    else if (e === 'lost') { card.say(w.lost, this.radio(0, w.radio.lost), 6); this.back(); this.host.save(); }
    else if (e === 'arrest') { this.taken = 0.01; card.hush(); this.host.off(); const g = this.men[0], p = this.chasers.filter(q => q.on).sort((a, b) => hypot(a.x - me.x, a.z - me.z) - hypot(b.x - me.x, b.z - me.z))[0]; if (g.motion.seat && p) g.put(p.x + Math.cos(p.yaw) * (p.half + 0.7), p.z - Math.sin(p.yaw) * (p.half + 0.7), p.yaw); g.motion.seat = null; g.goal = { ...this.side(me), run: true }; }
  }
  /** Nothing solid within `r`, not even a post or somebody on foot. */
  private free(x: number, z: number, r: number) { this.probe.x = x; this.probe.z = z; this.host.col.resolve(this.probe, r); return hypot(this.probe.x - x, this.probe.z - z) < 0.03; }
  private radio(i: number, t: string) { return `${OFFICERS[i].no}: ${t}`; }
  /** Beside the driver, where there is room. */
  private side(me: Me) { const r = me.id && VEHICLES[me.id].kind === 'car' ? 1.75 : 1.25; for (const s of [-1, 1]) { const p = { x: me.x + Math.cos(me.yaw) * r * s, z: me.z - Math.sin(me.yaw) * r * s }; if (this.free(p.x, p.z, 0.3)) return p; } return { x: me.x, z: me.z + r }; }
  private walkers() { return this.men.filter(g => g.body.root.visible && !g.motion.seat); }
  private nearest(me: Me): Guard | undefined { return this.walkers().sort((a, b) => hypot(a.x - me.x, a.z - me.z) - hypot(b.x - me.x, b.z - me.z))[0]; }
  /** Everybody back to their duty. */
  private back() { for (const c of this.chasers) c.leave(); for (const g of this.men) g.motion.seat = null; this.blocked = false; for (const b of this.blocks.splice(0)) { const i = this.host.col.loose.indexOf(b); if (i >= 0) this.host.col.loose.splice(i, 1); } this.still.cones.count = this.still.bars.count = 0; this.duty = null; this.wait = this.taken = 0; const s = this.host.life()?.sirens; if (s) s.length = 0; }

  update(dt: number, me: Me) {
    if (!this.ready) return; const c = this.case, { card } = this; this.t += dt; card.show(me.playing && !me.menu, this.host.lang()); if (dt <= 0) return; if (!me.playing) { this.siren.play(0, dt); if (c.phase === 'calm') { this.duties(dt, me); this.draw(dt, me); } return; }
    card.update(dt); if (this.said && (this.said.left -= dt) <= 0) this.said = null;
    // what the player does, and who sees it
    const v = Math.abs(me.v), s = me.v < 0 ? -1 : 1, place = this.road.step(dt, this.clock, me.x, me.z, -Math.sin(me.yaw) * s, -Math.cos(me.yaw) * s, v, !!me.id && groupOf(me.id) === 'bicycle'); if (!me.id) this.judge.clear(); this.offence = me.id ? this.judge.step(place, dt) : null;
    const chase = c.phase === 'chase'; this.seen = (chase || !!this.offence) && [...this.chasers.filter(q => q.on), ...this.walkers()].some(p => hypot(p.x - me.x, p.z - me.z) < (chase ? 70 : LAW.sight) && this.clear(p.x, p.z, me.x, me.z));
    let near = 99, foot = 99; if (me.id || chase) this.trail.add(me.x, me.z); if (chase) { if (this.seen) { this.last = this.trail.end - 1; this.lastSeen.x = me.x; this.lastSeen.z = me.z; } for (const q of this.chasers) if (q.on && q.v < 3) near = Math.min(near, hypot(q.x - me.x, q.z - me.z) - (q.car ? 1 : 0)); if (!me.id) for (const g of this.walkers()) foot = Math.min(foot, hypot(g.x - me.x, g.z - me.z)); }
    const now: Sight = { on: me.id && classOf(me.id), v, offence: this.offence, camera: this.offence === 'red', seen: this.seen, near, foot, safe: me.safe, money: this.host.state().money, now: Date.now() }; for (const e of c.step(now, dt)) this.news(e, me);
    if (c.phase === 'stop') card.left(1 - c.t / LAW.stop); card.chase(c.phase === 'chase' ? c.level : 0, this.seen);
    if (c.phase === 'chase') this.follow(dt, me); else if (c.phase === 'station') this.arrest(dt, me); else if (c.phase === 'card') this.write(dt, me); else this.duties(dt, me);
    const out = c.phase === 'chase' ? this.chasers.filter(q => q.on) : [], list = this.host.life()?.sirens; if (list) { list.length = 0; list.push(...out.filter(q => q.v > 1)); } const d = Math.min(99, ...out.map(q => hypot(q.x - me.x, q.z - me.z))); this.siren.play(d < 95 ? 0.12 + 0.88 * (1 - d / 95) ** 1.4 : 0, dt); if (out.length) this.garage.flash(this.t);
    this.draw(dt, me);
  }

  // ---- calm, and a stop at the kerb
  private beside(b: Spot): Spot { return { x: b.x - Math.cos(b.yaw) * 1.05, z: b.z + Math.sin(b.yaw) * 1.05, yaw: b.yaw + 0.9 }; }
  private begin(D: Duty) { this.check.end(this.host.life()?.stream); this.check.wait = 5; this.duty = D; const b = this.men[0], a = this.men[LEAD], s = this.beside(D.bikes[0]); a.put(D.lead.x, D.lead.z, D.lead.yaw); b.put(s.x, s.z, s.yaw); }
  private duties(dt: number, me: Me) {
    const c = this.case; if (c.phase === 'calm' && (this.wait -= dt) <= 0) { this.wait = 0.5; let d = 1e9, D = DUTIES[0]; for (const q of DUTIES) { const e = hypot(q.x - me.x, q.z - me.z) * q.near; if (e < d) { d = e; D = q; } } const old = this.duty, seen = (q: Duty) => hypot(q.x - me.x, q.z - me.z) < 70 && this.sight(q.x, q.z) === 2; if (d > 190) this.duty = null; else if (d < 170 && old !== D && !(old && (seen(old) || seen(D)))) this.begin(D); }
    const D = this.duty, F = this.host.life(); if (F?.led) F.led.on = D?.what === 'zebra'; if (!D) { if (F?.stopped) F.stopped.length = 0; return; } if (D.what === 'zebra') this.helping(dt, F, me); else if (F?.stopped) F.stopped.length = 0; this.thanks = Math.max(0, this.thanks - dt); const turn = (g: Guard, yaw: number) => { const a = yaw - g.yaw; g.yaw += Math.atan2(Math.sin(a), Math.cos(a)) * (1 - Math.exp(-dt * 3)); };
    for (const i of [0, LEAD]) {
      const g = this.men[i]; if (i === (D.what === 'road' ? LEAD : 0) && (c.phase === 'calm' && !(D.what === 'zebra' && this.halting && !this.check.step) ? this.check.run(dt, g, F?.stream, this.say, this.solve, () => { const d = hypot(g.x - me.x, g.z - me.z); if (d < 60) this.siren.whistle(0.5 * (1 - d / 60)); }) : (this.check.end(F?.stream), false))) continue;
      if (this.thanks > 0 && hypot(g.x - me.x, g.z - me.z) < 5) { g.goal = null; g.motion.speed = 0; g.pose = 'waveon'; g.face(me.x, me.z, dt); continue; } const quiet = c.phase !== 'stop' && !(D.what === 'zebra' && (this.halting || i)) && !(i && D.what === 'lights'), at = i ? D.lead : this.beside(D.bikes[0]), post = quiet ? { ...g.beat(at, dt), yaw: at.yaw } : at;
      if (quiet && !me.id && hypot(g.x - me.x, g.z - me.z) < 3.2 && !g.goal) { g.motion.speed = 0; g.face(me.x, me.z, dt); g.pose = (this.met[i] = (this.met[i] ?? 0) + dt) < 2.2 ? 'salute' : null; continue; } if (hypot(g.x - me.x, g.z - me.z) > 9) this.met[i] = 0;
      if (hypot(g.x - post.x, g.z - post.z) > 0.45) { if (this.sight(g.x, g.z) < 2 && this.sight(post.x, post.z) < 2) g.put(post.x, post.z, post.yaw); else g.goal ??= { x: post.x, z: post.z }; } if (!g.walk(dt, this.solve)) continue;
      if (c.phase === 'stop' && hypot(g.x - me.x, g.z - me.z) < LAW.sight) { g.pose = 'point'; g.face(me.x, me.z, dt); } else if (D.what === 'zebra') { g.pose = this.halting ? this.by(me, g, 34, 'car') ? 'halt' : null : i ? this.by(me, SCHOOL_ZEBRA, 6, 'foot') ? 'waveon' : null : this.quietly(g, me); turn(g, this.halting ? post.yaw + (i ? 1 : -1) * 0.9 : post.yaw); } else if (i && D.what === 'lights') { const l = signal(this.clock, 0), change = l.lamp === 'yellow' || (l.lamp === 'red' && l.left > 27); turn(g, l.lamp === 'red' ? -PI / 2 : 0); g.pose = !this.by(me, g, 32, 'car') ? null : change ? 'halt' : l.left % 9 < 3 ? 'waveon' : 'direct'; } else { g.pose = this.quietly(g, me); const q = g.pose && this.by(me, g, 45, 'car'); if (q) g.face(q.x, q.z, dt); else turn(g, post.yaw); }
    }
  }
  /** The nearest of the traffic or of those on foot, the player among them. Every gesture is for somebody. */
  private by(me: Me, p: { x: number; z: number }, r: number, what: 'car' | 'foot') { const F = this.host.life(), q = F?.around?.(p.x, p.z, r, what) ?? null; return q ?? (!me.id === (what === 'foot') && hypot(me.x - p.x, me.z - p.z) < r ? me : null); }
  /** What goes with the watch, if there is anybody to check or to wave on. */
  private quietly(g: Guard, me: Me) { const w = g.watch; return w && this.by(me, g, w === 'measure' ? 42 : 15, 'car') ? w : null; }
  /** licence and registration, please */ readonly check = new Check(); private said: { line: Line; x: number; z: number; left: number } | null = null; private say: Speech = (_who, line, x, _y, z, secs) => { this.said = { line, x, z, left: secs }; };
  /** What an officer or a driver says within earshot, for the subtitles. */ heard(x: number, z: number): string | null { const s = this.said; return s && hypot(s.x - x, s.z - z) < 14 ? STOP[this.host.lang()][s.line] : null; }
  /** how long each has had one near */ private met: number[] = [];
  /** At the school: they stop the traffic for ten seconds in every twenty-four and see the pupils over. */
  private halting = false; private turn = 0;
  private helping(dt: number, F: Folk | null, me: Me) {
    this.turn += dt; if (this.halting ? this.turn > 10 : this.turn > 14 && (!F?.around || this.by(me, SCHOOL_ZEBRA, 7, 'foot')) && ((F?.zebra?.(SCHOOL_ZEBRA) ?? true) || this.turn > 20)) { this.halting = !this.halting; this.turn = 0; if (this.halting) this.siren.whistle(0.25); }
    const S = F?.stopped; if (!S) return; S.length = 0; if (this.halting) for (const s of [-1.8, 1.8]) S.push({ x: SCHOOL_ZEBRA.x, z: SCHOOL_ZEBRA.z + s });
  }
  private write(dt: number, me: Me) {
    const g = this.nearest(me); this.busy += dt; if (g?.walk(dt, this.solve)) { g.face(me.x, me.z, dt); g.pose = this.card.open ? 'write' : 'salute'; } if (this.card.open || (this.busy < 3.2 && g && (g.goal || this.busy < 0.9))) return;
    this.card.ticket(this.case.ticket!, this.host.state().money, this.host.touch, g ? this.men.indexOf(g) : LEAD, () => { this.host.pay(this.case.pay(this.host.state().money)); this.card.close(); this.thanks = 4; this.card.say(WORDS[this.host.lang()].bye, '', 4); });
  }

  // ---- after somebody who drives off
  private follow(dt: number, me: Me) {
    const c = this.case, D = this.duty, q = { x: me.x, z: me.z, yaw: me.yaw, v: Math.abs(me.v), top: me.id ? Math.min(VEHICLES[me.id].drive.top, 34) : 6 }; if (c.level > 2) this.block(me); off(this.shells[0]); /* its own body is no hindrance */ this.wings(dt, me);
    this.chasers.forEach((p, i) => {
      if (i > 2 || (i && c.level < 2) || (i === 2 && this.blocked && !p.on)) return; const d = hypot(p.x - me.x, p.z - me.z); if (p.on && (p.lost || d > 130) && this.sight(p.x, p.z) < 2) p.leave();
      if (!p.on) { const s = i ? null : D?.bikes[0]; if (s && c.t < 6 && hypot(s.x - me.x, s.z - me.z) < 75) p.enter(s.x, s.z, s.yaw, this.trail); else if (this.seen || c.hid < 6) { const g = this.gate(me, i); if (g) { p.enter(g.x, g.z, g.yaw, this.trail); p.v = Math.min(8, q.v); } } }
      off(this.shells[i]); p.step(dt, q, this.trail, this.last, this.chasers);
    });
    // on foot: whoever stands near gets off and comes over
    const g = this.men[0], p = this.chasers[0]; if (!me.id && g.motion.seat && p.v < 0.6 && hypot(p.x - me.x, p.z - me.z) < 14) { g.motion.seat = null; g.put(p.x + Math.cos(p.yaw), p.z - Math.sin(p.yaw), p.yaw); } if (!me.id && !g.motion.seat && (p.on || D)) { g.goal = { x: me.x, z: me.z, run: true }; g.pose = 'halt'; g.walk(dt, this.solve); }
    this.men.slice(0, TRUCK).forEach((m, i) => { const v = this.chasers[i]; if (v.on && (i || me.id || m.motion.seat || p.v > 1)) this.ride(m, i); else if (!v.on) m.motion.seat = null; }); this.guide(dt, me);
  }
  /** The first motorcycle comes up beside the player where the road is wide enough and free: on a lane of the same way if there is one, else on the left, as the others pull over to the right. It keeps to its side, or falls back behind. */
  private look = 0; private flank: -1 | 0 | 1 = 0; private miss = 9;
  private wings(dt: number, me: Me) {
    if ((this.look -= dt) > 0) return; this.look = 0.35; const ax = -Math.sin(me.yaw), az = -Math.cos(me.yaw), out = me.id && VEHICLES[me.id].kind === 'car' ? 2.7 : 2.2, room = (s: 1 | -1) => { for (const a of [-7, -3, 1, 5, 10, 16]) { const x = me.x + ax * a - az * s * out, z = me.z + az * a + ax * s * out; if (Math.max(asphalt(x, z), onRoad(x, z)) < 0.35 || (a > -4 && !this.free(x, z, 0.5))) return false; } return true; };
    const c = this.chasers[0], on = !!me.id && me.v > -0.5, had = this.flank; if (had && on && room(had)) this.miss = 0; else if (had && (this.miss += 0.35) > 0.8) { this.flank = 0; this.miss = 0; } else if (!had && on && (this.miss += 0.35) > 1.2) { const own = (s: 1 | -1) => { const x = me.x - az * s * out, z = me.z + ax * s * out; let d = 4, ok = false; this.near.length = 0; streets().near(x, z, 6, this.near); for (const l of this.near) if (l.car) for (let k = 1; k < l.x.length; k++) { const e = (l.x[k] - x) ** 2 + (l.z[k] - z) ** 2; if (e < d) { d = e; ok = (l.x[k] - l.x[k - 1]) * ax + (l.z[k] - l.z[k - 1]) * az > 0; } } return ok; }, first = own(1) && !own(-1) ? 1 : -1, other = first === 1 ? -1 : 1; this.flank = room(first) ? first : room(other) ? other : 0; if (this.flank) this.miss = 0; }
    c.wing = this.flank ? { side: this.flank, out, ahead: 1.6 } : null;
  }
  /** Who keeps to their place in a chase: at the crossing, and at the roadblock. */
  private guide(dt: number, me: Me) { for (const i of [TRUCK, LEAD]) { const g = this.men[i]; if (!g.walk(dt, this.solve)) continue; g.pose = 'halt'; if (hypot(g.x - me.x, g.z - me.z) < 60) g.face(me.x, me.z, dt); } }
  private ride(m: Guard, i: number) { const b = this.cars[i], v = this.chasers[i], st = b.s.built.steer, s = m.motion.seat ??= { kind: v.car ? 'car' : 'bike', seat: b.build.seat, t: 1, steer: 0, axisAt: st?.at ?? [0, 0, 0], axis: st?.axis ?? [0, 1, 0], speed: 0 }; s.steer = v.steer * b.build.ratio; s.speed = m.motion.speed = v.v; m.x = v.x; m.z = v.z; m.goal = null; }
  /** Where one can turn up unseen: on the way the player came, or on a road behind them. */
  private gate(me: Me, i: number): Spot | null {
    const T = this.trail, taken = (x: number, z: number) => this.chasers.some(q => q.on && hypot(q.x - x, q.z - z) < 9); for (let k = T.end - 3; k >= T.from; k--) { const a = T.at(k)!, d = hypot(a[0] - me.x, a[1] - me.z); if (d < 34 + i * 7) continue; if (d > 95) break; if (this.sight(a[0], a[1]) >= 2 || taken(...a)) continue; const b = T.at(k + 2)!; return { x: a[0], z: a[1], yaw: Math.atan2(a[0] - b[0], a[1] - b[1]) }; }
    return this.spot(me, 38, 85, true, (x, z) => this.sight(x, z) < 2 && !taken(x, z) && (x - me.x) * Math.sin(me.yaw) + (z - me.z) * Math.cos(me.yaw) > 0);
  }
  /** The nearest point on a lane that suits; `to`: one that leads toward the player. */
  private spot(me: Me, least: number, most: number, to: boolean, fit: (x: number, z: number) => boolean): Spot | null {
    this.near.length = 0; streets().near(me.x, me.z, most, this.near); let best: Spot | null = null, b = most;
    for (const l of this.near) { if (!l.car || l.turn) continue; for (let k = 1; k < l.x.length - 1; k += 3) { const x = l.x[k], z = l.z[k], d = hypot(x - me.x, z - me.z); if (d < least || d >= b) continue; const dx = l.x[k + 1] - l.x[k - 1], dz = l.z[k + 1] - l.z[k - 1]; if (to !== dx * (me.x - x) + dz * (me.z - z) > 0 || !fit(x, z) || !this.free(x, z, 1.1)) continue; b = d; best = { x, z, yaw: Math.atan2(-dx, -dz) }; } } return best;
  }
  /** Cones and barriers on one lane and a car across it; the other lane stays free. The patrol car turns off once nobody sees it: never more than three are out. */
  private block(me: Me) {
    const car = this.chasers[2]; if (this.blocked) return; if (car.on) { if (this.sight(car.x, car.z) < 2) car.leave(); else return; } if (!me.id || Math.abs(me.v) < 3) return;
    const fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw), front = (k: number) => (x: number, z: number) => ((x - me.x) * fx + (z - me.z) * fz) / hypot(x - me.x, z - me.z) > k, s = this.spot(me, 70, 125, false, (x, z) => front(0.7)(x, z) && this.sight(x, z) < 2) ?? this.spot(me, 100, 150, false, front(0.8)); if (!s) return;
    this.blocked = true; const p = this.chasers[3], ax = -Math.sin(s.yaw), az = -Math.cos(s.yaw), at = (a: number, r: number) => ({ x: s.x + ax * a - az * r, z: s.z + az * a + ax * r }), M = new THREE.Matrix4(), put = (m: THREE.InstancedMesh, i: number, q: { x: number; z: number }) => { m.setMatrixAt(i, M.makeRotationY(s.yaw).setPosition(q.x, floorAt(q.x, q.z), q.z)); m.instanceMatrix.needsUpdate = true; m.count = i + 1; }, w = at(4, 0.3);
    { const g = at(1.6, -1.1); this.men[TRUCK].put(g.x, g.z, s.yaw + PI); } p.enter(w.x, w.z, s.yaw + PI / 2 - 0.35, this.trail); [[-9, -1.4], [-7, -0.7], [-5, 0], [-3, 0.8], [-9, 1.6], [-1, -1.6]].forEach(([a, r], i) => put(this.still.cones, i, at(a, r))); [0, 1.9].forEach((r, i) => { const q = at(0, r), b: Collider = { t: 'b', ...q, hx: 0.95, hz: 0.12, rot: s.yaw }; put(this.still.bars, i, q); this.blocks.push(b); this.host.col.loose.push(b); });
  }
  /** The officer comes over and salutes; the picture grows dark; the station. */
  private arrest(dt: number, me: Me) {
    const g = this.men[0], c = this.case, was = this.taken; this.taken += dt; if (g.walk(dt, this.solve)) { g.face(me.x, me.z, dt); g.pose = 'salute'; } for (const p of this.chasers) p.v = p.rolled = 0; if (was < 2.6 && this.taken >= 2.6) this.card.dim(true); if (was >= 3.8 || this.taken < 3.8) return;
    this.card.ticket(c.ticket!, this.host.state().money, this.host.touch, LEAD, () => { this.host.pay(c.pay(this.host.state().money)); this.card.close(); this.back(); this.host.bring(YARD, DOOR); this.card.dim(false); this.card.say(WORDS[this.host.lang()].bye, '', 5); });
  }

  private draw(dt: number, me: Me) {
    const D = this.duty, { phase, level } = this.case, chase = phase === 'chase' || phase === 'station';
    this.chasers.forEach((p, i) => {
      const m = this.cars[i], s = i < 2 ? D?.bikes[i as 0 | 1] : i === 2 ? D?.car : null, c = this.shells[i] as Extract<Collider, { t: 'b' }>, set = (x: number, z: number, yaw: number, d: Chaser | null) => { m.siren(!!d && phase === 'chase'); m.draw(x, floorAt(x, z), z, yaw, dt, d); c.x = x; c.z = z; c.rot = yaw; };
      if (p.on) set(p.x, p.z, p.yaw, p); else if (s && !(chase && level > (i ? 1 : 0)) && hypot(s.x - me.x, s.z - me.z) < 200) set(s.x, s.z, s.yaw, null); else { m.hide(); off(c); }
    });
    if (hypot(LORRY.x - me.x, LORRY.z - me.z) < 160) this.lorry.draw(LORRY.x, floorAt(LORRY.x, LORRY.z), LORRY.z, LORRY.yaw, dt, null), this.towed.forEach(m => { m.visible = hypot(LORRY.x - me.x, LORRY.z - me.z) < 90; }); else this.lorry.hide();
    this.men.forEach((g, i) => {
      const { seat } = g.motion, r = g.body.root, on = seat ? this.chasers[i].on : i === LEAD ? !!D : i === TRUCK ? this.blocked : !i && (!!D || this.chasers[0].on || this.taken > 0), home = seat && on ? this.cars[i].model.tilt : this.group; if (r.parent !== home) { home.add(r); r.position.set(0, 0, 0); r.rotation.set(0, 0, 0); }
      g.y = floorAt(g.x, g.z); g.draw(dt, on && hypot(g.x - me.x, g.z - me.z) < 130);
    });
  }
  /** A ticket paid on the phone. */
  settle(i: number) { const n = this.case.settle(i, this.host.state().money); if (n) this.host.pay(n); else this.host.save(); }
  /** The game goes somewhere else: no chase then, and the ticket on the phone. */
  drop() { this.case.drop(); this.card.close(); this.card.dim(false); this.card.hush(); if (this.ready) this.back(); this.siren.stop(); }
}
