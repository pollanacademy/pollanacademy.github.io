/** Going into the school and out again. The rest of the game asks the homes about rooms, so the school is answered for among them. */
import * as THREE from 'three';
import type { Collider } from '../core/collide.ts';
import { ISLAND } from '../core/config.ts';
import { INDOORS } from '../core/town.ts';
import type { Prompt, Quality } from '../core/types.ts';
import { HOMES, type Home } from '../home/home.ts';
import { Homes, type Host, type Paints } from '../home/index.ts';
import { ACADEMY_DOORS } from './academy.ts';
import { ROOM, roomColliders, SchoolRoom } from './schoolroom.ts';

/** Where the rooms stand, far from everything, as the homes do. */
export const SCHOOL_AT = { x: INDOORS + 100, z: -200 };
const NEAR = 1.3, FADE = 0.26, tierOf = (q: Quality) => (q.id === 'low' ? 0 : q.id === 'medium' ? 1 : 2);
/** The rooms as the game knows a room: only its name and size are asked for. */
const ROOMS: Home = { ...HOMES[0], id: 'school', vi: 'Pollan Academy', en: 'Pollan Academy', price: 0, need: 0, building: '', w: ROOM.size.w, d: ROOM.size.d, h: ROOM.size.h, floor: 0, openings: [], fixed: [], bays: [] };

