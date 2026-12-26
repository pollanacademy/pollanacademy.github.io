/** One room of friends: who is in it, how each of them is reached, and what they sent. It only ever changes itself: money, save, vehicle and place of the player are never touched from here. */
import type { Answer } from '../net/account.ts';
import type { Look } from '../people/types.ts';
import type { Link, LinkSide } from './link.ts';
import { event, fromText, Gate, pack, PROTO, readEvent, signal, still, toText, unpack, type Event, type Pose, type Signal } from './proto.ts';
import { Scout, Track } from './track.ts';
import type { Wire, WireSide } from './wire.ts';

export type World = 'town' | 'island';
interface Row { seat: number; name: string; host: boolean; sid: string; v: number; world: World; here: boolean }
export interface Told { wire: string; seat: number; host: boolean; locked: boolean; /** anybody of the school may come in: no code, no host */ mixed?: boolean; /** devices may connect to each other */ direct: boolean; /** ms between two messages of this player, on average, for friends who are not reached directly; 0: none any more */ gap: number; /** the school's share is used up, for today or for this month */ rest?: 'day' | 'month' | null; world: World; code: string | null; until: number | null; members: Row[] }
/** What the room needs of the world outside, so that it can be tried without one. */
export interface Net {
  call(fn: string, body: object): Promise<Answer<Told>>; wire(id: string, seat: number, on: WireSide): Promise<Wire>; /** null: this browser cannot */ link: ((on: LinkSide) => Link) | null;
  /** seconds */ now(): number; later(f: () => void, ms: number): void; page: string; world: World;
}
export type Why = 'login' | 'waiting' | 'closed' | 'name' | 'often' | 'busy' | 'code' | 'version' | 'world' | 'locked' | 'full' | 'offline' | 'removed' | 'else' | 'none' | 'broken' | 'host' | 'seat';
/** other: another world or another version of the game */
export type Way = 'direct' | 'weak' | 'coming' | 'away' | 'other';

export class Mate {
  readonly track = new Track(); look: Required<Omit<Look, 'duty'>> | null = null; plate: string | null = null; said: { i: number; at: number } | null = null; boast = -1e9; muted = false; /** sent far too much, or nonsense */ cut = false;
  row: Row; link: Link | null = null; readonly born: number; tries = 0; next = 0; /** number of the offer that is under way */ n = 0; heard = -1e9; asked = -1e9; lookOut = false;
  private frames = new Gate(45, 45); private words = new Gate(3, 8, 200); private letters = new Gate(6, 24, 200);
  constructor(row: Row, now: number) { this.row = row; this.born = now; }
  may(what: 'frames' | 'words' | 'letters', now: number, bad = false): boolean { const g = this[what]; if (this.cut) return false; if (bad) g.bad(); const ok = !bad && g.ok(now); if (g.cut) this.cut = true; return ok && !this.cut; }
}

/** Seconds between two questions to the server; how long a direct way may take before the other one helps out. */
const POLL = 20, PATIENCE = 6, AGAIN = [2, 5, 12, 30, 60, 120];
/** Messages through the server in one sitting, then no more: movement, and letters to find each other. */
export const WEAK_MOST = 9000, LETTERS_MOST = 300;

export class Room {
  told: Told | null = null; readonly mates = new Map<number, Mate>(); why: Why | null = null; /** what the server added to its no */ more: { world?: World; newer?: boolean } = {};
  busy = false; /** seconds since the server was last heard is more than half a minute, or the lines are down */ lost = false; onChange: () => void = () => {}; onSay: (m: Mate, i: number) => void = () => {}; /** a friend bought a vehicle or a home */ onGot: (m: Mate, what: 'vehicle' | 'home', id: string) => void = () => {};
  /** clothes and number plate, as they were told last */ private worn = ''; /** sent through the server so far */ readonly spent = { weak: 0, letters: 0 };
  private net: Net; private line: Wire | null = null; private lineId = ''; private turn = 0; private polled = -1e9; private answered = 0; private soon = false; private polling = false; private kept = new Map<number, { from: number; s: Signal; at: number }>();
  private n = 0; private sent = still(); private sentAt = -1e9; private scout = new Scout(); private used = 0; private pose = still(); private posed = -1e9; private spoke = -1e9; private buf = new ArrayBuffer(36);
  constructor(net: Net) { this.net = net; }

