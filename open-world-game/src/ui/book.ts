import type { GameApi } from '../core/types.ts';
import { canStamp, gearFor, giftOf, have, MARKS, waiting, type Shelf } from '../core/book.ts';
import { FEAT_KINDS, featsFor, reached, titleNow, titlesOf, type Feat, type FeatKind, type Measure } from '../core/feats.ts';
import { FISH, oneIn } from '../core/jobs.ts';
import { playerLevel } from '../core/levels.ts';
import { CALM, dayGift, goalOf, isDone, STEP, TASKS, weekGift, type Count, type Gift, type Mission } from '../core/missions.ts';
import { colourKey, LIMITED_COLOURS } from '../people/limited.ts';
import { itemOf, owns, RACKS } from '../people/wardrobe.ts';
import { READY } from '../vehicles/catalog.ts';
import { groupOf, needOf, onSale, ownedOf, paintOf, VEHICLES } from '../vehicles/garage.ts';
import { LIMITED_PAINTS } from '../vehicles/limited.ts';
import './look.css';
import './book.css';
import { h, replay, svg } from './dom.ts';
import { fishArt } from './fishart.ts';
import { sellerOf } from '../core/gear.ts';
import { GEAR_WORDS, gearAt } from './gear.ts';
import { ICON } from './icons.ts';
import { num, vnd, vndShort, goalText } from './strings.ts';
import type { Lang, Strings } from './strings.ts';

type Page = 'today' | Shelf | 'feats';
const PAGES: readonly Page[] = ['today', 'fish', 'vehicles', 'clothes', 'feats'];
const css = (c: number) => '#' + c.toString(16).padStart(6, '0');
const pageOf = (key: string): Page => { const k = key.split(':')[0]; return k === 'fish' || k === 'vehicles' || k === 'clothes' ? k : k === 'feat' ? 'feats' : 'today'; };
const KIND_ICON: Record<FeatKind, string> = { work: ICON.parcel, sea: ICON.fish, town: ICON.star, vehicles: ICON.bike, home: ICON.home };
const FEAT_ICON: Partial<Record<Measure, string>> = { fares: ICON.bike, perfect: ICON.smile, level: ICON.up, walk: ICON.steps, greet: ICON.smile, small: ICON.book, week: ICON.book, car: ICON.car, sport: ICON.sport, paint: ICON.stamp };
/** Metres are shown in kilometres and seconds in minutes. */
const shown = (of: Measure, n: number) => (of === 'walk' || of === 'ride' ? Math.floor(n / 1000) : of === 'rest' ? Math.floor(n / 60) : Math.floor(n));
const iconOf = (id: Count): string => TASKS[id].kind === 'sea' ? ICON.fish : id === 'parcel' || id === 'quick' || id === 'tips' ? ICON.parcel : id === 'fare' || id === 'smiles' || id === 'ride' ? ICON.bike : id === 'greet' ? ICON.smile : id === 'walk' ? ICON.steps : ICON.star;

/** The notebook: what there is to do today, and the pages for fish, vehicles and clothes. */
export class BookScreen {
  readonly el: HTMLElement; private api: GameApi; private t: Strings; private lang: Lang; private page: Page = 'today'; private key = ''; private told = '';
  private tabs = {} as Record<Page, { input: HTMLInputElement; dot: HTMLElement }>; private body = h('div', { class: 'book-body' }); private coins = h('b'); private stamps = h('b'); private note = h('p', { class: 'book-note', role: 'status' });

