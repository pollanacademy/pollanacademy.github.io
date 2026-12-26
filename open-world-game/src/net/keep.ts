import { newState, parseSave } from '../core/economy.ts';
import type { GameState } from '../core/types.ts';
import { enabled, onUser, rpc, sendLast, signIn, signOut, storedUid, type SignedIn } from './account.ts';
import { bodyOf, choose, fits, isLate, isOurs, mark, owned, pageOf, pause, readNote, reads, sendAt, SOON, tagged, tagOf, tidyName, type Note, type Online, type Trouble } from './sync.ts';

// Keeps the game: in this browser always, and online for somebody who is logged in. A guest's save stays where it always was; each account has a
// place of its own beside it, so that accounts on a shared computer never mix. The game knows only raw(), settle(), write() and leave().
const SAVE = 'bennang-save-v1', OLD_SAVE = 'catco-save-v1', ASIDE = `${SAVE}:guest-backup`, CLAIM = `${SAVE}:guest-claim`;
const mine = (uid: string) => `${SAVE}:${uid}`, noteOf = (uid: string) => `${mine(uid)}:sync`, spareOf = (uid: string) => `${mine(uid)}:old`;
export const store = {
  get(k: string) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* private mode or full: play on without saving */ } },
  del(k: string) { try { localStorage.removeItem(k); } catch { /* same */ } },
};
/** The town keeps its own save. The first time, it picks up what was earned while the two games were one, and leaves that save alone. */
const guestSave = () => store.get(SAVE) ?? store.get(OLD_SAVE);
const readable = (t: string | null) => !!parseSave(t);
/** A new game that somebody asked for: a save like any other online, no save at all to the game. */
const isFresh = (t: string | null) => { try { return JSON.parse(t ?? 'null')?.fresh === true; } catch { return false; } };
/** At the start the loading picture waits this long for the online save. */
const PATIENCE = 4000;
const PAGE = Math.random().toString(36).slice(2, 10); let count = 0;
const newTag = () => `${PAGE}.${++count}`;

interface Got { online: Online; text: string | null; at: number; name?: string }
export interface Side { text: string; at: number }
export type Status = /** another tab has gone on with this game */ 'tab' | 'off' | 'guest' | 'wait' | 'ok' | 'name' | 'ask' | 'newer' | 'broken' | 'waiting' | 'ended' | 'offline' | 'fast';
/** What the game does for this file. */
export interface Host { save(): void; /** something was played since the page opened */ started(): boolean }

export class Keep {
  uid = storedUid();
  note: Note = readNote(null);
  /** both have changed, and the player has to say which one goes on */
  question: { here: Side; online: Side; got: Got } | null = null;
  /** when the last save reached the server, 0: not since the page opened */
  savedAt = 0;
  onChange?: () => void;
  host: Host = { save() {}, started: () => false };
  /** the title is on the screen, so questions may be asked */
  ready = false;

  private text: string | null = null;
  private plain = '';      // the last save as the game wrote it
  private seen = '';       // the tag of the save that this page last read or wrote in its place
  private stale = false;   // another tab has written there since
  known = false;           // compared with the online save since the page opened
  private runs = true;     // the page plays the game of `uid`
  closed = false; private busy: Promise<void> | null = null; private timer = 0;
  private why: Trouble | 'ended' | 'newer' | 'unread' | null = null;
  private tries = 0; private retry = 0; private last = 0; private urgent = false; private had = -1; private since = 0;
  private first: Promise<Got | string> | null = null; private asked = 0;

  constructor() {
    if (this.uid) this.become(this.uid); else this.look();
    if (typeof addEventListener === 'function') addEventListener('storage', e => { if (e.key === this.place && e.newValue !== null && tagOf(e.newValue) !== this.seen) this.moved(); });
    if (!enabled) return;
    onUser.call = uid => { if (!this.uid || this.closed) return; if (uid !== this.uid) this.end(); else if (this.why === 'ended') { this.why = null; this.known = false; this.retry = 0; this.plan(); this.tell(); } };
    addEventListener('online', () => { if (this.why === 'offline') { this.retry = 0; this.plan(); } });
  }
  get status(): Status {
    if (this.stale) return 'tab'; if (!enabled) return 'off'; if (!this.uid) return 'guest';
    if (this.why === 'ended') return 'ended'; if (this.question) return 'ask';
    if (this.why === 'newer') return 'newer'; if (this.why === 'unread') return 'broken'; if (this.why === 'waiting') return 'waiting';
    if (this.known && !this.note.name) return 'name';
    return this.why === 'offline' || this.why === 'fast' ? this.why : this.why === 'broken' ? 'offline' : this.known ? 'ok' : 'wait';
  }
  /** Something has been waiting for the server for more than five minutes. */
  get late() { return !!this.uid && this.status !== 'waiting' && isLate(this.since, Date.now()); }

