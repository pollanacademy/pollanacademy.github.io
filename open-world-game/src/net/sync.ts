// Which saved game counts, and when to send it. Only decisions: no storage, no clock, no network. src/net/keep.ts acts on them.

/** The note kept beside the save of an account on this device. */
export interface Note {
  /** the online save this one grew out of; 0: none yet */ rev: number;
  /** played since then */ dirty: boolean;
  /** when it was written here */ at: number;
  /** which page load wrote what was sent last: an answer can get lost although the save arrived */ sent?: string;
  /** the tag of the save this page began with: another tab may have sent it meanwhile */ base?: string;
  /** the character's name, to show while offline */ name?: string;
  /** the name was asked for on this device */ asked?: boolean;
}
/** What pw_load brought. `read` says whether this version of the game can open it. */
export interface Online { rev: number; read: 'none' | 'ok' | 'newer' | 'broken'; /** its tag */ tag?: string }
export type Choice =
  /** go on with the save of this account on this device */ | 'local'
  /** take the online one */ | 'online'
  /** what was played without an account moves in */ | 'guest'
  /** nothing anywhere */ | 'new'
  /** both have changed: the player decides */ | 'ask'
  /** the online save cannot be opened here and must not be lost */ | 'hold';

/** `local`: is there a readable save of this account here. `guest`: is there progress without an account that nobody else has a claim to. */
export function choose(local: boolean, note: Note, guest: boolean, online: Online): Choice {
  if (online.read === 'none') return local ? 'local' : guest ? 'guest' : 'new';
  if (online.read !== 'ok') return 'hold';
  if (!local) return 'online';
  if (online.rev !== note.rev && online.tag?.startsWith('gift.')) return 'online'; // changed by the school for this player: no device may write its older one over it
  if (isOurs(note, online)) return 'local';
  return note.dirty ? 'ask' : 'online';
}
/** The online save is the one this device knows, or sent itself without hearing back. */
export const isOurs = (note: Note, online: Online) => online.rev === note.rev || (!!online.tag && (pageOf(online.tag) === note.sent || online.tag === note.base));

// Every save carries a tag in front, `{"w":"page.number",...`: which page load wrote it, and its how many-th save. So a tab notices before it writes
// that another tab has gone on with the same game, and never puts its own older one over it.
export const tagOf = (save: string | null) => /^\{"w":"([\w.-]{1,40})"/.exec(save ?? '')?.[1] ?? '';
export const pageOf = (tag: string) => tag.split('.')[0];
export const tagged = (save: string, tag: string) => { const t = tagOf(save); return `{"w":"${tag}",${save.slice(t ? t.length + 8 : 1)}`; };

const MIN = 60_000;
/** Between two saves; after something big was bought; and the longest pause between two tries. */
export const EVERY = MIN, SOON = 5_000, LONGEST = 5 * MIN;
/** A sign appears only when what was played has been waiting for this long. */
export const OLD = 5 * MIN;
export type Trouble = /** no answer */ 'offline' | /** more than the server lets in at once */ 'fast' | /** the account is not approved yet */ 'waiting' | /** the server cannot read it */ 'broken';
/** How long to wait before try number `n` (from 1). */
export function pause(why: Trouble, n: number): number {
  if (why === 'waiting' || why === 'broken') return LONGEST;
  return Math.min(LONGEST, (why === 'fast' ? 2 * MIN : 10_000) * 2 ** Math.min(8, n - 1));
}
/** When to send next. `last`: the last save that arrived, `retry`: not before this, `urgent`: something big was bought. */
export const sendAt = (last: number, retry: number, urgent: boolean) => Math.max(last + (urgent ? SOON : EVERY), retry);
export const isLate = (dirtySince: number, now: number) => dirtySince > 0 && now - dirtySince > OLD;

/** Browsers send at most 64 KB while a page closes, counted over everything on its way. */
export const KEEPALIVE = 60_000;
/** The body of pw_save. The save goes in as it is. */
export const bodyOf = (save: string, seen: number) => `{"new_save":${save},"seen":${seen}}`;
export const fits = (body: string) => new TextEncoder().encode(body).length < KEEPALIVE;

/** Can this version open it? `ok` is the answer of parseSave. */
export function reads(save: unknown, ok: boolean): Online['read'] {
  if (save === null || save === undefined) return 'none';
  const v = (save as { v?: unknown }).v;
  return ok ? 'ok' : typeof v === 'number' && v > 1 ? 'newer' : 'broken';
}
/** Vehicles and homes, to notice when one more is bought. */
export function owned(s: { garage?: { owned?: object }; home?: { owned?: object } }): number {
  const n = (o?: object) => (o ? Object.keys(o).length : 0);
  return n(s.garage?.owned) + n(s.home?.owned);
}
/** A short mark of a text, to see whether it is still the same one. */
export function mark(s: string): string {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return `${s.length}.${(h >>> 0).toString(36)}`;
}
export function readNote(raw: string | null): Note {
  try {
    const d = JSON.parse(raw ?? '{}') as Partial<Note>, n = (v: unknown) => (typeof v === 'number' && isFinite(v) && v > 0 ? v : 0);
    return { rev: Math.floor(n(d.rev)), dirty: d.dirty === true, at: n(d.at), ...(typeof d.sent === 'string' && { sent: d.sent }), ...(typeof d.base === 'string' && { base: d.base }), ...(typeof d.name === 'string' && { name: d.name }), ...(d.asked === true && { asked: true }) };
  } catch { return { rev: 0, dirty: false, at: 0 }; }
}

/** What was typed into the login field, as the hidden address the school's site uses (portal.js). Phone numbers for families; staff may use a username. */
export function loginFor(typed: string, staff: boolean): string | null {
  let d = typed.replace(/[\s.\-()]/g, '');
  if (d.startsWith('+84')) d = '0' + d.slice(3); else if (d.startsWith('84') && d.length === 11) d = '0' + d.slice(2);
  if (/^0\d{9}$/.test(d)) return d + '@phone.pollan.invalid';
  const u = typed.trim().toLowerCase();
  return staff && /^[a-z0-9._]{3,30}$/.test(u) ? u + '@staff.pollan.invalid' : null;
}
/** Tidied like the server does it, or null when it cannot be a name. The server has the last word. */
export function tidyName(raw: string): string | null {
  const n = raw.normalize('NFC').replace(/\s+/g, ' ').trim(), len = [...n].length;
  return len >= 1 && len <= 16 && /[\p{L}\p{N}]/u.test(n) ? n : null;
}
