/** The player's vehicle in the world: standing where it was left, being got on, driven and left again. Also the ones in the showroom. */
import * as THREE from 'three';
import { SHOWROOM } from '../core/town.ts';
import type { Collider, Collision } from '../core/collide.ts';
import type { Ctx, Quality } from '../core/types.ts';
import { floorAt } from '../core/ground.ts';
import type { Motion } from '../people/types.ts';
import { BUILD } from './catalog.ts';
import { PASSES, type Pass } from '../env/sun.ts';
import { Drive, type Pedals } from './drive.ts';
import { coarse } from '../life/parked.ts';
import { paintOf as findPaint, sizeOf, VEHICLES, type GarageState, type Size } from './garage.ts';
import { Model, release, shape, tread, type Shape } from './model.ts';
import type { Seat, VehicleId } from './types.ts';

export interface Spot { x: number; z: number; yaw: number; /** height of the platform it stands on */ y?: number }
export type RideEvent = 'open' | 'shut' | 'start' | 'stop' | 'stand' | 'seated' | 'left';
/** Shaped vehicles kept in memory. */
const KEEP = 6;
const LEAN = 0.13, ease = (t: number) => t * t * (3 - 2 * t), span = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
const paintOf = (id: VehicleId, paint: string) => findPaint(id, paint) ?? VEHICLES[id].paints[0];
export const detailFor = (q: Quality) => (q.id === 'low' ? 0.45 : q.id === 'medium' ? 0.75 : 1);

export class Ride {
  /** walk: stepping up to it. */
  state: 'foot' | 'walk' | 'on' | 'ride' | 'off' = 'foot';
  drive: Drive | null = null; id: VehicleId | null = null; model: Model | null = null;
  /** How far the body turned this step, for the camera. */
  turned = 0; gone = 0;
  onEvent: (e: RideEvent) => void = () => {};
  private t = 0; private from = { x: 0, z: 0 }; private leave = false; private lean = 0; private solid: Collider | null = null;
  private shapes = new Map<VehicleId, Shape>(); private displays: Partial<Record<Size, { id: VehicleId; model: Model; plain?: { model: Model; shape: Shape }; yaw: number; reach: number; top: number }>> = {}; private stands?: Record<Size, Spot>;
  private ctx: Ctx; private col: Collision; private rich = true; private axis: [number, number, number] = [0, 1, 0]; private at: [number, number, number] = [0, 0, 0];
  constructor(ctx: Ctx, col: Collision) { this.ctx = ctx; this.col = col; PASSES.add(this.pass); }
  /** A phone leaves them out of the wide shadow map: too many triangles for a few dots of shade. */
  private pass = (w: Pass) => { if (!this.ctx.quality.beat) return; const on = w !== 'far'; if (this.model) this.model.root.visible = on; for (const k in this.displays) this.lod(this.displays[k as Size]!, on && this.seen(k)); };
  private lod(d: { model: Model; plain?: { model: Model } }, on: boolean) {
    const c = this.ctx.camera.position, p = d.model.root.position, far = !!d.plain && Math.hypot(c.x - p.x, c.z - p.z) > 26; d.model.root.visible = on && !far;
    if (d.plain) { const o = d.plain.model; if (far && !o.root.visible) { o.paint(d.model.mat.look.paint.value.getHex(), d.model.mat.look.accent.value.getHex()); o.root.position.copy(p); o.root.rotation.copy(d.model.root.rotation); o.tilt.rotation.copy(d.model.tilt.rotation); } o.root.visible = on && far; }
  }

