/** Playing with friends: joins the room, its page, the friends in the world and the game. The game calls `update` every frame and answers a few questions (Host); the rest of it does not know that friends exist. */
import type * as THREE from 'three';
import type { Company, Ctx, Dot, GameApi, Lift } from '../core/types.ts';
import { homeOf } from '../home/home.ts';
import { rpc, storedUid } from '../net/account.ts';
import { keep } from '../net/keep.ts';
import type { Look } from '../people/types.ts';
import type { Lang } from '../ui/strings.ts';
import { groupOf, VEHICLES } from '../vehicles/garage.ts';
import type { Model } from '../vehicles/model.ts';
import type { VehicleId } from '../vehicles/types.ts';
import { ISLAND } from '../core/config.ts';
import { beside, Friends, seats } from './friends.ts';
import { RoomHud } from './hud.ts';
import { Panel } from './panel.ts';
import { still, tidyCode, type Pose } from './proto.ts';
import { Room, type Told } from './room.ts';
import { openWire } from './wire.ts';
import { WORDS } from './words.ts';

/** What the game tells about the player, and the one thing it does for this: put the player on a free spot near a place. */
export interface Host {
  ctx: Ctx; build(id: VehicleId, paint: string): Model; /** fills in how the player stands now; false before the first game began */ pose(p: Pose, dt: number): boolean; look(): Look;
  /** number of the vehicle that is out */ plate(): string | undefined; own(): { tilt: THREE.Object3D; id: VehicleId; v: number } | null; /** friends are not drawn: indoors, in the showroom, on the title */ hidden(): boolean; honk(id: VehicleId, x: number, z: number): void; /** down from a friend's vehicle that is here */ stepOff(x: number, z: number): void;
}
const KEEP = 'pollan-room', ASK = 'pollan-room-code';
const put = (s: Storage, k: string, v: string | null) => { try { if (v === null) s.removeItem(k); else s.setItem(k, v); } catch { /* storage blocked */ } }, get = (s: Storage, k: string) => { try { return s.getItem(k); } catch { return null; } };
const now = () => performance.now() / 1000;

export class Together implements Company {
  readonly room: Room; readonly friends: Friends; readonly panel: Panel; readonly hud: RoomHud;
  private api: GameApi; private host: Host; private pose = still(); private names = new Map<number, string>(); private known: { v: number; h: number } | null = null; private rested = false; private aimed = 0; private chased = 0; private aimAt = { x: 0, z: 0 }; private was = false; private marks: Dot[] = []; private kept = 0;
  constructor(api: GameApi, host: Host) {
    this.api = api; this.host = host;
    // a word of its own for every page, so that a second page or device of the same player is noticed
    const page = [...crypto.getRandomValues(new Uint8Array(12))].map(b => (b % 36).toString(36)).join('');
    this.room = new Room({
      call: async (fn, body) => { const uid = storedUid(); return uid ? rpc<Told>(uid, fn as `pw_room_${string}`, JSON.stringify(body)) : { ok: false, why: 'login' }; }, wire: openWire, /* devices never connect to each other: openLink from link.ts would go here, and the server would have to allow it as well */ link: null, now, later: (f, ms) => { setTimeout(f, ms); }, page, world: ISLAND.on ? 'island' : 'town',
    });
    this.friends = new Friends(host.ctx, this.room, host.build); this.friends.phrase = i => this.t.phrases[i]; this.friends.onHonk = (id, x, z) => host.honk(id, x, z); this.hud = new RoomHud(api.isTouch, i => { this.room.say(i); }, () => this.hop());
    this.panel = new Panel({
      room: this.room, ready: () => { const s = keep.status; return s === 'guest' || s === 'ended' || !storedUid() ? 'login' : s === 'name' ? 'name' : 'yes'; }, account: () => api.account?.open(), play: () => { if (!this.playing) api.enter('town'); else if (this.screen !== 'play') api.resume(); }, playing: () => this.playing,
      aim: s => this.aim(s), aimed: () => this.aimed, indoors: s => { const m = this.room.mates.get(s); return !!m && !m.track.empty && this.friends.list.get(s)?.pose.kind === 0; },
      cross: (world, code) => { put(sessionStorage, ASK, code); const u = new URL(location.href); if (world === 'island') u.searchParams.set('island', ''); else u.searchParams.delete('island'); location.href = u.href; },
    });
    this.room.onChange = () => this.changed(); this.room.onGot = (m, what, id) => this.hud.tell(this.t.bought(m.row.name, what === 'vehicle' ? VEHICLES[id as VehicleId].name : homeOf(id)![this.lang]));
    // the page in the background, a lost network, a reload: back by itself
    setInterval(() => this.second(), 1000); document.addEventListener('visibilitychange', () => { if (!document.hidden) this.room.wake(); else this.room.tick(true); }); addEventListener('online', () => this.room.wake());
    const last = get(localStorage, KEEP)?.split(' '), code = get(sessionStorage, ASK); if (code !== null) { put(sessionStorage, ASK, null); this.until(() => api.hasSave || this.started, () => this.panel.open(code)); if (tidyCode(code)) void this.room.join(code); } else if (last && last[0] === storedUid() && Date.now() - +last[1] < 25 * 6e4) void this.back();
  }
  private get lang(): Lang { return document.documentElement.lang === 'en' ? 'en' : 'vi'; }
  private get t() { return WORDS[this.lang]; }
  private get screen() { return document.getElementById('ui')?.dataset.screen ?? ''; }
  /** a game is going on behind whatever is open */ private started = false;
  private get playing() { return this.started; }
  private until(ok: () => boolean, f: () => void) { const i = setInterval(() => { if (ok()) { clearInterval(i); f(); } }, 200); }
  private async back(n = 0): Promise<void> { if (this.room.on || (await this.room.back())) return; const w = this.room.why; this.room.why = null; if (w === 'offline' && n < 6) setTimeout(() => void this.back(n + 1), 3000 + n * 3000); else put(localStorage, KEEP, null); }

