/** Going into a home and out again: the fade, the room, its light, and what is solid in it. */
import * as THREE from 'three';
import type { Collider, Collision } from '../core/collide.ts';
import type { Ctx, EnvironmentModule, GameState, Prompt, Quality, Sfx } from '../core/types.ts';
import type { Player } from '../core/player.ts';
import { BUILDINGS, KERB } from '../core/town.ts';
import { playerLevel } from '../core/levels.ts';
import { BENCH } from '../people/human.ts';
import type { Place } from '../core/bench.ts';
import { HOMES, bayFor, between, buyHome, canBuyHome, entry, frontX, furnishing, homeOf, lives, living, nextFor, offered, onWall, perches, roomAt, solids, streetDoor, turnStand, whole, type Home, type Perch } from './home.ts';
import { Cafe } from './cafe.ts';
import { TILL, UPGRADES, canUpgrade, collect, earn, has, upgrade } from './shop.ts';
import { Decor, thumb } from './decor.ts';
import { Standing } from './placed.ts';
import { Hall, Parked } from './parked.ts';
import { Plates } from './plate.ts';
import { Estate } from './estate.ts';
import { takeOut } from '../vehicles/garage.ts';
import type { Ride } from '../vehicles/ride.ts';
import type { VehicleId } from '../vehicles/types.ts';
import { Floor } from './tiles.ts';
import { gather } from './gather.ts';
import { mirrored } from './polish.ts';
import { buildRoom, shellMeshes, type RoomMeshes } from './room.ts';
import type { Shape } from '../town/bands.ts';

