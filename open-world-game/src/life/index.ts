/** Townspeople and traffic on screen. How they behave is in crowd.ts; this only draws those who can be seen. */
import * as THREE from 'three';
import type { Collider, Collision } from '../core/collide.ts';
import type { Ctx, Quality, QualityId } from '../core/types.ts';
import { lens } from '../core/device.ts';
import { ARCADE, BUILDINGS } from '../core/town.ts';
import { BENCH, Human } from '../people/human.ts';
import type { Emote, Motion } from '../people/types.ts';
import { BUILD } from '../vehicles/catalog.ts';
import { VEHICLES } from '../vehicles/garage.ts';
import { Model, release, shape, type Shape } from '../vehicles/model.ts';
import type { Seat, VehicleId } from '../vehicles/types.ts';
import { Herd, prepare } from './beast.ts';
import { Crowd, type Mover, type Person, type Ridden, type Watcher } from './crowd.ts';
import { Feet } from './feet.ts';
import { townLook } from './looks.ts';
import { makeParked, Rack } from './parked.ts';
import { MOVING, PASSES, type Pass } from '../env/sun.ts';
import { HOMES, Pets } from './pets.ts';

/** People and vehicles out, how far off they are still drawn, where the finer figures (none at 0) and the shadows end, and how fine each of them is. One kind loads sooner, so only `high` has both. */
interface Plan { people: number; cars: number; far: number; near: number; shade: number; fine: number; plain: number; ride: number; /** of cats and dogs */ pet: number }
const HIGH: Plan = { people: 26, cars: 5, far: 120, near: 13, shade: 34, fine: 0.65, plain: 0.25, ride: 0.45, pet: 1 };
const PLAN: Record<QualityId, Plan> = { low: { people: 6, cars: 1, far: 55, near: 0, shade: 0, fine: 0.25, plain: 0.25, ride: 0.2, pet: 0.2 }, medium: { people: 14, cars: 3, far: 80, near: 0, shade: 18, fine: 0.5, plain: 0.5, ride: 0.3, pet: 0.5 }, phone: { people: 14, cars: 3, far: 80, near: 12, shade: 15, fine: 0.5, plain: 0.25, ride: 0.3, pet: 0.5 }, high: HIGH, ultra: HIGH };
/** What is on the road, in the order it is sent out: `medium` sees the first three. Everyday bikes; a supercar only as the last on `high`. */
const TRAFFIC: VehicleId[] = ['wavealpha110', 'vision110', 'vario160', 'wavealpha110', 'huracan'];
const BRAKE = { brake: 1 }, COAST = { brake: 0 };
/** The bench as somebody of this height, drawn that much larger or smaller, meets it. */
const benchFor = (tall: number): Seat => { const f = ([x, y, z]: [number, number, number]): [number, number, number] => [x, y / tall, z / tall]; return { ...BENCH, hip: f(BENCH.hip), door: f(BENCH.door), hands: [f(BENCH.hands[0]), f(BENCH.hands[1])], feet: [f(BENCH.feet[0]), f(BENCH.feet[1])] }; };
const pause = () => new Promise<void>(r => setTimeout(r));

