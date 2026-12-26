import type { GameApi } from '../core/types.ts';
import { playerLevel } from '../core/levels.ts';
import { READY } from '../vehicles/catalog.ts';
import { canBuy, needOf, canRepaint, GROUPS, groupOf, onSale, opensOn, ownedOf, paintOf, paintsFor, VEHICLES, type Group, type Paint } from '../vehicles/garage.ts';
import type { VehicleId } from '../vehicles/types.ts';
import { h, reducedMotion, replay, svg } from './dom.ts';
import { ICON } from './icons.ts';
import { num, vnd, vndShort } from './strings.ts';
import type { Lang, Strings } from './strings.ts';
import { PlateMachine } from './spin.ts';
import { onSheet } from '../showroom/sheet.ts';
import SHEET_URL from '../showroom/vehicles.webp';
import './look.css';
import './dealer.css';

const css = (c: number) => '#' + c.toString(16).padStart(6, '0');
export const kmh = (v: number) => Math.round(v * 3.6);

/** What is written small and what is written big: the maker, and the name of the model. */
export const nameOf = (id: VehicleId): [maker: string, name: string] => { const n = VEHICLES[id].name, i = n.indexOf(' '); return groupOf(id) === 'bicycle' || i < 0 ? ['', n] : [n.slice(0, i), n.slice(i + 1)]; };

/** The dealer and the workshop: the live vehicle fills the picture and can be turned by dragging anywhere; a few words sit on it. */
export class Lot {
  readonly el: HTMLElement;
  /** The part of the window the words leave free: the vehicle is framed in it. */
  readonly stage: HTMLElement;
  private api: GameApi; private t: Strings; private lang: Lang; private kind: 'dealer' | 'garage';
  private id: VehicleId = 'vario160'; private paint = ''; private turn = 0; private touched = false; private key = ''; private fresh = -1e4; private told = ''; private near = 0; private wait = 0;
  private cars = {} as Record<VehicleId, { label: HTMLElement; input: HTMLInputElement; pic: HTMLElement; note: HTMLElement; done: boolean }>;
  private ids = onSale(READY); private fast = Math.max(...this.ids.map(i => VEHICLES[i].drive.top)); private strong = Math.max(...this.ids.map(i => VEHICLES[i].power)); private heavy = Math.max(...this.ids.map(i => VEHICLES[i].drive.mass));
  private group: Group | null = null; private tabs = {} as Record<Group, { label: HTMLElement; input: HTMLInputElement }>; private bar: HTMLElement; private list = h('div', { class: 'dl-row', role: 'radiogroup' }); private last: Partial<Record<Group, VehicleId>> = {}; private seek = true;
  private purse = h('span', { class: 'dl-purse k-num' }); private maker = h('p', { class: 'dl-maker' }); private name: HTMLElement; private cost = h('p', { class: 'dl-price k-num' }); private facts = h('dl', { class: 'dl-facts k-num' }); private paintName = h('b'); private chips = h('div', { class: 'dl-chips', role: 'radiogroup' });
  private note = h('p', { class: 'dl-note', role: 'status' }); private main: HTMLButtonElement; private side: HTMLButtonElement; private info: HTMLElement; private foot: HTMLElement; private empty: HTMLElement; private machine: PlateMachine;

