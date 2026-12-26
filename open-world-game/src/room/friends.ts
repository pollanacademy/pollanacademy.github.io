/** Friends of the same room, in the world: body with clothes and gestures, what they ride with its lamps, and the name above. Nobody bumps into them, and nothing here touches the player. */
import { swimming } from '../core/swim.ts';
import * as THREE from 'three';
import { floorAt } from '../core/ground.ts';
import type { Ctx } from '../core/types.ts';
import { MOVING } from '../env/sun.ts';
import { coarse, makeParked } from '../life/parked.ts';
import { pillion } from '../life/passenger.ts';
import { BENCH, Human } from '../people/human.ts';
import { DEFAULT_LOOK, stature } from '../people/look.ts';
import type { Look, Motion } from '../people/types.ts';
import { BUILD } from '../vehicles/catalog.ts';
import { groupOf, paintOf, VEHICLES } from '../vehicles/garage.ts';
import { Model, shape, tread, type Shape } from '../vehicles/model.ts';
import type { Seat, VehicleId } from '../vehicles/types.ts';
import { SEATS, type Pose } from './proto.ts';
import type { Mate, Room } from './room.ts';
import { SEEN } from './track.ts';

/** Shown up to here, metres; bodies and vehicles are drawn plainly beyond the second. Names fade out between the last two. */
const PLAIN = 26, NAME = [55, 75];
const LEAN = 0.13, clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const HOT = new THREE.Vector3(), SPOT = new THREE.Vector3();

/** Plain vehicles, one shape for each kind, shared by whoever rides one. */
const plain = new Map<VehicleId, Shape>();
function plainShape(id: VehicleId): Shape {
  let s = plain.get(id); if (s) return s; const o = shape(makeParked(id, 0.45)), c = (g: THREE.BufferGeometry) => { const q = coarse(g, 0.045); g.dispose(); return q; };
  s = { ...o, body: c(o.body), glass: c(o.glass), steer: o.steer && c(o.steer), stand: o.stand && c(o.stand), doors: o.doors.map(([d, g]) => [c(d), c(g)]), wheel: o.wheel.map(c), decals: [] }; plain.set(id, s); return s;
}
let soft: THREE.MeshBasicMaterial | null = null, disc: THREE.BufferGeometry | null = null;
/** The dark under the feet. */
function shade(): THREE.Mesh {
  if (!soft) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!, r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgb(0 0 0 / .5)'); r.addColorStop(1, 'rgb(0 0 0 / 0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); soft = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 }); disc = new THREE.PlaneGeometry(0.85, 0.85).rotateX(-Math.PI / 2); }
  const m = new THREE.Mesh(disc!, soft); m.renderOrder = 1; return m;
}

interface Bike { id: VehicleId; paint: string; /** the number it wears, only on the fine one */ plate: string | null; model: Model; fine: boolean; stand: number; lean: number; crank: number; x: number; z: number; yaw: number }
/** What somebody may ride along on. */
export interface Under { tilt: THREE.Object3D; id: VehicleId; v: number }
/** One friend. */
export class Friend {
  readonly mate: Mate; /** what they sit in or on, or left standing */ bike: Bike | null = null; shown = false; pose: Pose;
  /** just above the head, in the world */ readonly head = new THREE.Vector3();
  private bodies: (Human | null)[] = [null, null]; private worn: Look | null = null; private dark = shade(); private motion: Motion = { speed: 0, side: 0, air: null, seat: null, helmet: false, hold: null, emote: null };
  private sat = 0; private cuts = -1; private seat: Motion['seat'] = null; private feet?: Seat; private feetOf: Seat | null = null; private ctx: Ctx; private skip = 0; private owed = 0;
  constructor(mate: Mate, ctx: Ctx) { this.mate = mate; this.ctx = ctx; this.pose = mate.track.pose; mate.track.ground = floorAt; ctx.scene.add(this.dark); this.dark.visible = false; }
  /** What casts a moving shadow. */ get moving() { return this.shown ? (this.pose.kind === 2 ? this.bike?.model.root : this.bodies.find(b => b?.root.visible)?.root) ?? null : null; }
  /** Riding something now that has room for one more. */ get under(): Under | null { const b = this.bike; return b && this.shown && this.pose.kind === 2 ? { tilt: b.model.tilt, id: b.id, v: this.pose.v } : null; }
  private person(near: boolean): Human {
    const i = near ? 0 : 1, l = this.mate.look ?? DEFAULT_LOOK, q = this.ctx.quality.id; if (this.worn !== l) { this.worn = l; for (const b of this.bodies) b?.setLook(l); }
    const b = this.bodies[i] ??= new Human(l, near ? (q === 'low' ? 0.25 : q === 'medium' ? 0.5 : 0.65) : 0.25), o = this.bodies[1 - i]; b.root.visible = true; if (o) o.root.visible = false; return b;
  }
  private ride(p: Pose, fine: boolean, build: (id: VehicleId, paint: string) => Model): Bike {
    const b = this.bike, id = p.id!, c = paintOf(id, p.paint) ?? VEHICLES[id].paints[0]; if (b && b.id === id && b.fine === fine) { if (b.paint !== p.paint) { b.paint = p.paint; b.model.paint(c.body, c.accent); } return b; }
    const B = BUILD[id]!; for (const h of this.bodies) h?.root.removeFromParent(); b?.model.dispose(); const model = fine ? build(id, p.paint) : new Model(plainShape(id), B.wheels, B.radius, false); if (!fine) model.paint(c.body, c.accent); this.ctx.scene.add(model.root);
    return this.bike = { id, paint: p.paint, plate: null, model, fine, stand: 0, lean: 0, crank: b?.crank ?? 0, x: p.x, z: p.z, yaw: p.yaw };
  }

