/** What can be worn, what it costs, and what the player owns. Pure rules, no graphics. */
import { CHOICES, COLOURS, DEFAULT_LOOK, fits, parseLook, type Tint } from './look.ts';
import type { Look } from './types.ts';
import { colourKey, LIMITED_COLOURS, limitedFor } from './limited.ts';
export type Slot = 'hair' | 'top' | 'bottom' | 'shoes' | 'hat' | 'glasses' | 'bag';
export interface Swatch { vi: string; en: string; hex: number }
/** Every colour in `colours` comes with it, and so does every one in `trims` for the second colour. */
export interface Item { id: string; vi: string; en: string; price: number; colours: Swatch[]; trims?: Swatch[] }
export interface Rack { slot: Slot; vi: string; en: string; /** the field of the look its colour goes into */ tint: Tint; items: Item[] }
/** `owned` holds what was bought, as 'slot:id', and colours had for stamps, as 'slot:id:colour'; free things are never listed. */
export interface WardrobeState { owned: string[]; look: Required<Look> }

const c = (vi: string, en: string, hex: number): Swatch => ({ vi, en, hex }), i = (id: string, vi: string, en: string, price: number, colours: Swatch[], trims?: Swatch[]): Item => ({ id, vi, en, price: price * 3, colours, trims });
const CREAM = c('Trắng kem', 'Cream', 0xe9e4d8), WHITE = c('Trắng', 'White', 0xf1efe9), INK = c('Đen than', 'Charcoal', 0x2b2d31), NAVY = c('Xanh đậm', 'Navy', 0x2c3a52), SEA = c('Xanh biển', 'Sea blue', 0x3d6f8f), SKY = c('Xanh trời', 'Sky blue', 0xa9c6d6), MOSS = c('Xanh rêu', 'Moss', 0x5b6b4a), LEAF = c('Xanh lá', 'Leaf green', 0x4f8a62), BRICK = c('Đỏ gạch', 'Brick red', 0xb8483a), SUN = c('Vàng nắng', 'Sun yellow', 0xe0a33a), ROSE = c('Hồng đất', 'Dusty rose', 0xc98a94), PLUM = c('Tím mận', 'Plum', 0x6f4a68), SAND = c('Vàng cát', 'Sand', 0xc3a67c), TAN = c('Nâu da bò', 'Tan leather', 0x9a6238), BROWN = c('Nâu gỗ', 'Wood brown', 0x5f4030), GOLD = c('Vàng ánh kim', 'Gold', 0xd9a441), JADE = c('Xanh ngọc', 'Jade', 0x2f7f78), TEAK = c('Đồi mồi', 'Tortoiseshell', 0x5a3a24);
export const HAIR_COLOURS: Swatch[] = [c('Đen', 'Black', 0x1d1613), c('Đen tuyền', 'Jet black', 0x120f0e), c('Nâu đen', 'Dark brown', 0x2b1d15), c('Nâu hạt dẻ', 'Chestnut', 0x4a2c1a), c('Nâu mật ong', 'Honey brown', 0x7a4d28), c('Muối tiêu', 'Salt and pepper', 0x8d8983)];
export const SKINS: Swatch[] = [c('Sáng', 'Light', 0xe8bd98), c('Sáng ấm', 'Light warm', 0xdcab82), c('Mật ong', 'Honey', 0xd9a47c), c('Rám nắng', 'Sun-tanned', 0xc98f66), c('Bánh mật', 'Bronze', 0xb67c55), c('Nâu', 'Brown', 0x8f5d3f)];
export const BUILDS: { id: Look['build']; vi: string; en: string }[] = [{ id: 'a', vi: 'Dáng vai rộng', en: 'Broad shoulders' }, { id: 'b', vi: 'Dáng mảnh', en: 'Slender' }];

/**
 * Prices follow what the town pays, about 120 to 180 coins a minute (see vehicles/garage.ts): a cap is two minutes, an ao dai over half an hour, a little less than the scooter.
 * The first item of each rack is what the player starts in.
 */