  get on() { return !!this.told; }
  get me() { return this.told?.members.find(r => r.seat === this.told!.seat) ?? null; }
  /** Friends that can be seen now. */ way(m: Mate): Way { const r = m.row, now = this.net.now(); return r.v !== PROTO || r.world !== this.net.world ? 'other' : m.link?.open ? 'direct' : !r.here && now - m.heard > 25 ? 'away' : this.told?.direct === false || !this.net.link || m.tries > 1 || now - m.born > PATIENCE ? 'weak' : 'coming'; }
  /** Nobody is reached directly, on purpose: that is the usual way, and no fault. */ get relay() { return !this.net.link || this.told?.direct === false; }
  /** Somebody who is here is reached through the server. */ get weak() { for (const m of this.mates.values()) if (!m.cut && this.way(m) === 'weak') return true; return false; }
  /** Nobody moves for anybody until tomorrow or next month. */ get rest(): 'day' | 'month' | null { return this.told?.gap === 0 ? this.told.rest ?? 'day' : null; }
  /** The share for the slow way is used up: friends there do not see this player move. */ get dry() { return this.weak && (this.told?.gap === 0 || this.spent.weak >= WEAK_MOST); }

  // ---------- in and out ----------
  private async first(fn: string, body: object): Promise<boolean> {
    if (this.busy) return false; this.busy = true; this.why = null; this.more = {}; this.onChange(); const r = await this.net.call(fn, { page: this.net.page, place: this.net.world, proto: PROTO, ...body }); this.busy = false;
    if (r.ok) { if (this.told && this.told.wire !== r.wire) this.close(); await this.apply(r); } else { this.why = r.why as Why; this.more = r as unknown as Room['more']; } this.onChange(); return r.ok;
  }
  open() { return this.first('pw_room_open', {}); }
  /** In with whoever of the school is playing now; alone in such a room, over to the others. */ auto() { return this.first('pw_room_auto', {}); }
  join(word: string) { return this.first('pw_room_join', { word }); }
  /** After a reload: still in it? */ back() { return this.first('pw_room_back', {}); }
  async leave(): Promise<void> { if (!this.told) return; for (const m of this.mates.values()) m.link?.tell('{"t":"bye"}'); this.post({ k: 'ask' }); await new Promise<void>(ok => this.net.later(ok, 60)); this.close(); this.onChange(); await this.net.call('pw_room_leave', {}); this.why = null; this.onChange(); }
  private async host(fn: string, body: object): Promise<boolean> { if (this.busy || !this.told) return false; this.busy = true; this.onChange(); const r = await this.net.call(fn, body); this.busy = false; if (r.ok) { this.post({ k: 'ask' }); await new Promise<void>(ok => this.net.later(ok, 60)); await this.apply(r); } else this.why = r.why as Why; this.onChange(); return r.ok; }
  lock(shut: boolean) { return this.host('pw_room_lock', { shut }); }
  recode() { return this.host('pw_room_code', {}); }
  remove(seat: number) { return this.host('pw_room_remove', { whom: seat }); }
  mute(seat: number, on: boolean) { const m = this.mates.get(seat); if (m) { m.muted = on; m.said = null; this.onChange(); } }
  /** Out, without a word to anybody. */
  close(): void { for (const m of this.mates.values()) m.link?.close(); this.mates.clear(); this.line?.close(); this.line = null; this.lineId = ''; this.turn++; this.told = null; this.lost = false; this.kept.clear(); this.posed = this.sentAt = -1e9; this.scout.forget(); this.used = 0; }

