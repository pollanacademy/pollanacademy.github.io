/** What can be bought, and what the player owns. Pure rules, no graphics. */
import { playerLevel } from '../core/levels.ts';
import type { TownSave } from '../core/jobs.ts';
import { LIMITED_PAINTS, limitedPaint } from './limited.ts';
import { drawPlate, readPlate } from './plates.ts';
import type { VehicleId } from './types.ts';
export interface Paint { id: string; vi: string; en: string; body: number; accent: number; price: number }
export interface DriveSpec {
  kind: 'bike' | 'car'; wheelbase: number; /** share of the usual rolling and engine drag, 1 if left out */ ease?: number; /** m/s */ top: number; reverse: number; /** m/s2 from standstill, braking, sideways grip */ accel: number; brake: number; grip: number; /** radians */ steerMax: number;
  /** Collision circles along the middle line: [z, radius]. */ body: [number, number][]; mass: number;
}
export interface Vehicle { id: VehicleId; kind: 'bike' | 'car'; name: string; price: number; paints: Paint[]; drive: DriveSpec; /** for the shop card */ power: number; seats: number }
/** `owned` may also hold vehicles this version does not know, from a newer save: ask `isVehicle` before looking one up. */
/** `plate` is the number drawn at the machine; bicycles have none. */
export interface Owned { id: VehicleId; paint: string; plate?: string }
/** `out` is the one vehicle standing in the world; everything else is in storage. */
/** `paints`: colours had for stamps, as 'vehicle:paint'. Left out while there are none. */
export interface GarageState { owned: Owned[]; paints?: string[]; out: { id: VehicleId; x: number; z: number; yaw: number } | null }

const p = (id: string, vi: string, en: string, body: number, accent: number, price: number): Paint => ({ id, vi, en, body, accent, price: price * 4 });
/** Shelves of the shop, in this order. */
export const GROUPS = ['bike', 'car', 'sport', 'bicycle'] as const;
export type Group = (typeof GROUPS)[number];
/** `real` is the list price in Vietnam in million dong at the end of 2026, simplest version. Rough for the bicycles and the three supercars, most of which have no list price there; bicycles rise in price by themselves and all stay below the first motorbike. */
/** `price` is in units of 500 đồng (ui/strings.ts). Motorbikes cost what they really cost, `real` times 2000; bicycles and cars cost less than in life, or the good ones would never be ridden. */
export interface Rung { id: string; name: string; group: Group; real: number; price: number; /** player's level it takes */ need: number }
const r = (id: string, name: string, group: Group, real: number, price: number, need: number): Rung => ({ id, name, group, real, price, need });
/**
 * Every vehicle there is or will be, cheapest first. It is only for sale once it stands in VEHICLES and has a model (`onSale`).
 *
 * This is a game for months. What the town pays, measured over 2000 parcels and 4000 casts at the first level: parcels 123 coins a minute at an easy pace and
 * 183 at a run, fishing about 166; up to twice that with every job at level 50. Everybody starts with the plain bicycle. At an hour a day the first motorbike takes
 * a week, a good scooter a month, the first car some four months, a Huracan about a year and the Jesko three. `need` is the player's level (core/levels.ts): it keeps
 * just behind the money for those who do every job, and stops those who only do one.
 */
