/** Going into a home and out again: the fade, the room, its light, and what is solid in it. */
import * as THREE from 'three';
import type { Collider, Collision } from '../core/collide.ts';
import type { Ctx, EnvironmentModule, GameState, Prompt, Quality, Sfx } from '../core/types.ts';
import type { Player } from '../core/player.ts';
import { BUILDINGS, KERB } from '../core/town.ts';
import { playerLevel } from '../core/levels.ts';
import { BENCH } from '../people/human.ts';
import type { Place } from '../core/bench.ts';
import { HOMES, between, perches, furnishing, buyHome, canBuyHome, entry, homeOf, lives, living, onWall, roomAt, solids, streetDoor, type Home } from './home.ts';
import { Decor, thumb } from './decor.ts';
import { Standing } from './placed.ts';
import { Parked } from './parked.ts';
import { Plates } from './plate.ts';
import { takeOut } from '../vehicles/garage.ts';
import type { Ride } from '../vehicles/ride.ts';
import { Floor } from './tiles.ts';
import { buildRoom, shellMeshes, type RoomMeshes } from './room.ts';

/** What a home needs of the game. */
export interface Host {
  ctx: Ctx; col: Collision; player: Player; env: EnvironmentModule; state(): GameState; /** The player's own figure. */ body(): THREE.Object3D | null;
  play(s: Sfx): void; short(): void; save(): void; screen(s: 'decor' | 'closet'): void; /** After a jump to another place. */ cut(): void;
  /** What there is to sit on. Null: the benches of the town again. */ seats(list: Place[] | null): void; /** The player's vehicle. With it, the others stand outside the home. */ ride?: Ride;
}
/** Materials shared with the town, so nothing new has to be prepared. */
export interface Paints { built: THREE.Material; plant: THREE.Material; glass: THREE.Material; /** The town as seen from a window at x, y, z, in its own place, borrowing its meshes. Leaves its parent when that town is taken down. */ outlook?(x: number, y: number, z: number): THREE.Group }
interface Room { home: Home; tier: number; group: THREE.Group; walls: RoomMeshes; standing: Standing; floor: Floor; env?: THREE.WebGLRenderTarget; view?: THREE.Group }
/** What comes in at the windows while the light of a room is taken: the open sky, cooler and far brighter than a picture of the view shows it. */
function skylight(h: Home) {
  const g = new THREE.Group(); for (const o of h.openings) { const k = { open: 1, louvre: 0.45, vent: 0.35, front: 0, inner: 0 }[o.kind]; if (!k) continue; const q = onWall(h, o.wall, o.a, 0.1), m = new THREE.Mesh(new THREE.PlaneGeometry(o.w, o.h), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.7 * k, 3.15 * k, 3.7 * k), side: THREE.DoubleSide })); m.position.set(q.x, o.y + o.h / 2, q.z); m.rotation.y = q.yaw; g.add(m); } return g;
}
const tierOf = (q: Quality) => (q.id === 'low' ? 0 : q.id === 'medium' ? 1 : 2), FADE = 0.26, SURE = 4;

export class Homes {
  private host: Host; private paints: Paints; private room: Room | null = null; private veil = document.createElement('div');
  private alpha = 0; private act: (() => void) | null = null; private hold = 0; private sure = 0; private hidden: THREE.Object3D[] = [];
  private open: { env: THREE.Texture | null; k: number } | null = null; private solid: Collider[] = [];
  private plates: Plates; private parked?: Parked; private aside = '';
  constructor(host: Host, paints: Paints) {
    this.host = host; this.paints = paints; this.veil.style.cssText = 'position:fixed;inset:0;background:#0b0a08;opacity:0;pointer-events:none'; const ui = document.getElementById('ui'); ui?.parentElement?.insertBefore(this.veil, ui); this.plates = new Plates(host.ctx, paints.built); if (host.ride) this.parked = new Parked(host.ride, host.col.loose);
  }
  /** The home the player is in. */
  get inside(): Home | null { return this.open ? this.room!.home : null; }
  /** Nobody moves while the picture is dark. */
  get fading() { return !!this.act || this.hold > 0 || this.alpha > 0.4; }
  /** Where the town should think the player is: at the street door. */
  get street() { return this.inside && streetDoor(this.inside); }