/** Somebody who can be drawn, fine up close and plain further off. */
class Figure {
  readonly motion: Motion = { speed: 0, side: 0, air: null, seat: null, helmet: false, hold: null, emote: null };
  private fine?: Human; private plain?: Human; private now?: Human; private wait = 0; private fresh = true; private shade = true; private look: number; private home: THREE.Object3D;
  readonly place: NonNullable<Motion['seat']>;
  /** Nobody is quite as tall as the next one. */ readonly tall: number;
  constructor(look: number, home: THREE.Object3D, tall = 1) { this.look = look; this.home = home; this.tall = tall; this.place = { kind: 'bench', seat: benchFor(tall), t: 0, steer: 0, axisAt: [0, 0, 0], axis: [0, 1, 0], speed: 0 }; }
  /** Make one missing figure; false when there is nothing left to do. */
  make(p: Plan): boolean {
    if (!this.plain) { this.plain = this.born(p.plain); return true; } if (p.near > 0 && !this.fine) { this.fine = this.born(p.fine); return true; } return false;
  }
  private born(detail: number) { const h = new Human(townLook(this.look, this.motion.helmet), detail); h.root.visible = false; h.root.name = 'townsperson'; h.root.scale.setScalar(this.tall); if (this.motion.helmet) h.update(0, this.motion); this.home.add(h.root); return h; }
  hide() { if (this.now) { this.now.root.visible = false; this.now = undefined; } }
  /** Which of the two is on show from here; null while there is none yet. */
  show(p: Plan, d: number): THREE.Object3D | null {
    const edge = this.now === this.fine ? 1.15 : 1, h = (this.fine && d * lens.k < p.near * edge ? this.fine : this.plain) ?? this.plain; if (!h) return null; this.fresh = h !== this.now; if (this.fresh) { this.hide(); this.now = h; h.root.visible = true; }
    const cast = d < p.shade; if (cast !== this.shade || this.fresh) { this.shade = cast; h.root.traverse(cast ? SHADE : BARE); } return h.root;
  }
  /** Once the root is in its place. `beat` counts frames: far away the pose is worked out less often, but the figure still moves every frame and the legs keep up. */
  pose(dt: number, d: number, inView: boolean, beat: number, gaze: number) {
    const h = this.now; if (!h) return; h.gaze = gaze; this.wait += dt; const every = !inView ? 6 : d < 45 ? 1 : 2; if (!this.fresh && (beat + this.look) % every) return;
    const all = Math.min(this.wait, 0.3), n = Math.max(1, Math.ceil(all / 0.05 - 1e-6)); for (let i = 0; i < n; i++) h.update(all / n, this.motion); this.wait = 0; this.fresh = false;
  }
  dispose() { this.fine?.dispose(); this.plain?.dispose(); this.fine = this.plain = this.now = undefined; }
}
const SHADE = (o: THREE.Object3D) => { o.castShadow = true; }, BARE = (o: THREE.Object3D) => { o.castShadow = false; };

interface Car { m: Mover; model: Model; rider: Figure; shade: boolean }

export class Life {
  readonly root = new THREE.Group(); readonly solids: Extract<Collider, { t: 'c' }>[] = [];
  /** A driver sounds the horn at the player. */ onHorn: (x: number, z: number) => void = () => {};
  private onRoad: Mover[] = [];
  /** Vehicles out on the road now; the same array every time. */
  get traffic(): readonly Mover[] { const w = this.crowd, l = this.onRoad; l.length = 0; if (w) for (let i = 0; i < w.moving; i++) l.push(w.traffic[i]); return l; }
  crowd?: Crowd; pets?: Pets; private ctx: Ctx; private col: Collision; private plan: Plan; private folk: Figure[] = []; private cars: Car[] = []; private shapes = new Map<VehicleId, Shape>(); private beat = 0; private rich = true; private feet = new Feet(HIGH.people + HOMES.length); private herd?: Herd; private half = false; private rack?: Rack; private racked = 0;
  private cam = new THREE.Vector3(); private view = new THREE.Frustum(); private mat = new THREE.Matrix4(); private ball = new THREE.Sphere(); private houses: Float32Array;
  constructor(ctx: Ctx, col: Collision) {
    this.ctx = ctx; this.col = col; this.plan = PLAN[ctx.quality.id]; this.root.name = 'life';
    this.houses = new Float32Array(BUILDINGS.flatMap(b => { const s = b.face === 's' ? 1 : -1, open = b.style === 'arcade' ? ARCADE : 0, z0 = b.z - s * open, z1 = b.z - s * b.d; return [b.x - b.w / 2 + 0.2, Math.min(z0, z1) + 0.2, b.x + b.w / 2 - 0.2, Math.max(z0, z1) - 0.2]; }));
  }

  /** The wide shadow map of a phone is seldom drawn again: whoever moves stays out of it, close by the sharp one has them. */
  private pass = (w: Pass) => { this.movers.visible = w !== 'far' || !this.ctx.quality.beat; };
  private movers = new THREE.Group(); private alive = () => this.movers;