  constructor(api: GameApi, t: Strings, lang: Lang) {
    this.api = api; this.t = t; this.lang = lang; const x = t.book;
    const bar = h('div', { class: 'seg book-tabs', role: 'radiogroup', 'aria-label': x.pages }, ...PAGES.map(p => { const input = h('input', { type: 'radio', name: 'book-page', value: p, onchange: () => this.turn(p) }), dot = h('i', { class: 'book-dot' }); this.tabs[p] = { input, dot }; return h('label', {}, input, h('span', {}, x.page[p], dot)); }));
    this.el = h('section', { class: 'screen veil book', hidden: true }, h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'book-h' },
      h('header', {}, h('h2', { id: 'book-h' }, x.title), h('span', { class: 'shop-purse', title: x.stamps }, svg(ICON.stamp, 'ico stamp'), this.stamps, h('span', { class: 'sr' }, x.stamps)), h('span', { class: 'shop-purse' }, this.coins), h('button', { class: 'x', type: 'button', 'aria-label': t.close, onclick: () => api.resume() }, svg(ICON.close))),
      h('nav', { class: 'book-bar' }, bar), this.body, h('footer', { class: 'book-foot' }, this.note)));
  }
  open(): void { this.key = this.told = ''; const first = waiting(this.api.state)[0]; if (first && !waiting(this.api.state).some(k => pageOf(k) === this.page)) this.page = pageOf(first); this.turn(this.page); }
  get first(): HTMLElement { return this.tabs[this.page].input; }
  private turn(p: Page): void { this.page = p; this.told = ''; this.tabs[p].input.checked = true; this.body.scrollTop = 0; this.paint(); }

  /** Every frame while it is open; draws again only when something changed. */
  update(): void { const s = this.api.state, key = `${this.page}|${s.book.title}|${Math.floor(s.money)}|${s.book.stamps}|${s.book.missions.days.at}|${waiting(s).join()}`; if (key !== this.key) this.paint(key); }
  private paint(key = ''): void {
    const s = this.api.state, x = this.t.book, w = waiting(s); this.key = key; this.coins.textContent = vnd(this.lang, Math.floor(s.money)); this.stamps.textContent = num(this.lang, s.book.stamps);
    for (const p of PAGES) { const n = w.filter(k => pageOf(k) === p).length; this.tabs[p].dot.textContent = n ? String(n) : ''; this.tabs[p].dot.hidden = !n; }
    const at = this.body.scrollTop, a = document.activeElement as HTMLElement | null, id = a?.dataset?.key; this.body.dataset.page = this.page;
    this.body.replaceChildren(...(this.page === 'today' ? this.today() : this.page === 'fish' ? this.fish() : this.page === 'vehicles' ? this.vehicles() : this.page === 'clothes' ? this.clothes() : this.feats())); this.body.scrollTop = at;
    if (id && !document.contains(a)) (this.body.querySelector<HTMLElement>(`[data-key="${CSS.escape(id)}"]`) ?? this.body.querySelector<HTMLElement>('button.can') ?? this.first).focus({ preventScroll: true });
    this.note.textContent = this.told || (this.page === 'today' ? x.hint : this.page === 'fish' ? x.fishHint : this.page === 'feats' ? x.featsHint : x.stampHint);
  }
  private gift(g: Gift, money = vnd): HTMLElement { return h('span', { class: 'book-gift' }, ...(g.coins ? [h('span', { class: 'sum' }, money(this.lang, g.coins))] : []), svg(ICON.stamp, 'ico stamp'), num(this.lang, g.stamps)); }
  /** The button that collects, or what stands in its place. */
  private take(key: string, got: boolean): HTMLElement {
    const x = this.t.book; if (got) return h('span', { class: 'book-got' }, svg(ICON.check), x.got);
    return giftOf(this.api.state, key) ? h('button', { class: 'buy can book-take', type: 'button', 'data-key': key, onclick: () => this.collect(key) }, x.take) : h('span', { class: 'book-got' });
  }
  private collect(key: string): void { const g = this.api.claim(key); if (!g) return; this.told = g.coins ? this.t.book.taken(vnd(this.lang, g.coins), g.stamps) : this.t.book.takenStamps(g.stamps); this.paint(); replay(this.stamps.parentElement!, 'glint'); }
  private bar(f: number): HTMLElement { return h('div', { class: 'bar', 'aria-hidden': 'true' }, h('i', { style: `transform:scaleX(${Math.min(1, f).toFixed(3)})` })); }

  private mission(m: Mission, key: string, g: Gift, week: boolean): HTMLElement {
    const { lang } = this, need = gearFor(this.api.state, m.id), at = this.api.link.at(), x = this.t.book, goal = goalOf(m, week), done = isDone(m, week), n = m.id === 'kilo' ? Math.floor(m.n * 10) / 10 : Math.floor(m.n);
    return h('article', { class: `book-job${week ? ' week' : ''}${done ? ' done' : ''}${m.got ? ' got' : ''}` }, svg(iconOf(m.id), 'ico book-ico'), h('div', { class: 'book-what' }, h('h3', {}, x.task[m.id](goalText(lang, m.id, goal))), need && !done ? h('p', { class: 'book-need' }, `${GEAR_WORDS[lang].need(GEAR_WORDS[lang].it[need][0])}: ${gearAt(need, sellerOf(need, at.x, at.z).id, lang)}`) : x.how[m.id] ? h('p', {}, x.how[m.id]!) : null,
      h('div', { class: 'book-run' }, this.bar(m.n / goal), h('b', {}, `${m.id === 'tips' ? vndShort(lang, n) : num(lang, n)}/${m.id === 'tips' ? vndShort(lang, goal) : num(lang, goal)}`))), h('div', { class: 'book-end' }, this.gift(g), this.take(key, m.got)));
  }
  private today(): HTMLElement[] {
    const s = this.api.state, q = s.book.missions, x = this.t.book, due = giftOf(s, 'due'), on = Math.round(q.streak * STEP * 100);
    return [
      ...(due ? [h('article', { class: 'book-job due done' }, svg(ICON.stamp, 'ico book-ico'), h('div', { class: 'book-what' }, h('h3', {}, x.due), h('p', {}, x.dueSub)), h('div', { class: 'book-end' }, this.gift(due), this.take('due', false)))] : []),
      h('section', { class: 'book-day' }, h('h3', { class: 'book-h' }, x.day), ...(q.day.length ? q.day.map((m, i) => this.mission(m, `day:${i}`, dayGift(q, s.town, m), false)) : [h('p', { class: 'book-rest' }, x.rest)])),
      h('section', { class: 'book-side' }, h('h3', { class: 'book-h' }, x.week), q.week ? this.mission(q.week, 'week', weekGift(s.town), true) : h('p', { class: 'book-rest' }, x.restWeek),
        h('div', { class: 'book-streak' }, h('b', {}, x.streak(q.streak)), h('div', { class: 'book-suns', 'aria-hidden': 'true' }, ...Array.from({ length: CALM }, (_, i) => h('i', { class: i < q.streak ? 'on' : '', html: ICON.sun }))), h('p', {}, x.streakSub(on)))),
    ];
  }
  /** How far a shelf has come, and the reward on the way. `all`: how many there are to have at present. */
  private road(shelf: Shelf, all: number): HTMLElement {
    const s = this.api.state, x = this.t.book, n = have(s, shelf), list = MARKS[shelf].filter(k => k.at <= all || s.book.marks.includes(`${shelf}:${k.at}`));
    return h('section', { class: 'book-road' }, h('p', {}, h('b', {}, x.found[shelf](n, all))), h('ol', {}, ...list.map(k => { const key = `${shelf}:${k.at}`, got = s.book.marks.includes(key); return h('li', { class: got ? 'got' : n >= k.at ? 'done' : '' }, h('b', {}, String(k.at)), this.gift(k, vndShort), got ? svg(ICON.check) : n >= k.at ? this.take(key, false) : this.bar(n / k.at)); })));
  }
  private fish(): HTMLElement[] {
    const s = this.api.state, { lang, t } = this, x = t.book;
    return [this.road('fish', FISH.length), h('div', { class: 'book-cards' }, ...FISH.map(f => {
      const n = s.town.fish[f.id] ?? 0, kg = s.book.best[f.id], one = oneIn(f.id), rare = one < 100 ? Math.round(one) : Math.round(one / 10) * 10;
      return h('article', { class: `book-card tier${f.tier}${n ? '' : ' none'}` }, h('div', { class: 'book-art', html: fishArt(f.id) }), h('h3', {}, n ? t.fish[f.id] : x.unknown), h('p', { class: 'book-tier' }, f.id === 'sandal' ? x.junk : x.tier[f.tier]),
        n ? h('p', {}, h('b', {}, `×${num(lang, n)}`), kg ? h('br', {}) : null, kg ? x.best(num(lang, kg)) : null) : h('p', {}, x.odds(num(lang, rare))));
    }))];
  }
  private stampButton(key: string, price: number, first: string): HTMLElement {
    const deal = canStamp(this.api.state, key), x = this.t.book; if (deal === 'owned') return h('span', { class: 'book-got' }, svg(ICON.check), x.yours);
    return h('button', { class: `buy book-take${deal === 'ok' ? ' can' : ''}`, type: 'button', 'data-key': key, 'aria-disabled': String(deal !== 'ok'), onclick: e => { const ok = this.api.stamp(key); this.told = ok ? x.swapped : deal === 'first' ? first : x.short(price - this.api.state.book.stamps); this.paint(); if (!ok) replay((e.currentTarget as HTMLElement).isConnected ? e.currentTarget as HTMLElement : this.note, 'shake'); } }, svg(ICON.stamp, 'ico stamp'), num(this.lang, price));
  }
  private special(key: string, colour: string, accent: string, name: string, of: string, price: number, first: string): HTMLElement { return h('article', { class: 'book-dye' }, h('span', { class: 'book-drop', style: `--c:${colour};--a:${accent}` }), h('div', {}, h('h3', {}, name), h('p', {}, of)), this.stampButton(key, price, first)); }
  private vehicles(): HTMLElement[] {
    const s = this.api.state, { lang, t } = this, x = t.book, ids = onSale(READY), lv = playerLevel(s.town);
    return [this.road('vehicles', ids.length), h('div', { class: 'book-cards' }, ...ids.map(id => {
      const o = ownedOf(s.garage, id), p = o && paintOf(id, o.paint), v = VEHICLES[id];
      return h('article', { class: `book-card car${o ? '' : ' none'}` }, h('div', { class: 'book-art', html: ICON[groupOf(id)], style: p ? `color:${css(p.body)}` : null }), h('h3', {}, v.name), o ? h('p', {}, h('i', { class: 'book-chip', style: `--c:${css(p?.body ?? 0x888888)}` }), p?.[lang] ?? '') : h('p', {}, ...(lv < needOf(id) ? [t.levels.short(needOf(id)), h('br', {})] : []), h('span', { class: 'book-price' }, vndShort(lang, v.price))));
    })), h('h3', { class: 'book-h' }, x.paints), h('div', { class: 'book-dyes' }, ...LIMITED_PAINTS.filter(p => ids.includes(p.vehicle)).map(p => this.special(`paint:${p.vehicle}:${p.id}`, css(p.body), css(p.accent), p[lang], VEHICLES[p.vehicle].name, p.stamps, x.needCar(VEHICLES[p.vehicle].name))))];
  }
  private clothes(): HTMLElement[] {
    const s = this.api.state, w = s.wardrobe, { lang } = this, x = this.t.book, racks = RACKS.map(r => ({ r, items: r.items.filter(i => i.price) })).filter(q => q.items.length);
    return [this.road('clothes', racks.reduce((a, q) => a + q.items.length, 0)), h('div', { class: 'book-racks' }, ...racks.map(({ r, items }) => h('section', {}, h('h3', {}, r[lang], h('small', {}, `${items.filter(i => owns(w, r.slot, i.id)).length}/${items.length}`)), h('ul', {}, ...items.map(i => { const o = owns(w, r.slot, i.id); return h('li', { class: o ? 'on' : '' }, o ? svg(ICON.check) : svg(ICON.lock), h('span', {}, i[lang])); }))))),
      h('h3', { class: 'book-h' }, x.dyes), h('div', { class: 'book-dyes' }, ...LIMITED_COLOURS.map(q => this.special(`colour:${colourKey(q)}`, css(q.hex), css(q.hex), q[lang], itemOf(q.slot, q.item)![lang], q.stamps, x.needItem(itemOf(q.slot, q.item)![lang]))))];
  }
  private feat(q: Feat): HTMLElement {
    const s = this.api.state, { lang } = this, x = this.t.book, key = `feat:${q.id}`, got = s.book.marks.includes(key), n = reached(s, q.of), done = n >= q.at;
    return h('article', { class: `book-job feat${done && !got ? ' done' : ''}${got ? ' got' : ''}` }, svg(FEAT_ICON[q.of] ?? KIND_ICON[q.kind], 'ico book-ico'), h('div', { class: 'book-what' }, h('h3', {}, x.feat[q.of](num(lang, shown(q.of, q.at)))), q.title ? h('p', { class: 'book-gives' }, x.gives(x.titles[q.title])) : null,
      got ? null : h('div', { class: 'book-run' }, this.bar(n / q.at), h('b', {}, `${num(lang, Math.min(shown(q.of, n), shown(q.of, q.at)))}/${num(lang, shown(q.of, q.at))}`))), h('div', { class: 'book-end' }, this.gift({ coins: 0, stamps: q.stamps }), this.take(key, got)));
  }
  private feats(): HTMLElement[] {
    const s = this.api.state, { t } = this, x = t.book, list = featsFor(onSale(READY)), done = list.filter(q => s.book.marks.includes(`feat:${q.id}`) || reached(s, q.of) >= q.at).length, w = waiting(s).filter(k => pageOf(k) === 'feats'), mine = titlesOf(s), now = titleNow(s);
    const all = () => { let n = 0; for (const k of w) n += this.api.claim(k)?.stamps ?? 0; this.told = x.takenStamps(n); this.paint(); replay(this.stamps.parentElement!, 'glint'); };
    const chip = (id: string | null, name: string, on: boolean) => h('button', { class: `book-chip-btn${on ? ' on' : ''}`, type: 'button', 'aria-pressed': String(on), 'data-key': `title:${id}`, onclick: () => { this.api.goBy(id); this.paint(); } }, name);
    return [h('section', { class: 'book-road book-me' }, h('p', {}, h('b', {}, t.levels.you(playerLevel(s.town))), h('span', {}, x.featsFound(done, list.length))), w.length > 1 ? h('button', { class: 'buy can book-take', type: 'button', 'data-key': 'all', onclick: all }, x.all(w.length)) : null,
      mine.length ? h('div', { class: 'book-titles', role: 'group', 'aria-label': x.goBy }, h('span', {}, x.goBy), ...mine.map(q => chip(q.id, x.titles[q.title!], q.title === now)), chip(null, x.noTitle, !now)) : null),
      ...FEAT_KINDS.flatMap(k => { const l = list.filter(q => q.kind === k); return l.length ? [h('section', { class: 'book-feats' }, h('h3', { class: 'book-h' }, x.kinds[k]), h('div', {}, ...l.map(q => this.feat(q))))] : []; })];
  }
  denied(): void { replay(this.note, 'shake'); }
}