  /** Nobody plays alone: whoever is in no room goes in with the others, and whoever is alone there looks now and then for a fuller one. */ private look = 0;
  private meet() {
    const { room } = this, t = now(), s = keep.status; if (!this.started || document.hidden || room.busy || t < this.look || !storedUid() || s === 'guest' || s === 'ended' || s === 'name' || !keep.note.name || (!room.on && (room.why === 'else' || get(sessionStorage, ASK) !== null))) return;
    if (room.on && !(room.told!.mixed && !room.mates.size && !room.rest)) return; const typed = this.panel.shown && !room.on; if (typed) return; this.look = t + (room.on ? 45 : 20); void room.auto().then(ok => { if (!ok && !room.on && room.why !== 'else') { this.look = now() + (room.why === 'closed' || room.why === 'version' || room.why === 'waiting' ? 300 : 40); room.why = null; } });
  }

  // ---------- for the menus ----------
  line() { const n = this.room.mates.size; return !this.room.on ? this.t.title : n ? this.t.inRoom(n) : this.t.alone; }
  name() { return this.t.app; }
  open() { this.hud.toggle(false); this.panel.open(); }
  key(e: KeyboardEvent) { if (this.panel.shown) { this.panel.key(e); return true; } if (this.screen !== 'play' || !this.hud.key(e)) return false; e.preventDefault(); e.stopImmediatePropagation(); return true; }
  /** Where friends are, for both maps. */
  dots() { return this.marks; }

  // ---------- what happens ----------
  private changed() {
    const { room } = this, uid = storedUid(); if (room.on !== this.was) { this.was = room.on; if (!room.on) { this.names.clear(); put(localStorage, KEEP, null); if (this.aimed) this.aim(this.aimed); if (room.why && !this.panel.shown && this.started) this.hud.tell(this.t.why[room.why]); } }
    if (room.on && uid && Date.now() - this.kept > 20000) { this.kept = Date.now(); put(localStorage, KEEP, `${uid} ${this.kept}`); }
    if (room.on) {
      for (const [s, n] of this.names) if (room.mates.get(s)?.row.name !== n) { this.names.delete(s); this.hud.tell(this.t.went(n)); if (this.aimed === s) this.aim(s); }
      for (const [s, m] of room.mates) if (!this.names.has(s)) { this.names.set(s, m.row.name); if (this.started) this.hud.tell(this.t.came(m.row.name)); }
      if (room.rest && !this.rested && this.started && room.mates.size) this.hud.tell(this.t.rest[room.rest], 12); this.rested = !!room.rest;
    } this.panel.refresh();
    for (const e of document.querySelectorAll<HTMLElement>('[data-company]')) if (e.lastElementChild) e.lastElementChild.textContent = this.line();
  }
  /** Once a second, also while nothing is drawn. */
  private second() {
    this.meet();
    this.room.tick(document.hidden); const s = this.api.state, v = s.garage.owned.length, n = s.home.owned.length, k = this.known; this.known = { v, h: n };
    // one new thing is a purchase; many at once are another save
    if (k && this.started && this.room.on) { if (v === k.v + 1) this.room.got('vehicle', s.garage.owned[v - 1].id); if (n === k.h + 1) this.room.got('home', s.home.owned[n - 1]); }
    if (this.aimed) { const to = this.api.target(), f = this.friends.list.get(this.aimed); if (to?.id !== `friend:${this.aimed}` || !f) { if (to?.id === `friend:${this.aimed}`) this.api.aim(null); this.aimed = 0; } else if (++this.chased % 3 === 0 && Math.hypot(f.pose.x - this.aimAt.x, f.pose.z - this.aimAt.z) > 12) this.lead(this.aimed); }
  }
  private lead(s: number) { const p = this.friends.list.get(s)?.pose; if (!p) return; this.aimAt = { x: p.x, z: p.z }; this.api.aim({ x: p.x, z: p.z, by: 'friend', id: `friend:${s}`, name: this.room.mates.get(s)!.row.name }); }
  /** Shows the way to a friend, or no longer; the line goes along when they move. */
  aim(s: number) { const on = this.aimed !== s; if (!on) { this.aimed = 0; if (this.api.target()?.id === `friend:${s}`) this.api.aim(null); return; } this.aimed = s; this.chased = 0; this.lead(s); }

