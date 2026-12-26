/** The gear counters: what is needed before fishing, before passengers and for far parcels. Looks like the other shop. */
import { COUNTERS, GEAR, LEFT, counterOf, isFull, type CounterId, type GearId } from '../core/gear.ts';
import type { GameApi } from '../core/types.ts';
import { h, replay, svg } from './dom.ts';
import { ICON } from './icons.ts';
import { num, vnd, type Lang, type Strings } from './strings.ts';

const vi = {
  open: 'Ghé quầy', left: (n: string) => `Còn ${n} lần câu`, meals: (n: string) => `Còn ${n} phần ăn`, have: 'Đã có', full: 'Đầy túi', go: (g: string) => `Mua ${g}`, at: (sum: string, shop: string) => `${sum}, bán ở ${shop}`, need: (g: string) => `Cần ${g}`,
  light: 'Gói nhẹ, gần đây. Mua thùng giao hàng để nhận thêm gói xa',
  it: { rod: ['cần câu tre', 'Có cần mới câu cá ở cầu tàu được. Mua một lần, xài hoài.'], bait: ['hộp mồi', 'Mỗi hộp đủ 10 lần quăng câu.'], helmet: ['mũ bảo hiểm cho khách', 'Khách ngồi sau phải có mũ mới chạy xe ôm được.'], box: ['thùng giao hàng', 'Gắn lên xe để nhận thêm gói đi xa, tiền công cao hơn.'],
    carbon: ['cần câu carbon', 'Nhẹ, nhạy, có máy quay. Cá cắn câu nhanh hơn.'], net: ['vợt vớt cá', 'Cá khó sổng hơn: có gấp đôi thời gian để kéo.'], petfood: ['thức ăn chó mèo', 'Mỗi túi đủ 5 lần cho chó mèo trong phố ăn.'], snorkel: ['kính lặn và ống thở', 'Để lặn xem san hô, cá và nhặt vỏ ốc. Mua một lần, xài hoài.'] } as Record<GearId, [string, string]>,
};
const en: typeof vi = {
  open: 'Visit the counter', left: n => `${n} casts left`, meals: n => `${n} meals left`, have: 'Got it', full: 'Bag is full', go: g => `Buy a ${g}`, at: (sum, shop) => `${sum}, sold at ${shop}`, need: g => `You need a ${g}`,
  light: 'Light ones, close by. Buy a delivery box for far ones too',
  it: { rod: ['bamboo rod', 'You need one to fish from the pier. Buy it once, keep it for good.'], bait: ['box of bait', 'One box is enough for 10 casts.'], helmet: ['passenger helmet', 'Whoever sits behind you needs one before you can take passengers.'], box: ['delivery box', 'Goes on your bike, so you can take far parcels that pay more.'],
    carbon: ['carbon rod', 'Light and lively, with a reel. Fish bite sooner.'], net: ['landing net', 'Fish get away less: twice the time to pull.'], petfood: ['bag of pet food', 'One bag feeds the cats and dogs in town 5 times.'], snorkel: ['mask and snorkel', 'Dive to see corals and fish and to pick up shells. Buy it once, keep it for good.'] },
};
export const GEAR_WORDS: Record<Lang, typeof vi> = { vi, en };
const upper = (s: string) => s[0].toUpperCase() + s.slice(1);
export const gearName = (g: GearId, l: Lang) => upper(GEAR_WORDS[l].it[g][0]);
export const counterName = (c: CounterId, l: Lang) => counterOf(c).name[l === 'en' ? 1 : 0];
/** "150.000 đ, bán ở Đồ Câu Cầu Tàu" */
export const gearAt = (g: GearId, c: CounterId, l: Lang) => GEAR_WORDS[l].at(vnd(l, GEAR[g].price), counterName(c, l));

