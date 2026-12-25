/** Which of the people in people/folk.ts goes where. The cuts decide the meshes, so the casts are short lists; colours, faces and years are free. */
import { folkLook, roleOf, type Area } from '../people/folk.ts';
import type { Look } from '../people/types.ts';

/** elder: at the board or at morning exercise; driver: xe ôm; rider, sunny: on a motorbike, the second wrapped up against the sun; cyclist: of the cyclo; vendor: with the carrying pole. */
export type Role = 'elder' | 'aunt' | 'guest' | 'driver' | 'rider' | 'sunny' | 'cyclist' | 'vendor' | 'child' | 'clerk';
/** Role in folk.ts, which of its shapes, and what differs. */
type Cast = [id: string, shape?: number, but?: Partial<Look>];
const CAST: Record<Role, Cast[]> = {
  elder: [['elder', 0], ['elder', 2]], aunt: [['seller', 1], ['elder', 1]], guest: [['guest', 2], ['guest', 1, { bottom: 'chinos' }]], driver: [['xeom', 0, { hat: 'none' }]], rider: [['clerk', 0], ['clerk', 1]], sunny: [['rider', 0]],
  cyclist: [['farmer', 0, { top: 'office', bottom: 'slacks', topColor: 0x9dbfd2, bottomColor: 0x3a4048, neck: 'none', shoes: 'honeycomb' }]], vendor: [['pole']], child: [['kid', 0]], clerk: [['clerk', 0]],
};
/** Who strolls about, in turn: neighbours never look alike. */
const WALKERS: Record<'town', Cast[]> = { town: [['seller', 0], ['guest', 2], ['grandma'], ['clerk', 0], ['guest', 1, { bottom: 'chinos' }], ['grandpa'], ['festive', 0], ['owner', 1], ['seller', 1], ['kid', 0], ['clerk', 1]] };
/** The seed picks the shape in folk.ts, so ask for one that gives the wanted. */
function dress([id, shape = 0, but]: Cast, i: number, rides: boolean): Look { const area: Area = roleOf('town', id) ? 'town' : 'countryside', n = roleOf(area, id)!.shapes.length; return { ...folkLook(area, id, (i * 7 + 3) * n + shape, rides), ...but }; }
/** The same number always gives the same person. */
export const townLook = (i: number, rides = false): Look => (rides ? roleLook(i % 3 ? 'rider' : 'sunny', i, true) : dress(WALKERS.town[i % WALKERS.town.length], i, false));
/** Somebody for a job, a different one for each number. */
export const roleLook = (role: Role, i: number, rides = false): Look => dress(CAST[role][i % CAST[role].length], i + 40, rides);
/** Looking at their phone: two or three at a time, never the whole street. Whoever has not done so for longest is next. */
export class Phones {
  private left: Float32Array; private last: Float64Array; private time = 0; private most: number;
  constructor(most: number) { this.most = most; this.left = new Float32Array(most); this.last = Float64Array.from({ length: most }, (_, i) => -((i * 7) % 11) - 1); }
  has(i: number): boolean { return this.left[i] > 0; }
  /** `able`: who has a hand and a moment for it now; anybody else puts the phone away. */
  update(dt: number, count: number, able: (i: number) => boolean) {
    this.time += dt; let n = 0, on = 0, next = -1; const L = this.left, W = this.last;
    for (let i = 0; i < this.most; i++) {
      if (i >= count || !able(i)) { L[i] = 0; continue; } n++;
      if (L[i] > 0) { L[i] -= dt; W[i] = this.time; if (L[i] > 0) on++; else L[i] = 0; } else if (this.time - W[i] > (W[i] < 0 ? 0 : 6) && (next < 0 || W[i] < W[next])) next = i;
    }
    if (next >= 0 && on < (n < 3 ? 1 : n < 7 ? 2 : 3)) { L[next] = 11 + (next * 5) % 9; W[next] = this.time; }
  }
}