  constructor(api: GameApi, t: Strings, lang: Lang, kind: 'dealer' | 'garage') {
    this.api = api; this.t = t; this.lang = lang; this.kind = kind; const x = t.lot;
    this.stage = h('div', { class: 'dl-free', tabindex: '0', role: 'slider', 'aria-label': x.drag, 'aria-valuemin': '0', 'aria-valuemax': '360', 'aria-valuenow': '0', onkeydown: (e: Event) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[(e as KeyboardEvent).key]; if (!d) return; e.preventDefault(); this.spin(d * 0.2); } });
    for (const id of this.ids) {
      const v = VEHICLES[id], input = h('input', { type: 'radio', name: `lot-${kind}`, value: id, 'aria-label': v.name, onchange: () => this.pick(id) }), note = h('span'), at = onSheet(id), pic = h('span', { class: 'dl-pic' }, at ? h('i', { style: `background:url(${SHEET_URL}) ${at.at}/${at.size}` }) : svg(ICON[groupOf(id)]));
      this.cars[id] = { label: h('label', { class: 'dl-car', title: v.name }, input, pic, h('p', {}, h('b', {}, nameOf(id)[1]), note)), input, pic, note, done: !!at };
    }
    new Image().src = SHEET_URL; // there before the shop is opened
    this.bar = h('div', { class: 'dl-tabs', role: 'radiogroup', 'aria-label': x.kinds }, ...GROUPS.map(g => { const input = h('input', { type: 'radio', name: `kind-${kind}`, value: g, onchange: () => this.pick(this.last[g] ?? this.shelf(g)[0]) }), label = h('label', {}, input, x.kind[g]); this.tabs[g] = { label, input }; return label; }));
    this.list.setAttribute('aria-label', x.vehicles); this.list.addEventListener('scroll', () => this.fade()); new ResizeObserver(() => { this.seek = true; }).observe(this.list);
    this.list.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { this.list.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
    this.main = h('button', { class: 'k-go dl-main', type: 'button', onclick: () => this.act() }); this.side = h('button', { class: 'k-go dl-side', type: 'button', onclick: () => this.spray() });
    this.chips.setAttribute('aria-label', x.colour); this.name = h('h2', { class: 'dl-name', id: `${kind}-h` });
    this.empty = h('div', { class: 'dl-empty', hidden: true }, h('p', {}, x.none), h('button', { class: 'k-go', type: 'button', onclick: () => api.resume() }, t.resume));
    this.info = h('div', { class: 'dl-info' }, this.maker, this.name, kind === 'dealer' ? this.cost : null, this.facts);
    this.foot = h('div', { class: 'dl-act' }, h('div', { class: 'dl-paint' }, h('p', {}, x.colour, ' ', this.paintName), this.chips), this.note, h('div', { class: 'dl-go' }, kind === 'dealer' ? null : this.side, this.main));
    this.el = h('section', { class: `screen deal ${kind}`, hidden: true, role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': `${kind}-h` }, this.stage, this.bar, h('div', { class: 'dl-top' }, this.purse, h('button', { class: 'dl-x', type: 'button', 'aria-label': t.close, onclick: () => api.resume() }, svg(ICON.close))), this.info, this.foot, this.list, this.empty);
    this.machine = new PlateMachine(t, (s, n) => api.sound(s, n)); this.el.append(this.machine.el);
    let from: number | null = null;
    this.el.addEventListener('pointerdown', e => { if ((e.target as Element).closest('button, label, .dl-row')) return; from = e.clientX; this.el.setPointerCapture(e.pointerId); });
    this.el.addEventListener('pointermove', e => { if (from === null) return; this.spin((e.clientX - from) * 0.009); from = e.clientX; });
    for (const n of ['pointerup', 'pointercancel'] as const) this.el.addEventListener(n, () => { from = null; });
  }
  private spin(a: number): void { this.touched = true; this.near = 0; this.turn += a; this.stage.setAttribute('aria-valuenow', String(Math.round((((this.turn * 180) / Math.PI) % 360 + 360) % 360))); this.show(); }

  open(): void {
    const s = this.api.state, g = s.garage, mine = this.ids.filter(i => ownedOf(g, i)), first = this.kind === 'dealer' ? opensOn(s, this.ids) : mine.find(i => i === g.out?.id) ?? mine[0];
    this.group = null; this.last = {}; const n = GROUPS.map(k => this.shelf(k).length); GROUPS.forEach((k, i) => { this.tabs[k].label.hidden = !n[i]; }); this.bar.hidden = n.filter(Boolean).length < 2;
    this.turn = 0; this.near = 0; this.touched = false; this.key = ''; this.told = '';
    const none = !first; for (const e of [this.info, this.foot, this.stage, this.list]) e.hidden = none; this.empty.hidden = !none;
    if (first) this.pick(first); else this.api.showVehicle(null);
    this.refresh();
  }
  /** Where the keyboard starts. */
  get first(): HTMLElement { return this.empty.hidden ? this.cars[this.id].input : this.empty.querySelector('button')!; }
  private show(): void { this.api.showVehicle({ id: this.id, paint: this.paint, turn: this.turn, close: this.near > 0 }); }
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
    this.chips.replaceChildren(...paintsFor(this.api.state.garage, id).map(p => { const i = h('input', { type: 'radio', name: `paint-${this.kind}`, value: p.id, 'aria-label': p[lang], checked: p.id === this.paint, onchange: () => { this.paint = p.id; this.told = ''; this.near = 2.6; this.show(); this.refresh(); } }); return h('label', { title: p[lang] }, i, h('span', { style: `--c:${css(p.body)}` })); }));
    [this.maker.textContent, this.name.textContent] = nameOf(id); this.near = 0; replay(this.info, 'in');
    const fact = (name: string, f: number, val: string) => h('div', {}, h('dt', {}, name), h('dd', {}, val, h('i', { 'aria-hidden': 'true', style: `--f:${f.toFixed(3)}` })));
    // a scooter has a fortieth of the power of the car; the root keeps its line visible
    this.facts.replaceChildren(fact(x.speed, v.drive.top / this.fast, `${kmh(v.drive.top)} km/h`), fact(x.power, Math.sqrt(v.power / this.strong), k === 'bicycle' ? x.legs : x.hp(num(lang, v.power))), fact(x.weight, Math.sqrt(v.drive.mass / this.heavy), `${num(lang, v.drive.mass)} kg`));
    this.show(); this.refresh();
  }

  refresh(): void {
    const { api, t, lang } = this, s = api.state, x = t.lot, g = s.garage, level = playerLevel(s.town), key = `${Math.floor(s.money)}|${level}|${JSON.stringify(g.owned)}|${g.out?.id}|${this.id}|${this.paint}|${this.told}`;
    if (key === this.key) return; this.key = key; this.purse.textContent = vnd(lang, Math.floor(s.money));
    for (const id of this.ids) { const c = this.cars[id], own = !!ownedOf(g, id), out = g.out?.id === id; c.note.textContent = own ? (out ? x.isOut : this.kind === 'garage' ? '' : x.mine) : needOf(id) > level ? t.levels.short(needOf(id)) : vndShort(lang, VEHICLES[id].price); }
    if (!this.info.hidden) { this.cost.textContent = vnd(lang, VEHICLES[this.id].price); this.paintName.textContent = paintOf(this.id, this.paint)![lang]; if (this.kind === 'dealer') this.dealer(); else this.garage(); }
  }
  private put(b: HTMLButtonElement, label: string, can = true, sum?: number): void { b.setAttribute('aria-disabled', String(!can)); b.replaceChildren(label, ...(sum === undefined ? [] : [h('span', { class: 'sum k-num' }, vnd(this.lang, sum))])); }
  private lack(n: number): string { return `${this.t.missing(vnd(this.lang, Math.max(1, Math.ceil(n - this.api.state.money))))}. ${this.t.lot.earn}`; }
  private say(text: string, warn = false): void { this.note.textContent = text; this.note.classList.toggle('warn', warn); }
  private dealer(): void {
    const s = this.api.state, x = this.t.lot, v = VEHICLES[this.id], own = this.owned, isOut = s.garage.out?.id === this.id;
    for (const i of this.chips.querySelectorAll('input')) i.disabled = !!own && i.value !== own.paint;
    if (own) { this.put(this.main, isOut ? this.t.resume : x.takeOut); this.say(this.told || (isOut ? x.waiting : x.already)); return; }
    const deal = canBuy(s, this.id), can = deal === 'ok'; this.put(this.main, x.buy, can); this.say(can ? x.anyColour : deal === 'level' ? this.t.levels.need(needOf(this.id), playerLevel(s.town)) : this.lack(v.price), !can);
  }
  private garage(): void {
    const s = this.api.state, x = this.t.lot, own = this.owned!, isOut = s.garage.out?.id === this.id, p: Paint = paintOf(this.id, this.paint)!, deal = canRepaint(s, this.id, this.paint);
    this.put(this.main, isOut ? x.store : x.takeOut); this.main.classList.toggle('quiet', deal === 'ok'); this.side.hidden = deal === 'same';
    if (deal !== 'same') this.put(this.side, x.repaint, deal === 'ok', p.price);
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

  /** The small pictures arrive one by one while the screen is open, and are kept. */
  private pictures(dt: number): void {
    if ((this.wait -= dt) > 0 || !this.api.vehiclePicture || !this.group) return; this.wait = 0.35; const shelf = this.shelf(this.group), id = [this.id, ...shelf].find(i => !this.cars[i].done); if (!id) return;
    const url = this.api.vehiclePicture(id); if (url) { const c = this.cars[id]; c.done = true; c.pic.replaceChildren(h('img', { src: url, alt: '', draggable: 'false' })); }
  }
  /** Turns the vehicle slowly until somebody takes hold of it; close to the paint for a moment after a colour was chosen. */
  update(dt: number): void {
    if (this.info.hidden) return this.refresh(); if (this.seek) { this.seek = false; this.reveal(); } let moved = false;
    if (this.near > 0) { this.near -= dt; moved = this.near <= 0; } if (!this.touched && !reducedMotion()) { this.turn += dt * 0.22; moved = true; } if (moved) this.show(); this.pictures(dt); this.refresh();
  }
}