export const LADDER: readonly Rung[] = [
  r('bicycle', 'Thống Nhất', 'bicycle', 4, 4000, 1),
  r('phuonghoang', 'Phượng Hoàng', 'bicycle', 4, 6000, 1),
  r('coreline', 'State Core-Line', 'bicycle', 10, 10000, 1),
  r('haro', 'Haro Downtown', 'bicycle', 11, 12000, 1),
  r('m133', 'Giant M133', 'bicycle', 12, 14000, 2),
  r('marlin', 'Trek Marlin 5', 'bicycle', 20, 19000, 2),
  r('trek520', 'Trek 520', 'bicycle', 45, 23000, 2),
  r('brompton', 'Brompton C Line', 'bicycle', 54, 27000, 3),
  r('tcr', 'Giant TCR Advanced', 'bicycle', 60, 32000, 3),
  r('wavealpha110', 'Honda Wave Alpha', 'bike', 18, 36000, 3),
  r('sirius', 'Yamaha Sirius', 'bike', 21.3, 42600, 4),
  r('janus', 'Yamaha Janus', 'bike', 29.2, 58400, 5),
  r('vision110', 'Honda Vision 110', 'bike', 31.5, 63000, 6),
  r('lead125', 'Honda Lead 125', 'bike', 39.8, 79600, 7),
  r('vario125', 'Honda Vario 125', 'bike', 42.9, 85800, 8),
  r('grande', 'Yamaha Grande', 'bike', 46.2, 92400, 9),
  r('winnerr', 'Honda Winner R', 'bike', 46.4, 92800, 10),
  r('exciter155', 'Yamaha Exciter 155', 'bike', 49.9, 99800, 11),
  r('vario160', 'Honda Vario 160', 'bike', 56.7, 113400, 12),
  r('airblade160', 'Honda Air Blade 160', 'bike', 57.1, 114200, 13),
  r('sh160i', 'Honda SH 160i', 'bike', 95.3, 190600, 18),
  r('vios', 'Toyota Vios', 'car', 488, 600000, 26),
  r('ranger', 'Ford Ranger', 'car', 776, 760000, 32),
  r('fortuner', 'Toyota Fortuner', 'car', 1055, 960000, 38),
  r('sclass', 'Mercedes-Benz S-Class', 'car', 5429, 1500000, 55),
  r('gt3', 'Porsche 911 GT3', 'sport', 13300, 1960000, 75),
  r('huracan', 'Lamborghini Huracán', 'sport', 16000, 2240000, 85),
  r('ferrari488', 'Ferrari 488', 'sport', 19500, 2700000, 95),
  r('jesko', 'Koenigsegg Jesko', 'sport', 150000, 10000000, 140),
];
const rungOf = (id: string): Rung | undefined => LADDER.find(q => q.id === id);
/** Name and price for an entry of VEHICLES: `{ ...listed('vario160'), kind: 'bike', … }`. */
export const listed = (id: VehicleId) => { const { name, price } = rungOf(id)!; return { id, name, price }; };
export const VEHICLES: Record<VehicleId, Vehicle> = {
  bicycle: {
    ...listed('bicycle'), kind: 'bike', power: 0.15, seats: 2,
    drive: { kind: 'bike', wheelbase: 1.045, top: 8.5, reverse: 1, accel: 1.6, ease: 0.3, brake: 4, grip: 6, steerMax: 0.75, body: [[-0.6, 0.26], [-0.1, 0.3], [0.5, 0.24]], mass: 15 },
    paints: [
      p('nau', 'Nâu cà phê', 'Coffee brown', 0x3b2717, 0x8d4b3a, 20), p('do', 'Đỏ', 'Red', 0xa51a22, 0x8d4b3a, 20), p('hong', 'Hồng', 'Pink', 0xe8a5b5, 0x8d4b3a, 20), p('kem', 'Kem', 'Cream', 0xefe4c4, 0x8d4b3a, 20),
      p('tim', 'Tím', 'Purple', 0x8f7fb8, 0x8d4b3a, 20), p('trang', 'Trắng', 'White', 0xf1f1ee, 0x8d4b3a, 20), p('xanh', 'Xanh', 'Blue', 0x6fa9c9, 0x8d4b3a, 20),
    ],
  },
  phuonghoang: {
    ...listed('phuonghoang'), kind: 'bike', power: 0.15, seats: 2,
    drive: { kind: 'bike', wheelbase: 1.17, top: 8.6, reverse: 1, accel: 1.5, ease: 0.3, brake: 3.8, grip: 6, steerMax: 0.72, body: [[-0.66, 0.26], [-0.1, 0.3], [0.58, 0.26]], mass: 21 },
    paints: [
      p('den', 'Đen', 'Black', 0x141517, 0x2a1c14, 30), p('luc', 'Xanh rêu', 'Moss green', 0x1f3a2c, 0x2a1c14, 30), p('do', 'Đỏ đô', 'Dark red', 0x5c1218, 0x2a1c14, 30),
      p('lam', 'Xanh đậm', 'Dark blue', 0x16264a, 0x2a1c14, 30), p('xam', 'Xám', 'Grey', 0x6f757a, 0x2a1c14, 30),
    ],
  },
  coreline: {
    ...listed('coreline'), kind: 'bike', power: 0.2, seats: 1,
    drive: { kind: 'bike', wheelbase: 0.975, top: 12, reverse: 1, accel: 1.9, ease: 0.3, brake: 4.2, grip: 6.4, steerMax: 0.75, body: [[-0.58, 0.24], [-0.1, 0.28], [0.52, 0.22]], mass: 11 },
    paints: [
      p('ngoc', 'Ngọc và cam', 'Turquoise and orange', 0x12a5a8, 0xf07818, 50), p('vang', 'Vàng và đen', 'Yellow and black', 0xf4c414, 0x1a1b1d, 50), p('hong', 'Hồng và trắng', 'Pink and white', 0xf0468a, 0xf2f3f2, 50),
      p('trang', 'Trắng và đỏ', 'White and red', 0xf2f3f2, 0xd81e28, 50), p('den', 'Đen và vàng đồng', 'Black and gold', 0x17181a, 0xc99a3a, 50), p('tim', 'Tím và xanh nõn', 'Purple and lime', 0x6a3fb0, 0xa6d82a, 50),
    ],
  },
  trek520: {
    ...listed('trek520'), kind: 'bike', power: 0.2, seats: 1,
    drive: { kind: 'bike', wheelbase: 1.054, top: 11, reverse: 1, accel: 1.6, ease: 0.3, brake: 5, grip: 6.4, steerMax: 0.72, body: [[-0.62, 0.27], [-0.1, 0.3], [0.58, 0.3]], mass: 26 },
    paints: [
      p('reu', 'Xanh rêu, túi vàng', 'Moss, yellow bags', 0x2c4336, 0xe8b018, 115), p('do', 'Đỏ, túi đen', 'Red, black bags', 0x9c1a20, 0x26282b, 115), p('xanh', 'Xanh biển, túi cam', 'Blue, orange bags', 0x1f4f86, 0xe56a1c, 115),
      p('den', 'Đen, túi đỏ', 'Black, red bags', 0x1a1b1d, 0xb8202a, 115), p('cat', 'Vàng cát, túi xanh', 'Sand, green bags', 0xc9b48a, 0x2f5a44, 115),
    ],
  },
  marlin: {
    ...listed('marlin'), kind: 'bike', power: 0.2, seats: 1,
    drive: { kind: 'bike', wheelbase: 1.163, top: 10, reverse: 1, accel: 1.9, ease: 0.3, brake: 6, grip: 7.6, steerMax: 0.72, body: [[-0.6, 0.36], [-0.1, 0.3], [0.56, 0.24]], mass: 15 },
    paints: [
      p('do', 'Đỏ', 'Red', 0xc0161c, 0x7a0d12, 95), p('xanh', 'Xanh biển', 'Blue', 0x1d4f9e, 0x14305f, 95), p('la', 'Xanh lá', 'Green', 0x4d6b3c, 0x2f4226, 95),
      p('den', 'Đen', 'Black', 0x1d1e20, 0x6b6e72, 95), p('bac', 'Bạc', 'Silver', 0xb9bdc0, 0x4a4d50, 95),
    ],
  },
  haro: {
    ...listed('haro'), kind: 'bike', power: 0.2, seats: 1,
    drive: { kind: 'bike', wheelbase: 0.955, top: 9, reverse: 1, accel: 2.4, ease: 0.3, brake: 4, grip: 7.2, steerMax: 0.85, body: [[-0.5, 0.36], [-0.1, 0.28], [0.44, 0.24]], mass: 12 },
    paints: [
      p('den', 'Đen, vành đen', 'Black, black rims', 0x1a1b1d, 0x1b1c1e, 60), p('do', 'Đỏ, vành đen', 'Red, black rims', 0xb8141c, 0x1b1c1e, 60), p('xanh', 'Xanh ngọc, vành đen', 'Teal, black rims', 0x0f8f94, 0x1b1c1e, 60),
      p('vang', 'Vàng, vành xanh', 'Yellow, blue rims', 0xf2c21a, 0x1c4fa8, 60), p('trang', 'Trắng, vành hồng', 'White, pink rims', 0xeceeee, 0xe0407c, 60),
    ],
  },
  tcr: {
    ...listed('tcr'), kind: 'bike', power: 0.25, seats: 1,
    drive: { kind: 'bike', wheelbase: 0.985, top: 12, reverse: 1, accel: 2.2, ease: 0.25, brake: 5.6, grip: 6.6, steerMax: 0.68, body: [[-0.6, 0.23], [-0.1, 0.28], [0.52, 0.22]], mass: 8 },
    paints: [
      p('xanh', 'Xanh biển và trắng', 'Blue and white', 0x143c8c, 0xe9ecee, 160), p('den', 'Đen than', 'Carbon black', 0x191a1c, 0x2a2c2f, 160), p('do', 'Đỏ và đen', 'Red and black', 0xb5121b, 0x1b1c1e, 160),
      p('trang', 'Trắng và đen', 'White and black', 0xeef0f1, 0x1b1c1e, 160), p('cam', 'Cam và xám', 'Orange and grey', 0xe4571a, 0x55595d, 160),
    ],
  },
  m133: {
    ...listed('m133'), kind: 'bike', power: 0.2, seats: 2,
    drive: { kind: 'bike', wheelbase: 1.14, top: 10.5, reverse: 1, accel: 1.8, ease: 0.3, brake: 4.6, grip: 6.4, steerMax: 0.72, body: [[-0.6, 0.34], [-0.1, 0.3], [0.58, 0.26]], mass: 46 },
    paints: [
      p('cam', 'Cam và đen', 'Orange and black', 0xe85a12, 0x1c1d1f, 70), p('trang', 'Trắng và đỏ', 'White and red', 0xeceeee, 0xc01a20, 70), p('den', 'Đen và cam', 'Black and orange', 0x1b1c1e, 0xe85a12, 70),
      p('xanh', 'Xanh biển và trắng', 'Blue and white', 0x1c4f9c, 0xe8ebec, 70), p('hong', 'Hồng và trắng', 'Pink and white', 0xe86a94, 0xf0f1f1, 70),
    ],
  },
  brompton: {
    ...listed('brompton'), kind: 'bike', power: 0.15, seats: 1,
    drive: { kind: 'bike', wheelbase: 1.046, top: 9.5, reverse: 1, accel: 1.8, ease: 0.3, brake: 4.4, grip: 6, steerMax: 0.8, body: [[-0.5, 0.26], [-0.1, 0.28], [0.5, 0.22]], mass: 12 },
    paints: [
      p('luc', 'Xanh lá đậm', 'Racing green', 0x12402c, 0x1a1b1d, 135), p('do', 'Đỏ', 'House red', 0xb3141c, 0x1a1b1d, 135), p('cam', 'Cam lửa', 'Flame orange', 0xd8521a, 0x1a1b1d, 135),
      p('may', 'Xanh mây', 'Cloud blue', 0x8fb4cc, 0x1a1b1d, 135), p('hong', 'Hồng', 'Hot pink', 0xe0338a, 0x1a1b1d, 135), p('den', 'Đen', 'Black', 0x1a1b1d, 0x1a1b1d, 135),
    ],
  },
  wavealpha110: {
    ...listed('wavealpha110'), kind: 'bike', power: 8, seats: 2,
    drive: { kind: 'bike', wheelbase: 1.224, top: 25, reverse: 1.6, accel: 2.6, brake: 6.4, grip: 8, steerMax: 0.68, body: [[-0.63, 0.28], [0, 0.32], [0.62, 0.28]], mass: 96 },
    paints: [
      p('do', 'Đỏ bạc', 'Red and silver', 0xc4141b, 0xa6aaaf, 110), p('xanh', 'Xanh bạc', 'Blue and silver', 0x1d2f8f, 0xa6aaaf, 110), p('trang', 'Trắng bạc', 'White and silver', 0xf1f2f2, 0xa6aaaf, 110),
      p('den', 'Đen nhám', 'Matte black', 0x26272a, 0x74777b, 160), p('coban', 'Xanh ngọc bạc', 'Mint and silver', 0xa9dccb, 0xa6aaaf, 160),
    ],
  },
  sirius: {
    ...listed('sirius'), kind: 'bike', power: 9, seats: 2,
    drive: { kind: 'bike', wheelbase: 1.235, top: 26, reverse: 1.6, accel: 2.7, brake: 6.8, grip: 8, steerMax: 0.68, body: [[-0.63, 0.28], [0, 0.32], [0.62, 0.28]], mass: 98 },
    paints: [
      p('xam', 'Xám đen RC', 'RC grey and black', 0xb4b4b8, 0xc40d14, 150), p('xanh', 'Xanh xám', 'Blue and navy', 0x1c2c9e, 0x17181a, 130), p('den', 'Đen nhám', 'Matte black', 0x202124, 0x17181a, 160),
      p('do', 'Đỏ đen', 'Red and black', 0xc0131a, 0x17181a, 120), p('trang', 'Trắng xanh đen', 'White, blue and black', 0xeff0f1, 0x17181a, 120),
    ],
  },
  janus: {
    ...listed('janus'), kind: 'bike', power: 9.5, seats: 2,
    drive: { kind: 'bike', wheelbase: 1.26, top: 25, reverse: 1.6, accel: 3, brake: 7, grip: 8.2, steerMax: 0.68, body: [[-0.64, 0.28], [0, 0.32], [0.62, 0.28]], mass: 99 },
    paints: [
      p('xam', 'Xám đen', 'Grey and silver', 0x55555b, 0x99a2aa, 200), p('hong', 'Trắng đen hồng', 'White, black and pink', 0xecebea, 0x1d1e21, 220), p('ngoc', 'Ngọc đen hồng', 'Teal, black and pink', 0x58adb0, 0x1d1e21, 240),
      p('do', 'Đỏ đen', 'Red and black', 0xa81019, 0x1d1e21, 200), p('xanh', 'Xanh đen', 'Blue and black', 0x23366f, 0x1d1e21, 200), p('den', 'Đen nhám', 'Matte black', 0x222326, 0x34363a, 260),
    ],
  },
  vario160: {
    ...listed('vario160'), kind: 'bike', power: 15, seats: 2,
    drive: { kind: 'bike', wheelbase: 1.278, top: 30, reverse: 1.6, accel: 3.6, brake: 7.5, grip: 8.5, steerMax: 0.62, body: [[-0.66, 0.3], [0, 0.35], [0.62, 0.3]], mass: 117 },
    paints: [
      p('do', 'Đỏ đen bạc', 'Red, black and silver', 0xb3121c, 0x1a1b1e, 260), p('xanh', 'Xanh đen bạc', 'Blue, black and silver', 0x163a78, 0x1a1b1e, 260), p('den', 'Đen bạc', 'Black and silver', 0x141518, 0x8f949a, 220),
      p('xam', 'Xám đen nhám', 'Matte grey and black', 0x5a5e62, 0x17181a, 340), p('trang', 'Trắng nhám', 'Matte white', 0xe6e4dd, 0x1a1b1e, 340), p('xanhreu', 'Xanh rêu nhám', 'Matte moss green', 0x46523c, 0x17181a, 420),
    ],
  },
  vision110: {
    ...listed('vision110'), kind: 'bike', power: 9, seats: 2,
    drive: { kind: 'bike', wheelbase: 1.277, top: 25, reverse: 1.6, accel: 2.9, brake: 7, grip: 8.3, steerMax: 0.65, body: [[-0.66, 0.3], [0, 0.33], [0.62, 0.28]], mass: 97 },
    paints: [
      p('trang', 'Trắng đen', 'White and black', 0xe9e8e2, 0x2a2c2f, 180), p('do', 'Đỏ đen', 'Red and black', 0xa81420, 0x2a2c2f, 180), p('nau', 'Nâu đen', 'Brown and black', 0x4a3026, 0x2a2c2f, 220),
      p('bac', 'Bạc đen nhám', 'Matte silver and black', 0xb9bab7, 0x2a2c2f, 260), p('den', 'Đen', 'Black', 0x15161a, 0x2a2c2f, 200), p('xam', 'Xám đen', 'Grey and black', 0x5c6064, 0x2a2c2f, 260),
    ],
  },
  exciter155: {
    ...listed('exciter155'), kind: 'bike', power: 18, seats: 2,
    drive: { kind: 'bike', wheelbase: 1.29, top: 33, reverse: 1.6, accel: 4.1, brake: 7.8, grip: 9, steerMax: 0.6, body: [[-0.66, 0.28], [0, 0.32], [0.64, 0.28]], mass: 121 },
    paints: [
      p('gp', 'Xanh GP', 'GP blue', 0x1d1fa8, 0x1d1fa8, 320), p('mint', 'Xám xanh mint', 'Grey and mint', 0x9a9bb0, 0x20304a, 280), p('den', 'Đen đỏ', 'Black and red', 0x17181a, 0x2a2c2f, 240),
      p('do', 'Đỏ đen', 'Red and black', 0xb0141d, 0x1a1b1e, 260), p('trang', 'Trắng đồng', 'White and bronze', 0xe9e8e3, 0x8a5a34, 300), p('vang', 'Đen vàng đồng', 'Black and gold', 0x1b1a18, 0x8a6a2c, 340),
    ],
  },
  airblade160: {
    ...listed('airblade160'), kind: 'bike', power: 15, seats: 2,
    drive: { kind: 'bike', wheelbase: 1.286, top: 30.5, reverse: 1.6, accel: 3.7, brake: 7.6, grip: 8.5, steerMax: 0.62, body: [[-0.66, 0.3], [0, 0.34], [0.62, 0.3]], mass: 113 },
    paints: [
      p('trang', 'Trắng đỏ đen', 'White, red and black', 0xecebe6, 0xa8182a, 340), p('do', 'Đỏ đen', 'Red and black', 0xa8182a, 0x1a1b1e, 260), p('den', 'Đen xám', 'Black and grey', 0x141518, 0x4a4e54, 300),
      p('xam', 'Xám đỏ đen', 'Grey, red and black', 0x5d6268, 0x9c1622, 300), p('xanh', 'Xanh đen', 'Blue and black', 0x1b3f88, 0x1a1b1e, 280), p('bac', 'Bạc đỏ đen', 'Silver, red and black', 0xb4b8bb, 0x9c1622, 300),
    ],
  },
  sh160i: {
    ...listed('sh160i'), kind: 'bike', power: 17, seats: 2,
    drive: { kind: 'bike', wheelbase: 1.353, top: 31, reverse: 1.6, accel: 3.5, brake: 7.8, grip: 8.7, steerMax: 0.6, body: [[-0.7, 0.31], [0, 0.35], [0.68, 0.32]], mass: 134 },
    paints: [
      p('trang', 'Trắng', 'White', 0xeef0ee, 0x26282b, 480), p('den', 'Đen', 'Black', 0x15161a, 0x26282b, 480), p('do', 'Đỏ đen', 'Red and black', 0xa3141f, 0x26282b, 560),
      p('xam', 'Xám đen thể thao', 'Sport grey and black', 0x4d555c, 0x26282b, 720), p('xanh', 'Xanh đen thể thao', 'Sport blue and black', 0x1f3f7a, 0x26282b, 720), p('kem', 'Trắng ngà đen', 'Ivory and black', 0xdedbcd, 0x26282b, 620),
    ],
  },
  winnerr: {
    ...listed('winnerr'), kind: 'bike', power: 16, seats: 2,
    drive: { kind: 'bike', wheelbase: 1.277, top: 31.5, reverse: 1.6, accel: 4, brake: 7.8, grip: 9, steerMax: 0.58, body: [[-0.66, 0.28], [0, 0.32], [0.64, 0.28]], mass: 124 },
    paints: [
      p('do', 'Đỏ đen thể thao', 'Sport red and black', 0xb40c16, 0xb40c16, 310), p('xanh', 'Xanh đen đặc biệt', 'Special green and black', 0x4a6656, 0x4a6656, 290), p('den', 'Đen đặc biệt', 'Special black', 0x232427, 0xb3121f, 290),
      p('bac', 'Bạc đen', 'Silver and black', 0x8b9299, 0x8b9299, 260), p('man', 'Đỏ đậm đen', 'Deep red and black', 0x9c0f1a, 0x1c1d20, 270),
    ],
  },
  lead125: {
    ...listed('lead125'), kind: 'bike', power: 11, seats: 2,
    drive: { kind: 'bike', wheelbase: 1.273, top: 26.5, reverse: 1.6, accel: 3, brake: 7, grip: 8.3, steerMax: 0.62, body: [[-0.66, 0.3], [0, 0.35], [0.64, 0.31]], mass: 114 },
    paints: [
      p('bac', 'Bạc', 'Silver', 0x898a8e, 0xb89a72, 210), p('den', 'Đen nâu', 'Black-brown', 0x1d1b1a, 0xb89a72, 230), p('xanh', 'Xanh đen', 'Midnight blue', 0x1e2a44, 0xb89a72, 230),
      p('trang', 'Trắng', 'White', 0xeceeee, 0xa9adb1, 210), p('do', 'Đỏ', 'Red', 0x8f1420, 0xa9adb1, 210),
    ],
  },
  vario125: {
    ...listed('vario125'), kind: 'bike', power: 11, seats: 2,
    drive: { kind: 'bike', wheelbase: 1.28, top: 27, reverse: 1.6, accel: 3.1, brake: 7, grip: 8.4, steerMax: 0.62, body: [[-0.66, 0.3], [0, 0.34], [0.62, 0.3]], mass: 112 },
    paints: [
      p('xanh', 'Xanh đen', 'Blue and black', 0x0098e8, 0x4a3a30, 240), p('do', 'Đỏ đen', 'Red and black', 0xa5182a, 0x1c1d20, 240), p('den', 'Đen', 'Black', 0x141518, 0x4a3a30, 240),
    ],
  },
  grande: {
    ...listed('grande'), kind: 'bike', power: 8, seats: 2,
    drive: { kind: 'bike', wheelbase: 1.28, top: 25, reverse: 1.6, accel: 2.8, brake: 6.9, grip: 8.2, steerMax: 0.62, body: [[-0.64, 0.3], [0, 0.35], [0.64, 0.31]], mass: 101 },
    paints: [
      p('xanh', 'Xanh nhạt', 'Light blue', 0x8ab4dc, 0x26354f, 280), p('do', 'Đỏ', 'Red', 0x7d1420, 0x4a1b20, 280), p('trang', 'Trắng', 'White', 0xeef0f0, 0x6d4a38, 280),
      p('den', 'Đen', 'Black', 0x1b1c1e, 0x4a2f27, 300), p('reu', 'Xanh rêu', 'Moss green', 0x5e6b58, 0x4a3a2c, 300),
    ],
  },
  vios: {
    ...listed('vios'), kind: 'car', power: 106, seats: 5,
    drive: { kind: 'car', wheelbase: 2.55, top: 40, reverse: 7, accel: 3.6, brake: 8.6, grip: 8.6, steerMax: 0.6, body: [[-1.45, 0.76], [-0.5, 0.88], [0.45, 0.88], [1.5, 0.78]], mass: 1110 },
    paints: [
      p('trang', 'Trắng ngọc trai', 'Pearl white', 0xf1f2f1, 0x17181a, 600), p('bac', 'Bạc', 'Silver', 0xb8bcbf, 0x17181a, 500), p('vang', 'Nâu vàng', 'Golden beige', 0xb49f7f, 0x17181a, 500),
      p('do', 'Đỏ', 'Red', 0xa5121c, 0x17181a, 500), p('den', 'Đen', 'Black', 0x121315, 0x17181a, 500),
    ],
  },
  sclass: {
    ...listed('sclass'), kind: 'car', power: 367, seats: 5,
    drive: { kind: 'car', wheelbase: 3.216, top: 62, reverse: 8, accel: 6.6, brake: 9.4, grip: 9.2, steerMax: 0.58, body: [[-1.75, 0.93], [-0.6, 0.97], [0.6, 0.97], [1.9, 0.96]], mass: 2130 },
    paints: [
      p('den', 'Đen Obsidian', 'Obsidian black', 0x0f1113, 0x17181a, 1500), p('xanhdam', 'Xanh Nautic', 'Nautic blue', 0x1b2a41, 0x17181a, 1500), p('xanhla', 'Xanh lục bảo', 'Emerald green', 0x1d3a32, 0x17181a, 1800),
      p('do', 'Đỏ Rubellite', 'Rubellite red', 0x3f1620, 0x17181a, 1800), p('xam', 'Xám Selenite', 'Selenite grey', 0x5d6268, 0x17181a, 1500), p('trang', 'Trắng kim cương', 'Diamond white', 0xe9eaea, 0x17181a, 1800),
    ],
  },
  ranger: {
    ...listed('ranger'), kind: 'car', power: 250, seats: 5,
    drive: { kind: 'car', wheelbase: 3.27, top: 42, reverse: 7, accel: 4.6, brake: 8.2, grip: 7.8, steerMax: 0.6, body: [[-1.62, 0.88], [-0.6, 0.96], [0.6, 0.96], [1.9, 0.92]], mass: 2280 },
    paints: [
      p('cam', 'Cam Wildtrak', 'Wildtrak orange', 0xc8521a, 0x17181a, 900), p('trang', 'Trắng', 'White', 0xeef0f0, 0x17181a, 700), p('den', 'Đen', 'Black', 0x111214, 0x17181a, 700),
      p('xam', 'Xám Meteor', 'Meteor grey', 0x666b70, 0x17181a, 700), p('xanh', 'Xanh dương', 'Blue', 0x1c4a86, 0x17181a, 700), p('bac', 'Bạc', 'Silver', 0xb3b7ba, 0x17181a, 700),
    ],
  },
  fortuner: {
    ...listed('fortuner'), kind: 'car', power: 148, seats: 7,
    drive: { kind: 'car', wheelbase: 2.745, top: 41, reverse: 7, accel: 3.9, brake: 8.2, grip: 7.9, steerMax: 0.6, body: [[-1.48, 0.86], [-0.5, 0.93], [0.5, 0.93], [1.5, 0.9]], mass: 2000 },
    paints: [
      p('trang', 'Trắng ngọc trai', 'Pearl white', 0xf0f1ef, 0x17181a, 1000), p('den', 'Đen', 'Black', 0x111214, 0x17181a, 1000), p('bac', 'Bạc', 'Silver', 0xb6babd, 0x17181a, 1000),
      p('dong', 'Đồng', 'Bronze', 0x5e4f43, 0x17181a, 1000), p('do', 'Đỏ đậm', 'Dark red', 0x6e1218, 0x17181a, 1000),
    ],
  },
  huracan: {
    ...listed('huracan'), kind: 'car', power: 640, seats: 2,
    drive: { kind: 'car', wheelbase: 2.62, top: 50, reverse: 8, accel: 9, brake: 12, grip: 12.5, steerMax: 0.56, body: [[-1.42, 0.86], [-0.5, 0.97], [0.45, 0.98], [1.32, 0.92]], mass: 1422 },
    paints: [
      p('borealis', 'Cam Arancio Borealis', 'Arancio Borealis orange', 0xe8560a, 0x17181a, 5200), p('mantis', 'Xanh lá Verde Mantis', 'Verde Mantis green', 0x57b41a, 0x17181a, 5200), p('inti', 'Vàng Giallo Inti', 'Giallo Inti yellow', 0xf2b705, 0x17181a, 5200),
      p('mars', 'Đỏ Rosso Mars', 'Rosso Mars red', 0xb80c12, 0x17181a, 4400), p('lemans', 'Xanh dương Blu Le Mans', 'Blu Le Mans blue', 0x0f3f9c, 0x17181a, 4400), p('monocerus', 'Trắng Bianco Monocerus', 'Bianco Monocerus white', 0xeef0ee, 0x17181a, 3600),
      p('nimbus', 'Xám Grigio Nimbus', 'Grigio Nimbus grey', 0x7d8286, 0x17181a, 3600), p('noctis', 'Đen Nero Noctis', 'Nero Noctis black', 0x0b0c0e, 0x3a3c40, 3600),
    ],
  },
  gt3: {
    ...listed('gt3'), kind: 'car', power: 510, seats: 2,
    drive: { kind: 'car', wheelbase: 2.457, top: 48, reverse: 8, accel: 8.4, brake: 12.6, grip: 13, steerMax: 0.58, body: [[-1.42, 0.84], [-0.5, 0.92], [0.45, 0.94], [1.36, 0.92]], mass: 1435 },
    paints: [
      p('shark', 'Xanh Shark Blue', 'Shark Blue', 0x1779c9, 0x17181a, 4800), p('python', 'Xanh lá Python Green', 'Python Green', 0x2f9a35, 0x17181a, 4800), p('guards', 'Đỏ Guards Red', 'Guards Red', 0xc4161c, 0x8d7a62, 4000), p('gentian', 'Xanh Gentian Blue ánh kim', 'Gentian Blue Metallic', 0x18335f, 0x8d7a62, 4200),
      p('lugano', 'Xanh Lugano Blue', 'Lugano Blue', 0x2f5f86, 0x17181a, 4200), p('gtsilver', 'Bạc GT Silver ánh kim', 'GT Silver Metallic', 0xb1b4b5, 0x17181a, 3400), p('trang', 'Trắng', 'White', 0xeff0ee, 0x8d7a62, 3400), p('den', 'Đen', 'Black', 0x0c0d0e, 0x3a3c40, 3400),
    ],
  },
  ferrari488: {
    ...listed('ferrari488'), kind: 'car', power: 670, seats: 2,
    drive: { kind: 'car', wheelbase: 2.65, top: 51, reverse: 8, accel: 9.2, brake: 12.4, grip: 12.7, steerMax: 0.56, body: [[-1.44, 0.86], [-0.5, 0.95], [0.4, 0.95], [1.26, 0.94]], mass: 1475 },
    paints: [
      p('corsa', 'Đỏ Rosso Corsa', 'Rosso Corsa red', 0xd40000, 0x17181a, 5000), p('modena', 'Vàng Giallo Modena', 'Giallo Modena yellow', 0xf6c700, 0x17181a, 5000), p('blucorsa', 'Xanh dương Blu Corsa', 'Blu Corsa blue', 0x0c3f9c, 0x17181a, 5000),
      p('avus', 'Trắng Bianco Avus', 'Bianco Avus white', 0xf2f2ef, 0x17181a, 4200), p('silverstone', 'Xám Grigio Silverstone', 'Grigio Silverstone grey', 0x56595c, 0x17181a, 4200), p('nero', 'Đen Nero', 'Nero black', 0x0d0d0e, 0x3a3c40, 4200),
    ],
  },
  jesko: {
    ...listed('jesko'), kind: 'car', power: 1600, seats: 2,
    drive: { kind: 'car', wheelbase: 2.7, top: 58, reverse: 8, accel: 10.4, brake: 13.2, grip: 13.8, steerMax: 0.54, body: [[-1.45, 0.87], [-0.5, 0.95], [0.4, 0.95], [1.35, 0.96]], mass: 1420 },
    paints: [
      p('cam', 'Cam ánh ngọc', 'Pearl orange', 0xf06a08, 0x121315, 12000), p('crystal', 'Trắng Crystal White', 'Crystal White', 0xeeeff0, 0x121315, 12000), p('moon', 'Bạc Moon Silver ánh kim', 'Moon Silver Metallic', 0xb4b8bb, 0x121315, 12000),
      p('battle', 'Xám Battle Grey', 'Battle Grey', 0x55595d, 0x121315, 12000), p('knc', 'Carbon trần KNC', 'KNC bare carbon', 0x25262a, 0x1a1b1d, 20000),
    ],
  },
};
export const VEHICLE_IDS = Object.keys(VEHICLES) as VehicleId[];

