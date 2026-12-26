/** Homes that can be bought, and the furniture in them. Pure rules, no graphics. */
import type { Collider } from '../core/collide.ts';
import { playerLevel } from '../core/levels.ts';
import type { TownSave } from '../core/jobs.ts';
import { FIRST, isVehicle, sizeOf, VEHICLES, type GarageState } from '../vehicles/garage.ts';
import type { VehicleId } from '../vehicles/types.ts';
import { estateColliders } from './plot.ts';
import { newShop, parseShop, type ShopSave } from './shop.ts';
import { ARCADE, BUILDINGS, INDOORS } from '../core/town.ts';

/**
 * Rooms are measured from the middle of their south wall, on the floor: x to the east, z to the south, so the room lies at z -d..0.
 * On a wall, `a` runs to the right as seen from inside the room, 0 in the middle.
 */
export type Wall = 's' | 'n' | 'w' | 'e';
export interface Opening { wall: Wall; a: number; y: number; w: number; h: number; /** `open` and `louvre` are windows by their shutters, `front` is the way in, `inner` leads to a room nobody sees, `vent` is a wall of pierced bricks */ kind: 'open' | 'louvre' | 'glass' | 'front' | 'inner' | 'vent'; /** the room behind it, by its id */ to?: string; /** Where one stands to go through, if not before the door itself: the foot of a stair. */ foot?: { x: number; z: number; yaw: number } }
export interface Rect { x: number; z: number; w: number; d: number; yaw: number }
export interface Look { wall: number; dado: number; line: number; tile: number; border: number; wood: number; paint: number; /** glazed tiles on the lower part of the walls */ glazed?: boolean; /** window bars; none without */ iron?: number; /** painted boards overhead instead of bare ones */ ceiling?: number }
/** A place for one vehicle in the town, nose along `yaw`. `big`: a car fits. */
export interface Bay { x: number; z: number; yaw: number; big?: boolean }
export interface Home {
  id: string; vi: string; en: string; price: number; /** player's level it takes */ need: number; building: string;
  w: number; d: number; h: number; /** height of the floor above the pavement outside */ floor: number;
  openings: Opening[]; /** built in, cannot be moved: the sink */ fixed: (Rect & { h: number; /** free stretch of the top, along it, 0 in the middle */ top?: [number, number] })[]; look: Look; /** the house number and street by the door, once somebody lives there */ plate: [string, string];
  /** A wall across the room with its middle at z, this wide, to be passed on both sides. */ across?: { z: number; w: number }; /** Tray ceiling, polished slabs and framed walls instead of boards, cement tiles and a painted dado. */ fine?: boolean; /** The villa's own shell (mansion.ts) and furniture nobody else is offered. */ lux?: boolean; /** Lamps that light the walls: x, y, z, strength, reach. */ lamps?: [number, number, number, number, number][]; /** A stretch of wall in timber fins. */ fins?: { wall: Wall; a: number; w: number }; /** Room for vehicles outside, the best places first. */ bays: Bay[]; /** Furniture that comes with the house. */ comes?: { id: string; x: number; z: number; yaw: number }[];
  /** Middle of its own front, east of the middle of a building it shares. */ off?: number; /** The street door opens into this one of its rooms. */ way?: string;
  /** A further room of this home. With a price it is bought on its own, by whoever has the home. */ part?: string; /** Open to the sky. */ roof?: boolean; /** The shop (shop.ts): not for one's own furniture. */ shop?: boolean; /** The showroom garage: marked places, in the room's own measure. */ stands?: Bay[];
}
/** The four walls as a place to stand things against: where the middle is, and which way something on it faces. */
export const WALLS = (h: { w: number; d: number }): Record<Wall, { x: number; z: number; yaw: number; len: number }> => ({
  s: { x: 0, z: 0, yaw: 0, len: h.w }, n: { x: 0, z: -h.d, yaw: Math.PI, len: h.w }, w: { x: -h.w / 2, z: -h.d / 2, yaw: -Math.PI / 2, len: h.d }, e: { x: h.w / 2, z: -h.d / 2, yaw: Math.PI / 2, len: h.d },
});
/** A point `out` metres from the wall. */
export function onWall(h: Home, wall: Wall, a: number, out = 0) { const q = WALLS(h)[wall], c = Math.cos(q.yaw), s = Math.sin(q.yaw); return { x: q.x - c * a - s * out, z: q.z + s * a - c * out, yaw: q.yaw }; }

/**
 * To add a home: a row here, naming a building of the town. Everything else follows: its street door, its room, what is seen from its windows, its walls and its save.
 * This is a game for months (see vehicles/garage.ts): at an hour a day the first home takes about a month, furnishing it well a few weeks more, and the one by the sea another three months.
 */