  // ---------- riding along ----------
  /** seat of the friend whose vehicle the player is on; and of the one who could take them */ private aboard = 0; private offer = 0; private lifted: Lift | null = null; private faced = 0;
  lift() { return this.lifted; }
  off() { const l = this.lifted; if (!l || Math.abs(l.v) > 6) return; this.leaveLift(); }
  drop() { this.lifted = null; this.aboard = 0; this.pose.kind = 1; this.pose.with = 0; }
  private leaveLift() { const l = this.lifted; this.drop(); if (l) this.host.stepOff(l.x, l.z); }
  private hop() { if (this.aboard) return this.off(); if (!this.offer) return; this.aboard = this.offer; this.offer = 0; this.faced = this.friends.list.get(this.aboard)!.pose.yaw; }
  private carry(foot: boolean) {
    const { list } = this.friends; this.offer = 0;
    if (this.aboard) {
      const f = list.get(this.aboard), u = f?.under, p = f?.pose; if (!u || !p || !seats(u.id)) return this.leaveLift(); const turned = Math.atan2(Math.sin(p.yaw - this.faced), Math.cos(p.yaw - this.faced)); this.faced = p.yaw; const kind = VEHICLES[u.id].kind;
      this.lifted = { tilt: u.tilt, x: p.x, y: p.y, z: p.z, yaw: p.yaw, v: p.v, turned, helmet: kind === 'bike' && groupOf(u.id) !== 'bicycle', seat: { kind, seat: beside(u.id), t: 1, steer: 0, axisAt: [0, 0, 0], axis: [0, 1, 0], speed: p.v } }; return;
    }
    if (!foot) return; let best = 3.2; for (const [s, f] of list) { const p = f.pose, u = f.under; if (!u || !seats(u.id) || p.sits || f.mate.muted || Math.abs(p.v) > 1.5 || [...list.values()].some(o => o.pose.kind === 3 && o.pose.with === s)) continue; const d = Math.hypot(p.x - this.pose.x, p.z - this.pose.z); if (d < best) { best = d; this.offer = s; } }
  }
  /** Engines of friends, heard like the traffic. */
  sounds() { const all: { id: VehicleId; key: number; x: number; z: number; v: number }[] = []; for (const [s, f] of this.friends.list) { const u = f.under; if (u && s !== this.aboard) all.push({ id: u.id, key: 9000 + s, x: f.pose.x, z: f.pose.z, v: Math.abs(u.v) }); } return all; }

  /** Every frame, after the player and before the camera. */
  update(dt: number) {
    const { room, host, pose } = this, t = now(), there = host.pose(pose, dt); this.started ||= there; if (pose.kind === 3) pose.with = this.aboard; if (room.on && there) { room.wear(host.look(), host.plate()); room.move(pose); } const hide = host.hidden(); this.friends.update(t, dt, host.own(), hide || !there || !!room.rest); this.carry(there && !hide && pose.kind === 1 && pose.air === null && !pose.sits);
    const dots: Dot[] = []; for (const [s, f] of this.friends.list) { const p = f.pose, by = p.kind === 3 && p.with !== room.told?.seat ? this.friends.list.get(p.with)?.pose : null; if (room.rest || f.mate.track.empty || f.mate.cut || room.way(f.mate) === 'other' || room.way(f.mate) === 'away') continue; dots.push({ seat: s, name: f.mate.row.name, x: (by ?? p).x, z: (by ?? p).z }); } this.marks = dots;
    const sc = this.screen; this.hud.paint(room.on && sc === 'play' && there, room.mates.size > 0 && !room.rest, !room.on || !room.mates.size || room.rest ? '' : room.lost ? this.t.lost : room.dry ? this.t.dry : room.weak && !room.relay ? this.t.weak : '', this.lang);
    const w = this.aboard || this.offer, m = w ? this.friends.list.get(w) : null; this.hud.ride(!m ? '' : this.aboard ? this.t.off : this.t.ride(m.mate.row.name));
  }
  settled() { this.friends.names(); }
}
export function together(api: GameApi, host: Host): Together { return new Together(api, host); }