  /** Shape these ahead of time, with a pause for the page after each. All others are shaped when they are first shown or taken out; copies share it. */
  async init(ids: VehicleId[] = [], progress: (p: number) => void = () => {}) {
    this.rich = this.ctx.quality.id !== 'low';
    for (const [i, id] of ids.entries()) { if (BUILD[id]) this.shapeOf(id); progress((i + 1) / ids.length); await new Promise(r => setTimeout(r)); }
  }
  private shapeOf(id: VehicleId) {
    let s = this.shapes.get(id); if (s) this.shapes.delete(id); else s = shape(BUILD[id]!.make(detailFor(this.ctx.quality))); this.shapes.set(id, s); // the last one used is last
    return s;
  }
  /** Forget the ones looked at longest ago, so that leafing through the whole shop does not fill the memory. */
  private trim() { for (const [id, s] of this.shapes) { if (this.shapes.size <= KEEP) return; if (id !== this.id && !Object.values(this.displays).some(d => d.id === id)) { release(s); this.shapes.delete(id); } } }
  build(id: VehicleId, paint: string, plate?: string): Model { const b = BUILD[id]!, m = new Model(this.shapeOf(id), b.wheels, b.radius, this.rich), p = paintOf(id, paint); m.paint(p.body, p.accent); if (plate) m.number(plate); return m; }
  private box(id: VehicleId, s: Spot): Collider { const b = this.half(id); return { t: 'b', x: s.x, z: s.z, hx: b.x, hz: b.z, rot: s.yaw }; }
  /** Half its width and length on the ground. */
  private half(id: VehicleId) { const v = VEHICLES[id], b = v.drive.body; return v.kind === 'car' ? { x: Math.max(...b.map(q => q[1])), z: Math.max(...b.map(q => Math.abs(q[0]) + q[1])) } : { x: 0.3, z: 0.92 }; }

  /** The platforms of the showroom, and what stands on them until something else is picked. */
  show(stands: Record<Size, Spot>, ids: VehicleId[]) {
    for (const d of Object.values(this.displays)) { d.model.dispose(); this.unplain(d); } this.displays = {}; this.stands = stands; for (const id of ids) if (BUILD[id]) this.exhibit(id); this.oneAtATime();
  }
  private exhibit(id: VehicleId) {
    const k = sizeOf(id), was = this.displays[k]; if (was?.id === id) return was; if (was) this.unplain(was);
    const m = this.build(id, ''), b = new THREE.Box3().setFromObject(m.root); this.stand(m, id, this.stands![k]); m.root.userData.exhibit = true; was?.model.dispose(); // the new one first, so that the shaders stay in use
    const mid = (b.min.z + b.max.z) / 2; for (const o of m.root.children) o.position.z -= mid; // the middle of its length over the middle of the platform: a pickup has far more behind its origin than in front
    const d = this.displays[k] = { id, model: m, yaw: m.root.rotation.y, reach: (b.max.z - b.min.z) / 2, top: b.max.y, plain: this.ctx.quality.beat && !this.shared ? this.plainer(id, mid) : undefined }; this.trim(); return d;
  }
  /** What a phone shows of it from across the street. */
  private plainer(id: VehicleId, mid: number) { const b = BUILD[id]!, o = this.shapeOf(id), c = (g: THREE.BufferGeometry) => coarse(g, 0.045), s: Shape = { ...o, body: c(o.body), glass: c(o.glass), steer: o.steer && c(o.steer), stand: o.stand && c(o.stand), doors: o.doors.map(([d, g]) => [c(d), c(g)]), wheel: o.wheel.map(c), decals: [] }, m = new Model(s, b.wheels, b.radius, this.rich); for (const o of m.root.children) o.position.z -= mid; m.root.visible = false; this.ctx.scene.add(m.root); return { model: m, shape: s }; }
  private unplain(d: { plain?: { model: Model; shape: Shape } }) { if (d.plain) { d.plain.model.dispose(); release(d.plain.shape); d.plain = undefined; } }
  /** Put one on its platform, in a colour and turned by hand; it stays there until another is picked. Gives how far it reaches from the middle and how high. Null puts colours and turns back. */
  pose(v: { id: VehicleId; paint: string; turn: number } | null) {
    const d = v && this.exhibit(v.id); if (v) this.front = sizeOf(v.id); this.oneAtATime(); for (const o of Object.values(this.displays)) { const on = o === d, p = paintOf(o.id, on ? v!.paint : ''); o.model.paint(p.body, p.accent); o.model.root.rotation.y = o.yaw + (on ? v!.turn : 0); }
    return d;
  }
  /** What is on show, or was last. */
  shown() { return this.displays[this.front]; }
  /** Two that share one place are never seen together. */
  private front: Size = 'large';
  private get shared() { const { small: a, large: b } = this.stands ?? {}; return !!a && !!b && a.x === b.x && a.z === b.z; }
  private seen(k: string) { return !this.shared || (this.lit && k === this.front); }
  private oneAtATime() { if (this.shared) for (const [k, d] of Object.entries(this.displays)) d.model.root.visible = this.seen(k); }
  /** Whether anybody is in the hall they stand in. */
  private lit = false;
  light(on: boolean) { if (on !== this.lit) { this.lit = on; this.oneAtATime(); } }
  kind(id: VehicleId) { return VEHICLES[id].kind; }
  /** Where the rider's eyes are. */
  eyes(out: THREE.Vector3) { const m = this.model, s = this.id && BUILD[this.id]!.seat; if (!m || !s) return; m.root.updateMatrixWorld(true); const lean = s.lean; out.set(s.hip[0], s.hip[1] + 0.68 * Math.cos(lean), s.hip[2] - 0.68 * Math.sin(lean) - 0.08).applyMatrix4(m.tilt.matrixWorld); }
  private stand(m: Model, id: VehicleId, s: Spot) {
    const d = new Drive(VEHICLES[id].drive, this.walls, floorAt); d.place(s.x, s.z, s.yaw); m.root.position.set(d.x, d.y + (s.y ?? 0), d.z); m.root.rotation.y = d.yaw;
    m.tilt.rotation.set(d.pitch, 0, VEHICLES[id].kind === 'bike' ? LEAN : d.roll, 'YXZ'); m.stand(1); m.pose(VEHICLES[id].kind === 'bike' ? 0.35 : 0, 0, BUILD[id]!.ratio); this.ctx.scene.add(m.root);
  }
  /** What stops a vehicle: everything that stops a person, and the open doors of the showroom. */
  private readonly walls = { resolve: (p: { x: number; z: number }, r: number) => {
    this.col.resolve(p, r); const S = SHOWROOM, x = S.x + 0.1 + r, half = S.w / 2 + r;
    if (p.x < x && p.x > S.x - S.d && Math.abs(p.z - S.z) < half) p.x = x;
  } };
  private unsolid(c: Collider | null) { const i = c ? this.col.loose.indexOf(c) : -1; if (i >= 0) this.col.loose.splice(i, 1); }

