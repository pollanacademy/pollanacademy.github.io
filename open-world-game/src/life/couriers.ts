/** The delivery services of Pollan World. All names, colours and slogans are our own: nothing here is a real company. No graphics. */
export interface Firm { name: string; sub: string; /** the box and the jacket */ body: number; dark: number; ink: string; small: string; /** hot food in one box, or parcels stacked behind the rider */ load: 'meal' | 'parcels' }
export const FIRMS = {
  canh: { name: 'CÁNH CỤT', sub: 'giao tận nhà', body: 0x0f9a8d, dark: 0x0c7d73, ink: '#ffffff', small: '#ffe27a', load: 'meal' },
  le: { name: 'LẸ LẸ', sub: 'đồ ăn · xe ôm', body: 0x2a9d46, dark: 0x1f7a35, ink: '#ffffff', small: '#e2f7c8', load: 'meal' },
  cam: { name: 'CHỢ CAM', sub: 'mua là giao', body: 0xe8622a, dark: 0xb94a1c, ink: '#ffffff', small: '#ffe9c2', load: 'parcels' },
  ong: { name: 'ONG VÀNG', sub: 'giao đồ ăn', body: 0xf2b91d, dark: 0xc08f0f, ink: '#2b2418', small: '#5a4310', load: 'meal' },
  hoatoc: { name: 'HỎA TỐC', sub: 'chuyển phát nhanh', body: 0xc9302c, dark: 0x9a211f, ink: '#ffffff', small: '#ffd9a8', load: 'parcels' },
} as const satisfies Record<string, Firm>;
export type FirmId = keyof typeof FIRMS;
export const FIRM_IDS = Object.keys(FIRMS) as FirmId[];
export const css = (c: number) => `#${c.toString(16).padStart(6, '0')}`;