/** Whatever holds the money and the garage: the game state does. */
export interface Buyer { money: number; garage: GarageState; town: TownSave }
/** `ok`, or why not. */
export type Deal = 'ok' | 'level' | 'money' | 'owned' | 'missing' | 'paint' | 'same';
export interface Spot { x: number; z: number; yaw: number }

/** The player's level it takes to buy one. */
export const needOf = (id: VehicleId): number => rungOf(id)?.need ?? 1;
export const newGarage = (): GarageState => ({ owned: [], out: null });
/** Everybody has this one from the start. It stands in the square near where the player begins, nose to the gap in the bollards and the road. */
export const FIRST = { id: 'bicycle' as VehicleId, paint: 'nau', x: -2.4, z: -82, yaw: -2.69 };
/** Give it to somebody without it, once. It stands `at` this spot if they have nothing else, or waits in the garage. `true` if they got it now. */
export function giveFirst(g: GarageState, at: Spot): boolean {
  if (ownedOf(g, FIRST.id)) return false; const none = !g.owned.length && !g.out;
  g.owned.unshift({ id: FIRST.id, paint: FIRST.paint }); if (none) takeOut(g, FIRST.id, at); return true;
}
export const isVehicle = (id: unknown): id is VehicleId => typeof id === 'string' && Object.hasOwn(VEHICLES, id);
export const groupOf = (id: VehicleId): Group => rungOf(id)?.group ?? VEHICLES[id].kind;
/** The two platforms of the showroom, and which one a vehicle goes on. */
export type Size = 'small' | 'large';
export const sizeOf = (id: VehicleId): Size => (VEHICLES[id].kind === 'bike' ? 'small' : 'large');
/** What the shop has, cheapest first. `built` holds the models that are ready, by id. */
export const onSale = (built: object): VehicleId[] => LADDER.map(q => q.id).filter((id): id is VehicleId => isVehicle(id) && Object.hasOwn(built, id));
export const ownedOf = (g: GarageState, id: VehicleId): Owned | undefined => g.owned.find(o => o.id === id);
export const paintOf = (id: VehicleId, paint: string): Paint | undefined => VEHICLES[id].paints.find(c => c.id === paint) ?? limitedPaint(id, paint);
export const hasPaint = (g: GarageState, id: VehicleId, paint: string): boolean => !!limitedPaint(id, paint) && !!g.paints?.includes(`${id}:${paint}`);
/** What the player can choose from: the maker's colours, and those had for stamps. */
export const paintsFor = (g: GarageState, id: VehicleId): Paint[] => [...VEHICLES[id].paints, ...LIMITED_PAINTS.filter(q => q.vehicle === id && hasPaint(g, id, q.id))];
const mayUse = (g: GarageState, id: VehicleId, paint: string) => paintsFor(g, id).some(c => c.id === paint);

