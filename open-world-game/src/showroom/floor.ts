/** Where one can walk in the hall, and where things happen in it. In the measure of the hall. */
import type { Collider } from '../core/collide.ts';
import { INDOORS } from '../core/town.ts';
import { BAY, DESK, DOOR, LIFTED, LOUNGE, PARKED, ROOM as R, STAND } from './plan.ts';

/** Where the hall stands in the world, beyond the homes. */
export const HALL = { x: INDOORS + 100, z: 200 };
export const ENTRY = { x: DOOR.x, z: R.z1 - 1.3, yaw: 0.35 };
/** To talk to whoever sells, and to use the garage. */
export const SPOTS = { dealer: { x: DESK.x, z: DESK.z - 1.0, r: 1.7 }, garage: { x: (BAY.x0 + BAY.x1) / 2 + 1, z: BAY.z1 + 1.1, r: 1.9 } } as const;
const ring = { x: HALL.x + STAND.x, z: HALL.z + STAND.z };
/** Where the vehicle that is being looked at stands, in the world: all of them on the ring, two wheels turned a little more to the side. */
export const EXHIBIT = { large: { ...ring, yaw: STAND.yaw }, small: { ...ring, yaw: STAND.yaw - 0.45 } };
/** From where it is looked at: which way, and how far back there is room. */
export const LOOK = { large: { from: [-2.2, 0.55, 7.6], far: 9.2 }, small: { from: [-2.0, 0.5, 7.6], far: 9.2 } } as const;
export const throughDoor = (x: number, z: number) => Math.abs(x - DOOR.x) < DOOR.w / 2 && z > R.z1 - 0.62;
const box = (x: number, z: number, hx: number, hz: number, rot = 0): Collider => ({ t: 'b', x: x + HALL.x, z: z + HALL.z, hx, hz, rot });
export function solids(): Collider[] {
  const w = (R.x1 - R.x0) / 2, cx = (R.x0 + R.x1) / 2, cz = (R.z0 + R.z1) / 2, d = (R.z1 - R.z0) / 2, l = DOOR.x - DOOR.w / 2, r = DOOR.x + DOOR.w / 2;
  const o = [box(cx, R.z0 - 0.4, w + 1, 0.4), box(R.x0 - 0.4, cz, 0.45, d + 1), box(R.x1 + 0.4, cz, 0.4, d + 1), box((R.x0 + l) / 2, R.z1 + 0.35, (l - R.x0) / 2, 0.45), box((r + R.x1) / 2, R.z1 + 0.35, (R.x1 - r) / 2, 0.45), box(DOOR.x, R.z1 + 0.6, DOOR.w, 0.3)];
  for (const p of PARKED) { const car = p.id === 'gt3'; o.push({ ...box(p.x, p.z, car ? 0.95 : 0.36, car ? 2.35 : 0.95, p.yaw), top: car ? 1.8 : 1.1 } as Collider); }
  o.push({ ...box(STAND.x, STAND.z, 1.0, 2.4, STAND.yaw), top: 1.9 } as Collider);
  o.push({ ...box(DESK.x, DESK.z, 1.36, 0.42, DESK.yaw), top: 1.1 } as Collider, { ...box(LOUNGE.x + 0.35, LOUNGE.z + 0.9, 1.1, 0.5), top: 0.8 } as Collider, { ...box(LOUNGE.x - 0.35, LOUNGE.z - 1.25, 0.42, 0.45), top: 0.8 } as Collider, { ...box(LOUNGE.x + 1.05, LOUNGE.z - 1.25, 0.42, 0.45), top: 0.8 } as Collider, { t: 'c', x: HALL.x + LOUNGE.x + 0.35, z: HALL.z + LOUNGE.z - 0.2, r: 0.48, top: 0.5 }); void LIFTED;
  return o;
}
