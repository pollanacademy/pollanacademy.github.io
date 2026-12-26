/** Who stands and sits about the town, and who rides what. Data only, so that the game, the paths and the tests all see the same. */
import { COAST } from '../coast/people.ts';
import { VILLAGE } from '../island/country/folk.ts';
import { HAMLETS } from '../hamlets/all.ts';
import { SHORES } from '../shores/all.ts';
import { VENUES } from '../venues/people.ts';
import { FOLK } from '../quarters/people.ts';
import type { Collider } from '../core/collide.ts';
import type { Voice } from '../audio/lines.ts';
import { ISLAND } from '../core/config.ts';
import { PIER, SHOWROOM, coffeeStool } from '../core/town.ts';
import type { VehicleId } from '../vehicles/types.ts';
import type { Role } from './looks.ts';
import type { Ware } from './talk.ts';
import type { FirmId } from './couriers.ts';
import type { Load } from './wares.ts';

const { PI } = Math;
/**
 * chess: at the board, moving by turns. sip: now and then from a glass. eat: over a bowl of phở. rest: on the saddle of a parked motorbike, waiting for a fare. exercise: standing, each in their own time.
 * fish: standing, with a rod. serve: standing behind a desk or a stall. tag: children, one after the other round a ring. shuttle: two of them keep a feathered shuttlecock in the air with their feet. kite: a child with a kite up.
 * watch: a grown-up who has an eye on them. bring: a courier at a door with a parcel in both arms. tend: on one knee by a garden bed, up again now and then.
 */
