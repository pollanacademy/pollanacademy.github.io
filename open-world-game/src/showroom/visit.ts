/** In and out of the showroom: one walks through the open doors, the picture dips to dark for a moment, and the hall stands around one. */
import * as THREE from 'three';
import { uNight } from '../env/air.ts';
import type { Collider } from '../core/collide.ts';
import { KERB, SHOWROOM } from '../core/town.ts';
import type { Prompt } from '../core/types.ts';
import type { Host } from '../home/index.ts';
import { Hall, HALL, tierOf } from './index.ts';
import { draw, pictureOf } from './pictures.ts';
import { BUILD } from '../vehicles/catalog.ts';
import { Model, shape } from '../vehicles/model.ts';
import { VEHICLES } from '../vehicles/garage.ts';
import type { VehicleId } from '../vehicles/types.ts';
import { ENTRY, SPOTS, solids, throughDoor } from './floor.ts';

const FADE = 0.24;
/** On the step in front of the doors, facing the road. */
export const DOORSTEP = { x: SHOWROOM.x + 0.9, z: SHOWROOM.z, yaw: -Math.PI / 2 };

export class Visit {
  hall: Hall | null = null; private host: Host; private making: Promise<void> | null = null; private veil = document.createElement('div');
  private open: { env: THREE.Texture | null; k: number; suns: [THREE.Light, number][] } | null = null; private hidden: THREE.Object3D[] = []; private solid: Collider[] = []; private alpha = 0; private act: (() => void) | null = null; private hold = 0; private free = true; private tier = -1;
  private lent: [number, number, number] | null = null;
  /** Called once the hall is around the player, and again when it is gone. */ onChange?: (inside: boolean) => void;
  constructor(host: Host) { this.host = host; this.veil.style.cssText = 'position:fixed;inset:0;background:#08080a;opacity:0;pointer-events:none'; const ui = document.getElementById('ui'); ui?.parentElement?.insertBefore(this.veil, ui); }
  get inside() { return !!this.open; }
  get fading() { return !!this.act || this.hold > 0 || this.alpha > 0.5; }
  /** Where the town should think the player is, and where a saved game goes on. */
  get street() { return this.open && DOORSTEP; }
  prompt(x: number, z: number): Prompt { if (!this.open || this.act) return null; for (const k of ['dealer', 'garage'] as const) { const s = SPOTS[k]; if (Math.hypot(x - HALL.x - s.x, z - HALL.z - s.z) < s.r) return { kind: k }; } return null; }