export const RACKS: Rack[] = [
  { slot: 'hair', vi: 'Kiểu tóc', en: 'Hair', tint: 'hairColor', items: [
    i('short', 'Tóc ngắn', 'Short crop', 0, HAIR_COLOURS), i('bob', 'Tóc bob', 'Bob', 0, HAIR_COLOURS), i('long', 'Tóc dài', 'Long', 0, HAIR_COLOURS), i('curly', 'Tóc xoăn', 'Curly', 0, HAIR_COLOURS),
    i('bun', 'Búi tóc', 'Bun', 150, HAIR_COLOURS), i('ponytail', 'Đuôi ngựa thấp', 'Low ponytail', 150, HAIR_COLOURS), i('curtain', 'Mái rẽ giữa', 'Curtain fringe', 300, HAIR_COLOURS), i('braid', 'Tóc tết', 'Braid', 300, HAIR_COLOURS),
  ] },
  { slot: 'top', vi: 'Áo', en: 'Tops', tint: 'topColor', items: [
    i('tee', 'Áo thun', 'T-shirt', 0, [CREAM, INK, BRICK, SEA, SUN, LEAF, ROSE, SKY]), i('shirt', 'Áo sơ mi', 'Shirt', 0, [WHITE, SKY, NAVY, SAND, ROSE, MOSS]),
    i('polo', 'Áo polo', 'Polo shirt', 450, [NAVY, WHITE, JADE, BRICK, SUN, INK], [CREAM, NAVY, GOLD]), i('hoodie', 'Áo hoodie', 'Hoodie', 800, [MOSS, INK, SAND, PLUM, SEA, CREAM]),
    i('linen', 'Sơ mi linen xắn tay', 'Linen shirt, sleeves rolled', 1200, [c('Trắng ngà', 'Ivory', 0xece3cf), c('Xanh xô thơm', 'Sage', 0xb3c0a8), c('Xanh sương', 'Mist blue', 0x9fb4c0), c('Đất nung', 'Terracotta', 0xb9714f)]),
    i('jersey', 'Áo bóng đá', 'Football jersey', 1600, [BRICK, SEA, SUN, LEAF, WHITE, PLUM], [WHITE, INK, SUN, NAVY]),
    i('aodai', 'Áo dài', 'Áo dài', 5200, [c('Trắng ngà', 'Ivory', 0xf1ebdf), c('Đỏ son', 'Lacquer red', 0xb02a34), c('Xanh thiên thanh', 'Celeste', 0x9fc4d4), JADE, c('Hồng sen', 'Lotus pink', 0xe0a9b6), c('Tím Huế', 'Huế violet', 0x6c4a8c)], [GOLD, c('Trắng ngà', 'Ivory', 0xf0ead8), c('Hồng sen', 'Lotus pink', 0xd9788f), JADE]),
  ] },
  { slot: 'bottom', vi: 'Quần và váy', en: 'Trousers and skirts', tint: 'bottomColor', items: [
    i('jeans', 'Quần jean', 'Jeans', 0, [c('Chàm xám', 'Grey indigo', 0x42464e), c('Chàm đậm', 'Dark indigo', 0x2b313d), c('Xanh bạc', 'Faded blue', 0x66717e), c('Đen', 'Black', 0x26282c)]), i('shorts', 'Quần short', 'Shorts', 0, [SAND, NAVY, MOSS, INK, BRICK]),
    i('skirt', 'Chân váy', 'Skirt', 250, [NAVY, ROSE, SAND, MOSS, BRICK, CREAM]), i('chinos', 'Quần kaki', 'Chinos', 500, [SAND, NAVY, MOSS, BROWN, INK]), i('wide', 'Quần linen ống rộng', 'Wide linen trousers', 900, [c('Trắng ngà', 'Ivory', 0xf0ebe0), c('Cát nhạt', 'Pale sand', 0xd2bf9f), INK, MOSS, c('Đất nung', 'Terracotta', 0xa8644a)]),
  ] },
  { slot: 'shoes', vi: 'Giày dép', en: 'Shoes', tint: 'shoeColor', items: [i('sneakers', 'Giày thể thao', 'Sneakers', 0, [WHITE, INK, BRICK, SEA, SUN]), i('sandals', 'Xăng đan', 'Sandals', 0, [BROWN, INK, TAN, CREAM]), i('boots', 'Giày bốt da', 'Leather boots', 2800, [TAN, BROWN, INK, c('Da lộn cát', 'Sand suede', 0xb89467)])] },
  { slot: 'hat', vi: 'Mũ nón', en: 'Hats', tint: 'hatColor', items: [i('none', 'Không đội', 'No hat', 0, []), i('nonla', 'Nón lá', 'Nón lá', 200, [c('Lá tự nhiên', 'Palm leaf', 0xd8c08c)]), i('cap', 'Mũ lưỡi trai', 'Cap', 300, [NAVY, BRICK, CREAM, INK, MOSS, SUN]), i('bucket', 'Mũ tai bèo', 'Bucket hat', 450, [SAND, MOSS, INK, CREAM, SEA])] },
  { slot: 'glasses', vi: 'Kính', en: 'Glasses', tint: 'glassesColor', items: [i('none', 'Không đeo', 'No glasses', 0, []), i('round', 'Kính gọng tròn', 'Round glasses', 350, [GOLD, c('Đen', 'Black', 0x1b1a1a), TEAK]), i('square', 'Kính gọng vuông', 'Square glasses', 350, [c('Đen', 'Black', 0x1b1a1a), TEAK, NAVY]), i('sun', 'Kính mát', 'Sunglasses', 1500, [c('Đen', 'Black', 0x1b1a1a), TEAK, CREAM])] },
  { slot: 'bag', vi: 'Ba lô', en: 'Bags', tint: 'bagColor', items: [i('none', 'Không đeo', 'No bag', 0, []), i('backpack', 'Ba lô nhỏ', 'Small backpack', 1800, [MOSS, NAVY, TAN, INK, SUN])] },
];
const RACK = Object.fromEntries(RACKS.map(r => [r.slot, r])) as Record<Slot, Rack>;