  /** @param fine what they ride may be drawn as fine as the player's own @param under what a passenger sits on */
  update(now: number, dt: number, fine: boolean, build: (id: VehicleId, paint: string) => Model, under: Under | null, hide: boolean): void {
    const p = this.mate.track.step(now, dt), c = this.ctx.camera.position, d = Math.hypot(p.x - c.x, p.z - c.z), B = this.bike, quiet = this.mate.track.quiet(now); this.pose = p;
    const on = this.shown = !hide && !this.mate.cut && p.kind > 0 && d < SEEN && (this.mate.link?.open ? quiet < 8 : this.mate.row.here || quiet < 25); if (B) B.model.root.visible = !hide && !this.mate.cut && Math.hypot(B.x - c.x, B.z - c.z) < SEEN;
    if (!on) { this.dark.visible = false; for (const h of this.bodies) if (h) h.root.visible = false; if (B && !hide) this.rest(dt); return; }
    const cut = this.cuts !== this.mate.track.cuts; this.cuts = this.mate.track.cuts; const m = this.motion, h = this.person(d < PLAIN), scene = this.ctx.scene;
    this.owed += dt; this.skip = d > 45 ? (this.skip + 1) % 2 : 0; const idle = !!this.skip && !cut, step = this.owed; if (!idle) this.owed = 0; // far off, the body moves in every other picture
    m.emote = this.mate.muted ? null : p.emote; m.hold = p.hold;
    if (p.kind !== 1) { m.swim = null; m.snorkel = false; }
    if (p.kind === 2 && p.id && BUILD[p.id]) {
      const b = this.ride(p, fine, build), g = BUILD[p.id]!; if (b.fine && this.mate.plate && b.plate !== this.mate.plate) b.model.number(b.plate = this.mate.plate); const s = b.model, was = Math.hypot(p.x - b.x, p.z - b.z), rolled = cut || was > 6 ? 0 : was * Math.sign(p.v || 1); b.x = p.x; b.z = p.z; b.yaw = p.yaw; b.stand = Math.max(0, b.stand - dt * 3); b.lean *= Math.exp(-dt * 8);
      s.root.position.set(p.x, p.y, p.z); s.root.rotation.y = p.yaw; s.tilt.rotation.set(p.pitch, 0, p.roll + b.lean, 'YXZ'); s.stand(b.stand); s.lamps({ head: p.head ? 1 : 0, brake: p.brake ? 1 : 0, reverse: p.reverse ? 1 : 0, left: p.left ? 1 : 0, right: p.right ? 1 : 0 }); if (!p.head) s.mat.look.lamps.value.y = 0;
      const built = plainShape(p.id).built, k = built.crank; if (k && p.v > 0.3 && !p.brake) b.crank += rolled / (g.radius[1] * k.gear); s.pose(p.steer, rolled, g.ratio, p.v, k && b.crank);
      this.sat = cut ? 1 : Math.min(1, (Math.abs(p.v) > 1 ? Math.max(0.6, this.sat) : this.sat) + dt); if (this.feetOf !== g.seat) { this.feetOf = g.seat; this.feet = undefined; } const seat = k ? (this.feet = tread(g.seat, k, b.crank, this.feet)) : g.seat;
      this.sit(VEHICLES[p.id].kind, seat, p.steer * g.ratio, p.v, p.id); if (built.steer) { this.seat!.axisAt = built.steer.at; this.seat!.axis = built.steer.axis; } this.hang(h, s.tilt); this.dark.visible = false;
    } else if (p.kind === 3) {
      this.sat = 1; this.dark.visible = false; if (under && BUILD[under.id]) { this.sit(VEHICLES[under.id].kind, beside(under.id), 0, under.v, under.id); this.hang(h, under.tilt); } else h.root.visible = this.shown = false; if (B) this.rest(dt);
    } else {
      this.sat = 0; m.speed = p.v; m.side = p.side; m.air = p.air; m.swim = p.sits ? null : swimming(p.x, p.y, p.z); m.snorkel = m.swim === 'under'; m.helmet = false; m.seat = p.sits ? { kind: 'bench', seat: BENCH, t: 1, steer: 0, axisAt: [0, 0, 0], axis: [0, 1, 0], speed: 0 } : null;
      if (h.root.parent !== scene) scene.add(h.root); h.root.position.set(p.x, p.y, p.z); h.root.rotation.set(0, p.yaw, 0); const f = p.sits ? 0.375 : 0, x = p.x - Math.sin(p.yaw) * f, z = p.z - Math.cos(p.yaw) * f; this.dark.visible = d < 40 && p.air === null && !m.swim; this.dark.position.set(x, floorAt(x, z) + 0.012, z);
      if (B) this.rest(dt);
    }
    if (!idle) h.update(step, m);
    const q = m.seat, s = q?.kind === 'bench' ? null : q?.seat.hip; h.root.updateWorldMatrix(true, false); this.head.set(s?.[0] ?? 0, (q ? (s ? s[1] + 0.95 : 1.36) : 1.8 * stature(h.look)) + 0.14, s ? s[2] - 0.1 : 0).applyMatrix4(h.root.matrixWorld);
  }
  private sit(kind: 'bike' | 'car', seat: Seat, steer: number, v: number, id: VehicleId) { const m = this.motion, s = this.seat?.kind === kind ? this.seat : (this.seat = { kind, seat, t: 1, steer: 0, axisAt: [0, 0, 0], axis: [0, 1, 0], speed: 0 }); s.seat = seat; s.t = this.sat; s.steer = steer; s.speed = v; m.seat = s; m.speed = m.side = 0; m.air = m.hold = m.emote = null; m.helmet = kind === 'bike' && this.sat > 0.35 && groupOf(id) !== 'bicycle'; }
  private hang(h: Human, tilt: THREE.Object3D) { if (h.root.parent !== tilt) { tilt.add(h.root); h.root.position.set(0, 0, 0); h.root.rotation.set(0, 0, 0); } }
  /** Left standing where they got off. */
  private rest(dt: number) {
    const b = this.bike!, s = b.model, two = VEHICLES[b.id].kind === 'bike'; for (const h of this.bodies) if (h?.root.parent === s.tilt) h.root.removeFromParent();
    b.stand = Math.min(1, b.stand + dt * 3); if (two) b.lean += (LEAN - b.lean) * (1 - Math.exp(-dt * 6)); s.root.position.set(b.x, floorAt(b.x, b.z), b.z); s.root.rotation.y = b.yaw; s.tilt.rotation.set(0, 0, b.lean, 'YXZ'); s.stand(b.stand); s.lamps({ head: 0, brake: 0, reverse: 0, left: 0, right: 0 }); s.mat.look.lamps.value.y = 0; s.pose(two ? 0.35 : 0, 0, BUILD[b.id]!.ratio);
  }
  dispose() { for (const h of this.bodies) h?.dispose(); this.bike?.model.dispose(); this.bike = null; this.dark.removeFromParent(); }
}
/** The second seat: behind on two wheels, in front on the right on four. */
/** Is there room for one more? */
export const seats = (id: VehicleId) => groupOf(id) !== 'bicycle' && !!BUILD[id];
export function beside(id: VehicleId): Seat {
  const b = BUILD[id]!; if (VEHICLES[id].kind === 'bike') return pillion(b); const s = b.seat, x = Math.abs(s.hip[0]), y = s.hip[1] + 0.14, z = s.hip[2] - 0.34;
  return { hip: [x, s.hip[1], s.hip[2]], hands: [[x + 0.13, y, z], [x - 0.13, y, z]], feet: s.feet.map(f => [f[0] + 2 * x, f[1], f[2]]) as Seat['feet'], lean: s.lean, door: [Math.abs(s.door[0]), s.door[1], s.door[2]] };
}