  async init(progress: (p: number) => void = () => {}) {
    const ids = TRAFFIC.filter(id => BUILD[id]), p = this.plan; this.rich = this.ctx.quality.id !== 'low';
    const w = this.crowd = new Crowd(this.col, HIGH.people, ids); this.pets = new Pets(this.col); w.onHorn = (x, z) => this.onHorn(x, z); w.view = this.glance; w.hides = (ax, az, bx, bz) => this.hidden(ax, az, bx, bz); this.solids.push(...w.solids); progress(0.2); await pause();
    for (const m of w.people) this.folk.push(new Figure(m.i, this.movers, 0.96 + ((m.i * 7) % 11) * 0.0075)); w.populate(p.people, p.cars); this.rack = new Rack(this.ctx.quality.id); this.root.add(this.feet.mesh, this.rack.root, this.movers); PASSES.add(this.pass); MOVING.add(this.alive); this.ctx.scene.add(this.root);
    const all = p.people + p.cars + this.rack.ids.length + 1; let n = 0, last = performance.now(); while (this.grow()) { n++; if (performance.now() - last > 40) { progress(0.2 + 0.8 * Math.min(1, n / (all * (p.near ? 2 : 1) + p.cars + 1))); await pause(); last = performance.now(); } } progress(1);
  }
  /** Make the next thing still missing. After the start this happens one a frame, so a change of quality does not stall. */
  private grow(): boolean {
    const w = this.crowd!, p = this.plan;
    if (this.cars.length < w.moving) { const m = w.traffic[this.cars.length], b = BUILD[m.id]!; let s = this.shapes.get(m.id); if (!s) { this.shapes.set(m.id, s = shape(b.make(p.ride))); return true; } this.cars.push(this.vehicle(m, s)); return true; }
    const r = this.rack; if (r && this.racked < r.ids.length) { const id = r.ids[this.racked++], own = this.shapes.get(id as VehicleId), s = own ?? shape(makeParked(id, p.ride)); r.take(id, s); if (!own) release(s); if (this.racked === r.ids.length) r.finish(); return true; }
    if (!this.herd && !this.half) { this.half = true; prepare('cat', p.pet); return true; }
    if (!this.herd) { this.herd = new Herd(HOMES, p.pet); this.movers.add(this.herd.mesh); return true; }
    for (let i = 0; i < w.moving; i++) if (this.cars[i].rider.make(p)) return true; for (let i = 0; i < w.count; i++) if (this.folk[i].make(p)) return true; return false;
  }
  private vehicle(m: Mover, s: Shape): Car {
    const b = BUILD[m.id]!, v = VEHICLES[m.id], c = v.paints[(m.i * 2 + 1) % v.paints.length], model = new Model(s, b.wheels, b.radius, this.rich), rider = new Figure(HIGH.people + m.i, model.tilt); model.paint(c.body, c.accent); model.root.visible = false; this.movers.add(model.root);
    const q = rider.place; q.kind = v.kind; q.seat = b.seat; q.t = 1; if (s.built.steer) { q.axisAt = s.built.steer.at; q.axis = s.built.steer.axis; } rider.motion.seat = q; rider.motion.helmet = v.kind === 'bike'; return { m, model, rider, shade: true };
  }