  // ---------- what the server says ----------
  private async apply(t: Told): Promise<void> {
    const now = this.net.now(); this.told = t; this.answered = now; this.lost = false; const here = new Set<number>();
    for (const r of t.members) {
      if (r.seat === t.seat) continue; here.add(r.seat); const m = this.mates.get(r.seat);
      if (m && m.row.sid === r.sid) { m.row = r; continue; }
      m?.link?.close(); const f = new Mate(r, now); if (m) { f.muted = m.muted && m.row.name === r.name; } this.mates.set(r.seat, f);
    }
    for (const [s, m] of this.mates) if (!here.has(s)) { m.link?.close(); this.mates.delete(s); }
    if (this.lineId !== t.wire) {
      this.line?.close(); this.line = null; this.lineId = t.wire; const turn = ++this.turn;
      try { const w = await this.net.wire(t.wire, t.seat, { heard: (s, o) => { if (turn === this.turn) this.heard(s, o); }, turned: up => { if (turn === this.turn) this.turned(up); } }); if (turn !== this.turn) w.close(); else { this.line = w; if (w.up) this.turned(true); } } catch { if (turn === this.turn) this.lineId = ''; }
    }
    for (const [s, k] of this.kept) { this.kept.delete(s); if (now - k.at < 15) this.letter(k.from, k.s, false); }
  }
  private turned(up: boolean) { if (up) { if ([...this.mates.values()].some(m => !m.link?.open) || !this.mates.size) this.post({ k: 'hi', s: this.net.page }); for (const m of this.mates.values()) { m.lookOut = false; m.next = Math.min(m.next, this.net.now()); } } this.onChange(); }
  private post(s: Signal): boolean { if (!this.line?.up) return false; if (s.k === 'at' || s.k === 'do') { if (this.spent.weak >= WEAK_MOST || this.told?.gap === 0) return false; this.spent.weak++; this.used++; } else { if (this.spent.letters >= LETTERS_MOST) return false; this.spent.letters++; } return this.line.send(s); }
  /** Ask the server again, soon: a crowd of reasons makes one question. */
  ask(ms = 300) { if (this.soon || !this.told) return; this.soon = true; this.net.later(() => { this.soon = false; void this.poll(); }, Math.max(ms, (this.polled + 2 - this.net.now()) * 1000)); }
  private async poll(): Promise<void> {
    if (!this.told || this.polling) return; this.polling = true; this.polled = this.net.now(); const turn = this.told.wire, sent = this.used; this.used = 0; const r = await this.net.call('pw_room_state', { page: this.net.page, sent }); this.polling = false; if (!r.ok) this.used += sent; if (!this.told || this.told.wire !== turn) return;
    if (r.ok) await this.apply(r); else if (r.why !== 'offline') { this.close(); this.why = r.why as Why; } this.onChange();
  }

