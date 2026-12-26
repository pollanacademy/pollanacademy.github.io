/** The shop under the shop house: what it earns while its owner plays, and what makes it better. Rules only, no drawing. */
export interface Upgrade { id: 'counter' | 'tables' | 'sign'; vi: string; en: string; price: number; /** units a minute it adds */ adds: number; /** where in the café one decides on it, in the room's own measure */ at: { x: number; z: number } }
export const UPGRADES: readonly Upgrade[] = [
  { id: 'counter', vi: 'Quầy kính và máy pha', en: 'Glass counter and coffee machine', price: 60000, adds: 6, at: { x: -1.75, z: -2.5 } },
  { id: 'tables', vi: 'Thêm bàn ghế', en: 'More tables and chairs', price: 90000, adds: 6, at: { x: 0.05, z: -5.4 } },
  { id: 'sign', vi: 'Bảng hiệu đèn', en: 'Lit sign', price: 120000, adds: 6, at: { x: 2.3, z: -4.5 } },
];
export interface ShopSave { /** waiting at the till */ till: number; fit: string[] }
/** Where the till is reached. */
export const TILL = { x: -0.05, z: -2.5, r: 0.7 };
/** Units a minute with nothing added, and the minutes after which the till is full. */
export const BASE = 12, FULL = 60;
export const newShop = (): ShopSave => ({ till: 0, fit: [] });
export const has = (s: ShopSave, id: Upgrade['id']) => s.fit.includes(id);
export const rateOf = (s: ShopSave) => UPGRADES.reduce((a, u) => a + (has(s, u.id) ? u.adds : 0), BASE);
export const limitOf = (s: ShopSave) => rateOf(s) * FULL;
/** `dt` seconds of play. Nothing else fills the till: no clock is read, so a closed game earns nothing. */
export function earn(s: ShopSave, dt: number) { if (dt > 0 && dt < 5) s.till = Math.min(Math.max(s.till, limitOf(s)), s.till + (rateOf(s) * dt) / 60); }
/** Empties the till into the purse and says how much it was. Parts of a unit stay. */
export function collect(o: { money: number; totalEarned: number }, s: ShopSave): number { const n = Math.floor(s.till); if (n > 0) { s.till -= n; o.money += n; o.totalEarned += n; } return Math.max(0, n); }
export function canUpgrade(o: { money: number }, s: ShopSave, id: string): 'ok' | 'money' | 'owned' | 'missing' { const u = UPGRADES.find(q => q.id === id); return !u ? 'missing' : has(s, u.id) ? 'owned' : o.money < u.price ? 'money' : 'ok'; }
export function upgrade(o: { money: number }, s: ShopSave, id: string) { const r = canUpgrade(o, s, id); if (r === 'ok') { o.money -= UPGRADES.find(q => q.id === id)!.price; s.fit.push(id); } return r; }
export function parseShop(v: unknown): ShopSave {
  const s = newShop(), { till, fit } = (v && typeof v === 'object' ? v : {}) as { till?: unknown; fit?: unknown };
  if (Array.isArray(fit)) for (const id of fit) if (typeof id === 'string' && /^[a-z0-9-]{1,24}$/.test(id) && !s.fit.includes(id) && s.fit.length < 12) s.fit.push(id);
  if (typeof till === 'number' && till > 0) s.till = Math.min(till, limitOf(s)); return s;
}