const TUBE: Look = { wall: 0xfbfbf8, dado: 0xdfe9ea, line: 0x7f98a0, glazed: true, tile: 0x8fa3a4, border: 0xb4b2aa, wood: 0xc29a70, paint: 0x4f6f7a, iron: 0xf0f2ee, ceiling: 0xf6f5ef };
export const HOMES: readonly Home[] = [
  {
    id: 'lantern', vi: 'Căn hộ Đường Lồng Đèn', en: 'Lantern Street flat', price: 180000, need: 10, building: 'homeW1', w: 5.4, d: 6.8, h: 3.15, floor: 3.6,
    openings: [
      { wall: 's', a: 1.32, y: 0.5, w: 1.2, h: 2.0, kind: 'open' }, { wall: 's', a: -1.32, y: 0.5, w: 1.2, h: 2.0, kind: 'louvre' },
      { wall: 'n', a: 1.75, y: 0, w: 0.95, h: 2.15, kind: 'front' }, { wall: 'e', a: -1.95, y: 0, w: 0.8, h: 2.05, kind: 'inner' }, { wall: 'n', a: -1.95, y: 1.62, w: 1.2, h: 0.6, kind: 'vent' },
    ],
    fixed: [{ x: -1.95, z: -6.51, w: 1.5, d: 0.58, yaw: Math.PI, h: 0.88, top: [0.07, 0.72] }],
    look: { wall: 0xfdf6e6, dado: 0x9cc4b6, line: 0x3f7a62, tile: 0x4a8078, border: 0xb48f74, wood: 0xb98863, paint: 0x4a7f62, iron: 0x4a7f62 }, plate: ['5', 'Đường Lồng Đèn'],
    // what somebody young starts with; the rest is theirs to find
    comes: [{ id: 'bed', x: -1.65, z: -2.2, yaw: -Math.PI / 2 }, { id: 'nightstand', x: -2.45, z: -3.4, yaw: -Math.PI / 2 }, { id: 'table', x: 1.6, z: -3.6, yaw: Math.PI / 2 }, { id: 'chair', x: 1, z: -3.6, yaw: -Math.PI / 2 }, { id: 'chair', x: 2.2, z: -3.6, yaw: Math.PI / 2 }, { id: 'minifridge', x: -0.7, z: -6.5, yaw: Math.PI }, { id: 'aircon', x: 2.595, z: -3.3, yaw: Math.PI / 2 }, { id: 'shoerack', x: 0.75, z: -6.6, yaw: Math.PI }, { id: 'snake', x: 2.4, z: -0.5, yaw: 0 }, { id: 'ceilingfan', x: -0.9, z: -3.4, yaw: 0 }],
    bays: [{ x: -53, z: -93.2, yaw: 1.9 }, { x: -48.2, z: -93.2, yaw: -1.9 }],
  },
  {
    // the top floor on the promenade: one comes in facing the bay, and the evening sun falls in from the west
    id: 'seaview', vi: 'Nhà hướng biển', en: 'Sea view house', price: 720000, need: 60, building: 'homeF1', w: 6.8, d: 8, h: 3.3, floor: 7.05,
    openings: [
      { wall: 'n', a: -2.25, y: 0.42, w: 1.24, h: 2.12, kind: 'open' }, { wall: 'n', a: 0, y: 0.42, w: 1.24, h: 2.12, kind: 'open' }, { wall: 'n', a: 2.25, y: 0.42, w: 1.24, h: 2.12, kind: 'open' },
      { wall: 'w', a: 1.9, y: 0.5, w: 1.2, h: 2.04, kind: 'open' }, { wall: 'w', a: -0.75, y: 0.5, w: 1.2, h: 2.04, kind: 'louvre' },
      { wall: 's', a: -2.5, y: 0, w: 1, h: 2.2, kind: 'front' }, { wall: 'e', a: 0.7, y: 0, w: 0.85, h: 2.1, kind: 'inner', to: 'seaview-garage' }, { wall: 's', a: 1.95, y: 1.66, w: 1.8, h: 0.6, kind: 'vent' },
    ],
    fixed: [{ x: -1.95, z: -0.29, w: 2.2, d: 0.58, yaw: 0, h: 0.88, top: [0.02, 1.07] }],
    look: { wall: 0xfdfcf8, dado: 0xa9d0dc, line: 0x2f6b7a, tile: 0x3f6f88, border: 0xb99a7e, wood: 0xb58a62, paint: 0x2f6b66, iron: 0xf2f6f2, ceiling: 0xf6f5ee }, plate: ['12', 'Đường Biển'], bays: [{ x: -18.4, z: -128.75, yaw: -Math.PI / 2, big: true }, { x: -5.4, z: -128.75, yaw: -Math.PI / 2, big: true }, { x: -14.8, z: -128.3, yaw: 0.35 }, { x: -9.6, z: -128.3, yaw: 0.35 }],
    // the hall with the altar looks at the sea, the kitchen is at the back, where one comes in
    across: { z: -2.3, w: 3.3 }, comes: [
      { id: 'ancestor', x: 0, z: -2.67, yaw: 0 }, { id: 'bigrug', x: 1.75, z: -5.7, yaw: Math.PI / 2 }, { id: 'cinema', x: 3.17, z: -5.6, yaw: Math.PI / 2 }, { id: 'bigsofa', x: 0.2, z: -5.55, yaw: -Math.PI / 2 }, { id: 'chaise', x: 0.55, z: -7.05, yaw: -Math.PI / 2 }, { id: 'stonetable', x: 1.75, z: -5.6, yaw: -Math.PI / 2 }, { id: 'lotus', x: 1.75, z: -5.5, yaw: -Math.PI / 2 },
      { id: 'table', x: -2.35, z: -5.35, yaw: Math.PI / 2 }, { id: 'chair', x: -1.85, z: -5.35, yaw: Math.PI / 2 }, { id: 'chair', x: -2.85, z: -5.35, yaw: -Math.PI / 2 }, { id: 'areca', x: 2.9, z: -7.5, yaw: 0 }, { id: 'fiddle', x: -2.95, z: -7.5, yaw: 0 }, { id: 'ceilingfan', x: -1.9, z: -4.4, yaw: 0 },
      { id: 'bed', x: 0.6, z: -1.05, yaw: 0 }, { id: 'wardrobe', x: -3.1, z: -1.7, yaw: -Math.PI / 2 },
    ],
  },
  {
    // one room up a staircase, a window on the lane, a bed over a desk: the first key of one's own
    id: 'rented', vi: 'Phòng trọ', en: 'Small rented room', price: 10000, need: 2, building: 'homeW3', w: 3.7, d: 5.4, h: 3.55, floor: 3.6,
    openings: [{ wall: 'n', a: 0.6, y: 0.62, w: 1.16, h: 1.72, kind: 'open' }, { wall: 's', a: -1.1, y: 0, w: 0.88, h: 2.1, kind: 'front' }, { wall: 's', a: 0.95, y: 1.66, w: 1.2, h: 0.6, kind: 'vent' }],
    fixed: [{ x: -1.0, z: -0.28, w: 1.7, d: 0.56, yaw: 0, h: 0.86, top: [0.05, 0.84] }],
    look: { wall: 0xf8f7f2, dado: 0xe6ebe8, line: 0x9fb8b2, tile: 0x9aa39f, border: 0xb9bcb6, wood: 0xa9794f, paint: 0x4f8f86, iron: 0xe4e8e4, glazed: true, ceiling: 0xf5f5f1 }, plate: ['18/3', 'Hẻm Lồng Đèn'], bays: [{ x: -48.7, z: -91.0, yaw: -1.2 }],
    comes: [{ id: 'loftbed', x: -1.29, z: -4.3, yaw: -Math.PI / 2 }],
  },
  {
    // one tall hall from the street to the pool: the screen on its wall of stone, the long table by the door, the kitchen along the east side, a stair to the rooms above
    id: 'villa', vi: 'Biệt thự sân vườn', en: 'Garden villa', price: 2000000, need: 80, building: 'villa1', w: 13, d: 10, h: 5.4, floor: 0.12, lux: true,
    openings: [
      { wall: 's', a: 4, y: 0.02, w: 2.9, h: 4.4, kind: 'glass' }, { wall: 's', a: 0, y: 0.02, w: 2.9, h: 4.4, kind: 'glass' }, { wall: 's', a: -4, y: 0.02, w: 2.9, h: 4.4, kind: 'glass' }, { wall: 'w', a: 3.15, y: 0.02, w: 2.1, h: 4.4, kind: 'glass' },
      { wall: 'n', a: 0.2, y: 0, w: 1.6, h: 2.8, kind: 'front' }, { wall: 'e', a: -2.4, y: 0, w: 0.95, h: 2.4, kind: 'inner', to: 'villa-garage' }, { wall: 'e', a: -4.4, y: 3, w: 0.9, h: 2.1, kind: 'inner', to: 'villa-bed', foot: { x: 1.6, z: -8.45, yaw: 2.2 } },
    ],
    // fridge and ovens, the counter, the pantry, the ledge under the screen, the stair
    fixed: [{ x: 6.17, z: -5.225, w: 1.75, d: 0.66, yaw: Math.PI / 2, h: 2.75 }, { x: 6.17, z: -3.025, w: 2.65, d: 0.66, yaw: Math.PI / 2, h: 0.92, top: [-1.3, -0.45] }, { x: 6.17, z: -1.1, w: 1.2, d: 0.66, yaw: Math.PI / 2, h: 2.75 }, { x: -6.23, z: -3.5, w: 4.34, d: 0.54, yaw: -Math.PI / 2, h: 0.56 }, { x: 4.22, z: -9.41, w: 4.56, d: 1.18, yaw: 0, h: 3.9 }],
    lamps: [[-3.6, 2, -7.7, 0.07, 1.5], [3.8, 1.9, -4.15, 0.03, 0.9], [3.8, 1.9, -3.2, 0.03, 0.9], [3.8, 1.9, -2.25, 0.03, 0.9], [5.7, 1.7, -3, 0.05, 0.8], [-3.6, 3.4, -9.6, 0.05, 0.9], [-6.1, 2.7, -0.95, 0.04, 1.2], [-6.1, 2.7, -6.05, 0.04, 1.2], [3.4, 1.2, -9, 0.04, 1], [0.25, 3.4, -5.4, 0.08, 2]],
    comes: [
      { id: 'vrug', x: -3.75, z: -3.4, yaw: Math.PI / 2 }, { id: 'vsofa', x: -2.02, z: -3.2, yaw: Math.PI / 2 }, { id: 'vchaise', x: -3.48, z: -4.33, yaw: Math.PI / 2 }, { id: 'vtables', x: -4.2, z: -2.8, yaw: Math.PI / 2 }, { id: 'varm', x: -4.95, z: -1.1, yaw: -0.35 }, { id: 'varm', x: -3.5, z: -1.05, yaw: 0.3 }, { id: 'vside', x: -1.85, z: -1.2, yaw: Math.PI / 2 }, { id: 'vside', x: -1.85, z: -5.2, yaw: Math.PI / 2 },
      { id: 'vdining', x: -3.6, z: -7.7, yaw: 0 }, { id: 'vdchair', x: -4.62, z: -6.98, yaw: 0 }, { id: 'vdchair', x: -4.62, z: -8.42, yaw: Math.PI }, { id: 'vdchair', x: -3.94, z: -6.98, yaw: 0 }, { id: 'vdchair', x: -3.94, z: -8.42, yaw: Math.PI }, { id: 'vdchair', x: -3.26, z: -6.98, yaw: 0 }, { id: 'vdchair', x: -3.26, z: -8.42, yaw: Math.PI }, { id: 'vdchair', x: -2.58, z: -6.98, yaw: 0 }, { id: 'vdchair', x: -2.58, z: -8.42, yaw: Math.PI }, { id: 'vdchair', x: -5.45, z: -7.7, yaw: -Math.PI / 2 }, { id: 'vdchair', x: -1.75, z: -7.7, yaw: Math.PI / 2 },
      { id: 'vheir', x: -3.6, z: -9.7, yaw: Math.PI }, { id: 'vart', x: -3.6, z: -9.95, yaw: Math.PI }, { id: 'vart2', x: -1.5, z: -9.95, yaw: Math.PI },
      { id: 'vhall', x: 0.25, z: -5.4, yaw: 0 }, { id: 'vpiano', x: 0.75, z: -1.7, yaw: 0 }, { id: 'vbench', x: 0.75, z: -2.8, yaw: Math.PI }, { id: 'visland', x: 3.8, z: -3.2, yaw: Math.PI / 2 }, { id: 'vstool', x: 3.2, z: -4.25, yaw: -Math.PI / 2 }, { id: 'vstool', x: 3.2, z: -3.55, yaw: -Math.PI / 2 }, { id: 'vstool', x: 3.2, z: -2.85, yaw: -Math.PI / 2 }, { id: 'vstool', x: 3.2, z: -2.15, yaw: -Math.PI / 2 },
      { id: 'vrunner', x: 3.55, z: -6.95, yaw: 0 }, { id: 'vtree', x: -5.95, z: -0.7, yaw: 0 }, { id: 'vtree', x: 2.15, z: -0.85, yaw: 1.2 }, { id: 'vbird', x: -5.95, z: -6.35, yaw: 0 },
    ],
    look: { wall: 0xf3ede2, dado: 0xf3ede2, line: 0xc9b996, tile: 0xcfc6b6, border: 0x8a7a66, wood: 0x744a30, paint: 0x2c2d2b }, plate: ['1', 'Đường Vườn'], bays: [{ x: -12.8, z: -61, yaw: 0, big: true }, { x: -10.4, z: -61, yaw: 0, big: true }, { x: -25.6, z: -61, yaw: 0, big: true }, { x: -28.1, z: -61, yaw: 0, big: true }],
  },
  {
    // a tube house on the promenade: living room and kitchen below, a bedroom, a room for the ancestors, and the roof
    id: 'tube', vi: 'Nhà ống phố biển', en: 'Seaside tube house', price: 400000, need: 35, building: 'homeF3', off: 1.7, w: 4, d: 8.2, h: 3.4, floor: 0.12,
    openings: [{ wall: 'n', a: 1.1, y: 0, w: 1.1, h: 2.3, kind: 'front' }, { wall: 'n', a: -0.75, y: 0.5, w: 1.5, h: 1.95, kind: 'open' }, { wall: 's', a: -1.4, y: 0, w: 0.86, h: 2.15, kind: 'inner', to: 'tube-2' }, { wall: 's', a: 0.7, y: 1.66, w: 1.4, h: 0.6, kind: 'vent' }],
    fixed: [{ x: -0.85, z: -0.29, w: 2.1, d: 0.58, yaw: 0, h: 0.88, top: [0.02, 1.02] }], look: { ...TUBE, tile: 0x6f7f86 }, plate: ['27', 'Đường Biển'],
    // the living room to the street, the table by the kitchen, the small shrine on the floor with its face to the door
    comes: [{ id: 'fridge', x: -1.65, z: -1.2, yaw: -Math.PI / 2 }, { id: 'table', x: -0.5, z: -2.5, yaw: Math.PI / 2 }, { id: 'chair', x: -1.1, z: -2.5, yaw: -Math.PI / 2 }, { id: 'chair', x: 0.1, z: -2.5, yaw: Math.PI / 2 }, { id: 'rug', x: 0.1, z: -5.5, yaw: Math.PI / 2 }, { id: 'sofa', x: -1.5, z: -5.4, yaw: -Math.PI / 2 }, { id: 'coffee', x: -0.5, z: -5.4, yaw: -Math.PI / 2 }, { id: 'tv', x: 1.75, z: -5.4, yaw: Math.PI / 2 }, { id: 'aircon', x: 1.895, z: -4, yaw: Math.PI / 2 }, { id: 'kieng', x: -1.98, z: -5.4, yaw: -Math.PI / 2 }, { id: 'ceilingfan', x: 0, z: -5.4, yaw: 0 }, { id: 'monstera', x: -1.6, z: -7.3, yaw: 0 }, { id: 'shoerack', x: 1.85, z: -7, yaw: Math.PI / 2 }, { id: 'calendar', x: -1.98, z: -2.6, yaw: -Math.PI / 2 }, { id: 'thantai', x: 1.7, z: -3.2, yaw: Math.PI / 2 }],
    bays: [{ x: 61.2, z: -128.75, yaw: -Math.PI / 2, big: true }, { x: 50, z: -128.75, yaw: -Math.PI / 2, big: true }, { x: 58, z: -128.3, yaw: 0.35 }],
  },
  {
    // the family lives over its café; coming in from the street one walks through the shop
    id: 'shophouse', vi: 'Nhà mặt phố và quán cà phê', en: 'House over its own café', price: 900000, need: 45, building: 'homeF2', off: -1.925, way: 'cafe', w: 4, d: 7.8, h: 3.3, floor: 3.72,
    openings: [{ wall: 'n', a: -1, y: 0.42, w: 1.16, h: 2.1, kind: 'open' }, { wall: 'n', a: 1, y: 0.42, w: 1.16, h: 2.1, kind: 'open' }, { wall: 's', a: -1.4, y: 0, w: 0.86, h: 2.15, kind: 'inner', to: 'cafe' }, { wall: 's', a: 0.7, y: 1.66, w: 1.4, h: 0.6, kind: 'vent' }],
    fixed: [{ x: -0.85, z: -0.29, w: 2.1, d: 0.58, yaw: 0, h: 0.88, top: [0.02, 1.02] }], look: { ...TUBE, dado: 0xe6d3b4, line: 0x8a5f42, tile: 0x9a6f52, wood: 0x8a5f42, paint: 0x6b4630 }, plate: ['19', 'Đường Biển'],
    comes: [{ id: 'bed', x: -0.95, z: -5.6, yaw: -Math.PI / 2 }, { id: 'nightstand', x: -1.8, z: -4.4, yaw: -Math.PI / 2 }, { id: 'wardrobe', x: 1.7, z: -5.6, yaw: Math.PI / 2 }, { id: 'fridge', x: 1.65, z: -1.5, yaw: Math.PI / 2 }, { id: 'table', x: 0.2, z: -2.7, yaw: Math.PI / 2 }, { id: 'chair', x: -0.4, z: -2.7, yaw: -Math.PI / 2 }, { id: 'chair', x: 0.8, z: -2.7, yaw: Math.PI / 2 }, { id: 'aircon', x: 1.895, z: -4, yaw: Math.PI / 2 }, { id: 'ceilingfan', x: 0, z: -5.2, yaw: 0 }, { id: 'lacquer', x: -1.975, z: -2.6, yaw: -Math.PI / 2 }, { id: 'snake', x: 1.7, z: -7.4, yaw: 0 }, { id: 'shoerack', x: -1.8, z: -1.4, yaw: -Math.PI / 2 }],
    bays: [{ x: 29.2, z: -128.75, yaw: -Math.PI / 2, big: true }, { x: 18.4, z: -128.75, yaw: -Math.PI / 2, big: true }, { x: 21.6, z: -128.3, yaw: 0.35 }],
  },
];
const floorOf = (o: Partial<Home> & Pick<Home, 'id' | 'vi' | 'en' | 'part' | 'openings'>): Home => ({ price: 0, need: 0, building: '', w: 4, d: 8.2, h: 3.2, floor: 0, fixed: [], look: TUBE, plate: ['', ''], bays: [], ...o });
const seaside = (down: string, up?: string): Opening[] => [{ wall: 'n', a: -1, y: 0.42, w: 1.16, h: 2.04, kind: 'open' }, { wall: 'n', a: 1, y: 0.42, w: 1.16, h: 2.04, kind: 'open' }, { wall: 's', a: -1.4, y: 0, w: 0.86, h: 2.1, kind: 'inner', to: down }, ...(up ? [{ wall: 's', a: 1.4, y: 0, w: 0.86, h: 2.1, kind: 'inner', to: up } as Opening] : [])];
const big = (x: number, z: number, yaw: number): Bay => ({ x, z, yaw, big: true }), small = (x: number, z: number, yaw: number): Bay => ({ x, z, yaw }), SHOWN: Look = { wall: 0xb4b6b4, dado: 0x5a5e61, line: 0xc9a55c, tile: 0x50555a, border: 0x5a5e62, wood: 0x6b4630, paint: 0x33383c };
/** Further rooms of the homes above. **New ones at the end**, their place in this list is their place in the world. */
export const PARTS: readonly Home[] = [
  floorOf({ id: 'tube-2', part: 'tube', vi: 'Lầu 1', en: 'First floor', building: 'homeF3', off: 1.7, floor: 3.72, openings: seaside('tube', 'tube-3'), look: { ...TUBE, dado: 0xc9d9d2 },
    comes: [{ id: 'bed', x: -0.95, z: -4.6, yaw: -Math.PI / 2 }, { id: 'nightstand', x: -1.8, z: -5.75, yaw: -Math.PI / 2 }, { id: 'wardrobe', x: 1.7, z: -3.4, yaw: Math.PI / 2 }, { id: 'rug', x: 0.9, z: -5, yaw: Math.PI / 2 }, { id: 'aircon', x: 1.895, z: -5.2, yaw: Math.PI / 2 }, { id: 'ceilingfan', x: -0.4, z: -5.2, yaw: 0 }, { id: 'loftbed', x: -1.4, z: -1.95, yaw: -Math.PI / 2 }, { id: 'shelf', x: 1.8, z: -1.8, yaw: Math.PI / 2 }, { id: 'snake', x: 1.7, z: -7.7, yaw: 0 }, { id: 'lacquer', x: -1.975, z: -4.6, yaw: -Math.PI / 2 }] }),
  floorOf({ id: 'tube-3', part: 'tube', vi: 'Lầu 2', en: 'Second floor', building: 'homeF3', off: 1.7, floor: 6.92, openings: seaside('tube-2', 'tube-roof'), look: { ...TUBE, dado: 0xe6d6b8, line: 0x9a7444 }, 
    comes: [{ id: 'ancestor', x: 0, z: -0.3, yaw: 0 }, { id: 'salon', x: -1.6, z: -4.4, yaw: -Math.PI / 2 }, { id: 'teatable', x: -0.7, z: -4.4, yaw: -Math.PI / 2 }, { id: 'armchair', x: 0.25, z: -4.4, yaw: Math.PI / 2 }, { id: 'teaset', x: -0.7, z: -4.4, yaw: -Math.PI / 2 }, { id: 'fiddle', x: 1.55, z: -7.3, yaw: 0 }, { id: 'snake', x: -1.7, z: -7.5, yaw: 0 }, { id: 'bigart', x: 1.975, z: -4.4, yaw: Math.PI / 2 }, { id: 'ceilingfan', x: -0.8, z: -4.4, yaw: 0 }] }),
  floorOf({ id: 'tube-roof', part: 'tube', vi: 'Sân thượng', en: 'Roof terrace', building: 'homeF3', off: 1.7, floor: 13.2, d: 7, h: 2.9, roof: true, openings: [{ wall: 's', a: -1.4, y: 0, w: 0.86, h: 2.1, kind: 'inner', to: 'tube-3' }] }),
  floorOf({ id: 'cafe', part: 'shophouse', vi: 'Quán cà phê', en: 'The café', building: 'homeF2', off: -1.925, floor: 0.12, w: 5.6, d: 8.4, h: 3.5, shop: true, look: { wall: 0xf8f5ec, dado: 0x2f6355, line: 0x9a7444, glazed: true, tile: 0x7f8f86, border: 0x5f4a3a, wood: 0x7a4a30, paint: 0x4a3426, ceiling: 0xf6f3ea },
    openings: [{ wall: 'n', a: 1.75, y: 0, w: 1.2, h: 2.4, kind: 'front' }, { wall: 'n', a: -0.75, y: 0.5, w: 2.6, h: 2.0, kind: 'open' }, { wall: 's', a: -2.15, y: 0, w: 0.86, h: 2.15, kind: 'inner', to: 'shophouse' }], fixed: [{ x: -0.95, z: -1.72, w: 2.9, d: 0.62, yaw: Math.PI, h: 1.04 }, { x: -0.95, z: -0.24, w: 2.9, d: 0.46, yaw: 0, h: 2.2 }] }),
  floorOf({ id: 'villa-garage', part: 'villa', vi: 'Nhà xe trưng bày', en: 'Showroom garage', building: 'villa1', w: 15, d: 10.4, h: 3.5, look: SHOWN, openings: [{ wall: 'w', a: 1.6, y: 0, w: 0.95, h: 2.3, kind: 'inner', to: 'villa' }], fixed: [{ x: -7.22, z: -2.6, w: 1.86, d: 0.56, yaw: -Math.PI / 2, h: 0.95 }], // the chest of tools
    stands: [big(-5.1, -3, -0.36), big(-1.6, -3, -0.36), big(1.9, -3, -0.36), big(5.4, -3, -0.36), small(-2.2, -8.9, Math.PI - 0.5), small(-0.2, -8.9, Math.PI - 0.5), small(1.8, -8.9, Math.PI - 0.5), small(3.8, -8.9, Math.PI - 0.5)] }),
  floorOf({ id: 'seaview-garage', part: 'seaview', vi: 'Nhà xe trưng bày', en: 'Showroom garage', price: 250000, need: 60, building: 'homeF1', w: 11.4, d: 10.4, h: 3.5, look: SHOWN, openings: [{ wall: 'w', a: 1.6, y: 0, w: 0.95, h: 2.1, kind: 'inner', to: 'seaview' }],
    stands: [big(-3.4, -3, -0.36), big(0.1, -3, -0.36), big(3.6, -3, -0.36), small(-0.8, -8.9, Math.PI - 0.5), small(1.2, -8.9, Math.PI - 0.5), small(3.2, -8.9, Math.PI - 0.5)] }),
  // behind the door at the head of the villa's stair, over the garden
  floorOf({ id: 'villa-bed', part: 'villa', vi: 'Phòng ngủ chính', en: 'Main bedroom', building: 'villa1', w: 7.2, d: 6.4, h: 3.2, floor: 3.2, fine: true, fins: { wall: 'e', a: 0, w: 4.4 }, look: { wall: 0xf3ede2, dado: 0xf3ede2, line: 0xe0d6c4, tile: 0xcfc3b0, border: 0x8a7a66, wood: 0x80603f, paint: 0x2c2d2b },
    openings: [{ wall: 's', a: -1.75, y: 0.12, w: 1.9, h: 2.3, kind: 'open' }, { wall: 's', a: 1.75, y: 0.12, w: 1.9, h: 2.3, kind: 'open' }, { wall: 'w', a: 2.3, y: 0, w: 0.95, h: 2.3, kind: 'inner', to: 'villa' }], lamps: [[3.1, 1, -1.6, 0.05, 1.1], [3.1, 1, -4.8, 0.05, 1.1]],
    comes: [{ id: 'vrug', x: 1.1, z: -3.2, yaw: Math.PI / 2 }, { id: 'vbed', x: 2.4, z: -3.2, yaw: Math.PI / 2 }, { id: 'vside', x: 3.3, z: -1.6, yaw: Math.PI / 2 }, { id: 'vside', x: 3.3, z: -4.8, yaw: Math.PI / 2 }, { id: 'vrobe', x: 0.2, z: -6.08, yaw: Math.PI }, { id: 'varm', x: -2.5, z: -1.5, yaw: -0.785 }, { id: 'vside', x: -1.7, z: -0.9, yaw: 0 }, { id: 'vart', x: -3.55, z: -2.6, yaw: -Math.PI / 2 }, { id: 'vbird', x: 3.05, z: -0.6, yaw: 0 }, { id: 'vtree', x: -3.15, z: -0.6, yaw: 0 }] }),
];
/** Named here for the day their place exists; nobody is shown them before. */
export const LATER = [{ id: 'penthouse', vi: 'Penthouse Pollan City', en: 'Pollan City penthouse', price: 9000000, need: 130, parking: 6 }] as const;
/** Every room there is. */
export const ROOMS: readonly Home[] = [...HOMES, ...PARTS];
export const homeOf = (id: string): Home | undefined => ROOMS.find(h => h.id === id);
/** The home a room belongs to. */
export const whole = (h: Home): Home => (h.part ? homeOf(h.part)! : h);
export const partsOf = (h: Home) => PARTS.filter(q => q.part === h.id);
export const frontOf = (h: Home) => h.openings.find(o => o.kind === 'front')!; // the rooms behind have none
/** Middle of the room's south wall in the world. */
export const roomAt = (h: Home) => ({ x: INDOORS + 100 + (h.part ? 20 + PARTS.indexOf(h) : HOMES.indexOf(h)) * 40, z: 100 });
/** Middle of a home's front in the street. */
export const frontX = (h: Home) => BUILDINGS.find(q => q.id === h.building)!.x + (h.off ?? 0);
/** Where to stand in the street to go in, and how the player stands there after coming out. Under an arcade that is at the back of the covered walk, turned a little to look past its pillar. */
export function streetDoor(h: Home) { const b = BUILDINGS.find(q => q.id === h.building)!, s = b.face === 's' ? 1 : -1; return { x: frontX(h), z: b.z + s * (b.style === 'arcade' ? 0.75 - ARCADE : 0.75), r: 1.15, yaw: (s > 0 ? Math.PI : 0) - (b.style === 'arcade' ? 0.55 : 0) }; }
/** Just inside the door, looking into the room. In the room's own measure. */
export function entry(h: Home, from?: string) { const f = (from && h.openings.find(o => o.to === from)) || (frontOf(h) ?? h.openings.find(o => o.to)!); if (f.foot) return { ...f.foot, r: 0.75 }; const p = onWall(h, f.wall, f.a, 0.75); return { ...p, r: f.to ? 0.8 : 1.05 }; }

