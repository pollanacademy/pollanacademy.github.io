/** Who is about in the quarters, for src/life/scenes.ts. */
import type { Extra, Scene } from '../life/scenes.ts';
import { QUARTERS } from './all.ts';
import type { Quarter } from './quarter.ts';
import { MART, NORTH } from './north.ts';
import { DOCKS } from './docks.ts';
import { SOUTH, YARD } from './south.ts';
import { TABLES, WEST } from './west.ts';

type Who = Omit<Extra, 'scene'>; export type Folk = Omit<Scene, 'x' | 'z' | 'who'> & { who: Who[] };
const { PI } = Math, E = PI / 2;
/** In the frame of a quarter: yaw 0 looks to -v, PI / 2 to -u. */
const at = (q: Quarter) => (does: Extra['does'], role: Extra['role'], u: number, v: number, yaw: number, more: Partial<Who> = {}): Who => { const p = q.g.out(u, v); return { does, role, x: p.x, z: p.z, yaw: q.g.turn(yaw), ...more }; };
/** Two at a low table. */
const meal = (w: ReturnType<typeof at>, [u, v]: readonly [number, number], a: Extra['role'], b: Extra['role']): Who[] => [w('eat', a, u - 0.56, v, -E, { mate: 0, reach: 0.56, on: 'there' }), w('eat', b, u + 0.56, v, E, { mate: 1, reach: 0.56, on: 'there' })];
const w = at(WEST), west: Folk[] = [
  ...TABLES.map((t, i): Folk => ({ worth: 1.5 - i * 0.1, who: meal(w, t, (['guest', 'driver', 'clerk', 'aunt', 'pupil'] as const)[i], (['clerk', 'driver', 'aunt', 'guest', 'pupil'] as const)[i]) })),
  { worth: 1.8, who: [w('shuttle', 'splash', 32, -32.4, -E, { mate: 0 }), w('shuttle', 'splash', 39.2, -32.4, E, { mate: 1 }), w('watch', 'parent', 35.6, -27.9, 0)] }, { worth: 1.8, who: [w('tag', 'kid', 13, -36.6, -E, { mate: 0 }), w('tag', 'kid', 14.6, -34.9, 0, { mate: 1 }), w('watch', 'parent', 11.6, -31, -E)], ring: [WEST.g.out(13.6, -35.6).x, WEST.g.out(13.6, -35.6).z, 1.5] },
  { worth: 1.5, who: [w('watch', 'kid', 18.4, -28.4, E), w('watch', 'parent', 19, -26.2, 0)] }, { worth: 1.3, who: [w('exercise', 'aunt', 19, -15.6, 0), w('exercise', 'elder', 21.4, -15.2, 0), w('exercise', 'aunt', 24, -15.6, 0)] }, { worth: 1.2, who: [w('watch', 'elder', 17, 1.7, 0), w('watch', 'aunt', 18.2, 1.8, 0.1)] },
  { worth: 1.3, who: [w('watch', 'clerk', 0.6, 0, PI), w('watch', 'aunt', 1.7, 0.3, E)] }, { worth: 1, who: [w('sweep', 'sweeper', 14, -22, 0.8)] }, { worth: 1.1, who: [w('watch', 'aunt', -105.6, -24, 2), w('watch', 'elder', -105, -22.8, -0.6)] }, { worth: 1, who: [w('watch', 'kid', -60, 42, -E), w('watch', 'kid', -58.8, 42.2, E)] },
  { worth: 1.4, who: [w('watch', 'aunt', 21.4, 37, -E), w('watch', 'guest', 22.6, 36.8, E)] }, { worth: 1.2, who: [w('watch', 'aunt', 12, 28.9, PI)] },
];
const n = at(NORTH), m = (does: Extra['does'], role: Extra['role'], x: number, z: number, yaw: number) => n(does, role, MART.u - x, MART.v - z, yaw + PI), north: Folk[] = [
  { worth: 1.5, who: [m('watch', 'aunt', -9.5, -9, E)] }, { worth: 1.4, who: [m('watch', 'parent', 1.9, -9.4, E), m('watch', 'kid', 1.9, -10.3, E)] }, { worth: 1.4, who: [m('watch', 'guest', -5.6, -17, 0), m('watch', 'clerk', 5.4, -17, 0)] }, { worth: 1.3, who: [m('watch', 'aunt', 9.5, -12.4, E)] }, { worth: 1.2, who: [m('watch', 'guest', -7, -2.2, 0.3)] }, { worth: 1.2, who: [m('watch', 'clerk', 3.4, 2, 2.4), m('watch', 'guest', 4.3, 1.4, -0.7)] },
  { worth: 1.7, who: [n('tag', 'kid', -22.6, -21.2, -E, { mate: 0 }), n('tag', 'kid', -21, -19.6, 0, { mate: 1 })], ring: [NORTH.g.out(-24, -20.6).x, NORTH.g.out(-24, -20.6).z, 0.9] }, { worth: 1.6, who: [n('watch', 'kid', -21.2, -22.6, -E), n('watch', 'parent', -21.4, -18.9, 0)] }, { worth: 1.4, who: [n('exercise', 'elder', -30, -9.2, 0), n('exercise', 'aunt', -32, -9.4, 0), n('exercise', 'aunt', -31, -7.6, 0)] }, { worth: 1.3, who: [n('watch', 'elder', -31.6, -15.4, -E), n('watch', 'elder', -30.4, -15.2, E)] },
  { worth: 1.1, who: [n('sweep', 'sweeper', -9.6, 1.4, 0.8)] }, { worth: 1.2, who: [n('watch', 'clerk', 44, 14.6, 0.3), n('watch', 'parent', 45, 14.9, 1)] },
];
const s = at(SOUTH), inShop = (i: number, x: number, z: number, yaw: number, south = true): [number, number, number] => { const u = -7.6 + i * 10.6; return south ? [u - x, 6.35 - z, yaw + PI] : [u + x, 57.65 + z, yaw]; };
const south: Folk[] = [
  // at work: by the bench, at the tyres, under the car
  { worth: 1.6, who: [s('serve', 'driver', ...inShop(0, 1.2, -5, PI))] }, { worth: 1.5, who: [s('serve', 'driver', ...inShop(1, 1.4, -5, PI))] }, { worth: 1.5, who: [s('serve', 'driver', ...inShop(2, 0.8, -5.7, PI))] }, { worth: 1.5, who: [s('serve', 'sweeper', ...inShop(3, -2.4, -4.6, -E))] }, { worth: 1.3, who: [s('serve', 'aunt', ...inShop(5, 1.8, -4.8, PI))] }, { worth: 1.2, who: [s('serve', 'clerk', ...inShop(7, 0.6, -4.4, PI))] },
  { worth: 1.5, who: [s('serve', 'driver', ...inShop(5, 1.2, -5, PI, false))] }, { worth: 1.5, who: [s('serve', 'driver', ...inShop(6, 1.4, -5, PI, false))] }, { worth: 1.4, who: [s('serve', 'driver', ...inShop(7, 0.8, -5.7, PI, false))] }, { worth: 1.4, who: [s('serve', 'sweeper', ...inShop(0, -2.4, -4.6, -E, false))] }, { worth: 1.3, who: [s('serve', 'aunt', ...inShop(2, 1.8, -4.8, PI, false))] },
  { worth: 1.5, who: meal(s, [-50, -38], 'driver', 'driver') }, { worth: 1.4, who: meal(s, [-72.4, 25.4], 'driver', 'sweeper') }, { worth: 1.3, who: meal(s, [-67.6, 25.6], 'aunt', 'guest') }, { worth: 1.3, who: [s('watch', 'driver', YARD.shed.u - 8.4, -38.6, -E), s('watch', 'clerk', YARD.shed.u - 7.2, -38.8, E)] }, { worth: 1.2, who: [s('sweep', 'sweeper', -74, -30, 0.8)] },
  { worth: 1.5, who: [s('watch', 'sweeper', 7.4, -16.4, 0), s('watch', 'clerk', 8.9, -16.6, 0.7)] }, { worth: 1.3, who: [s('watch', 'sweeper', 62.4, -16.4, PI)] }, { worth: 1.4, who: [s('watch', 'aunt', -96, 21, -E), s('watch', 'aunt', -94.9, 20.8, E)] }, { worth: 1.4, who: [s('tag', 'kid', -72, 31, -E, { mate: 0 }), s('tag', 'kid', -70, 33, 0, { mate: 1 })], ring: [SOUTH.g.out(-72, 32).x, SOUTH.g.out(-72, 32).z, 2] }, { worth: 1.1, who: [s('watch', 'elder', -84, 44.8, 0.4), s('watch', 'kid', -83, 44.4, 1.2)] },
];
const d = at(DOCKS), docks: Folk[] = [
  { worth: 1.6, who: [d('serve', 'sweeper', 58.4, 75.3, 0), d('serve', 'driver', 56.6, 80.2, E)] }, { worth: 1.5, who: [d('watch', 'driver', 90.4, 77.4, E), d('watch', 'sweeper', 91.6, 78.2, -E)] }, { worth: 1.5, who: [d('watch', 'sweeper', 72.6, 81.6, 0.3), d('watch', 'driver', 73.9, 82.4, -1.2)] },
  { worth: 1.5, who: [d('watch', 'clerk', 78, 38, E), d('watch', 'sweeper', 79.4, 38.2, -E)] }, { worth: 1.4, who: [d('watch', 'sweeper', 88, 13, -E)] }, { worth: 1.3, who: [d('watch', 'sweeper', 76.6, -14, PI + 0.6)] }, { worth: 1.3, who: [d('watch', 'driver', 68, 35.6, 0.9)] },
  { worth: 1.5, who: [d('watch', 'clerk', 16, 45.6, E), d('watch', 'guest', 17.4, 45.4, -E)] }, { worth: 1.3, who: [d('sweep', 'sweeper', 27, 46.6, 0.8)] }, { worth: 1.4, who: [d('watch', 'kid', 46.2, 42.2, -E - 0.2), d('watch', 'aunt', 45.9, 43.6, -E)] }, { worth: 1.3, who: [d('watch', 'sweeper', 21.4, -55.4, 0.4), d('watch', 'driver', 22.4, -54.6, 2.2)] },
];
export const FOLK: readonly Folk[] = QUARTERS.flatMap(q => (q === WEST ? west : q === NORTH ? north : q === SOUTH ? south : q === DOCKS ? docks : []));
