/**
 * The hall of the vehicle showroom, in its own measure: metres, the turntable in the middle, +z toward the street, floor at 0.
 * Pure numbers. Everything that shines, and everything that throws a shadow, is listed here once: the walls are drawn from it and their light is worked out from it.
 */
import type { V3 } from '../world/kit.ts';
import type { VehicleId } from '../vehicles/types.ts';

export const ROOM = { x0: -12, x1: 12, z0: -7.2, z1: 9.4, h: 5.2 };
/** The workshop behind its glass wall. */
export const BAY = { x0: -12, x1: -4.9, z0: -12.8, z1: -7.2, h: 4.3 };
/** The wall with the name on it, between the workshop and the second gallery. */
export const WALL = { x0: -4.9, x1: 5.6 };
/** Tall glass toward the street, and the way in. */
export const FRONT = { x0: -8.4, x1: 8.4, h: 4.5 }, DOOR = { x: 5.2, w: 2.2, h: 2.7 };
/** Behind the second gallery the wall is glass too, onto a planted court open to the sky. */
export const COURT = { x0: 5.7, x1: 11.95, h: 4.6, deep: 4.2 };
export const TABLE = { r: 2.9 };
/** Where the vehicle that is being looked at stands. */
export const STAND = { x: 0, z: 0, yaw: 2.47 } as const;
/** The bay for two wheels, under its own three lamps. */
export const BIKES = { x: -7.9, z: 3.4 } as const;
/** Others, dimly lit. */
export const PARKED: readonly { id: VehicleId; x: number; z: number; yaw: number; paint: number }[] = [
  { id: 'gt3', x: 7.1, z: -3.9, yaw: 2.2, paint: 3 },
  { id: 'sh160i', x: -6.0, z: -5.0, yaw: 2.5, paint: 0 },
  { id: 'vision110', x: -7.7, z: -5.1, yaw: 2.5, paint: 1 },
  { id: 'winnerr', x: BIKES.x, z: BIKES.z, yaw: 2.2, paint: 0 },
  { id: 'vario160', x: -9.4, z: -5.2, yaw: 2.5, paint: 4 },
];
/** On the lift in the workshop. */
export const LIFTED = { id: 'exciter155' as VehicleId, x: -8.2, z: -9.9, y: 0.78, yaw: 1.35, paint: 0 };

/** A shining rectangle: its middle, two half edges, light it gives (linear, red green blue). Faces along u x v. */
export interface Lamp { at: V3; u: V3; v: V3; glow: V3; /** points along u and v that stand for it */ n: [number, number]; /** already part of something else, so it is not drawn */ hidden?: boolean }
const k = (c: V3, s: number): V3 => [c[0] * s, c[1] * s, c[2] * s];
const WHITE: V3 = [0.98, 1, 1.03], WARM: V3 = [1, 0.72, 0.42], COOL: V3 = [0.86, 0.95, 1], DAY: V3 = [0.80, 0.92, 1];
export const SLATS = { n: 5, half: 4.7, w: 0.2, pitch: 0.98, y: 4.72, z: 0.5 };
export const LAMPS: readonly Lamp[] = [
  // five long blades of light over the turntable
  ...Array.from({ length: SLATS.n }, (_, i): Lamp => ({ at: [0, SLATS.y, SLATS.z + (i - (SLATS.n - 1) / 2) * SLATS.pitch], u: [SLATS.half, 0, 0], v: [0, 0, SLATS.w], glow: k(WHITE, 11), n: [6, 1] })),
  // two thin lines that run the whole depth of the hall
  ...[-8.9, 8.9].map((x): Lamp => ({ at: [x, 4.98, 1.1], u: [0.05, 0, 0], v: [0, 0, 7.6], glow: k(WHITE, 13), n: [1, 8] })),
  // hidden along the top and the foot of the wall with the name
  { at: [(WALL.x0 + WALL.x1) / 2, 5.0, -6.86], u: [(WALL.x1 - WALL.x0) / 2 - 0.1, 0, 0], v: [0, 0, 0.09], glow: k(WARM, 17), n: [12, 1], hidden: true },
  // three over the motorbikes
  ...[-0.6, 0, 0.6].map((d): Lamp => ({ at: [BIKES.x, 3.5, BIKES.z + d * 1.5], u: [1.7, 0, 0], v: [0, 0, 0.09], glow: k(WHITE, 15), n: [4, 1] })),
  // the workshop
  ...[-9, -11.2].map((z): Lamp => ({ at: [-8.4, 4.0, z], u: [2.7, 0, 0], v: [0, 0, 0.07], glow: k(COOL, 26), n: [5, 1] })),
  // the street, through the tall glass
  { at: [0, FRONT.h / 2, ROOM.z1 - 0.05], u: [0, FRONT.h / 2, 0], v: [FRONT.x1, 0, 0], glow: k(DAY, 2.6), n: [3, 8], hidden: true },
  // the court
  { at: [(COURT.x0 + COURT.x1) / 2, COURT.h / 2, ROOM.z0 + 0.05], u: [(COURT.x1 - COURT.x0) / 2, 0, 0], v: [0, COURT.h / 2, 0], glow: k(DAY, 3.2), n: [4, 3], hidden: true },
];

/** A block that throws a shadow: middle, half size, turned about the upright. */
export interface Block { x: number; y: number; z: number; hx: number; hy: number; hz: number; yaw: number }
const car = (x: number, z: number, yaw: number): Block[] => [{ x, y: 0.55, z, hx: 0.86, hy: 0.33, hz: 2.15, yaw }, { x, y: 1.0, z, hx: 0.68, hy: 0.3, hz: 1.0, yaw }];
const bike = (x: number, z: number, yaw: number, y = 0): Block => ({ x, y: y + 0.6, z, hx: 0.16, hy: 0.42, hz: 0.75, yaw });
export const DESK = { x: 9.4, z: 6.2, yaw: 0 }, LOUNGE = { x: -9.6, z: 7.2 };
export const BLOCKS: readonly Block[] = [
  { x: (WALL.x0 + WALL.x1) / 2, y: 2.6, z: ROOM.z0 - 0.2, hx: (WALL.x1 - WALL.x0) / 2, hy: 2.6, hz: 0.2, yaw: 0 }, // wall with the name
  { x: BAY.x1 + 0.1, y: 2.6, z: (BAY.z0 + BAY.z1) / 2, hx: 0.1, hy: 2.6, hz: (BAY.z1 - BAY.z0) / 2, yaw: 0 },
  ...PARKED.flatMap(p => (p.id === 'gt3' ? car(p.x, p.z, p.yaw) : [bike(p.x, p.z, p.yaw)])), bike(LIFTED.x, LIFTED.z, LIFTED.yaw, LIFTED.y),
  { x: DESK.x, y: 0.52, z: DESK.z, hx: 1.3, hy: 0.5, hz: 0.38, yaw: DESK.yaw },
];
