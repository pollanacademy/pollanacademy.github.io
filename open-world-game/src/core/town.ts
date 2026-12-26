/**
 * Pollan Town, the seaside town north of the gardens: where every street, building and tree stands.
 * Same rules as layout.ts: metres, north = -Z. Rendering and gameplay both read from here.
 *
 *   sea ........ z -166 and beyond, pier at x = 34
 *   beach ...... z -144 .. -166
 *   promenade .. z -136.6 .. -143.4, sea road z -133
 *   town block . x -62..62, z -76..-129.4 (plaza in the middle, lantern street west, market street east)
 *   palm road .. z -72
 *   green ...... z -54..-68, town gate at x = 0
 *   lane ....... winds from the garden fence to the gate
 */
import type { Rect, TreeDef } from './layout.ts';
import type { Collider } from './collide.ts';
import { rng } from './noise.ts';
import { GARDEN, ISLAND } from './config.ts';
import type { Size } from '../vehicles/garage.ts';

export const SEA_Y = -1.9;
/** East of here lie no land and no town, only the rooms of homes, each with its floor at height 0 (src/home). */
export const INDOORS = 3500;
/** Height of pavements and squares above the road. */
export const KERB = 0.14;
export const TOWN: Rect = { x0: -74, z0: -186, x1: 74, z1: -52 };
export const BLOCK: Rect = { x0: -62, z0: -129.4, x1: 62, z1: -76 };
export const PLAZA: Rect = { x0: -19.5, z0: -107, x1: 19.5, z1: -77.6 };
export const PROM: Rect = { x0: -72, z0: -143.4, x1: 72, z1: -136.6 };
/** Middle of the plaza: the fountain. The big tree stands a little west of it. */
export const FOUNTAIN = { x: 0, z: -91.5, r: 3.1 };
export const TOWN_GATE = { x: 0, z: -57 };
/** Gap in the garden fence where the lane begins. */
export const LANE_GAP = { x: 8.4, z: -10, w: 1.9 };
/** The lane, as a polyline down its middle. */
export const LANE: [number, number][] = [[8.4, -10.6], [8.6, -15], [9.2, -22], [13.5, -31], [13, -40], [6, -48.5], [1, -54], [0, -58.5]];
export const LANE_HALF = 1.25, LANE_SIDE = 2.5;

export const ROAD_HALF = 3.2, WALK = 2.2;
/** Asphalt, by centre line. */
export const ROADS: { axis: 'x' | 'z'; c: number; a: number; b: number; half: number }[] = [
  { axis: 'z', c: 0, a: -72, b: -57.6, half: 2.8 },
  { axis: 'x', c: -72, a: -69.2, b: 69.2, half: ROAD_HALF },
  { axis: 'x', c: -133, a: -69.2, b: 69.2, half: ROAD_HALF },
  { axis: 'z', c: -66, a: -133, b: -72, half: ROAD_HALF },
  { axis: 'z', c: 66, a: -133, b: -72, half: ROAD_HALF },
];
/** Stairs from the promenade to the sand, by x. */
export const STAIRS = [-48, -16, 14, 54], STAIR_W = 3.4, STAIR_RUN = 3.6;
export const PIER = { x: 34, w: 3.4, z0: -143.4, z1: -196, y: KERB, head: { w: 11, z0: -196, z1: -205 } };

const ss = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Where the water starts, looking north. The bay curls round to headlands on both sides. */
export function shoreZ(x: number): number { return -166 + 2.2 * Math.sin(x * 0.055 + 0.6) + 1.1 * Math.sin(x * 0.13) - 150 * ss(95, 280, Math.abs(x)); }
/** 1 where the land belongs to the town and its bay, 0 in the old countryside. */
export function townWeight(x: number, z: number): number { return ss(-30, -54, z) * (1 - ss(80, 190, Math.abs(x))); }
/** Ground of the town: flat streets, then the drop to the sand, then the slope into the water. */
export function townGround(x: number, z: number, wild: number): number {
  const sh = shoreZ(x), sea = sh - z; // metres out into the water, negative on land
  const slope = sea > 0 ? SEA_Y - 0.052 * sea - 0.0016 * sea * sea : SEA_Y + Math.min(1.0, -sea * 0.047);
  const flat = z > PROM.z0 + 0.5 ? 0 : z > PROM.z0 - 0.7 ? (PROM.z0 + 0.5 - z) / 1.2 * (slope + 0.0) : slope;
  const dune = ss(-128, -150, z) * slope + (1 - ss(-128, -150, z)) * wild; // outside the town: no sea wall, land rolls down to the beach
  const k = ss(72, 80, Math.abs(x)); // town streets end here
  return Math.max(-9, flat * (1 - k) + dune * k);
}
/** Hills fall into the sea instead of standing in it. */
export function seaCut(x: number, z: number, h: number): number {
  const out = shoreZ(x) - z;
  if (out < -60) return h;
  const k = ss(-60, 25, out);
  return h * (1 - k) + Math.max(-9, SEA_Y - 0.05 * out) * k;
}

