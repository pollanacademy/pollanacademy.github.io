import type { GameApi } from '../core/types.ts';
import { BUILDS, coloursFor, itemOf, owns, RACKS, SKINS, tryOn, worn, type Item, type Slot, type Swatch } from '../people/wardrobe.ts';
import type { Look } from '../people/types.ts';
import './look.css';
import './room.css';
import './closet.css';
import { h, replay, svg } from './dom.ts';
import { ICON } from './icons.ts';
import { num, vnd, vndShort } from './strings.ts';
import type { Lang, Strings } from './strings.ts';

type Tab = Slot | 'body';
const css = (c: number) => '#' + c.toString(16).padStart(6, '0');

/** Clothes, hair and build, with the player standing in the free part of the window. What is owned is put on at once; the rest is only tried on until it is bought. */
export class Closet {
  readonly el: HTMLElement; readonly stage: HTMLElement;
  private api: GameApi; private t: Strings; private lang: Lang; private tab: Tab = 'top'; private look!: Required<Omit<Look, 'duty'>>; private turn = 0; private key = ''; private told = '';
  private tabs = {} as Record<Tab, HTMLInputElement>; private bar: HTMLElement; private cards = h('div', { class: 'closet-items', role: 'radiogroup' }); private colours = h('div', { class: 'closet-colours' });
  private purse = h('b'); private note = h('p', { class: 'lot-note', role: 'status' }); private main: HTMLButtonElement; private body: HTMLElement;