  // ---------- letters ----------
  private heard(seat: number, o: unknown): void {
    const now = this.net.now(), m = this.mates.get(seat), s = signal(o); if (m?.cut) return;
    if (!s) { m?.may('letters', now, true); return; } if (m && !m.may(s.k === 'at' ? 'frames' : s.k === 'do' ? 'words' : 'letters', now)) return; this.letter(seat, s, true);
  }
  private letter(seat: number, s: Signal, fresh: boolean): void {
    const now = this.net.now(), m = this.mates.get(seat); if (s.k === 'ask') return this.ask();
    if (!m || m.row.sid !== s.s) { if (fresh) { if (s.k !== 'at' && s.k !== 'do') this.kept.set(seat, { from: seat, s, at: now }); this.ask(); } return; } // a new page: first hear from the server who that is
    m.heard = now; if (this.way(m) === 'other') return;
    if (s.k === 'at') { const b = fromText(s.f), f = b && unpack(b); if (!f) m.may('frames', now, true); else if (!m.link?.open) m.track.push(f, now, true); }
    else if (s.k === 'do') this.did(m, s.e);
    else if (s.k === 'hi') { m.tries = 0; m.next = 0; m.lookOut = false; this.scout.forget(); m.asked = now; if (m.link && !m.link.open) { m.link.close(); m.link = null; } this.meet(m, true); }
    else if (s.to !== this.told!.seat) return;
    else if (s.k === 'yo') { if (!m.link?.open) { m.link?.close(); m.link = null; m.next = 0; this.meet(m); } }
    else if (s.k === 'offer') { if (this.told!.seat < seat || !this.told!.direct || !this.net.link) return; m.link?.close(); m.n = s.n; const l = this.dial(m); void l.answer(s.sdp).then(sdp => { if (m.link === l && sdp) this.post({ k: 'answer', s: this.net.page, to: seat, n: s.n, sdp }); }, () => this.broke(m, l)); }
    else if (s.k === 'answer') { const l = m.link; if (l && s.n === m.n && this.told!.seat < seat) void l.accept(s.sdp).catch(() => this.broke(m, l)); }
  }
  /** The lower seat begins, the other one asks it to. `known`: the other one has just said hello and knows. */
  private meet(m: Mate, known = false): void {
    const t = this.told, now = this.net.now(); if (!t || !t.direct || !this.net.link || m.cut || m.link || now < m.next || !this.line?.up || !(m.row.here || now - m.heard < 25) || this.way(m) === 'other') return;
    m.next = now + AGAIN[Math.min(m.tries, AGAIN.length - 1)]; if (m.tries++ >= 8 && !known) return;
    if (t.seat > m.row.seat) { this.post({ k: 'yo', s: this.net.page, to: m.row.seat }); return; }
    const l = this.dial(m), n = ++m.n; void l.offer().then(sdp => { if (m.link === l && sdp) this.post({ k: 'offer', s: this.net.page, to: m.row.seat, n, sdp }); }, () => this.broke(m, l));
  }
  private dial(m: Mate): Link {
    const l: Link = this.net.link!({
      opened: () => { m.tries = 0; m.next = 0; if (this.worn) l.tell(this.worn); this.sentAt = -1e9; this.onChange(); },
      frame: b => { const now = this.net.now(); if (!m.may('frames', now)) return this.guard(m); const f = unpack(b); if (!f) { m.may('frames', now, true); return this.guard(m); } m.heard = now; m.track.push(f, now); },
      told: s => { const now = this.net.now(); if (!m.may('words', now)) return this.guard(m); const e = readEvent(s); if (!e) { m.may('words', now, true); return this.guard(m); } m.heard = now; this.did(m, e); },
      lost: () => this.broke(m, l),
    }); m.link = l; return l;
  }
  private guard(m: Mate) { if (m.cut && m.link) { m.link.close(); m.link = null; m.track.clear(); this.onChange(); } }
  private broke(m: Mate, l: Link) { if (m.link !== l) return; l.close(); m.link = null; m.next = this.net.now() + AGAIN[Math.min(m.tries, AGAIN.length - 1)]; this.onChange(); }
  private did(m: Mate, e: Event) { if (e.t === 'look') { m.look = e.look; m.plate = e.plate ?? null; } else if (e.t === 'bye') { m.link?.close(); m.link = null; m.next = this.net.now() + 8; m.track.clear(); m.heard = -1e9; this.ask(); } else if (e.t === 'got') { const now = this.net.now(); if (m.muted || now - m.boast < 8) return; m.boast = now; this.onGot(m, e.what, e.id); return; } else if (!m.muted) { m.said = { i: e.i, at: this.net.now() }; this.onSay(m, e.i); } this.onChange(); }

