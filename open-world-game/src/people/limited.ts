/** Colours no shop sells, for clothes: they are had for stamps (core/book.ts). */
import type { Slot, Swatch } from './wardrobe.ts';
export interface LimitedColour extends Swatch { slot: Slot; item: string; id: string; stamps: number }
const c = (slot: Slot, item: string, id: string, vi: string, en: string, hex: number, stamps: number): LimitedColour => ({ slot, item, id, vi, en, hex, stamps });
export const LIMITED_COLOURS: readonly LimitedColour[] = [
  c('top', 'tee', 'hoanghon', 'Cam hoàng hôn', 'Sunset orange', 0xe07a45, 15), c('hat', 'cap', 'saobien', 'Vàng sao biển', 'Starfish gold', 0xd98e2b, 20), c('hat', 'nonla', 'sen', 'Lá sen non', 'Young lotus leaf', 0x9fb27a, 25),
  c('top', 'hoodie', 'san', 'Hồng san hô', 'Coral pink', 0xd9707a, 25), c('bag', 'backpack', 'hoagiay', 'Hồng hoa giấy', 'Bougainvillea pink', 0xb8437a, 25), c('shoes', 'boots', 'man', 'Đỏ mận chín', 'Ripe plum red', 0x6b2632, 30),
  c('top', 'aodai', 'yen', 'Vàng hoàng yến', 'Canary yellow', 0xe8c24a, 60),
];
/** Kept among the clothes one owns, as 'slot:item:colour'. */
export const colourKey = (q: LimitedColour) => `${q.slot}:${q.item}:${q.id}`;
export const limitedFor = (slot: string, item: string) => LIMITED_COLOURS.filter(q => q.slot === slot && q.item === item);
