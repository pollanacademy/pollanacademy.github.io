/** Townspeople and traffic on screen. How they behave is in crowd.ts; this only draws those who can be seen. */
import * as THREE from 'three';
import type { Collider, Collision } from '../core/collide.ts';
import type { Ctx, Quality, QualityId } from '../core/types.ts';
import { floorAt } from '../core/ground.ts';
import { ISLAND } from '../core/config.ts';
import { ARCADE, BUILDINGS, INDOORS } from '../core/town.ts';
import { lens } from '../core/device.ts';
import { BENCH, Human } from '../people/human.ts';
import { stature } from '../people/look.ts';
import type { Emote, Look, Motion } from '../people/types.ts';
import { BUILD } from '../vehicles/catalog.ts';
import { groupOf, VEHICLES } from '../vehicles/garage.ts';
import { Model, release, shape, tread, type Shape } from '../vehicles/model.ts';
import { vehicleMaterial } from '../vehicles/paint.ts';
import type { Build, Seat } from '../vehicles/types.ts';
import { Herd, prepare } from './beast.ts';
import { Crowd, type Mover, type Person, type Ridden, type Watcher } from './crowd.ts';
import { CYCLO_BUILD, FLOOR, GUEST } from './cyclo.ts';
import { Feet } from './feet.ts';
import { courierLook, newCuts, Phones, placeLook, roleLook, townLook } from './looks.ts';
import { FIRMS, type FirmId } from './couriers.ts';
import { makeParked, Rack } from './parked.ts';
import { pillion } from './passenger.ts';
import { MOVING, PASSES, type Pass } from '../env/sun.ts';
import { HOMES, Pets } from './pets.ts';
import { CROSSINGS } from './paths.ts';
import { wareColliders } from './parking.ts';
import { SELLERS, Shift, type Seller } from './sellers.ts';
import { binOf, BOARD, EXTRAS, FLEET, roomOf, SCENES, SNACKS, TABLES, TRIPS, upright, type Extra, type Trip } from './scenes.ts';
import { flight, BEAT, Ring, Stage } from './stage.ts';
import type { Screens } from './screens.ts';
import type { Rover, Seen, Traffic } from './traffic.ts';
import type { Ways } from './ways.ts';
import { voiceFor, wareAt, type Soul } from './talk.ts';
import { pile, box, basket, bin, bowl, broom, chess, corner, drink, feather, little, load, plate, PLASTIC, POLE, pole, rod, SAG, snacks, still, STOOL, stool, type Load } from './wares.ts';

/** People, those of the street scenes and vehicles out, how far off they are still drawn, where the finer figures (none at 0) and the shadows end, and how fine each of them is. One kind loads sooner, so only `high` has both. */
interface Plan { people: number; /** in the street scenes, besides the few who are always there */ extras: number; cars: number; far: number; near: number; shade: number; fine: number; plain: number; ride: number; /** from here on a bike on the road is drawn plain, along with the parked ones */ swap: number; /** of cats and dogs */ pet: number; /** on the island: how far off vehicles are still drawn, and how many kinds there are to choose from */ road: number; kinds: number }
const HIGH: Plan = { people: 17, extras: 16, cars: 9, far: 120, near: 13, shade: 34, fine: 0.65, plain: 0.25, ride: 0.45, swap: 24, pet: 1, road: 260, kinds: 13 };
const PLAN: Record<QualityId, Plan> = { low: { people: 4, extras: 5, cars: 3, far: 55, near: 0, shade: 0, fine: 0.25, plain: 0.25, ride: 0.2, swap: 11, pet: 0.2, road: 110, kinds: 6 }, medium: { people: 9, extras: 10, cars: 6, far: 80, near: 0, shade: 18, fine: 0.5, plain: 0.5, ride: 0.3, swap: 14, pet: 0.5, road: 170, kinds: 9 }, high: HIGH, ultra: HIGH };
const PHONE: Plan = { people: 9, extras: 10, cars: 5, far: 80, near: 12, shade: 12, fine: 0.5, plain: 0.25, ride: 0.3, swap: 14, pet: 0.5, road: 150, kinds: 8 }, planOf = (q: Quality) => (q.name === 'phone' ? PHONE : PLAN[q.id]);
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
  private fine?: Human; private plain?: Human; private now?: Human; private wait = 0; private fresh = true; private shade = true; look: Look; /** who they are now, for those who are somebody else elsewhere */ who = ''; /** the mouth, 0 to 1: set again every frame while they speak */ open = 0; private home: THREE.Object3D; private turn = drawn++;
  readonly place: NonNullable<Motion['seat']>;
  /** Nobody is quite as tall as the next one. */ readonly tall: number;
  constructor(look: Look, home: THREE.Object3D, tall = 1, helmet = false) { this.look = look; this.home = home; this.tall = tall; this.motion.helmet = helmet; this.place = { kind: 'bench', seat: benchFor(tall), t: 0, steer: 0, axisAt: [0, 0, 0], axis: [0, 1, 0], speed: 0 }; }
  /** Make one missing figure; false when there is nothing left to do. */
  make(p: Plan): boolean {
    if (!this.plain) { this.plain = this.born(p.plain); return true; } if (p.near > 0 && !this.fine) { this.fine = this.born(p.fine); return true; } return false;
  }
  private born(detail: number) { const h = new Human(this.look, detail); h.root.visible = false; h.root.name = 'townsperson'; h.root.scale.setScalar(this.tall); if (this.motion.helmet) h.update(0, this.motion); this.home.add(h.root); return h; }
  /** Somebody else from now on. */
  wear(who: string, look: Look) { this.who = who; this.look = look; this.stale.length = 0; if (this.fine) this.stale.push(this.fine); if (this.plain) this.stale.push(this.plain); }
  /** Figures still in the clothes of somebody else: they change when they are shown. */ private stale: Human[] = [];
  /** On show now. */ get on(): Human | undefined { return this.now; }
  hide() { if (this.now) { this.now.root.visible = false; this.now = undefined; } }
  /** Which of the two is on show from here; null while there is none yet. */
  show(p: Plan, d: number): THREE.Object3D | null {
    const edge = this.now === this.fine ? 1.15 : 1, h = (this.fine && d * lens.k < p.near * edge ? this.fine : this.plain) ?? this.plain; if (!h) return null; const old = this.stale.indexOf(h); if (old >= 0) { this.stale.splice(old, 1); h.setLook(this.look); } this.fresh = h !== this.now; if (this.fresh) { this.hide(); this.now = h; h.root.visible = true; }
    const cast = d < p.shade; if (cast !== this.shade || this.fresh) { this.shade = cast; h.shade(cast); for (const o of [h.parcelAt, h.rodAt, h.poleAt]) o.traverse(cast ? SHADE : BARE); } return h.root;
  }
  /** Once the root is in its place. `beat` counts frames: far away the pose is worked out less often, but the figure still moves every frame and the legs keep up. */
  pose(dt: number, d: number, inView: boolean, beat: number, gaze: number) {
    const h = this.now; if (!h) { this.open = 0; return; } h.gaze = gaze; h.talk = this.open; this.open = 0; this.wait += dt; const every = !inView ? 6 : d < 45 ? 1 : 2; if (!this.fresh && (beat + this.turn) % every) return;
    const all = Math.min(this.wait, 0.3), n = Math.max(1, Math.ceil(all / 0.05 - 1e-6)); for (let i = 0; i < n; i++) h.update(all / n, this.motion); this.wait = 0; this.fresh = false;
  }
  dispose() { this.fine?.dispose(); this.plain?.dispose(); this.fine = this.plain = this.now = undefined; }
}
/** A diamond of red and yellow with a long tail, and a string of a dozen pieces. */
function kite(n: number) {
  const P: number[] = [], C: number[] = [], c = new THREE.Color(), tri = (col: number, ...v: number[]) => { P.push(...v); c.set(col); for (let i = 0; i < 3; i++) C.push(c.r, c.g, c.b); }, [a, b] = n % 2 ? [0x1f7fc4, 0xffffff] : [0xd9302a, 0xf7c52b]; tri(a, 0, 0.75, 0, -0.55, 0.1, 0, 0, 0.1, 0.1); tri(b, 0, 0.75, 0, 0, 0.1, 0.1, 0.55, 0.1, 0); tri(b, -0.55, 0.1, 0, 0, -0.8, 0, 0, 0.1, 0.1); tri(a, 0.55, 0.1, 0, 0, 0.1, 0.1, 0, -0.8, 0); for (let i = 0; i < 6; i++) { const y = -0.8 - i * 0.34, x = 0.1 * Math.sin(i), z = 0.12 * i; tri(i % 2 ? a : b, x, y, z, x - 0.11, y - 0.3, z + 0.1, x + 0.11, y - 0.3, z + 0.1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); const sail = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })), l = new THREE.BufferGeometry(); l.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(39), 3)); const string = new THREE.Line(l, new THREE.LineBasicMaterial({ color: 0xf4f1e6, transparent: true, opacity: 0.7 })), all = new THREE.Group(); string.frustumCulled = false; all.name = 'kite'; all.add(sail, string); return { all, sail, string };
}
const SHADE = (o: THREE.Object3D) => { o.castShadow = true; }, BARE = (o: THREE.Object3D) => { o.castShadow = false; };

