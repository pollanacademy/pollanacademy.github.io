/** What can be worn, what it costs, and what the player owns. Pure rules, no graphics. */
import { CHOICES, COLOURS, DEFAULT_LOOK, fits, parseLook, type Tint } from './look.ts';
import type { Look } from './types.ts';
import { colourKey, LIMITED_COLOURS, limitedFor } from './limited.ts';
export type Slot = 'hair' | 'top' | 'bottom' | 'shoes' | 'hat' | 'glasses' | 'bag' | 'neck' | 'mask';
export interface Swatch { vi: string; en: string; hex: number }
/** Every colour in `colours` comes with it, and so does every one in `trims` for the second colour. */
export interface Item { id: string; vi: string; en: string; price: number; colours: Swatch[]; trims?: Swatch[] }
export interface Rack { slot: Slot; vi: string; en: string; /** the field of the look its colour goes into */ tint: Tint; items: Item[] }
/** `owned` holds what was bought, as 'slot:id', and colours had for stamps, as 'slot:id:colour'; free things are never listed. */
export interface WardrobeState { owned: string[]; look: Required<Omit<Look, 'duty'>> }

const c = (vi: string, en: string, hex: number): Swatch => ({ vi, en, hex }), i = (id: string, vi: string, en: string, price: number, colours: Swatch[], trims?: Swatch[]): Item => ({ id, vi, en, price, colours, trims });
const CREAM = c('Trắng kem', 'Cream', 0xe9e4d8), WHITE = c('Trắng', 'White', 0xf1efe9), INK = c('Đen than', 'Charcoal', 0x2b2d31), NAVY = c('Xanh đậm', 'Navy', 0x2c3a52), SEA = c('Xanh biển', 'Sea blue', 0x3d6f8f), SKY = c('Xanh trời', 'Sky blue', 0xa9c6d6), MOSS = c('Xanh rêu', 'Moss', 0x5b6b4a), LEAF = c('Xanh lá', 'Leaf green', 0x4f8a62), BRICK = c('Đỏ gạch', 'Brick red', 0xb8483a), SUN = c('Vàng nắng', 'Sun yellow', 0xe0a33a), ROSE = c('Hồng đất', 'Dusty rose', 0xc98a94), PLUM = c('Tím mận', 'Plum', 0x6f4a68), SAND = c('Vàng cát', 'Sand', 0xc3a67c), TAN = c('Nâu da bò', 'Tan leather', 0x9a6238), BROWN = c('Nâu gỗ', 'Wood brown', 0x5f4030), GOLD = c('Vàng ánh kim', 'Gold', 0xd9a441), JADE = c('Xanh ngọc', 'Jade', 0x2f7f78), TEAK = c('Đồi mồi', 'Tortoiseshell', 0x5a3a24), AUBERGINE = c('Tím cà', 'Aubergine', 0x6b4a6e), EARTH = c('Nâu đất', 'Earth brown', 0x5c4a3a), SILK = c('Đen lụa', 'Black silk', 0x1c1b1e), RUBBER = c('Đen', 'Black', 0x26282a);
/** House sets: the colour brings its print along (look.ts). */
const PRINTED = [c('Hồng bông nhí', 'Raspberry, small blossoms', 0xb7476b), c('Xanh chấm bi', 'Blue, dots', 0x3f6f9c), c('Xanh lá cây', 'Green, leaves', 0x2f7a5f), c('Xanh kẻ sọc', 'Blue stripes', 0x7d9cb8), c('Tím bông lớn', 'Violet, large blossoms', 0x6a4585), c('Vàng bông lớn', 'Yellow, large blossoms', 0xe5a94a), c('Be kẻ sọc', 'Beige stripes', 0xb9b2a4)];
export const HAIR_COLOURS: Swatch[] = [c('Đen', 'Black', 0x1d1613), c('Đen tuyền', 'Jet black', 0x120f0e), c('Nâu đen', 'Dark brown', 0x2b1d15), c('Nâu hạt dẻ', 'Chestnut', 0x4a2c1a), c('Nâu mật ong', 'Honey brown', 0x7a4d28), c('Muối tiêu', 'Salt and pepper', 0x8d8983)];
export const SKINS: Swatch[] = [c('Sáng', 'Light', 0xe8bd98), c('Sáng ấm', 'Light warm', 0xdcab82), c('Mật ong', 'Honey', 0xd9a47c), c('Rám nắng', 'Sun-tanned', 0xc98f66), c('Bánh mật', 'Bronze', 0xb67c55), c('Nâu', 'Brown', 0x8f5d3f)];
export const BUILDS: { id: Look['build']; vi: string; en: string }[] = [{ id: 'a', vi: 'Dáng vai rộng', en: 'Broad shoulders' }, { id: 'b', vi: 'Dáng mảnh', en: 'Slender' }];