export type Does = 'sweep' | 'chess' | 'sip' | 'eat' | 'rest' | 'exercise' | 'fish' | 'serve' | 'tag' | 'shuttle' | 'kite' | 'watch' | 'tend' | 'bring';
export interface Extra { does: Does; role: Role; x: number; z: number; yaw: number; /** the other one at the table */ mate?: 0 | 1; /** how they sound, where build and age do not say */ voice?: Voice; /** there on every level of detail */ always?: true; /** what a seller sells */ sells?: Ware; /** the service a courier rides for */ firm?: FirmId; /** where a sweeper's bin stands, seen from them; without it at (1.5, -0.6) */ bin?: readonly [number, number]; /** what they sit on where it is no stool of ours: one that is there, or a chair */ on?: 'there' | 'chair'; /** metres to the middle of their table */ reach?: number; /** which of SCENES */ scene: number }
type Who = Omit<Extra, 'scene'>;
/** Those who are there together or not at all. The more it is worth, the sooner it is on; `ring` is where children run: x, z, radius. */
export interface Scene { who: Extra[]; worth: number; x: number; z: number; ring?: readonly [number, number, number]; /** a low table of ours between the seats */ table?: boolean }
/** Standing: who needs no seat. */ export const upright = (e: Extra) => e.does !== 'chess' && e.does !== 'sip' && e.does !== 'eat' && e.does !== 'rest';
/** The same for a driver at the school square. */ export const SCHOOL_FARE = { x: 415.9, z: 240.9, yaw: -PI / 2 };
/** Where the cart with bánh tráng trộn and sugar cane juice stands before the school. */ export const SNACKS = { x: 392.2, z: 225.4 };
export const BOARD = { x: -8.1, z: -92.3 }, FARE = { x: 5.2, z: -79.9, yaw: PI / 2 };
/** Low tables the town has at the phở shop and the café, 0.45 m high. */
export const TABLES = [{ x: -9.6, z: -103.4, food: true }, { x: -17, z: -103.2, food: false }] as const;
const REACH = 0.74, pair = (does: Does, c: { x: number; z: number }, roles: [Role, Role], voices: [Voice?, Voice?] = [], reach = REACH, on?: 'there'): Who[] => [{ does, role: roles[0], x: c.x - reach, z: c.z, yaw: -PI / 2, mate: 0, voice: voices[0], reach, on }, { does, role: roles[1], x: c.x + reach, z: c.z, yaw: PI / 2, mate: 1, voice: voices[1], reach, on }];
/** On two of the three cane chairs round a table, which stand as in town/bits.ts. */
const chairs = (x: number, z: number, rot: number, roles: [Role, Role], first = 0): Who[] => roles.map((role, i) => { const a = ((first + i) % 3) * 2.094 + 0.5 + rot; return { does: 'sip', role, x: x + Math.sin(a) * REACH, z: z + Math.cos(a) * REACH, yaw: Math.atan2(Math.sin(a), Math.cos(a)), mate: i as 0 | 1, on: 'chair', reach: REACH }; });
const one = (does: Does, role: Role, x: number, z: number, yaw: number, more: Partial<Who> = {}): Who => ({ does, role, x, z, yaw, ...more }), toward = (x: number, z: number, tx: number, tz: number) => Math.atan2(x - tx, z - tz);
/** Two children with a shuttlecock, and who looks after them. */
const shuttle = (ax: number, az: number, bx: number, bz: number, mx: number, mz: number, kids: [Role, Role] = ['kid', 'kid']): Who[] => [one('shuttle', kids[0], ax, az, toward(ax, az, bx, bz), { mate: 0 }), one('shuttle', kids[1], bx, bz, toward(bx, bz, ax, az), { mate: 1 }), one('watch', 'aunt', mx, mz, toward(mx, mz, (ax + bx) / 2, (az + bz) / 2))];
const tag = (x: number, z: number, r: number, mx: number, mz: number, kids: [Role, Role] = ['kid', 'kid']): Who[] => [one('tag', kids[0], x, z - r, PI / 2, { mate: 0 }), one('tag', kids[1], x + r, z, 0, { mate: 1 }), one('watch', 'guest', mx, mz, toward(mx, mz, x, z))];
const LIST: Omit<Scene, 'x' | 'z'>[] = [], put = (worth: number, who: Who[], more: Partial<Scene> = {}) => { LIST.push({ worth, who: who.map(e => ({ ...e, scene: LIST.length })), ...more }); };
{ // ---- the square
  put(1.2, pair('chess', BOARD, ['elder', 'elder'], ['ong', 'tu'])); put(1.5, [one('rest', 'driver', FARE.x + 0.22, FARE.z, PI, { voice: 'chu' })]);
  put(1.15, pair('eat', TABLES[0], ['guest', 'guest'], ['teen', 'trai'])); put(0.5, [one('exercise', 'aunt', -3.9, -83.4, 0), one('exercise', 'elder', -2.4, -84.2, 0)]);
  put(1.1, pair('sip', TABLES[1], ['guest', 'aunt'], ['chi', 'co'])); put(0.4, [one('exercise', 'aunt', -3.9, -85.2, 0), one('exercise', 'elder', -2.4, -86, 0)]);
  put(1.6, shuttle(3.9, -88.8, 6.5, -90.4, 4.2, -91.2));
  // first thing one sees: a family at the balloons, guests at the coffee cart's own stools
  put(2.4, [one('watch', 'kid', 5.5, -82.85, toward(5.5, -82.85, 5.9, -81.7)), one('watch', 'guest', 4.7, -82.5, toward(4.7, -82.5, 5.9, -81.7)), one('serve', 'keeper', 6.9, -81.4, 1.2)]);
  const stools = (i: number, roles: [Role, Role], first = 0): Who[] => roles.map((role, n) => { const { x, z, yaw, reach } = coffeeStool(i, first + n * 2); return one('sip', role, x, z, yaw, { mate: n as 0 | 1, on: 'there', reach }); });
  put(2, stools(2, ['clerk', 'guest'])); put(1.3, stools(0, ['aunt', 'clerk'], 1));
  put(1.1, [one('sweep', 'sweeper', -13.4, -94.6, 0.6, { bin: [-1.5, 0.5] })]);
  put(0.9, tag(1, -98.4, 1.9, 4, -100.6), { ring: [1, -98.4, 1.9] }); put(0.9, pair('eat', { x: -6.7, z: -103.2 }, ['clerk', 'guest'], [], 0.56, 'there'));
  put(1, chairs(6.7, -103.4, 11.39, ['guest', 'clerk'])); put(0.9, chairs(9.8, -103.2, 16.66, ['aunt', 'guest'], 1)); put(0.6, chairs(17, -103.2, 28.9, ['clerk', 'guest'])); put(0.8, chairs(-14.2, -102.6, -24.14, ['guest', 'clerk'], 1)); put(0.7, chairs(-16, -99.8, -27.2, ['clerk', 'aunt']));
}
{ // ---- couriers: one waits for the soup at the noodle house, two hand over a parcel at a door
  put(1.25, [one('watch', 'courier', -6.6, -106.1, PI, { firm: 'le' })]);
  put(1.3, [one('bring', 'courier', -37.5, -93.05, 0, { firm: 'cam', mate: 0 }), one('watch', 'aunt', -37.5, -94.1, PI, { mate: 1 })]);
  put(1.2, [one('bring', 'courier', -47.5, -66.15, PI, { firm: 'hoatoc', mate: 0 }), one('watch', 'guest', -47.5, -65.1, 0, { mate: 1 })]);
}
{ // ---- the market: somebody behind the stalls, and a bite at the corner
  put(1, pair('eat', { x: 52, z: -93.6 }, ['guest', 'clerk'], [], 0.56, 'there'));
}
{ // ---- the seafront, the beach and the pier
  put(1.5, shuttle(-46.6, -140.4, -43.6, -139.9, -44.9, -138.3));
  for (const [x, a, b] of [[-28, 'guest', 'clerk'], [4.3, 'aunt', 'guest'], [20, 'clerk', 'aunt']] as const) put(1.2, [one('sip', a, x - 0.62, -141.9, -0.12, { mate: 0, reach: 0.62 }), one('sip', b, x + 0.62, -141.9, 0.12, { mate: 1, reach: 0.62 })], { table: true });
  put(1.4, [one('kite', 'kid', -40.6, -148.6, -0.5), one('watch', 'clerk', -41.9, -148, -0.6)]); put(1.1, [one('kite', 'kid', 10.4, -149.4, 0.35), one('watch', 'aunt', 11.7, -148.8, 0.4)]); put(1, tag(-13.6, -153.6, 2.1, -10.6, -152.2), { ring: [-13.6, -153.6, 2.1] });
  put(0.9, chairs(-34.4, -128.4, -34.4, ['guest', 'aunt'])); put(0.8, chairs(-28.7, -128.4, -28.7, ['clerk', 'guest'], 1)); put(0.9, chairs(43.6, -128.5, 43.6, ['aunt', 'guest'])); put(0.8, chairs(35.6, -128.5, 35.6, ['guest', 'clerk'], 1));
  put(1.1, [one('fish', 'elder', 32.75, -188.4, PI / 2), one('watch', 'kid', 32.75, -187.3, PI / 2)]); put(1, [one('fish', 'driver', 9.6, -162.2, 0.1)]);
  put(9, [one('fish', 'driver', PIER.x + 4.5, -203.4, -0.35, { voice: 'tu', always: true })]); put(9, [one('serve', 'clerk', SHOWROOM.seller.x, SHOWROOM.seller.z, SHOWROOM.seller.yaw, { voice: 'anh', always: true })]);
}
if (ISLAND.on) { // ---- at the school: the caretaker by the gate, a driver at the square, children round the penguin and before the gate, stretching, parents with a coffee, and the gardens at the end of the street. See town/academy.ts and island/gardens.ts.
  put(9, [one('serve', 'elder', 399.2, 225.3, PI, { voice: 'ong', always: true })]); put(1.3, [one('rest', 'driver', SCHOOL_FARE.x - 0.22, SCHOOL_FARE.z, 0, { voice: 'chu' })]); put(0.8, [one('exercise', 'aunt', 408.2, 246.4, 0), one('exercise', 'elder', 413, 246.6, 0)]);
  put(1.6, tag(410.7, 250.6, 2.5, 406.3, 253.4, ['pupil', 'pupil']), { ring: [410.7, 250.6, 2.5] }); put(1.5, shuttle(404.4, 226.4, 407.5, 226.2, 409.2, 226.7, ['pupil', 'pupil'])); put(1.3, [one('watch', 'clerk', 401.6, 226.5, -0.4), one('watch', 'guest', 402.6, 226.3, 0.5)]);
  put(1.2, [one('sip', 'aunt', 418.9, 243.1, PI + 0.12, { mate: 0, reach: 0.62 }), one('sip', 'guest', 417.66, 243.1, PI - 0.12, { mate: 1, reach: 0.62 })], { table: true }); put(1, shuttle(403.4, 259.4, 406.4, 259.8, 405, 257.6, ['kid', 'pupil']));
  // parents on their scooters with the helmet still on, pupils in twos and threes, and the snack cart by the gate
  put(1.7, [one('rest', 'parent', 417.31, 227.34, PI / 2), one('rest', 'parent', 419.84, 227.34, -PI / 2)]); put(1.4, [one('rest', 'parent', 380.74, 228.77, -PI / 2), one('rest', 'parent', 382.41, 228.78, PI / 2)]);
  put(1.8, [one('watch', 'pupil', SNACKS.x - 0.35, SNACKS.z + 0.95, 0.15), one('watch', 'pupil', SNACKS.x + 0.4, SNACKS.z + 1, -0.2)]);
  put(1.6, [one('watch', 'pupil', 395.2, 227, -1.5), one('watch', 'pupil', 396.3, 226.6, 1.4), one('watch', 'pupil', 395.9, 227.8, 0.4)]); put(1.2, [one('watch', 'pupil', 398.6, 243.6, -1.4), one('watch', 'pupil', 399.7, 243.8, 1.5)]); put(1, [one('sweep', 'sweeper', 388.4, 243.4, -1.2)]);
  put(1.2, [one('tend', 'farmer', 364, 222.7, 0), one('tend', 'aunt', 361.6, 222.7, 0)]); put(1.1, [one('tend', 'farmer', 364.4, 247.2, PI), one('watch', 'kid', 362.8, 247.2, PI)]);
}
if (ISLAND.on) for (const { who, worth, ...more } of VILLAGE) put(worth, who, more);
if (ISLAND.on) for (const { worth, who, ...more } of [...HAMLETS, ...SHORES]) put(worth, who, more);
for (const { worth, who, ...more } of [...COAST, ...VENUES, ...FOLK]) put(worth, who, more);
/** Whoever sells something is there whatever else goes on: see sellers.ts. */
export const SERVING: readonly Extra[] = LIST.flatMap(s => s.who).filter(e => e.does === 'serve');
const REST = LIST.map(s => ({ ...s, who: s.who.filter(e => e.does !== 'serve') })).filter(s => s.who.length).map((s, i) => ({ ...s, who: s.who.map(e => ({ ...e, scene: i })) }));
export const SCENES: readonly Scene[] = REST.map(s => ({ ...s, x: s.who.reduce((n, e) => n + e.x, 0) / s.who.length, z: s.who.reduce((n, e) => n + e.z, 0) / s.who.length }));
/** Everybody in them. How many are on at the same time is up to stage.ts. */
export const binOf = (e: Extra) => ({ x: e.x + (e.bin?.[0] ?? 1.5), z: e.z + (e.bin?.[1] ?? -0.6) });
export const EXTRAS: readonly Extra[] = SCENES.flatMap(s => s.who);
/** Room one of them takes, knees and all. */
export const roomOf = (e: Extra): { x: number; z: number; r: number } => { const o = upright(e) ? 0 : 0.14; return { x: e.x - Math.sin(e.yaw) * o, z: e.z - Math.cos(e.yaw) * o, r: upright(e) ? 0.3 : 0.36 }; };
export const extraColliders = (many: number): Extract<Collider, { t: 'c' }>[] => [...EXTRAS.slice(0, many).map(e => ({ t: 'c' as const, ...roomOf(e) })), { t: 'c', ...BOARD, r: 0.3 }];