/** What the showroom opens on: the best one there is money for among those the player has the level for, or else the first motorbike of that level to save up for, or else one that is theirs. Never one that is still locked. */
export function opensOn(s: Buyer, ids: VehicleId[]): VehicleId {
  const level = playerLevel(s.town), may = ids.filter(i => needOf(i) <= level), open = may.filter(i => !ownedOf(s.garage, i));
  return open.filter(i => VEHICLES[i].price <= s.money).pop() ?? open.find(i => groupOf(i) !== 'bicycle') ?? open[0] ?? may.pop() ?? ids[0];
}
/** Any colour comes with the vehicle; only painting it again costs extra. */
export function canBuy(s: Buyer, id: VehicleId): Deal { return ownedOf(s.garage, id) ? 'owned' : playerLevel(s.town) < needOf(id) ? 'level' : s.money < VEHICLES[id].price ? 'money' : 'ok'; }
export function buyVehicle(s: Buyer, id: VehicleId, paint: string): Deal {
  if (!mayUse(s.garage, id, paint)) return 'paint';
  const r = canBuy(s, id); if (r !== 'ok') return r;
  s.money -= VEHICLES[id].price; s.garage.owned.push({ id, paint }); givePlate(s.garage, id); return 'ok';
}
/** Every motorbike and car gets one number, once. Returns it, or null for a bicycle. */
export function givePlate(g: GarageState, id: VehicleId): string | null {
  const o = ownedOf(g, id); if (!o || groupOf(id) === 'bicycle') return null;
  return (o.plate ??= drawPlate(g.owned.flatMap(q => q.plate ?? [])));
}
export function canRepaint(s: Buyer, id: VehicleId, paint: string): Deal {
  const o = ownedOf(s.garage, id), c = paintOf(id, paint);
  return !o ? 'missing' : !c || !mayUse(s.garage, id, paint) ? 'paint' : o.paint === paint ? 'same' : s.money < c.price ? 'money' : 'ok';
}
export function repaint(s: Buyer, id: VehicleId, paint: string): Deal {
  const r = canRepaint(s, id, paint); if (r !== 'ok') return r;
  s.money -= paintOf(id, paint)!.price; ownedOf(s.garage, id)!.paint = paint; return 'ok';
}
/** Put an owned vehicle in the world. If another one was out, it goes back to storage. */
export function takeOut(g: GarageState, id: VehicleId, at: Spot): boolean {
  if (!ownedOf(g, id)) return false;
  g.out = { id, x: at.x, z: at.z, yaw: at.yaw }; return true;
}
export function store(g: GarageState): VehicleId | null { const id = g.out?.id ?? null; g.out = null; return id; }

