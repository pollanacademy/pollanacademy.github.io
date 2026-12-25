/** Which of the people in people/folk.ts goes where. The cuts decide the meshes, so the casts are short lists; colours, faces and years are free. */
import { folkLook, roleOf, type Area } from '../people/folk.ts';
import type { Look } from '../people/types.ts';

/** elder: at the board or at morning exercise; driver: xe ôm; rider, sunny: on a motorbike, the second wrapped up against the sun; cyclist: of the cyclo; vendor: with the carrying pole. */
export type Role = 'elder' | 'aunt' | 'guest' | 'driver' | 'rider' | 'sunny' | 'cyclist' | 'vendor' | 'child';
/** Role in folk.ts, which of its shapes, and what differs. */
type Cast = [id: string, shape?: number, but?: Partial<Look>];
const CAST: Record<Role, Cast[]> = {
  elder: [['elder', 0], ['grandpa']], aunt: [['seller', 1], ['grandma']], guest: [['guest', 2], ['guest', 1]], driver: [['xeom', 0, { hat: 'none' }]], rider: [['clerk', 0], ['clerk', 1]], sunny: [['rider', 0]],
  cyclist: [['farmer', 0, { neck: 'none', shoes: 'honeycomb' }]], vendor: [['pole']], child: [['kid', 0]],
};
/** Who strolls about, in turn: neighbours never look alike. */
const WALKERS: Record<'town', Cast[]> = { town: [['seller', 0], ['guest', 2], ['grandma'], ['clerk', 0], ['guest', 1], ['grandpa'], ['festive', 0], ['owner', 1], ['seller', 1], ['kid', 0], ['clerk', 1]] };
/** The seed picks the shape in folk.ts, so ask for one that gives the wanted. */
function dress([id, shape = 0, but]: Cast, i: number, rides: boolean): Look { const area: Area = roleOf('town', id) ? 'town' : 'countryside', n = roleOf(area, id)!.shapes.length; return { ...folkLook(area, id, (i * 7 + 3) * n + shape, rides), ...but }; }
/** The same number always gives the same person. */
export const townLook = (i: number, rides = false): Look => (rides ? roleLook(i % 3 ? 'rider' : 'sunny', i, true) : dress(WALKERS.town[i % WALKERS.town.length], i, false));
/** Somebody for a job, a different one for each number. */
export const roleLook = (role: Role, i: number, rides = false): Look => dress(CAST[role][i % CAST[role].length], i + 40, rides);
