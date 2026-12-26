/** Phones differ in what costs them time, and nobody can see from here. So behind the first loading picture the game draws the same view in a few ways that look alike, takes the quickest and remembers it. */
const V = 1; // one more when the ways, or what they cost, have changed

export interface Shelf { get(k: string): string | null; set(k: string, v: string): void }
export interface Try {
  /** How many ways there are; the first is the one nobody has to be afraid of. */ ways: number;
  /** Turn to one of them. */ use(i: number): void;
  /** Draw `n` pictures, wait until they are really there, and say how long that took in ms. */ draw(n: number): number;
  pause(): Promise<void>; now(): number;
}
const KEY = 'pollan-way', mid = (l: number[]) => [...l].sort((a, b) => a - b)[l.length >> 1];

/** The quickest way, from several times for each. Another than the first must win clearly and every time round, or it stays with the first. */
export function pick(times: number[][]): number {
  const base = times[0]; if (!base || base.length < 2) return 0; let best = 0, least = mid(base) * 0.94;
  for (let i = 1; i < times.length; i++) { const t = times[i]; if (t.length < base.length || !t.every((v, k) => v > 0 && v < base[k])) continue; const m = mid(t); if (m < least) { least = m; best = i; } }
  return best;
}
interface Note { v: number; d: string; w: number; /** Starts on which there was no time to finish. */ n?: number }
const TRIES = 3;
const read = (shelf: Shelf, device: string): Note | null => { try { const o = JSON.parse(shelf.get(KEY) ?? 'null') as Note | null; return o && o.v === V && o.d === device ? o : null; } catch { return null; } };
/** What was found on this very device with this version. Null: not yet. */
export function recall(shelf: Shelf, device: string, ways: number): number | null { const o = read(shelf, device); return o && !((o.n ?? TRIES) < TRIES) && Number.isInteger(o.w) && o.w >= 0 && o.w < ways ? o.w : null; }
/** Try them all, for `most` ms at the very most. Whatever goes wrong, it ends with a way in use, and with the first one if in doubt. */
export async function tune(t: Try, shelf: Shelf, device: string, most = 1400): Promise<number> {
  const known = recall(shelf, device, t.ways); if (known !== null) { if (known) t.use(known); return known; }
  const before = read(shelf, device)?.n ?? 0, keep = (w: number, n?: number) => shelf.set(KEY, JSON.stringify({ v: V, d: device, w, n } satisfies Note)), t0 = t.now(), times: number[][] = Array.from({ length: t.ways }, () => []); let at = 0, found = 0, done = true;
  const go = (i: number) => { if (i !== at) { at = i; t.use(i); } };
  try {
    keep(0); // should the page not survive this, the next start does not try again
    if (t.draw(3) > most / 2) throw new Error('far too slow to compare anything'); const n = 3 * Math.max(1, Math.min(4, Math.round(36 / Math.max(1, t.draw(3))))); // in threes, because the shadows take turns
    let round = 0;
    for (; round < 4; round++) {
      const start = t.now(); if (round && start - t0 + (start - t0) / round > most) break;
      for (let i = 0; i < t.ways; i++) { const w = round % 2 ? t.ways - 1 - i : i; go(w); t.draw(round ? 1 : 3); times[w].push(t.draw(n) / n); await t.pause(); if (t.now() - t0 > most) break; } // there and back, so a phone that warms up or wakes up favours nobody
      if (t.now() - t0 > most) break;
    }
    const full = Math.min(...times.map(l => l.length)); done = full > 1; found = pick(times.map(l => l.slice(0, full)));
  } catch { found = 0; }
  try { go(found); keep(found, done ? undefined : before + 1); } catch { /* the first one is always there */ }
  return found;
}