  /** `on` is the vehicle under the player, if any: pass it from the moment they get on until they are off again. `seat` is the place on a bench the player has, or is about to. */
  update(dt: number, player: Watcher, on?: Ridden | null, seat?: { x: number; z: number } | null) {
    const w = this.crowd; if (!w) return; const c = this.ctx.camera; this.cam.setFromMatrixPosition(c.matrixWorld); this.view.setFromProjectionMatrix(this.mat.multiplyMatrices(c.projectionMatrix, this.mat.copy(c.matrixWorld).invert())); w.update(dt, player, on, seat); this.grow(); this.beat++;
    this.feet.begin(); for (let i = 0; i < w.count; i++) this.person(w.people[i], this.folk[i], dt);
    const m = this.pets!; m.step(Math.min(dt, 0.1), player, on, this.traffic, w.people, w.count); if (this.herd) m.draw(this.herd, this.feet, this.small, this.beat); this.feet.end(); for (let i = 0; i < this.cars.length; i++) this.car(this.cars[i], dt, i < w.moving); this.rack?.update(this.far);
  }
  /** Somebody sits on this place of a bench, or is about to. */
  seatTaken(p: { x: number; z: number }): boolean { return this.crowd?.seatTaken(p.x, p.z) ?? false; }
  /** The player begins a gesture: people near by look over, and some answer. Returns who saw it. */
  greet(emote: Emote): number[] { return this.crowd?.greet(emote) ?? []; }
  /** The soft patch under the player, who is drawn elsewhere: call it once the body is in its place. 0 is none (riding, hidden, high in a jump), 1 is standing. */
  ground(x: number, y: number, z: number, strength: number, yaw = 0, speed = 0) { this.feet.set(0, x, y, z, strength, yaw, speed); }
  private person(p: Person, f: Figure, dt: number) {
    const sit = p.mode === 'sit' && p.seat > 0, d = this.seen(p.x, p.z, 0.9, 0.7); if (d < 0) { f.hide(); return; }
    const m = f.motion, sn = Math.sin(p.yaw), cs = Math.cos(p.yaw), k = 1 / f.tall; m.speed = (-sn * p.mx - cs * p.mz) * k; m.side = (cs * p.mx - sn * p.mz) * k; m.seat = sit ? f.place : null; f.place.t = p.seat; m.emote = p.emote;
    const inView = this.inView, r = f.show(this.plan, d); if (!r) return; const b = sit ? this.crowd!.paths.stops[p.stop].seat! : null; r.position.set(b ? b.x : p.x, p.y, b ? b.z : p.z); r.rotation.y = b ? b.yaw : p.yaw; f.pose(dt, d, inView, this.beat, p.look);
    const dark = Math.min(1, (45 - d) / 15); if (dark > 0) { const o = b ? 0.8 - 0.425 * Math.min(1, p.seat / 0.4) : 0, a = b ? b.yaw : p.yaw; this.feet.add(r.position.x - Math.sin(a) * o, p.y, r.position.z - Math.cos(a) * o, dark, a, b ? 0 : Math.hypot(p.mx, p.mz)); }
  }
  private car(c: Car, dt: number, out: boolean) {
    const { m, model } = c, d = out ? this.seen(m.x, m.z, 2.4, 2.6) : -1; if (d < 0) { model.root.visible = false; c.rider.hide(); return; } const b = BUILD[m.id]!; model.root.visible = true;
    model.root.position.set(m.x, m.y, m.z); model.root.rotation.y = m.yaw; model.tilt.rotation.set(m.pitch, 0, m.roll, 'YXZ'); model.pose(m.steer, m.rolled, b.ratio, m.v); model.lamps(m.braking ? BRAKE : COAST);
    const cast = d < this.plan.shade; if (cast !== c.shade) { c.shade = cast; model.root.traverse(o => { if ((o as THREE.Mesh).material === model.mat) o.castShadow = cast; }); }
    if (d > this.plan.far * 0.75 && m.half > 0.6) { c.rider.hide(); return; } c.rider.place.steer = m.steer * b.ratio; c.rider.place.speed = c.rider.motion.speed = m.v; c.rider.show(this.plan, d); c.rider.pose(dt, d, this.inView, this.beat, m.look);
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
    if (p.fine !== old.fine || p.plain !== old.plain) for (const f of [...this.folk, ...this.cars.map(c => c.rider)]) { f.hide(); f.dispose(); }
    for (let i = p.people; i < this.folk.length; i++) this.folk[i].hide(); w.populate(p.people, p.cars);
  }
  dispose() { PASSES.delete(this.pass); MOVING.delete(this.alive); for (const f of this.folk) f.dispose(); for (const c of this.cars) { c.rider.dispose(); c.model.dispose(); } for (const s of this.shapes.values()) release(s); for (const s of this.solids) { s.x = s.z = 1e5; } this.feet.dispose(); this.rack?.dispose(); this.herd?.dispose(); this.root.removeFromParent(); this.folk = []; this.cars = []; this.crowd = undefined; }
}