  constructor(api: GameApi, t: Strings, lang: Lang) {
    this.api = api; this.t = t; this.lang = lang; const x = t.closet;
    const turnBy = (cls: string, label: string, a: number) => h('button', { class: `lot-turn ${cls}`, type: 'button', 'aria-label': label, onclick: () => { this.turn += a; this.show(); } }, svg(ICON.turn));
    this.stage = h('div', { class: 'lot-stage' }, h('div', { class: 'lot-turns' }, turnBy('l', t.lot.left, -0.6), h('span', {}, x.drag), turnBy('r', t.lot.right, 0.6)));
    let from: number | null = null;
    this.stage.addEventListener('pointerdown', e => { if ((e.target as Element).closest('button')) return; from = e.clientX; this.stage.setPointerCapture(e.pointerId); });
    this.stage.addEventListener('pointermove', e => { if (from === null) return; this.turn += (e.clientX - from) * 0.011; from = e.clientX; this.show(); });
    for (const n of ['pointerup', 'pointercancel'] as const) this.stage.addEventListener(n, () => { from = null; });
    const tab = (id: Tab, name: string) => { const i = h('input', { type: 'radio', name: 'closet-tab', value: id, onchange: () => this.open2(id) }); this.tabs[id] = i; return h('label', {}, i, h('span', {}, name)); };
    this.bar = h('div', { class: 'seg closet-tabs', role: 'radiogroup', 'aria-label': x.kinds }, ...RACKS.filter(r => r.slot !== 'hair').map(r => tab(r.slot, r[lang])), tab('hair', RACKS.find(r => r.slot === 'hair')![lang]), tab('body', x.body));
    this.main = h('button', { class: 'buy lot-main', type: 'button', onclick: () => this.act() }); this.body = h('div', { class: 'lot-body closet-body' }, this.bar, this.cards, this.colours);
    this.el = h('section', { class: 'screen lot closet', hidden: true }, this.stage, h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'closet-h' },
      h('header', {}, h('h2', { id: 'closet-h' }, x.title), h('span', { class: 'shop-purse' }, this.purse), h('button', { class: 'x', type: 'button', 'aria-label': t.close, onclick: () => api.resume() }, svg(ICON.close))),
      this.body, h('footer', {}, this.note, h('div', { class: 'lot-go' }, this.main))));
  }

  open(): void { this.look = { ...this.wardrobe.look }; this.turn = 0; this.key = this.told = ''; this.open2(this.tab); }
  get first(): HTMLElement { return this.tabs[this.tab]; }
  private get wardrobe() { return this.api.state.wardrobe; }
  private show(): void { this.api.showLook(this.look, this.turn); }
  /** What is being tried on without being owned. */
  private get wanted(): { slot: Slot; item: Item } | null { for (const { slot } of RACKS) { const item = worn(this.look, slot); if (!owns(this.wardrobe, slot, item.id) && !(slot === 'bottom' && item.id === 'wide' && this.look.top === 'aodai')) return { slot, item }; } return null; }

  private open2(tab: Tab): void { if (tab !== this.tab) { this.look = { ...this.wardrobe.look }; this.told = ''; } this.tab = tab; this.tabs[tab].checked = true; this.tabs[tab].parentElement!.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }); this.body.scrollTop = 0; this.paint(); }
  private paint(): void {
    const { lang, tab, look, wardrobe: w } = this, x = this.t.closet; this.show();
    if (tab === 'body') {
      this.cards.replaceChildren(...BUILDS.map(b => this.card(b[lang], '', look.build === b.id, () => this.shape(b.id, look.skin), 'closet-build')));
      this.colours.replaceChildren(this.row(x.skin, SKINS, look.skin, hex => this.shape(this.look.build, hex)));
    } else {
      const rack = RACKS.find(r => r.slot === tab)!, now = worn(look, tab);
      this.cards.replaceChildren(...rack.items.map(i => { const own = owns(w, tab, i.id), on = worn(w.look, tab).id === i.id; return this.card(i[lang], own ? on ? x.wearing : i.price ? x.yours : x.free : i.price, now.id === i.id, () => this.pick(tab, i.id), on ? 'on' : ''); }));
      this.colours.replaceChildren(...((all => all.length > 1 ? [this.row(this.t.closet.colour, all, look[rack.tint] as number, hex => this.pick(tab, now.id, hex))] : [])(coloursFor(w, tab, now))), ...(now.trims ? [this.row(x.trim, now.trims, look.trim, hex => this.pick(tab, now.id, undefined, hex))] : []));
    }
    this.refresh(true);
  }
  private card(name: string, note: string | number, on: boolean, pick: () => void, cls = ''): HTMLElement {
    return h('label', { class: `lot-car ${cls}` }, h('input', { type: 'radio', name: 'closet-item', checked: on, onchange: pick }), h('span', { class: 'lot-card' }, h('span', {}, h('b', {}, name), note === '' ? null : h('span', { class: `lot-tagline${typeof note === 'string' ? ' mine' : ''}` }, ...(typeof note === 'number' ? [vndShort(this.lang, note)] : [note])))));
  }
  private row(label: string, list: Swatch[], at: number, pick: (hex: number) => void): HTMLElement {
    const name = h('b', {}, list.find(c => c.hex === at)?.[this.lang] ?? '');
    return h('div', { class: 'lot-paint' }, h('p', {}, label, ' ', name), h('div', { class: 'swatches', role: 'radiogroup', 'aria-label': label }, ...list.map(c => h('label', { title: c[this.lang] }, h('input', { type: 'radio', name: `closet-${label}`, 'aria-label': c[this.lang], checked: c.hex === at, onchange: () => pick(c.hex) }), h('span', { style: `--c:${css(c.hex)};--a:${css(c.hex)}` })))));
  }
  /** Keep the keyboard on the same choice after the lists are drawn again. */
  private again(run: () => void): void {
    const a = document.activeElement as HTMLInputElement | null, group = a?.name, box = this.cards.scrollTop, side = this.cards.scrollLeft; run(); this.cards.scrollTop = box; this.cards.scrollLeft = side;
    if (group && !document.contains(a)) this.el.querySelector<HTMLInputElement>(`input[name="${CSS.escape(group)}"]:checked`)?.focus({ preventScroll: true });
  }
  private pick(slot: Slot, id: string, colour?: number, trim?: number): void {
    this.told = ''; if (owns(this.wardrobe, slot, id)) { this.api.wearItem(slot, id, colour, trim); this.look = { ...this.wardrobe.look }; }
    else this.look = tryOn(this.look, slot, id, colour, trim);
    this.again(() => this.paint());
  }
  private shape(build: Look['build'], skin: number): void { this.api.setBody(build, skin); this.look = { ...this.wardrobe.look }; this.again(() => this.paint()); }

  refresh(force = false): void {
    const s = this.api.state, { lang, t } = this, x = t.closet, want = this.wanted, money = Math.floor(s.money), key = `${money}|${want?.slot}${want?.item.id}|${this.told}`; if (!force && key === this.key) return; this.key = key;
    this.purse.textContent = vnd(lang, money); const shop = !want || this.api.atClothes(), can = shop && (!want || s.money >= want.item.price);
    this.main.className = `buy lot-main${can ? ' can' : ''}`; this.main.setAttribute('aria-disabled', String(!can));
    this.main.replaceChildren(...(want ? [x.buy, h('span', { class: 'sum' }, vnd(lang, want.item.price))] : [t.resume]));
    this.note.textContent = !shop ? (lang === 'vi' ? 'Muốn mua thì ghé Nắng Boutique, Đồ Biển hoặc Tiệm May Lụa' : 'Sold at Nắng Boutique, Đồ Biển and Tiệm May Lụa') : want ? can ? x.trying(want.item[lang]) : `${t.missing(vnd(lang, Math.max(1, Math.ceil(want.item.price - s.money))))}. ${x.earn}` : this.told || x.hint; this.note.classList.toggle('warn', !can);
  }
  private act(): void {
    const want = this.wanted; if (!want) return this.api.resume(); const l = this.look, r = RACKS.find(q => q.slot === want.slot)!;
    if (!this.api.buyItem(want.slot, want.item.id)) return; this.api.wearItem(want.slot, want.item.id, itemOf(want.slot, want.item.id)!.colours.length ? l[r.tint] as number : undefined, want.item.trims ? l.trim : undefined);
    this.look = { ...this.wardrobe.look }; this.told = this.t.closet.bought(want.item[this.lang]); this.paint(); replay(this.cards.querySelector<HTMLElement>('.lot-car.on') ?? this.cards, 'won');
  }
  update(_dt: number): void { this.refresh(); }
  denied(): void { replay(this.main, 'shake'); replay(this.note, 'shake'); }
}