  // ---------- for the game ----------
  /** What to begin with, before anything is known of the online save. */
  raw(): string | null { const t = this.uid ? this.text : guestSave(); return isFresh(t) ? null : t; }
  /** Ask for the online save while the town is being built. */
  begin(): void { if (this.uid) { this.asked = Date.now(); this.first = this.load(this.uid); } }
  /** What to play instead of raw(), or null to stay with it. Waits four seconds at most, counted from begin(). */
  async settle(): Promise<{ raw: string | null } | null> {
    const uid = this.uid, first = this.first; if (!uid || !first) return null;
    const got = await Promise.race([first, new Promise<null>(r => setTimeout(r, Math.max(0, PATIENCE - (Date.now() - this.asked)), null))]);
    if (got === 'login') { this.uid = null; this.text = null; this.note = readNote(null); this.look(); return { raw: this.raw() }; }
    if (got === null || typeof got === 'string') {
      if (!readable(this.text)) this.pour();
      if (got) { this.trouble(got as Trouble); this.plan(); } else this.busy = first.then(g => this.compare(g)).finally(() => { this.busy = null; this.plan(); });
    } else { this.take(got); this.plan(); }
    return { raw: this.raw() };
  }
  /** Every save of the game comes through here. */
  write(text: string, s: GameState): void {
    if (this.closed || !this.runs || this.stale) return;
    if (tagOf(store.get(this.place)) !== this.seen) return this.moved();
    if (text === this.plain) return;
    this.plain = text; text = tagged(text, newTag()); store.set(this.place, text); this.look();
    if (!this.uid) return;
    this.text = text;
    this.note.at = Date.now(); this.note.dirty = true; this.since ||= Date.now(); this.jot();
    const n = owned(s); if (this.had >= 0 && n > this.had) this.urgent = true; this.had = n;
    this.plan();
  }
  /** The page goes out of sight, or for good. */
  leave(forGood: boolean): void {
    if (!this.uid || !this.text || !this.known || !this.note.dirty || !this.note.name || this.busy || !this.free || Date.now() < this.retry) return;
    if (!forGood) { if (Date.now() - this.last > SOON) this.step(); return; }
    this.note.sent = pageOf(tagOf(this.text)); this.jot();
    const body = bodyOf(this.text, this.note.rev); sendLast(this.uid, body, fits(body));
  }