/** What a home needs of the game. */
export interface Host {
  ctx: Ctx; col: Collision; player: Player; env: EnvironmentModule; state(): GameState; /** The player's own figure. */ body(): THREE.Object3D | null;
  play(s: Sfx): void; short(): void; save(): void; screen(s: 'decor' | 'closet'): void; /** After a jump to another place. */ cut(): void;
  /** What there is to sit on. Null: the benches of the town again. */ seats(list: Place[] | null): void; /** The player's vehicle. With it, the others stand outside the home. */ ride?: Ride;
}
/** Materials shared with the town, so nothing new has to be prepared. */
export interface Paints { built: THREE.Material; plant: THREE.Material; glass: THREE.Material; /** The town as seen from a window at x, y, z, in its own place, borrowing its meshes. Leaves its parent when that town is taken down. */ outlook?(x: number, y: number, z: number, /** seen from a roof: with the streets behind */ roof?: boolean): THREE.Group }
interface Room { home: Home; tier: number; group: THREE.Group; walls: RoomMeshes; standing: Standing; floor: Floor; hall?: Hall; cafe?: Cafe; env?: THREE.WebGLRenderTarget | null; /** in place of a map, on phones that cannot draw one */ lamp?: THREE.HemisphereLight; view?: THREE.Group }
/** What comes in at the windows while the light of a room is taken: the open sky, cooler and far brighter than a picture of the view shows it. */
function skylight(h: Home) {
  const g = new THREE.Group(); for (const o of h.openings) { const k = { open: 1, glass: 0.8, louvre: 0.45, vent: 0.35, front: 0, inner: 0 }[o.kind]; if (!k) continue; const q = onWall(h, o.wall, o.a, 0.1), m = new THREE.Mesh(new THREE.PlaneGeometry(o.w, o.h), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.7 * k, 3.15 * k, 3.7 * k), side: THREE.DoubleSide })); m.position.set(q.x, o.y + o.h / 2, q.z); m.rotation.y = q.yaw; g.add(m); } return g;
}
/** The building outside has rooms of its own, drawn for people in the street. Cut away what of it would stand in this one. */
function hollow(view: THREE.Group, h: Home, front: number, north: boolean) {
  // and what the town has hung on the front in the way of a window
  const before = h.openings.filter(o => (o.kind === 'open' || o.kind === 'louvre') && o.wall === (north ? 'n' : 's')).map(o => { const q = onWall(h, o.wall, o.a), t = north ? -1 : 1, c = KERB + h.floor + o.y; return new THREE.Box3().setFromPoints([new THREE.Vector3(frontX(h) + q.x - o.w / 2 - 0.7, c - 0.8, front - t * 0.05), new THREE.Vector3(frontX(h) + q.x + o.w / 2 + 0.7, c + o.h + 0.3, front + t * 0.46)]); });
  const x = frontX(h), e = h.roof ? 0.35 : 0.05, z0 = north ? front + 0.02 : front - h.d, z1 = north ? front + h.d + (h.roof ? 3 : 0) : front - 0.02, y = KERB + h.floor, B = new THREE.Box3(new THREE.Vector3(x - h.w / 2 - e, y - 0.4, z0), new THREE.Vector3(x + h.w / 2 + e, y + h.h + (h.roof ? 4 : 0.1), z1)), p = new THREE.Vector3(), m = new THREE.Vector3();
  for (const o of view.children) {
    if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh || o.geometry.userData.cut) continue; const g = o.geometry as THREE.BufferGeometry, own = g.userData.shape as Shape | undefined, at = own?.at ?? 0, idx = own?.index ?? g.index, pos = own?.position ?? g.getAttribute('position'); if (!g.boundingBox) g.computeBoundingBox(); if (!idx?.array.length || !g.boundingBox!.intersectsBox(B) && !before.some(b => g.boundingBox!.intersectsBox(b))) continue;
    o.onBeforeRender(null as never, null as never, null as never, g, null as never, null as never); const n = Math.min(idx.count, g.drawRange.count), a = idx.array, keep: number[] = [];
    for (let i = 0; i + 2 < n; i += 3) { let hit = false; m.set(0, 0, 0); if (before.some(b => { for (let j = 0; j < 3; j++) if (!b.containsPoint(p.fromBufferAttribute(pos, a[i + j]))) return false; return true; })) continue; for (let j = 0; j < 3; j++) { p.fromBufferAttribute(pos, a[i + j]); m.add(p); hit ||= B.containsPoint(p); } if (!hit && !B.containsPoint(m.divideScalar(3))) keep.push(a[i] + at, a[i + 1] + at, a[i + 2] + at); }
    if (keep.length === n) continue; const c = new THREE.BufferGeometry(); for (const k in g.attributes) c.setAttribute(k, g.attributes[k]); c.setIndex(new THREE.BufferAttribute(new Uint32Array(keep), 1)); c.boundingBox = g.boundingBox; c.boundingSphere = g.boundingSphere; c.userData.cut = true; o.geometry = c; o.onBeforeRender = () => {};
  }
}
const tierOf = (q: Quality) => (q.id === 'low' ? 0 : q.id === 'medium' ? 1 : 2), FADE = 0.26, SURE = 4;

