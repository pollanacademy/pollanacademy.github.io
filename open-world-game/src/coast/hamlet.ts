/** Làng Chài: what stands in the fishing village and where. Data only, like beach.ts. x runs along the shore, z out to sea; the lane goes on from the end of Đường Làng Chài. */
import type { Collider } from '../core/collide.ts';
import { heightAt } from '../core/ground.ts';
import { rng } from '../core/noise.ts';
import { SEA_Y } from '../core/town.ts';
import type { Spot } from '../city/library.ts';

const E = Math.PI / 2, LAND = 0.6;
/** Middle line of lane and pier, and the heights one walks at. */
export const LANE_X = 20, TOP = 0.72, WALK_Z = 1550, LANE = { z0: 1441, n: 11 }, PIER = { z0: 1529, n: 6, half: 1.7 }, LONG = 10.5;
/** Boardwalks: along the shore to the west, then back to the land. */
export const WEST = { x1: LANE_X - PIER.half, n: 8 }, BACK = { x: LANE_X - PIER.half - 8 * LONG - 1, z0: WALK_Z - 1 - 3 * LONG };
/** Stilt houses at the sea side of the boardwalk. */
export const HOUSES = [2, 3, 4, 5, 6, 7].map(i => WEST.x1 - (i + 0.5) * LONG), HOUSE_Z = WALK_Z + 1 + 4.2;
export const HALL = { x: 28.2, z: 1518.5 }, SHOP = { x: 24.6, z: 1494 }, JARS = { x: 30.6, z: 1482.5 }, DRYING = [{ x: 8, z: 1512 }, { x: -10, z: 1512 }], REST = { x: 11.4, z: 1476 };
export const AREA = { x: -13, z: 1508, hx: 67, hz: 76 } as const;
const END = PIER.z0 + PIER.n * 8;
/** Height of what is built to walk on, -1e9 beside it. */
export function deck(x: number, z: number): number {
  if (Math.abs(x - LANE_X) <= 2.1 && z >= LANE.z0 && z < PIER.z0) return LAND + 0.1; if (Math.abs(x - LANE_X) <= PIER.half && z >= PIER.z0 && z <= END) return TOP;
  if (x <= WEST.x1 && x >= BACK.x - 1) { if (Math.abs(z - WALK_Z) <= 1) return TOP; if (x <= BACK.x + 1 && z < WALK_Z && z >= BACK.z0) return TOP; if (z > WALK_Z && z < HOUSE_Z + 4.6) for (const h of HOUSES) if (Math.abs(x - h) <= 3.5) return TOP + 0.05; }
  if (Math.abs(z - HALL.z) <= 6.5 && Math.abs(x - HALL.x) <= 3.5) return LAND + 0.08; for (const y of DRYING) if (Math.abs(x - y.x) <= 9 && Math.abs(z - y.z) <= 9) return LAND + 0.08;
  return -1e9;
}
const floor = (x: number, z: number) => Math.max(heightAt(x, z), deck(x, z));
export const SPOTS: Spot[] = [];
const put = (id: string, x: number, z: number, rot = 0, more: Partial<Spot> = {}) => { SPOTS.push({ id, x, y: floor(x, z), z, rot, ...more }); };
/** On the sand, with its slope towards the sea at +z. */
const lie = (id: string, x: number, z: number, rot = -E) => put(id, x, z, rot, { tilt: Math.atan((heightAt(x, z + 1) - heightAt(x, z - 1)) / 2) * -Math.sin(rot) });
/** Racks: middle, one after the other. */
export const RACKS: readonly (readonly [id: string, x: number, z: number])[] = [4, 9.4].flatMap((dx, i) => [1505.4, 1509.6, 1513.8, 1518].map((z, j) => [(i + j) % 2 ? 'giàn cá' : 'giàn mực', 18 - dx, z] as const)).concat([-5.4, -10.8, -16.2].flatMap((x, i) => [1506.4, 1511.2, 1516].map((z, j) => [(i + j) % 2 ? 'giàn mực' : 'giàn cá', x, z] as const)));
export const NETS: readonly (readonly [number, number, number])[] = [[6.5, 1529.5, 0], [-5.5, 1530.2, 0.08], [11.5, 1490.5, 0.05], [32.5, 1532.5, -0.2]];
{
  put('cổng', LANE_X, 1446, Math.PI, { y: LAND }); for (let i = 0; i < LANE.n; i++) put('lối', LANE_X, LANE.z0 + 4 + i * 8, 0, { y: LAND }); for (let i = 0; i < PIER.n; i++) put(i < 1 ? 'cầu bờ' : i === 2 ? 'cầu mở' : i === PIER.n - 1 ? 'đầu cầu' : 'cầu tàu', LANE_X, PIER.z0 + 4 + i * 8, 0, { y: TOP });
  for (let i = 0; i < WEST.n; i++) put(i < 2 ? 'cầu ván' : 'cầu nhà', WEST.x1 - (i + 0.5) * LONG, WALK_Z, 0, { y: TOP }); put('góc ván', BACK.x, WALK_Z, 0, { y: TOP }); for (let i = 0; i < 3; i++) put('cầu ván', BACK.x, BACK.z0 + (i + 0.5) * LONG, E, { y: TOP });
  HOUSES.forEach((x, i) => put(`nhà sàn ${1 + (i % 3)}`, x, HOUSE_Z, Math.PI, { y: TOP + 0.05 }));
  for (const y of DRYING) put('sân', y.x, y.z, 0, { y: LAND }); for (const [id, x, z] of RACKS) put(id, x, z, Math.PI); for (const [x, z, r] of NETS) put('lưới', x, z, r);
  for (const id of ['bến cá', 'bàn cá 1', 'bàn cá 2', 'bàn cá 3', 'bàn cá 4', 'bàn cá 5', 'đồ bến']) put(id, HALL.x, HALL.z, -E, { y: LAND }); put('khô mắm', SHOP.x, SHOP.z, -E); put('lu mắm', JARS.x, JARS.z, -E); put('hammocks', REST.x, REST.z, E);
  for (let i = 0; i < 5; i++) put('lamp', 17.3, 1452 + i * 17, E); put('bins', 17.2, 1500.8, E); put('bins', 23, 1507, -E); for (const z of [1459, 1486.5]) put('bench', 16.9, z, E);
  // boats: on the sand below the boardwalk, on the water, at the pier and out at anchor
  for (const [id, x, z, t] of [['thúng tre', 13.4, 1539.4, 0], ['thúng xanh', 9.6, 1542, 0.5], ['thúng tre', 5.2, 1540, -0.4], ['thúng tre', 1, 1542.6, 0.2], ['thúng xanh', -5.6, 1540.6, -0.3], ['thúng tre', -13, 1541.6, 0.3], ['thúng tre', -24, 1540.4, 0], ['thúng xanh', -40, 1540, 0.4], ['thúng tre', 27.4, 1543.4, 0.2], ['thúng tre', 31.2, 1545.2, -0.4]] as const) lie(id, x, z, -E + t);
  for (const [x, z, r] of [[8.6, 1563, 0.6], [2.4, 1567.5, 2.2], [-13.2, 1566, 4], [-34.2, 1567, 1.2], [31.6, 1567.6, 3]]) put('thúng nổi', x, z, r, { y: SEA_Y }); put('tàu mực', 23.9, 1571.4, -E, { y: SEA_Y }); put('ghe xanh', 16.6, 1571.8, E, { y: SEA_Y }); put('tàu mực', -20, 1602, 0.5, { y: SEA_Y }); put('ghe lục', 47, 1600, 2.6, { y: SEA_Y }); put('ghe xanh', -48, 1594, 3.4, { y: SEA_Y });
  // palms along the lane and the sand, casuarinas against the wind
  const R = rng(1440); let grown = 0; const tree = (id: string, x: number, z: number, size: number, turn = R() * 6.28) => put(`${id} ${1 + (grown++ % 3)}`, x, z, turn, { y: heightAt(x, z) - 0.05, s: [size, size * (0.92 + R() * 0.16), size] });
  for (const [x, z, s] of [[25.8, 1451, 1], [14.2, 1455.4, 0.95], [26.4, 1463, 1.1], [13.6, 1466, 0.9], [25.6, 1473, 0.95], [23.8, 1501.4, 0.9], [15.8, 1498, 0.85], [15.6, 1532.4, 0.9], [-1, 1533.6, 1], [-20.6, 1528.4, 0.9], [-28.6, 1524, 1.05], [-46, 1522.6, 0.95], [-55, 1519.6, 1.05], [38.6, 1530, 1], [44, 1536.6, 0.9]]) tree('dừa', x, z, s, z > 1520 ? 5 : R() * 6.28);
  for (const [x, z] of [[41, 1522], [46.4, 1527.6], [40, 1513.6], [47.6, 1517], [39.4, 1503], [45, 1508.6], [38.4, 1491.4], [-24.8, 1512.6], [-29.4, 1505.4], [-34.8, 1514.4], [-27.6, 1498.4], [-38.6, 1507.6], [-10, 1496.6], [-18.8, 1494.4], [0.6, 1487], [-8.4, 1484.6], [36.6, 1471.6], [33.4, 1462.4]]) tree('phi lao', x + (R() - 0.5), z + (R() - 0.5), 0.78 + R() * 0.32);
}
const SOLID: Record<string, readonly (readonly number[])[]> = {
  'giàn': [[0, 0, 2.3, 0.72]], 'lưới': [[0, 0.1, 3.1, 0.3], [3.95, 0.35, 0.72]], 'lu mắm': [[0, 0, 3.5, 2.15]], 'khô mắm': [[0, 0.62, 1.85, 0.52], [1.2, -0.72, 0.55, 0.32], [-1.9, -1.1, 0.08], [1.9, -1.1, 0.08]], 'cổng': [[-3.5, 0, 0.42, 0.42], [3.5, 0, 0.42, 0.42]],
  'bến cá': [...[-6.2, -2.07, 2.07, 6.2].map(x => [x, -3.2, 0.12]), ...[-6.2, -2.07, 2.07, 6.2].map(x => [x, 3.2, 0.12]), [0, 2.2, 5.8, 0.52]], 'đồ bến': [[-4.7, -2.3, 0.9, 0.65], [-2.9, -2, 0.5, 0.75], [0.1, -0.2, 0.46, 0.32], [1.6, -2.4, 0.65, 0.65], [4.7, -2.65, 1.75, 0.3], [4.9, -0.9, 0.38, 0.26]],
  'nhà sàn': [[0, -0.3, 3.45, 2.52], [0, -3.7, 3.5, 0.95], [3.42, 3.2, 0.06, 1], [-3.42, 3.2, 0.06, 1]], 'thúng': [[0, 0, 1.02]], lamp: [[0, 0, 0.12]], bench: [[0, 0, 0.92, 0.32]], bins: [[0, 0, 0.8, 0.24]], tree: [[0, 0, 0.24]], hammocks: [...[-4.8, 0, 4.8].flatMap(x => [-2.1, 2.1].map(z => [x, z, 0.1])), [0, 0, 4.4, 1.35]],
};
const kind = (id: string) => (/^(phi lao|dừa) \d/.test(id) ? 'tree' : ['giàn', 'nhà sàn', 'thúng'].find(k => id.startsWith(k)) ?? id), LOW: Record<string, number> = { 'giàn': 1, 'thúng': 0.7, bench: 0.8, bins: 0.9, 'lưới': 1.2 };
export const colliders = (o: Spot): Collider[] => (SOLID[kind(o.id)] ?? []).map(p => { const c = Math.cos(o.rot), s = Math.sin(o.rot), x = o.x + p[0] * c + p[1] * s, z = o.z - p[0] * s + p[1] * c, top = o.y + (LOW[kind(o.id)] ?? 2.6); return p.length < 4 ? { t: 'c', x, z, r: p[2], top } : { t: 'b', x, z, hx: p[2], hz: p[3], rot: o.rot, top }; });
/** Railings of the ways over the water, from x0, z0 to x1, z1. */
export const RAILS: readonly (readonly [number, number, number, number])[] = (() => {
  const o: [number, number, number, number][] = [], r = PIER.half - 0.06, a = LANE_X - r, b = LANE_X + r, w = WEST.x1 + 0.06, n = WALK_Z - 0.95, s = WALK_Z + 0.95, bw = BACK.x - 0.95, be = BACK.x + 0.95;
  o.push([b, PIER.z0 + 8, b, END], [a, PIER.z0 + 8, a, n], [a, s, a, END], [a, END - 0.06, b, END - 0.06], [be, n, w, n], [bw, s, bw, BACK.z0], [be, n, be, BACK.z0]); let x = bw; for (const h of [...HOUSES].reverse()) { o.push([x, s, h - 3.5, s]); x = h + 3.5; } o.push([x, s, w, s]); return o;
})();
export const railColliders: (Collider & { x: number; z: number })[] = RAILS.flatMap(([x0, z0, x1, z1]) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(l / 8)); return Array.from({ length: n }, (_, i): Collider => ({ t: 'b', x: x0 + ((x1 - x0) * (i + 0.5)) / n, z: z0 + ((z1 - z0) * (i + 0.5)) / n, hx: x0 === x1 ? 0.05 : l / n / 2, hz: x0 === x1 ? l / n / 2 : 0.05, rot: 0, top: TOP + 1 })); });
