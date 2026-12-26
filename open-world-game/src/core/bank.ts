/** What came in and what went out, for the bank on the phone. Rules only, no drawing. */
export const WHYS = ['parcel', 'fare', 'fish', 'shell', 'star', 'book', 'vehicle', 'paint', 'clothes', 'home', 'furniture', 'cafe', 'fit', 'gear', 'fine', 'other'] as const;
export type Why = (typeof WHYS)[number];
/** One line of the account: when (ms), how many coins, what for, and which one: a house, a fish, a vehicle. */
export interface Entry { t: number; n: number; why: Why; ref?: string }
export interface BankSave { list: Entry[]; /** sums of one day, by its number */ day: number; in: number; out: number }
export const newBank = (): BankSave => ({ list: [], day: 0, in: 0, out: 0 });
export const KEEP = 60;
const dayOf = (t: number) => { const d = new Date(t); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };

/** Watches the purse. Whoever changes it says what for; whatever nobody explained is still written down. */
export class Ledger {
  private s: () => { money: number; bank: BankSave }; private seen: number; private now: () => number;
  constructor(s: () => { money: number; bank: BankSave }, now: () => number = Date.now) { this.s = s; this.now = now; this.seen = s().money; }
  /** Something changed that nobody has explained yet. */
  get off() { return this.s().money !== this.seen; }
  note(why: Why, ref?: string): Entry | null {
    const { money, bank: b } = this.s(), n = Math.round(money - this.seen); this.seen = money; if (!n) return null;
    const t = this.now(), d = dayOf(t); if (d !== b.day) { b.day = d; b.in = b.out = 0; } if (n > 0) b.in += n; else b.out -= n;
    const e: Entry = { t, n, why, ...(ref && { ref }) }; b.list.unshift(e); if (b.list.length > KEEP) b.list.length = KEEP; return e;
  }
}
/** Today's sums: nothing yet when the last ones are from another day. */
export const today = (b: BankSave, now = Date.now()) => (b.day === dayOf(now) ? { in: b.in, out: b.out } : { in: 0, out: 0 });
export function parseBank(v: unknown): BankSave {
  const b = newBank(); if (!v || typeof v !== 'object') return b; const q = v as Partial<BankSave>, ok = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n), sum = (n: unknown) => (ok(n) ? Math.min(1e12, Math.max(0, Math.round(n))) : 0);
  if (Array.isArray(q.list)) for (const e of q.list as (Partial<Entry> | null)[]) { if (b.list.length >= KEEP) break; if (!e || !ok(e.t) || !ok(e.n) || !Math.round(e.n)) continue; b.list.push({ t: e.t, n: Math.round(e.n), why: WHYS.includes(e.why as Why) ? (e.why as Why) : 'other', ...(typeof e.ref === 'string' && { ref: e.ref.slice(0, 40) }) }); }
  b.day = ok(q.day) ? Math.floor(q.day) : 0; b.in = sum(q.in); b.out = sum(q.out); return b;
}