export class Homes {
  private host: Host; private paints: Paints; private room: Room | null = null; private veil = document.createElement('div');
  private alpha = 0; private act: (() => void) | null = null; private hold = 0; private sure = 0; private hidden: THREE.Object3D[] = [];
  private open: { env: THREE.Texture | null; k: number; exposure: number } | null = null; private solid: Collider[] = [];
  private plates: Plates; private estate: Estate; private parked?: Parked; private aside = '';
  constructor(host: Host, paints: Paints) {
    this.host = host; this.paints = paints; this.veil.style.cssText = 'position:fixed;inset:0;background:#0b0a08;opacity:0;pointer-events:none'; const ui = document.getElementById('ui'); ui?.parentElement?.insertBefore(this.veil, ui); this.plates = new Plates(host.ctx, paints.built); this.estate = new Estate(host.ctx, paints.built, paints.plant); if (host.ride) this.parked = new Parked(host.ride, host.col.loose);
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
      const o = roomAt(here), at = (q: { x: number; z: number }, r: number) => Math.hypot(x - o.x - q.x, z - o.z - q.z) < r, mine = lives(s.home, here.id), { hall, cafe } = this.room!;
      if (here.openings.some(q => q.kind === 'front')) { const e = entry(here); if (at(e, e.r)) return { kind: 'leaveHome' }; } for (const q of here.openings) if (q.to) { const e = entry(here, q.to); if (at(e, e.r)) return { kind: 'stairs', to: q.to }; }
      const sale = offered(s.home, here), level = playerLevel(s.town); if (sale) return { kind: 'buyHome', id: sale.id, price: sale.price, need: level < sale.need ? sale.need : 0, level, canAfford: canBuyHome(s, sale.id) === 'ok', sure: this.sure > 0 };
      if (cafe) { const f = s.home.shop, u = UPGRADES.find(q => !has(f, q.id) && at(q.at, 0.85)); return at(TILL, TILL.r) && f.till >= 1 ? { kind: 'till', sum: Math.floor(f.till) } : u ? { kind: 'fit', id: u.id, price: u.price, canAfford: canUpgrade(s, f, u.id) === 'ok', sure: this.sure > 0 } : null; }
      if (hall) { const n = hall.post(x, z), id = n < 0 ? null : nextFor(s.home, s.garage, here, n); if (id) return { kind: 'stand', n, id }; const v = this.host.ride?.busy ? null : hall.near(x, z); return v ? { kind: 'ride', id: v } : null; }
      if (mine && furnishing(s.home, here.id).some(t => (t.id === 'wardrobe' || t.id === 'vrobe') && Math.hypot(x - o.x - t.x + Math.sin(t.yaw) * 0.75, z - o.z - t.z + Math.cos(t.yaw) * 0.75) < 0.6)) return { kind: 'closet' };
      return { kind: 'decorate' };
    }
    const v = this.host.ride?.busy ? null : this.parked?.near(x, z);
    for (const h of HOMES) { const d = streetDoor(h); if (Math.hypot(x - d.x, z - d.z) < d.r) return { kind: 'home', id: h.id, price: h.price, owned: lives(s.home, h.id) }; }
    return v ? { kind: 'ride', id: v.id } : null;
  }
  /** True if the prompt was about a home. */
  use(p: NonNullable<Prompt>): boolean {
    const { host } = this;
    if (p.kind === 'home') { host.play('doorOpen'); const h = homeOf(p.id)!; this.fade(() => this.enter(homeOf(h.way ?? h.id)!)); return true; }
    if (p.kind === 'stairs') { const from = this.inside?.id; host.play('doorOpen'); this.fade(() => this.enter(homeOf(p.to)!, from)); return true; }
    if (p.kind === 'till') { const s = host.state(); if (collect(s, s.home.shop) > 0) { host.play('sell'); host.save(); } return true; }
    if (p.kind === 'fit') { const s = host.state(), r = canUpgrade(s, s.home.shop, p.id); if (r === 'money') { host.play('denied'); host.short(); return true; } if (this.sure <= 0) { this.sure = SURE; host.play('open'); return true; } this.sure = 0; if (upgrade(s, s.home.shop, p.id) === 'ok') { host.play('buy'); host.save(); this.furnish(); } return true; }
    if (p.kind === 'stand') { const s = host.state(), h = this.inside; if (h && turnStand(s.home, s.garage, h, p.n)) { host.play('click'); host.save(); } return true; }
    if (p.kind === 'ride' && this.room?.hall && this.open) return this.driveOut(p.id);
    if (p.kind === 'ride') { const { ride, player } = host, s = host.state(), v = this.parked?.near(player.pos.x, player.pos.z); if (!ride || ride.busy || p.id === ride.id || v?.id !== p.id) return false; takeOut(s.garage, v.id, v.bay); this.watch(0); ride.sync(s.garage); ride.enter(player.pos.x, player.pos.z); host.save(); return true; }
    if (p.kind === 'leaveHome') { host.play('doorOpen'); this.fade(() => this.leave()); return true; }
    if (p.kind === 'decorate') { host.screen('decor'); return true; } if (p.kind === 'closet') { host.screen('closet'); return true; }
    if (p.kind !== 'buyHome') return false;
    const s = host.state(), r = canBuyHome(s, p.id); if (r === 'level') { host.play('denied'); return true; } if (r === 'money') { host.play('denied'); host.short(); return true; }
    if (this.sure <= 0) { this.sure = SURE; host.play('open'); return true; } // a home costs an hour of work, so it is asked twice
    this.sure = 0; if (buyHome(s, p.id) === 'ok') { host.play('clear'); host.save(); } return true;
  }
  /** Out of the showroom garage: the picture goes dark, and one sits in it in front of the house. */
  private driveOut(id: VehicleId) {
    const { ride, player } = this.host, h = this.inside; if (!ride || ride.busy || !h) return false; const b = bayFor(h, id); this.host.play('doorOpen');
    this.fade(() => { const s = this.host.state(); this.leave(); if (!takeOut(s.garage, id, b)) return; ride.sync(s.garage); player.place(b.x + Math.cos(b.yaw) * 1.7, b.z - Math.sin(b.yaw) * 1.7, b.yaw); ride.enter(player.pos.x, player.pos.z); this.host.cut(); this.host.save(); }); return true;
  }
  /** Seconds of play, for the shop. */
  trade(dt: number) { const s = this.host.state().home; if (lives(s, 'shophouse')) earn(s.shop, dt); }
  private watch(dt: number) { const s = this.host.state(), p = this.host.player.pos; this.parked?.update(dt, s.home, s.garage, p.x, p.z, !this.open); }
  private fade(act: () => void) { if (!this.act) { this.act = act; this.hold = 0; } }
  /** Whoever stopped playing at home goes on there. Nobody is brought home from elsewhere: false. */
  wake() { const h = living(this.host.state().home), p = this.host.player.pos; if (!h || this.open) return false; const d = streetDoor(h); if (Math.hypot(p.x - d.x, p.z - d.z) > d.r + 0.6) return false; this.alpha = 1; this.fade(() => this.enter(h)); return true; }
  /** Every frame, also behind menus. */
  update(dt: number) {
    this.sure = Math.max(0, this.sure - dt);
    if (this.act) { this.alpha = Math.min(1, this.alpha + dt / FADE); if (this.alpha >= 1 && ++this.hold > 2) { const a = this.act; this.act = null; a(); this.hold = 3; } }
    else if (this.hold > 0) this.hold--; else if (this.alpha > 0) this.alpha = Math.max(0, this.alpha - dt / (FADE * 1.6));
    const o = this.alpha.toFixed(3); if (this.veil.style.opacity !== o) this.veil.style.opacity = o;
    if (this.open && this.room!.tier !== tierOf(this.host.ctx.quality)) { const h = this.room!.home, d = !!this.decor; this.arrange(false); this.strip(); this.build(h); this.shine(); this.furnish(); this.arrange(d); }
    if (this.open && this.room!.view && !this.room!.view.parent) this.look();
    this.watch(dt); this.plates.update(this.host.state().home, !this.open); this.estate.update(tierOf(this.host.ctx.quality), !this.open); this.decor?.update(dt);
    if (this.open) { const r = this.room!, s = this.host.state(), p = this.host.player.pos; r.standing.turn(dt); r.cafe?.update(dt, s.home.shop); if (!this.act) r.hall?.update(dt, s.home, s.garage, p.x, p.z); }
  }

  /** Without a fade; the picture is dark or about to change anyway. */
  enter(h: Home, from?: string) {
    const top = whole(h); if (lives(this.host.state().home, top.id)) this.host.state().home.at = top.id; const { ctx, player, env } = this.host, { scene } = ctx, o = roomAt(h), e = entry(h, from);
    if (this.open) { this.arrange(false); this.aside = ''; this.room!.group.visible = false; } else this.open = { env: scene.environment, k: scene.environmentIntensity, exposure: (env as { exposure?: number }).exposure ?? 1.12 };
    if (!this.room || this.room.home !== h || this.room.tier !== tierOf(ctx.quality)) { this.strip(); this.build(h); }
    this.room!.group.visible = true; this.furnish(); player.place(o.x + e.x, o.z + e.z, e.yaw); player.pitch = -0.1; this.shine(); this.host.cut(); this.host.save();
  }
  leave() {
    const h = this.inside; if (!h) return; this.arrange(false); this.host.col.tall = []; this.host.seats(null); this.aside = ''; const { ctx, player, env } = this.host, d = streetDoor(h);
    ctx.scene.environment = this.open!.env; ctx.scene.environmentIntensity = this.open!.k; env.indoors?.(null); this.open = null; this.room!.group.visible = false; this.solidify([]);
    for (const c of this.hidden) c.visible = true; this.hidden = [];
    player.place(d.x, d.z, d.yaw); player.pitch = 0; this.room!.hall?.dispose(); if (this.room!.hall) this.strip(); this.host.cut(); this.host.save();
  }
  private build(h: Home) {
    const tier = tierOf(this.host.ctx.quality), shell = buildRoom(h, tier), walls = shellMeshes(shell, this.paints.built, this.paints.glass, this.paints.plant), group = new THREE.Group(), o = roomAt(h);
    group.name = 'home'; group.position.set(o.x, 0, o.z); group.add(...Object.values(walls.by), walls.block, walls.glass, walls.plants); this.host.ctx.scene.add(group); group.updateMatrixWorld(true); const standing = new Standing(h, this.paints.built, shell.light, tier); group.add(standing.group); this.room = { home: h, tier, group, walls, standing, floor: new Floor(h, shell.light, tier, group, this.paints.built) }; this.look(); const { ride, col } = this.host;
    if (h.stands && ride) { const q = this.room.hall = new Hall(h, ride, col.loose, [4, 8, 12][tier]); group.add(q.group); } if (h.shop) { const q = this.room.cafe = new Cafe(h, shell.light, tier, this.paints.built, this.host.ctx.renderer.capabilities.getMaxAnisotropy()); group.add(q.group); q.sync(this.host.state().home.shop); q.group.updateMatrixWorld(true); }
  }
  /** Where the windows face more than the house across the street, the town itself is hung up outside. */
  private look() {
    const r = this.room!, h = r.home, b = BUILDINGS.find(q => q.id === h.building)!, n = b.face === 'n'; if (b.zone !== 'front' || h.stands || !this.paints.outlook) return;
    r.view?.removeFromParent(); r.view = this.paints.outlook(frontX(h), h.floor + KERB + 1.5, b.z, h.roof); hollow(r.view, h, b.z, n); r.view.position.set(-frontX(h), -h.floor - KERB, -b.z - (n ? h.d : 0)); r.group.add(r.view); r.view.visible = !this.decor; r.view.updateMatrixWorld(true);
  }
  private strip() { const r = this.room; if (!r) return; r.standing.dispose(); r.floor.dispose(); r.hall?.dispose(); r.cafe?.dispose(); r.view?.traverse(o => { if (o instanceof THREE.InstancedMesh) o.dispose(); const g = (o as THREE.Mesh).geometry; if (g?.userData.cut) { for (const k of Object.keys(g.attributes)) g.deleteAttribute(k); g.dispose(); } }); r.group.removeFromParent(); for (const o of Object.values(r.walls.by)) for (const c of o.children) (c as THREE.Mesh).geometry.dispose(); for (const o of [...Object.values(r.walls.by), r.walls.block, r.walls.glass, r.walls.plants]) o.geometry.dispose(); r.env?.dispose(); this.room = null; }
  /** Out of the room's own colours comes the light that fills it. The town is out of sight and need not be drawn. */
  private shine() {
    const { ctx, env } = this.host, { scene, renderer, camera } = ctx, r = this.room!, o = roomAt(r.home), body: THREE.Object3D[] = [];
    for (const c of scene.children) { if (c === r.group || c === camera || (c as THREE.Light).isLight || !c.visible) continue; if (c.name === 'environment') { for (const e of c.children) if (e.visible && e.name !== 'sky' && !(e as THREE.Light).isLight) { e.visible = false; this.hidden.push(e); } } else if (c === this.host.body()) body.push(c); else if (!(c as THREE.DirectionalLight).target && c.children.length + Number((c as THREE.Mesh).isMesh) > 0) { c.visible = false; this.hidden.push(c); } }
    env.indoors?.({ x: o.x, z: o.z - r.home.d / 2, half: Math.hypot(r.home.w, r.home.d) / 2 + 0.7, exposure: r.home.roof ? this.open!.exposure : 1.55, live: !!r.home.roof, lamps: !r.home.roof });
    if (r.home.roof) { scene.environment = this.open!.env; scene.environmentIntensity = this.open!.k; return; } // under the open sky
    if (!r.env && !r.lamp) { const water = r.view?.children.filter(c => ((c as THREE.Mesh).material as THREE.ShaderMaterial | undefined)?.isShaderMaterial || c.name === 'sea') ?? []; for (const w of water) w.visible = false; for (const b of body) b.visible = false; scene.environment = this.open!.env; scene.environmentIntensity = 1.8; camera.position.set(o.x, 1.5, o.z - r.home.d / 2); env.render(0); const sky = skylight(r.home); r.group.add(sky); sky.updateMatrixWorld(true); r.env = gather(renderer, scene, new THREE.Vector3(o.x, 1.5, o.z - r.home.d * 0.5), r.home.lux && r.tier ? 256 : 128); if (!r.env && !r.lamp) r.group.add(r.lamp = new THREE.HemisphereLight(0xfff6ea, 0x8d7f70, 2.2)); sky.removeFromParent(); for (const m of sky.children as THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>[]) { m.geometry.dispose(); m.material.dispose(); } for (const b of [...body, ...water]) b.visible = true; } // its water makes no numbers for a light map
    mirrored(o.x, o.z, r.home.w, r.home.d, r.home.h, new THREE.Vector3(o.x, 1.5, o.z - r.home.d * 0.5)); scene.environment = r.env?.texture ?? this.open!.env; scene.environmentIntensity = r.env ? 1.45 : 0.6;
  }
  private solidify(c: Collider[]) { const l = this.host.col.loose; for (const s of this.solid) { const i = l.indexOf(s); if (i >= 0) l.splice(i, 1); } this.solid = c; l.push(...c); }
  /** Make the room match what is placed in it. */
  furnish() { const h = this.inside; if (!h) return; const c = this.room!.cafe; c?.sync(this.host.state().home.shop); this.room!.floor.set(this.host.state().home.floors[h.id]); const s = solids(this.host.state().home, h); this.room!.standing.sync(furnishing(this.host.state().home, h.id)); this.solidify(c ? [...s.all, ...c.solids(this.host.state().home.shop)] : s.all); this.host.col.tall = s.tall; this.aside = ''; this.host.seats(this.seats(h)); }
  /** Sofas, chairs and beds as places for the bench pose, each with a spot to stand up to. Between a sofa and its tea table that spot is narrow, and one steps back out. */
  private seats(h: Home): Place[] {
    const { col } = this.host, off = (p: { x: number; z: number }) => { const q = { x: p.x, z: p.z }; for (let i = 0; i < 4; i++) col.resolve(q, 0.32); return Math.hypot(q.x - p.x, q.z - p.z); };
    const o = roomAt(h), move = (p: { x: number; z: number }) => ({ x: p.x + o.x, z: p.z + o.z }), more: Perch[] = this.room?.cafe?.free(this.host.state().home.shop).map(q => ({ ...q, ...move(q), from: q.from.map(move) })) ?? [];
    return [...perches(this.host.state().home, h), ...more].flatMap(({ x, z, yaw, h: high, from }) => {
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