/** The rider, then whoever comes along. */
interface Car { m: Mover; build: Build; model: Model; crew: Figure[]; turned: number; shade: boolean; /** its number among the plain ones, or -1 */ plain: number; near: boolean }

/** One of EXTRAS: who plays it now, if anybody, and where they are at the moment. */
interface Act { e: Extra; f?: Figure; clock: number; x: number; z: number; yaw: number }
/** Sellers at one time: as many as stand in the market hall and before it. */ const HAWKERS = 24;
const ALWAYS = EXTRAS.filter(e => e.always).length, START = { x: 0.6, z: -79.6, fx: 0.12, fz: -1 };

export class Life {
  readonly root = new THREE.Group(); readonly solids: Extract<Collider, { t: 'c' }>[] = [];
  /** A driver sounds the horn at the player. */ onHorn: (x: number, z: number) => void = () => {};
  private onRoad: Mover[] = [];
  /** Vehicles out on the road now; the same array every time. */
  get traffic(): readonly Mover[] { const w = this.crowd, l = this.onRoad; l.length = 0; if (this.drive) { for (const m of this.drive.fleet) if (m.on) l.push(m); } else if (w) for (let i = 0; i < w.moving; i++) l.push(w.traffic[i]); return l; }
  crowd?: Crowd; pets?: Pets; private ctx: Ctx; private col: Collision; private plan: Plan; private folk: Figure[] = []; private cars: Car[] = []; private shapes = new Map<Trip['id'], Shape>(); private extras: Act[] = []; private cast: Figure[] = []; private stage = new Stage(); private rings = new Map<number, Ring>(); private goods = vehicleMaterial(false); private props: THREE.BufferGeometry[] = []; private loads = new Map<string, THREE.BufferGeometry>(); /** The first board of each delivery service; the others are copies. */ private brands = new Map<FirmId, THREE.Mesh>(); private carry?: { all: THREE.Group; ends: THREE.Group[] }; private beat = 0; private rich = true; private feet = new Feet(HIGH.people + HIGH.extras + ALWAYS + HOMES.length); private herd?: Herd; private half = false; private rack?: Rack; private racked = 0;
  private cam = new THREE.Vector3(); private view = new THREE.Frustum(); private mat = new THREE.Matrix4(); private ball = new THREE.Sphere(); private houses: Float32Array;
  constructor(ctx: Ctx, col: Collision) {
    this.ctx = ctx; this.col = col; this.plan = planOf(ctx.quality); this.root.name = 'life';
    this.houses = new Float32Array(BUILDINGS.flatMap(b => { const s = b.face === 's' ? 1 : -1, open = b.style === 'arcade' ? ARCADE : 0, z0 = b.z - s * open, z1 = b.z - s * b.d; return [b.x - b.w / 2 + 0.2, Math.min(z0, z1) + 0.2, b.x + b.w / 2 - 0.2, Math.max(z0, z1) - 0.2]; }));
  }

  /** The wide shadow map of a phone is seldom drawn again: whoever moves stays out of it, close by the sharp one has them. */
  private pass = (w: Pass) => { this.movers.visible = w !== 'far' || !this.ctx.quality.beat; };
  private movers = new THREE.Group(); private alive = () => this.movers;

