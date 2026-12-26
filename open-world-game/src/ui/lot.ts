import type { GameApi } from '../core/types.ts';
import { playerLevel } from '../core/levels.ts';
import { READY } from '../vehicles/catalog.ts';
import { canBuy, needOf, canRepaint, GROUPS, groupOf, onSale, ownedOf, paintOf, paintsFor, VEHICLES, type Group, type Paint } from '../vehicles/garage.ts';
import type { VehicleId } from '../vehicles/types.ts';
import { h, reducedMotion, replay, svg } from './dom.ts';
import { ICON } from './icons.ts';
import { num } from './strings.ts';
import type { Lang, Strings } from './strings.ts';
import { PlateMachine } from './spin.ts';

const css = (c: number) => '#' + c.toString(16).padStart(6, '0');
export const kmh = (v: number) => Math.round(v * 3.6);

/** The dealer and the garage: a panel at the side, and the live vehicle in the part of the window left free. */
export class Lot {
  readonly el: HTMLElement;
  readonly stage: HTMLElement;
  private api: GameApi; private t: Strings; private lang: Lang; private kind: 'dealer' | 'garage';
  private id: VehicleId = 'vario160'; private paint = ''; private turn = 0; private touched = false; private key = ''; private fresh = -1e4; private told = '';
  private cars = {} as Record<VehicleId, { label: HTMLElement; input: HTMLInputElement; note: HTMLElement }>;
  private ids = onSale(READY); private fast = Math.max(...this.ids.map(i => VEHICLES[i].drive.top)); private strong = Math.max(...this.ids.map(i => VEHICLES[i].power));
  private group: Group | null = null; private tabs = {} as Record<Group, { label: HTMLElement; input: HTMLInputElement }>; private bar: HTMLElement; private list = h('div', { class: 'lot-cars', role: 'radiogroup' }); private last: Partial<Record<Group, VehicleId>> = {}; private seek = true;
  private purse = h('b'); private stats = h('dl', { class: 'lot-stats' }); private paintName = h('b'); private swatches = h('div', { class: 'swatches', role: 'radiogroup' });
  private note = h('p', { class: 'lot-note', role: 'status' }); private main: HTMLButtonElement; private side: HTMLButtonElement; private body: HTMLElement; private empty: HTMLElement; private foot: HTMLElement; private machine: PlateMachine;