  // ---------- what this player does ----------
  wear(l: Look, plate?: string) { const s = JSON.stringify({ t: 'look', look: l, plate }); if (s === this.worn) return; this.worn = s; for (const m of this.mates.values()) { m.link?.tell(s); m.lookOut = false; } this.scout.forget(); }
  private spread(e: Event) { const s = JSON.stringify(e); let slow = false; for (const m of this.mates.values()) if (m.link?.open) m.link.tell(s); else if (this.way(m) === 'weak') slow = true; if (slow) this.post({ k: 'do', s: this.net.page, e }); }
  /** One of the ready-made phrases. */
  say(i: number): boolean { const now = this.net.now(), e = event({ t: 'say', i }); if (!this.told || now - this.spoke < 1.2 || !e) return false; this.spoke = now; this.spread(e); return true; }
  /** Friends hear what was bought, never for how much. */
  got(what: 'vehicle' | 'home', id: string) { const e = event({ t: 'got', what, id }); if (this.told && e) this.spread(e); }
  /** Every frame, or once a second while nothing is drawn. */
  move(p: Pose): void {
    if (!this.told || !this.mates.size) return; const now = this.net.now(); Object.assign(this.pose, p); this.posed = now; let near = false, slow = false; for (const m of this.mates.values()) { if (m.cut) continue; if (m.link?.open) near = true; else if (this.way(m) === 'weak') slow = true; }
    if (near) { const fresh = differs(this.sent, p, 0.01), jolt = kinds(this.sent, p), every = fresh ? (p.kind === 2 ? 0.05 : 1 / 15) : 0.5; if (jolt || now - this.sentAt >= every - 0.004) { Object.assign(this.sent, p); this.sentAt = now; pack(++this.n, now * 1000, p, this.buf); for (const m of this.mates.values()) if (!m.cut) m.link?.move(this.buf); } }
    // through the server only what friends could not guess, and never more than it allows
    const gap = this.told.gap / 1000; if (!slow || !gap || !this.line?.up) return; let far = Infinity, bare = false;
    for (const m of this.mates.values()) if (!m.cut && this.way(m) === 'weak') { const q = m.track.pose; if (!m.lookOut) bare = true; far = Math.min(far, m.track.empty ? 0 : q.kind ? Math.hypot(q.x - p.x, q.z - p.z) : 400); }
    if (!this.scout.due(p, now, gap, far)) return; if (bare && this.worn) { for (const m of this.mates.values()) m.lookOut = true; this.post({ k: 'do', s: this.net.page, e: JSON.parse(this.worn) as Event }); }
    if (this.post({ k: 'at', s: this.net.page, f: toText(pack(++this.n, now * 1000, p)) })) this.scout.sent(p, now, gap);
  }
  /** Once a second. @param hidden the page is in the background */
  tick(hidden = false): void {
    const t = this.told; if (!t) return; const now = this.net.now(); if (now - this.polled >= (this.lost ? 6 : POLL)) void this.poll(); if (!this.lineId) this.ask();
    const lost = now - this.answered > 32 || (!this.line?.up && now - this.answered > 1 && [...this.mates.values()].some(m => !m.link?.open)); if (lost !== this.lost) { this.lost = lost; this.onChange(); }
    for (const m of this.mates.values()) { if (m.cut) { this.guard(m); continue; } if (now - m.asked > 2.5 && now - m.born > (t.seat < m.row.seat ? 1 : 3)) this.meet(m); }
    if (now - this.posed > 0.9 && this.posed > 0) { if (hidden) this.pose.kind = 0; this.pose.v = this.pose.side = 0; this.pose.horn = false; const at = this.posed; this.move(this.pose); this.posed = at; }
  }
  /** The network or the page came back. */
  wake(): void { if (!this.told) return; for (const m of this.mates.values()) { m.next = 0; m.tries = Math.min(m.tries, 1); } this.polled = -1e9; this.ask(0); }
}
const kinds = (a: Pose, b: Pose) => a.kind !== b.kind || a.horn !== b.horn || a.emote !== b.emote || a.sits !== b.sits || a.id !== b.id || (a.air === null) !== (b.air === null) || a.hold !== b.hold;
const differs = (a: Pose, b: Pose, e: number) => kinds(a, b) || Math.abs(a.x - b.x) > e || Math.abs(a.z - b.z) > e || Math.abs(a.y - b.y) > 0.05 || Math.abs(Math.atan2(Math.sin(a.yaw - b.yaw), Math.cos(a.yaw - b.yaw))) > 0.03 || Math.abs(a.v - b.v) > 0.1 || a.head !== b.head || a.brake !== b.brake || a.left !== b.left || a.right !== b.right || a.paint !== b.paint;