/** Whatever holds the money and the clothes: the game state does. */
export interface Dresser { money: number; wardrobe: WardrobeState }
/** `ok`, or why not. `colour`: that thing does not come in it. */
export type Deal = 'ok' | 'money' | 'owned' | 'missing' | 'colour' | 'same';

export const newWardrobe = (): WardrobeState => ({ owned: [], look: { ...DEFAULT_LOOK } });
export const isSlot = (s: unknown): s is Slot => typeof s === 'string' && Object.hasOwn(RACK, s);
export const rackOf = (slot: Slot): Rack => RACK[slot];
export const itemOf = (slot: Slot, id: string): Item | undefined => RACK[slot].items.find(x => x.id === id);
export const worn = (l: Look, slot: Slot): Item => itemOf(slot, l[slot] ?? 'none')!;
export const owns = (w: WardrobeState, slot: Slot, id: string): boolean => { const x = itemOf(slot, id); return !!x && (x.price === 0 || w.owned.includes(`${slot}:${id}`)); };

/** What it comes in for this player: the shop's colours, and those had for stamps. */
export const coloursFor = (w: WardrobeState, slot: Slot, x: Item): Swatch[] => [...x.colours, ...limitedFor(slot, x.id).filter(q => w.owned.includes(colourKey(q)))];

export function canBuy(s: Dresser, slot: Slot, id: string): Deal { const x = itemOf(slot, id); return !x ? 'missing' : owns(s.wardrobe, slot, id) ? 'owned' : s.money < x.price ? 'money' : 'ok'; }
/** Pays and puts it in the wardrobe; `wear` puts it on. */
export function buy(s: Dresser, slot: Slot, id: string): Deal { const r = canBuy(s, slot, id); if (r !== 'ok') return r; s.money -= itemOf(slot, id)!.price; s.wardrobe.owned.push(`${slot}:${id}`); return 'ok'; }