  constructor(api: GameApi, t: Strings, lang: Lang, kind: 'dealer' | 'garage') {
    this.api = api; this.t = t; this.lang = lang; this.kind = kind; const shop = kind === 'dealer', x = t.lot;
    const turnBy = (cls: string, label: string, a: number) => h('button', { class: `lot-turn ${cls}`, type: 'button', 'aria-label': label, onclick: () => { this.touched = true; this.turn += a; this.show(); } }, svg(ICON.turn));
    this.stage = h('div', { class: 'lot-stage' }, h('div', { class: 'lot-turns' }, turnBy('l', x.left, -0.5), h('span', {}, x.drag), turnBy('r', x.right, 0.5)));
    let from: number | null = null;
    this.stage.addEventListener('pointerdown', e => { if ((e.target as Element).closest('button')) return; from = e.clientX; this.touched = true; this.stage.setPointerCapture(e.pointerId); });
    this.stage.addEventListener('pointermove', e => { if (from === null) return; this.turn += (e.clientX - from) * 0.009; from = e.clientX; this.show(); });
    for (const n of ['pointerup', 'pointercancel'] as const) this.stage.addEventListener(n, () => { from = null; });
    for (const id of this.ids) {
      const v = VEHICLES[id], input = h('input', { type: 'radio', name: `lot-${kind}`, value: id, onchange: () => this.pick(id) }), note = h('span', { class: 'lot-tagline' });
      this.cars[id] = { label: h('label', { class: 'lot-car' }, input, h('span', { class: 'lot-card' }, svg(ICON[groupOf(id)], 'ico kind'), h('span', {}, h('b', {}, v.name), note))), input, note };
    }
    this.bar = h('div', { class: 'seg lot-tabs', role: 'radiogroup', 'aria-label': x.kinds }, ...GROUPS.map(g => { const input = h('input', { type: 'radio', name: `kind-${kind}`, value: g, onchange: () => this.pick(this.last[g] ?? this.shelf(g)[0]) }), label = h('label', {}, input, h('span', {}, x.kind[g])); this.tabs[g] = { label, input }; return label; }));
    this.list.setAttribute('aria-label', x.vehicles); this.list.addEventListener('scroll', () => this.fade()); new ResizeObserver(() => { this.seek = true; }).observe(this.list);
    this.main = h('button', { class: 'buy lot-main', type: 'button', onclick: () => this.act() }); this.side = h('button', { class: 'buy lot-side', type: 'button', onclick: () => this.spray() });
    this.swatches.setAttribute('aria-label', x.colour);
    this.empty = h('div', { class: 'lot-empty', hidden: true }, svg(ICON.garage, 'ico'), h('p', {}, x.none), h('button', { class: 'btn', type: 'button', onclick: () => api.resume() }, t.resume));
    this.body = h('div', { class: 'lot-body' }, this.bar, this.list, shop ? this.stats : null, h('div', { class: 'lot-paint' }, h('p', {}, x.colour, ' ', this.paintName), this.swatches));
    this.foot = h('footer', {}, this.note, h('div', { class: 'lot-go' }, shop ? null : this.side, this.main));
    this.el = h('section', { class: `screen lot ${kind}`, hidden: true }, this.stage,
      h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': `${kind}-h` },
        h('header', {}, h('h2', { id: `${kind}-h` }, shop ? x.dealer : x.garage), h('span', { class: 'shop-purse' }, svg(ICON.coin, 'ico coin'), this.purse), h('button', { class: 'x', type: 'button', 'aria-label': t.close, onclick: () => api.resume() }, svg(ICON.close))),
        this.body, this.empty, this.foot));
    this.machine = new PlateMachine(t, (s, n) => api.sound(s, n)); this.el.append(this.machine.el);
  }

  open(): void {
    const { money, garage: g } = this.api.state, mine = this.ids.filter(i => ownedOf(g, i)), rest = this.ids.filter(i => !ownedOf(g, i));
    // the best one there is money for, or else the first motorbike to save up for
    const first = this.kind === 'dealer' ? rest.filter(i => VEHICLES[i].price <= money).pop() ?? rest.find(i => groupOf(i) !== 'bicycle') ?? this.ids[0] : mine.find(i => i === g.out?.id) ?? mine[0];
    this.group = null; this.last = {}; const n = GROUPS.map(k => this.shelf(k).length); GROUPS.forEach((k, i) => { this.tabs[k].label.hidden = !n[i]; }); this.bar.hidden = n.filter(Boolean).length < 2; this.list.style.setProperty('--n', String(Math.max(...n)));
    this.turn = 0; this.touched = false; this.key = ''; this.told = '';
    const none = !first; this.body.hidden = this.foot.hidden = this.stage.hidden = none; this.empty.hidden = !none; this.el.classList.toggle('veil', none);
    if (first) this.pick(first); else this.api.showVehicle(null);
    this.refresh();
  }
  /** Where the keyboard starts. */
  get first(): HTMLElement { return this.empty.hidden ? this.cars[this.id].input : this.empty.querySelector('button')!; }
  private show(): void { this.api.showVehicle({ id: this.id, paint: this.paint, turn: this.turn }); }
  private get owned() { return ownedOf(this.api.state.garage, this.id); }
  /** What stands on one shelf: everything for sale at the dealer, only one's own in the garage. */
  private shelf(k: Group): VehicleId[] { return this.ids.filter(i => groupOf(i) === k && (this.kind === 'dealer' || ownedOf(this.api.state.garage, i))); }
  /** Keep the chosen card in sight, with a bit of its neighbours. */
  private reveal(): void {
    const l = this.list, a = l.getBoundingClientRect(), b = this.cars[this.id].label.getBoundingClientRect(), near = (lo: number, hi: number, LO: number, HI: number) => { const gap = Math.max(0, Math.min(34, (HI - LO - (hi - lo)) / 2)); return Math.min(0, lo - LO - gap) || Math.max(0, hi - HI + gap); };
    if (a.width) l.scrollBy(near(b.left, b.right, a.left, a.right), near(b.top, b.bottom, a.top, a.bottom)); this.fade();
  }
  /** Fades the edges behind which there is more. */
  private fade(): void {
    const l = this.list, side = l.scrollWidth > l.clientWidth + 1, at = side ? l.scrollLeft : l.scrollTop, end = side ? l.scrollWidth - l.clientWidth : l.scrollHeight - l.clientHeight;
    l.style.setProperty('--dir', side ? 'to right' : 'to bottom'); l.style.setProperty('--fa', `${Math.min(26, Math.max(0, at))}px`); l.style.setProperty('--fb', `${Math.min(26, Math.max(0, end - at))}px`);
  }
  private pick(id: VehicleId): void {
    const { lang, t } = this, x = t.lot, v = VEHICLES[id], k = groupOf(id); this.id = id; this.last[k] = id; this.seek = true;
    if (k !== this.group) { this.group = k; this.tabs[k].input.checked = true; this.list.replaceChildren(...this.shelf(k).map(i => this.cars[i].label)); this.list.scrollTo(0, 0); }
    this.paint = this.owned?.paint ?? v.paints[0].id; this.cars[id].input.checked = true; this.told = '';
    this.swatches.replaceChildren(...paintsFor(this.api.state.garage, id).map(p => { const i = h('input', { type: 'radio', name: `paint-${this.kind}`, value: p.id, 'aria-label': p[lang], checked: p.id === this.paint, onchange: () => { this.paint = p.id; this.told = ''; this.show(); this.refresh(); } }); return h('label', { title: p[lang] }, i, h('span', { style: `--c:${css(p.body)};--a:${css(p.accent)}` })); }));
    const row = (name: string, f: number, val: string) => [h('dt', {}, name), h('dd', {}, h('span', { class: 'bar', 'aria-hidden': 'true' }, h('i', { style: `transform:scaleX(${f.toFixed(3)})` })), h('b', {}, val))];
    // a scooter has a fortieth of the power of the car; the root keeps its bar visible
    this.stats.replaceChildren(...row(x.speed, v.drive.top / this.fast, `${kmh(v.drive.top)} km/h`), ...row(x.power, Math.sqrt(v.power / this.strong), k === 'bicycle' ? x.legs : x.hp(num(lang, v.power))));
    this.show(); this.refresh();
  }

  refresh(): void {
    const { api, t, lang } = this, s = api.state, x = t.lot, g = s.garage, level = playerLevel(s.town), key = `${Math.floor(s.money)}|${level}|${JSON.stringify(g.owned)}|${g.out?.id}|${this.id}|${this.paint}|${this.told}`;
    if (key === this.key) return; this.key = key; this.purse.textContent = num(lang, Math.floor(s.money));
    for (const id of this.ids) { const c = this.cars[id], own = !!ownedOf(g, id), out = g.out?.id === id; c.note.classList.toggle('mine', own); c.note.replaceChildren(...(own ? [out ? x.isOut : this.kind === 'garage' ? x.stored : x.mine] : [svg(ICON.coin, 'ico coin'), num(lang, VEHICLES[id].price), ...(needOf(id) > level ? [h('i', { class: 'need' }, t.levels.short(needOf(id)))] : [])])); }
    if (!this.body.hidden) { this.paintName.textContent = paintOf(this.id, this.paint)![lang]; if (this.kind === 'dealer') this.dealer(); else this.garage(); }
  }
  private price(b: HTMLButtonElement, label: string, n: number, can: boolean): void { b.className = `buy ${b === this.main ? 'lot-main' : 'lot-side'}${can ? ' can' : ''}`; b.setAttribute('aria-disabled', String(!can)); b.replaceChildren(label, svg(ICON.coin, 'ico coin'), num(this.lang, n)); }
  private plain(b: HTMLButtonElement, label: string, can = true): void { b.className = `buy ${b === this.main ? 'lot-main' : 'lot-side'}${can ? ' can' : ''}`; b.setAttribute('aria-disabled', String(!can)); b.replaceChildren(label); }
  private lack(n: number): string { return `${this.t.missing(num(this.lang, Math.max(1, Math.ceil(n - this.api.state.money))))}. ${this.t.lot.earn}`; }
  private say(text: string, warn = false): void { this.note.textContent = text; this.note.classList.toggle('warn', warn); }
  private dealer(): void {
    const s = this.api.state, x = this.t.lot, v = VEHICLES[this.id], own = this.owned, isOut = s.garage.out?.id === this.id;
    for (const i of this.swatches.querySelectorAll('input')) i.disabled = !!own && i.value !== own.paint;
    if (own) { this.plain(this.main, isOut ? this.t.resume : x.takeOut); this.say(this.told || (isOut ? x.waiting : x.already)); return; }
    const deal = canBuy(s, this.id), can = deal === 'ok'; this.price(this.main, x.buy, v.price, can); this.say(can ? x.anyColour : deal === 'level' ? this.t.levels.need(needOf(this.id), playerLevel(s.town)) : this.lack(v.price), !can);
  }
  private garage(): void {
    const s = this.api.state, x = this.t.lot, own = this.owned!, isOut = s.garage.out?.id === this.id, p: Paint = paintOf(this.id, this.paint)!, deal = canRepaint(s, this.id, this.paint);
    this.plain(this.main, isOut ? x.store : x.takeOut); this.main.classList.toggle('second', deal === 'ok'); this.side.hidden = deal === 'same';
    if (deal !== 'same') this.price(this.side, x.repaint, p.price, deal === 'ok');
    this.say(deal === 'money' ? this.lack(p.price) : this.told || (own.paint !== this.paint ? x.try : isOut ? x.waiting : s.garage.out ? x.swap : x.ready), deal === 'money');
  }

  private act(): void {
    if (performance.now() - this.fresh < 700) return; // a second tap on "buy" must not already drive off
    const { api } = this, x = this.t.lot, isOut = api.state.garage.out?.id === this.id;
    if (!this.owned) { if (api.buyVehicle(this.id, this.paint)) { this.fresh = performance.now(); this.told = x.bought(VEHICLES[this.id].name); this.touched = false; replay(this.cars[this.id].label, 'won'); this.draw(); } }
    else if (!this.owned.plate && this.draw()) return; // bought before there were numbers
    else if (isOut) { if (this.kind === 'dealer') return api.resume(); if (api.storeVehicle()) this.told = x.storedNow; }
    else if (api.takeOutVehicle(this.id)) return api.resume();
    this.refresh();
  }
  /** Off to the machine for a number. False for a bicycle, which needs none. */
  private draw(): boolean {
    const n = this.api.plateOf(this.id); if (!n) return false; this.machine.open(VEHICLES[this.id].name, n, () => { this.fresh = performance.now(); this.told = this.t.plates.on(n); this.refresh(); this.main.focus(); }); return true;
  }
  private spray(): void { if (this.api.repaintVehicle(this.id, this.paint)) { this.told = this.t.lot.painted; this.main.focus(); } this.refresh(); }
  denied(): void { replay(this.kind === 'garage' ? this.side : this.main, 'shake'); replay(this.note, 'shake'); }

  /** Turns the vehicle slowly until somebody takes hold of it. */
  update(dt: number): void { if (this.seek && !this.body.hidden) { this.seek = false; this.reveal(); } if (!this.body.hidden && !this.touched && !reducedMotion()) { this.turn += dt * 0.22; this.show(); } this.refresh(); }
}