/** Shelves of the furniture list, in this order. */
export const KINDS = ['living', 'kitchen', 'altar', 'decor'] as const;
export type Kind = (typeof KINDS)[number];
/** `on`: the floor, flat on it (others may stand on top), a wall with its middle at height `y`, the kitchen counter, the ceiling, a table (whatever has a `top` at that height), or `tile`, a new floor for the whole home. `round`: people walk round it. `legs`: things with `tuck` go some way under it. */
export interface Piece { /** Only offered in the villa, and only stands there. */ lux?: boolean; id: string; vi: string; en: string; price: number; kind: Kind; w: number; d: number; h: number; on: 'floor' | 'rug' | 'wall' | 'counter' | 'ceiling' | 'table' | 'tile'; y?: number; top?: number; round?: boolean; legs?: boolean; tuck?: boolean }
const p = (id: string, vi: string, en: string, kind: Kind, price: number, w: number, d: number, h: number, o: Partial<Piece> = {}): Piece => ({ id, vi, en, kind, price, w, d, h, on: 'floor', ...o });
const V = { lux: true } as const;
/** Prices as in a real shop here, in units of 500 ₫: a rice cooker 600.000, a bed 5 million, a piano 70. */
export const PIECES: readonly Piece[] = [
  p('bed', 'Giường trải chiếu', 'Sedge-mat bed', 'living', 10000, 1.66, 2.08, 1.02),
  p('loftbed', 'Giường tầng có bàn học', 'Loft bed over a desk', 'living', 7000, 2.06, 1.12, 2.1),
  p('nightstand', 'Tủ đầu giường', 'Bedside table', 'living', 1800, 0.46, 0.4, 0.54, { top: 0.54 }),
  p('wardrobe', 'Tủ quần áo', 'Wardrobe', 'living', 12000, 1.24, 0.58, 2.02),
  p('sofa', 'Ghế dài gỗ có nệm', 'Wooden sofa', 'living', 24000, 1.88, 0.9, 0.86),
  p('coffee', 'Bàn trà', 'Tea table', 'living', 3200, 0.92, 0.52, 0.4, { top: 0.4 }),
  p('shelf', 'Kệ sách', 'Bookshelf', 'living', 4400, 0.92, 0.32, 1.82),
  p('tv', 'Tivi và kệ', 'TV and stand', 'living', 28000, 1.46, 0.42, 1.12),
  p('table', 'Bàn ăn', 'Dining table', 'kitchen', 6400, 1.24, 0.76, 0.75, { legs: true, top: 0.75 }),
  p('chair', 'Ghế gỗ', 'Wooden chair', 'kitchen', 1200, 0.44, 0.48, 0.88, { tuck: true }),
  p('stove', 'Bếp gas', 'Gas stove', 'kitchen', 9000, 0.92, 0.58, 0.96),
  p('cooker', 'Nồi cơm điện', 'Rice cooker', 'kitchen', 1200, 0.36, 0.34, 0.24, { on: 'counter' }),
  p('fridge', 'Tủ lạnh', 'Fridge', 'kitchen', 22000, 0.62, 0.66, 1.74),
  p('rug', 'Thảm dệt', 'Woven rug', 'decor', 2400, 2.0, 1.4, 0.02, { on: 'rug' }),
  p('lamp', 'Đèn cây', 'Floor lamp', 'decor', 1500, 0.42, 0.42, 1.56, { round: true }),
  p('fan', 'Quạt đứng', 'Standing fan', 'decor', 1600, 0.46, 0.46, 1.22, { round: true }),
  p('monstera', 'Trầu bà lá xẻ', 'Monstera', 'decor', 900, 0.68, 0.68, 0.95, { round: true }),
  p('snake', 'Lưỡi hổ', 'Snake plant', 'decor', 360, 0.34, 0.34, 0.86, { round: true }),
  p('clock', 'Đồng hồ cây', 'Grandfather clock', 'decor', 56000, 0.52, 0.32, 2.08),
  p('piano', 'Đàn piano', 'Upright piano', 'living', 140000, 1.48, 0.62, 1.22),
  p('pearl', 'Tủ khảm xà cừ', 'Pearl-inlay cabinet', 'living', 190000, 1.5, 0.44, 0.98),
  p('poster', 'Tranh giấy bông sen', 'Lotus print', 'decor', 300, 0.5, 0.045, 0.7, { on: 'wall', y: 1.62 }),
  p('altar', 'Bàn thờ treo tường', 'Family altar shelf', 'altar', 4800, 0.88, 0.4, 0.66, { on: 'wall', y: 1.86 }),
  p('lacquer', 'Tranh sơn mài', 'Lacquer painting', 'decor', 7000, 1.2, 0.05, 0.62, { on: 'wall', y: 1.72 }),
  p('salon', 'Trường kỷ gỗ gụ', 'Carved rosewood bench', 'living', 44000, 1.86, 0.68, 1.06),
  p('armchair', 'Ghế gụ chạm khảm', 'Carved rosewood armchair', 'living', 18000, 0.7, 0.64, 1.0),
  p('teatable', 'Bàn salon gỗ gụ', 'Rosewood tea table', 'living', 20000, 1.2, 0.66, 0.5, { top: 0.503 }),
  p('mattress', 'Nệm gấp và mùng', 'Folding mattress with net', 'living', 2600, 1.46, 1.98, 1.56),
  p('lowtable', 'Bàn tròn và mâm cơm', 'Low round table, laid', 'kitchen', 1700, 0.8, 0.8, 0.6, { round: true, legs: true }),
  p('stool', 'Ghế đẩu', 'Wooden stool', 'kitchen', 300, 0.32, 0.32, 0.4, { tuck: true }),
  p('mam', 'Chiếu và mâm cơm', 'Floor mat with a meal', 'kitchen', 1100, 1.3, 1.3, 0.18),
  p('teaset', 'Bộ bình trà', 'Tea set', 'kitchen', 700, 0.42, 0.29, 0.2, { on: 'table' }),
  p('thermos', 'Bình thủy bông', 'Flowered thermos', 'kitchen', 440, 0.18, 0.15, 0.35, { on: 'table' }),
  p('ancestor', 'Tủ thờ gia tiên', 'Ancestor altar cabinet', 'altar', 36000, 1.58, 0.58, 1.72),
  p('thantai', 'Bàn thờ Ông Địa, Thần Tài', 'Shrine for Ông Địa and Thần Tài', 'altar', 2400, 0.5, 0.44, 0.6),
  p('kumquat', 'Cây tắc kiểng', 'Calamondin tree', 'altar', 1800, 0.66, 0.66, 1.36, { round: true }),
  p('mai', 'Cây mai vàng', 'Yellow mai tree', 'altar', 2200, 0.62, 0.62, 1.3, { round: true }),
  p('maivase', 'Nhánh mai chưng bình', 'Yellow mai branch in a vase', 'altar', 1300, 0.6, 0.6, 1.32, { round: true }),
  p('banhtet', 'Bánh tét và dưa hấu', 'Bánh tét and watermelon', 'altar', 700, 0.58, 0.38, 0.19, { on: 'table' }),
  p('fruits', 'Mâm trái cây cầu dừa đủ xoài', 'Tray of five southern fruits', 'altar', 600, 0.42, 0.42, 0.3, { on: 'table' }),
  p('calendar', 'Lịch bloc', 'Tear-off calendar', 'altar', 240, 0.34, 0.04, 0.52, { on: 'wall', y: 1.62 }),
  p('kieng', 'Tranh kiếng miền Tây', 'Delta scene painted on glass', 'decor', 2600, 0.94, 0.04, 0.68, { on: 'wall', y: 1.7 }),
  p('aircon', 'Máy lạnh', 'Air conditioner', 'living', 18000, 0.98, 0.21, 0.3, { on: 'wall', y: 2.62 }),
  p('laptop', 'Máy tính xách tay', 'Laptop', 'living', 26000, 0.52, 0.32, 0.22, { on: 'table' }),
  p('router', 'Bộ phát wifi', 'Wifi router', 'living', 1000, 0.3, 0.2, 0.18, { on: 'table' }),
  p('charger', 'Ổ điện và điện thoại đang sạc', 'Socket board with phones charging', 'living', 400, 0.27, 0.27, 0.07, { on: 'table' }),
  p('ledstrip', 'Dây đèn LED', 'LED strip', 'decor', 300, 1.7, 0.03, 0.06, { on: 'wall', y: 2.3 }),
  p('hob', 'Bếp từ và nồi', 'Induction hob with a pot', 'kitchen', 2000, 0.32, 0.38, 0.22, { on: 'counter' }),
  p('minifridge', 'Tủ lạnh mini', 'Small fridge', 'kitchen', 6000, 0.48, 0.5, 0.83, { top: 0.83 }),
  p('water', 'Cây nước nóng lạnh', 'Hot and cold water dispenser', 'kitchen', 4400, 0.34, 0.42, 1.36),
  p('ceilingfan', 'Quạt trần', 'Ceiling fan', 'decor', 2800, 1.28, 1.28, 0.49, { on: 'ceiling' }),
  p('shoerack', 'Kệ giày dép', 'Shoe rack', 'decor', 900, 0.72, 0.3, 0.6),
  p('bigsofa', 'Ghế sofa vải lớn', 'Large sofa', 'living', 56000, 2, 0.98, 0.8),
  p('chaise', 'Ghế nằm nối góc', 'Corner piece for the sofa', 'living', 36000, 0.98, 1.72, 0.8),
  p('stonetable', 'Bàn trà mặt đá', 'Low stone table', 'living', 24000, 1.2, 0.68, 0.34, { top: 0.34 }),
  p('cinema', 'Kệ dài và tivi lớn', 'Long console with a large TV', 'living', 76000, 2.62, 0.46, 1.47),
  p('island', 'Đảo bếp mặt đá', 'Kitchen island', 'kitchen', 60000, 1.9, 0.9, 0.92, { top: 0.92, legs: true }),
  p('barstool', 'Ghế quầy đan mây', 'Rattan bar stool', 'kitchen', 2400, 0.42, 0.44, 0.88, { tuck: true }),
  p('bigrug', 'Thảm len lớn', 'Large wool rug', 'decor', 18000, 3.4, 2.6, 0.02, { on: 'rug' }),
  p('areca', 'Cau cảnh', 'Areca palm', 'decor', 2400, 0.8, 0.8, 2, { round: true }),
  p('fiddle', 'Bàng Singapore', 'Fiddle-leaf fig', 'decor', 2800, 0.7, 0.7, 1.85, { round: true }),
  p('bigart', 'Tranh lớn sông nước miền Tây', 'Large painting of the delta', 'decor', 22000, 1.7, 0.05, 1.1, { on: 'wall', y: 1.72 }),
  p('lotus', 'Sách và bình bông sen', 'Books and a jar of lotus', 'decor', 1600, 0.48, 0.28, 0.5, { on: 'table' }),
  p('vsofa', 'Sofa len lông cừu ba chỗ', 'Deep bouclé sofa', 'living', 160000, 3.42, 1.16, 0.88, V),
  p('vchaise', 'Ghế nằm nối góc', 'Chaise for the bouclé sofa', 'living', 90000, 1.14, 1.76, 0.5, V),
  p('varm', 'Ghế da xoay', 'Leather tub chair', 'living', 78000, 0.84, 0.84, 0.82, V),
  p('vtables', 'Cặp bàn trà đá cẩm thạch', 'Pair of marble coffee tables', 'living', 84000, 1.86, 1.12, 0.46, V),
  p('vside', 'Bàn góc và đèn gốm', 'Side table with a ceramic lamp', 'living', 32000, 0.5, 0.5, 1.12, { round: true, ...V }),
  p('vpiano', 'Đàn đại dương cầm', 'Grand piano', 'living', 200000, 1.54, 1.86, 1.05, { legs: true, ...V }),
  p('vbench', 'Ghế đàn bọc da', 'Leather piano bench', 'living', 12000, 0.74, 0.38, 0.5, { tuck: true, ...V }),
  p('vheir', 'Tủ gụ khảm xà cừ gia truyền', 'Heirloom cabinet in rosewood and pearl', 'living', 200000, 2.4, 0.52, 1.45, V),
  p('vdining', 'Bàn ăn mặt đá mười chỗ', 'Marble dining table for ten', 'kitchen', 150000, 3.22, 1.2, 0.76, { legs: true, ...V }),
  p('vdchair', 'Ghế ăn bọc len', 'Upholstered dining chair', 'kitchen', 14000, 0.58, 0.58, 0.87, { tuck: true, ...V }),
  p('visland', 'Đảo bếp đá cẩm thạch', 'Waterfall marble island', 'kitchen', 170000, 3, 1.12, 0.92, { legs: true, ...V }),
  p('vstool', 'Ghế quầy bọc len', 'Upholstered counter stool', 'kitchen', 11000, 0.48, 0.48, 0.94, { tuck: true, ...V }),
  p('vhall', 'Bàn tròn tiền sảnh và lan hồ điệp', 'Round hall table with orchids', 'decor', 96000, 1.2, 1.2, 1.9, { round: true, ...V }),
  p('vrunner', 'Thảm lối đi', 'Hall runner', 'decor', 36000, 4.6, 1.3, 0.02, { on: 'rug', ...V }),
  p('vrug', 'Thảm len dày', 'Thick wool rug', 'decor', 88000, 5, 4, 0.02, { on: 'rug', ...V }),
  p('vart', 'Tranh sơn mài ruộng bậc thang', 'Lacquer of rice terraces', 'decor', 120000, 2.5, 0.1, 1.35, { on: 'wall', y: 2.45, ...V }),
  p('vart2', 'Tranh sen vàng', 'Gold lotus on black lacquer', 'decor', 58000, 0.95, 0.1, 1.45, { on: 'wall', y: 1.95, ...V }),
  p('vtree', 'Đa cảnh chậu đá', 'Tall fig in a stone tub', 'decor', 24000, 0.9, 0.9, 2.6, { round: true, ...V }),
  p('vbird', 'Thiên điểu trắng', 'White bird of paradise', 'decor', 22000, 0.8, 0.8, 2.3, { round: true, ...V }),
  p('vbed', 'Giường ngủ đầu bọc nỉ', 'Bed with a padded head', 'living', 140000, 2.24, 2.4, 1.32, V),
  p('vrobe', 'Tủ áo óc chó cửa kính', 'Walnut wardrobe with glass doors', 'living', 130000, 2.7, 0.64, 2.5, V),
  p('tile-lotus', 'Gạch bông sen', 'Lotus cement tiles', 'decor', 14000, 0, 0, 0, { on: 'tile' }),
  p('tile-star', 'Gạch bông sao', 'Star cement tiles', 'decor', 14000, 0, 0, 0, { on: 'tile' }),
  p('tile-vine', 'Gạch bông dây lá', 'Vine cement tiles', 'decor', 16000, 0, 0, 0, { on: 'tile' }),
  p('tile-red', 'Gạch tàu đỏ', 'Red clay tiles', 'decor', 9000, 0, 0, 0, { on: 'tile' }),
];
/** Is this one offered in that home, and may it stand there? */
export const suited = (h: Home, q: Piece) => !q.lux || !!whole(h).lux;
export const pieceOf = (id: string): Piece | undefined => PIECES.find(q => q.id === id);