  prompt(x: number, z: number): Prompt {
    const s = this.host.state(), here = this.inside; if (this.act) return null;
    if (here) {
      const o = roomAt(here), e = entry(here), mine = lives(s.home, here.id); if (Math.hypot(x - o.x - e.x, z - o.z - e.z) < e.r) return { kind: 'leaveHome' };
      if (mine && furnishing(s.home, here.id).some(t => t.id === 'wardrobe' && Math.hypot(x - o.x - t.x + Math.sin(t.yaw) * 0.75, z - o.z - t.z + Math.cos(t.yaw) * 0.75) < 0.6)) return { kind: 'closet' };
      return mine ? { kind: 'decorate' } : { kind: 'buyHome', id: here.id, price: here.price, need: playerLevel(s.town) < here.need ? here.need : 0, level: playerLevel(s.town), canAfford: canBuyHome(s, here.id) === 'ok', sure: this.sure > 0 };
    }
    const v = this.host.ride?.busy ? null : this.parked?.near(x, z);
    for (const h of HOMES) { const d = streetDoor(h); if (Math.hypot(x - d.x, z - d.z) < d.r) return { kind: 'home', id: h.id, price: h.price, owned: lives(s.home, h.id) }; }
    return v ? { kind: 'ride', id: v.id } : null;
  }
  /** True if the prompt was about a home. */
  use(p: NonNullable<Prompt>): boolean {
    const { host } = this;
    if (p.kind === 'home') { host.play('doorOpen'); this.fade(() => this.enter(homeOf(p.id)!)); return true; }
    if (p.kind === 'ride') { const { ride, player } = host, s = host.state(), v = this.parked?.near(player.pos.x, player.pos.z); if (!ride || ride.busy || p.id === ride.id || v?.id !== p.id) return false; takeOut(s.garage, v.id, v.bay); this.watch(0); ride.sync(s.garage); ride.enter(player.pos.x, player.pos.z); host.save(); return true; }
    if (p.kind === 'leaveHome') { host.play('doorOpen'); this.fade(() => this.leave()); return true; }
    if (p.kind === 'decorate') { host.screen('decor'); return true; } if (p.kind === 'closet') { host.screen('closet'); return true; }
    if (p.kind !== 'buyHome') return false;
    const s = host.state(), r = canBuyHome(s, p.id); if (r === 'level') { host.play('denied'); return true; } if (r === 'money') { host.play('denied'); host.short(); return true; }
    if (this.sure <= 0) { this.sure = SURE; host.play('open'); return true; } // a home costs an hour of work, so it is asked twice
    this.sure = 0; if (buyHome(s, p.id) === 'ok') { host.play('clear'); host.save(); } return true;
  }
  private watch(dt: number) { const s = this.host.state(), p = this.host.player.pos; this.parked?.update(dt, s.home, s.garage, p.x, p.z, !this.open); }
  private fade(act: () => void) { if (!this.act) { this.act = act; this.hold = 0; } }
  /** The day starts at home. False without one. */
  wake() { const h = living(this.host.state().home); if (!h || this.open) return false; this.alpha = 1; this.fade(() => this.enter(h)); return true; }
  /** Every frame, also behind menus. */
  update(dt: number) {
    this.sure = Math.max(0, this.sure - dt);
    if (this.act) { this.alpha = Math.min(1, this.alpha + dt / FADE); if (this.alpha >= 1 && ++this.hold > 2) { const a = this.act; this.act = null; a(); this.hold = 3; } }
    else if (this.hold > 0) this.hold--; else if (this.alpha > 0) this.alpha = Math.max(0, this.alpha - dt / (FADE * 1.6));
    const o = this.alpha.toFixed(3); if (this.veil.style.opacity !== o) this.veil.style.opacity = o;
    if (this.open && this.room!.tier !== tierOf(this.host.ctx.quality)) { const h = this.room!.home, d = !!this.decor; this.arrange(false); this.strip(); this.build(h); this.shine(); this.furnish(); this.arrange(d); }
    if (this.open && this.room!.view && !this.room!.view.parent) this.look();
    this.watch(dt); this.plates.update(this.host.state().home, !this.open); this.decor?.update(dt); if (this.open) this.room!.standing.turn(dt);
  }

