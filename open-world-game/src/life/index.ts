/** Townspeople and traffic on screen. How they behave is in crowd.ts; this only draws those who can be seen. */
import * as THREE from 'three';
import type { Collider, Collision } from '../core/collide.ts';
import type { Ctx, Quality, QualityId } from '../core/types.ts';
import { floorAt } from '../core/ground.ts';
import { ARCADE, BUILDINGS } from '../core/town.ts';
import { BENCH, Human } from '../people/human.ts';
import { stature } from '../people/look.ts';
import type { Emote, Look, Motion } from '../people/types.ts';
import { BUILD } from '../vehicles/catalog.ts';
import { VEHICLES } from '../vehicles/garage.ts';
import { Model, release, shape, tread, type Shape } from '../vehicles/model.ts';
import { vehicleMaterial } from '../vehicles/paint.ts';
import type { Build, Seat } from '../vehicles/types.ts';
import { Herd, prepare } from './beast.ts';
import { Crowd, type Mover, type Person, type Ridden, type Watcher } from './crowd.ts';
import { CYCLO_BUILD, FLOOR, GUEST } from './cyclo.ts';
import { Feet } from './feet.ts';
import { Phones, roleLook, townLook } from './looks.ts';
import { Rack } from './parked.ts';
import { pillion } from './passenger.ts';
import { HOMES, Pets } from './pets.ts';
import { BOARD, EXTRAS, extraColliders, isOut, TABLES, TRIPS, upright, type Extra, type Trip } from './scenes.ts';
import { voiceFor, wareAt, type Soul } from './talk.ts';
import { basket, bowl, chess, drink, load, PLASTIC, POLE, pole, rod, SAG, still, STOOL, stool, type Load } from './wares.ts';

/** People, those of the street scenes and vehicles out, how far off they are still drawn, where the finer figures (none at 0) and the shadows end, and how fine each of them is. One kind loads sooner, so only `high` has both. */
interface Plan { people: number; /** out of EXTRAS */ extras: number; cars: number; far: number; near: number; shade: number; fine: number; plain: number; ride: number; /** from here on a bike on the road is drawn plain, along with the parked ones */ swap: number; /** of cats and dogs */ pet: number }
const HIGH: Plan = { people: 22, extras: 11, cars: 9, far: 120, near: 13, shade: 34, fine: 0.65, plain: 0.25, ride: 0.45, swap: 24, pet: 1 };
const PLAN: Record<QualityId, Plan> = { low: { people: 6, extras: 3, cars: 3, far: 55, near: 0, shade: 0, fine: 0.25, plain: 0.25, ride: 0.2, swap: 11, pet: 0.2 }, medium: { people: 12, extras: 7, cars: 6, far: 80, near: 0, shade: 18, fine: 0.5, plain: 0.5, ride: 0.3, swap: 14, pet: 0.5 }, high: HIGH, ultra: HIGH };
const BRAKE = { brake: 1 }, COAST = { brake: 0 };
/** The bench as somebody of this height, drawn that much larger or smaller, meets it. */
const benchFor = (tall: number): Seat => { const f = ([x, y, z]: [number, number, number]): [number, number, number] => [x, y / tall, z / tall]; return { ...BENCH, hip: f(BENCH.hip), door: f(BENCH.door), hands: [f(BENCH.hands[0]), f(BENCH.hands[1])], feet: [f(BENCH.feet[0]), f(BENCH.feet[1])] }; };
/** The same for a seat of 0.27 m on the ground, and for the saddle of a parked motorbike, taken sideways. */
const squat = (tall: number): Seat => { const y = (STOOL + 0.125) / tall; return { hip: [0, y, 0.02], hands: [[0.13, y + 0.1, -0.2], [-0.13, y + 0.1, -0.2]], feet: [[0.13, 0, -0.32], [-0.13, 0, -0.32]], lean: 0.12, door: [0, 0, -0.8] }; };
const perch = (hip: number, tall: number): Seat => ({ hip: [0, hip / tall, -0.03], hands: [[0.11, hip / tall + 0.09, -0.3], [-0.11, hip / tall + 0.09, -0.3]], feet: [[0.1, 0, -0.42], [-0.1, 0, -0.42]], lean: 0.02, door: [0, 0, -0.9] });
const scaled = (s: Seat, k: number): Seat => { const f = (p: readonly number[]) => p.map(v => v / k) as [number, number, number]; return { hip: f(s.hip), hands: [f(s.hands[0]), f(s.hands[1])], feet: [f(s.feet[0]), f(s.feet[1])], lean: s.lean, door: f(s.door) }; };
const tallness = (i: number) => 0.96 + ((i * 7) % 11) * 0.0075;
const pause = () => new Promise<void>(r => setTimeout(r));