/** The look with one thing changed, for the mirror: also for things that are not bought yet. A thing that does not come in the colour one has gets its first colour. */
export function tryOn(l: Look, slot: Slot, id: string, colour?: number, trim?: number): Required<Look> {
  const x = itemOf(slot, id), o = { ...DEFAULT_LOOK, ...l }; if (!x) return o; const k = RACK[slot].tint, was = worn(o, slot).id === id;
  Object.assign(o, { [slot]: id }); const has = (list: Swatch[], hex: number) => list.some(q => q.hex === hex);
  const all = [...x.colours, ...limitedFor(slot, id)]; if (x.colours.length) o[k] = colour !== undefined && has(all, colour) ? colour : was || has(x.colours, o[k]) ? o[k] : x.colours[0].hex;
  if (x.trims) o.trim = trim !== undefined && has(x.trims, trim) ? trim : has(x.trims, o.trim) ? o.trim : (x.trims.find(q => q.hex !== o.topColor) ?? x.trims[0]).hex;
  if (!fits(o)) { if (slot === 'top') { o.bottom = 'wide'; o.bottomColor = itemOf('bottom', 'wide')!.colours[0].hex; } else { o.top = 'shirt'; o.topColor = itemOf('top', 'shirt')!.colours[0].hex; } }
  return o;
}
/** Put on something owned, in one of its colours. An ao dai brings plain wide trousers along if shorts or a skirt are worn; changing into those takes it off. */
export function wear(w: WardrobeState, slot: Slot, id: string, colour?: number, trim?: number): Deal {
  const x = itemOf(slot, id); if (!x || !owns(w, slot, id)) return 'missing';
  if (colour !== undefined && !coloursFor(w, slot, x).some(q => q.hex === colour) || trim !== undefined && !x.trims?.some(q => q.hex === trim)) return 'colour';
  let o = tryOn(w.look, slot, id, colour, trim); if (o.bottom === 'wide' && o.top !== 'aodai' && !owns(w, 'bottom', 'wide')) o = tryOn(o, 'bottom', 'jeans'); // they belong to the ao dai
  if (o[slot] === w.look[slot] && COLOURS.every(k => o[k] === w.look[k])) return 'same'; w.look = o; return 'ok';
}
/** Build and skin are free. */
export function body(w: WardrobeState, build: Look['build'], skin: number): Deal { if (!CHOICES.build.includes(build) || !SKINS.some(q => q.hex === skin)) return 'colour'; if (w.look.build === build && w.look.skin === skin) return 'same'; w.look = { ...w.look, build, skin }; return 'ok'; }

/** Read a saved wardrobe defensively. Nobody wears what they do not own; the trousers that came with an ao dai are the exception. */
export function parseWardrobe(v: unknown): WardrobeState {
  const w = newWardrobe(); if (!v || typeof v !== 'object') return w; const { owned, look } = v as { owned?: unknown; look?: unknown };
  if (Array.isArray(owned)) for (const k of owned as unknown[]) { if (typeof k !== 'string') continue; const [slot, id, rest] = k.split(':'); if (LIMITED_COLOURS.some(q => colourKey(q) === k) && !w.owned.includes(k)) w.owned.push(k); else if (rest === undefined && isSlot(slot) && itemOf(slot, id)?.price && !w.owned.includes(k)) w.owned.push(k); }
  w.look = parseLook(look); for (const { slot, items } of RACKS) if (!owns(w, slot, w.look[slot]) && !(slot === 'bottom' && w.look.bottom === 'wide' && w.look.top === 'aodai' && owns(w, 'top', 'aodai'))) w.look = tryOn(w.look, slot, items[0].id);
  return w;
}