  // ---------- for the panel ----------
  async login(typed: string, password: string, staff: boolean): Promise<SignedIn> {
    const r = await signIn(typed, password, staff); if ('uid' in r) await this.join(r.uid);
    return r;
  }
  /** Somebody has logged in while the game was open. */
  private async join(uid: string): Promise<void> {
    const got = await this.load(uid, 10000); if (got === 'login') return;
    this.host.save(); clearTimeout(this.timer); await this.busy; if (this.stale) return this.again();
    const from = this.uid, ran = this.text ?? guestSave();
    if (from === uid) { this.why = null; await this.compare(got); this.plan(); return; }
    this.become(uid);
    let same: boolean; // the page already plays what this account goes on with
    if (typeof got === 'string') { const has = readable(this.text); same = !has && this.pour() ? true : !has && !readable(ran); this.trouble(got as Trouble); }
    else { const c = this.take(got); if (c === 'ask') { this.runs = false; return this.tell(); } same = c === 'guest' || (c === 'new' && !readable(ran)); }
    if (from !== null || !same) return this.again();
    this.plan(); this.tell();
  }
  async rename(raw: string): Promise<'ok' | string> {
    const n = tidyName(raw); if (!n || !this.uid) return 'name';
    const a = await rpc<{ name: string }>(this.uid, 'pw_rename', JSON.stringify({ new_name: n }));
    if (!a.ok) { if (a.why === 'login') this.end(); return a.why; }
    this.note.name = a.name; this.jot(); this.retry = 0; this.urgent = true; this.plan(); this.tell(); return 'ok';
  }
  /** The name is asked for by itself only once on a device. */
  didAsk(): void { this.note.asked = true; this.jot(); }
  async pick(which: 'here' | 'online'): Promise<void> {
    const q = this.question, uid = this.uid; if (!q || !uid) return;
    this.question = null; this.known = true;
    if (which === 'online') { store.set(spareOf(uid), q.here.text); this.put(q.got); return this.again(); }
    store.set(spareOf(uid), q.online.text); this.note.rev = q.got.online.rev; this.note.dirty = true; this.jot(); this.retry = 0; this.urgent = true; this.last = 0;
    if (this.runs) { this.plan(); return this.tell(); }
    this.again();
  }
  /** The question stays for the next time. If the page plays something else than this account, begin again with the account's own game. */
  later(): void { if (this.question && !this.runs) this.again(); }
  /** There is a game on this device to put in the place of a damaged one. */
  get hasLocal() { return readable(this.text); }
  /** The online save cannot be read by anybody any more, and the player wants to go on with the game of this device. */
  async replace(): Promise<void> {
    if (!this.uid || this.why !== 'unread') return; this.why = null;
    const got = await this.load(this.uid); if (typeof got === 'string') { this.why = 'unread'; return this.tell(); }
    if (got.text) store.set(spareOf(this.uid), got.text);
    this.note.rev = got.online.rev; this.note.dirty = true; this.jot(); this.known = true; this.retry = 0; this.plan(); this.tell();
  }
  async logout(): Promise<void> {
    this.host.save(); clearTimeout(this.timer); if (this.stale) return this.again();
    const send = async () => { await this.busy; if (this.known && this.note.dirty && this.free && this.note.name) await this.send(); };
    await Promise.race([send(), new Promise(r => setTimeout(r, 4000))]);
    this.closed = true; await signOut(); location.reload();
  }
  /** A new game, here and online. Tells the server first; without it, the new game goes up later like any other change. */
  async reset(): Promise<void> {
    if (!this.uid) return; const uid = this.uid; clearTimeout(this.timer); await this.busy; this.closed = true;
    const text = tagged(JSON.stringify({ v: 1, s: newState(), mask: '', pos: [], fresh: true }), newTag());
    if (this.text) store.set(spareOf(uid), this.text);
    store.set(mine(uid), text); Object.assign(this.note, { dirty: true, at: Date.now(), sent: PAGE }); this.jot();
    for (let i = 0; i < 2; i++) {
      const a = await rpc<{ rev: number }>(uid, 'pw_save', bodyOf(text, this.note.rev), 8000);
      if (a.ok) { this.note.rev = a.rev; this.note.dirty = false; this.jot(); this.sent(uid); break; }
      if (a.why !== 'other') break;
      const got = await this.load(uid, 8000); if (typeof got === 'string') break; this.note.rev = got.online.rev; this.jot();
    }
    location.reload();
  }

