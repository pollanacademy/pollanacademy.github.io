/** The floating market (Chợ Nổi) on the river: where its landing, its boats and its people are. Frame MARKET: u along the bank, v out over the water. */
import type { Collider } from '../../core/collide.ts';
import { SEA_Y } from '../../core/town.ts';
import { addFloor } from '../deck.ts';
import { DECK, GHE, LOWDECK } from './boats.ts';
import { spot, within } from './place.ts';

export const MARKET = { x: -576, z: 1400, y: 0.2, rot: Math.atan2(0.855, -0.519) };
/** Way from the road, landing on the bank, gangway down, landing stage: u0, u1, v0, v1 and heights at v0 and v1. */
export const FLOATS = SEA_Y + 0.45, UP = MARKET.y + 0.06;
export const DECKS = { way: [-1.3, 1.3, -61, -5, UP, UP], quay: [-6, 6, -5, 2.6, UP, UP], gang: [-0.9, 0.9, 2.6, 11, UP, FLOATS], stage: [-1.5, 1.5, 11, 27, FLOATS, FLOATS], cross: [-10, 10, 27, 29.6, FLOATS, FLOATS] } as const;
const OUT = MARKET.rot - Math.PI / 2, DOWN = MARKET.rot;
export type BoatKind = 'ghe0' | 'ghe1' | 'ghe2' | 'food' | 'fruit' | 'tour';
export interface Boat { kind: BoatKind; u: number; v: number; rot: number }
/** `turn` from the line out of the bank. */
const boat = (kind: BoatKind, u: number, v: number, turn: number): Boat => ({ kind, u, v, rot: OUT + turn });
export const BOATS: readonly Boat[] = [
  boat('ghe0', -3.25, 20.2, 0.02), boat('ghe1', 3.3, 19.4, -0.03), { kind: 'ghe2', u: 4.4, v: 31.4, rot: DOWN + 0.03 }, { kind: 'tour', u: -5.2, v: 31.2, rot: DOWN + Math.PI - 0.02 },
  boat('food', 5.9, 23.4, 0.35), boat('fruit', -6.0, 23.6, -0.3), boat('fruit', 0.4, 35.8, 1.25), boat('food', -10.5, 36.5, 2.2),
  boat('ghe1', -15, 24, 0.12), boat('ghe2', 14.5, 22.5, -0.1), boat('ghe0', 9.5, 39.5, 1.5), boat('ghe2', -19.5, 34, 1.7), boat('ghe1', -4, 44.5, 1.35), boat('fruit', 16, 33.5, 2.6),
];
/** The hammock café by the way, and the board over the landing. */
export const CAFE = { u: -8.6, v: -13, rot: MARKET.rot + Math.PI / 2 }, BOARD_AT = { u: 0, v: -4.6 };
export const marketPoint = (u: number, v: number) => spot(MARKET, u, v);
const inBoat = (b: Boat, x: number, z: number) => { const [bx, bz] = marketPoint(b.u, b.v); return within({ x: bx, z: bz, rot: b.rot }, x, z); };
/** Boards one can stand on, else -1e9. */
export function marketFloor(x: number, z: number): number {
  const [u, v] = within(MARKET, x, z); if (Math.abs(u) > 24 || v < -62 || v > 50) return -1e9;
  for (const [a, b, c, d, p, q] of Object.values(DECKS)) if (u >= a && u <= b && v >= c && v <= d) return p + ((q - p) * (v - c)) / (d - c);
  for (const b of BOATS) { const [p, q] = inBoat(b, x, z), big = b.kind.startsWith('ghe'), [l, w, y] = big ? [GHE.l * 0.4, 1.05, DECK] : b.kind === 'tour' ? [3.6, 0.95, 0.36] : [2.1, 0.45, LOWDECK]; if (Math.abs(p) < l && Math.abs(q) < w) return SEA_Y + y + 0.02; } return -1e9;
}
{ const [x0, z0] = marketPoint(CAFE.u, CAFE.v); addFloor({ x0: MARKET.x - 70, z0: MARKET.z - 70, x1: MARKET.x + 70, z1: MARKET.z + 70 }, (x, z) => { const [u, v] = within({ x: x0, z: z0, rot: CAFE.rot }, x, z); return Math.abs(u) < 4.45 && v > -2.8 && v < 2.5 ? MARKET.y + 0.06 : marketFloor(x, z); }); }
export function marketSolids(): Collider[] {
  const out: Collider[] = [], box = (u: number, v: number, hx: number, hz: number, rot: number, top: number) => { const [x, z] = marketPoint(u, v); out.push({ t: 'b', x, z, hx, hz, rot, top }); }, post = (u: number, v: number, r: number, top: number) => { const [x, z] = marketPoint(u, v); out.push({ t: 'c', x, z, r, top }); };
  for (const b of BOATS) { const [l, w] = b.kind.startsWith('ghe') ? [5.0, 1.3] : b.kind === 'tour' ? [4.3, 1.1] : [2.6, 0.6]; box(b.u, b.v, l, w, b.rot, SEA_Y + 2.4); }
  for (const s of [-1, 1]) { box(s * 0.95, 6.8, 0.05, 4.2, MARKET.rot, UP + 1); box(s * 3.45, 2.5, 2.5, 0.06, MARKET.rot, UP + 1); box(s * 5.95, -0.6, 0.06, 3.1, MARKET.rot, UP + 1); post(BOARD_AT.u + s * 2.6, BOARD_AT.v, 0.16, UP + 4); }
  return out;
}