  /** One more of the player's vehicles, standing somewhere else (src/home), and what is solid of it. */
  put(id: VehicleId, paint: string, s: Spot, plate?: string) { const model = this.build(id, paint, plate); this.stand(model, id, s); return { model, solid: this.box(id, s) }; }
  /** Bring the world in line with what is owned: call after loading, buying, painting, taking out or putting away. */
  private plate?: string;
  sync(g: GarageState) {
    const o = g.out; if (o && !g.owned.some(v => v.id === o.id)) return;
    if (!o || o.id !== this.id) { this.clear(); if (!o || !BUILD[o.id]) return; this.id = o.id; { const own = g.owned.find(v => v.id === o.id)!; this.model = this.build(o.id, own.paint, own.plate); this.plate = own.plate; } this.drive = new Drive(VEHICLES[o.id].drive, this.walls, floorAt); this.ctx.scene.add(this.model.root); this.lean = VEHICLES[o.id].kind === 'bike' ? LEAN : 0; }
    else { const own = g.owned.find(v => v.id === o.id)!, p = paintOf(o.id, own.paint); this.model!.paint(p.body, p.accent); if (own.plate && own.plate !== this.plate) this.model!.number(this.plate = own.plate); }
    if (this.state === 'foot') { this.unsolid(this.solid); this.solid = null; this.drive!.place(o.x, o.z, o.yaw); this.draw(0); this.park(); }
  }
  private clear() { this.model?.dispose(); this.unsolid(this.solid); this.model = this.drive = this.id = this.solid = null; this.state = 'foot'; }
  private park() { const d = this.drive!; this.unsolid(this.solid); this.solid = this.box(this.id!, d); this.col.loose.push(this.solid); }
  spot(): GarageState['out'] { const d = this.drive; return d && this.id ? { id: this.id, x: d.x, z: d.z, yaw: d.yaw } : null; }