/**
 * Prices as in a shop here, in units of 500 ₫: a cap 200.000, a polo shirt 350.000, leather boots 1,6 million, an ao dai 1,5. The starting clothes are free.
 * A house set, an ao ba ba and the ao dai for men are sold with their trousers (`SETS`).
 * The first item of each rack is what the player starts in.
 */
export const RACKS: Rack[] = [
  { slot: 'hair', vi: 'Kiểu tóc', en: 'Hair', tint: 'hairColor', items: [
    i('short', 'Tóc ngắn', 'Short crop', 0, HAIR_COLOURS), i('bob', 'Tóc bob', 'Bob', 0, HAIR_COLOURS), i('long', 'Tóc dài', 'Long', 0, HAIR_COLOURS), i('curly', 'Tóc xoăn', 'Curly', 0, HAIR_COLOURS),
    i('bun', 'Búi tóc', 'Bun', 300, HAIR_COLOURS), i('ponytail', 'Đuôi ngựa thấp', 'Low ponytail', 300, HAIR_COLOURS), i('curtain', 'Mái rẽ giữa', 'Curtain fringe', 500, HAIR_COLOURS), i('braid', 'Tóc tết', 'Braid', 500, HAIR_COLOURS), i('crew', 'Đầu đinh', 'Crew cut', 200, HAIR_COLOURS),
  ] },
  { slot: 'top', vi: 'Áo', en: 'Tops', tint: 'topColor', items: [
    i('tee', 'Áo thun', 'T-shirt', 0, [CREAM, INK, BRICK, SEA, SUN, LEAF, ROSE, SKY]), i('shirt', 'Áo sơ mi', 'Shirt', 0, [WHITE, SKY, NAVY, SAND, ROSE, MOSS]),
    i('polo', 'Áo polo', 'Polo shirt', 700, [NAVY, WHITE, JADE, BRICK, SUN, INK], [CREAM, NAVY, GOLD]), i('hoodie', 'Áo hoodie', 'Hoodie', 1000, [MOSS, INK, SAND, PLUM, SEA, CREAM]),
    i('linen', 'Sơ mi linen xắn tay', 'Linen shirt, sleeves rolled', 1200, [c('Trắng ngà', 'Ivory', 0xece3cf), c('Xanh xô thơm', 'Sage', 0xb3c0a8), c('Xanh sương', 'Mist blue', 0x9fb4c0), c('Đất nung', 'Terracotta', 0xb9714f)]),
    i('jersey', 'Áo bóng đá', 'Football jersey', 900, [BRICK, SEA, SUN, LEAF, WHITE, PLUM], [WHITE, INK, SUN, NAVY]),
    i('aodai', 'Áo dài', 'Áo dài', 3000, [c('Trắng ngà', 'Ivory', 0xf1ebdf), c('Đỏ son', 'Lacquer red', 0xb02a34), c('Xanh thiên thanh', 'Celeste', 0x9fc4d4), JADE, c('Hồng sen', 'Lotus pink', 0xe0a9b6), c('Tím Huế', 'Huế violet', 0x6c4a8c)], [GOLD, c('Trắng ngà', 'Ivory', 0xf0ead8), c('Hồng sen', 'Lotus pink', 0xd9788f), c('Trắng trơn', 'Plain white', 0xf1ebdf), JADE]),
    i('baba', 'Áo bà ba, kèm quần lụa', 'Áo bà ba with silk trousers', 900, [AUBERGINE, EARTH, SILK, c('Xanh lam', 'Indigo blue', 0x3a5a7c), JADE, c('Hồng phấn', 'Powder pink', 0xd7a0aa), c('Trắng ngà', 'Ivory', 0xeee7d8)]), i('dobo', 'Đồ bộ (áo và quần)', 'Đồ bộ, a matching house set', 500, PRINTED),
    i('office', 'Sơ mi ngắn tay', 'Short-sleeved shirt', 400, [WHITE, SKY, c('Xanh nhạt', 'Pale blue', 0xc4d3de), SAND, NAVY]), i('star', 'Áo thun đỏ sao vàng', 'Red shirt with a yellow star', 300, [c('Đỏ cờ', 'Flag red', 0xc9202a)]),
    i('nguthan', 'Áo ngũ thân, kèm quần trắng', 'Áo ngũ thân for men, with white trousers', 3000, [c('Xanh lam', 'Indigo blue', 0x1f3a5c), c('Đen the', 'Black gauze', 0x1f1f24), c('Đỏ son', 'Lacquer red', 0x8e2430), c('Xanh rêu', 'Moss', 0x37513f), c('Vàng nghệ', 'Turmeric', 0xb98324)]),
    i('dirtycoins', 'Áo thun DirtyCoins', 'DirtyCoins tee', 850, [INK, CREAM, PLUM, MOSS]), i('levents', 'Áo thun Levents', 'Levents tee', 900, [INK, CREAM, ROSE, SKY]), i('champion', 'Áo thun Champion', 'Champion tee', 1600, [WHITE, SAND, SKY, INK]),
    i('supreme', 'Áo thun Supreme', 'Supreme tee', 7000, [WHITE, INK, SEA]), i('offwhite', 'Áo thun Off-White', 'Off-White tee', 16000, [INK, WHITE, NAVY]),
    i('sunjacket', 'Áo khoác chống nắng', 'Sun jacket with hood', 500, [c('Hồng bông nhí', 'Pink, small blossoms', 0xe7b9c1), c('Xanh chấm bi', 'Navy, dots', 0x3b3f63), c('Xanh mát', 'Pale green, leaves', 0xc9d8c4), INK, SKY]),
  ] },
  { slot: 'bottom', vi: 'Quần và váy', en: 'Trousers and skirts', tint: 'bottomColor', items: [
    i('jeans', 'Quần jean', 'Jeans', 0, [c('Chàm xám', 'Grey indigo', 0x42464e), c('Chàm đậm', 'Dark indigo', 0x2b313d), c('Xanh bạc', 'Faded blue', 0x66717e), c('Đen', 'Black', 0x26282c)]), i('shorts', 'Quần short', 'Shorts', 0, [SAND, NAVY, MOSS, INK, BRICK]),
    i('skirt', 'Chân váy', 'Skirt', 600, [NAVY, ROSE, SAND, MOSS, BRICK, CREAM]), i('chinos', 'Quần kaki', 'Chinos', 900, [SAND, NAVY, MOSS, BROWN, INK]), i('wide', 'Quần linen ống rộng', 'Wide linen trousers', 1100, [c('Trắng ngà', 'Ivory', 0xf0ebe0), c('Cát nhạt', 'Pale sand', 0xd2bf9f), INK, MOSS, c('Đất nung', 'Terracotta', 0xa8644a)]),
    i('slacks', 'Quần tây', 'Pressed trousers', 700, [NAVY, INK, c('Xám tro', 'Ash grey', 0x5e6166), BROWN]), i('silk', 'Quần lụa', 'Silk trousers', 400, [SILK, c('Trắng ngà', 'Ivory', 0xeee7d8), EARTH]), i('bo', 'Quần đồ bộ, kèm áo', 'Trousers of a house set, with the blouse', 500, PRINTED),
  ] },
  { slot: 'shoes', vi: 'Giày dép', en: 'Shoes', tint: 'shoeColor', items: [i('sneakers', 'Giày thể thao', 'Sneakers', 0, [WHITE, INK, BRICK, SEA, SUN]), i('sandals', 'Xăng đan', 'Sandals', 0, [BROWN, INK, TAN, CREAM]), i('boots', 'Giày bốt da', 'Leather boots', 3200, [TAN, BROWN, INK, c('Da lộn cát', 'Sand suede', 0xb89467)]),
    i('flipflops', 'Dép lào', 'Flip-flops', 120, [c('Xanh dương', 'Blue', 0x3a6fa8), RUBBER, BRICK, LEAF, SUN]), i('honeycomb', 'Dép tổ ong', 'Honeycomb sandals', 160, [c('Trắng ngà', 'Ivory', 0xe8dfc4), c('Nâu sữa', 'Milk brown', 0xa98766)]), i('rainboots', 'Ủng cao su', 'Rubber boots', 240, [c('Xanh ủng', 'Boot green', 0x2f3f30), RUBBER, SUN])] },
  { slot: 'hat', vi: 'Mũ nón', en: 'Hats', tint: 'hatColor', items: [i('none', 'Không đội', 'No hat', 0, []), i('nonla', 'Nón lá', 'Nón lá', 120, [c('Lá tự nhiên', 'Palm leaf', 0xd8c08c)]), i('cap', 'Mũ lưỡi trai', 'Cap', 400, [NAVY, BRICK, CREAM, INK, MOSS, SUN]), i('bucket', 'Mũ tai bèo', 'Bucket hat', 440, [SAND, MOSS, INK, CREAM, SEA]), i('helmet', 'Mũ bảo hiểm nửa đầu', 'Half helmet', 400, [BRICK, WHITE, INK, SEA, SUN, ROSE]), i('khandong', 'Khăn đóng', 'Khăn đóng turban', 300, [c('Xanh lam', 'Indigo blue', 0x1f3a5c), c('Đen the', 'Black gauze', 0x1f1f24), c('Vàng nghệ', 'Turmeric', 0xb98324)])] },
  { slot: 'glasses', vi: 'Kính', en: 'Glasses', tint: 'glassesColor', items: [i('none', 'Không đeo', 'No glasses', 0, []), i('round', 'Kính gọng tròn', 'Round glasses', 700, [GOLD, c('Đen', 'Black', 0x1b1a1a), TEAK]), i('square', 'Kính gọng vuông', 'Square glasses', 700, [c('Đen', 'Black', 0x1b1a1a), TEAK, NAVY]), i('sun', 'Kính mát', 'Sunglasses', 1800, [c('Đen', 'Black', 0x1b1a1a), TEAK, CREAM])] },
  { slot: 'bag', vi: 'Ba lô', en: 'Bags', tint: 'bagColor', items: [i('none', 'Không đeo', 'No bag', 0, []), i('backpack', 'Ba lô nhỏ', 'Small backpack', 1300, [MOSS, NAVY, TAN, INK, SUN])] },
  { slot: 'neck', vi: 'Khăn', en: 'Scarves', tint: 'neckColor', items: [i('none', 'Không quàng', 'No scarf', 0, []), i('khanran', 'Khăn rằn', 'Khăn rằn, checked scarf', 120, [c('Đen trắng', 'Black and white', 0x24262b), c('Nâu trắng', 'Brown and white', 0x6e4530), c('Đỏ trắng', 'Red and white', 0x9a2f35), c('Xanh trắng', 'Blue and white', 0x2f5078)]), i('redscarf', 'Khăn quàng đỏ', 'Red school scarf', 40, [c('Đỏ', 'Red', 0xc8202c)])] },
  { slot: 'mask', vi: 'Khẩu trang', en: 'Masks', tint: 'maskColor', items: [i('none', 'Không đeo', 'No mask', 0, []), i('cloth', 'Khẩu trang vải', 'Cloth mask', 40, [c('Xanh nhạt', 'Pale blue', 0x8fb3c9), INK, WHITE, c('Hồng nhạt', 'Pale pink', 0xdfb0b8)])] },
];
const RACK = Object.fromEntries(RACKS.map(r => [r.slot, r])) as Record<Slot, Rack>;

