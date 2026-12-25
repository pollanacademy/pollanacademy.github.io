/** Which one of the things to do is shown, and how far it is to the next level. Rules only. */
import type { TownCard } from '../core/types.ts';
import { JOBS, TOP, doneOf, levelFor, needFor } from '../core/levels.ts';
import type { TownSave } from '../core/jobs.ts';

export type Row = TownCard['rows'][number];
/** In hand already: nothing else is worth showing until it is done. */
const BUSY: readonly Row['id'][] = ['door', 'drop'];
/** Always there to pick up again, so none of them pushes the player's own choice aside. */
const STANDING: readonly Row['id'][] = ['parcel', 'fish', 'stars'];

export class Tracker {
  /** The player's own choice, until something more pressing comes up. */
  private want: Row['id'] | null = null; private lead: Row['id'] | null = null;
  /** What there is to choose from now, the shown one marked by `at`. */
  look(rows: readonly Row[]): { list: Row[]; at: number } {
    const first = rows[0]?.id ?? null;
    if (first !== this.lead) { this.lead = first; if (first && !STANDING.includes(first)) this.want = null; }
    const list = first && BUSY.includes(first) ? rows.slice(0, 1) : rows.filter(r => r.dist < 1e6);
    return { list, at: Math.max(0, list.findIndex(r => r.id === this.want)) };
  }
  next(rows: readonly Row[]): void { const { list, at } = this.look(rows); if (list.length > 1) this.want = list[(at + 1) % list.length].id; }
}

/** How much of the way to the player's next level is done, 0 to 1. Any job that goes up brings it, so the one that is closest counts. */
export function toNext(s: TownSave): number {
  return Math.max(...JOBS.map(j => { const n = doneOf(s, j), l = levelFor(j, n); if (l >= TOP) return 0; const a = needFor(j, l), b = needFor(j, l + 1); return b > a ? Math.min(1, Math.max(0, (n - a) / (b - a))) : 0; }));
}