/** Something put down in a home. `yaw` as everywhere: 0 looks north. Ids and homes this version does not know, from a newer save, stay in the list untouched. */
export interface Placed { id: string; x: number; z: number; yaw: number; home: string }
/** `store` counts what is owned but not standing anywhere. */
export interface HomeState { owned: string[]; store: Record<string, number>; pieces: Placed[]; /** The tiles laid in a home, if not those it came with. */ floors: Record<string, string>; /** The one lived in, where the next day starts; empty without a home. */ at: string; shop: ShopSave; /** What the player put on the places of a garage, in their order; empty where it does not matter. */ stands: Record<string, string[]> }
export interface Resident { money: number; home: HomeState; town: TownSave }
export type Deal = 'ok' | 'level' | 'money' | 'owned' | 'missing' | 'full';
/** Why a piece cannot stand there: through a wall, in front of a door, into something else, over a window, or a teapot with no table under it. */
export type Fit = 'ok' | 'out' | 'door' | 'taken' | 'table';
/** Steps of the grid and of a turn. */
export const GRID = 0.05, TURN = Math.PI / 4;
/** Pieces one home may hold, so that a phone can still draw it. */
export const ROOM_MAX = 60;

export const newHomes = (): HomeState => ({ owned: [], store: {}, pieces: [], floors: {}, at: '', shop: newShop(), stands: {} });
/** The home the player wakes up in. */
export const living = (s: HomeState): Home | undefined => (lives(s, s.at) ? homeOf(s.at) : undefined);
/** The showroom garage of a home, if it is the player's. */
export const garageOf = (s: HomeState, h: Home | undefined) => h && partsOf(h).find(q => q.stands && lives(s, q.id));
/** Where a vehicle comes to stand when it is driven out of the garage. */
export function bayFor(h: Home, id: VehicleId): Bay { const B = whole(h).bays; return B.find(b => suits(id, b)) ?? B.find(b => b.big) ?? B[0]; }
const dearest = (g: GarageState) => g.owned.filter(o => isVehicle(o.id) && o.id !== g.out?.id).sort((a, b) => VEHICLES[b.id].price - VEHICLES[a.id].price), suits = (id: VehicleId, b: Bay) => (sizeOf(id) === 'large') === !!b.big;
/** A vehicle at home, with its number once it has one. */
export interface Kept { id: VehicleId; paint: string; plate?: string }
/** What stands on which place of a garage: first as the player wants it, then the dearest of what is left. */
export function shown(s: HomeState, g: GarageState, h: Home): (Kept | null)[] {
  const all = dearest(g), B = h.stands ?? [], got = B.map((b, i) => { const n = all.findIndex(o => o.id === s.stands[h.id]?.[i] && suits(o.id, b)); return n < 0 ? null : all.splice(n, 1)[0]; });
  return got.map((o, i) => { if (o) return o; const n = all.findIndex(q => suits(q.id, B[i])); return n < 0 ? null : all.splice(n, 1)[0]; });
}
/** Whose turn it is on a place, going through everything that fits there. Null when there is nothing to choose. */
export function nextFor(s: HomeState, g: GarageState, h: Home, n: number): VehicleId | null { const b = h.stands?.[n]; if (!b) return null; const l = dearest(g).filter(o => suits(o.id, b)), i = l.findIndex(o => o.id === shown(s, g, h)[n]?.id); return l.length > 1 ? l[(i + 1) % l.length].id : null; }
/** Put the next one there. If it stood on another place, the two change over. */
export function turnStand(s: HomeState, g: GarageState, h: Home, n: number): VehicleId | null { const id = nextFor(s, g, h, n); if (!id) return null; const l = shown(s, g, h).map(o => o?.id ?? ''), j = l.indexOf(id); if (j >= 0) l[j] = l[n]; l[n] = id; s.stands[h.id] = l; return id; }
/** What stands outside the home lived in: the dearest first, each in the first place it fits. The one in use, and the bicycle everybody has, are not among them. */
export function waiting(s: HomeState, g: GarageState): (Kept & { bay: Bay })[] {
  const h = living(s), hall = garageOf(s, h), within = hall ? shown(s, g, hall).map(o => o?.id) : [], free = (h?.bays ?? []).filter(b => !g.out || Math.hypot(b.x - g.out.x, b.z - g.out.z) > 3), all = dearest(g).filter(o => o.id !== FIRST.id && !within.includes(o.id)), out: (Kept & { bay: Bay })[] = [];
  for (const o of all) { const big = sizeOf(o.id) === 'large', i = big ? free.findIndex(b => b.big) : Math.max(free.findIndex(b => !b.big), free.length ? 0 : -1); if (i >= 0) out.push({ ...o, bay: free.splice(i, 1)[0] }); } return out;
}
export const lives = (s: HomeState, id: string) => { const h = homeOf(id); return s.owned.includes(h?.part && !h.price ? h.part : id); };
/** What a visitor in this room could buy: the home, or this room when the rest is theirs already. */
export const offered = (s: HomeState, h: Home): Home | null => (!lives(s, whole(h).id) ? whole(h) : lives(s, h.id) ? null : h);
export function canBuyHome(s: Resident, id: string): Deal { const h = homeOf(id); return !h || (h.part && (!h.price || !lives(s.home, h.part))) ? 'missing' : lives(s.home, id) ? 'owned' : playerLevel(s.town) < h.need ? 'level' : s.money < h.price ? 'money' : 'ok'; }
export function buyHome(s: Resident, id: string): Deal { const r = canBuyHome(s, id); if (r === 'ok') { const h = homeOf(id)!; s.money -= h.price; s.home.owned.push(id); s.home.at = whole(h).id; for (const q of [h, ...partsOf(h)]) if (lives(s.home, q.id)) for (const t of q.comes ?? []) s.home.pieces.push({ ...t, home: q.id }); } return r; }
export const stored = (s: HomeState, id: string) => (Object.hasOwn(s.store, id) ? s.store[id] : 0);
/** What stands in a home; in one that is for sale, what would come with it. */
export const furnishing = (s: HomeState, home: string): Placed[] => (lives(s, home) ? s.pieces.filter(q => q.home === home) : (homeOf(home)?.comes ?? []).map(t => ({ ...t, home })));
/** Everything of a kind the player has, in store and standing. */
export const countOf = (s: HomeState, id: string) => stored(s, id) + s.pieces.filter(q => q.id === id).length;
export function canBuyPiece(s: Omit<Resident, 'town'>, id: string): Deal { const q = pieceOf(id); return !q ? 'missing' : countOf(s.home, id) >= (q.on === 'tile' ? 1 : 99) ? 'full' : s.money < q.price ? 'money' : 'ok'; }
/** A new piece goes to the store first. */
export function buyPiece(s: Omit<Resident, 'town'>, id: string): Deal { const r = canBuyPiece(s, id); if (r === 'ok') { s.money -= pieceOf(id)!.price; s.home.store[id] = stored(s.home, id) + 1; } return r; }

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), snap = (v: number, g: number) => Math.round(v / g) * g, tidy = (v: number) => Math.round(v * 1e4) / 1e4;
const corners = (r: Rect): [number, number][] => { const c = Math.cos(r.yaw), s = Math.sin(r.yaw); return ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([u, v]) => [r.x + ((u * r.w) / 2) * c + ((v * r.d) / 2) * s, r.z - ((u * r.w) / 2) * s + ((v * r.d) / 2) * c]); };
/** Two turned rectangles share ground. Touching is fine. */
export function clash(a: Rect, b: Rect, slack = 0.012): boolean {
  const A = corners(a), B = corners(b);
  for (const t of [a.yaw, a.yaw + Math.PI / 2, b.yaw, b.yaw + Math.PI / 2]) { const x = Math.cos(t), z = -Math.sin(t), P = A.map(q => q[0] * x + q[1] * z), Q = B.map(q => q[0] * x + q[1] * z); if (Math.max(...P) < Math.min(...Q) + slack || Math.max(...Q) < Math.min(...P) + slack) return false; }
  return true;
}
type Spot = { x: number; z: number; yaw: number };
const rect = (q: Piece, s: Spot, less = 0): Rect => ({ x: s.x, z: s.z, yaw: s.yaw, w: q.w - less, d: q.d - less });
const inside = (r: Rect, x: number, z: number) => { const c = Math.cos(r.yaw), s = Math.sin(r.yaw), dx = x - r.x, dz = z - r.z; return Math.abs(dx * c - dz * s) <= r.w / 2 + 1e-6 && Math.abs(dx * s + dz * c) <= r.d / 2 + 1e-6; };
/** The table under something small, if it stands on it entirely. */
export function under(list: readonly Placed[], q: Piece, at: Spot): Placed | undefined { const c = corners(rect(q, at, 0.01)); return list.find(t => { const r = pieceOf(t.id); return !!r?.top && c.every(([x, z]) => inside(rect(r, t), x, z)); }); }
/** The height a model is put at: its foot, the middle of what hangs on a wall, or where the ceiling is. */
export const restAt = (h: Home, q: Piece, list: readonly Placed[] = [], at?: Spot) => (q.on === 'wall' ? q.y! : q.on === 'ceiling' ? h.h : q.on === 'counter' ? (h.fixed.find(f => f.top)?.h ?? 0) : q.on === 'table' && at ? (pieceOf(under(list, q, at)?.id ?? '')?.top ?? 0) : 0);
/** From which height to which: this is what lets a chair stand on a rug and a picture hang over a sofa. */
const span = (q: Piece, h: Home): [number, number] => (q.on === 'table' ? [90, 91] : q.on === 'ceiling' ? [h.h - q.h, h.h] : q.on === 'counter' ? [restAt(h, q), restAt(h, q) + q.h] : q.on === 'rug' ? [0, 0.02] : q.on === 'wall' ? [q.y! - q.h / 2, q.y! + q.h / 2] : [0.02, q.h]);
/** The ground under the wall across the room. */
export const piers = (h: Home): Rect[] => (h.across ? [{ x: 0, z: h.across.z, yaw: 0, w: h.across.w, d: ACROSS }] : []);
export const ACROSS = 0.16;
/** Where the lamp hangs that comes with the home. */
export const LAMP = (h: Home) => ({ x: 0.25, z: -h.d * 0.54 });
/** Ground in front of a door that has to stay free. */
export const doorways = (h: Home): Rect[] => h.openings.filter(o => o.kind === 'front' || o.kind === 'inner').map(o => { if (o.foot) return { x: o.foot.x, z: o.foot.z, yaw: 0, w: 0.7, d: 0.9 }; const far = o.kind === 'front' ? 1.1 : 0.65, q = onWall(h, o.wall, o.a, far / 2); return { x: q.x, z: q.z, yaw: q.yaw, w: o.w + (o.kind === 'front' ? 0.1 : 0), d: far }; });
/** The grid point nearest to where somebody points, with the edges kept inside the room. Things for the wall slide along the nearest wall and face the room. */
export function settle(h: Home, id: string, at: Spot): Spot {
  const q = pieceOf(id)!;
  if (q.on === 'tile') return { x: 0, z: 0, yaw: 0 };
  if (q.on === 'wall') {
    const W = WALLS(h), near = (Object.keys(W) as Wall[]).map(k => { const c = Math.cos(W[k].yaw), s = Math.sin(W[k].yaw), dx = at.x - W[k].x, dz = at.z - W[k].z; return { k, off: -dx * s - dz * c, a: -dx * c + dz * s }; }).sort((a, b) => a.off - b.off)[0];
    const e = W[near.k].len / 2 - q.w / 2, a = Math.min(e, Math.max(-e, snap(near.a, GRID))), r = onWall(h, near.k, a, q.d / 2); return { x: tidy(r.x), z: tidy(r.z), yaw: r.yaw };
  }
  if (q.on === 'counter') { const f = h.fixed.find(f => f.top); if (!f) return { ...at }; const c = -Math.cos(f.yaw), s = -Math.sin(f.yaw), dx = at.x - f.x, dz = at.z - f.z, a = Math.min(Math.floor((f.top![1] - q.w / 2) / GRID + 1e-6) * GRID, Math.max(Math.ceil((f.top![0] + q.w / 2) / GRID - 1e-6) * GRID, snap(dx * c - dz * s, GRID))); return { x: tidy(f.x + a * c), z: tidy(f.z - a * s), yaw: f.yaw }; }
  const yaw = wrap(snap(at.yaw, TURN)), C = corners(rect(q, { x: 0, z: 0, yaw })), ex = Math.max(...C.map(c => c[0])), ez = Math.max(...C.map(c => c[1])), keep = (v: number, lo: number, hi: number) => (lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)));
  return { x: tidy(keep(snap(at.x, GRID), ex - h.w / 2, h.w / 2 - ex)), z: tidy(keep(snap(at.z, GRID), ez - h.d, -ez)), yaw };
}
/** May this piece stand there? `but` is the one being moved. */
export function fits(s: HomeState, h: Home, id: string, at: Spot, but?: Placed): Fit {
  const q = pieceOf(id); if (!q || q.on === 'tile' || !suited(h, q)) return 'out'; const me = rect(q, at), [lo, hi] = span(q, h), e = 0.02;
  if (corners(me).some(([x, z]) => Math.abs(x) > h.w / 2 + e || z > e || z < -h.d - e)) return 'out';
  if (piers(h).some(r => clash(me, r))) return 'taken'; if (h.across && q.on === 'ceiling' && Math.abs(at.z - h.across.z) < q.d / 2 + 0.1) return 'taken';
  if (q.on === 'ceiling' && Math.hypot(at.x - LAMP(h).x, at.z - LAMP(h).z) < q.w / 2 + 0.32) return 'taken';
  if (q.on === 'table' && !under(furnishing(s, h.id), q, at)) return 'table';
  if (q.on === 'wall') {
    for (const o of h.openings) { const c = onWall(h, o.wall, o.a, 0.02); if (o.y - 0.06 < hi && o.y + o.h + (o.kind === 'open' || o.kind === 'louvre' ? 0.36 : 0.12) > lo && clash(me, { x: c.x, z: c.z, yaw: c.yaw, w: o.w + 0.24, d: 0.05 }, 0)) return 'taken'; }
  } else if (q.on === 'counter') { if (!h.fixed.some(f => f.top)) return 'out'; } else if (q.on === 'floor' && doorways(h).some(r => clash(me, r))) return 'door';
  if (q.on !== 'counter' && q.on !== 'table') for (const f of h.fixed) if (lo < f.h && hi > 0.02 && clash(me, f)) return 'taken';
  for (const t of furnishing(s, h.id)) {
    const r = t === but ? undefined : pieceOf(t.id); if (!r) continue; const [a, b] = span(r, h); if (lo >= b || hi <= a) continue;
    const under = (q.tuck && r.legs) || (r.tuck && q.legs) ? 0.5 : 0;
    if (clash(rect(q, at, q.legs ? under : 0), rect(r, t, r.legs ? under : 0))) return 'taken';
  }
  return 'ok';
}
/** Take a piece out of the store and put it down. */
export function place(s: HomeState, home: string, id: string, at: Spot): Fit | Deal {
  const h = homeOf(home); if (!h || !lives(s, home) || stored(s, id) < 1) return 'missing'; if (furnishing(s, home).length >= ROOM_MAX) return 'full';
  const to = settle(h, id, at), r = fits(s, h, id, to); if (r !== 'ok') return r;
  take(s, id); s.pieces.push({ id, ...to, home }); return 'ok';
}
/** What stands on a table goes where it goes. */
const riders = (s: HomeState, t: Placed) => { const l = furnishing(s, t.home); return pieceOf(t.id)?.top ? l.filter(q => q !== t && pieceOf(q.id)?.on === 'table' && under(l, pieceOf(q.id)!, q) === t) : []; };
export const carried = (from: Spot, to: Spot, q: Spot): Spot => { const a = to.yaw - from.yaw, c = Math.cos(a), n = Math.sin(a), dx = q.x - from.x, dz = q.z - from.z; return { x: tidy(to.x + dx * c + dz * n), z: tidy(to.z - dx * n + dz * c), yaw: wrap(q.yaw + a) }; };
/** Lay tiles one owns, or go back to those the home came with. */
export function lay(s: HomeState, home: string, id: string | null): boolean { if (!lives(s, home) || (id && (pieceOf(id)?.on !== 'tile' || stored(s, id) < 1))) return false; if (id) s.floors[home] = id; else delete s.floors[home]; return true; }
export function move(s: HomeState, t: Placed, at: Spot): Fit | Deal {
  const h = homeOf(t.home); if (!h || !s.pieces.includes(t) || !pieceOf(t.id)) return 'missing';
  const to = settle(h, t.id, at), r = fits(s, h, t.id, to, t); if (r === 'ok') { const on = riders(s, t), from = { ...t }; Object.assign(t, to); for (const q of on) Object.assign(q, carried(from, to, q)); } return r;
}
/** Back to the store. It stays the player's. */
export function takeBack(s: HomeState, t: Placed): boolean { if (!s.pieces.includes(t)) return false; for (const q of riders(s, t)) takeBack(s, q); s.pieces.splice(s.pieces.indexOf(t), 1); s.store[t.id] = stored(s, t.id) + 1; return true; }
function take(s: HomeState, id: string) { const n = stored(s, id) - 1; if (n > 0) s.store[id] = n; else delete s.store[id]; }
/** A free spot for something new, as near as possible to where the player looks. */
export function freeSpot(s: HomeState, h: Home, id: string, at: Spot): Spot | null {
  const q0 = pieceOf(id)!; if (q0.on === 'table') { const l = furnishing(s, h.id).filter(t => pieceOf(t.id)?.top).sort((a, b) => Math.hypot(a.x - at.x, a.z - at.z) - Math.hypot(b.x - at.x, b.z - at.z)); for (const t of l) for (const yaw of [t.yaw + Math.PI, t.yaw + Math.PI / 2]) for (const u of [0, -0.1, 0.1, -0.2, 0.2, -0.3, 0.3, -0.4, 0.4]) for (const v of [0, -0.1, 0.1, -0.18, 0.18]) { const q = settle(h, id, { x: t.x + u * Math.cos(t.yaw) + v * Math.sin(t.yaw), z: t.z - u * Math.sin(t.yaw) + v * Math.cos(t.yaw), yaw }); if (fits(s, h, id, q) === 'ok') return q; } return null; }
  let best: Spot | null = null, far = 1e9;
  for (const yaw of [at.yaw, at.yaw + Math.PI / 2]) for (let x = -h.w / 2; x <= h.w / 2; x += 0.2) for (let z = -h.d; z <= 0; z += 0.2) { const d = Math.hypot(x - at.x, z - at.z) + (yaw === at.yaw ? 0 : 0.8); if (d >= far) continue; const q = settle(h, id, { x, z, yaw }); if (fits(s, h, id, q) === 'ok') { best = q; far = d; } }
  return best;
}