  // ---------- inside ----------
  /** Nothing stands in the way of sending. */
  private get free() { return !this.closed && !this.stale && this.runs && !this.question && this.why !== 'ended' && this.why !== 'newer' && this.why !== 'unread'; }
  private tell() { this.onChange?.(); }
  private jot() { if (this.uid && !this.stale) store.set(noteOf(this.uid), JSON.stringify(this.note)); }
  /** Where the game of this page is kept in the browser. */
  private get place() { return this.uid ? mine(this.uid) : SAVE; }
  private look() { this.seen = tagOf(store.get(this.place)); }
  /** Another tab plays this game now. Its save is the newer one: this page writes nothing any more, here or online, until it is loaded again. */
  private moved() { if (this.stale || this.closed) return; this.stale = true; clearTimeout(this.timer); this.tell(); }
  /** Play on in this tab. A new tag on the save makes the other tab rest, even if it saves every few seconds while this one loads. */
  playHere(): void { const t = store.get(this.place); if (t?.startsWith('{')) store.set(this.place, tagged(t, newTag())); this.again(); }
  private again() { this.closed = true; clearTimeout(this.timer); this.jot(); location.reload(); }
  private end() { this.why = 'ended'; clearTimeout(this.timer); this.tell(); }
  private trouble(why: Trouble | string) {
    if (why === 'login') return this.end();
    this.why = why === 'fast' || why === 'waiting' || why === 'broken' ? why : 'offline'; this.retry = Date.now() + pause(this.why, ++this.tries); this.tell();
  }
  private become(uid: string) {
    this.uid = uid; this.text = store.get(mine(uid)); this.note = readNote(store.get(noteOf(uid))); this.look(); this.plain = ''; if (this.seen) this.note.base = this.seen;
    this.known = false; this.why = null; this.question = null; this.tries = this.retry = this.last = 0; this.had = -1; this.since = this.note.dirty ? Date.now() : 0;
  }
  private async load(uid: string, ms?: number): Promise<Got | string> {
    const a = await rpc<{ name: string | null; rev: number; save: Record<string, unknown> | null; at?: string }>(uid, 'pw_load', '{}', ms);
    if (!a.ok) return a.why;
    const { w, ...save } = a.save ?? {}, tag = typeof w === 'string' ? w : newTag(), text = a.save ? tagged(JSON.stringify(save), tag) : null;
    return { online: { rev: a.rev, read: reads(a.save, readable(text)), tag }, text, at: Date.parse(a.at ?? '') || 0, name: a.name ?? undefined };
  }
  /** Progress played without an account, unless another account has a claim to it. */
  private get spareGuest() { const c = store.get(CLAIM); return readable(guestSave()) && (!c || c.startsWith(`${this.uid} `)); }
  /** Copy the guest's progress into this account. It is moved out of the guest's place only when the server has it (sent). Until then no other account may take it. */
  private pour(): boolean {
    if (!this.uid || !this.spareGuest) return false;
    const g = guestSave()!; this.text = tagged(g, newTag()); store.set(mine(this.uid), this.text); this.look(); store.set(CLAIM, `${this.uid} ${mark(g)}`);
    this.note.rev = 0; this.note.dirty = false; this.note.at = Date.now(); this.jot(); return true;
  }
  private claim(uid: string): 'same' | 'other' | null { const c = store.get(CLAIM); return !c?.startsWith(`${uid} `) ? null : c === `${uid} ${mark(guestSave() ?? '')}` ? 'same' : 'other'; }
  /** A save has reached the server. */
  private sent(uid: string) {
    this.savedAt = this.last = Date.now(); this.tries = 0; this.why = null;
    if (this.claim(uid) === 'same') { store.set(ASIDE, guestSave()!); store.set(SAVE, ''); store.del(CLAIM); } // empty, not gone: a missing save would fetch the old one again
  }
  /** The online save takes the place of the one here. */
  private put(g: Got) {
    const uid = this.uid!; this.text = g.text; store.set(mine(uid), g.text!); this.look(); this.note.base = this.seen;
    this.note.rev = g.online.rev; this.note.dirty = false; this.note.at = g.at; delete this.note.sent; this.jot(); this.since = 0; this.had = -1;
    if (this.claim(uid) === 'same') store.del(CLAIM); // the guest's progress was not needed
  }
  /** Compare with the online save and do what follows for the storage. */
  private take(got: Got) {
    const { online } = got, n = this.note; n.name = got.name; this.why = null; this.tries = 0;
    const c = choose(readable(this.text), n, this.spareGuest, online);
    if (c === 'hold') { this.why = online.read === 'newer' ? 'newer' : 'unread'; return c; }
    if (c === 'ask') { this.question = { here: { text: this.text!, at: n.at }, online: { text: got.text!, at: got.at }, got }; return c; }
    this.known = true;
    if (c === 'online') this.put(got); else if (c === 'guest') this.pour();
    else if (online.read !== 'none' && isOurs(n, online)) n.rev = online.rev;
    if (online.read === 'none') { n.rev = online.rev; n.dirty = c !== 'new'; if (n.dirty) this.since ||= Date.now(); }
    this.jot(); return c;
  }
  /** The same while the game is open already. */
  private async compare(got: Got | string): Promise<void> {
    if (this.closed || this.stale) return; if (typeof got === 'string') return this.trouble(got);
    if (this.host.started()) { this.host.save(); if (this.stale) return; if (this.text) this.note.dirty = true; } // what is on the screen is never taken away without asking
    const c = this.take(got); if (c === 'online' || c === 'guest') return this.again();
    this.tell();
  }
  private plan(): void {
    clearTimeout(this.timer); if (!this.uid || this.busy || !this.free) return;
    if (this.known && (!this.note.dirty || !this.text || !this.note.name)) return;
    const at = this.known ? sendAt(this.last, this.retry, this.urgent) : this.retry;
    this.timer = window.setTimeout(() => this.step(), Math.max(0, at - Date.now()));
  }
  private step(): void {
    clearTimeout(this.timer); if (this.busy || !this.free || !this.uid) return;
    this.busy = (this.known ? this.send() : this.load(this.uid).then(g => this.compare(g))).finally(() => { this.busy = null; this.plan(); });
  }
  private async send(): Promise<void> {
    const uid = this.uid!, text = this.text!, began = Date.now(), body = bodyOf(text, this.note.rev);
    this.note.sent = pageOf(tagOf(text)); this.jot();
    const a = await rpc<{ rev: number }>(uid, 'pw_save', body, undefined, fits(body)); if (this.stale || (this.closed && !a.ok)) return;
    if (a.ok) {
      this.note.rev = a.rev; this.urgent = false; if (this.text === text) { this.note.dirty = false; this.since = 0; } else this.since = began;
      this.sent(uid); this.jot(); return this.tell();
    }
    if (a.why === 'other') { this.known = false; return this.compare(await this.load(uid)); }
    if (a.why === 'name') { delete this.note.name; this.jot(); return this.tell(); }
    this.trouble(a.why);
  }
}
export const keep = new Keep();