  /** Without a fade; the picture is dark or about to change anyway. */
  enter(h: Home) {
    if (this.open) return; if (lives(this.host.state().home, h.id)) this.host.state().home.at = h.id; const { ctx, player } = this.host, { scene } = ctx, o = roomAt(h), e = entry(h);
    this.open = { env: scene.environment, k: scene.environmentIntensity };
    if (!this.room || this.room.home !== h || this.room.tier !== tierOf(ctx.quality)) { this.strip(); this.build(h); }
    this.room!.group.visible = true; this.furnish(); player.place(o.x + e.x, o.z + e.z, e.yaw); player.pitch = -0.1; this.shine(); this.host.cut(); this.host.save();
  }
  leave() {
    const h = this.inside; if (!h) return; this.arrange(false); this.host.col.tall = []; this.host.seats(null); this.aside = ''; const { ctx, player, env } = this.host, d = streetDoor(h);
    ctx.scene.environment = this.open!.env; ctx.scene.environmentIntensity = this.open!.k; env.indoors?.(null); this.open = null; this.room!.group.visible = false; this.solidify([]);
    for (const c of this.hidden) c.visible = true; this.hidden = [];
    player.place(d.x, d.z, d.yaw); player.pitch = 0; this.host.cut(); this.host.save();
  }
  private build(h: Home) {
    const tier = tierOf(this.host.ctx.quality), shell = buildRoom(h, tier), walls = shellMeshes(shell, this.paints.built, this.paints.glass, this.paints.plant), group = new THREE.Group(), o = roomAt(h);
    group.name = 'home'; group.position.set(o.x, 0, o.z); group.add(...Object.values(walls.by), walls.block, walls.glass, walls.plants); this.host.ctx.scene.add(group); group.updateMatrixWorld(true); const standing = new Standing(h, this.paints.built, shell.light, tier); group.add(standing.group); this.room = { home: h, tier, group, walls, standing, floor: new Floor(h, shell.light, tier, group, this.paints.built) }; this.look();
  }
  /** Where the windows face more than the house across the street, the town itself is hung up outside. */
  private look() {
    const r = this.room!, h = r.home, b = BUILDINGS.find(q => q.id === h.building)!, n = b.face === 'n'; if (b.zone !== 'front' || !this.paints.outlook) return;
    r.view?.removeFromParent(); r.view = this.paints.outlook(b.x, h.floor + KERB + 1.5, b.z); r.view.position.set(-b.x, -h.floor - KERB, -b.z - (n ? h.d : 0)); r.group.add(r.view); r.view.visible = !this.decor; r.view.updateMatrixWorld(true);
  }
  private strip() { const r = this.room; if (!r) return; r.standing.dispose(); r.floor.dispose(); r.view?.traverse(o => { if (o instanceof THREE.InstancedMesh) o.dispose(); }); r.group.removeFromParent(); for (const o of [...Object.values(r.walls.by), r.walls.block, r.walls.glass, r.walls.plants]) o.geometry.dispose(); r.env?.dispose(); this.room = null; }
  /** Out of the room's own colours comes the light that fills it. The town is out of sight and need not be drawn. */
  private shine() {
    const { ctx, env } = this.host, { scene, renderer, camera } = ctx, r = this.room!, o = roomAt(r.home), body: THREE.Object3D[] = [];
    for (const c of scene.children) { if (c === r.group || c === camera || (c as THREE.Light).isLight || !c.visible) continue; if (c.name === 'environment') { for (const e of c.children) if (e.visible && e.name !== 'sky' && !(e as THREE.Light).isLight) { e.visible = false; this.hidden.push(e); } } else if (c === this.host.body()) body.push(c); else if (!(c as THREE.DirectionalLight).target && c.children.length + Number((c as THREE.Mesh).isMesh) > 0) { c.visible = false; this.hidden.push(c); } }
    env.indoors?.({ x: o.x, z: o.z - r.home.d / 2, half: Math.hypot(r.home.w, r.home.d) / 2 + 0.7, exposure: 1.55 });
    if (!r.env) { const water = r.view?.children.filter(c => ((c as THREE.Mesh).material as THREE.ShaderMaterial | undefined)?.isShaderMaterial || c.name === 'sea') ?? []; for (const w of water) w.visible = false; for (const b of body) b.visible = false; scene.environment = this.open!.env; scene.environmentIntensity = 1.8; camera.position.set(o.x, 1.5, o.z - r.home.d / 2); env.render(0); const sky = skylight(r.home); r.group.add(sky); sky.updateMatrixWorld(true); const g = new THREE.PMREMGenerator(renderer); r.env = g.fromScene(scene, 0.03, 0.05, 60, { position: new THREE.Vector3(o.x, 1.5, o.z - r.home.d * 0.5) }); g.dispose(); sky.removeFromParent(); for (const m of sky.children as THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>[]) { m.geometry.dispose(); m.material.dispose(); } for (const b of [...body, ...water]) b.visible = true; } // its water makes no numbers for a light map
    scene.environment = r.env.texture; scene.environmentIntensity = 1.45;
  }
  private solidify(c: Collider[]) { const l = this.host.col.loose; for (const s of this.solid) { const i = l.indexOf(s); if (i >= 0) l.splice(i, 1); } this.solid = c; l.push(...c); }
  /** Make the room match what is placed in it. */
  furnish() { const h = this.inside; if (!h) return; this.room!.floor.set(this.host.state().home.floors[h.id]); const s = solids(this.host.state().home, h); this.room!.standing.sync(furnishing(this.host.state().home, h.id)); this.solidify(s.all); this.host.col.tall = s.tall; this.aside = ''; this.host.seats(this.seats(h)); }
  /** Sofas, chairs and beds as places for the bench pose, each with a spot to stand up to. Between a sofa and its tea table that spot is narrow, and one steps back out. */
  private seats(h: Home): Place[] {
    const { col } = this.host, off = (p: { x: number; z: number }) => { const q = { x: p.x, z: p.z }; for (let i = 0; i < 4; i++) col.resolve(q, 0.32); return Math.hypot(q.x - p.x, q.z - p.z); };
    return perches(this.host.state().home, h).flatMap(({ x, z, yaw, h: high, from }) => {
      const c = from.map((at, i) => ({ at, d: off(at), i })).sort((a, b) => (a.d < 0.03 ? 0 : a.d) - (b.d < 0.03 ? 0 : b.d) || a.i - b.i)[0]; if (c.d > 0.34) return [];
      const up = high - 0.47, dx = c.at.x - x, dz = c.at.z - z, door: [number, number, number] = [dx * Math.cos(yaw) - dz * Math.sin(yaw), 0, dx * Math.sin(yaw) + dz * Math.cos(yaw)], lift = ([a, b, d]: readonly [number, number, number]): [number, number, number] => [a, b + up, d];
      return [{ x, z, yaw, own: { seat: { ...BENCH, hip: lift(BENCH.hip), hands: [lift(BENCH.hands[0]), lift(BENCH.hands[1])] as [[number, number, number], [number, number, number]], door }, stand: c.at, back: c.d >= 0.03 } }];
    });
  }
  /** Take aside what stands between the camera and the player, for the wardrobe. Null puts it back. */
  clear(eye: { x: number; z: number } | null) {
    const h = this.inside; if (!h || (!eye && !this.aside)) return; const o = roomAt(h), s = this.host.state().home, p = this.host.player.pos, off = eye ? between(s, h, { x: eye.x - o.x, z: eye.z - o.z }, { x: p.x - o.x, z: p.z - o.z }) : [], all = furnishing(s, h.id), key = off.map(t => all.indexOf(t)).join(); if (key === this.aside) return;
    this.aside = key; this.room!.standing.sync(all.filter(t => !off.includes(t)));
  }

  /** Set while the decorating screen is open. */
  decor: Decor | null = null;
  /** Open or close the view from above. */
  arrange(on: boolean) {
    if (on === !!this.decor) return; const { player, col } = this.host, body = this.host.body();
    if (on) { const h = this.inside; if (h) this.decor = new Decor(this.host, h, this.room!.group, this.room!.standing, this.room!.walls, this.paints.built, this.room!.floor); if (body) body.visible = false; this.outside(false); return; }
    this.decor!.close(); this.decor = null; this.outside(true); this.furnish(); const p = { x: player.pos.x, z: player.pos.z }; col.resolve(p, 0.32); player.pos.x = p.x; player.pos.z = p.z; if (body) body.visible = true; this.host.cut();
  }
  private outside(on: boolean) { const v = this.room?.view; if (v) v.visible = on; }
  /** A small picture of a piece of furniture. */
  picture(id: string) { const r = this.room; return r && thumb(id, this.host, r.home, r.tier, this.paints.built); }
}
