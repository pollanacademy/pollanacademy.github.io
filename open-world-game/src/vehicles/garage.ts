/** What can be bought, and what the player owns. Pure rules, no graphics. */
import type { VehicleId } from './types.ts';
export interface Paint { id: string; vi: string; en: string; body: number; accent: number; price: number }
export interface DriveSpec {
  kind: 'bike' | 'car'; wheelbase: number; /** m/s */ top: number; reverse: number; /** m/s2 from standstill, braking, sideways grip */ accel: number; brake: number; grip: number; /** radians */ steerMax: number;
  /** Collision circles along the middle line: [z, radius]. */ body: [number, number][]; mass: number;
}
export interface Vehicle { id: VehicleId; kind: 'bike' | 'car'; name: string; price: number; paints: Paint[]; drive: DriveSpec; /** for the shop card */ power: number; seats: number }
export interface Owned { id: VehicleId; paint: string }
/** `out` is the one vehicle standing in the world; everything else is in storage. */
export interface GarageState { owned: Owned[]; out: { id: VehicleId; x: number; z: number; yaw: number } | null }

const p = (id: string, vi: string, en: string, body: number, accent: number, price: number): Paint => ({ id, vi, en, body, accent, price });
/**
 * Prices follow what the town pays. Measured over 3000 parcels and 20000 casts: parcels bring 123 coins a minute at an easy pace and
 * 183 at a run, fishing about 166. So 5800 coins is 32 to 47 minutes from an empty purse, and 120000 is 11 to 16 hours on foot.
 */
export const VEHICLES: Record<VehicleId, Vehicle> = {
  vario160: {
    id: 'vario160', kind: 'bike', name: 'Honda Vario 160', price: 5800, power: 15, seats: 2,
    drive: { kind: 'bike', wheelbase: 1.278, top: 30, reverse: 1.6, accel: 3.6, brake: 7.5, grip: 8.5, steerMax: 0.62, body: [[-0.66, 0.3], [0, 0.35], [0.62, 0.3]], mass: 117 },
    paints: [
      p('do', 'Đỏ đen bạc', 'Red, black and silver', 0xb3121c, 0x1a1b1e, 260), p('xanh', 'Xanh đen bạc', 'Blue, black and silver', 0x163a78, 0x1a1b1e, 260), p('den', 'Đen bạc', 'Black and silver', 0x141518, 0x8f949a, 220),
      p('xam', 'Xám đen nhám', 'Matte grey and black', 0x5a5e62, 0x17181a, 340), p('trang', 'Trắng nhám', 'Matte white', 0xe6e4dd, 0x1a1b1e, 340), p('xanhreu', 'Xanh rêu nhám', 'Matte moss green', 0x46523c, 0x17181a, 420),
    ],
  },
  huracan: {
    id: 'huracan', kind: 'car', name: 'Lamborghini Huracán', price: 120000, power: 640, seats: 2,
    drive: { kind: 'car', wheelbase: 2.62, top: 50, reverse: 8, accel: 9, brake: 12, grip: 12.5, steerMax: 0.56, body: [[-1.42, 0.86], [-0.5, 0.97], [0.45, 0.98], [1.32, 0.92]], mass: 1422 },
    paints: [
      p('borealis', 'Cam Arancio Borealis', 'Arancio Borealis orange', 0xe8560a, 0x17181a, 5200), p('mantis', 'Xanh lá Verde Mantis', 'Verde Mantis green', 0x57b41a, 0x17181a, 5200), p('inti', 'Vàng Giallo Inti', 'Giallo Inti yellow', 0xf2b705, 0x17181a, 5200),
      p('mars', 'Đỏ Rosso Mars', 'Rosso Mars red', 0xb80c12, 0x17181a, 4400), p('lemans', 'Xanh dương Blu Le Mans', 'Blu Le Mans blue', 0x0f3f9c, 0x17181a, 4400), p('monocerus', 'Trắng Bianco Monocerus', 'Bianco Monocerus white', 0xeef0ee, 0x17181a, 3600),
      p('nimbus', 'Xám Grigio Nimbus', 'Grigio Nimbus grey', 0x7d8286, 0x17181a, 3600), p('noctis', 'Đen Nero Noctis', 'Nero Noctis black', 0x0b0c0e, 0x3a3c40, 3600),
    ],
  },
};
export const VEHICLE_IDS = Object.keys(VEHICLES) as VehicleId[];

/** Whatever holds the money and the garage: the game state does. */
export interface Buyer { money: number; garage: GarageState }
/** `ok`, or why not. */
export type Deal = 'ok' | 'money' | 'owned' | 'missing' | 'paint' | 'same';
export interface Spot { x: number; z: number; yaw: number }

export const newGarage = (): GarageState => ({ owned: [], out: null });
export const isVehicle = (id: unknown): id is VehicleId => typeof id === 'string' && Object.hasOwn(VEHICLES, id);
export const ownedOf = (g: GarageState, id: VehicleId): Owned | undefined => g.owned.find(o => o.id === id);
export const paintOf = (id: VehicleId, paint: string): Paint | undefined => VEHICLES[id].paints.find(c => c.id === paint);

/** Any colour comes with the vehicle; only painting it again costs extra. */
export function canBuy(s: Buyer, id: VehicleId): Deal { return ownedOf(s.garage, id) ? 'owned' : s.money < VEHICLES[id].price ? 'money' : 'ok'; }
export function buyVehicle(s: Buyer, id: VehicleId, paint: string): Deal {
  if (!paintOf(id, paint)) return 'paint';
  const r = canBuy(s, id); if (r !== 'ok') return r;
  s.money -= VEHICLES[id].price; s.garage.owned.push({ id, paint }); return 'ok';
}
export function canRepaint(s: Buyer, id: VehicleId, paint: string): Deal {
  const o = ownedOf(s.garage, id), c = paintOf(id, paint);
  return !o ? 'missing' : !c ? 'paint' : o.paint === paint ? 'same' : s.money < c.price ? 'money' : 'ok';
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

/** Read a saved garage defensively. `ok` says whether a vehicle may stand at a spot; if not, it waits in storage. */
export function parseGarage(v: unknown, ok: (x: number, z: number) => boolean): GarageState {
  const g = newGarage(); if (!v || typeof v !== 'object') return g;
  const { owned, out } = v as { owned?: unknown; out?: unknown };
  if (Array.isArray(owned)) for (const o of owned as ({ id?: unknown; paint?: unknown } | null)[]) if (o && isVehicle(o.id) && !ownedOf(g, o.id)) g.owned.push({ id: o.id, paint: typeof o.paint === 'string' && paintOf(o.id, o.paint) ? o.paint : VEHICLES[o.id].paints[0].id });
  if (out && typeof out === 'object') { const { id, x, z, yaw } = out as { id?: unknown; x?: unknown; z?: unknown; yaw?: unknown }; if (isVehicle(id) && Number.isFinite(x) && Number.isFinite(z) && ok(x as number, z as number)) takeOut(g, id, { x: x as number, z: z as number, yaw: Number.isFinite(yaw) ? (yaw as number) : 0 }); }
  return g;
}
