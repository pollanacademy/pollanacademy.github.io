/** Who works, sits and plays in the first village. Data for src/life/scenes.ts, world metres; yaw 0 looks to -z. */
import type { Extra } from '../../life/scenes.ts';
import { FACE, ORCHARD, PAGODA, lanePoint } from './hamlet.ts';
import { farms, spot } from './place.ts';
import { BOATS, CAFE, MARKET, marketPoint } from './chonoi.ts';

type Who = Omit<Extra, 'scene'>;
export interface VillageScene { worth: number; who: Who[]; table?: boolean; ring?: readonly [number, number, number] }
const { PI } = Math, OUT = FACE + PI, IN = FACE, RIGHT = FACE - PI / 2, LEFT = FACE + PI / 2;
const yard = (seed: number) => farms.find(f => f.seed === seed)!, one = (does: Who['does'], role: Who['role'], [x, z]: [number, number], yaw: number, more: Partial<Who> = {}): Who => ({ does, role, x, z, yaw, ...more });
const sit = (seed: number, u: number, v: number, a: Who['role'], b: Who['role']): VillageScene => { const f = yard(seed); return { worth: 1.2, table: true, who: [one('sip', a, spot(f, u - 0.62, v), RIGHT, { mate: 0, reach: 0.62 }), one('sip', b, spot(f, u + 0.62, v), LEFT, { mate: 1, reach: 0.62 })] }; };
export const VILLAGE: VillageScene[] = [];
{
  const stores = [yard(8849), yard(2340)], ring = spot(stores[1], 0.2, -6.3);
  // the two village stores: whoever keeps them stands behind the table with the plate to pay by phone
  VILLAGE.push({ worth: 1.5, who: [one('serve', 'keeper', spot(stores[0], 1.9, -11.75), OUT, { voice: 'co' })] }, { worth: 1.4, who: [one('serve', 'aunt', spot(stores[1], 1.9, -11.75), OUT)] });
  VILLAGE.push({ ...sit(8849, -2.0, -6.2, 'elder', 'farmer'), worth: 1.35 }, sit(5579, 3.4, -9.3, 'elder', 'aunt'), sit(477, 3.4, -9.3, 'aunt', 'guest'), { ...sit(3775, 3.4, -9.3, 'elder', 'farmer'), worth: 1.1 });
  VILLAGE.push({ worth: 1.3, ring: [ring[0], ring[1], 1.9], who: [one('tag', 'kid', [ring[0], ring[1] - 1.9], PI / 2, { mate: 0 }), one('tag', 'kid', [ring[0] + 1.9, ring[1]], 0, { mate: 1 }), one('watch', 'aunt', spot(stores[1], 3.7, -8.4), LEFT)] });
  // turning the rice that dries in the yard
  VILLAGE.push({ worth: 1.25, who: [one('tend', 'farmer', spot(yard(2007), 1.65, -8.4), LEFT)] }, { worth: 1.15, who: [one('tend', 'aunt', spot(yard(2358), 1.65, -8.6), LEFT)] });
  // in the rice over the water, and at the canal
  VILLAGE.push({ worth: 1.45, who: [one('tend', 'farmer', lanePoint(334, 10.6), IN), one('tend', 'farmer', lanePoint(336.6, 11.2), IN)] }, { worth: 1.3, who: [one('tend', 'farmer', lanePoint(213, 11), IN), one('tend', 'aunt', lanePoint(215.4, 10.5), IN)] }, { worth: 1.2, who: [one('tend', 'farmer', lanePoint(398, 11), IN), one('watch', 'farmer', lanePoint(400.2, 10.4), OUT)] });
  VILLAGE.push({ worth: 1.3, who: [one('fish', 'elder', lanePoint(311, 2.85), OUT, { voice: 'ong' }), one('watch', 'kid', lanePoint(312.2, 2.8), OUT)] });
  // the orchard: fruit sold in front, work on the beds
  VILLAGE.push({ worth: 1.45, who: [one('serve', 'aunt', spot(ORCHARD, 4.2, -2.9), OUT)] }, { worth: 1.1, who: [one('tend', 'farmer', spot(ORCHARD, -8.8, -5.9), LEFT)] });
}
// the floating market: traders on their boats, buyers on the landing stage, guests of the hammock café
{
  const P = marketPoint, W = MARKET.rot, out = W + PI, back = W, up = W - PI / 2, down = W + PI / 2, on = (i: number, u: number, v = 0) => { const b = BOATS[i], [x, z] = P(b.u, b.v); return spot({ x, z, rot: b.rot }, u, v); };
  VILLAGE.push({ worth: 1.6, who: [one('serve', 'aunt', on(0, -0.05, 0.5), down, { voice: 'co' }), one('watch', 'guest', P(-0.85, 20.3), up)] }, { worth: 1.55, who: [one('serve', 'farmer', on(1, -0.05, -0.5), up), one('watch', 'elder', P(0.85, 19.4), down)] });
  VILLAGE.push({ worth: 1.5, who: [one('serve', 'aunt', on(4, -0.5), up)] }, { worth: 1.45, who: [one('serve', 'aunt', on(5, -0.9), down)] }, { worth: 1.4, who: [one('serve', 'farmer', on(6, -1.0), back)] }, { worth: 1.3, who: [one('serve', 'aunt', on(7, -0.5), back)] });
  VILLAGE.push({ worth: 1.35, who: [one('watch', 'guest', P(-3.4, 28.6), out), one('watch', 'kid', P(-2.6, 28.7), out)] }, { worth: 1.25, who: [one('serve', 'farmer', on(2, -0.05, 0.5), back)] });
  const [cx, cz] = P(CAFE.u, CAFE.v), cafe = { x: cx, z: cz, rot: CAFE.rot }; VILLAGE.push({ worth: 1.3, who: [one('serve', 'keeper', spot(cafe, 3, -0.85), CAFE.rot + PI)] });
}
// at the pagoda: somebody sweeps the court, two have come to visit
VILLAGE.push({ worth: 1.25, who: [one('tend', 'elder', spot(PAGODA, -6.5, -3.4), FACE)] }, { worth: 1.05, who: [one('watch', 'aunt', spot(PAGODA, 0.9, -4.6), OUT), one('watch', 'kid', spot(PAGODA, 1.7, -4.5), OUT)] });
