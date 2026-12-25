/** Colours no shop sells: they are had for stamps (core/book.ts). Names and shades are this town's own, not a maker's. */
import type { Paint } from './garage.ts';
import type { VehicleId } from './types.ts';
export interface LimitedPaint extends Paint { vehicle: VehicleId; stamps: number }
/** Painting it on again later costs what the workshop always asks for that vehicle. */
const p = (vehicle: VehicleId, id: string, vi: string, en: string, body: number, accent: number, stamps: number, price: number): LimitedPaint => ({ vehicle, id: `tem-${id}`, vi, en, body, accent, stamps, price });
export const LIMITED_PAINTS: readonly LimitedPaint[] = [
  p('wavealpha110', 'dua', 'Xanh lá dừa', 'Coconut green', 0x3f7f4f, 0xa6aaaf, 30, 640),
  p('sirius', 'nang', 'Vàng nắng sớm', 'Morning sun yellow', 0xe2a51e, 0x17181a, 35, 640),
  p('vision110', 'hoagiay', 'Hồng hoa giấy', 'Bougainvillea pink', 0xb8336f, 0x2a2c2f, 40, 1040),
  p('vario160', 'hoanghon', 'Cam hoàng hôn', 'Sunset orange', 0xd9591f, 0x1a1b1e, 45, 1680),
  p('exciter155', 'tim', 'Tím chiều vịnh', 'Bay dusk violet', 0x4c2c86, 0x1a1b1e, 60, 1360),
  p('gt3', 'ngoc', 'Xanh ngọc Bến Nắng', 'Bến Nắng jade', 0x1f8f86, 0x17181a, 150, 19200),
  p('huracan', 'san', 'Hồng san hô', 'Coral pink', 0xe0586a, 0x17181a, 180, 20800),
  p('ferrari488', 'dem', 'Xanh đêm rằm', 'Full moon blue', 0x17264f, 0x17181a, 180, 20000),
];
export const limitedPaint = (vehicle: string, id: string) => LIMITED_PAINTS.find(q => q.vehicle === vehicle && q.id === id);
