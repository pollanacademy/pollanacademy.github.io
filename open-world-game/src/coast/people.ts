/** Who is at the finished places of the coast, for src/life/scenes.ts. The same people as in town, dressed for the sea: shirts and shorts. */
import type { Extra, Scene } from '../life/scenes.ts';
import { HOUSES, HOUSE_Z, NETS } from './hamlet.ts';
import { open } from './open.ts';

type Who = Omit<Extra, 'scene'>; export type Beach = Omit<Scene, 'x' | 'z' | 'who'> & { who: Who[] };
const { PI, atan2 } = Math, toward = (x: number, z: number, tx: number, tz: number) => atan2(x - tx, z - tz), SEA = -PI / 2, LAND = PI / 2;
const one = (does: Extra['does'], role: Extra['role'], x: number, z: number, yaw: number, more: Partial<Who> = {}): Who => ({ does, role, x, z, yaw, ...more });
/** Two at one of the low tables of the kitchen, across from each other along the shore. */
const table = (x: number, z: number, a: Extra['role'], b: Extra['role']): Who[] => [one('eat', a, x, z - 0.75, PI, { mate: 0, on: 'there', reach: 0.75 }), one('eat', b, x, z + 0.75, 0, { mate: 1, on: 'there', reach: 0.75 })];
/** Two children at a castle of sand, and who minds them. */
const castle = (x: number, z: number, mx: number, mz: number): Who[] => [one('tend', 'splash', x - 0.95, z + 0.35, toward(x - 0.95, z + 0.35, x, z)), one('tend', 'splash', x + 0.1, z - 1, toward(x + 0.1, z - 1, x, z)), one('watch', 'bather', mx, mz, toward(mx, mz, x, z))];
const BEACH: Beach[] = [
  ...[[1493.35, 199.4], [1493.35, 194.6], [1493.35, 221], [1493.35, 226.4], [1491.95, 178.2]].map(([x, z], i) => ({ worth: 1.4 - i * 0.05, who: [one('serve', 'keeper', x, z, SEA)] })),
  { worth: 1.2, who: table(1492.6, 182.1, 'bather', 'guest') }, { worth: 1, who: table(1492.6, 184.3, 'aunt', 'guest') }, { worth: 0.9, who: table(1490.55, 183.3, 'clerk', 'aunt') },
  // in front of the name: one takes the picture of the other two
  { worth: 1.5, who: [one('watch', 'bather', 1497.75, 208.9, LAND), one('watch', 'splash', 1497.75, 209.8, LAND), one('watch', 'bather', 1493.9, 209.4, SEA)] },
  { worth: 1.3, who: [one('tag', 'splash', 1487, 204, LAND, { mate: 0 }), one('tag', 'splash', 1489, 206, 0, { mate: 1 }), one('watch', 'aunt', 1490.4, 203.4, toward(1490.4, 203.4, 1487, 206))], ring: [1487, 206, 2] },
  { worth: 1.4, who: castle(1516.4, 199.6, 1514.6, 200.9) }, { worth: 1.3, who: castle(1515.6, 222.6, 1513.9, 224) }, { worth: 1.1, who: castle(1517, 180.6, 1515.2, 181.8) },
  { worth: 1.4, who: [one('kite', 'splash', 1516.6, 206, -1.2), one('watch', 'bather', 1515.3, 207, -1.2)] }, { worth: 1.1, who: [one('kite', 'splash', 1514.8, 188.4, -1.9), one('watch', 'aunt', 1513.6, 189.6, -1.8)] },
  { worth: 1.2, who: [one('shuttle', 'splash', 1510.2, 258.9, PI, { mate: 0 }), one('shuttle', 'splash', 1510.4, 261.9, 0, { mate: 1 }), one('watch', 'bather', 1508.6, 260.4, SEA)] },
  { worth: 1.6, who: [one('watch', 'clerk', 1517.6, 216.6, SEA)] }, { worth: 1, who: [one('fish', 'elder', 1520.4, 160.6, SEA), one('watch', 'splash', 1519.6, 161.8, SEA)] }, { worth: 0.8, who: [one('exercise', 'aunt', 1497.6, 150.4, SEA), one('exercise', 'elder', 1497.9, 152.4, SEA)] },
];
/** In the fishing village the sea is at +z. */
const mend = (n: number): Who[] => { const [x, z, r] = NETS[n], hx = x + 3.95 * Math.cos(r) + 0.35 * Math.sin(r), hz = z - 3.95 * Math.sin(r) + 0.35 * Math.cos(r); return [one('tend', 'farmer', hx - 0.35, hz - 1.15, toward(hx - 0.35, hz - 1.15, hx, hz)), one('tend', 'aunt', hx + 1.1, hz - 0.5, toward(hx + 1.1, hz - 0.5, hx, hz))]; };
const HAMLET: Beach[] = [
  // behind the tables of the fish landing, and who buys there
  { worth: 1.6, who: [one('serve', 'aunt', 27.05, 1514.4, LAND), one('watch', 'guest', 24.75, 1514.2, SEA)] }, { worth: 1.5, who: [one('serve', 'keeper', 27.05, 1518.6, LAND), one('watch', 'clerk', 24.75, 1519.4, SEA)] }, { worth: 1.2, who: [one('serve', 'farmer', 27.05, 1522.6, LAND)] },
  { worth: 1.5, who: [one('serve', 'keeper', 24.9, 1493.9, LAND), one('watch', 'guest', 22.9, 1494.5, SEA)] }, { worth: 1.1, who: [one('serve', 'aunt', 27.75, 1483.9, SEA)] },
  // turning the squid and the fish on the racks
  { worth: 1.55, who: [one('serve', 'farmer', 13.2, 1504.15, PI), one('serve', 'aunt', 14.9, 1504.1, PI)] }, { worth: 1.3, who: [one('serve', 'aunt', 8.2, 1512.55, PI)] }, { worth: 1.1, who: [one('serve', 'farmer', -10.2, 1509.95, PI)] },
  { worth: 1.45, who: mend(0) }, { worth: 1.2, who: mend(1) },
  { worth: 1.4, who: [one('fish', 'elder', 19.3, 1576.2, PI), one('watch', 'kid', 20.6, 1576.1, PI)] }, { worth: 1.2, who: [one('watch', 'guest', 5.2, 1550.3, PI), one('watch', 'clerk', 6.1, 1550.35, PI)] },
  { worth: 1.3, ring: [3.4, 1498.2, 2], who: [one('tag', 'kid', 3.4, 1496.2, PI / 2, { mate: 0 }), one('tag', 'kid', 5.4, 1498.2, 0, { mate: 1 }), one('watch', 'aunt', 6.9, 1496.4, toward(6.9, 1496.4, 3.4, 1498.2))] },
  // tea on two of the verandas
  ...[1, 4].map((i): Beach => ({ worth: 1.25, table: true, who: [one('sip', i > 1 ? 'aunt' : 'elder', HOUSES[i] + 1.28, HOUSE_Z - 3.05, -PI / 2, { mate: 0, reach: 0.62 }), one('sip', 'aunt', HOUSES[i] + 2.52, HOUSE_Z - 3.05, PI / 2, { mate: 1, reach: 0.62 })] })),
];
export const COAST: readonly Beach[] = [...(open('beach') ? BEACH : []), ...(open('fishing') ? HAMLET : [])];