let drawn = 0;
/** Somebody who can be drawn, fine up close and plain further off. */
class Figure {
  readonly motion: Motion = { speed: 0, side: 0, air: null, seat: null, helmet: false, hold: null, emote: null };
  private fine?: Human; private plain?: Human; private now?: Human; private wait = 0; private fresh = true; private shade = true; readonly look: Look; /** the mouth, 0 to 1: set again every frame while they speak */ open = 0; private home: THREE.Object3D; private turn = drawn++;
  readonly place: NonNullable<Motion['seat']>;
  /** Nobody is quite as tall as the next one. */ readonly tall: number;
  constructor(look: Look, home: THREE.Object3D, tall = 1, helmet = false) { this.look = look; this.home = home; this.tall = tall; this.motion.helmet = helmet; this.place = { kind: 'bench', seat: benchFor(tall), t: 0, steer: 0, axisAt: [0, 0, 0], axis: [0, 1, 0], speed: 0 }; }
  /** Make one missing figure; false when there is nothing left to do. */
  make(p: Plan): boolean {
    if (!this.plain) { this.plain = this.born(p.plain); return true; } if (p.near > 0 && !this.fine) { this.fine = this.born(p.fine); return true; } return false;
  }
  private born(detail: number) { const h = new Human(this.look, detail); h.root.visible = false; h.root.name = 'townsperson'; h.root.scale.setScalar(this.tall); if (this.motion.helmet) h.update(0, this.motion); this.home.add(h.root); return h; }
  /** On show now. */ get on(): Human | undefined { return this.now; }
  hide() { if (this.now) { this.now.root.visible = false; this.now = undefined; } }
  /** Which of the two is on show from here; null while there is none yet. */
  show(p: Plan, d: number): THREE.Object3D | null {
    const edge = this.now === this.fine ? 1.15 : 1, h = (this.fine && d < p.near * edge ? this.fine : this.plain) ?? this.plain; if (!h) return null; this.fresh = h !== this.now; if (this.fresh) { this.hide(); this.now = h; h.root.visible = true; }
    const cast = d < p.shade; if (cast !== this.shade || this.fresh) { this.shade = cast; h.root.traverse(cast ? SHADE : BARE); } return h.root;
  }
  /** Once the root is in its place. `beat` counts frames: far away the pose is worked out less often, but the figure still moves every frame and the legs keep up. */
  pose(dt: number, d: number, inView: boolean, beat: number, gaze: number) {
    const h = this.now; if (!h) { this.open = 0; return; } h.gaze = gaze; h.talk = this.open; this.open = 0; this.wait += dt; const every = !inView ? 6 : d < 45 ? 1 : 2; if (!this.fresh && (beat + this.turn) % every) return;
    const all = Math.min(this.wait, 0.3), n = Math.max(1, Math.ceil(all / 0.05 - 1e-6)); for (let i = 0; i < n; i++) h.update(all / n, this.motion); this.wait = 0; this.fresh = false;
  }
  dispose() { this.fine?.dispose(); this.plain?.dispose(); this.fine = this.plain = this.now = undefined; }
}
const SHADE = (o: THREE.Object3D) => { o.castShadow = true; }, BARE = (o: THREE.Object3D) => { o.castShadow = false; };

/** The rider, then whoever comes along. */
interface Car { m: Mover; build: Build; model: Model; crew: Figure[]; turned: number; shade: boolean; /** its number among the plain ones, or -1 */ plain: number; near: boolean }

export class Life {
  readonly root = new THREE.Group(); readonly solids: Extract<Collider, { t: 'c' }>[] = [];
  /** A driver sounds the horn at the player. */ onHorn: (x: number, z: number) => void = () => {};
  private onRoad: Mover[] = [];
  /** Vehicles out on the road now; the same array every time. */
  get traffic(): readonly Mover[] { const w = this.crowd, l = this.onRoad; l.length = 0; if (w) for (let i = 0; i < w.moving; i++) l.push(w.traffic[i]); return l; }
  crowd?: Crowd; pets?: Pets; private ctx: Ctx; private col: Collision; private plan: Plan; private folk: Figure[] = []; private cars: Car[] = []; private shapes = new Map<Trip['id'], Shape>(); private extras: { e: Extra; f: Figure; clock: number }[] = []; private goods = vehicleMaterial(false); private props: THREE.BufferGeometry[] = []; private loads = new Map<Load, THREE.BufferGeometry>(); private carry?: { all: THREE.Group; ends: THREE.Group[] }; private beat = 0; private rich = true; private feet = new Feet(HIGH.people + HIGH.extras + HOMES.length); private herd?: Herd; private half = false; private rack?: Rack; private racked = 0;
  private cam = new THREE.Vector3(); private view = new THREE.Frustum(); private mat = new THREE.Matrix4(); private ball = new THREE.Sphere(); private houses: Float32Array;
  constructor(ctx: Ctx, col: Collision) {
    this.ctx = ctx; this.col = col; this.plan = PLAN[ctx.quality.id]; this.root.name = 'life';
    this.houses = new Float32Array(BUILDINGS.flatMap(b => { const s = b.face === 's' ? 1 : -1, open = b.style === 'arcade' ? ARCADE : 0, z0 = b.z - s * open, z1 = b.z - s * b.d; return [b.x - b.w / 2 + 0.2, Math.min(z0, z1) + 0.2, b.x + b.w / 2 - 0.2, Math.max(z0, z1) - 0.2]; }));
  }