  /** Where one stands to get on, in the world. */
  private door(mirror = 1) { const d = this.drive!, s = BUILD[this.id!]!.seat.door, sn = Math.sin(d.yaw), cs = Math.cos(d.yaw), x = s[0] * mirror; return { x: d.x + cs * x + sn * s[2], z: d.z - sn * x + cs * s[2] }; }
  near(x: number, z: number): boolean {
    const d = this.drive; if (!d || this.state !== 'foot') return false; const sn = Math.sin(d.yaw), cs = Math.cos(d.yaw), dx = x - d.x, dz = z - d.z, b = this.half(this.id!), car = d.spec.kind === 'car';
    return Math.abs(dx * cs - dz * sn) < (car ? b.x + 1.25 : 1.8) && Math.abs(dx * sn + dz * cs) < (car ? b.z + 0.45 : 1.8);
  }
  get busy() { return this.state !== 'foot'; }
  get riding() { return this.state === 'ride'; }
  /** 0 beside it, 1 seated. */
  get seated() { return this.state === 'ride' ? 1 : this.state === 'on' || this.state === 'off' ? this.t : 0; }

  enter(x: number, z: number) { if (this.state !== 'foot' || !this.drive) return; this.state = 'walk'; this.t = 0; this.from.x = x; this.from.z = z; this.leave = false; this.unsolid(this.solid); this.solid = null; }
  /** Slows down first if it has to. */
  exit() { if (this.state === 'ride') this.leave = !this.leave; }
  /** At once, for travelling. */
  abandon() { if (this.busy) { this.state = 'foot'; this.leave = false; this.doors(0); this.drive!.v = this.drive!.side = 0; if (this.drive!.spec.kind === 'bike') this.lean = LEAN; this.draw(0); this.park(); } }
  private doors(o: number) { this.model?.door(1, o * 1.15); }