  /** Get the hall ready while somebody walks up to it; it takes about a second in small steps. */
  private prepare() { const t = tierOf(this.host.ctx.quality); if (this.hall && this.tier === t) return this.making; this.hall?.dispose(); this.tier = t; const h = this.hall = new Hall(this.host.ctx, this.host.env); this.making = h.build().then(() => { if (this.hall === h) this.making = null; }); return this.making; }
  /** Every frame. `walking`: the player is on foot and free to go. */
  update(dt: number, walking: boolean) {
    const p = this.host.player.pos;
    if (this.act) { this.alpha = Math.min(1, this.alpha + dt / FADE); if (this.alpha >= 1 && !this.making && ++this.hold > 2) { const a = this.act; this.act = null; a(); this.hold = 3; } }
    else if (this.hold > 0) this.hold--; else if (this.alpha > 0) this.alpha = Math.max(0, this.alpha - dt / (FADE * 1.6));
    const o = this.alpha.toFixed(3); if (this.veil.style.opacity !== o) this.veil.style.opacity = o; if (this.open) this.hall!.under(2, p.x - HALL.x, p.z - HALL.z, this.host.player.body, 0.16, 0.13, this.host.body()?.visible ? 0.75 : 0); if (!walking || this.act) return;
    if (this.open) { const out = throughDoor(p.x - HALL.x, p.z - HALL.z); if (out && this.free) this.fade(() => this.leave()); else if (!out) this.free = true; if (this.tier !== tierOf(this.host.ctx.quality)) this.fade(() => this.again()); return; }
    const dx = p.x - SHOWROOM.x, dz = Math.abs(p.z - SHOWROOM.z); if (dx < 16 && dx > -10 && dz < 14) void this.prepare();
    const by = dx < 55 && dx > -45 && dz < 55; if (by) this.window(); if (this.front) this.front.root.visible = by;
    // the entrance, and the bay of the workshop
    const at = dx < -0.25 && dx > -SHOWROOM.d && dz < SHOWROOM.w / 2 - 0.3; if (at && this.free) { void this.prepare(); this.fade(() => this.enter()); } else if (!at) this.free = true;
  }
  /** What one sees from the street: one car behind the glass. */
  private front?: Model;
  private window() { if (this.front) return; const id: VehicleId = 'huracan', b = BUILD[id], q = SHOWROOM.display.large; if (!b) return; const m = this.front = new Model(shape(b.make([0.12, 0.2, 0.3][tierOf(this.host.ctx.quality)])), b.wheels, b.radius, false), p = VEHICLES[id].paints[0]; m.paint(p.body, p.accent); m.lamps({ head: 1, brake: 0 }); m.root.position.set(q.x, KERB + 0.015, q.z); m.root.rotation.y = q.yaw; this.host.ctx.scene.add(m.root); }
  /** For the row in the shop; there is light to draw them by once one is in the hall. */
  picture(id: VehicleId): string | null { return pictureOf(id) ?? (this.open && this.alpha === 0 && this.hall?.probe && BUILD[id] ? draw(this.host.ctx.renderer, this.hall.probe.texture, id) : null); }
  private fade(act: () => void) { this.act = act; this.hold = 0; }
  private again() { const p = this.host.player, at = [p.pos.x, p.pos.z, p.yaw] as const; void this.prepare(); this.fade(() => { this.shine(); p.place(...at); }); }
  /** The shop was opened from somewhere else: show the hall as soon as it stands, and go back afterwards. */
  borrow(on: boolean) { const p = this.host.player; if (on) { if (!this.open && !this.lent) { this.lent = [p.pos.x, p.pos.z, p.yaw]; void this.prepare(); this.fade(() => { if (this.lent) this.enter(); }); } } else if (this.lent) { const at = this.lent; this.lent = null; if (this.open) { this.leave(); p.place(...at); } } }
  /** Out to the vehicle that was just taken out. */
  out() { if (this.open && !this.act) { this.lent = null; this.fade(() => this.leave()); } }
  enter() {
    if (this.open || !this.hall) return; const { ctx, player } = this.host, { scene } = ctx; this.open = { env: scene.environment, k: scene.environmentIntensity, suns: [] }; this.free = false;
    scene.traverse(o => { const l = o as THREE.Light; if (l.isLight) this.open!.suns.push([l, l.intensity]); }); this.shine(); this.solidify(solids()); player.place(HALL.x + ENTRY.x, HALL.z + ENTRY.z, ENTRY.yaw); player.pitch = -0.04; this.onChange?.(true); this.host.cut(); this.host.save();
  }
  leave() {
    if (!this.open) return; const { ctx, env, player } = this.host, { scene } = ctx; for (const [l, k] of this.open.suns) l.intensity = k; scene.environment = this.open.env; scene.environmentIntensity = this.open.k; this.open = null; this.hall!.away(); env.indoors?.(null);
    for (const c of this.hidden) c.visible = true; this.hidden = []; this.solidify([]); this.free = false; player.place(DOORSTEP.x, DOORSTEP.z, DOORSTEP.yaw); player.pitch = 0; player.pos.y = KERB; this.onChange?.(false); this.host.cut(); this.host.save();
  }
  /** How dark it was when the picture of the street was taken. */ private dark = 0;
  /** The town rests, the hall lights itself. */
  private shine() {
    const { ctx, env } = this.host, { scene, camera } = ctx, h = this.hall!, body = this.host.body(); if (h.street && Math.abs(this.dark - uNight.value) > 0.25) { h.street.dispose(); h.street = undefined; } if (!h.street) this.dark = uNight.value, h.capture(scene, body ? [body] : []);
    for (const c of scene.children) { if (c === h.group || c === camera || c === body || (c as THREE.Light).isLight || !c.visible || (c as THREE.DirectionalLight).target || c.userData.exhibit) continue; if (c.name === 'environment') { for (const e of c.children) if (e.visible && !(e as THREE.Light).isLight) { e.visible = false; this.hidden.push(e); } } else { c.visible = false; this.hidden.push(c); } }
    for (const [l] of this.open!.suns) l.intensity = 0; env.indoors?.({ x: HALL.x, z: HALL.z, half: 16, exposure: 1.12 }); scene.add(h.group); h.light(scene, body ? [body] : []);
  }
  private solidify(c: Collider[]) { const l = this.host.col.loose; this.host.col.tall = c.filter(s => s.top === undefined); for (const s of this.solid) { const i = l.indexOf(s); if (i >= 0) l.splice(i, 1); } this.solid = c; l.push(...c); }
}