  async init(progress: (p: number) => void = () => {}) {
    const p = this.plan; this.rich = this.ctx.quality.id !== 'low';
    if (ISLAND.on) await this.open();
    const w = this.crowd = new Crowd(this.col, HIGH.people, this.drive ? [] : TRIPS.map(t => t.id), 11, true); this.pets = new Pets(this.col); w.onHorn = (x, z) => this.onHorn(x, z); w.view = this.glance; w.hides = (ax, az, bx, bz) => this.hidden(ax, az, bx, bz); this.solids.push(...w.solids, ...this.stands); progress(0.2); await pause();
    for (const m of w.people) { const l = m.sells ? roleLook('vendor', m.i) : townLook(m.i); m.upright = l.top === 'aodai' || l.top === 'nguthan'; /* its long back would go through the bench */ this.own.push(l); this.folk.push(new Figure(l, this.movers, tallness(m.i))); } w.populate(p.people, p.cars); if (this.drive) { const d = this.drive; for (const [c, g] of [[7, 6], [12, 11]]) { const k = w.people[c]; k.with = w.people[g]; k.pace = k.with.pace; this.own[c] = roleLook('child', c); this.folk[c].look = this.own[c]; } w.want = p.people; w.ignore(d.solids); w.gate = (k, t) => d.clear(CROSSINGS[k], t); this.col.loose.push(...d.solids, ...wareColliders()); d.people = () => this.walkers; this.settleRoads(); } this.players(); this.staff(); this.furnish(); this.stage.clear(p.extras); this.stage.update(0, START.x, START.z, START.fx, START.fz); this.shift.update(1, START.x, START.z, p.far); this.rack = new Rack(this.ctx.quality.id); this.root.add(this.feet.mesh, this.rack.root, this.movers); PASSES.add(this.pass); MOVING.add(this.alive); this.ctx.scene.add(this.root);
    const all = p.people + p.extras + p.cars * 1.5 + this.rack.ids.length + 1; let n = 0, last = performance.now(); while (this.grow()) { n++; if (performance.now() - last > 40) { progress(0.2 + 0.8 * Math.min(1, n / (all * (p.near ? 2 : 1) + p.cars + 1))); await pause(); last = performance.now(); } }
    progress(1);
  }
  /** Make the next thing still missing. After the start this happens one a frame, so a change of quality does not stall. */
  private grow(): boolean {
    const w = this.crowd!, p = this.plan;
    const list: readonly Mover[] = this.drive?.fleet ?? w.traffic, most = this.drive ? Math.min(p.kinds, list.length) : w.moving, n = this.drive ? p.people : w.count;
    if (this.cars.length < most) { const m = list[this.cars.length], bus = (m as Rover).bus, id = m.cyclo ? 'cyclo' : bus ? 'bus' : m.id, b = m.cyclo ? CYCLO_BUILD : bus ? this.busBuild! : BUILD[m.id]!; let s = this.shapes.get(id); if (!s) { this.shapes.set(id, s = shape(b.make(p.ride))); return true; } this.cars.push(this.vehicle(m, b, s)); return true; }
    const r = this.rack; if (r && this.racked < r.ids.length) { const id = r.ids[this.racked++], own = this.shapes.get(id), s = own ?? shape(makeParked(id, p.ride)); r.take(id, s); if (!own) release(s); if (this.racked === r.ids.length) { for (const c of this.cars) if (!c.m.cyclo && VEHICLES[c.m.id].kind === 'bike') c.plain = r.rider(c.m.id, this.paintOf(c.m), this.shapes.get(c.m.id)!); r.finish(); } return true; }
    if (!this.herd && !this.half) { this.half = true; prepare('cat', p.pet); return true; }
    if (!this.herd) { this.herd = new Herd(HOMES, p.pet); this.movers.add(this.herd.mesh); return true; }
    for (let i = 0; i < most; i++) for (const f of this.cars[i].crew) if (f.make(p)) return true; for (let i = 0; i < p.extras; i++) if (this.cast[i].make(p)) return true; for (let i = 0; i < HAWKERS; i++) if (this.shift.at[i] && this.sellers[i].make(p)) return true; for (const o of this.extras) if (o.e.always && o.f!.make(p)) return true; for (let i = 0; i < n; i++) if (this.folk[i].make(p)) return true; return false;
  }
  private paintOf(m: Mover) { return (m.i * 2 + 1) % VEHICLES[m.id].paints.length; }
  private vehicle(m: Mover, b: Build, s: Shape): Car {
    const model = new Model(s, b.wheels, b.radius, this.rich), t = (this.drive ? FLEET : TRIPS)[m.i], bike = m.cyclo || VEHICLES[m.id].kind === 'bike', crew: Figure[] = []; if (m.cyclo) model.paint(0x1f5a86, 0x2c6e4f); else if ((m as Rover).bus) model.paint(0xf1f2ec, 0x0f9a8d); else { const c = VEHICLES[m.id].paints[this.paintOf(m)]; model.paint(c.body, c.accent); } model.root.visible = false; this.movers.add(model.root);
    const join = (role: Trip['role'], n: number, kind: 'bike' | 'car' | 'bench', seat: Seat, tall = 1) => { const f = new Figure(role === 'courier' && t.firm ? courierLook(t.firm, 60 + m.i * 5 + n, true) : role ? roleLook(role, 60 + m.i * 5 + n, !m.cyclo) : townLook(60 + m.i, bike), model.tilt, tall, bike && !m.cyclo && groupOf(m.id) !== 'bicycle'), q = f.place; q.kind = kind; q.seat = seat; q.t = n ? 0.98 : 1; f.motion.seat = q; crew.push(f); return f; };
    const q = join(t.role, 0, bike ? 'bike' : 'car', m.cyclo || (m as Rover).easy ? { ...b.seat, feet: [[0, 0, 0], [0, 0, 0]] } : b.seat).place; if (m.cyclo) q.t = 0.98; if (s.built.steer) { q.axisAt = s.built.steer.at; q.axis = s.built.steer.axis; }
    if (t.behind && m.cyclo) join(t.behind, 1, 'bench', GUEST).place.t = 1;
    else if (t.behind) { const p = pillion(b), back = t.child ? 0.13 : 0, on = (d: number): Seat => ({ ...p, hip: [0, p.hip[1], p.hip[2] + d], hands: [[...p.hands[0]], [...p.hands[1]]], feet: [[p.feet[0][0], p.feet[0][1], p.feet[0][2] + d], [p.feet[1][0], p.feet[1][1], p.feet[1][2] + d]] }); join(t.behind, 1, 'bike', on(back)); if (t.child) { const c = on(-0.14), k = 0.62, z = c.hip[2]; join('child', 2, 'bike', scaled({ ...c, hands: [[0.13, c.hip[1] + 0.12, z - 0.16], [-0.13, c.hip[1] + 0.12, z - 0.16]], feet: [[0.19, c.hip[1] - 0.36, z - 0.12], [-0.19, c.hip[1] - 0.36, z - 0.12]] }, k), k); } }
    if (t.load) { const firm = t.firm ?? 'canh', name = t.load + (t.firm ?? ''); let g = this.loads.get(name); if (!g) this.loads.set(name, g = load(t.load, this.plan.ride, FIRMS[firm])); const o = new THREE.Mesh(g, this.goods), h = b.seat.hip; o.name = 'load'; o.castShadow = o.receiveShadow = true; o.position.set(0, h[1] - 0.1, h[2] + (t.load === 'bags' ? 0.34 : 0.42)); model.tilt.add(o); if (t.firm) { const p = this.brands.get(firm); if (p) o.add(p.clone()); else { const b = plate(FIRMS[firm]); this.brands.set(firm, b); o.add(b); } } }
    return { m, build: b, model, crew, turned: 0, shade: true, plain: -1, near: true };
  }
  /** Figures for the street scenes, and those who are always in the same place. */
  private players() {
    EXTRAS.forEach((e, i) => { const o: Act = { e, clock: i * 2.3, x: e.x, z: e.z, yaw: e.yaw }; this.extras.push(o); if (e.always) { o.f = new Figure(roleLook(e.role, 30 + i), this.movers, tallness(i + 4)); this.pose(o); Object.assign(this.stands[this.always.push(o) - 1], roomOf(e)); this.crowd!.keep(e.x, e.z, true); } });
    for (let i = 0; i < HIGH.extras; i++) this.cast.push(new Figure(roleLook('guest', i), this.movers, tallness(i + 4))); Object.assign(this.stands[ALWAYS + HIGH.extras], BOARD, { r: 0.3 }); const S = this.stage; S.view = this.glance; S.free = (x, z, r) => this.crowd!.free(x, z, r) && (this.out?.free(x, z, r) ?? true);
    S.onPart = (n, i) => {
      const f = this.cast[n], c = this.stands[ALWAYS + n]; if (i < 0) { const o = this.extras.find(o => o.f === f); f.hide(); c.x = c.z = 1e5; for (const w of [this.crowd!, this.out]) w?.roaming.delete(c); if (o) { o.f = undefined; this.crowd!.keep(o.e.x, o.e.z, false); } const g = this.glasses[n]; if (g) g.visible = false; return; }
      const o = this.extras[i], e = o.e, who = `extra ${i}`; if (f.who !== who) { f.wear(who, e.firm ? courierLook(e.firm, 30 + i) : roleLook(e.role, 30 + i)); delete this.kept[100 + i]; } o.f = f; o.x = e.x; o.z = e.z; o.yaw = e.yaw; this.pose(o); Object.assign(c, roomOf(e)); this.crowd!.keep(e.x, e.z, true); if (e.does === 'tag') for (const w of [this.crowd!, this.out]) w?.roaming.add(c);
      const g = this.glasses[n]; if (g) { g.visible = e.does === 'eat' || e.does === 'sip'; g.geometry = this.cups[e.does === 'eat' || e.mate ? 0 : 1]; const s = SCENES[e.scene], sn = Math.sin(e.yaw), cs = Math.cos(e.yaw), q = (e.reach ?? 0.74) - 0.18, side = e.mate ? -0.16 : 0.16, y = floorAt(e.x, e.z) + (e.on === 'chair' ? 0.735 : 0.45); g.userData.at = s.table ? new THREE.Vector3(s.x + (e.x > s.x ? 0.1 : -0.1), y, s.z - Math.cos(e.yaw) * 0.12) : new THREE.Vector3(e.x - sn * q + cs * side, y, e.z - cs * q - sn * side); g.position.copy(g.userData.at); }
    };
  }
  /** Sellers: numbered after everybody of the scenes. */
  private shift = new Shift(HAWKERS); private sellers: Figure[] = [];
  private staff() {
    for (const s of SELLERS) this.crowd!.keep(s.x, s.z, true); const rest = SELLERS[0]; for (let i = 0; i < HAWKERS; i++) { this.sellers.push(new Figure(roleLook('keeper', i), this.movers, tallness(i + 9))); this.extras.push({ e: rest, clock: i * 2.3, x: 0, z: 0, yaw: 0 }); }
    this.shift.onPlace = (n, s: Seller | null) => {
      const f = this.sellers[n], o = this.extras[EXTRAS.length + n], c = this.stands[ALWAYS + HIGH.extras + 1 + n]; f.hide(); o.f = undefined; c.x = c.z = 1e5; if (!s) return;
      const who = `seller ${s.n}`; if (f.who !== who) { f.wear(who, s.firm ? courierLook(s.firm, 30 + s.n) : roleLook(s.role, 30 + s.n)); delete this.kept[100 + EXTRAS.length + n]; } o.e = s; o.f = f; o.x = s.x; o.z = s.z; o.yaw = s.yaw; this.pose(o); Object.assign(c, roomOf(s));
    };
  }
  /** How they sit or stand, before they do anything. */
  private pose({ e, f }: Act) {
    const m = f!.motion, q = f!.place, size = f!.tall * stature(f!.look); m.speed = m.side = 0; m.air = m.emote = null; m.hold = e.does === 'fish' || e.does === 'kite' || e.does === 'sweep' ? 'rod' : null; m.helmet = e.role === 'parent'; if (e.does === 'bring') m.hold = 'parcel'; m.seat = upright(e) ? null : q; q.t = 1; if (!upright(e)) q.seat = e.does === 'rest' && !e.on ? perch(BUILD.wavealpha110!.seat.hip[1], size) : e.on === 'chair' ? benchFor(size) : squat(size);
  }
  /** Room for those who are always there, for whoever plays the others, and for the board. */
  private readonly stands = Array.from({ length: ALWAYS + HIGH.extras + 1 + HAWKERS }, () => ({ t: 'c' as const, x: 1e5, z: 1e5, r: 0.3 })); private always: Act[] = [];
  /** What they sit at and on, in one draw, and the vendor's load. */
  private furnish() {
    for (const g of this.props.splice(0)) g.dispose(); this.root.getObjectByName('wares')?.removeFromParent(); this.carry?.all.removeFromParent(); const d = this.plan.ride, y = floorAt(BOARD.x, BOARD.z), low = y + 0.45, mesh = (g: THREE.BufferGeometry) => { this.props.push(g); const o = new THREE.Mesh(g, this.goods); o.castShadow = o.receiveShadow = true; return o; };
    const o = mesh(still(d, k => { chess(k, BOARD.x, y, BOARD.z); EXTRAS.forEach((e, i) => { if (upright(e) || e.does === 'rest' || e.on) return; stool(k, e.x, floorAt(e.x, e.z), e.z, i * 0.7, PLASTIC[i % 3]); const s = e.mate ? -1 : 1; if (e.does === 'chess') drink(k, e.x + s * 0.32, y, e.z + s * 0.4, true); }); if (ISLAND.on) snacks(k, SNACKS.x, floorAt(SNACKS.x, SNACKS.z), SNACKS.z); for (const e of EXTRAS) if (e.does === 'sweep') { const b = binOf(e), px = e.x - Math.sin(e.yaw) * 1.25, pz = e.z - Math.cos(e.yaw) * 1.25; bin(k, b.x, floorAt(b.x, b.z), b.z, e.yaw); pile(k, px, floorAt(px, pz), pz); } for (const s of SCENES) if (s.table) little(k, s.x, floorAt(s.x, s.z), s.z - Math.cos(s.who[0].yaw) * 0.12); for (const t of TABLES) if (t.food) for (const s of [-1, 1]) bowl(k, t.x + s * 0.13, low, t.z - s * 0.05); })); o.name = 'wares'; o.frustumCulled = false; this.root.add(o);
    // the glasses go from the table to the lips and back
    for (const g of this.glasses.splice(0)) g.removeFromParent(); this.cups = [true, false].map(t => still(d, k => drink(k, 0, 0, 0, t))); this.props.push(...this.cups); for (let i = 0; i < this.plan.extras; i++) { const g = new THREE.Mesh(this.cups[0], this.goods); g.castShadow = true; g.name = 'glass'; g.visible = false; this.root.add(g); this.glasses.push(g); }
    this.birds?.removeFromParent(); this.birds?.dispose(); const bird = still(d, feather); this.props.push(bird); const b = this.birds = new THREE.InstancedMesh(bird, this.goods, 6); b.name = 'shuttlecocks'; b.frustumCulled = false; b.count = 0; this.root.add(b); for (const l of this.lines.values()) l.removeFromParent(); this.lines.clear();
    const all = new THREE.Group(), ends = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(0, -SAG, s * POLE); g.add(mesh(basket(d, s < 0 ? [0xe08a28, 0xe9a53a, 0xc9c23f] : [0x4f8a3a, 0x6fa64a, 0x3d7434], s > 0))); all.add(g); return g; }); all.add(mesh(pole(d))); this.carry = { all, ends }; this.rod = mesh(rod(d)); this.broom = mesh(broom(d));
  }

  /** `on` is the vehicle under the player, if any: pass it from the moment they get on until they are off again. `seat` is the place on a bench the player has, or is about to. */
  update(dt: number, player: Watcher, on?: Ridden | null, seat?: { x: number; z: number } | null) {
    const w = this.crowd; if (!w) return; if (this.drive && !this.begun) { this.begun = true; void this.outside(); } for (const f of this.turns.splice(0)) f(); const c = this.ctx.camera; this.cam.setFromMatrixPosition(c.matrixWorld); if (player.x < INDOORS && this.cam.x < INDOORS && Math.hypot(this.cam.x - player.x, this.cam.z - player.z) > 15) { this.eye.x = this.cam.x; this.eye.z = this.cam.z; this.eye.y = floorAt(this.cam.x, this.cam.z); player = this.eye; on = null; } /* the title screen looks at another place */ this.view.setFromProjectionMatrix(this.mat.multiplyMatrices(c.projectionMatrix, this.mat.copy(c.matrixWorld).invert())); if (player.x < INDOORS) { const E = c.matrixWorld.elements, l = Math.hypot(E[8], E[10]) || 1; this.shift.update(dt, this.cam.x, this.cam.z, this.plan.far + 4); this.stage.reach = this.plan.far + 12; this.stage.update(dt, this.cam.x, this.cam.z, -E[8] / l, -E[10] / l); } if (this.drive) this.where(player); w.update(dt, player, on, seat); if (this.drive) this.roads(dt, player, on, seat); this.grow(); this.beat++;
    this.phones.update(dt, this.drive ? this.plan.people : w.count, this.able); this.feet.begin(); for (let i = 0; i < w.count; i++) if (this.folk[i].who) this.folk[i].hide(); else this.person(w.people[i], this.folk[i], dt); if (this.out) this.others(dt); this.hours += dt; this.scenes(dt, player);
    const m = this.pets!; m.step(Math.min(dt, 0.1), player, on, this.traffic, w.people, w.count); this.fed(); if (this.herd) m.draw(this.herd, this.feet, this.small, this.beat); this.feet.end(); for (let i = 0; i < this.cars.length; i++) this.car(this.cars[i], dt, this.drive ? this.drive.fleet[i].on : i < w.moving); this.rack?.update(this.far);
  }
  /** Somebody sits on this place of a bench, or is about to. */
  seatTaken(p: { x: number; z: number }): boolean { return !!this.crowd?.seatTaken(p.x, p.z) || !!this.out?.seatTaken(p.x, p.z); }
  /** A cat or dog within the player's reach, who could pet it now. */
  petNear(x: number, z: number): { kind: 'cat' | 'dog'; x: number; z: number } | null { const p = this.herd && this.pets?.near(x, z); return p ? { kind: p.home.kind, ...this.pets!.head(p) } : null; }
  private bowl?: THREE.Group;
  /** A bowl of food before the animal just petted. */
  feed(): void {
    if (!this.pets?.feed() || this.bowl) return; const g = this.bowl = new THREE.Group(), lathe = (p: [number, number][], c: number, rough: number) => { const m = new THREE.Mesh(new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 20), new THREE.MeshStandardMaterial({ color: c, roughness: rough, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; g.add(m); };
    lathe([[0, 0.004], [0.088, 0.004], [0.094, 0.01], [0.082, 0.045], [0.076, 0.047], [0.066, 0.016], [0, 0.014]], 0x3f7fb0, 0.35); lathe([[0.071, 0.028], [0.05, 0.036], [0.025, 0.041], [0, 0.042]], 0x7a4a25, 0.95); this.root.add(g);
  }
  private fed() { const g = this.bowl, p = this.pets?.last; if (!g) return; g.visible = !!p && p.eat > 0 && !p.moving; if (!g.visible) return; const r = p!.home.kind === 'cat' ? 0.27 : 0.5, x = p!.x - Math.sin(p!.yaw) * r, z = p!.z - Math.cos(p!.yaw) * r; g.position.set(x, floorAt(x, z), z); g.children[1].scale.set(1, 0.35 + 0.65 * Math.min(1, p!.eat / 9), 1); }
  /** Pet it. Returns where it is, to turn to; null when it has just gone. */
  pet(x: number, z: number): { kind: 'cat' | 'dog'; x: number; z: number; tall: boolean } | null { const p = this.herd && this.pets?.near(x, z); if (!p) return null; const lies = p.act === 'lie' || p.act === 'sleep'; this.pets!.pet(p, x, z); return { kind: p.home.kind, tall: p.home.kind === 'dog' && !lies, ...(lies ? this.pets!.head(p) : { x: p.x, z: p.z }) }; }
  /** The player begins a gesture: people near by look over, and some answer. Returns who saw it. */
  greet(emote: Emote): number[] { const l = this.crowd?.greet(emote) ?? []; return this.out?.count ? [...l, ...this.out.greet(emote).map(i => this.plan.people - 1 - i)] : l; }
  /** The soft patch under the player, who is drawn elsewhere: call it once the body is in its place. 0 is none (riding, hidden, high in a jump), 1 is standing. */
  ground(x: number, y: number, z: number, strength: number, yaw = 0, speed = 0) { this.feet.set(0, x, y, z, strength, yaw, speed); }
  private phones = new Phones(HIGH.people);
  /** Standing about alone or settled on a bench, and not taken up with the player. A little before getting up the phone goes away. */
  private able = (n: number): boolean => { const o = n < this.crowd!.count ? null : this.out ?? null, w = o ?? this.crowd!, i = o ? this.plan.people - 1 - n : n, p = w.people[i]; if (i >= w.count) return false; const k = p.stop >= 0 ? w.paths.stops[p.stop].kind : ''; return !p.sells && !p.emote && !p.reply && p.heed <= 0 && !p.quick && this.folk[n].look.age !== 'child' && !p.with && p.t > 1.2 && (p.mode === 'sit' ? p.seat === 1 : p.mode === 'stay' && !p.back && p.clock > 1 && k !== 'talk' && k !== 'keeper'); };
  private person(p: Person, f: Figure, dt: number, w = this.crowd!, slot = p.i) {
    const sit = p.mode === 'sit' && p.seat > 0, d = this.seen(p.x, p.z, 0.9, 0.7); if (d < 0) { f.hide(); return; }
    const m = f.motion, sn = Math.sin(p.yaw), cs = Math.cos(p.yaw), k = 1 / f.tall; m.speed = (-sn * p.mx - cs * p.mz) * k; m.side = (cs * p.mx - sn * p.mz) * k; m.seat = sit ? f.place : null; m.hold = p.sells ? 'pole' : null; f.place.t = p.seat; m.emote = p.emote ?? (this.phones.has(slot) ? 'phone' : null);
    const inView = this.inView, r = f.show(this.plan, d); if (!r) return; const b = sit ? w.paths.stops[p.stop].seat! : null; r.position.set(b ? b.x : p.x, p.y, b ? b.z : p.z); r.rotation.y = b ? b.yaw : p.yaw; f.pose(dt, d, inView, this.beat, m.emote === 'phone' ? p.look * 0.3 : p.look); if (p.sells && f.on) this.shoulder(f.on, p);
    const dark = Math.min(1, (45 - d) / 15); if (dark > 0) { const o = b ? 0.8 - 0.425 * Math.min(1, p.seat / 0.4) : 0, a = b ? b.yaw : p.yaw; this.feet.add(r.position.x - Math.sin(a) * o, p.y, r.position.z - Math.cos(a) * o, dark, a, b ? 0 : Math.hypot(p.mx, p.mz)); }
  }
  /** The pole goes with whichever figure is on show; the baskets hang straight down from it and swing with the steps. */
  private shoulder(h: Human, p: Person) {
    const c = this.carry, at = h.poleAt; if (!c) return; if (c.all.parent !== at) at.add(c.all); const v = Math.hypot(p.mx, p.mz), w = Math.min(1, v) * 0.07;
    c.ends.forEach((g, i) => { g.quaternion.copy(at.quaternion).invert().multiply(this.swing.setFromEuler(this.tip.set(w * Math.sin(p.clock * 6.1 + i * 1.3) + Math.min(0.06, v * 0.03), i * 0.4, w * 0.6 * Math.sin(p.clock * 3.05 + i), 'YXZ'))); });
  }
  private swing = new THREE.Quaternion(); private tip = new THREE.Euler();
  private scenes(dt: number, player: Watcher) {
    for (const o of this.extras) { if (o.e.does === 'tag' && !o.e.mate && o.f) this.chase(o, dt, player); if (o.f) this.stand(o, dt, player); }
    const b = this.birds; if (b) { let n = 0; const u = flight(this.hours); for (const o of this.extras) if (o.f && o.e.does === 'shuttle' && !o.e.mate && n < 6) { const q = this.extras[this.extras.indexOf(o) + 1].e, e = o.e, x = e.x + (q.x - e.x) * (0.09 + 0.82 * u.u), z = e.z + (q.z - e.z) * (0.09 + 0.82 * u.u); b.setMatrixAt(n++, this.mat.makeRotationY(this.hours * 5).setPosition(x, floorAt(e.x, e.z) + u.y, z)); } b.count = n; b.visible = n > 0; if (n) b.instanceMatrix.needsUpdate = true; }
    this.fly();
  }
  /** Children round a ring stop for anybody in their way. */
  private chase(o: Act, dt: number, player: Watcher) {
    const [x, z, r] = SCENES[o.e.scene].ring!, R = this.rings.get(o.e.scene) ?? new Ring(r); this.rings.set(o.e.scene, R); const near = (p: { x: number; z: number }, a: number) => Math.abs(p.x - x - Math.sin(a) * r) < 0.75 && Math.abs(p.z - z - Math.cos(a) * r) < 0.75;
    R.step(Math.min(dt, 0.1), a => { if (near(player, a)) return true; for (const w of [this.crowd!, this.out]) if (w) for (let i = 0; i < w.count; i++) if (near(w.people[i], a)) return true; return false; });
  }
  /** What sellers do all day: put the goods in order, wipe the board, call to people, look at the phone for a moment. Each keeps their own time; `n` from 200 on stands at the end of a cart on the pavement and has nothing in front of the hands. */
  private trade(e: Extra, t: number, near: number, quiet: boolean): Emote | null {
    if (e.firm) return quiet && t % 19 < 13 ? 'phone' : null; if (e.always) return t % 23 > 18 && quiet ? 'phone' : null; const n = (e as Seller).n ?? 0, free = n >= 200, u = (t + n * 5.3) % 26, close = near < 5 && (t + n) % 11 < 2.6; if (!quiet) return null; if (close) return 'call';
    return u < 8 ? (free ? null : 'sort') : u < 10.6 ? 'call' : u < 12 ? null : u < 16.5 ? (free ? 'think' : 'wipe') : u < 22 ? (free ? null : 'sort') : u < 25 && n % 3 === 0 ? 'phone' : null;
  }
  private stand(o: Act, dt: number, player: Watcher) {
    const { e } = o, f = o.f!, m = f.motion, t = o.clock += dt; let lift = 0;
    if (e.does === 'tag') { const [x, z, r] = SCENES[e.scene].ring!, R = this.rings.get(e.scene)!, a = R.at(e.mate ?? 0); o.x = x + Math.sin(a) * r; o.z = z + Math.cos(a) * r; o.yaw = Math.atan2(-Math.cos(a) * R.dir, Math.sin(a) * R.dir); m.speed = R.v / f.tall; const c = this.stands[ALWAYS + this.cast.indexOf(f)]; c.x = o.x; c.z = o.z; }
    if (e.does === 'shuttle') { const s = flight(this.hours).since[e.mate ?? 0], k = (s > BEAT ? s - 2 * BEAT : s) / 0.21; lift = Math.abs(k) < 1 ? 0.13 * (1 - k * k) : 0; m.air = Math.abs(k) < 1 ? -1.24 * k : null; }
    const d = this.seen(o.x, o.z, 0.9, 0.7), r = d < 0 ? null : f.show(this.plan, d); if (!r) { f.hide(); return; } const y = floorAt(o.x, o.z), near = Math.hypot(player.x - o.x, player.z - o.z), quiet = this.clockOf(e) <= 0, child = f.look.age === 'child';
    // at the board they move by turns and think between; the others lift the glass now and then
    const c = (e.does === 'chess' ? this.hours + (e.mate ?? 0) * 8 : t) % 16; m.emote = e.does === 'exercise' ? ((t + e.x * 0.5) % 20 + 20) % 20 < 16 ? 'exercise' : null /* two rounds, a breath, each in their own time */ : e.does === 'chess' ? (c < 2.1 ? 'move' : c > 9 && c < 14.5 ? 'think' : null) : e.does === 'rest' ? (c > 7 && quiet ? 'phone' : null) : e.does === 'watch' ? (c > 9 && quiet && !child ? 'phone' : null) : e.does === 'tend' ? (c < 11.5 ? 'pet' : null) : e.does === 'tag' ? (this.rings.get(e.scene)!.v < 0.05 && !e.mate ? 'cheer' : null) : e.does === 'serve' ? this.trade(e, t, near, quiet) : upright(e) ? null : c < 3.4 && quiet ? 'sip' : null;
    let look = e.mate === undefined || e.does === 'chess' || e.does === 'shuttle' ? 0 : 0.12 * Math.sin(t * 0.5); if (near < 4.5 && near > 0.3 && e.does !== 'exercise' && e.does !== 'tag' && e.does !== 'shuttle' && ((t % 9) < 4 || e.does === 'serve' || !quiet)) { const a = Math.atan2(o.x - player.x, o.z - player.z) - o.yaw, b = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(b) < 1.7) look = Math.max(-1.1, Math.min(1.1, b)); }
    const inView = this.inView; r.position.set(o.x, y + lift, o.z); r.rotation.y = o.yaw; f.pose(dt, d, inView, this.beat, look);
    if (e.does === 'sweep') r.rotation.y += 0.32 * Math.sin(t * 2.6);
    if ((e.does === 'fish' || e.does === 'sweep') && f.on) { let l = this.lines.get(e); if (!l) this.lines.set(e, l = (e.does === 'fish' ? this.rod : this.broom)!.clone()); if (l.parent !== f.on.rodAt) f.on.rodAt.add(l); 
      if (e.does === 'sweep') { // the hand holds it, the ground carries it: laid down until the ribs touch
        const h = f.on.rodAt; h.updateWorldMatrix(true, false); const up = (this.grip.setFromMatrixPosition(h.matrixWorld).y - y) / h.matrixWorld.getMaxScaleOnAxis(); l.quaternion.setFromEuler(this.tilt.set(0.725 - Math.asin(Math.min(0.98, Math.max(0.2, (up - 0.012) / 1.403))), r.rotation.y, 0, 'YXZ')).premultiply(h.getWorldQuaternion(this.swing).invert()); } }
    if (e.does === 'bring' && f.on) { let b = this.boxes.get(e); if (!b) { this.boxes.set(e, b = new THREE.Mesh(this.box ??= still(0.5, box), this.goods)); b.castShadow = true; } if (b.parent !== f.on.parcelAt) f.on.parcelAt.add(b); }
    const glass = upright(e) || e.always ? undefined : this.glasses[this.cast.indexOf(f)]; if (glass?.visible !== undefined && (e.does === 'eat' || e.does === 'sip') && f.on) { const at = glass.userData.at as THREE.Vector3, w = c > 3.3 ? 0 : THREE.MathUtils.smoothstep(c, 0.35, 0.95) * (1 - THREE.MathUtils.smoothstep(c, 2.5, 3.2)); glass.visible = d < 40; glass.position.copy(at); glass.quaternion.identity(); if (w > 0) { const h = f.on.rodAt; h.updateWorldMatrix(true, false); h.getWorldQuaternion(this.swing); glass.quaternion.slerp(this.swing, w); glass.position.lerp(this.grip.set(0, -0.055, 0).applyMatrix4(h.matrixWorld), w); } }
    const dark = Math.min(1, (45 - d) / 15) * (1 - lift * 3), b = upright(e) ? 0 : 0.2; if (dark > 0) this.feet.add(o.x - Math.sin(o.yaw) * b, y, o.z - Math.cos(o.yaw) * b, dark, o.yaw, m.speed);
  }
  /** Kites: a sail with a tail, high over the water, and its string down to the hand. */
  private kites: { all: THREE.Group; sail: THREE.Mesh; string: THREE.Line; of?: Act }[] = [];
  private fly() {
    let n = 0; for (const o of this.extras) {
      if (!o.f?.on || o.e.does !== 'kite') continue; let q = this.kites[n]; if (!q) { q = kite(n); this.kites.push(q); this.root.add(q.all); } n++; q.all.visible = true; const h = this.grip.setFromMatrixPosition(o.f.on.rodAt.matrixWorld), t = this.hours + n * 9, x = o.e.x + 6 + 1.6 * Math.sin(t * 0.37), y = h.y + 10.5 + 0.9 * Math.sin(t * 0.53), z = o.e.z - 13 + Math.sin(t * 0.29); q.sail.position.set(x, y, z); q.sail.rotation.set(-0.5 + 0.12 * Math.sin(t * 1.7), 0.42, 0.22 * Math.sin(t * 1.1)); const p = q.string.geometry.getAttribute('position') as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const u = i / (p.count - 1); p.setXYZ(i, h.x + (x - h.x) * u, h.y + (y - h.y) * u - 1.3 * Math.sin(Math.PI * u) * (1 - 0.4 * u), h.z + (z - h.z) * u); } p.needsUpdate = true;
    } for (let i = n; i < this.kites.length; i++) this.kites[i].all.visible = false;
  }
  private tilt = new THREE.Euler(); private box?: THREE.BufferGeometry; private boxes = new Map<Extra, THREE.Mesh>(); private rod?: THREE.Mesh; private broom?: THREE.Mesh; private lines = new Map<Extra, THREE.Mesh>(); private birds?: THREE.InstancedMesh; private cups: THREE.BufferGeometry[] = [];
  /** Seconds each of the extras still speaks or listens: no sip and no phone meanwhile. */ private speaks = new Map<Extra, number>(); private clockOf(e: Extra) { return (this.speaks.get(e) ?? 0) - this.hours; }
  private heard: Soul[] = []; private kept: Soul[] = [];
  /** Who can speak within `r` metres: people by their number, those of the scenes from 100 on. The same array every time. */
  souls(x: number, z: number, r: number): readonly Soul[] {
    const l = this.heard, w = this.crowd; l.length = 0; if (!w) return l; const add = (id: number, look: Look, x: number, y: number, z: number, i: number) => { const s = (this.kept[id] ??= { id, who: voiceFor(look, i), x, y, z, still: true, free: false }); s.who = voiceFor(look, i); /* the same figure may be dressed as somebody else by now */ s.x = x; s.z = z; s.y = y; l.push(s); return s; };
    for (let i = 0; i < w.count; i++) { const p = w.people[i]; if (Math.hypot(p.x - x, p.z - z) > r) continue; const look = this.folk[i].look, sit = p.mode === 'sit' && p.seat > 0.5, s = add(i, look, p.x, p.y + (sit ? 1.15 : 1.5) * stature(look), p.z, i); s.still = p.mode === 'stay' || sit; s.free = p.mode === 'stay' && !p.emote && !p.reply; if (p.sells) { s.who = 'chi'; s.sells = 'fruit'; } else s.sells = p.mode === 'stay' && p.stop >= 0 && w.paths.stops[p.stop].kind === 'keeper' ? wareAt(p.x, p.z) : undefined; }
    const o = this.out; if (o) for (let i = 0; i < o.count; i++) { const p = o.people[i], n = this.plan.people - 1 - i; if (Math.hypot(p.x - x, p.z - z) > r) continue; const look = this.folk[n].look, sit = p.mode === 'sit' && p.seat > 0.5, s = add(n, look, p.x, p.y + (sit ? 1.05 : 1.5) * stature(look), p.z, i); s.still = (p.mode === 'stay' && !p.with) || sit; s.free = p.mode === 'stay' && !p.emote && !p.reply; s.sells = undefined; }
    this.extras.forEach((o, i) => { if (!o.f || Math.hypot(o.x - x, o.z - z) > r) return; const { e } = o, look = o.f.look, s = add(100 + i, look, o.x, floorAt(o.x, o.z) + (upright(e) ? 1.5 : 1) * stature(look), o.z, i); if (e.voice) s.who = e.voice; s.sells = e.sells ?? (e.role === 'keeper' ? wareAt(e.x, e.z) : undefined); }); return l;
  }
  act(id: number, what: 'look' | 'phone' | 'stay', secs: number) {
    if (id >= 100) { const e = this.extras[id - 100]?.e; if (e) this.speaks.set(e, this.hours + secs); return; } const p = id < (this.crowd?.count ?? 0) ? this.crowd!.people[id] : this.out?.people[this.plan.people - 1 - id] ?? this.crowd?.people[id]; if (!p) return;
    if (what === 'look') { p.heed = Math.max(p.heed, secs); p.delay = 0; } else if (what === 'phone') { p.emote = 'phone'; p.act = secs; } if (what !== 'look' && (p.mode === 'stay' || p.mode === 'sit')) p.t = Math.max(p.t, secs);
  }
  /** How far their mouth opens, 0 to 1. */
  mouth(id: number, open: number) { const f = id >= 100 ? this.extras[id - 100]?.f : this.folk[id]; if (f) f.open = open; }
  private hours = 0; private glasses: THREE.Mesh[] = []; private grip = new THREE.Vector3();
  private car(c: Car, dt: number, out: boolean) {
    const { m, model, build: b } = c, far = this.drive ? this.plan.road : this.plan.far, d = out ? this.seen(m.x, m.z, m.half > 1.1 ? 4.2 : 2.4, m.half > 1.1 ? 4.5 : 2.6, far) : -1; if (d < 0) { model.root.visible = false; for (const f of c.crew) f.hide(); this.rack?.ride(c.plain, null); return; } const near = d < this.plan.swap * (c.near ? 1.1 : 1) || !(c.plain >= 0 && this.rack?.ride(c.plain, m));
    if (near) this.rack?.ride(c.plain, null); if (near !== c.near) { c.near = near; for (const o of model.tilt.children) if (o.name !== 'townsperson' && o.name !== 'load') o.visible = near; }
    model.root.visible = true; const crank = m.cyclo ? this.shapes.get('cyclo')!.built.crank : (m as Rover).easy ? this.shapes.get(m.id)?.built.crank : undefined; if (crank) { c.turned = (c.turned + m.rolled / b.radius[1] / crank.gear) % (Math.PI * 2); tread(b.seat, crank, c.turned, c.crew[0].place.seat); }
    model.root.position.set(m.x, m.y, m.z); model.root.rotation.y = m.yaw; model.tilt.rotation.set(m.pitch, 0, m.roll, 'YXZ'); model.pose(m.steer, m.rolled, b.ratio, m.v, crank && c.turned); model.lamps(m.braking ? BRAKE : COAST);
    const cast = d < this.plan.shade; if (cast !== c.shade) { c.shade = cast; model.root.traverse(o => { if ((o as THREE.Mesh).material === model.mat || o.name === 'load') o.castShadow = cast; }); }
    if (d > far * 0.75 && m.half > 0.6) { for (const f of c.crew) f.hide(); return; }
    c.crew.forEach((f, i) => { const q = f.place; q.steer = i || m.cyclo ? 0 : m.steer * b.ratio; q.speed = f.motion.speed = q.kind === 'bench' ? 0 : Math.max(m.v, i || m.cyclo ? 1 : 0); const r = f.show(this.plan, d); if (r && q.kind === 'bench') r.position.y = FLOOR; f.pose(dt, d, this.inView, this.beat, i ? 0.35 * Math.sin(this.hours * 0.4 + m.i) : m.look); });
  }

  private inView = true; private eye: Watcher = { x: 0, z: 0, y: 0, vx: 0, vz: 0 };
  private small = (x: number, z: number) => this.seen(x, z, 0.2, 0.4);
  private far = (x: number, z: number) => this.seen(x, z, 0.9, 1.2);
  /** Distance to something `wide` across to each side, or -1 when the haze or a house hides it. Close by it counts as seen even behind the camera, for its shadow. */
  private seen(x: number, z: number, wide: number, r: number, far = this.plan.far): number {
    const e = this.cam, dx = x - e.x, dz = z - e.z, d = Math.hypot(dx, dz); if (d > far) return -1; this.ball.center.set(x, this.level(x, z) + 0.9, z); this.ball.radius = r + 0.5; this.inView = this.view.intersectsSphere(this.ball); if (!this.inView && d > 16) return -1;
    if (d < 8 || e.y > this.high) return d; const nx = (-dz / d) * wide, nz = (dx / d) * wide; return this.hidden(x + nx, z + nz) && this.hidden(x - nx, z - nz) ? -1 : d;
  }
  /** For the crowd: 2 in sight, 1 ahead but behind a house or in the haze, 0.5 just out of the picture, 0 behind. */
  private glance = (x: number, z: number): number => this.look(x, z, this.plan.far); private look(x: number, z: number, far: number): number {
    const e = this.cam, dx = x - e.x, dz = z - e.z, d = Math.hypot(dx, dz); this.ball.center.set(x, this.level(x, z) + 0.9, z); this.ball.radius = 1.6; if (!this.view.intersectsSphere(this.ball)) { const m = this.ctx.camera.matrixWorld.elements; return -dx * m[8] - dz * m[10] > d * 0.25 ? 0.5 : 0; } if (d > far + 1) return 1; if (d < 8 || e.y > this.high) return 2;
    const nx = -dz / d, nz = dx / d; return this.hidden(x + nx, z + nz) && this.hidden(x - nx, z - nz) && this.hidden(x, z) ? 1 : 2;
  }
  /** From higher up one looks over the houses. On the island the ground itself may lie higher than the town. */ private high = 5.5;
  /** Is there a house between this spot and the camera, or another place? All of them are taller than any line of sight from the street. */
  private hidden(x: number, z: number, ex = this.cam.x, ez = this.cam.z): boolean {
    const H = this.houses, dx = x - ex, dz = z - ez;
    for (let i = 0; i < H.length; i += 4) { let a = 0, b = 1; const x0 = (H[i] - ex) / dx, x1 = (H[i + 2] - ex) / dx, z0 = (H[i + 1] - ez) / dz, z1 = (H[i + 3] - ez) / dz; a = Math.max(a, Math.min(x0, x1), Math.min(z0, z1)); b = Math.min(b, Math.max(x0, x1), Math.max(z0, z1)); if (a < b) return true; } return this.screens?.hidden(x, z, ex, ez) ?? false;
  }

  /** For the police: 2 where the player can see a vehicle, less where not; whether no house stands between two places; and whose blue lights the others let pass. */
  /** The nearest one on the road, or the nearest passer-by, within `r` metres: nobody waves at an empty street. */
  around(x: number, z: number, r: number, what: 'car' | 'foot'): { x: number; z: number } | null {
    let best: { x: number; z: number } | null = null; const see = (o: { x: number; z: number }) => { const d = Math.hypot(o.x - x, o.z - z); if (d < r) { r = d; best = o; } };
    if (what === 'car') for (const m of this.traffic) see(m); else for (const w of [this.crowd, this.out]) if (w) for (let i = 0; i < w.count; i++) see(w.people[i]); return best;
  }
  sight(x: number, z: number) { return this.look(x, z, this.plan.road); } clear(ax: number, az: number, bx: number, bz: number) { return !this.hidden(ax, az, bx, bz); } readonly sirens: { x: number; z: number }[] = [];
  /** An officer stands at the zebra before the school; `stopped` is where they hold up the traffic. */ readonly led = { on: false }; get stopped() { return this.drive?.stopped; } /** the police wave somebody in, and let them go */ get stream() { return this.drive; } /** nobody drives over this zebra now */ zebra(c: { x: number; z: number; alongZ: boolean }) { return this.drive?.clear(c, 9) ?? true; }
  setQuality(q: Quality) {
    const p = planOf(q); this.rack?.setQuality(q.id); if (p === this.plan) return; const old = this.plan; this.plan = p; const w = this.crowd; if (!w) return;
    // different figures are made again one by one; vehicles keep the shape they have
    this.stage.clear(0); if (p.fine !== old.fine || p.plain !== old.plain) for (const f of [...this.folk, ...this.cast, ...this.always.map(o => o.f!), ...this.cars.flatMap(c => c.crew)]) { f.hide(); f.dispose(); }
    for (let i = p.people; i < this.folk.length; i++) this.folk[i].hide(); this.furnish(); this.stage.clear(p.extras); w.populate(p.people, p.cars); if (this.drive) { w.want = p.people; this.out?.populate(0, 0); this.out?.afresh(); this.settleRoads(); this.dress(); }
  }

  // ---- the island: one traffic on all its roads, and people round the player wherever there are pavements. Their number is that of the town: whoever is out there is missing here.
  private drive?: Traffic; private out?: Crowd; private ways?: Ways; private screens?: Screens; private busBuild?: Build; private own: Look[] = []; private walkers: Person[] = []; private home = true; private at = { x: 1e4, z: 1e4 }; private seenAs: Seen = { x: 0, z: 0, vx: 0, vz: 0, yaw: 0, wide: 0.33, long: 0 }; private sets?: THREE.InstancedMesh; private setAt = { x: 1e6, z: 1e6 }; private gone = false; /** height of the ground; the old town is flat */ private level: (x: number, z: number) => number = () => 0;
  private async open() { const [{ Traffic }, { streets }, { height }, { BUS_BUILD }] = await Promise.all([import('./traffic.ts'), import('./streets.ts'), import('./ways.ts'), import('./bus.ts')]); await pause(); this.busBuild = BUS_BUILD; this.level = height; const d = this.drive = new Traffic(streets(), FLEET, 5); d.view = (x, z) => this.look(x, z, this.plan.road); d.ground = height; d.onHorn = (x, z) => this.onHorn(x, z); }
  private settleRoads() { const d = this.drive!, p = this.plan; d.most = p.cars; d.kinds = p.kinds; d.reach = p.road + 90; }
  /** Every cut of clothes that may come is made once while the title is on show, one at a time with some frames between: made only when somebody needs it, it would stop the picture. Those of children fall apart when nobody wears them, so one is kept in each. */
  private async wardrobe() {
    const all = new Map<string, Look>(); [...newCuts(), ...EXTRAS.map((e, i) => roleLook(e.role, 30 + i))].forEach(l => all.set([l.hat, l.glasses, l.bag, l.build, l.age, ...(l.age === 'child' ? [l.hair, l.top, l.bottom, l.shoes, l.neck, l.mask] : [])].join(), l));
    for (const n of new Set([this.plan.plain, this.plan.near ? this.plan.fine : this.plan.plain])) for (const l of all.values()) { if (this.gone) return; const h = new Human(l, n); if (l.age === 'child') this.dolls.push(h); else h.dispose(); for (let k = 0; k < 6; k++) await this.frame(); }
  }
  private dolls: Human[] = [];
  /** What waits for the next frame. */ private turns: (() => void)[] = []; private begun = false; private frame = () => new Promise<void>(r => { this.turns.push(r); });
  /** The pavements take a moment to work out: a few milliseconds in every frame once the title is on show. Until then nobody is out there. */
  private async outside() {
    const [{ Ways, asphalt, offAsphalt, height }, { Screens }] = await Promise.all([import('./ways.ts'), import('./screens.ts')]); await this.frame(); this.screens = await Screens.load(); await this.frame(); const w = await Ways.build(this.frame), d = this.drive!; if (this.gone) return;
    const o = new Crowd(this.col, HIGH.people, [], 23, false, { paths: w, crossings: w.crossings, onRoad: asphalt, offRoad: offAsphalt, floor: height }); for (const i of [4, 9, 15]) { o.people[i].with = o.people[i - 1]; o.people[i].pace = o.people[i - 1].pace; } o.populate(0, 0); o.want = 0; o.view = this.glance; o.hides = (ax, az, bx, bz) => this.hidden(ax, az, bx, bz); o.gate = (k, t) => { const c = w.crossings[k]; return c.led ? (this.led.on ? d.clear(c, t, d.stopped.length > 0) && d.stopped.length > 0 : d.clear(c, t)) : Ways.go(c, this.ctx.uniforms.uTime.value) && d.clear(c, t, true); };
    this.crowd!.ignore(o.solids); o.ignore(this.crowd!.solids); o.ignore(d.solids); this.col.loose.push(...o.solids); d.stops(w.shelters); for (const c of this.crowd!.roaming) o.roaming.add(c); this.ways = w; this.out = o; this.settleRoads(); this.dress(); await this.wardrobe();
  }
  /** The tables on the pavements, those round the player in one draw. */
  private dress() { const g = this.sets?.geometry; this.sets?.removeFromParent(); this.sets?.dispose(); g?.dispose(); const s = this.sets = new THREE.InstancedMesh(corner(this.plan.ride), this.goods, 28); s.name = 'tables'; s.count = 0; s.frustumCulled = false; s.castShadow = this.plan.shade > 0; s.receiveShadow = true; this.root.add(s); this.setAt.x = 1e6; }
  private lay(x: number, z: number) {
    const s = this.sets, w = this.ways; if (!s || !w || Math.hypot(x - this.setAt.x, z - this.setAt.z) < 8) return; this.setAt.x = x; this.setAt.z = z; const far = Math.min(90, this.plan.far), l = w.tables.filter(t => Math.hypot(t.x - x, t.z - z) < far).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z)).slice(0, 28); s.count = l.length; s.visible = l.length > 0; l.forEach((t, i) => s.setMatrixAt(i, this.mat.makeRotationY(t.rot).setPosition(t.x, floorAt(t.x, t.z), t.z))); s.instanceMatrix.needsUpdate = true;
  }
  /** In the old town or outside it: that decides who is out. */
  private where(player: Watcher) {
    const { x, z } = player, w = this.crowd!, o = this.out, N = this.plan.people; if (x > INDOORS) return; const d = Math.max(Math.abs(x) - 70, z + 45, -215 - z), jump = Math.hypot(x - this.at.x, z - this.at.z) > 15; this.at.x = x; this.at.z = z; if (jump || !o) this.home = d < 40; else if (this.home ? d > 45 : d < 25) this.home = !this.home;
    if (jump && o && !this.home) this.ways!.gather(x, z, this.plan.far + 23); // the paths of here, not of where we came from
    const land = o && !this.home && this.ways ? this.ways.pool.length && this.ways.pool.filter((_, i) => i % 4 === 0).every(v => this.ways!.zone[v] === 'land') : false, most = this.home || !o ? 0 : !this.ways!.pool.length && !jump ? 0 : land ? Math.ceil(N * 0.36) : N;
    this.drive!.most = land ? Math.ceil(this.plan.cars * 0.7) : this.plan.cars; if (o) o.round = land ? this.plan.far + 15 : 70; if (jump) { w.want = this.home ? N : 0; if (o) o.want = most; return; } w.want = this.home ? N - (o?.count ?? 0) : 0; if (o) o.want = Math.min(most, N - w.count);
  }
  private roads(dt: number, player: Watcher, on?: Ridden | null, seat?: { x: number; z: number } | null) {
    const o = this.out, w = this.crowd!, d = this.drive!, s = this.seenAs, l = this.walkers, C = this.ctx.camera; this.high = floorAt(this.cam.x, this.cam.z) + 5.5; o?.update(dt, player, on, seat); l.length = 0; for (let i = 0; i < w.count; i++) l.push(w.people[i]); if (o) for (let i = 0; i < o.count; i++) l.push(o.people[i]);
    const x = on?.x ?? player.x, z = on?.z ?? player.z; if (x > INDOORS) { s.x = s.z = 1e4; s.vx = s.vz = 0; } else { s.x = x; s.z = z; s.yaw = on?.yaw ?? 0; s.vx = on ? -Math.sin(on.yaw) * on.v : player.vx; s.vz = on ? -Math.cos(on.yaw) * on.v : player.vz; } s.wide = on ? on.r ?? 0.4 : 0.33; s.long = on ? (s.wide > 0.7 ? 2.1 : 0.95) : 0;
    d.sirens = this.sirens; d.loose = w.left; d.update(dt, this.ctx.uniforms.uTime.value, s); if (C) this.lay(this.cam.x, this.cam.z);
  }
  /** Those outside the town: the last figures first, dressed for where they are. */
  private others(dt: number) {
    const o = this.out!, N = this.plan.people, until = performance.now() + 6; /* new clothes for as long as there is time in this frame; whoever is not dressed yet is not seen yet */ for (let i = 0; i < this.crowd!.count; i++) { const f = this.folk[i]; if (!f.who || performance.now() > until) continue; f.wear('', this.own[i]); f.place.seat = this.benches[i] ??= benchFor(f.tall); delete this.kept[i]; } for (let n = this.crowd!.count; n < N - o.count; n++) this.folk[n].hide();
    for (let i = 0; i < o.count; i++) { const p = o.people[i], n = N - 1 - i, f = this.folk[n], who = `${p.zone} ${i}`; if (f.who !== who) { if (performance.now() > until) { f.hide(); continue; } f.wear(who, placeLook(p.zone, i, !!p.with)); delete this.kept[n]; } const low = p.mode === 'sit' && this.ways!.low.has(p.stop); f.place.seat = low ? (this.stools[n] ??= squat(f.tall)) : (this.benches[n] ??= benchFor(f.tall)); this.person(p, f, dt, o, n); if (this.carry && f.on && this.carry.all.parent === f.on.poleAt) this.carry.all.removeFromParent(); }
  }
  private stools: Seat[] = []; private benches: Seat[] = [];
  dispose() { this.gone = true; for (const h of this.dolls.splice(0)) h.dispose(); for (const s of [...(this.drive?.solids ?? []), ...(this.out?.solids ?? [])]) s.x = s.z = 1e5; this.sets?.geometry.dispose(); this.sets?.dispose(); for (const b of this.brands.values()) { const m = b.material as THREE.MeshStandardMaterial; m.map?.dispose(); m.dispose(); b.geometry.dispose(); } this.brands.clear(); this.drive = undefined; this.out = undefined; PASSES.delete(this.pass); MOVING.delete(this.alive); for (const f of this.folk) f.dispose(); for (const f of [...this.cast, ...this.sellers, ...this.always.map(o => o.f!)]) f.dispose(); for (const k of this.kites) { k.sail.geometry.dispose(); (k.sail.material as THREE.Material).dispose(); k.string.geometry.dispose(); (k.string.material as THREE.Material).dispose(); } this.birds?.dispose(); for (const c of this.cars) { for (const f of c.crew) f.dispose(); c.model.dispose(); } for (const g of [...this.props, ...this.loads.values()]) g.dispose(); this.box?.dispose(); this.goods.dispose(); for (const s of this.shapes.values()) release(s); for (const s of this.solids) { s.x = s.z = 1e5; } this.feet.dispose(); this.rack?.dispose(); this.herd?.dispose(); this.root.removeFromParent(); this.folk = []; this.extras = []; this.cars = []; this.crowd = undefined; }
}
