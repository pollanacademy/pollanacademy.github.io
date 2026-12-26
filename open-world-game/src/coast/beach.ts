/** Bãi Cánh Cụt: what stands on the beach and where. Data only: the game, the parked motorbikes and the tests see the same. x runs out to sea, z along the shore. */
import type { Collider } from '../core/collide.ts';
import { heightAt } from '../core/ground.ts';
import { rng } from '../core/noise.ts';
import { SEA_Y } from '../core/town.ts';
import type { Spot } from '../city/library.ts';

const E = Math.PI / 2;
/** Promenade: its middle line and its lengths of 8 m; `STEPS`: which of them have steps down to the sand. */
export const PROM = { x: 1497.3, half: 2.3, z0: 134, n: 19 }, STEPS = [3, 7, 11, 15], LAND = 0.9, PROM_Y = LAND + 0.15, YARD_AT = { x: 1488.8, z: 210, hx: 6.2, hz: 8, y: LAND + 0.08 }, CARPORT = { x: 1486.5, z: 240 }, KITCHEN = { x: 1491.1, z: 182.4 };
/** Ground that is claimed: both shores and what lies between, without the road. */
export const AREAS = [{ x: 1506, z: 210, hx: 23, hz: 82 }, { x: 1461, z: 210, hx: 13.5, hz: 60 }] as const;
const Z1 = PROM.z0 + PROM.n * 8;
/** Height of the paving, -1e9 beside it. */
export function deck(x: number, z: number): number {
  if (z >= PROM.z0 && z <= Z1) { const d = x - PROM.x; if (Math.abs(d) <= PROM.half) return PROM_Y; if (d > 0 && d < PROM.half + 0.75) { const i = Math.floor((z - PROM.z0) / 8), v = z - PROM.z0 - i * 8 - 4; if (STEPS.includes(i) && Math.abs(v) < 2.05) return d < PROM.half + 0.32 ? PROM_Y - 0.02 : PROM_Y - 0.14; } }
  if (Math.abs(x - KITCHEN.x) < 3.2 && Math.abs(z - KITCHEN.z) < 5.7) return LAND + 0.1;
  return Math.abs(x - YARD_AT.x) <= YARD_AT.hx && Math.abs(z - YARD_AT.z) <= YARD_AT.hz ? YARD_AT.y : -1e9;
}
const floor = (x: number, z: number) => Math.max(heightAt(x, z), deck(x, z));
/** What is solid of a thing, in its own frame: [x, z, half x, half z] or [x, z, radius]. */
const SOLID: Record<string, readonly (readonly number[])[]> = {
  sun: [[0, -0.86, 0.95, 0.34], [0, 0.86, 0.95, 0.34], [-0.35, 0, 0.09]], tower: [[1.3, 1.3, 0.2], [-1.3, 1.3, 0.2], [1.3, -1.3, 0.2], [-1.3, -1.3, 0.2], [-2.3, 0, 0.6, 0.4]], thung: [[0, 0, 1.02]], tree: [[0, 0, 0.24]], letters: [[0, 0, 6.05, 0.45]], penguin: [[0, 0, 0.88]], lamp: [[0, 0, 0.12]], bench: [[0, 0, 0.92, 0.32]], rules: [[-0.75, 0, 0.08], [0.75, 0, 0.08]], flag: [[0, 0, 0.06]], bins: [[0, 0, 0.8, 0.24]], walk: [[2.42, 0, 0.22, 4]], steps: [[2.42, 3, 0.22, 1], [2.42, -3, 0.22, 1]],
  shop: [[0, 0.75, 1.6, 0.36], [0, -0.75, 1.6, 0.42]], phao: [[0, 0.75, 2, 0.36], [0, -0.75, 2, 0.42]], carport: [[-7.6, 0, 0.1], [-2.5, 0, 0.1], [2.5, 0, 0.1], [7.6, 0, 0.1], [0, 0, 7.3, 0.14], [9.1, 0.6, 0.52, 0.32]], washroom: [[0, -0.4, 3.5, 1.82], [-3.6, 2.1, 0.1], [3.6, 2.1, 0.1], [5.1, 0, 0.8, 0.12]],
  kitchen: [...[-5.2, -1.75, 1.75, 5.2].flatMap(x => [-2.7, 2.7].map(z => [x, z, 0.11])), [0, -2.35, 5.2, 0.6], [4.2, 1.6, 0.82, 0.3], [4.2, 0.1, 0.8, 0.35], ...[[-4.1, 1.5], [-1.9, 1.5], [0.3, 1.5], [-3.3, -0.55], [-0.9, -0.55]].map(([x, z]) => [x, z, 0.52, 0.33])], hammocks: [...[-4.8, 0, 4.8].flatMap(x => [-2.1, 2.1].map(z => [x, z, 0.1])), [0, 0, 4.4, 1.35]],
};
const KIND = (id: string) => (id.startsWith('dù') ? 'sun' : /^(phi lao|dừa) \d/.test(id) ? 'tree' : id === 'thúng tre' || id === 'thúng xanh' ? 'thung' : id === 'thuê phao' ? 'phao' : ['dừa tươi', 'nước mía', 'kem chè'].includes(id) ? 'shop' : id);
export const SPOTS: Spot[] = [];
const put = (id: string, x: number, z: number, rot = 0, more: Partial<Spot> = {}) => { SPOTS.push({ id, x, y: floor(x, z), z, rot, ...more }); };
/** Lying on the sand: tilted with it, the sea at +x. */
const lie = (id: string, x: number, z: number, rot = 0) => put(id, x, z, rot, { tilt: Math.atan((heightAt(x + 1, z) - heightAt(x - 1, z)) / 2) * Math.cos(rot) });
{
  const R = rng(1482);
  for (let i = 0; i < PROM.n; i++) put(STEPS.includes(i) ? 'steps' : 'walk', PROM.x, PROM.z0 + 4 + i * 8, 0, { y: LAND + 0.02 });
  put('yard', YARD_AT.x, YARD_AT.z, 0, { y: LAND }); put('letters', 1498.95, 210, -E); put('penguin', 1498.7, 217.6, -E - 0.25);
  put('dừa tươi', 1493.3, 199.4, E); put('nước mía', 1493.3, 194.6, E); put('kitchen', KITCHEN.x, KITCHEN.z, E, { y: LAND }); put('kem chè', 1493.3, 221, E); put('thuê phao', 1493.3, 226.4, E); put('carport', CARPORT.x, CARPORT.z, -E); put('washroom', 1490.4, 257.6, E);
  for (let i = 0; i < 9; i++) if (i !== 4) put('lamp', 1495.5, 146 + i * 16, E); for (const z of [150, 170, 236, 246, 270, 278]) put('bench', 1495.75, z, E); put('rules', 1495.35, 189.8, E); put('rules', 1495.35, 251, E); put('bins', 1495.5, 203.4, E); put('bins', 1495.5, 230.6, E); put('bins', 1495.5, 166, E);
  // the sand
  const IDS = ['dù xanh', 'dù lá', 'dù vàng', 'dù lá'], T = [0, 0.05, -0.04, 0.03]; let n = 0;
  for (const [x, zs] of [[1506.4, [168.6, 173.2, 177.8, 182.4, 187, 199.6, 220.4, 233.2, 237.8, 242.4, 247, 251.6]], [1511.7, [170.9, 175.5, 180.1, 184.7, 201, 228.2, 235.5, 240.1, 244.7]]] as const) for (const z of zs) { lie(IDS[(n * 3 + (n >> 2)) % 4], x + (R() - 0.5) * 0.5, z, T[n % 4]); n++; }
  put('tower', 1514.6, 214); for (const z of [193, 229.8]) put('flag', 1518.6, z, 0.2); for (const [x, z, a] of [[1516.4, 199.6, 0.4], [1515.6, 222.6, 2], [1517, 180.6, 4], [1509.6, 256.4, 1.2]]) lie('toys', x, z, a);
  for (const [id, x, z, a] of [['thúng tre', 1508.4, 143.6, 0.4], ['thúng xanh', 1511.2, 146.6, 2], ['thúng tre', 1508.9, 149.8, 4.1], ['thúng tre', 1512.4, 152.2, 1.1], ['thúng xanh', 1509.8, 272.4, 0.9], ['thúng tre', 1513, 274.6, 3.3]] as const) lie(id, x, z, a);
  for (const [x, z, a] of [[1530.4, 146, 0.8], [1534, 153.6, 2.6], [1531, 276, 4.4]]) put('thúng nổi', x, z, a, { y: SEA_Y }); put('ghe xanh', 1562, 128, 1.9, { y: SEA_Y }); put('ghe lục', 1574, 146, 2.3, { y: SEA_Y }); for (let i = 0; i < 9; i++) put('floats', 1545, 171 + i * 10, 0, { y: SEA_Y });
  // casuarinas behind the promenade, thicker towards its ends, and all over the quiet side; every one leans its own way
  let grown = 0; const tree = (id: string, x: number, z: number, size: number, turn = R() * 6.28) => put(`${id} ${1 + (grown++ % 3)}`, x, z, turn, { y: heightAt(x, z) - 0.05, s: [size, size * (0.92 + R() * 0.16), size] }), shade = (x: number, z: number) => tree('phi lao', x + (R() - 0.5) * 1.6, z + (R() - 0.5) * 1.8, 0.8 + R() * 0.34);
  for (const [x, z] of [[1487, 137], [1492.4, 139.5], [1488.4, 144], [1493, 147.6], [1486.6, 151], [1491.4, 154.6], [1487.8, 159.6], [1492.8, 162.4], [1486.8, 167.4], [1491.6, 170.8], [1486.2, 176], [1486, 188.6], [1488.4, 196.4], [1489, 224.4], [1486.6, 253.4], [1487.6, 266.6], [1492.6, 267.4], [1488.4, 273.4], [1493, 276.4], [1486.8, 280.4], [1491.6, 284]]) shade(x, z);
  for (const [x, z] of [[1470, 162], [1463, 166], [1457.6, 171], [1468.6, 174.6], [1461.6, 179.6], [1456.4, 186], [1471.4, 185], [1458, 203.6], [1470.6, 209], [1463.4, 212], [1457, 218], [1471, 234.8], [1459, 237.6], [1465.6, 243], [1470.4, 251], [1458.6, 252], [1463.6, 260]]) shade(x, z);
  put('hammocks', 1465.4, 194.6, E); put('hammocks', 1465.4, 224.6, E); put('bins', 1469.4, 201.8, E); put('thúng tre', 1455.8, 209.6, 0.7);
  // coconut palms on the edge of the sand; the view behind the name of the beach stays open
  for (const [x, z, s] of [[1502.6, 138, 1], [1504.4, 142, 0.85], [1502.4, 156.4, 1.05], [1503.4, 166.4, 0.9], [1502.6, 175.4, 1.1], [1503.2, 189.6, 0.95], [1502.4, 200.6, 1.05], [1502.6, 221.4, 1.1], [1503.4, 232, 0.9], [1502.6, 240, 1.05], [1503.6, 249.4, 0.85], [1502.4, 263.6, 1.1], [1504.6, 267.6, 0.9], [1502.6, 281, 1], [1452.6, 176, 1], [1454, 192.4, 0.9], [1452.8, 199.6, 1.1], [1453.4, 226, 1], [1454.4, 231, 0.85], [1452.8, 246, 1.05]]) tree('dừa', x, z, s, x > 1480 ? 0 : Math.PI);
}
/** Motorbikes under the roof, noses to the rail: x, z, turn. */
export const beachBikes: readonly { x: number; z: number; rot: number }[] = [-1, 1].flatMap(s => Array.from({ length: 9 }, (_, i) => ({ s, lx: -6.7 + i * 1.62 + (s > 0 ? 0.28 : 0), out: (i * 7 + (s > 0 ? 3 : 0)) % 5 === 0 })).filter(b => !b.out).map(b => ({ x: CARPORT.x - b.s * 1.2, z: CARPORT.z + b.lx, rot: b.s > 0 ? -E : E })));
export const colliders = (o: Spot): Collider[] => (SOLID[KIND(o.id)] ?? []).map(p => {
  const c = Math.cos(o.rot), s = Math.sin(o.rot), x = o.x + p[0] * c + p[1] * s, z = o.z - p[0] * s + p[1] * c; return p.length < 4 ? { t: 'c', x, z, r: p[2] } : { t: 'b', x, z, hx: p[2], hz: p[3], rot: o.rot, top: o.y + (KIND(o.id) === 'walk' || KIND(o.id) === 'steps' ? 0.6 : KIND(o.id) === 'sun' ? 0.5 : 2.6) };
});
