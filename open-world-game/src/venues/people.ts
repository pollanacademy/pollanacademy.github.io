/** Who is at the airport, the stadium and the race track, for src/life/scenes.ts. */
import { ISLAND } from '../core/config.ts';
import type { Extra, Scene } from '../life/scenes.ts';
import { AIRPORT, BAGS, DESKS } from './airport.ts';
import { POSTS, STAND, START, TRACK, point } from './circuit.ts';
import type { Site } from './place.ts';
import { STADIUM } from './stadium.ts';

type Who = Omit<Extra, 'scene'>; export type Venue = Omit<Scene, 'x' | 'z' | 'who'> & { who: Who[] };
const { PI } = Math, E = PI / 2;
/** In the frame of a place: yaw 0 looks to -v, PI / 2 to -u. */
const at = (s: Site) => (does: Extra['does'], role: Extra['role'], u: number, v: number, yaw: number, more: Partial<Who> = {}): Who => { const p = s.at(u, v); return { does, role, x: p.x, z: p.z, yaw: s.turn(yaw), ...more }; };
const a = at(AIRPORT), bag = (i: number, role: Extra['role'], yaw: number, side = 1): Who => a('watch', role, BAGS[i][0] + 0.64 * side, BAGS[i][1], yaw);
const PORT: Venue[] = [
  ...DESKS.map((u, i): Venue => ({ worth: i % 3 === 1 ? 1.8 : 1.3, who: [a('serve', 'clerk', u + 0.3, -42.9, 0)] })), { worth: 1.6, who: [a('serve', 'keeper', -50.7, -53.6, -E)] }, { worth: 1.5, who: [a('serve', 'clerk', 9, -42.4, 0)] }, { worth: 1.4, who: [a('serve', 'driver', 21, -77.4, PI)] }, { worth: 1.4, who: [a('serve', 'keeper', -66.4, -35.3, E)] }, { worth: 1.2, who: [a('serve', 'keeper', 170.9, -51.6, 0)] },
  { worth: 1.7, who: [bag(0, 'guest', PI), bag(1, 'aunt', PI)] }, { worth: 1.5, who: [bag(2, 'clerk', -E), a('watch', 'kid', 20.4, -56.9, E)] }, { worth: 1.6, who: [bag(3, 'guest', PI, -1), a('watch', 'pupil', -12, -56.2, PI)] }, { worth: 1.2, who: [bag(4, 'aunt', 0.4)] },
  { worth: 1.7, who: [bag(5, 'parent', 0), a('watch', 'kid', -23.9, -63.2, -E)] }, { worth: 1.5, who: [bag(6, 'guest', 0), a('watch', 'clerk', 22.6, -63.6, E)] }, { worth: 1.4, who: [bag(7, 'clerk', 0.3)] },
  // on the apron: by the stairs, at the carts, with the loader
  { worth: 1.5, who: [a('watch', 'sweeper', -48.8, -17.6, -E)] }, { worth: 1.4, who: [a('watch', 'sweeper', -34, 4.2, E), a('watch', 'sweeper', -30.9, 1.2, E)] }, { worth: 1.3, who: [a('watch', 'sweeper', 10.4, 3.2, 1.9)] }, { worth: 1.2, who: [a('watch', 'clerk', -10, -18.4, -E), a('watch', 'guest', -12.4, -20.6, -2.2)] }, { worth: 0.9, who: [a('sweep', 'sweeper', 40, -63.4, 0.6)] },
];
const b = at(STADIUM), ringAt = (s: Site, u: number, v: number, r: number): [number, number, number] => { const p = s.at(u, v); return [p.x, p.z, r]; };
const GROUND: Venue[] = [
  { worth: 1.6, who: [b('serve', 'clerk', -38.4, 12, E)] }, { worth: 1.4, who: [b('serve', 'clerk', -38.4, -8, E)] }, { worth: 1.5, who: [b('serve', 'keeper', -35.89, -19, E)] }, { worth: 1.3, who: [b('serve', 'aunt', -35.89, 22, E)] }, { worth: 1.5, who: [b('watch', 'keeper', -35.6, 3.4, E)] },
  // a trainer at the side, two running after each other, two keeping it up, three stretching
  { worth: 1.9, who: [b('tag', 'kid', -4, 7.6, -E, { mate: 0 }), b('tag', 'kid', -1.6, 10, 0, { mate: 1 }), b('watch', 'parent', -9.6, 7.2, -E)], ring: ringAt(STADIUM, -4, 10, 2.4) }, { worth: 1.8, who: [b('tag', 'splash', 16, -8.4, -E, { mate: 0 }), b('tag', 'splash', 18.6, -5.8, 0, { mate: 1 }), b('watch', 'guest', 12, -6.4, -E)], ring: ringAt(STADIUM, 16, -5.8, 2.6) },
  { worth: 1.7, who: [b('shuttle', 'splash', 22, 2.4, PI, { mate: 0 }), b('shuttle', 'splash', 22, 5.4, 0, { mate: 1 }), b('watch', 'parent', 24.6, 3.9, E)] }, { worth: 1.6, who: [b('exercise', 'kid', 17, 14.6, 0), b('exercise', 'splash', 19, 15, 0), b('exercise', 'kid', 21, 14.6, 0)] }, { worth: 1.3, who: [b('watch', 'clerk', 2, -26.8, PI), b('watch', 'parent', 3.2, -27, PI)] },
  { worth: 1.2, who: [b('watch', 'aunt', -33.4, 30.4, 0), b('watch', 'pupil', -34.4, 30.2, 0)] }, { worth: 1.2, who: [b('watch', 'guest', -44.6, -12.4, 1), b('watch', 'pupil', -45.6, -12.9, -1.6)] },
];
const c = at(TRACK), P0 = point(START), R0 = -Math.atan2(P0.dz, P0.dx), pit = (s: number, d: number): [number, number] => [P0.u + P0.dx * s - P0.dz * d, P0.v + P0.dz * s + P0.dx * d], seat = (x: number, z: number): [number, number] => [STAND.u + x * Math.cos(STAND.rot) + z * Math.sin(STAND.rot), STAND.v - x * Math.sin(STAND.rot) + z * Math.cos(STAND.rot)];
const RACE: Venue[] = [
  { worth: 1.6, who: [c('serve', 'clerk', 157, -22.5, E)] }, ...POSTS.map((p, i): Venue => ({ worth: 1.4 - i * 0.05, who: [c('serve', 'keeper', p.u - 0.85 * Math.cos(p.rot) + 0.25 * Math.sin(p.rot), p.v + 0.85 * Math.sin(p.rot) + 0.25 * Math.cos(p.rot), p.rot + PI)] })),
  // at the garages: mechanics by the karts, a child being shown how to steer; on the front step of the stand: who has come to look
  { worth: 1.7, who: [c('watch', 'sweeper', ...pit(-14, 19.2), R0), c('watch', 'kid', ...pit(-12.2, 18.9), R0 + 0.7)] }, { worth: 1.6, who: [c('watch', 'parent', ...pit(9.4, 19.4), R0), c('watch', 'pupil', ...pit(10.8, 19.2), R0 + 0.6)] }, { worth: 1.3, who: [c('watch', 'sweeper', ...pit(-3.6, 21.6), R0 + PI)] }, { worth: 1.2, who: [c('watch', 'clerk', ...pit(4.4, 21.9), R0 + PI)] },
  { worth: 1.5, who: [c('watch', 'aunt', ...seat(-4, -0.45), STAND.rot + PI), c('watch', 'kid', ...seat(-3, -0.45), STAND.rot + PI)] }, { worth: 1.4, who: [c('watch', 'guest', ...seat(8.4, -0.45), STAND.rot + PI), c('watch', 'pupil', ...seat(9.4, -0.45), STAND.rot + PI)] }, { worth: 1.1, who: [c('watch', 'pupil', 30, -26.4, 0.4), c('watch', 'kid', 29, -26, 0.3)] },
];
export const VENUES: readonly Venue[] = ISLAND.on ? [...PORT, ...GROUND, ...RACE] : [];
