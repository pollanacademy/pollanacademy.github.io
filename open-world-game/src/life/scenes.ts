/** Who stands and sits about the town, and who rides what. Data only, so that the game, the paths and the tests all see the same. */
import type { Collider } from '../core/collide.ts';
import type { VehicleId } from '../vehicles/types.ts';
import type { Role } from './looks.ts';
import type { Load } from './wares.ts';

const { PI } = Math;
/** chess: at the board, moving by turns. sip: now and then from a glass. eat: over a bowl of phở. rest: on the saddle of a parked motorbike, waiting for a fare. exercise: standing, all together. */
export interface Extra { does: 'chess' | 'sip' | 'eat' | 'rest' | 'exercise'; role: Role; x: number; z: number; yaw: number; /** the other one at the table */ mate?: 0 | 1 }
export const BOARD = { x: -8.1, z: -92.3 }, FARE = { x: 5.2, z: -79.9, yaw: PI / 2 };
/** Low tables the town has at the phở shop and the café, 0.45 m high. */
export const TABLES = [{ x: -9.6, z: -103.4, food: true }, { x: -17, z: -103.2, food: false }] as const;
const REACH = 0.74, pair = (does: Extra['does'], c: { x: number; z: number }, roles: [Role, Role]): Extra[] => [{ does, role: roles[0], x: c.x - REACH, z: c.z, yaw: -PI / 2, mate: 0 }, { does, role: roles[1], x: c.x + REACH, z: c.z, yaw: PI / 2, mate: 1 }];
/** `low` has the first three of them, `medium` seven. */
export const EXTRAS: readonly Extra[] = [
  ...pair('chess', BOARD, ['elder', 'elder']), { does: 'rest', role: 'driver', x: FARE.x + 0.22, z: FARE.z, yaw: PI },
  ...pair('eat', TABLES[0], ['guest', 'guest']), { does: 'exercise', role: 'aunt', x: -3.9, z: -83.4, yaw: 0 }, { does: 'exercise', role: 'elder', x: -2.4, z: -84.2, yaw: 0 },
  ...pair('sip', TABLES[1], ['guest', 'aunt']), { does: 'exercise', role: 'aunt', x: -3.9, z: -85.2, yaw: 0 }, { does: 'exercise', role: 'elder', x: -2.4, z: -86, yaw: 0 },
];
/** Room each of them takes, knees and all; and the board's table. */
export const extraColliders = (many: number): Extract<Collider, { t: 'c' }>[] => { const e = EXTRAS.slice(0, many).map(e => { const o = e.does === 'exercise' ? 0 : 0.14; return { t: 'c' as const, x: e.x - Math.sin(e.yaw) * o, z: e.z - Math.cos(e.yaw) * o, r: e.does === 'exercise' ? 0.3 : 0.36 }; }); return [...e, { t: 'c', ...BOARD, r: 0.3 }]; };

/** One vehicle on the road: the rider, who sits behind, whether a child sits between the two, and the goods. Never more than two grown-ups. */
export interface Trip { id: VehicleId | 'cyclo'; role?: Role; behind?: Role; child?: true; load?: Load }
/** In the order they are sent out: `low` has the first three, `medium` six. Everyday bikes; a supercar only as the last on `high`. */
export const TRIPS: readonly Trip[] = [
  { id: 'wavealpha110', role: 'rider', load: 'crates' }, { id: 'vision110', role: 'sunny', behind: 'rider' }, { id: 'cyclo', role: 'cyclist', behind: 'aunt' },
  { id: 'vario160', role: 'rider' }, { id: 'sirius', role: 'sunny', load: 'box' }, { id: 'vision110', role: 'rider', behind: 'sunny', child: true },
  { id: 'exciter155', role: 'rider', behind: 'rider' }, { id: 'wavealpha110', role: 'sunny', load: 'bags' }, { id: 'huracan' },
];