  async init(progress: (p: number) => void = () => {}) {
    const p = this.plan; this.rich = this.ctx.quality.id !== 'low';
    const w = this.crowd = new Crowd(this.col, HIGH.people, TRIPS.map(t => t.id), 11, true); this.pets = new Pets(this.col); w.onHorn = (x, z) => this.onHorn(x, z); w.view = this.glance; w.hides = (ax, az, bx, bz) => this.hidden(ax, az, bx, bz); this.solids.push(...w.solids, ...this.stands); progress(0.2); await pause();
    for (const m of w.people) { const l = m.sells ? roleLook('vendor', m.i) : townLook(m.i); m.upright = l.top === 'aodai' || l.top === 'nguthan'; /* its long back would go through the bench */ this.folk.push(new Figure(l, this.root, tallness(m.i))); } w.populate(p.people, p.cars); EXTRAS.forEach((e, i) => this.extras.push(this.extra(e, i))); this.settle(); this.furnish(); this.rack = new Rack(this.ctx.quality.id); this.root.add(this.feet.mesh, this.rack.root); this.ctx.scene.add(this.root);
    const all = p.people + p.extras + p.cars * 1.5 + this.rack.ids.length + 1; let n = 0, last = performance.now(); while (this.grow()) { n++; if (performance.now() - last > 40) { progress(0.2 + 0.8 * Math.min(1, n / (all * (p.near ? 2 : 1) + p.cars + 1))); await pause(); last = performance.now(); } } progress(1);
  }
  /** Make the next thing still missing. After the start this happens one a frame, so a change of quality does not stall. */
  private grow(): boolean {
    const w = this.crowd!, p = this.plan;
    if (this.cars.length < w.moving) { const m = w.traffic[this.cars.length], id = m.cyclo ? 'cyclo' : m.id, b = m.cyclo ? CYCLO_BUILD : BUILD[m.id]!; let s = this.shapes.get(id); if (!s) { this.shapes.set(id, s = shape(b.make(p.ride))); return true; } this.cars.push(this.vehicle(m, b, s)); return true; }
    const r = this.rack; if (r && this.racked < r.ids.length) { const id = r.ids[this.racked++], own = this.shapes.get(id), s = own ?? shape(BUILD[id]!.make(p.ride)); r.take(id, s); if (!own) release(s); if (this.racked === r.ids.length) { for (const c of this.cars) if (!c.m.cyclo && VEHICLES[c.m.id].kind === 'bike') c.plain = r.rider(c.m.id, this.paintOf(c.m), this.shapes.get(c.m.id)!); r.finish(); } return true; }
    if (!this.herd && !this.half) { this.half = true; prepare('cat', p.pet); return true; }
    if (!this.herd) { this.herd = new Herd(HOMES, p.pet); this.root.add(this.herd.mesh); return true; }
    for (let i = 0; i < w.moving; i++) for (const f of this.cars[i].crew) if (f.make(p)) return true; for (let i = 0; i < EXTRAS.length; i++) if (isOut(i, p.extras) && this.extras[i].f.make(p)) return true; for (let i = 0; i < w.count; i++) if (this.folk[i].make(p)) return true; return false;
  }
  private paintOf(m: Mover) { return (m.i * 2 + 1) % VEHICLES[m.id].paints.length; }
  private vehicle(m: Mover, b: Build, s: Shape): Car {
    const model = new Model(s, b.wheels, b.radius, this.rich), t = TRIPS[m.i], bike = m.cyclo || VEHICLES[m.id].kind === 'bike', crew: Figure[] = []; if (m.cyclo) model.paint(0x1f5a86, 0x2c6e4f); else { const c = VEHICLES[m.id].paints[this.paintOf(m)]; model.paint(c.body, c.accent); } model.root.visible = false; this.root.add(model.root);
    const join = (role: Trip['role'], n: number, kind: 'bike' | 'car' | 'bench', seat: Seat, tall = 1) => { const f = new Figure(role ? roleLook(role, 60 + m.i * 5 + n, !m.cyclo) : townLook(60 + m.i, bike), model.tilt, tall, bike && !m.cyclo), q = f.place; q.kind = kind; q.seat = seat; q.t = n ? 0.98 : 1; f.motion.seat = q; crew.push(f); return f; };
    const q = join(t.role, 0, bike ? 'bike' : 'car', m.cyclo ? { ...b.seat, feet: [[0, 0, 0], [0, 0, 0]] } : b.seat).place; if (m.cyclo) q.t = 0.98; if (s.built.steer) { q.axisAt = s.built.steer.at; q.axis = s.built.steer.axis; }
    if (t.behind && m.cyclo) join(t.behind, 1, 'bench', GUEST).place.t = 1;
    else if (t.behind) { const p = pillion(b), back = t.child ? 0.13 : 0, on = (d: number): Seat => ({ ...p, hip: [0, p.hip[1], p.hip[2] + d], hands: [[...p.hands[0]], [...p.hands[1]]], feet: [[p.feet[0][0], p.feet[0][1], p.feet[0][2] + d], [p.feet[1][0], p.feet[1][1], p.feet[1][2] + d]] }); join(t.behind, 1, 'bike', on(back)); if (t.child) { const c = on(-0.14), k = 0.62, z = c.hip[2]; join('child', 2, 'bike', scaled({ ...c, hands: [[0.13, c.hip[1] + 0.12, z - 0.16], [-0.13, c.hip[1] + 0.12, z - 0.16]], feet: [[0.19, c.hip[1] - 0.36, z - 0.12], [-0.19, c.hip[1] - 0.36, z - 0.12]] }, k), k); } }
    if (t.load) { let g = this.loads.get(t.load); if (!g) this.loads.set(t.load, g = load(t.load, this.plan.ride)); const o = new THREE.Mesh(g, this.goods), h = b.seat.hip; o.name = 'load'; o.castShadow = o.receiveShadow = true; o.position.set(0, h[1] - 0.1, h[2] + (t.load === 'bags' ? 0.34 : 0.42)); model.tilt.add(o); }
    return { m, build: b, model, crew, turned: 0, shade: true, plain: -1, near: true };
  }
  /** Somebody of the street scenes, in place for good. */
  private extra(e: Extra, i: number) {
    const tall = tallness(i + 4), look = roleLook(e.role, 30 + i), f = new Figure(look, this.root, tall), q = f.place, size = tall * stature(look); if (e.does === 'fish') f.motion.hold = 'rod'; if (!upright(e)) { q.t = 1; f.motion.seat = q; q.seat = e.does === 'rest' ? perch(BUILD.wavealpha110!.seat.hip[1], size) : squat(size); } return { e, f, clock: i * 2.3 };
  }
  /** Room for those who are out, and none for the others. */
  private readonly stands = extraColliders(EXTRAS.length);
  private settle() { const n = this.plan.extras, all = extraColliders(EXTRAS.length); this.stands.forEach((c, i) => { const on = isOut(i, n) || i === EXTRAS.length; c.x = on ? all[i].x : 1e5; c.z = on ? all[i].z : 1e5; }); }
  /** What they sit at and on, in one draw, and the vendor's load. */
  private furnish() {
    for (const g of this.props.splice(0)) g.dispose(); this.root.getObjectByName('wares')?.removeFromParent(); this.carry?.all.removeFromParent(); const d = this.plan.ride, y = floorAt(BOARD.x, BOARD.z), low = y + 0.45, mesh = (g: THREE.BufferGeometry) => { this.props.push(g); const o = new THREE.Mesh(g, this.goods); o.castShadow = o.receiveShadow = true; return o; };
    const o = mesh(still(d, k => { chess(k, BOARD.x, y, BOARD.z); EXTRAS.slice(0, this.plan.extras).forEach((e, i) => { if (e.does === 'rest' || e.does === 'exercise') return; stool(k, e.x, y, e.z, i * 0.7, PLASTIC[i % 3]); const s = e.mate ? -1 : 1; if (e.does === 'chess') drink(k, e.x + s * 0.32, y, e.z + s * 0.4, true); }); TABLES.forEach((t, n) => { if (this.plan.extras < (n ? 9 : 5)) return; if (t.food) for (const s of [-1, 1]) bowl(k, t.x + s * 0.13, low, t.z - s * 0.05); }); })); o.name = 'wares'; o.frustumCulled = false; this.root.add(o);
    // the glasses go from the table to the lips and back
    for (const g of this.glasses.splice(0)) g?.removeFromParent(); const [tea, coffee] = [true, false].map(t => still(d, k => drink(k, 0, 0, 0, t))); this.props.push(tea, coffee);
    EXTRAS.slice(0, this.plan.extras).forEach((e, i) => { if (e.does !== 'eat' && e.does !== 'sip') return; const g = new THREE.Mesh(e.does === 'eat' || e.mate ? tea : coffee, this.goods), s = e.mate ? -1 : 1; g.position.set(e.x + s * 0.56, low, e.z + s * 0.16); g.userData.at = g.position.clone(); g.castShadow = true; g.name = 'glass'; this.root.add(g); this.glasses[i] = g; });
    const all = new THREE.Group(), ends = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(0, -SAG, s * POLE); g.add(mesh(basket(d, s < 0 ? [0xe08a28, 0xe9a53a, 0xc9c23f] : [0x4f8a3a, 0x6fa64a, 0x3d7434], s > 0))); all.add(g); return g; }); all.add(mesh(pole(d))); this.carry = { all, ends }; this.line?.removeFromParent(); this.line = mesh(rod(d));
  }

  /** `on` is the vehicle under the player, if any: pass it from the moment they get on until they are off again. `seat` is the place on a bench the player has, or is about to. */
  update(dt: number, player: Watcher, on?: Ridden | null, seat?: { x: number; z: number } | null) {
    const w = this.crowd; if (!w) return; const c = this.ctx.camera; this.cam.setFromMatrixPosition(c.matrixWorld); this.view.setFromProjectionMatrix(this.mat.multiplyMatrices(c.projectionMatrix, this.mat.copy(c.matrixWorld).invert())); w.update(dt, player, on, seat); this.grow(); this.beat++;
    this.phones.update(dt, w.count, this.able); this.feet.begin(); for (let i = 0; i < w.count; i++) this.person(w.people[i], this.folk[i], dt); this.hours += dt; for (let i = 0; i < EXTRAS.length; i++) if (isOut(i, this.plan.extras)) this.stand(this.extras[i], dt, player);
    const m = this.pets!; m.step(Math.min(dt, 0.1), player, on, this.traffic, w.people, w.count); if (this.herd) m.draw(this.herd, this.feet, this.small, this.beat); this.feet.end(); for (let i = 0; i < this.cars.length; i++) this.car(this.cars[i], dt, i < w.moving); this.rack?.update(this.far);
  }
  /** Somebody sits on this place of a bench, or is about to. */
  seatTaken(p: { x: number; z: number }): boolean { return this.crowd?.seatTaken(p.x, p.z) ?? false; }
  /** A cat or dog within the player's reach, who could pet it now. */
  petNear(x: number, z: number): { kind: 'cat' | 'dog'; x: number; z: number } | null { const p = this.herd && this.pets?.near(x, z); return p ? { kind: p.home.kind, ...this.pets!.head(p) } : null; }
  /** Pet it. Returns where it is, to turn to; null when it has just gone. */
  pet(x: number, z: number): { kind: 'cat' | 'dog'; x: number; z: number; tall: boolean } | null { const p = this.herd && this.pets?.near(x, z); if (!p) return null; const lies = p.act === 'lie' || p.act === 'sleep'; this.pets!.pet(p, x, z); return { kind: p.home.kind, tall: p.home.kind === 'dog' && !lies, ...(lies ? this.pets!.head(p) : { x: p.x, z: p.z }) }; }
  /** The player begins a gesture: people near by look over, and some answer. Returns who saw it. */
  greet(emote: Emote): number[] { return this.crowd?.greet(emote) ?? []; }
  /** The soft patch under the player, who is drawn elsewhere: call it once the body is in its place. 0 is none (riding, hidden, high in a jump), 1 is standing. */
  ground(x: number, y: number, z: number, strength: number, yaw = 0, speed = 0) { this.feet.set(0, x, y, z, strength, yaw, speed); }
  private phones = new Phones(HIGH.people);
  /** Standing about alone or settled on a bench, and not taken up with the player. A little before getting up the phone goes away. */
  private able = (i: number): boolean => { const w = this.crowd!, p = w.people[i], k = p.stop >= 0 ? w.paths.stops[p.stop].kind : ''; return !p.sells && !p.emote && !p.reply && p.heed <= 0 && !p.quick && this.folk[i].look.age !== 'child' && p.t > 1.2 && (p.mode === 'sit' ? p.seat === 1 : p.mode === 'stay' && !p.back && p.clock > 1 && k !== 'talk' && k !== 'keeper'); };
  private person(p: Person, f: Figure, dt: number) {
    const sit = p.mode === 'sit' && p.seat > 0, d = this.seen(p.x, p.z, 0.9, 0.7); if (d < 0) { f.hide(); return; }
    const m = f.motion, sn = Math.sin(p.yaw), cs = Math.cos(p.yaw), k = 1 / f.tall; m.speed = (-sn * p.mx - cs * p.mz) * k; m.side = (cs * p.mx - sn * p.mz) * k; m.seat = sit ? f.place : null; if (p.sells) m.hold = 'pole'; f.place.t = p.seat; m.emote = p.emote ?? (this.phones.has(p.i) ? 'phone' : null);
    const inView = this.inView, r = f.show(this.plan, d); if (!r) return; const b = sit ? this.crowd!.paths.stops[p.stop].seat! : null; r.position.set(b ? b.x : p.x, p.y, b ? b.z : p.z); r.rotation.y = b ? b.yaw : p.yaw; f.pose(dt, d, inView, this.beat, m.emote === 'phone' ? p.look * 0.3 : p.look); if (p.sells && f.on) this.shoulder(f.on, p);
    const dark = Math.min(1, (45 - d) / 15); if (dark > 0) { const o = b ? 0.8 - 0.425 * Math.min(1, p.seat / 0.4) : 0, a = b ? b.yaw : p.yaw; this.feet.add(r.position.x - Math.sin(a) * o, p.y, r.position.z - Math.cos(a) * o, dark, a, b ? 0 : Math.hypot(p.mx, p.mz)); }
  }
  /** The pole goes with whichever figure is on show; the baskets hang straight down from it and swing with the steps. */
  private shoulder(h: Human, p: Person) {
    const c = this.carry, at = h.poleAt; if (!c) return; if (c.all.parent !== at) at.add(c.all); const v = Math.hypot(p.mx, p.mz), w = Math.min(1, v) * 0.07;
    c.ends.forEach((g, i) => { g.quaternion.copy(at.quaternion).invert().multiply(this.swing.setFromEuler(this.tip.set(w * Math.sin(p.clock * 6.1 + i * 1.3) + Math.min(0.06, v * 0.03), i * 0.4, w * 0.6 * Math.sin(p.clock * 3.05 + i), 'YXZ'))); });
  }
  private swing = new THREE.Quaternion(); private tip = new THREE.Euler();
  private stand(o: { e: Extra; f: Figure; clock: number }, dt: number, player: Watcher) {
    const { e, f } = o, m = f.motion, d = this.seen(e.x, e.z, 0.9, 0.7), r = (o.clock += dt, d < 0) ? null : f.show(this.plan, d); if (!r) { f.hide(); return; } const y = floorAt(e.x, e.z), t = o.clock, near = Math.hypot(player.x - e.x, player.z - e.z);
    // at the board they move by turns and think between; the others lift the glass now and then
    const c = (e.does === 'chess' ? this.hours + (e.mate ?? 0) * 8 : t) % 16; m.emote = e.does === 'exercise' ? 'exercise' : e.does === 'chess' ? (c < 2.1 ? 'move' : c > 9 && c < 14.5 ? 'think' : null) : e.does === 'rest' ? (c > 7 && this.clockOf(e) <= 0 ? 'phone' : null) : upright(e) ? null : c < 3.4 && this.clockOf(e) <= 0 ? 'sip' : null;
    let look = e.mate === undefined || e.does === 'chess' ? 0 : 0.12 * Math.sin(t * 0.5); if (near < 4.5 && near > 0.3 && e.does !== 'exercise' && ((t % 9) < 4 || e.does === 'serve' || this.clockOf(e) > 0)) { const a = Math.atan2(e.x - player.x, e.z - player.z) - e.yaw, b = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(b) < 1.7) look = Math.max(-1.1, Math.min(1.1, b)); }
    const inView = this.inView; r.position.set(e.x, y, e.z); r.rotation.y = e.yaw; f.pose(dt, d, inView, this.beat, look); if (e.does === 'fish' && f.on && this.line && this.line.parent !== f.on.rodAt) f.on.rodAt.add(this.line);
    const glass = this.glasses[EXTRAS.indexOf(e)]; if (glass && f.on) { const at = glass.userData.at as THREE.Vector3, w = c > 3.3 ? 0 : THREE.MathUtils.smoothstep(c, 0.35, 0.95) * (1 - THREE.MathUtils.smoothstep(c, 2.5, 3.2)); glass.visible = d < 40; glass.position.copy(at); glass.quaternion.identity(); if (w > 0) { const h = f.on.rodAt; h.updateWorldMatrix(true, false); h.getWorldQuaternion(this.swing); glass.quaternion.slerp(this.swing, w); glass.position.lerp(this.grip.set(0, -0.055, 0).applyMatrix4(h.matrixWorld), w); } } const dark = Math.min(1, (45 - d) / 15); if (dark > 0) this.feet.add(e.x - Math.sin(e.yaw) * (upright(e) ? 0 : 0.2), y, e.z - Math.cos(e.yaw) * (upright(e) ? 0 : 0.2), dark, e.yaw, 0);
  }
  private line?: THREE.Mesh;
  /** Seconds each of the extras still speaks or listens: no sip and no phone meanwhile. */ private speaks = new Map<Extra, number>(); private clockOf(e: Extra) { return (this.speaks.get(e) ?? 0) - this.hours; }
  private heard: Soul[] = []; private kept: Soul[] = [];
  /** Who can speak within `r` metres: people by their number, those of the scenes from 100 on. The same array every time. */
  souls(x: number, z: number, r: number): readonly Soul[] {
    const l = this.heard, w = this.crowd; l.length = 0; if (!w) return l; const add = (id: number, look: Look, x: number, y: number, z: number, i: number) => { const s = (this.kept[id] ??= { id, who: voiceFor(look, i), x, y, z, still: true, free: false }); s.x = x; s.z = z; s.y = y; l.push(s); return s; };
    for (let i = 0; i < w.count; i++) { const p = w.people[i]; if (Math.hypot(p.x - x, p.z - z) > r) continue; const look = this.folk[i].look, sit = p.mode === 'sit' && p.seat > 0.5, s = add(i, look, p.x, p.y + (sit ? 1.15 : 1.5) * stature(look), p.z, i); s.still = p.mode === 'stay' || sit; s.free = p.mode === 'stay' && !p.emote && !p.reply; if (p.sells) { s.who = 'chi'; s.sells = 'fruit'; } else s.sells = p.mode === 'stay' && p.stop >= 0 && w.paths.stops[p.stop].kind === 'keeper' ? wareAt(p.x, p.z) : undefined; }
    EXTRAS.forEach((e, i) => { if (!isOut(i, this.plan.extras) || Math.hypot(e.x - x, e.z - z) > r) return; const look = this.extras[i].f.look, s = add(100 + i, look, e.x, floorAt(e.x, e.z) + (upright(e) ? 1.5 : 1), e.z, i); if (e.voice) s.who = e.voice; }); return l;
  }
  act(id: number, what: 'look' | 'phone' | 'stay', secs: number) {
    if (id >= 100) { const e = EXTRAS[id - 100]; if (e) this.speaks.set(e, this.hours + secs); return; } const p = this.crowd?.people[id]; if (!p) return;
    if (what === 'look') { p.heed = Math.max(p.heed, secs); p.delay = 0; } else if (what === 'phone') { p.emote = 'phone'; p.act = secs; } if (what !== 'look' && (p.mode === 'stay' || p.mode === 'sit')) p.t = Math.max(p.t, secs);
  }
  /** How far their mouth opens, 0 to 1. */
  mouth(id: number, open: number) { const f = id >= 100 ? this.extras[id - 100]?.f : this.folk[id]; if (f) f.open = open; }
  private hours = 0; private glasses: (THREE.Mesh | undefined)[] = []; private grip = new THREE.Vector3();
  private car(c: Car, dt: number, out: boolean) {
    const { m, model, build: b } = c, d = out ? this.seen(m.x, m.z, 2.4, 2.6) : -1; if (d < 0) { model.root.visible = false; for (const f of c.crew) f.hide(); this.rack?.ride(c.plain, null); return; } const near = d < this.plan.swap * (c.near ? 1.1 : 1) || !(c.plain >= 0 && this.rack?.ride(c.plain, m));
    if (near) this.rack?.ride(c.plain, null); if (near !== c.near) { c.near = near; for (const o of model.tilt.children) if (o.name !== 'townsperson' && o.name !== 'load') o.visible = near; }
    model.root.visible = true; const crank = b === CYCLO_BUILD ? this.shapes.get('cyclo')!.built.crank! : undefined; if (crank) { c.turned = (c.turned + m.rolled / b.radius[1] / crank.gear) % (Math.PI * 2); tread(b.seat, crank, c.turned, c.crew[0].place.seat); }
    model.root.position.set(m.x, m.y, m.z); model.root.rotation.y = m.yaw; model.tilt.rotation.set(m.pitch, 0, m.roll, 'YXZ'); model.pose(m.steer, m.rolled, b.ratio, m.v, crank && c.turned); model.lamps(m.braking ? BRAKE : COAST);
    const cast = d < this.plan.shade; if (cast !== c.shade) { c.shade = cast; model.root.traverse(o => { if ((o as THREE.Mesh).material === model.mat || o.name === 'load') o.castShadow = cast; }); }
    if (d > this.plan.far * 0.75 && m.half > 0.6) { for (const f of c.crew) f.hide(); return; }
    c.crew.forEach((f, i) => { const q = f.place; q.steer = i || m.cyclo ? 0 : m.steer * b.ratio; q.speed = f.motion.speed = q.kind === 'bench' ? 0 : Math.max(m.v, i || m.cyclo ? 1 : 0); const r = f.show(this.plan, d); if (r && q.kind === 'bench') r.position.y = FLOOR; f.pose(dt, d, this.inView, this.beat, i ? 0.35 * Math.sin(this.hours * 0.4 + m.i) : m.look); });
  }

  private inView = true;
  private small = (x: number, z: number) => this.seen(x, z, 0.2, 0.4);
  private far = (x: number, z: number) => this.seen(x, z, 0.9, 1.2);
  /** Distance to something `wide` across to each side, or -1 when the haze or a house hides it. Close by it counts as seen even behind the camera, for its shadow. */
  private seen(x: number, z: number, wide: number, r: number): number {
    const e = this.cam, dx = x - e.x, dz = z - e.z, d = Math.hypot(dx, dz); if (d > this.plan.far) return -1; this.ball.center.set(x, 0.9, z); this.ball.radius = r + 0.5; this.inView = this.view.intersectsSphere(this.ball); if (!this.inView && d > 16) return -1;
    if (d < 8 || e.y > 5.5) return d; const nx = (-dz / d) * wide, nz = (dx / d) * wide; return this.hidden(x + nx, z + nz) && this.hidden(x - nx, z - nz) ? -1 : d;
  }
  /** For the crowd: 2 in sight, 1 ahead but behind a house or in the haze, 0.5 just out of the picture, 0 behind. */
  private glance = (x: number, z: number): number => {
    const e = this.cam, dx = x - e.x, dz = z - e.z, d = Math.hypot(dx, dz); this.ball.center.set(x, 0.9, z); this.ball.radius = 1.6; if (!this.view.intersectsSphere(this.ball)) { const m = this.ctx.camera.matrixWorld.elements; return -dx * m[8] - dz * m[10] > d * 0.25 ? 0.5 : 0; } if (d > this.plan.far + 1) return 1; if (d < 8 || e.y > 5.5) return 2;
    const nx = -dz / d, nz = dx / d; return this.hidden(x + nx, z + nz) && this.hidden(x - nx, z - nz) && this.hidden(x, z) ? 1 : 2;
  };
  /** Is there a house between this spot and the camera, or another place? All of them are taller than any line of sight from the street. */
  private hidden(x: number, z: number, ex = this.cam.x, ez = this.cam.z): boolean {
    const H = this.houses, dx = x - ex, dz = z - ez;
    for (let i = 0; i < H.length; i += 4) { let a = 0, b = 1; const x0 = (H[i] - ex) / dx, x1 = (H[i + 2] - ex) / dx, z0 = (H[i + 1] - ez) / dz, z1 = (H[i + 3] - ez) / dz; a = Math.max(a, Math.min(x0, x1), Math.min(z0, z1)); b = Math.min(b, Math.max(x0, x1), Math.max(z0, z1)); if (a < b) return true; } return false;
  }

  setQuality(q: Quality) {
    const p = PLAN[q.id]; this.rack?.setQuality(q.id); if (p === this.plan) return; const old = this.plan; this.plan = p; const w = this.crowd; if (!w) return;
    // different figures are made again one by one; vehicles keep the shape they have
    if (p.fine !== old.fine || p.plain !== old.plain) for (const f of [...this.folk, ...this.extras.map(e => e.f), ...this.cars.flatMap(c => c.crew)]) { f.hide(); f.dispose(); }
    for (let i = p.people; i < this.folk.length; i++) this.folk[i].hide(); for (let i = p.extras; i < this.extras.length; i++) if (!isOut(i, p.extras)) this.extras[i].f.hide(); this.settle(); this.furnish(); w.populate(p.people, p.cars);
  }
  dispose() { for (const f of this.folk) f.dispose(); for (const { f } of this.extras) f.dispose(); for (const c of this.cars) { for (const f of c.crew) f.dispose(); c.model.dispose(); } for (const g of [...this.props, ...this.loads.values()]) g.dispose(); this.goods.dispose(); for (const s of this.shapes.values()) release(s); for (const s of this.solids) { s.x = s.z = 1e5; } this.feet.dispose(); this.rack?.dispose(); this.herd?.dispose(); this.root.removeFromParent(); this.folk = []; this.extras = []; this.cars = []; this.crowd = undefined; }
}
