/** What players of one room tell each other: shapes, sizes, ranges and rates. No DOM, no network. Whatever comes from another device is a guess until it went through here. */
import { parseLook } from '../people/look.ts';
import { readPlate } from '../vehicles/plates.ts';
import type { Emote, Look } from '../people/types.ts';
import { LIMITED_PAINTS } from '../vehicles/limited.ts';
import { homeOf } from '../home/home.ts';
import { isVehicle, VEHICLE_IDS, VEHICLES } from '../vehicles/garage.ts';
import type { VehicleId } from '../vehicles/types.ts';

/** Raise it whenever something below changes: only the same number may play together. */
export const PROTO = 2;
export const SEATS = 6;
/** Letters and digits that nobody mixes up when a code is read aloud. */
export const LETTERS = '234679ACDEFGHJKMNPQRTUVWXY';
/** What was typed, as the code it must mean, or null. */
export function tidyCode(typed: string): string | null { const c = typed.toUpperCase().replace(/[^A-Z0-9]/g, ''); return c.length === 6 && [...c].every(x => LETTERS.includes(x)) ? c : null; }

/** 1 on foot, 2 at the wheel, 3 behind or beside a friend, 0 not to be seen: indoors, in a menu that hides them, or the page is in the background. */
export type Kind = 0 | 1 | 2 | 3;
export interface Pose {
  kind: Kind; x: number; z: number; y: number; yaw: number;
  /** along the nose, m/s */ v: number; /** on foot: to the right, m/s; driving: turn, rad/s */ side: number;
  /** on foot: rising speed while off the ground */ air: number | null; steer: number; pitch: number; roll: number;
  horn: boolean; head: boolean; brake: boolean; reverse: boolean; left: boolean; right: boolean; /** on a bench */ sits: boolean;
  id: VehicleId | null; paint: string; /** seat number of the friend who drives */ with: number; emote: Emote | null; hold: 'parcel' | 'rod' | null;
}
export const still = (): Pose => ({ kind: 0, x: 0, z: 0, y: 0, yaw: 0, v: 0, side: 0, air: null, steer: 0, pitch: 0, roll: 0, horn: false, head: false, brake: false, reverse: false, left: false, right: false, sits: false, id: null, paint: '', with: 0, emote: null, hold: null });
export interface Frame { n: number; /** the sender's clock, ms */ at: number; p: Pose }

export const FRAME = 36;
const EMOTES: (Emote | null)[] = [null, 'wave', 'bow', 'cheer', 'dance', 'think', 'phone', 'pet'], HOLDS = [null, 'parcel', 'rod'] as const;
/** Names travel as numbers made of their letters, so that a longer list of vehicles changes nothing. */
export const mark = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h ^ (h >>> 16)) & 0xffff; };
const BY_MARK = new Map(VEHICLE_IDS.map(id => [mark(id), id]));
const paintBy = (id: VehicleId, m: number) => [...VEHICLES[id].paints, ...LIMITED_PAINTS.filter(p => p.vehicle === id)].find(p => mark(p.id) === m)?.id ?? '';
const TAU = Math.PI * 2, clamp = (v: number, m: number) => (v > m ? m : v < -m ? -m : v), wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** Nothing in either world lies further out, higher or lower, and nothing goes faster. */
export const FAR = 5000, HIGH = 400, FAST = 130;

export function pack(n: number, at: number, p: Pose, out = new ArrayBuffer(FRAME)): ArrayBuffer {
  const d = new DataView(out), i16 = (o: number, v: number) => d.setInt16(o, Math.round(clamp(v, 32767)), true), i8 = (o: number, v: number) => d.setInt8(o, Math.round(clamp(v, 127)));
  d.setUint8(0, 0x50 + PROTO); d.setUint8(1, p.kind | (p.air !== null ? 4 : 0) | (p.sits ? 8 : 0)); d.setUint16(2, n & 0xffff, true); d.setUint32(4, at >>> 0, true); d.setFloat32(8, p.x, true); d.setFloat32(12, p.z, true);
  i16(16, p.y * 50); d.setUint16(18, Math.round((((p.yaw % TAU) + TAU) % TAU) / TAU * 65535), true); i16(20, p.v * 100); i16(22, p.side * 1000 / (p.kind === 2 ? 1 : 4)); i8(24, p.kind === 1 ? (p.air ?? 0) * 8 : p.steer * 100); i8(25, p.pitch * 100); i8(26, p.roll * 100);
  d.setUint8(27, (p.horn ? 1 : 0) | (p.head ? 2 : 0) | (p.brake ? 4 : 0) | (p.reverse ? 8 : 0) | (p.left ? 16 : 0) | (p.right ? 32 : 0)); d.setUint16(28, p.id ? mark(p.id) : 0, true); d.setUint16(30, p.id ? mark(p.paint) : 0, true); d.setUint8(32, p.with); d.setUint8(33, Math.max(0, EMOTES.indexOf(p.emote))); d.setUint8(34, HOLDS.indexOf(p.hold)); d.setUint8(35, 0);
  return out;
}
/** Null for anything that is not exactly one frame with a place in this world. */
export function unpack(b: unknown): Frame | null {
  if (!(b instanceof ArrayBuffer) || b.byteLength !== FRAME) return null; const d = new DataView(b); if (d.getUint8(0) !== 0x50 + PROTO) return null;
  const k = d.getUint8(1), kind = (k & 3) as Kind, x = d.getFloat32(8, true), z = d.getFloat32(12, true), y = d.getInt16(16, true) / 50, v = d.getInt16(20, true) / 100, f = d.getUint8(27);
  if (k > 15 || f > 63 || !Number.isFinite(x) || !Number.isFinite(z) || Math.abs(x) > FAR || Math.abs(z) > FAR || Math.abs(y) > HIGH || Math.abs(v) > FAST) return null;
  const id = kind === 2 ? BY_MARK.get(d.getUint16(28, true)) : null, e = d.getUint8(33), h = d.getUint8(34), w = d.getUint8(32); if (id === undefined || e >= EMOTES.length || h >= HOLDS.length || (kind === 3 ? w < 1 || w > SEATS : w !== 0)) return null;
  const q = d.getInt8(24);
  return { n: d.getUint16(2, true), at: d.getUint32(4, true), p: { kind, x, z, y, yaw: wrap(d.getUint16(18, true) / 65535 * TAU), v, side: d.getInt16(22, true) / 1000 * (kind === 2 ? 1 : 4), air: k & 4 ? q / 8 : null, steer: kind === 1 ? 0 : q / 100, pitch: d.getInt8(25) / 100, roll: d.getInt8(26) / 100,
    horn: !!(f & 1), head: !!(f & 2), brake: !!(f & 4), reverse: !!(f & 8), left: !!(f & 16), right: !!(f & 32), sits: !!(k & 8), id, paint: id ? paintBy(id, d.getUint16(30, true)) : '', with: w, emote: EMOTES[e], hold: HOLDS[h] } };
}