/** Surface the player walks on where something is built above the ground. -1e9 = nothing. */
export function deckAt(x: number, z: number): number {
  if (z > -56) return -1e9;
  const P = PIER, H = P.head;
  if (Math.abs(x - P.x) < P.w / 2 + 0.2 && z < P.z0 + 0.2 && z > P.z1 - 0.2) return P.y;
  if (Math.abs(x - P.x) < H.w / 2 + 0.1 && z <= H.z0 && z > H.z1 - 0.1) return P.y;
  if (z <= PROM.z0 && z > PROM.z0 - STAIR_RUN - 0.6) for (const s of STAIRS) if (Math.abs(x - s) < STAIR_W / 2) {
    const n = 7, t = Math.min(n, Math.floor((PROM.z0 - z) / (STAIR_RUN / n)) + 1); return KERB - t * 0.158;
  }
  const E = 0.1; // kerbstones stand out this far
  if (x > PROM.x0 && x < PROM.x1 && z >= PROM.z0 && z < PROM.z1 + E) return KERB;
  if (x >= BLOCK.x1 && x < 63 && Math.abs(z - SHOWROOM.z) < SHOWROOM.gate / 2 + 0.3) return KERB * (63 - x); // the drive slopes down to the road
  if (x > BLOCK.x0 - E && x < BLOCK.x1 + E && z > BLOCK.z0 - E && z < BLOCK.z1 + E) {
    const d = Math.hypot(x - BANDSTAND.x, z - BANDSTAND.z);
    return d < BANDSTAND.r ? KERB + 0.45 : d < BANDSTAND.r + 0.45 ? KERB + 0.22 : KERB;
  }
  // walks on the green side of palm road and along the entry street
  const a = Math.abs(x); if (z > -68.8 - E && z < -66.6 + E && a < 69 + E && a > 2.8 - E) return KERB;
  if (z >= -66.6 && z < -57.6 && a > 2.8 - E && a < 5 + E) return KERB;
  return -1e9;
}
export const BANDSTAND = { x: 11.6, z: -97.6, r: 2.9 };
/**
 * The vehicle showroom behind market street. Its front faces east, to the side road, across a small forecourt.
 * Inside it is measured from the middle of the front: `a` along the front (north is +), `b` back into the building.
 * From south to north: a workshop bay to drive into, the entrance, and the glass front with the vehicles behind it.
 */
const at = (a: number, b: number) => ({ x: 52 + b, z: -111.9 - a });
export interface Stand { x: number; z: number; yaw: number }
export const SHOWROOM = {
  x: 52, z: -111.9, w: 11.6, d: 9.2, at,
  /** Clear opening in the east wall, between its two gateposts. */ gate: 5.6, gateX: 59.6,
  /** Where to stand to talk to the dealer, and to use the garage; both are reached inside `r` metres. */
  dealer: { ...at(-0.25, -6.5), r: 1.9 }, garage: { ...at(-3.3, -4), r: 2.6 },
  /** Two round platforms, one for two wheels and one for four; whatever is picked in the shop is put on its own. Middle, way the nose points, radius and height. */
  display: { small: { ...at(3.5, -1.8), yaw: -2.62, r: 1.15, y: 0.14 }, large: { ...at(2.7, -5.75), yaw: -2.09, r: 2.6, y: 0.14 } } as Record<Size, Stand & { r: number; y: number }>,
  /** Where the camera stands in the aisle to show each platform. */
  views: { small: [49.3, 1.35, -112.9], large: [50.5, 1.55, -111.3] } as Record<Size, [number, number, number]>,
  /** Behind the desk, for whoever sells. */ seller: { ...at(-0.2, -8.42), yaw: -Math.PI / 2 } as Stand,
  /** On the forecourt, nose to the gate. */ spawn: { x: 56, z: -111.9, yaw: -Math.PI / 2 } as Stand,
};
/** Solid parts of the building, [a0, b0, a1, b1] as above. Drawn in src/town/showroom.ts. */
export const SHOWROOM_SOLID: readonly [number, number, number, number][] = [
  [-5.8, -9.2, -5.5, 0], [5.5, -9.2, 5.8, 0], [-5.8, -9.2, 5.8, -8.9], [-5.8, -0.4, -5.2, 0], [-1.5, -0.4, -1, 0], [1, -0.4, 1.5, 0], [5.2, -0.4, 5.8, 0], [1.5, -0.3, 5.2, -0.1],
  [-1.4, -8.9, -1.2, -6.2], [-1.4, -4.2, -1.2, -0.4], [-0.95, -7.95, 0.55, -7.35], [-5.5, -8.9, -1.4, -8.2], [-5.5, -7.7, -5.02, -4.5], [-1.95, -8.2, -1.4, -7.2], [0.93, -1.3, 1.03, -0.4], [-1.2, -1.3, -0.93, -0.4],
];
/** The parcel desk on the plaza; `rot` turns its front. */
export const POST = { x: 8.6, z: -85.6, rot: -0.55 };
/** The tackle stall by the pier. It looks at the town. */
export const TACKLE = { x: 29.4, z: -141.9, rot: 0 };
export const BIG_TREE = { x: -11.2, z: -93.6, r: 2.0 };

export type Style = 'arcade' | 'hoian' | 'villa' | 'modern';
export type Trade = 'cafe' | 'noodles' | 'bakery' | 'clothes' | 'minimart' | 'books' | 'flowers' | 'tailor' | 'lanterns' | 'icecream' | 'seafood' | 'hotel' | 'home' | 'pottery' | 'bikes' | 'tea';
export interface Building {
  id: string; /** centre of the front line */ x: number; z: number; /** way the front faces */ face: 's' | 'n' | 'e' | 'w';
  w: number; d: number; floors: number; style: Style; trade: Trade; wall: number; trim: number; wood: number; awning?: number; sign?: [string, string]; zone: Zone; seed: number;
}
export type Zone = 'green' | 'plaza' | 'west' | 'east' | 'front';
const B: Building[] = [];
const add = (id: string, x: number, z: number, face: Building['face'], w: number, d: number, floors: number, style: Style, trade: Trade, wall: number, trim: number, wood: number, zone: Zone, sign?: [string, string], awning?: number) =>
  B.push({ id, x, z, face, w, d, floors, style, trade, wall, trim, wood, zone, sign, awning, seed: B.length * 7 + 3 });