/** One vehicle on the road: the rider, who sits behind, whether a child sits between the two, and the goods. Never more than two grown-ups. */
export interface Trip { id: VehicleId | 'cyclo' | 'bus'; /** only in the old town, or only outside it */ where?: 'town' | 'road'; role?: Role; behind?: Role; child?: true; load?: Load; /** the delivery service, for a courier: its colours are on the box and the jacket */ firm?: FirmId }
/** In the order they are sent out: `low` has the first three, `medium` six. Everyday bikes; a supercar only as the last on `high`. */
export const TRIPS: readonly (Trip & { id: VehicleId | 'cyclo' })[] = [
  { id: 'wavealpha110', role: 'rider', load: 'crates' }, { id: 'vision110', role: 'sunny', behind: 'rider' }, { id: 'cyclo', role: 'cyclist', behind: 'aunt' },
  { id: 'vario160', role: 'rider' }, { id: 'sirius', role: 'sunny', load: 'box' }, { id: 'vision110', role: 'rider', behind: 'sunny', child: true },
  { id: 'exciter155', role: 'rider', behind: 'rider' }, { id: 'wavealpha110', role: 'sunny', load: 'bags' }, { id: 'huracan' },
];
/** On the island, where they drive on every road: mostly scooters, often two or three together. The first few are made on `low`, more on the others; there are always more than may be out, so that the same one does not come by again and again. */
export const FLEET: readonly Trip[] = [
  { id: 'vision110', role: 'sunny', behind: 'rider' }, { id: 'wavealpha110', role: 'courier', load: 'meal', firm: 'le' }, { id: 'sirius', role: 'courier', load: 'parcels', firm: 'cam' }, { id: 'bicycle', role: 'student' }, { id: 'vios', role: 'clerk' },
  { id: 'vision110', role: 'rider', behind: 'sunny', child: true }, { id: 'bus', role: 'clerk', where: 'road' }, { id: 'cyclo', role: 'cyclist', behind: 'aunt', where: 'town' }, { id: 'sirius', role: 'sunny', load: 'box' },
  { id: 'phuonghoang', role: 'farmer' }, { id: 'exciter155', role: 'rider', behind: 'rider' }, { id: 'wavealpha110', role: 'rider', load: 'crates' }, { id: 'vision110', role: 'courier', load: 'meal', firm: 'ong' },
  { id: 'vario160', role: 'rider' }, { id: 'sirius', role: 'courier', load: 'parcels', firm: 'hoatoc' }, { id: 'wavealpha110', role: 'courier', load: 'meal', firm: 'canh' },
];
