/** What stands behind the phone: the way to go, the account, the camera and the music. src/core/game.ts makes one and keeps it running. */
import type * as THREE from 'three';
import type { Station } from '../audio/music.ts';
import type { Emote } from '../people/types.ts';
import { Ledger } from './bank.ts';
import type { PhoneLink } from './link.ts';
import { Guide, type Target } from './route.ts';
import type { GameState, Settings } from './types.ts';

export interface PocketHost {
  state(): GameState; settings(): Settings; canvas: HTMLCanvasElement;
  at(): { x: number; z: number; face: number }; riding(): boolean; /** where the job in hand leads */ job(): Target | null;
  set<K extends keyof Settings>(k: K, v: Settings[K]): void; /** the camera of the phone goes on or off */ view(on: boolean): void;
}
const TILT = 1.2;
export class Pocket implements PhoneLink {
  readonly guide = new Guide(); readonly bank: Ledger;
  /** The camera of the phone while it is open: which way it looks, how near, and whether at oneself. */
  shot: { yaw: number; pitch: number; zoom: number; self: boolean; pose: Emote | null } | null = null;
  private wants: ((b: Blob | null) => void)[] = []; private was = ''; private host: PocketHost;
  constructor(host: PocketHost) { this.host = host; this.bank = new Ledger(() => host.state()); }
  at() { return this.host.at(); }
  riding() { return this.host.riding(); }
  job() { return this.host.job(); }

  /** Every frame of play. True once on arrival. */
  walk(dt: number, inside: boolean): boolean {
    const j = this.job(), key = j ? `${j.id}` : ''; if (key !== this.was) { this.was = key; if (j) this.guide.set(j); else if (this.guide.target?.by === 'job') this.guide.set(null); }
    const o = this.host.state().garage.out, t = this.guide.target; if (t?.by === 'vehicle' && (this.riding() || !o || t.id !== `vehicle:${o.id}`)) this.guide.set(null); // on it, or put away
    if (!inside) return this.guide.tick(dt, this.at(), this.riding() ? 'drive' : 'foot');
    const a = this.at(), q = this.guide.target; if (q && Math.hypot(q.x - a.x, q.z - a.z) > 9) this.guide.tick(dt, a, 'foot'); return false; // the line starts at the door; one arrives only outside
  }
  go(t: Target | null) { this.guide.set(t); if (t && Math.hypot(t.x - this.at().x, t.z - this.at().z) > 9) this.guide.tick(0, this.at(), this.riding() ? 'drive' : 'foot'); }

  photo(on: boolean) { if (on === !!this.shot) return; this.shot = on ? { yaw: this.at().face, pitch: 0, zoom: 1, self: false, pose: null } : null; if (!on) this.drawn(true); this.host.view(on); }
  aim(dx: number, dy: number) { const s = this.shot; if (!s) return; s.yaw += dx; s.pitch = Math.max(s.self ? -0.5 : -TILT, Math.min(s.self ? 0.5 : TILT, s.pitch + dy)); }
  zoom(k: number) { if (this.shot) this.shot.zoom = Math.min(4, Math.max(1, k)); }
  selfie(on: boolean) { const s = this.shot; if (!s || s.self === on) return; s.self = on; s.pitch = 0; s.pose = null; this.host.view(true); }
  pose(e: Emote | null) { if (this.shot) this.shot.pose = e; }
  shoot(): Promise<Blob | null> { return this.shot ? new Promise(r => { this.wants.push(r); }) : Promise.resolve(null); }
  /** Right after a frame was drawn: only then can the picture be read. */
  drawn(off = false) {
    if (!this.wants.length) return; const l = this.wants.splice(0), all = (b: Blob | null) => { for (const f of l) f(b); };
    if (off) return all(null); try { this.host.canvas.toBlob(all, 'image/jpeg', 0.93); } catch { all(null); }
  }
  /** The lens: a phone's own angle, narrower when zoomed in. In degrees, up and down. */
  lens(tall: boolean) { const s = this.shot!, base = s.self ? (tall ? 62 : 44) : tall ? 74 : 58; return (Math.atan(Math.tan((base * Math.PI) / 360) / s.zoom) * 360) / Math.PI; }
  aimCamera(cam: THREE.PerspectiveCamera, eye: { x: number; y: number; z: number }, clearTo: (x: number, z: number) => boolean) {
    const s = this.shot!, f = this.lens(innerWidth < innerHeight); let { x, y, z } = eye, yaw = s.yaw, pitch = s.pitch;
    if (s.self) { let d = this.riding() ? 2.3 : 1.5; while (d > 0.7 && !clearTo(eye.x - Math.sin(yaw) * d, eye.z - Math.cos(yaw) * d)) d -= 0.1; const c = Math.cos(pitch); x -= Math.sin(yaw) * d * c; z -= Math.cos(yaw) * d * c; y += -0.02 - Math.sin(pitch) * d; yaw += Math.PI; }
    cam.position.set(x, y, z); cam.rotation.set(pitch - (s.self ? 0.06 : 0), yaw, 0, 'YXZ'); if (Math.abs(cam.fov - f) > 0.01) { cam.fov = f; cam.updateProjectionMatrix(); }
  }

  get station(): Station | null { const s = this.host.settings(); return s.station === 'off' || s.music <= 0 ? null : s.station === 'soft' ? 'bay' : s.station; }
  set station(id: Station | null) { this.host.set('station', id ?? 'off'); if (id && this.host.settings().music <= 0) this.host.set('music', 0.45); }
}