class Visit {
  private host: Host; private paints: Paints; private room: SchoolRoom | null = null; private tier = -1; private busy = false; private veil = document.createElement('div'); private alpha = 0; private act: (() => void | Promise<void>) | null = null; private hold = 0;
  private hidden: THREE.Object3D[] = []; private solid: Collider[] = []; private was: { env: THREE.Texture | null; k: number } | null = null; private door = ACADEMY_DOORS.front;
  constructor(host: Host, paints: Paints) { this.host = host; this.paints = paints; this.veil.style.cssText = 'position:fixed;inset:0;background:#0b0a08;opacity:0;pointer-events:none'; const ui = document.getElementById('ui'); ui?.parentElement?.insertBefore(this.veil, ui); }
  get open() { return !!this.was; }
  get fading() { return this.busy || !!this.act || this.hold > 0 || this.alpha > 0.4; }
  /** On the step before the door one went in by, looking away from it. */
  get street() { return { x: this.door.x, z: this.door.z, r: NEAR, yaw: this.door.yaw + Math.PI }; }
  prompt(x: number, z: number): Prompt {
    if (this.act || this.busy) return null; if (this.open) return Math.hypot(x - SCHOOL_AT.x - ROOM.leave.x, z - SCHOOL_AT.z - ROOM.leave.z) < 0.95 ? { kind: 'leaveHome' } : null;
    if (!ISLAND.on || this.host.ride?.busy) return null; for (const d of [ACADEMY_DOORS.front, ACADEMY_DOORS.side]) if (Math.hypot(x - d.x, z - d.z) < NEAR) { this.door = d; return { kind: 'school' }; } return null;
  }
  fade(act: () => void | Promise<void>) { if (!this.act && !this.busy) { this.act = act; this.hold = 0; } }
  update(dt: number) {
    if (this.act) { this.alpha = Math.min(1, this.alpha + dt / FADE); if (this.alpha >= 1 && ++this.hold > 2) { const a = this.act; this.act = null; this.busy = true; this.hold = 3; void Promise.resolve(a()).catch(e => console.error(e)).then(() => { this.busy = false; }); } }
    else if (this.busy) { /* the rooms are being built behind the dark picture */ } else if (this.hold > 0) this.hold--; else if (this.alpha > 0) this.alpha = Math.max(0, this.alpha - dt / (FADE * 1.6));
    const o = this.alpha.toFixed(3); if (this.veil.style.opacity !== o) this.veil.style.opacity = o;
    if (this.open && !this.busy && this.tier !== tierOf(this.host.ctx.quality)) { this.busy = true; void this.build().then(() => this.shine()).catch(e => console.error(e)).then(() => { this.busy = false; }); }
  }
  private async build() {
    const { ctx } = this.host, tier = tierOf(ctx.quality), next = new SchoolRoom(); await next.build(this.paints, tier, ctx.renderer.capabilities.getMaxAnisotropy()); this.room?.dispose(); this.room = next; this.tier = tier; next.group.name = 'home'; next.group.position.set(SCHOOL_AT.x, 0, SCHOOL_AT.z); ctx.scene.add(next.group);
  }
  async enter() {
    await this.build(); const { ctx, player, col } = this.host, { scene } = ctx, e = ROOM.enter; this.was = { env: scene.environment, k: scene.environmentIntensity };
    this.solid = roomColliders(SCHOOL_AT.x, SCHOOL_AT.z); col.loose.push(...this.solid); col.tall = this.solid.filter(q => q.t === 'b' && (Math.max(q.hx, q.hz) > 1.15 || q.hz === 0.08)); // what a view cannot pass: walls and the bookshelf
    player.place(SCHOOL_AT.x + e.x, SCHOOL_AT.z + e.z, e.yaw); player.pitch = -0.1; this.shine(); this.host.cut(); this.host.save();
  }
  /** Everything but these rooms goes out of sight, then they are lit. */
  private shine() {
    const { ctx, env } = this.host, body = this.host.body(), r = this.room!, { w, d } = ROOM.size;
    if (!this.hidden.length) for (const c of ctx.scene.children) { if (c === r.group || c === body || c === ctx.camera || (c as THREE.Light).isLight || !c.visible) continue; if (c.name === 'environment') { for (const q of c.children) if (q.visible && q.name !== 'sky' && !(q as THREE.Light).isLight) { q.visible = false; this.hidden.push(q); } } else if (c.children.length > 0 || (c as THREE.Mesh).isMesh || (c as THREE.Points).isPoints) { c.visible = false; this.hidden.push(c); } }
    env.indoors?.({ x: SCHOOL_AT.x, z: SCHOOL_AT.z - d / 2, half: Math.hypot(w, d) / 2 + 0.7, exposure: 1.85 }); const seen = body?.visible; if (body) body.visible = false; r.shine(ctx, env); if (body) body.visible = !!seen;
  }
  leave() {
    if (!this.was) return; const { ctx, player, env, col } = this.host, d = this.street; ctx.scene.environment = this.was.env; ctx.scene.environmentIntensity = this.was.k; env.indoors?.(null); this.was = null;
    for (const s of this.solid) { const i = col.loose.indexOf(s); if (i >= 0) col.loose.splice(i, 1); } this.solid = []; col.tall = []; for (const c of this.hidden) c.visible = true; this.hidden = []; this.room?.dispose(); this.room = null; this.tier = -1;
    player.place(d.x, d.z, d.yaw); player.pitch = 0; this.host.cut(); this.host.save();
  }
}

/** The homes, and the school beside them. */
export class Rooms extends Homes {
  readonly school: Visit; private at: Host;
  constructor(host: Host, paints: Paints) { super(host, paints); this.at = host; this.school = new Visit(host, paints); }
  override get inside(): Home | null { return this.school?.open ? ROOMS : super.inside; }
  override get fading() { return super.fading || this.school.fading; }
  override get street() { return this.school.open ? this.school.street : super.street; }
  override prompt(x: number, z: number): Prompt { const p = this.school.prompt(x, z); return p || this.school.open || this.school.fading ? p : super.prompt(x, z); }
  override use(p: NonNullable<Prompt>): boolean {
    if (p.kind === 'school') { this.at.play('doorOpen'); this.school.fade(() => this.school.enter()); return true; }
    if (p.kind === 'leaveHome' && this.school.open) { this.at.play('doorOpen'); this.school.fade(() => this.school.leave()); return true; }
    return super.use(p);
  }
  override update(dt: number) { super.update(dt); this.school.update(dt); }
  override leave() { if (this.school.open) this.school.leave(); else super.leave(); }
}