/** Where one can sit on a piece: how far to its right, how far forward, turned by how much, the height of the seat, and how far ahead of that one stands before. */
interface Seating { u: number; v: number; turn: number; h: number; ahead: number }
const SEATS: Record<string, readonly Seating[]> = {
  sofa: [-0.582, 0, 0.582].map(u => ({ u, v: 0.115, turn: 0, h: 0.42, ahead: 0.665 })),
  salon: [-0.58, 0, 0.58].map(u => ({ u, v: 0.06, turn: 0, h: 0.46, ahead: 0.6 })), armchair: [{ u: 0, v: 0.05, turn: 0, h: 0.46, ahead: 0.62 }], stool: [{ u: 0, v: 0, turn: 0, h: 0.4, ahead: 0.5 }],
  bigsofa: [-0.55, 0.35].map(u => ({ u, v: 0.12, turn: 0, h: 0.42, ahead: 0.72 })), chaise: [{ u: 0, v: 0.58, turn: 0, h: 0.42, ahead: 0.62 }],
  vsofa: [-0.955, 0, 0.955].map(u => ({ u, v: 0.16, turn: 0, h: 0.47, ahead: 0.74 })), vchaise: [{ u: 0, v: 0.5, turn: 0, h: 0.47, ahead: 0.7 }], varm: [{ u: 0, v: 0.06, turn: 0, h: 0.45, ahead: 0.72 }], vdchair: [{ u: 0, v: 0.02, turn: 0, h: 0.5, ahead: 0.6 }], vbench: [{ u: 0, v: 0, turn: 0, h: 0.5, ahead: 0.6 }],
  chair: [{ u: 0, v: 0.02, turn: 0, h: 0.495, ahead: 0.56 }],
  bed: [-1, 1].map(s => ({ u: s * 0.53, v: 0.05, turn: (-s * Math.PI) / 2, h: 0.515, ahead: 0.64 })),
};
/** A seat in the world, and the spots beside it one could come from, the best first. */
export interface Perch { x: number; z: number; yaw: number; h: number; from: { x: number; z: number }[] }
export function perches(s: HomeState, h: Home): Perch[] {
  const o = roomAt(h); return furnishing(s, h.id).flatMap(t => (SEATS[t.id] ?? []).map(q => {
    const go = (yaw: number, x: number, z: number, u: number, v: number) => ({ x: x + u * Math.cos(yaw) - v * Math.sin(yaw), z: z - u * Math.sin(yaw) - v * Math.cos(yaw) }), at = go(t.yaw, o.x + t.x, o.z + t.z, q.u, q.v), yaw = wrap(t.yaw + q.turn);
    return { ...at, yaw, h: q.h, from: [go(yaw, at.x, at.z, 0, q.ahead), ...(pieceOf(t.id)!.tuck ? [go(yaw, at.x, at.z, 0.56, 0), go(yaw, at.x, at.z, -0.56, 0)] : [])] };
  }));
}
/** Pieces that stand between two points of the room, for a picture that wants the second one in full. Rugs do no harm. */
export function between(s: HomeState, h: Home, a: { x: number; z: number }, b: { x: number; z: number }): Placed[] {
  const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz), len = l - 0.3, way: Rect = { x: a.x + (dx / l) * (len / 2), z: a.z + (dz / l) * (len / 2), yaw: Math.atan2(dx, dz), w: 0.95, d: len };
  const all = furnishing(s, h.id), off = all.filter(t => { const q = pieceOf(t.id); return !!q && q.on === 'floor' && clash(way, rect(q, t)); }); return all.filter(t => { const q = pieceOf(t.id); return off.includes(t) || (q?.on === 'table' && off.includes(under(all, q, t)!)); }); // what lies on a table goes with it
}