const O = 'stroke="#2a2a1c" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"', s = (d: string) => `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">${d}</svg>`;
const ART: Record<GearId, string> = {
  rod: s(`<g ${O}><path d="M7 42 36 6" fill="none" stroke="#2a2a1c" stroke-width="4.6"/><path d="M7 42 36 6" fill="none" stroke="#cfa458" stroke-width="2.4"/><path d="M7 42l7-8.700" stroke="#7a4f2f" stroke-width="4.200"/><path d="M36 6c5 8 5 16 4 23" fill="none" stroke-width="1.100"/><path d="M36.500 32a3.700 3.700 0 0 1 7.400 0Z" fill="#d9402f"/><path d="M36.500 32a3.700 3.700 0 0 0 7.400 0Z" fill="#fff6df"/></g>`),
  bait: s(`<g ${O}><path d="M7 20h34l-3 20H10Z" fill="#3f8f5a"/><path d="M5 14h38v7H5Z" fill="#fff6df"/><path d="M17 32c2.500-5 5 4 7.500-1s5 3 6.500-1" fill="none" stroke="#f3b7a0" stroke-width="3"/></g>`),
  helmet: s(`<g ${O}><path d="M7 29C6 15 14 8 24 8s18 7 17 20l-7 1.500Z" fill="#c9503a"/><path d="M33 29.500 46 31c-1 2.500-6 3-13 2Z" fill="#8f3324"/><path d="M12 17c3-4 7-5.500 11-5.500" fill="none" stroke="#f3b7a0" stroke-width="2.200"/><path d="M12 30c2 8 7 11 12 11s7-5 7-11" fill="none"/></g>`),
  carbon: s(`<g ${O}><path d="M6 43 38 5" fill="none" stroke="#2a2a1c" stroke-width="4"/><path d="M6 43 38 5" fill="none" stroke="#4a5a68" stroke-width="1.900"/><path d="M6 43l8-9.500" stroke="#26282b" stroke-width="5"/><circle cx="19" cy="33.500" r="5" fill="#2f7fa6"/><circle cx="19" cy="33.500" r="1.600" fill="#fff6df"/><path d="M23.500 36l4 2.500" stroke-width="2.200"/><path d="M38 5c4 8 4 17 3 26" fill="none" stroke-width="1.100"/><path d="M41 31c.5 4-4 5-4.500 1.500" fill="none"/></g>`),
  net: s(`<g ${O}><path d="M6 43 21 27" stroke="#2a2a1c" stroke-width="5"/><path d="M6 43 21 27" stroke="#cfa458" stroke-width="2.600"/><path d="M20 27C17 14 26 6 35 7s10 10 4 16-13 7-19 4Z" fill="#dfeff0"/><path d="M24 12c6 1 13 7 15 12M31 7.500c4 3 9 8 10.500 9M20 19c5 1 11 5 13 8M35 7c-6 3-13 11-14.500 19M41 13c-6 2-13 8-15 14" fill="none" stroke-width=".900"/></g>`),
  petfood: s(`<g ${O}><path d="M11 9h26l2 32H9Z" fill="#e9843a"/><path d="M11 9h26l.5 6h-27Z" fill="#fff6df"/><circle cx="24" cy="31" r="5" fill="#fff6df"/><circle cx="16.500" cy="25.500" r="2.300" fill="#fff6df"/><circle cx="21.500" cy="22" r="2.300" fill="#fff6df"/><circle cx="27" cy="22" r="2.300" fill="#fff6df"/><circle cx="31.500" cy="25.500" r="2.300" fill="#fff6df"/></g>`),
  snorkel: s(`<g ${O}><path d="M41 5v22c0 9-5 14-14 14" fill="none" stroke="#2a2a1c" stroke-width="6"/><path d="M41 9v18c0 9-5 14-14 14" fill="none" stroke="#2f7fa6" stroke-width="3.400"/><path d="M41 5v6" stroke="#f26a1c" stroke-width="4.600"/><path d="M6 14h26c3 0 4 2 4 5v5c0 5-3 8-8 8h-2c-3 0-4-5-7-5s-4 5-7 5h-2c-5 0-8-3-8-8v-5c0-3 1-5 4-5Z" fill="#f2b21c"/><path d="M8 18h22c1.500 0 2 1 2 2.500v2.500c0 3-2 5-5 5-3 0-4-5-8-5s-5 5-8 5c-3 0-5-2-5-5v-2.500C6 19 6.500 18 8 18Z" fill="#bfe6ee"/><path d="M10 21l5 0" stroke="#fff" stroke-width="2"/></g>`),
  box: s(`<g ${O}><path d="M7 16h34v23H7Z" fill="#2f7fa6"/><path d="M5 10h38v7H5Z" fill="#35566f"/><path d="M20 17h8v7h-8Z" fill="#e9b24a"/><path d="M12 31h11M12 35h7" stroke="#fff6df"/><path d="M12 39v3M36 39v3" stroke-width="3"/></g>`),
};