const CREAM = 0xf6ecd4, WHITE = 0xf4f0e6, GOLD = 0xe9b24a, OCHRE = 0xdf9b3c, CORAL = 0xe58f73, ROSE = 0xe7a9a0, AQUA = 0x8fc4bb, SKY = 0x9dbfd2, MINT = 0xaed0a8, LEMON = 0xf0d98a;
const TEAL = 0x2f6b66, GREEN = 0x3f6b4d, NAVY = 0x35566f, TEAK = 0x7a4f2f, DARK = 0x4a3021, OXBLOOD = 0x7d3429;
// north side of the plaza, looking at whoever comes in through the gate
add('cafe', -15.7, -107.6, 's', 7.6, 9, 2, 'arcade', 'cafe', GOLD, CREAM, TEAL, 'plaza', ['Cà Phê Gió Biển', 'Sea Breeze Coffee']);
add('pho', -8.1, -107.6, 's', 7.4, 9, 3, 'arcade', 'noodles', AQUA, WHITE, OXBLOOD, 'plaza', ['Phở Bếp Lửa', 'Noodle house']);
add('bakery', 8.1, -107.6, 's', 7.4, 9, 3, 'arcade', 'bakery', CORAL, CREAM, GREEN, 'plaza', ['Bánh Mì Giòn', 'Bakery']);
add('icecream', 15.7, -107.6, 's', 7.6, 9, 2, 'arcade', 'icecream', LEMON, WHITE, NAVY, 'plaza', ['Kem Dừa', 'Coconut ice cream']);
// lantern street: old timber shopfronts
const west: [string, Style, Trade, number, number, number, number, [string, string]][] = [
  ['lantern', 'hoian', 'lanterns', 2, OCHRE, CREAM, DARK, ['Đèn Lồng Tám', 'Lanterns']],
  ['tailor', 'hoian', 'tailor', 2, GOLD, CREAM, TEAK, ['Tiệm May Lụa', 'Tailor']],
  ['tea', 'arcade', 'tea', 2, MINT, WHITE, TEAK, ['Trà Quán', 'Tea house']],
  ['pottery', 'hoian', 'pottery', 2, 0xe2a94e, CREAM, DARK, ['Gốm Đất Đỏ', 'Pottery']],
  ['homeW1', 'arcade', 'home', 2, ROSE, CREAM, GREEN, ['', '']],
  ['books', 'hoian', 'books', 2, GOLD, CREAM, TEAL, ['Sách Cũ', 'Old books']],
];
west.forEach(([id, st, tr, fl, wa, trm, wo, sg], i) => add(id, -27.4 - i * 5.8, -95.6, 's', 5.8, 9, fl, st, tr, wa, trm, wo, 'west', sg[0] ? sg : undefined));
const west2: [string, Style, Trade, number, number, number, number, [string, string]][] = [
  ['flowers', 'hoian', 'flowers', 2, GOLD, CREAM, GREEN, ['Bông Sớm', 'Flowers']],
  ['homeW2', 'arcade', 'home', 3, SKY, WHITE, NAVY, ['', '']],
  ['sweets', 'hoian', 'bakery', 2, OCHRE, CREAM, OXBLOOD, ['Chè Bà Sáu', 'Sweet soup']],
  ['craft', 'hoian', 'lanterns', 2, 0xe6b660, CREAM, TEAK, ['Tranh Giấy', 'Paper art']],
  ['homeW3', 'arcade', 'home', 2, LEMON, WHITE, TEAL, ['', '']],
  ['herbs', 'hoian', 'tea', 2, GOLD, CREAM, DARK, ['Thảo Mộc', 'Herbs']],
];
west2.forEach(([id, st, tr, fl, wa, trm, wo, sg], i) => add(id, -27.4 - i * 5.8, -88.4, 'n', 5.8, 9, fl, st, tr, wa, trm, wo, 'west', sg[0] ? sg : undefined));
// market street
add('minimart', 30.2, -95.6, 's', 11.4, 10, 2, 'modern', 'minimart', WHITE, 0xf4f4ee, 0x2d7a62, 'east', ['Tiện Lợi 24', 'Open all day'], 0x2d8a68);
add('clothes', 39.6, -95.6, 's', 7.0, 9, 3, 'arcade', 'clothes', ROSE, WHITE, NAVY, 'east', ['Nắng Boutique', 'Clothing']);
add('bikes', 46.5, -95.6, 's', 6.6, 9, 2, 'arcade', 'bikes', SKY, WHITE, OXBLOOD, 'east', ['Xe Đạp Vui', 'Bicycles']);
add('grill', 53.9, -95.6, 's', 8.0, 9, 2, 'arcade', 'noodles', GOLD, CREAM, GREEN, 'east', ['Cơm Nhà', 'Home cooking']);
// facing the sea
add('hotel', -46.4, -126.8, 'n', 16.8, 9.4, 3, 'villa', 'hotel', WHITE, 0xffffff, TEAL, 'front', ['Khách Sạn Sóng Xanh', 'Blue Wave Hotel']);
add('seafood', -30.6, -126.8, 'n', 12.6, 9, 2, 'arcade', 'seafood', AQUA, WHITE, NAVY, 'front', ['Hải Sản Thuyền Về', 'Seafood']);
add('homeF1', -12, -126.8, 'n', 7.4, 8.6, 3, 'arcade', 'home', LEMON, WHITE, TEAL, 'front');
add('surf', 12, -126.8, 'n', 7.4, 8.6, 2, 'arcade', 'clothes', CORAL, WHITE, NAVY, 'front', ['Đồ Biển', 'Beach shop'], 0x3b87a0);
add('homeF2', 26, -126.8, 'n', 7.0, 8.6, 2, 'arcade', 'home', MINT, WHITE, OXBLOOD, 'front');
add('beachcafe', 39.6, -126.8, 'n', 12, 9, 2, 'villa', 'cafe', GOLD, CREAM, TEAL, 'front', ['Quán Mây Trắng', 'White Cloud Café'], 0xe3d6b4);
add('homeF3', 54, -126.8, 'n', 7.6, 8.6, 3, 'arcade', 'home', ROSE, WHITE, GREEN, 'front');
// four garden houses on the green, the first homes a player will be able to buy
add('villa1', -19, -63.6, 'n', 10, 7.4, 2, 'villa', 'home', GOLD, CREAM, GREEN, 'green');
add('villa2', -46, -63.6, 'n', 11, 7.4, 2, 'villa', 'home', AQUA, WHITE, OXBLOOD, 'green');
add('villa3', 19, -63.6, 'n', 10, 7.4, 2, 'villa', 'home', CORAL, CREAM, TEAL, 'green');
add('villa4', 46, -63.6, 'n', 11, 7.4, 2, 'villa', 'home', LEMON, WHITE, NAVY, 'green');
export const BUILDINGS: readonly Building[] = B;
export const ARCADE = 2.1; // depth of the covered walk under arcade houses
export const ROT = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 } as const;
/** Pier positions of an arcade front, measured from the middle. */
export function bays(b: Building): number[] { const n = b.w > 9 ? 4 : b.w > 6.7 ? 3 : 2, s = b.w - 0.5; return Array.from({ length: n + 1 }, (_, i) => -s / 2 + (s * i) / n); }