  /** Moves the player along with it: `p` is written while on, or getting on. */
  update(dt: number, i: Pedals, p: { x: number; z: number }) {
    this.turned = 0; if (!this.model || !this.drive || this.state === 'foot') return;
    const d = this.drive, car = d.spec.kind === 'car', len = car ? 1.9 : 1.15, was = this.t;
    if (this.state === 'walk') {
      const q = this.door(); this.t = Math.min(1, this.t + dt / Math.max(0.18, Math.hypot(q.x - this.from.x, q.z - this.from.z) / 3)); const k = ease(this.t); p.x = this.from.x + (q.x - this.from.x) * k; p.z = this.from.z + (q.z - this.from.z) * k;
      if (this.t >= 1) { this.state = 'on'; this.t = 0; if (car) this.onEvent('open'); }
    } else if (this.state === 'on') {
      this.t = Math.min(1, was + dt / len); if (car) { this.doors(span(this.t, 0, 0.22) - span(this.t, 0.76, 0.95)); if (was < 0.93 && this.t >= 0.93) this.onEvent('shut'); } else { this.lean = LEAN * (1 - span(this.t, 0.55, 0.95)); if (was < 0.6 && this.t >= 0.6) this.onEvent('stand'); }
      p.x = d.x; p.z = d.z; if (this.t >= 1) { this.state = 'ride'; this.onEvent('start'); this.onEvent('seated'); }
    } else if (this.state === 'ride') {
      const yaw = d.yaw, stop = this.leave; if (stop && Math.abs(i.gas) > 0.5 && Math.abs(d.v) > 3) this.leave = false; // changed their mind
      const gas = this.leave ? (d.v > 0.3 ? -1 : d.v < -0.3 ? 1 : 0) : i.gas; d.wantGas = d.v < -0.3 || d.reversing ? Math.max(0, -gas) * 0.6 : Math.max(0, gas);
      d.step(dt, { gas, steer: i.steer, hand: i.hand || (this.leave && Math.abs(d.v) <= 0.3) }); this.gone += Math.abs(d.rolled); this.turned = d.yaw - yaw; p.x = d.x; p.z = d.z;
      if (this.leave && Math.abs(d.v) < 0.35) { d.v = d.side = 0; this.leave = false; this.state = 'off'; this.t = 1; this.onEvent('stop'); if (car) this.onEvent('open'); }
    } else {
      this.t = Math.max(0, was - dt / len); if (car) { this.doors(span(1 - this.t, 0, 0.22) - span(1 - this.t, 0.8, 1)); } else { this.lean = LEAN * span(1 - this.t, 0.3, 0.8); if (was > 0.6 && this.t <= 0.6) this.onEvent('stand'); }
      p.x = d.x; p.z = d.z; if (this.t <= 0) { this.state = 'foot'; if (car) { this.doors(0); this.onEvent('shut'); } this.park(); this.release(p); this.onEvent('left'); }
    }
    this.draw(dt);
  }
  /** Is there a wall or a house between the vehicle and this spot? */
  private walled(q: { x: number; z: number }) { const d = this.drive!, n = Math.ceil(Math.hypot(q.x - d.x, q.z - d.z) / 0.12); for (let i = 1; i <= n; i++) if (this.col.blocks(d.x + ((q.x - d.x) * i) / n, d.z + ((q.z - d.z) * i) / n, 0.04)) return true; return false; }
  /** Stand the player next to it, on whichever side there is room. */
  private release(p: { x: number; z: number }) {
    let best = 1e9; const d = this.drive!, y = floorAt(d.x, d.z);
    for (const side of [1, -1]) { const q = this.door(side), w = { ...q }; this.col.resolve(w, 0.32); const u = { ...w }; this.col.resolve(u, 0.31); const off = Math.hypot(w.x - q.x, w.z - q.z) + (Math.hypot(u.x - w.x, u.z - w.z) > 0.03 ? 3 : 0) + (Math.abs(floorAt(w.x, w.z) - y) > 0.5 ? 3 : 0) + (this.walled(w) ? 9 : 0) + (side < 0 ? 0.35 : 0); if (off < best) { best = off; p.x = w.x; p.z = w.z; } }
    // no room at either door: the nearest free ground round it that no wall cuts off
    if (best > 0.8) for (let k = 1; k < 9; k++) for (let i = 0; i < 16; i++) {
      const a = d.yaw + (i * Math.PI) / 8, r = 0.8 + k * 0.4, q = { x: d.x + Math.cos(a) * r, z: d.z - Math.sin(a) * r }, w = { ...q }; this.col.resolve(w, 0.32); const off = 0.5 + k * 0.1;
      if (off < best && Math.hypot(w.x - q.x, w.z - q.z) < 0.02 && Math.abs(floorAt(q.x, q.z) - y) < 0.5 && !this.walled(q)) { best = off; p.x = q.x; p.z = q.z; }
    }
  }
  /** Brake and reversing lamps from what it does; an indicator blinks by itself in a slow turn. Everything is off when nobody is on it. */
  private lights(dt: number) {
    const m = this.model!, d = this.drive!, on = this.state === 'ride' ? 1 : 0, want = on && Math.abs(d.v) > 0.5 && Math.abs(d.v) < 11 && Math.abs(d.steer) > 0.2 ? Math.sign(d.steer) : 0;
    if (want) { this.turnLamp = want; this.turnFor = 0.7; } else this.turnFor -= dt; if (this.turnFor <= 0 || !on) this.turnLamp = 0;
    this.blink = this.turnLamp ? this.blink + dt : 0; const lit = this.blink % 0.72 < 0.38 ? 1 : 0;
    m.lamps({ head: on, brake: on && d.braking ? 1 : 0, reverse: on && d.reversing ? 1 : 0, left: this.turnLamp > 0 ? lit : 0, right: this.turnLamp < 0 ? lit : 0 }); if (!on) m.mat.look.lamps.value.y = 0;
  }
  private turnLamp = 0; private turnFor = 0; private blink = 0;
  private draw(dt: number) {
    this.lights(dt);
    const m = this.model!, d = this.drive!, b = BUILD[this.id!]!, bike = d.spec.kind === 'bike'; m.root.position.set(d.x, d.y, d.z); m.root.rotation.y = d.yaw;
    m.tilt.rotation.set(d.pitch, 0, d.roll + (bike ? this.lean : 0), 'YXZ'); const f = this.shapes.get(this.id!)?.built.fork; if (f) m.dip(this.spring(dt, f.travel)); if (!this.riding && bike) d.steer = this.lean / LEAN * 0.35; m.stand(this.leg()); const c = this.pedals(); if (c && this.riding && d.wantGas > 0 && !d.braking && d.rolled > 0) this.crank += d.rolled / (b.radius[1] * c.gear); m.pose(d.steer, d.rolled, b.ratio, d.v, c && this.crank);
  }
  /** Travel of a sprung front fork: it sinks a little under the rider, dives under the brake and swallows kerbs and rough ground. */
  private dive = { x: 0, v: 0, step: 0, was: 0 };
  private spring(dt: number, max: number) {
    const s = this.dive, d = this.drive!, L = d.spec.wheelbase / 2, on = this.busy && this.state !== 'walk' ? this.t0() : 0; if (dt <= 0) return s.x;
    const rise = floorAt(d.x - Math.sin(d.yaw) * L, d.z - Math.cos(d.yaw) * L) - d.y; s.step += (rise - s.step) * (1 - Math.exp(-dt * 9)); const slow = (s.was - d.v) / dt; s.was = d.v;
    const want = max * 0.2 * on + (d.braking ? Math.min(6, Math.max(0, slow)) * max * 0.09 : 0) + (rise - s.step) * 0.8 + Math.sin(this.gone * 7) * 0.0022 * Math.min(1, Math.abs(d.v) / 4);
    for (let left = Math.min(dt, 0.1); left > 1e-6; left -= 1 / 120) { const h = Math.min(left, 1 / 120); s.v += ((want - s.x) * 420 - s.v * 24) * h; s.x += s.v * h; if (s.x < 0 || s.x > max) { s.x = Math.min(max, Math.max(0, s.x)); s.v = 0; } } return s.x;
  }
  /** How far the cranks of a bicycle have turned: with the road while the legs push, not while it coasts or stands. */
  private crank = 0; private tread?: Seat; private treads?: Seat;
  private pedals() { return this.id ? this.shapes.get(this.id)?.built.crank : undefined; }
  /** The rider's seat, with the feet on the pedals of a bicycle. */
  private feet(): Seat {
    const s = BUILD[this.id!]!.seat, c = this.pedals(); if (!c) return s; if (this.treads !== s) { this.treads = s; this.tread = undefined; } return this.tread = tread(s, c, this.crank, this.tread);
  }
  /** The side stand folds once the bike is upright, and is down before it leans over again. */
  private leg() { return this.state === 'on' ? 1 - span(this.t, 0.78, 1) : this.state === 'ride' ? 0 : this.state === 'off' ? span(1 - this.t, 0.02, 0.32) : 1; }
  /** What the rider's body should be doing. */
  seat(): Motion['seat'] {
    const s = this.model && this.id ? this.shapes.get(this.id)!.built.steer : undefined, d = this.drive; if (!d || !this.id || this.state === 'foot' || this.state === 'walk') return null; const b = BUILD[this.id]!;
    if (s) { this.at = s.at; this.axis = s.axis; } return { kind: d.spec.kind, seat: this.feet(), t: this.t0(), steer: d.steer * b.ratio, axisAt: this.at, axis: this.axis, speed: d.v };
  }
  private t0() { return this.state === 'ride' ? 1 : this.t; }
  setQuality() { this.rich = this.ctx.quality.id !== 'low'; }
}