export class GearShop {
  readonly body = h('div', { class: 'gear-body' }, h('ul', { class: 'ups' }));
  private api: GameApi; private t: Strings; private lang: Lang; private at: CounterId = COUNTERS[0].id; private rows = new Map<GearId, HTMLElement>(); private key = ''; private asked: GearId | null = null;
  constructor(api: GameApi, t: Strings, lang: Lang) { this.api = api; this.t = t; this.lang = lang; }
  get title() { return counterName(this.at, this.lang); }
  open(at: CounterId): void {
    this.at = at; this.key = ''; this.rows.clear(); const w = GEAR_WORDS[this.lang];
    this.body.firstElementChild!.replaceChildren(...counterOf(at).sells.map(g => {
      const li = h('li', { class: 'up' }, svg(ART[g], 'up-art'), h('div', { class: 'up-main' }, h('h3', {}, gearName(g, this.lang)), h('p', { class: 'up-desc' }, w.it[g][1])), h('p', { class: 'up-val' }), h('button', { class: 'buy', type: 'button', id: `gear-${g}`, onclick: () => this.buy(g) }), h('p', { class: 'up-note' }));
      this.rows.set(g, li); return li;
    })); this.refresh();
  }
  private buy(g: GearId): void { this.asked = g; if (this.api.buyGear(g)) { this.refresh(); replay(this.rows.get(g)!, 'bought'); } }
  denied(): void { const b = this.asked && this.rows.get(this.asked)?.querySelector<HTMLElement>('.buy'); if (b) replay(b, 'shake'); }
  refresh(): void {
    const { money, gear } = this.api.state, { t, lang } = this, w = GEAR_WORDS[lang], key = `${Math.floor(money)}|${gear.own}|${gear.bait}|${gear.food}`; if (key === this.key) return; this.key = key;
    for (const [g, li] of this.rows) {
      const price = GEAR[g].price, full = isFull(gear, g), kept = LEFT[g], done = full || gear.own.includes(g), can = !done && money >= price, b = li.querySelector<HTMLElement>('.buy')!, lack = t.missing(vnd(lang, Math.ceil(price - money)));
      li.querySelector('.up-val')!.textContent = kept === 'bait' ? w.left(num(lang, gear.bait)) : kept ? w.meals(num(lang, gear.food)) : '';
      b.classList.toggle('can', can); b.classList.toggle('max', done); b.setAttribute('aria-disabled', String(!can)); b.setAttribute('aria-label', `${gearName(g, lang)}: ${done ? (full ? w.full : w.have) : vnd(lang, price)}${done || can ? '' : `. ${lack}`}`);
      if (done) b.replaceChildren(svg(ICON.check), full ? w.full : w.have); else b.replaceChildren(h('span', {}, vnd(lang, price)));
      li.querySelector('.up-note')!.replaceChildren(...(done || can ? [] : [h('span', { class: 'n-lack' }, lack)]));
    }
  }
}