/** Open market hall on the south side of market street. */
export const MARKET = { x0: 25, x1: 57, z0: -88.4, z1: -80 };
/** Low tables by the coffee cart on the square, and the four stools round each: people sit on these, so nothing about them is left to chance. */
export const COFFEE: readonly (readonly [number, number])[] = [[-10.9, -85.6], [-7.6, -84.7], [-6.5, -87.4]];
export const coffeeStool = (i: number, j: number) => { const a = j * 1.5708 + i + 0.22 * Math.sin(i * 5 + j * 3), r = 0.7 + 0.05 * Math.sin(i * 7 + j * 2), [x, z] = COFFEE[i]; return { x: x + Math.sin(a) * r, z: z + Math.cos(a) * r, yaw: Math.atan2(Math.sin(a), Math.cos(a)), reach: r }; };
export const STALLS: { x: number; z: number; goods: 'fruit' | 'veg' | 'fish' | 'spice' | 'baskets' | 'flowers' }[] = [
  ...(['fruit', 'veg', 'spice', 'fruit', 'baskets'] as const).map((goods, i) => ({ x: 29 + i * 6, z: -86.6, goods })),
  ...(['fish', 'fruit', 'veg', 'flowers', 'fish'] as const).map((goods, i) => ({ x: 29 + i * 6, z: -81.9, goods })),
];

export type Thing =
  | 'lamp' | 'bench' | 'planter' | 'table' | 'cart' | 'thung' | 'boat' | 'signpost' | 'bin' | 'umbrella' | 'lounger' | 'bollard' | 'pots' | 'bed' | 'board' | 'chairs' | 'well';