/** What people walk into, in the world: pieces that stand on the floor. `tall` ones also stop the view. */
export function solids(s: HomeState, h: Home): { all: Collider[]; tall: Collider[] } {
  const o = roomAt(h), all: Collider[] = [], tall: Collider[] = [];
  for (const t of furnishing(s, h.id)) { const q = pieceOf(t.id); if (!q || q.on !== 'floor' || q.id === 'stool') continue; const x = o.x + t.x, z = o.z + t.z, c: Collider = q.round ? { t: 'c', x, z, r: q.w * 0.42 } : { t: 'b', x, z, hx: q.w / 2, hz: q.d / 2, rot: t.yaw }; all.push(c); if (!q.round && q.h > 1.3) tall.push(c); }
  return { all, tall };
}
/** Walls and built-in parts of every home, in the world. Walls are thick so that nothing gets through them. */
export function homeColliders(): Collider[] {
  return [...estateColliders(), ...ROOMS.flatMap(h => { const o = roomAt(h), T = 0.5; return [
    ...(Object.values(WALLS(h)).map((q): Collider => ({ t: 'b', x: o.x + q.x + Math.sin(q.yaw) * T, z: o.z + q.z + Math.cos(q.yaw) * T, hx: q.len / 2 + 2 * T, hz: T, rot: q.yaw }))),
    ...piers(h).map((f): Collider => ({ t: 'b', x: o.x + f.x, z: o.z + f.z, hx: f.w / 2, hz: f.d / 2, rot: 0 })), ...h.fixed.map((f): Collider => ({ t: 'b', x: o.x + f.x, z: o.z + f.z, hx: f.w / 2, hz: f.d / 2, rot: f.yaw })),
  ]; })];
}

