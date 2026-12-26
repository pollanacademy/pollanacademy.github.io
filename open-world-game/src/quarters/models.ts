/** Everything the quarters draw themselves, and who stands behind it. */
import type { Model, Spot } from '../city/library.ts';
import { seller, type Seller } from '../life/sellers.ts';
import { WEST, gate } from './pieces.ts';
import { NORTH } from './northpieces.ts';
import { PORT } from './portpieces.ts';
import { SOUTH } from './southpieces.ts';
import { GATES as NAM } from './south.ts';
import { GATES } from './west.ts';

export const MODELS: Record<string, Model> = { ...WEST, ...NORTH, ...SOUTH, ...PORT, ...Object.fromEntries([...GATES, ...NAM].map(([id, a, b]) => [id, gate(a, b)])) };
/** Who sells there. */
export function sells(o: Spot): Seller[] {
  if (o.id.startsWith('sạp')) return [seller(o.x, o.z, o.rot, 0.2, -1.2, o.id === 'sạp 0' ? 'fruit' : undefined)];
  if (/^chốt (gác|cảng)/.test(o.id)) return [{ ...seller(o.x, o.z, o.rot, 0, 0.1), role: 'clerk' }];
  if (/^xe (hủ|cơm|bánh)/.test(o.id)) return [seller(o.x, o.z, o.rot, 0.1, -0.72, o.id.startsWith('xe hủ') ? 'noodles' : o.id.startsWith('xe bánh mì') ? 'banhmi' : undefined)];
  if (o.id.startsWith('quầy tính tiền')) return [{ ...seller(o.x, o.z, o.rot, -0.72, -0.5, undefined, Math.PI / 2), role: 'clerk' }];
  if (o.id.startsWith('quầy ')) return [seller(o.x, o.z, o.rot, 0, -1, o.id === 'quầy trái cây' ? 'fruit' : undefined)]; return [];
}