/** Street furniture. `r` is how much room it takes; 0 = walk through. `hx`,`hz` make it a box. */
export interface Item { kind: Thing; x: number; z: number; rot: number; r: number; hx?: number; hz?: number; c?: number; zone: Zone }
const I: Item[] = [];
const put = (kind: Thing, x: number, z: number, rot = 0, zone: Zone = 'plaza', c?: number) => {
  const R: Record<Thing, [number, number?, number?]> = {
    lamp: [0.18], bench: [0.8, 0.95, 0.34], planter: [0.55], table: [0.42], cart: [1, 1.05, 0.6], thung: [1.05], boat: [2, 3.4, 1.05], signpost: [0.12],
    bin: [0.28], umbrella: [0.06], lounger: [0.6, 0.95, 0.36], bollard: [0.14], pots: [0.4], bed: [0], board: [0.3, 0.32, 0.22], chairs: [0], well: [1],
  };
  const [r, hx, hz] = R[kind]; I.push({ kind, x, z, rot, r, hx, hz, zone, c });
};
{ // plaza
  const F = FOUNTAIN;
  for (const [x, z] of [[-17.6, -79.4], [17.6, -79.4], [-17.6, -104.6], [17.6, -104.6], [-5.6, -84], [5.6, -84], [-5.6, -100], [5.6, -100]]) put('lamp', x, z);
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2, r = 6.1; put('bench', F.x + Math.sin(a) * r, F.z + Math.cos(a) * r, a + Math.PI); }
  for (const s of [-1, 1]) { put('planter', s * 3.4, -79, 0); put('planter', s * 3.4, -105.6, 0); for (const z of [-81.8, -86.2]) put('bench', s * 17.4, z, (-s * Math.PI) / 2); put('bin', s * 17.5, -84); }
  for (const [x, z, c] of [[-17, -103.2, 0xd8893c], [-14.2, -102.6, 0xd8893c], [-16, -99.8, 0xd8893c], [-9.6, -103.4, 0x2f6b66], [-6.7, -103.2, 0x2f6b66], [6.7, -103.4, 0xb8503c], [9.8, -103.2, 0xb8503c], [17, -103.2, 0x4f8fae]] as const) { put('table', x, z, x * 1.7, 'plaza', c); put('chairs', x, z, x * 1.7); if (c !== 0x2f6b66) put('umbrella', x, z, 0, 'plaza', c); }
  put('cart', 13.6, -84.4, -0.5, 'plaza', 0xc9503a); put('cart', -13.2, -82.4, 0.45, 'plaza', 0x3a7f8c); put('signpost', 3.6, -77.9); put('board', -13.4, -106.3, 0.2); put('board', 6.2, -106.4, -0.2);
  for (const x of [-6, -4.5, -3, 3, 4.5, 6]) put('bollard', x, -77.0);
  // gap to the sea between the two pairs of houses
  for (const z of [-110.5, -115, -119.5, -124]) for (const s of [-1, 1]) put('pots', s * 3.55, z, z, 'plaza');
}
{ // lantern street
  for (const x of [-22.6, -34.6, -46.4, -58.6]) { put('lamp', x, -94.2, 0, 'west'); }
  for (const [x, z, k, r] of [[-25.4, -89.6, 'pots', 0], [-31.35, -89.5, 'bench', Math.PI], [-37.2, -89.4, 'pots', 1], [-43, -89.5, 'bench', Math.PI], [-49, -89.4, 'pots', 2], [-55, -89.5, 'pots', 3], [-30, -94.6, 'pots', 4], [-41.8, -94.6, 'bench', 0], [-52.8, -94.6, 'pots', 5]] as const) put(k, x, z, r, 'west');
  put('board', -34.7, -94.4, 0.3, 'west'); put('board', -40.5, -89.5, 2.9, 'west'); put('cart', -59.4, -90.2, 1.2, 'west', 0xd9a43a);
  put('well', -41, -110.4, 0, 'west'); for (const [x, z] of [[-36, -108], [-46, -112.4]]) put('bench', x, z, x < -40 ? 0.6 : -0.8, 'west'); put('table', -52.6, -109.6, 0, 'west', 0x9a7a52); put('chairs', -52.6, -109.6, 0, 'west');
}
{ // market street
  for (const x of [23, 36, 43, 50, 59]) put('lamp', x, -94.3, 0, 'east');
  put('table', 52, -93.6, 0, 'east', 0x3f6b4d); put('chairs', 52, -93.6, 0, 'east'); put('table', 55.6, -93.4, 0.6, 'east', 0x3f6b4d); put('chairs', 55.6, -93.4, 0.6, 'east');
  put('pots', 41.9, -94.8, 0, 'east'); put('board', 37.2, -94.4, 0.2, 'east'); put('bench', 33.4, -94.7, 0, 'east'); put('bin', 34.9, -94.7, 0, 'east'); put('pots', 21.6, -96.4, 1, 'east'); put('pots', 21.6, -101, 2, 'east');
}
{ // forecourt of the showroom
  const S = SHOWROOM; for (const q of [-1, 1]) { put('lamp', 58.7, S.z + q * 3.7, 0, 'east'); put('pots', S.x + 0.42, S.z + q * 1.42, q, 'east'); }
  put('bench', 55.2, -117.3, 0, 'east'); put('planter', S.x + 0.75, S.z - 5.5, 0, 'east');
}
{ // promenade, sea road and beach
  for (const x of [-64, -48, -32, -16, -6.4, 6.4, 16, 32, 48, 64]) put('lamp', x, -137.4, 0, 'front');
  for (let i = 0; i < 8; i++) put('bench', -56 + i * 16, -141.8, Math.PI, 'front');
  for (const x of [-34.4, -28.7, -25.8]) { put('table', x, -128.4, x, 'front', 0x35566f); put('chairs', x, -128.4, x, 'front'); }
  for (const x of [35.6, 43.6, 46.5]) { put('table', x, -128.5, x, 'front', 0xe3d6b4); put('chairs', x, -128.5, x, 'front'); put('umbrella', x, -128.5, 0, 'front', 0xf0e4c8); }
  put('cart', -8, -139.2, 0.2, 'front', 0xe0b23f); put('cart', 24, -139.4, -0.2, 'front', 0x3f8f86);
  for (const [x, z, c] of [[-38, -153, 0xd9583f], [-33.4, -153.6, 0xeec35a], [-28.6, -152.8, 0x3f8fa8], [-4, -153.4, 0xeec35a], [1, -152.8, 0xd9583f], [6, -153.6, 0x3f8fa8]] as const) { put('umbrella', x, z, 0.1, 'front', c); put('lounger', x - 1.1, z - 0.3, Math.PI / 2, 'front', c); put('lounger', x + 1.1, z - 0.3, Math.PI / 2, 'front', c); }
  for (const [x, z, r] of [[45, -152, 0.3], [47.6, -153.4, 1.2], [44.2, -155, 2.2], [50.4, -151.6, 0]]) put('thung', x, z, r, 'front');
  put('boat', 60.5, -156, 1.9, 'front', 0x2f7fa6); put('boat', -60.5, -155, 1.25, 'front', 0x3f8a5a);
}
{ // the green
  for (const s of [-1, 1]) { put('lamp', s * 4.2, -60.6, 0, 'green'); put('lamp', s * 8.4, -67.6, 0, 'green'); put('lamp', s * 32.4, -67.6, 0, 'green'); put('lamp', s * 58, -67.6, 0, 'green'); put('bench', s * 32.4, -64.4, Math.PI, 'green'); put('bench', s * 60, -63.8, Math.PI, 'green'); }
  if (GARDEN || !ISLAND.on) put('signpost', 11.2, -13.2, 0, 'green'); // the pass road runs there now
}
export const ITEMS: readonly Item[] = I;

