/** The small pictures of the vehicles in the row at the foot of the shop, all on one sheet, so that they are there at once. The game draws them itself: node dev/pictures.mjs <url> after a vehicle was added or changed. */
import type { VehicleId } from '../vehicles/types.ts';

export const COLS = 5;
export const SHEET: readonly VehicleId[] = ['bicycle', 'wavealpha110', 'sirius', 'janus', 'vision110', 'lead125', 'vario125', 'grande', 'winnerr', 'exciter155', 'vario160', 'airblade160', 'sh160i', 'vios', 'ranger', 'fortuner', 'gt3', 'huracan', 'ferrari488', 'jesko'];
/** Where one is on it, in the measure of a CSS background. */
export function onSheet(id: VehicleId): { size: string; at: string } | null {
  const i = SHEET.indexOf(id), rows = Math.ceil(SHEET.length / COLS); if (i < 0) return null; const part = (k: number, n: number) => (n > 1 ? `${((k / (n - 1)) * 100).toFixed(3)}%` : '0%');
  return { size: `${COLS * 100}% ${rows * 100}%`, at: `${part(i % COLS, COLS)} ${part(Math.floor(i / COLS), rows)}` };
}