/** What goes over the sure channel: clothes, one of the ready-made phrases, something new in the garage, and goodbye. Never words of somebody's own. */
export type Event = { t: 'look'; look: Required<Omit<Look, 'duty'>>; /** number plate of the vehicle that is out */ plate?: string } | { t: 'say'; i: number } | /** just bought */ { t: 'got'; what: 'vehicle' | 'home'; id: string } | { t: 'bye' };
export const PHRASES = 24;
export function readEvent(raw: unknown): Event | null {
  if (typeof raw !== 'string' || raw.length > 900) return null; let o: Record<string, unknown>; try { o = JSON.parse(raw); } catch { return null; }
  return event(o);
}
export function event(o: unknown): Event | null {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return null; const e = o as Record<string, unknown>;
  if (e.t === 'look' && e.look && typeof e.look === 'object') { const look = parseLook(e.look), plate = readPlate(e.plate); return plate ? { t: 'look', look, plate } : { t: 'look', look }; }
  if (e.t === 'say' && Number.isInteger(e.i) && (e.i as number) >= 0 && (e.i as number) < PHRASES) return { t: 'say', i: e.i as number };
  if (e.t === 'got' && typeof e.id === 'string' && (e.what === 'vehicle' ? isVehicle(e.id) : e.what === 'home' && !!homeOf(e.id))) return { t: 'got', what: e.what as 'vehicle' | 'home', id: e.id };
  return e.t === 'bye' ? { t: 'bye' } : null;
}

/** What goes through the server's channel. The channel itself says who sent it: everybody has one of their own, and only they may write there. */
export type Signal = /** here I am, or here again */ { k: 'hi'; s: string } | /** you begin, please */ { k: 'yo'; s: string; to: number } | { k: 'offer' | 'answer'; s: string; to: number; n: number; sdp: string }
  | /** a frame, when there is no direct way */ { k: 'at'; s: string; f: string } | { k: 'do'; s: string; e: Event } | /** something about the room changed: ask the server */ { k: 'ask' };
const TAG = /^[a-z0-9]{8,16}$/;
/** Only what a data channel needs: no sound, no picture, nothing oversized. */
export const okSdp = (s: unknown): s is string => typeof s === 'string' && s.length > 40 && s.length < 8000 && s.startsWith('v=0') && /^m=application /m.test(s) && !/^m=(audio|video|text|message)/m.test(s) && (s.match(/^a=candidate:/gm)?.length ?? 0) <= 40;
export function signal(o: unknown): Signal | null {
  if (!o || typeof o !== 'object') return null; const m = o as Record<string, unknown>; if (m.k === 'ask') return { k: 'ask' };
  const s = m.s, to = m.to as number; if (typeof s !== 'string' || !TAG.test(s)) return null; const one = Number.isInteger(to) && to >= 1 && to <= SEATS;
  if (m.k === 'hi') return { k: 'hi', s }; if (m.k === 'yo') return one ? { k: 'yo', s, to } : null;
  if (m.k === 'offer' || m.k === 'answer') return one && Number.isInteger(m.n) && okSdp(m.sdp) ? { k: m.k, s, to, n: m.n as number, sdp: m.sdp } : null;
  if (m.k === 'at') return typeof m.f === 'string' && m.f.length === 48 ? { k: 'at', s, f: m.f } : null;
  if (m.k === 'do') { const e = event(m.e); return e && { k: 'do', s, e }; }
  return null;
}
export const toText = (b: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b)));
export function fromText(s: string): ArrayBuffer | null { try { const t = atob(s), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return b.buffer; } catch { return null; } }

/** So many at once, so many a second. `cut` once far too much was thrown away: whoever keeps flooding is not listened to any more. */
export class Gate {
  private left: number; private last = -1; private over = 0; private rate: number; private burst: number; private most: number;
  constructor(rate: number, burst: number, most = 300) { this.rate = rate; this.burst = this.left = burst; this.most = most; }
  /** @param now seconds */
  ok(now: number): boolean {
    const dt = this.last < 0 ? 0 : Math.max(0, now - this.last); this.last = now; this.left = Math.min(this.burst, this.left + dt * this.rate); this.over = Math.max(0, this.over - dt * 10);
    if (this.left >= 1) { this.left--; return true; } this.over++; return false;
  }
  /** something that made no sense counts more than one too many */ bad(n = 10) { this.over += n; }
  get cut() { return this.over >= this.most; }
}