/** All of them, with their names. */
export class Friends {
  readonly list = new Map<number, Friend>(); private ctx: Ctx; private room: Room; private build: (id: VehicleId, paint: string) => Model; private tags = document.createElement('div'); private tag = new Map<number, HTMLElement>(); private horns = new Map<number, boolean>(); private said = new Map<number, number>();
  onHonk: (id: VehicleId, x: number, z: number) => void = () => {}; phrase: (i: number) => string = () => '';
  constructor(ctx: Ctx, room: Room, build: (id: VehicleId, paint: string) => Model) { this.ctx = ctx; this.room = room; this.build = build; this.tags.className = 'rm-tags'; this.tags.setAttribute('aria-hidden', 'true'); document.body.append(this.tags); for (let s = 1; s <= SEATS; s++) MOVING.add(() => this.list.get(s)?.moving); }
  private left(s: number, f: Friend) { this.list.delete(s); f.dispose(); this.tag.get(s)?.remove(); this.tag.delete(s); this.horns.delete(s); this.said.delete(s); }

  /** @param own what the player drives, for a friend who rides along @param hide indoors, or no game on screen */
  update(now: number, dt: number, own: Under | null, hide: boolean): void {
    this.hide = hide; this.now = now;
    const { room, list, ctx } = this, c = ctx.camera.position; for (const [s, f] of list) if (room.mates.get(s) !== f.mate) this.left(s, f);
    for (const [s, m] of room.mates) if (!list.has(s)) list.set(s, new Friend(m, ctx)); if (!list.size) return;
    // the nearest few get the full drawing of what they drive
    const q = ctx.quality, most = q.id === 'low' || q.beat ? 1 : q.id === 'medium' ? 2 : 3, near = [...list.values()].filter(f => f.pose.kind === 2).map(f => ({ f, d: Math.hypot(f.pose.x - c.x, f.pose.z - c.z) - (f.bike?.fine ? 3 : 0) })).filter(o => o.d < 16).sort((a, b) => a.d - b.d).slice(0, most).map(o => o.f);
    // drivers first, then who sits with them
    for (const later of [false, true]) for (const f of list.values()) { const p = f.mate.track.pose; if ((p.kind === 3) !== later) continue; f.update(now, dt, p.kind === 2 ? near.includes(f) : !!f.bike?.fine, this.build, !later ? null : p.with === room.told?.seat ? own : list.get(p.with)?.under ?? null, hide); }
    for (const [s, f] of list) { const h = f.shown && f.pose.horn && !f.mate.muted; if (h && !this.horns.get(s) && f.pose.id) this.onHonk(f.pose.id, f.pose.x, f.pose.z); this.horns.set(s, h); }
  }
  private hide = true; private now = 0;
  /** Names, once the camera stands. */
  names() { const was = this.speaks, top = this.over; this.speaks = this.over = false; for (const [s, f] of this.list) this.name(s, f, this.now, this.hide); if (was !== this.speaks) document.body.classList.toggle('rm-said', this.speaks); if (top !== this.over) document.body.classList.toggle('rm-over', this.over); }
  /** somebody says something; a name stands where a phone shows the street */ private speaks = false; private over = false;
  private name(s: number, f: Friend, now: number, hide: boolean) {
    let e = this.tag.get(s); if (!e) { e = document.createElement('div'); e.className = 'rm-tag'; e.append(document.createElement('p'), document.createElement('b')); this.tag.set(s, e); this.tags.append(e); }
    const say = e.firstChild as HTMLElement, name = e.lastChild as HTMLElement, n = f.mate.row.name; if (name.textContent !== n) name.textContent = n; const q = f.mate.said, on = q && now - q.at < 5.5 ? q.at : -1; if (this.said.get(s) !== on) { this.said.set(s, on); say.textContent = on < 0 ? '' : this.phrase(q!.i); }
    const c = this.ctx.camera, d = SPOT.copy(f.head).sub(c.position).length(), v = HOT.copy(f.head).project(c), seen = !hide && f.shown && v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.15, o = seen ? clamp((NAME[1] - d) / (NAME[1] - NAME[0]), 0, 1) : 0;
    e.style.opacity = o.toFixed(2); if (o > 0.3) { if (on >= 0) this.speaks = true; if (Math.abs(v.x) < 0.7 && v.y > 0.1 && v.y < 0.6) this.over = true; } if (o > 0) e.style.transform = `translate(${((v.x + 1) / 2 * innerWidth).toFixed(1)}px, ${((1 - v.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%, -100%) scale(${clamp(1.08 - d * 0.008, 0.72, 1).toFixed(3)})`;
  }
}