/** What is sold together, and put on together. */
export const SETS: Partial<Record<string, [Slot, string]>> = { 'top:dobo': ['bottom', 'bo'], 'bottom:bo': ['top', 'dobo'], 'top:baba': ['bottom', 'silk'], 'top:nguthan': ['bottom', 'wide'] };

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
export function buy(s: Dresser, slot: Slot, id: string): Deal { const r = canBuy(s, slot, id); if (r !== 'ok') return r; s.money -= itemOf(slot, id)!.price; s.wardrobe.owned.push(`${slot}:${id}`); complete(s.wardrobe); return 'ok'; }
/** The other half of every set one has. */
function complete(w: WardrobeState) { for (const k of [...w.owned]) { const o = SETS[k]; if (o && !owns(w, ...o)) w.owned.push(o.join(':')); } }

/** The look with one thing changed, for the mirror: also for things that are not bought yet. A thing that does not come in the colour one has gets its first colour. */
export function tryOn(l: Look, slot: Slot, id: string, colour?: number, trim?: number): Required<Omit<Look, 'duty'>> {
  const x = itemOf(slot, id), o = { ...DEFAULT_LOOK, ...l }; if (!x) return o; const k = RACK[slot].tint, was = worn(o, slot).id === id;
  Object.assign(o, { [slot]: id }); const has = (list: Swatch[], hex: number) => list.some(q => q.hex === hex);
  const all = [...x.colours, ...limitedFor(slot, id)]; if (x.colours.length) o[k] = colour !== undefined && has(all, colour) ? colour : was || has(x.colours, o[k]) ? o[k] : x.colours[0].hex;
  if (x.trims) o.trim = trim !== undefined && has(x.trims, trim) ? trim : has(x.trims, o.trim) ? o.trim : (x.trims.find(q => q.hex !== o.topColor) ?? x.trims[0]).hex;
  const pair = slot === 'top' && !was ? SETS['top:' + id] : undefined; if (pair) { const q = itemOf(...pair)!; o.bottom = pair[1] as Look['bottom']; if (!q.colours.some(e => e.hex === o.bottomColor)) o.bottomColor = q.colours[0].hex; }
  if (o.top === 'dobo' && o.bottom === 'bo') { if (slot === 'bottom') o.topColor = o.bottomColor; else o.bottomColor = o.topColor; } // one cloth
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
  complete(w); w.look = parseLook(look); for (const { slot, items } of RACKS) if (!owns(w, slot, w.look[slot]) && !(slot === 'bottom' && w.look.bottom === 'wide' && w.look.top === 'aodai' && owns(w, 'top', 'aodai'))) w.look = tryOn(w.look, slot, items[0].id);
  return w;
}