/** Coconut palms: x, z, height, lean direction. */
export const PALMS: { x: number; z: number; h: number; a: number }[] = [];
{
  const R = rng(515), p = (x: number, z: number, h = 7.5 + R() * 3.5) => PALMS.push({ x, z, h, a: R() * 6.28 });
  for (let i = 0; i < 9; i++) if (i !== 4) p(-56 + i * 16 + (R() - 0.5), -138.2);
  for (let i = 0; i < 12; i++) if (Math.abs(-64.5 + i * 11.7) > 6) p(-64.5 + i * 11.7, -67.4);
  for (const z of [-82, -92, -104, -116, -126]) { p(-71.2, z); p(71.2, z); }
  for (const [x, z] of [[-58, -147.5], [-52, -149], [-22, -147.4], [-10.5, -148], [22, -147.6], [27, -149.2], [58, -148], [64, -150], [-66, -150], [-68.5, -146.5], [69, -147], [-20.8, -112], [-56, -114.6], [20.9, -119], [58.5, -116.9], [31, -113], [58.5, -106.2], [24.4, -108.4], [13.6, -80.6], [-14.6, -86.8], [14.8, -90.8]]) p(x, z);
}
/** Broad-leaved trees, grown by the same code as the garden trees. */
export const TOWN_TREES: TreeDef[] = [
  { kind: 'oak', x: BIG_TREE.x, z: BIG_TREE.z, height: 13.2, trunk: 0.7, seed: 5 },
  { kind: 'lime', x: -30.4, z: -60.2, height: 10, trunk: 0.32, seed: 61 }, { kind: 'lime', x: 31, z: -60, height: 10.6, trunk: 0.33, seed: 62 },
  { kind: 'oak', x: -61.5, z: -59.6, height: 10.5, trunk: 0.42, seed: 63 }, { kind: 'oak', x: 62, z: -59.8, height: 11, trunk: 0.42, seed: 64 },
  { kind: 'apple', x: -8.4, z: -62.4, height: 4.8, trunk: 0.18, seed: 65 }, { kind: 'apple', x: 8.4, z: -62.2, height: 4.6, trunk: 0.18, seed: 66 },
  { kind: 'lime', x: -47.5, z: -107.6, height: 9.6, trunk: 0.3, seed: 67 }, { kind: 'apple', x: -34, z: -112.6, height: 5, trunk: 0.19, seed: 68 }, { kind: 'apple', x: -40.4, z: -114.6, height: 4.6, trunk: 0.18, seed: 69 },
  { kind: 'lime', x: 37.4, z: -111.4, height: 10, trunk: 0.31, seed: 70 }, { kind: 'apple', x: 28.2, z: -109.2, height: 5, trunk: 0.19, seed: 71 },
  { kind: 'apple', x: 16.6, z: -100.8, height: 4.7, trunk: 0.18, seed: 72 },
];

/** Raised planting beds with a stone rim: x, z, half sizes. */
export const BEDS: { x: number; z: number; hx: number; hz: number; zone: Zone }[] = [
  { x: -10.6, z: -80.2, hx: 3.4, hz: 0.8, zone: 'plaza' }, { x: 10.6, z: -80.2, hx: 3.4, hz: 0.8, zone: 'plaza' },
  { x: 14.6, z: -90.6, hx: 1.7, hz: 1.7, zone: 'plaza' },
  { x: -47.5, z: -107.6, hx: 2.2, hz: 1.4, zone: 'west' }, { x: -34, z: -112.8, hx: 2.6, hz: 1.2, zone: 'west' }, { x: 37.4, z: -111.4, hx: 3, hz: 1.5, zone: 'east' }, { x: 28.2, z: -109.2, hx: 2.2, hz: 1.4, zone: 'east' },
];