const KEEP = 400, idLike = (v: unknown): v is string => typeof v === 'string' && /^[a-z][\w-]{0,39}$/i.test(v), fine = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) < 1e3;
/**
 * Read saved homes defensively, field by field. Homes and furniture this version does not know stay as they were saved.
 * What cannot stand where the save puts it goes to the store, so nobody loses what they paid for.
 */
export function parseHomes(v: unknown): HomeState {
  const s = newHomes(); if (!v || typeof v !== 'object') return s;
  const { owned, store, pieces, floors, at, shop, stands } = v as { stands?: unknown; at?: unknown; shop?: unknown; owned?: unknown; store?: unknown; pieces?: unknown; floors?: unknown };
  if (Array.isArray(owned)) for (const id of owned) if (idLike(id) && !lives(s, id) && s.owned.length < 50) s.owned.push(id);
  s.at = idLike(at) && lives(s, at) && !homeOf(at)?.part ? at : (s.owned.filter(id => HOMES.some(h => h.id === id)).at(-1) ?? '');
  if (stands && typeof stands === 'object' && !Array.isArray(stands)) for (const [home, l] of Object.entries(stands).slice(0, 20)) if (idLike(home) && Array.isArray(l)) s.stands[home] = l.slice(0, 20).map(id => (idLike(id) ? id : '')); s.shop = parseShop(shop);
  if (store && typeof store === 'object' && !Array.isArray(store)) for (const [id, n] of Object.entries(store).slice(0, KEEP)) if (idLike(id) && fine(n) && n >= 1) s.store[id] = Math.min(99, Math.floor(n));
  if (floors && typeof floors === 'object' && !Array.isArray(floors)) for (const [home, id] of Object.entries(floors).slice(0, 50)) if (idLike(home) && idLike(id) && (!pieceOf(id) || stored(s, id) > 0)) s.floors[home] = id;
  // what stands on tables comes after the tables; the order is kept
  const order = new Map<Placed, number>(), list = (Array.isArray(pieces) ? pieces.slice(0, KEEP) : []).map((t: Partial<Placed> | null, i) => ({ t, i, late: Number(pieceOf(String(t?.id))?.on === 'table') })).sort((a, b) => a.late - b.late);
  for (const { t, i } of list) {
    if (!t || !idLike(t.id) || !idLike(t.home)) continue; const n = s.pieces.length;
    const h = homeOf(t.home), spot = fine(t.x) && fine(t.z) && fine(t.yaw) ? { x: t.x, z: t.z, yaw: t.yaw } : null;
    if (spot && (!h || !pieceOf(t.id))) s.pieces.push({ id: t.id, ...spot, home: t.home });
    else if (!spot || !lives(s, t.home) || furnishing(s, t.home).length >= ROOM_MAX || fits(s, h!, t.id, spot) !== 'ok') s.store[t.id] = Math.min(99, stored(s, t.id) + 1);
    else s.pieces.push({ id: t.id, ...spot, home: t.home });
    if (s.pieces.length > n) order.set(s.pieces[n], i);
  }
  s.pieces.sort((a, b) => order.get(a)! - order.get(b)!); return s;
}
