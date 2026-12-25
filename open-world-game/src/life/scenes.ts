/** Who stands and sits about the town, and who rides what. Data only, so that the game, the paths and the tests all see the same. */
import type { Collider } from '../core/collide.ts';
import type { Voice } from '../audio/lines.ts';
import { ISLAND } from '../core/config.ts';
import { PIER, SHOWROOM } from '../core/town.ts';
import type { VehicleId } from '../vehicles/types.ts';
import type { Role } from './looks.ts';
import type { Load } from './wares.ts';

const { PI } = Math;
/** chess: at the board, moving by turns. sip: now and then from a glass. eat: over a bowl of phở. rest: on the saddle of a parked motorbike, waiting for a fare. exercise: standing, each in their own time. fish: standing, with a rod. serve: standing behind a desk. */
export interface Extra { does: 'chess' | 'sip' | 'eat' | 'rest' | 'exercise' | 'fish' | 'serve'; role: Role; x: number; z: number; yaw: number; /** the other one at the table */ mate?: 0 | 1; /** how they sound, where build and age do not say */ voice?: Voice; /** there on every level of detail */ always?: true }
/** Seated and standing: who needs no stool. */ export const upright = (e: Extra) => e.does === 'exercise' || e.does === 'fish' || e.does === 'serve';
/** Out at this level of detail, which shows the first `many`. */ export const isOut = (i: number, many: number) => i < many || !!EXTRAS[i]?.always;
/** The same for a driver at the school square. */ export const SCHOOL_FARE = { x: 416.2, z: 240.9, yaw: -PI / 2 };
export const BOARD = { x: -8.1, z: -92.3 }, FARE = { x: 5.2, z: -79.9, yaw: PI / 2 };
/** Low tables the town has at the phở shop and the café, 0.45 m high. */
export const TABLES = [{ x: -9.6, z: -103.4, food: true }, { x: -17, z: -103.2, food: false }] as const;
const REACH = 0.74, pair = (does: Extra['does'], c: { x: number; z: number }, roles: [Role, Role], voices: [Voice, Voice]): Extra[] => [{ does, role: roles[0], x: c.x - REACH, z: c.z, yaw: -PI / 2, mate: 0, voice: voices[0] }, { does, role: roles[1], x: c.x + REACH, z: c.z, yaw: PI / 2, mate: 1, voice: voices[1] }];
/** `low` has the first three of them, `medium` seven. */
export const EXTRAS: readonly Extra[] = [
  ...pair('chess', BOARD, ['elder', 'elder'], ['ong', 'tu']), { does: 'rest', role: 'driver', x: FARE.x + 0.22, z: FARE.z, yaw: PI, voice: 'chu' },
  ...pair('eat', TABLES[0], ['guest', 'guest'], ['teen', 'trai']), { does: 'exercise', role: 'aunt', x: -3.9, z: -83.4, yaw: 0 }, { does: 'exercise', role: 'elder', x: -2.4, z: -84.2, yaw: 0 },
  ...pair('sip', TABLES[1], ['guest', 'aunt'], ['chi', 'co']), { does: 'exercise', role: 'aunt', x: -3.9, z: -85.2, yaw: 0 }, { does: 'exercise', role: 'elder', x: -2.4, z: -86, yaw: 0 },
  { does: 'fish', role: 'driver', x: PIER.x + 4.5, z: -203.4, yaw: -0.35, voice: 'tu', always: true }, { does: 'serve', role: 'clerk', x: SHOWROOM.seller.x, z: SHOWROOM.seller.z, yaw: SHOWROOM.seller.yaw, voice: 'anh', always: true },
  ...(ISLAND.on ? SCHOOL_STREET() : []),
];
/** At the school on the island: the caretaker by the gate, a driver waiting at the square, two doing their stretching before the penguin. See town/academy.ts. */
function SCHOOL_STREET(): Extra[] { return [{ does: 'serve', role: 'elder', x: 399.2, z: 225.3, yaw: PI, voice: 'ong', always: true }, { does: 'rest', role: 'driver', x: SCHOOL_FARE.x - 0.22, z: SCHOOL_FARE.z, yaw: 0, voice: 'chu', always: true }, { does: 'exercise', role: 'aunt', x: 408.2, z: 246.9, yaw: 0, always: true }, { does: 'exercise', role: 'elder', x: 412.6, z: 247.3, yaw: 0, always: true }]; }
/** Room each of them takes, knees and all; and the board's table. */
export const extraColliders = (many: number): Extract<Collider, { t: 'c' }>[] => { const e = EXTRAS.slice(0, many).map(e => { const o = upright(e) ? 0 : 0.14; return { t: 'c' as const, x: e.x - Math.sin(e.yaw) * o, z: e.z - Math.cos(e.yaw) * o, r: upright(e) ? 0.3 : 0.36 }; }); return [...e, { t: 'c', ...BOARD, r: 0.3 }]; };

/** One vehicle on the road: the rider, who sits behind, whether a child sits between the two, and the goods. Never more than two grown-ups. */
export interface Trip { id: VehicleId | 'cyclo' | 'bus'; /** only in the old town, or only in the city */ where?: 'town' | 'city'; role?: Role; behind?: Role; child?: true; load?: Load }
/** In the order they are sent out: `low` has the first three, `medium` six. Everyday bikes; a supercar only as the last on `high`. */
export const TRIPS: readonly (Trip & { id: VehicleId | 'cyclo' })[] = [
  { id: 'wavealpha110', role: 'rider', load: 'crates' }, { id: 'vision110', role: 'sunny', behind: 'rider' }, { id: 'cyclo', role: 'cyclist', behind: 'aunt' },
  { id: 'vario160', role: 'rider' }, { id: 'sirius', role: 'sunny', load: 'box' }, { id: 'vision110', role: 'rider', behind: 'sunny', child: true },
  { id: 'exciter155', role: 'rider', behind: 'rider' }, { id: 'wavealpha110', role: 'sunny', load: 'bags' }, { id: 'huracan' },
];
/** On the island, where they drive on every road: mostly scooters. The first few are made on `low`, more on the others; there is always one more than may be out, so that the same one does not come by again and again. */
export const FLEET: readonly Trip[] = [
  { id: 'vision110', role: 'sunny', behind: 'rider' }, { id: 'wavealpha110', role: 'courier', load: 'meal' }, { id: 'vios', role: 'clerk' }, { id: 'bus', role: 'clerk', where: 'city' }, { id: 'cyclo', role: 'cyclist', behind: 'aunt', where: 'town' },
  { id: 'vario160', role: 'rider' }, { id: 'vision110', role: 'rider', behind: 'sunny', child: true }, { id: 'sirius', role: 'sunny', load: 'box' }, { id: 'exciter155', role: 'rider', behind: 'rider' }, { id: 'wavealpha110', role: 'rider', load: 'crates' }, { id: 'vario160', role: 'courier', load: 'meal' },
];