const box = (x: number, z: number, hx: number, hz: number, rot = 0): Collider => ({ t: 'b', x, z, hx, hz, rot });
const RAIL = 1.3; // the camera clears a railing or a parapet from here up
const low = (c: Collider, top = RAIL): Collider => ({ ...c, top });
/** Everything solid in the town, plus the lane fences and the edge of the walkable area. */
export function townColliders(): Collider[] {
  const o: Collider[] = [];
  for (const b of BUILDINGS) {
    const s = b.face === 's' ? 1 : -1, open = b.style === 'arcade' ? ARCADE : 0; // fronts only face north or south for now
    o.push(box(b.x, b.z - (s * (b.d + open)) / 2, b.w / 2, (b.d - open) / 2));
    if (open) { const P = bays(b); P.forEach((p, i) => o.push(i && i < P.length - 1 ? box(b.x + s * p, b.z - s * 0.22, 0.25, 0.22) : box(b.x + s * (p + (i ? 0.13 : -0.13)), b.z - (s * open) / 2, 0.13, open / 2))); }
  }
  for (const i of ITEMS) if (i.r > 0) o.push(i.hx ? box(i.x, i.z, i.hx, i.hz!, i.rot) : { t: 'c', x: i.x, z: i.z, r: i.r });
  for (const p of PALMS) o.push({ t: 'c', x: p.x, z: p.z, r: 0.2 });
  for (const t of TOWN_TREES) o.push({ t: 'c', x: t.x, z: t.z, r: t.trunk * 1.15 });
  for (const b of BEDS) o.push(low(box(b.x, b.z, b.hx, b.hz), 1.1));
  for (const s of STALLS) o.push(box(s.x, s.z, 1.45, 0.75));
  o.push(box(TACKLE.x, TACKLE.z, 1.2, 0.6, TACKLE.rot));
  o.push(box(POST.x, POST.z, 1.2, 0.7, POST.rot), { t: 'c', x: POST.x + Math.cos(POST.rot) * 1.6 - Math.sin(POST.rot) * 0.15, z: POST.z - Math.sin(POST.rot) * 1.6 - Math.cos(POST.rot) * 0.15, r: 0.5 });
  for (let i = 0; i < 6; i++) for (const z of [MARKET.z0 + 0.2, MARKET.z1 - 0.2]) o.push(box(MARKET.x0 + 0.4 + (i * (MARKET.x1 - MARKET.x0 - 0.8)) / 5, z, 0.16, 0.16));
  o.push({ t: 'c', x: FOUNTAIN.x, z: FOUNTAIN.z, r: FOUNTAIN.r }, { t: 'c', x: BIG_TREE.x, z: BIG_TREE.z, r: BIG_TREE.r });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.2832 + Math.PI / 6; o.push({ t: 'c', x: BANDSTAND.x + Math.sin(a) * 2.55, z: BANDSTAND.z + Math.cos(a) * 2.55, r: 0.12 }); }
  for (const s of [-1, 1]) o.push(box(s * 3.55, TOWN_GATE.z, 0.42, 0.42));
  if (!GARDEN && !ISLAND.on) o.push(box(0, TOWN_GATE.z, 3.6, 0.14)); // the gate is shut
  for (const [a0, b0, a1, b1] of SHOWROOM_SOLID) { const p = SHOWROOM.at((a0 + a1) / 2, (b0 + b1) / 2); o.push(box(p.x, p.z, (b1 - b0) / 2, (a1 - a0) / 2)); }
  for (const d of Object.values(SHOWROOM.display)) o.push({ t: 'c', x: d.x, z: d.z, r: d.r });
  for (const q of [-1, 1]) o.push(box(SHOWROOM.gateX, SHOWROOM.z + q * (SHOWROOM.gate / 2 + 0.05), 0.3, 0.3));
  // garden walls that close the block between houses
  for (const w of WALLS) o.push(box((w[0] + w[2]) / 2, (w[1] + w[3]) / 2, Math.max(0.16, Math.abs(w[2] - w[0]) / 2), Math.max(0.16, Math.abs(w[3] - w[1]) / 2)));
  // sea wall, open at the stairs and the pier
  const gaps = [...STAIRS.map(x => [x - STAIR_W / 2, x + STAIR_W / 2]), [PIER.x - PIER.w / 2, PIER.x + PIER.w / 2]].sort((a, b) => a[0] - b[0]);
  let x0 = PROM.x0; for (const [a, b] of [...gaps, [PROM.x1, PROM.x1]]) { if (a > x0) o.push(low(box((x0 + a) / 2, PROM.z0, (a - x0) / 2, 0.16))); x0 = b; }
  for (const s of STAIRS) for (const q of [-1, 1]) o.push(low(box(s + q * (STAIR_W / 2 + 0.12), PROM.z0 - STAIR_RUN / 2, 0.12, STAIR_RUN / 2)));
  const P = PIER, H = P.head; for (const q of [-1, 1]) {
    for (const c of [box(P.x + q * (P.w / 2 + 0.06), (P.z0 + P.z1) / 2, 0.08, (P.z0 - P.z1) / 2), box(P.x + q * (H.w / 2), (H.z0 + H.z1) / 2, 0.08, (H.z0 - H.z1) / 2), box(P.x + (q * (P.w + H.w)) / 4, H.z0, (H.w - P.w) / 4, 0.08)]) o.push(low(c, P.y + 1.2));
  }
  o.push(low(box(P.x, H.z1, H.w / 2, 0.08), P.y + 1.2));
  // edges
  for (const [ax, az, bx, bz] of ISLAND.on ? OPEN_EDGES : EDGES) { const l = Math.hypot(bx - ax, bz - az); o.push(box((ax + bx) / 2, (az + bz) / 2, l / 2, 0.2, -Math.atan2(bz - az, bx - ax))); }
  return o;
}
/** Garden walls inside the block: x0, z0, x1, z1. */
export const WALLS: [number, number, number, number][] = [
  [-60.9, -104.4, -60.9, -118], [-57.4, -118, -54.9, -118], [-37.9, -118, -37, -118], [-24.2, -104.6, -24.2, -112], [59.6, -104.6, 59.6, -109.1], [59.6, -114.7, 59.6, -118.4], [57.9, -118.3, 59.6, -118.3], [45.7, -118, 50.1, -118], [29.6, -118.2, 33.5, -118.2], [57.9, -104.6, 59.6, -104.6], [-60.9, -104.5, -59.3, -104.5],
];
const offset = (side: number): [number, number][] => LANE.map((p, i) => {
  const a = LANE[Math.max(0, i - 1)], b = LANE[Math.min(LANE.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [p[0] - ((b[1] - a[1]) / l) * side, p[1] + ((b[0] - a[0]) / l) * side];
});
/** Lane fences, west then east: from the garden fence to the town wall. */
export const LANE_FENCES: [number, number][][] = [[[6.4, -10], ...offset(-LANE_SIDE).slice(1, -2), [-3.4, -54.6], [-3.5, -56.4]], [[11.9, -10], ...offset(LANE_SIDE).slice(1, -1), [3.4, -56.4]]];
/** What stops the player at the edge: lane fences, the town's hedge, and the end of the beach. */
const EDGES: [number, number, number, number][] = [];
for (const f of LANE_FENCES) for (let i = 0; i + 1 < f.length; i++) EDGES.push([f[i][0], f[i][1], f[i + 1][0], f[i + 1][1]]);
EDGES.push([-73.4, -56.6, -3.6, -56.6], [3.6, -56.6, 73.4, -56.6], [-73.4, -56.6, -73.4, -188], [73.4, -56.6, 73.4, -188], [-73.4, -143.4, PROM.x0, -143.4], [PROM.x1, -143.4, 73.4, -143.4]);
// wading stops when the water is about 80 cm deep; the pier runs on over it
{ const deep = (x: number) => shoreZ(x) - 11.5, xs = [-73.4, -60, -48, -36, -24, -12, 0, 12, 24, PIER.x - 1.8, PIER.x + 1.8, 48, 60, 73.4]; for (let i = 0; i + 1 < xs.length; i++) if (xs[i] !== PIER.x - 1.8) EDGES.push([xs[i], deep(xs[i]), xs[i + 1], deep(xs[i + 1])]); }
/** With the island round the town the hedge has gaps where the sea road and the palm road run on, and the beach has no end. */
export const HEDGE_GAPS: readonly (readonly [number, number])[] = [[-56.6, -66.9], [-77.1, -127.9], [-138.1, -141.5]];
const OPEN_EDGES: [number, number, number, number][] = [[-73.4, -56.6, -3.6, -56.6], [3.6, -56.6, 73.4, -56.6], ...[-73.4, 73.4].flatMap(x => HEDGE_GAPS.map(([a, b]): [number, number, number, number] => [x, a, x, b]))];

export type PlaceId = 'lane' | 'gateGreen' | 'plaza' | 'lanternStreet' | 'courtyard' | 'market' | 'seafront' | 'beach' | 'pier' | 'palmRoad' | 'showroom';
/** Named part of town the player stands in, or null in the gardens. */
export function placeAt(x: number, z: number): PlaceId | null {
  if (ISLAND.on && (Math.abs(x) > 77 || z > -56 || z < -212)) return 'lane'; // out on the island: src/island/underfoot.ts knows the names
  if (z > -10.4) return null;
  if (z > -56) return 'lane';
  if (z > -68.8) return 'gateGreen';
  if (Math.abs(x - PIER.x) < 6 && z < -144 && deckAt(x, z) > -1) return 'pier';
  if (z < -143.6) return 'beach';
  if (z < -128) return 'seafront';
  if (z > -76 || Math.abs(x) > 62) return 'palmRoad';
  if (x > SHOWROOM.x - SHOWROOM.d && z < -104.6 && z > -118) return 'showroom';
  if (z < -106.5 && x > -57 && x < -21 && z > -118) return 'courtyard';
  return x < -20 ? 'lanternStreet' : x > 20 ? 'market' : 'plaza';
}
/** Good places to stand. A new player starts at `town`; there are no buttons that take one anywhere, the user wants everybody to walk, ride or drive. */
export const TRAVEL = { garden: { x: 0, z: 13.5, yaw: 0 }, town: { x: 0.6, z: -79.6, yaw: -0.12 }, pier: { x: 34, z: -203.4, yaw: 0 }, beach: { x: 14, z: -140, yaw: 0 }, showroom: { x: 61.2, z: -111.9, yaw: Math.PI / 2 } } as const;
export type TravelId = keyof typeof TRAVEL;

/** Metres to the lane's middle line. */
export function laneDist(x: number, z: number): number {
  let d = 1e9;
  for (let i = 0; i + 1 < LANE.length; i++) {
    const [ax, az] = LANE[i], vx = LANE[i + 1][0] - ax, vz = LANE[i + 1][1] - az, q = Math.min(1, Math.max(0, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)));
    d = Math.min(d, Math.hypot(x - ax - vx * q, z - az - vz * q));
  }
  return d;
}
/** No wild trees or bushes here: the lane, the town, the beach and the water. */
export function cleared(x: number, z: number, room = 0): boolean {
  if (z > -9) return false;
  if (z > -60 && laneDist(x, z) < LANE_SIDE + 0.9 + room) return true;
  if (z < -53.5 - room && Math.abs(x) < 75.5 + room) return true;
  return shoreZ(x) - z > -26;
}

/** A place a saved game may put the player back in: gardens, lane or town, never the woods between. */
export const allowedSpot = (x: number, z: number) => ISLAND.on ? x > -2300 && x < 2300 && z > -1400 && z < 1900 : Math.abs(x) < 76 && (!GARDEN && z > TOWN_GATE.z - 0.5 ? false : z > -10.4 ? x > -46 && x < 42 : z > -56 ? laneDist(x, z) < 3 : true);