const KEEP = 200, idLike = (v: unknown): v is VehicleId => typeof v === 'string' && /^[a-z][\w-]{0,39}$/i.test(v);
/**
 * Read a saved garage defensively. `ok` says whether a vehicle may stand at a spot; if not, it waits in storage.
 * A vehicle this version does not know stays in the list as it was saved, so that nobody loses it by playing an older copy of the game once.
 */
export function parseGarage(v: unknown, ok: (x: number, z: number) => boolean): GarageState {
  const g = newGarage(); if (!v || typeof v !== 'object') return g;
  const { owned, out, paints } = v as { owned?: unknown; out?: unknown; paints?: unknown };
  if (Array.isArray(paints)) { const had = [...new Set(paints as unknown[])].filter((k): k is string => typeof k === 'string' && LIMITED_PAINTS.some(q => `${q.vehicle}:${q.id}` === k)); if (had.length) g.paints = had; }
  if (Array.isArray(owned)) for (const o of owned as ({ id?: unknown; paint?: unknown; plate?: unknown } | null)[]) {
    if (!o || !idLike(o.id) || ownedOf(g, o.id) || g.owned.length >= KEEP) continue; const paint = typeof o.paint === 'string' ? o.paint.slice(0, 40) : '';
    const mine: Owned = { id: o.id, paint: isVehicle(o.id) && !paintOf(o.id, paint) ? VEHICLES[o.id].paints[0].id : paint }, plate = readPlate(o.plate); if (plate) mine.plate = plate; g.owned.push(mine);
  }
  if (out && typeof out === 'object') { const { id, x, z, yaw } = out as { id?: unknown; x?: unknown; z?: unknown; yaw?: unknown }; if (isVehicle(id) && Number.isFinite(x) && Number.isFinite(z) && ok(x as number, z as number)) takeOut(g, id, { x: x as number, z: z as number, yaw: Number.isFinite(yaw) ? (yaw as number) : 0 }); }
  return g;
}
