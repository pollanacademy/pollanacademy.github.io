/** Which of the people in people/folk.ts goes where. The cuts decide the meshes, so the casts are short lists; colours, faces and years are free. */
import { folkLook, roleOf, type Area } from '../people/folk.ts';
import type { Look } from '../people/types.ts';
import { FIRMS, type FirmId } from './couriers.ts';

/** elder: at the board or at morning exercise; driver: xe ôm; rider, sunny: on a motorbike, the second wrapped up against the sun; cyclist: of the cyclo; vendor: with the carrying pole. */
export type Role = 'elder' | 'aunt' | 'guest' | 'driver' | 'rider' | 'sunny' | 'cyclist' | 'vendor' | 'child' | 'clerk' | 'courier' | 'kid' | 'pupil' | 'keeper' | 'farmer' | 'student' | 'bather' | 'splash' | 'sweeper' | 'parent' | /** in the snow */ 'warm' | 'warmkid' | /** at the scout camp */ 'camper' | 'leader' | /** at the works */ 'maker' | 'guard';
/** Role in folk.ts, which of its shapes, and what differs. */
type Cast = [id: string, shape?: number, but?: Partial<Look>];
const CAST: Record<Role, Cast[]> = {
  maker: [['clerk', 0, { top: 'office', topColor: 0xf6f8f8, bottomColor: 0xe4e9ea, hat: 'cap', hatColor: 0xe86a92 }], ['clerk', 1, { top: 'office', topColor: 0xf6f8f8, bottomColor: 0xe4e9ea, hat: 'cap', hatColor: 0xe86a92 }]], guard: [['clerk', 0, { top: 'office', topColor: 0x6f93b4, bottomColor: 0x24344a, hat: 'cap', hatColor: 0x24344a }]],
  warm: [['clerk', 0, { top: 'hoodie', bottom: 'jeans', shoes: 'boots', shoeColor: 0x5a3a28, neck: 'khanran', topColor: 0x2f6f8a }], ['seller', 1, { top: 'hoodie', shoes: 'boots', shoeColor: 0x5a3a28, hat: 'none', neck: 'khanran', topColor: 0xb03a36 }], ['clerk', 1, { top: 'hoodie', bottom: 'jeans', shoes: 'boots', shoeColor: 0x5a3a28, neck: 'khanran', topColor: 0xd9a23a }], ['owner', 1, { top: 'hoodie', bottom: 'jeans', shoes: 'boots', shoeColor: 0x5a3a28, neck: 'khanran', topColor: 0x4a6a44 }]],
  warmkid: [['kid', 0, { top: 'hoodie', bottom: 'jeans', shoes: 'boots', shoeColor: 0x5a3a28, topColor: 0xe0562f }], ['kid', 1, { top: 'hoodie', bottom: 'jeans', shoes: 'boots', shoeColor: 0x5a3a28, topColor: 0xd9608a }]],
  camper: [['pupil', 0, { bag: 'none', bottom: 'shorts', hat: 'cap', hatColor: 0x1f7a6a, bottomColor: 0x3a4a5a, topColor: 0xf2efe4 }], ['pupil', 1, { bag: 'none', bottom: 'shorts', hat: 'cap', hatColor: 0x1f7a6a, bottomColor: 0x3a4a5a, topColor: 0xf2efe4 }]], leader: [['clerk', 0, { neck: 'redscarf', hat: 'cap', hatColor: 0x1f7a6a, topColor: 0x8fa66a, bottomColor: 0x3f4a3a }], ['clerk', 1, { neck: 'redscarf', hat: 'cap', hatColor: 0x1f7a6a, topColor: 0x8fa66a, bottomColor: 0x3f4a3a }]],
  elder: [['elder', 0], ['elder', 2]], aunt: [['seller', 1], ['elder', 1]], guest: [['guest', 2], ['guest', 1, { bottom: 'chinos' }]], driver: [['xeom', 0, { hat: 'none' }]], rider: [['clerk', 0], ['clerk', 1]], sunny: [['rider', 0]],
  cyclist: [['farmer', 0, { top: 'office', bottom: 'slacks', topColor: 0x9dbfd2, bottomColor: 0x3a4048, neck: 'none', shoes: 'honeycomb' }]], vendor: [['pole']], sweeper: [['rider', 0, { topColor: 0xf07a1e, bottomColor: 0x2f4a3c, hat: 'nonla', bag: 'none' }]], parent: [['rider', 0, { hat: 'none' }], ['clerk', 0]], child: [['kid', 0]], clerk: [['clerk', 0]], courier: [['courier', 0, { bag: 'none', topColor: 0x0f9a8d }]], kid: [['kid', 0], ['kid', 1]], pupil: [['pupil', 0], ['pupil', 1]], keeper: [['seller', 1], ['owner', 1], ['seller', 0]], farmer: [['farmer', 0], ['farmer', 1]], student: [['student', 1]], bather: [['guest', 2, { bottom: 'shorts', shoes: 'flipflops', hat: 'none', bag: 'none' }], ['guest', 1, { bottom: 'shorts', shoes: 'flipflops', hat: 'none', bag: 'none' }]], splash: [['kid', 0, { top: 'jersey', shoes: 'bare', hat: 'none' }], ['kid', 1, { top: 'jersey', shoes: 'bare', hat: 'none' }]],
};
/** Who strolls about, in turn: neighbours never look alike. */
const WALKERS: Record<'town', Cast[]> = { town: [['seller', 0], ['guest', 2], ['grandma'], ['clerk', 0], ['guest', 1, { bottom: 'chinos' }], ['grandpa'], ['festive', 0], ['owner', 1], ['seller', 1], ['kid', 0], ['clerk', 1]] };
/** The seed picks the shape in folk.ts, so ask for one that gives the wanted. */
function dress([id, shape = 0, but]: Cast, i: number, rides: boolean): Look { const area: Area = roleOf('town', id) ? 'town' : roleOf('countryside', id) ? 'countryside' : 'city', n = roleOf(area, id)!.shapes.length; return { ...folkLook(area, id, (i * 7 + 3) * n + shape, rides), ...but }; }
/** The same number always gives the same person. */
export const townLook = (i: number, rides = false): Look => (rides ? roleLook(i % 3 ? 'rider' : 'sunny', i, true) : dress(WALKERS.town[i % WALKERS.town.length], i, false));
/** Somebody for a job, a different one for each number. */
export const roleLook = (role: Role, i: number, rides = false): Look => dress(CAST[role][i % CAST[role].length], i + 40, rides);
/** The same person in the jacket of a delivery service, cap or helmet to match. */
export const courierLook = (firm: FirmId, i: number, rides = false): Look => ({ ...roleLook('courier', i, rides), topColor: FIRMS[firm].body, hatColor: FIRMS[firm].body, ...(rides ? {} : { hat: 'cap' }) });
/** Outside the old town: offices and young people in the city, older sellers in the old quarter, parents round the school, farmers and neighbours in the country. Mostly cut like the clothes of the town, which are made already. */
const YOUNG: Cast[] = [['clerk', 0], ['guest', 1, { bottom: 'chinos' }], ['guest', 2], ['clerk', 1]], NEW: Cast[] = [['student', 1], ['farmer', 0], ['farmer', 1]];
const ELSEWHERE: Record<string, Cast[]> = { city: [...YOUNG, NEW[0], ['owner', 1], ['seller', 1], ['grandpa']], quarter: [['seller', 0], YOUNG[1], ['grandpa'], ['clerk', 1], ['owner', 1], YOUNG[2], ['seller', 1], ['grandma']], school: [['clerk', 1], ['owner', 1], NEW[0], YOUNG[1], ['grandma'], ['clerk', 0], ['seller', 1]], land: [NEW[1], ['owner', 1], NEW[2], ['seller', 1], ['seller', 0], NEW[0]] };
/** Who number `i` is in a part of the island; at the school the children wear its uniform. */
export const placeLook = (zone: string, i: number, child: boolean): Look => { const l: Cast[] = child ? (zone === 'school' ? [['pupil', i % 2]] : [['kid', 0]]) : ELSEWHERE[zone] ?? ELSEWHERE.city; return dress(l[i % l.length], i + 80, false); };
/** One of each cut that is not there from the start. */
export const newCuts = (): Look[] => [...NEW, ...CAST.pupil, ...CAST.kid, ...CAST.keeper].map(c => dress(c, 80, false));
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
