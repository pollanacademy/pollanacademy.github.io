/** The phone in the player's pocket. Every app shows the game as it is now; none of them is only a picture. */
import './phone.css';
import type { GameApi, Settings } from '../../core/types.ts';
import type { Target } from '../../core/route.ts';
import type { Emote } from '../../people/types.ts';
import { today as bankToday, type Entry } from '../../core/bank.ts';
import { gearFor, giftOf, waiting } from '../../core/book.ts';
import { goalOf, isDone, type Mission } from '../../core/missions.ts';
import { FISH, STARS, STAR_PAY } from '../../core/jobs.ts';
import { isGear, lacks, sellerOf, type GearId } from '../../core/gear.ts';
import { GEAR_WORDS, gearAt, gearName } from '../gear.ts';
import { jobLevel } from '../../core/levels.ts';
import { APPS, payOf, spotsOf, type App, type MapSpot, type SpotKind } from '../../core/link.ts';
import { BUILDINGS, POST, SHOWROOM, placeAt } from '../../core/town.ts';
import { STATIONS, type Station } from '../../audio/music.ts';
import { VEHICLES, groupOf, isVehicle, paintOf } from '../../vehicles/garage.ts';
import { itemOf } from '../../people/wardrobe.ts';
import { homeOf } from '../../home/home.ts';
import { h, replay, svg } from '../dom.ts';
import { ICON } from '../icons.ts';
import { goalText, num, vnd, vndShort, type Lang, type Strings } from '../strings.ts';
import { APP_ICON, I, SIDE_VIEW, WALLPAPER } from './icons.ts';
import { MapView, TINT } from './map.ts';
import { houseName, spotName, targetName } from './names.ts';
import { WORDS, type Words } from './words.ts';
import { due } from '../../police/rules.ts';
import { WORDS as POLICE } from '../../police/words.ts';

type Gesture = 'wave' | 'bow' | 'cheer' | 'dance' | 'think';
const MOVES: Gesture[] = ['wave', 'bow', 'cheer', 'dance', 'think'], KINDS: SpotKind[] = ['place', 'food', 'shop', 'home', 'work'];
/** What an app shows, and how it keeps up: `tick` runs every frame while it is open. */
interface Page { body: Node[]; tick?: () => void; bare?: boolean }

export class Phone {
  readonly el: HTMLElement; app: App | null = null;
  private body = h('div', { class: 'ph-body' }); private title = h('h2'); private head: HTMLElement; private clock = h('b'); private spot = h('span', { class: 'ph-at' }); private frame: HTMLElement; private cam: HTMLElement | null = null;
  private tick: (() => void) | null = null; private at = 0; private told = '';
  private api: GameApi; private t: Strings; private lang: Lang; private w: Words; private setLang: (l: Lang) => void;
  constructor(api: GameApi, t: Strings, lang: Lang, setLang: (l: Lang) => void) {
    this.api = api; this.t = t; this.lang = lang; this.w = WORDS[lang]; this.setLang = setLang; const w = this.w, shut = () => this.shut();
    this.head = h('header', { class: 'ph-head' }, h('button', { class: 'ph-back', type: 'button', 'aria-label': w.home, onclick: () => this.go(null) }, svg(I.back)), this.title);
    this.frame = h('div', { class: 'ph', role: 'dialog', 'aria-modal': 'true', 'aria-label': w.phone }, h('div', { class: 'ph-glass' },
      h('div', { class: 'ph-bar' }, this.clock, h('i', { class: 'ph-eye' }), this.spot, h('button', { class: 'ph-x', type: 'button', 'aria-label': w.shut, onclick: shut }, svg(ICON.close))),
      this.head, this.body, h('button', { class: 'ph-home', type: 'button', tabindex: -1, 'aria-label': w.home, onclick: () => (this.app ? this.go(null) : shut()) }, h('i'))));
    this.el = h('section', { class: 'screen phone', hidden: true, onpointerdown: e => { if (e.target === this.el) { e.preventDefault(); shut(); } } }, this.frame); this.drag();
  }
  /** The top of the phone follows a finger down; far or fast enough and it goes back into the pocket. */
  private drag(): void {
    const f = this.frame; let id = -1, y0 = 0, t0 = 0, dy = 0, on = false;
    const end = (put: boolean) => { if (id < 0) return; const quick = dy > 34 && dy / Math.max(1, performance.now() - t0) > 0.55; id = -1; f.classList.remove('held'); f.style.transform = ''; if (on) addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); }, { capture: true, once: true, signal: AbortSignal.timeout(60) }); if (put && on && (dy > 90 || quick)) this.shut(); on = false; };
    f.addEventListener('pointerdown', e => { const q = e.target as HTMLElement; if (id >= 0 || !e.isPrimary || !q.closest('.ph-bar, .ph-head, .ph-lock') || q.closest('button')) return; id = e.pointerId; y0 = e.clientY; t0 = performance.now(); dy = 0; on = false; });
    f.addEventListener('pointermove', e => { if (e.pointerId !== id) return; dy = Math.max(0, e.clientY - y0); if (!on && dy > 8) { on = true; f.setPointerCapture(id); f.classList.add('held'); } if (on) f.style.transform = `translateY(${dy}px)`; });
    f.addEventListener('pointerup', e => { if (e.pointerId === id) end(true); }); f.addEventListener('pointercancel', e => { if (e.pointerId === id) end(false); });
  }
  private shut(): void { this.api.resume(); }
  /** `app` opens straight away; without one, the first screen. */
  open(app: App | null = null): void { this.el.classList.remove('keys'); this.go(app); replay(this.frame, 'up'); }
  /** The game took over again: nothing of the camera may stay. */
  close(): void { this.camera(false); this.tick = null; this.body.replaceChildren(); this.app = null; }
  /** What a finger or the focus lands on first. */
  get first(): HTMLElement | null { return (this.cam ?? this.body).querySelector<HTMLElement>('[data-first]') ?? this.frame.querySelector<HTMLElement>(this.head.hidden ? '.ph-x' : '.ph-back'); }

  private go(app: App | null, focus = true): void {
    const was = this.app; this.app = app; this.told = ''; this.frame.dataset.app = app ?? 'home'; this.head.hidden = !app || app === 'camera'; this.title.textContent = app ? this.w.app[app] : '';
    this.camera(app === 'camera'); if (app === 'camera') { this.tick = null; if (focus) this.first?.focus({ preventScroll: true }); return; }
    const p: Page = !app || app === 'friends' ? this.homePage() : { map: () => this.map(), bank: () => this.bank(), jobs: () => this.jobs(), book: () => this.book(), garage: () => this.garage(), music: () => this.music(), moves: () => this.moves(), settings: () => this.settings() }[app]();
    this.body.replaceChildren(...p.body); this.body.scrollTop = 0; this.tick = p.tick ?? null; this.at = 0; if (was !== app) replay(this.body, 'in'); this.update();
    if (focus) (was && !app ? this.body.querySelector<HTMLElement>(`[data-app=${was}]`) : this.first)?.focus({ preventScroll: true });
  }
  /** Makes a page again when what it shows has changed, and leaves the focus and the scroll where they were. */
  private live(sign: () => string, make: () => Node[]): Page {
    const box = h('div', { class: 'ph-list' }); let was = ''; const run = () => {
      const now = sign(); if (now === was) return; was = now; const a = document.activeElement as HTMLElement | null, id = box.contains(a) ? a?.dataset.id : null, y = this.body.scrollTop; box.replaceChildren(...make()); this.body.scrollTop = y;
      if (id) (box.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`) ?? this.first)?.focus({ preventScroll: true });
    };
    run(); return { body: [box], tick: run };
  }
  /** Every frame while the phone is out. */
  update(): void {
    this.tick?.(); const n = performance.now(); if (n - this.at < 500) return; this.at = n;
    const c = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false }); if (this.clock.textContent !== c) this.clock.textContent = c; const p = this.where(this.api.link.at()); if (this.spot.textContent !== p) this.spot.textContent = p;
  }
  /** Keys while the phone is out. True when the key was for the phone. */
  key(e: KeyboardEvent): boolean {
    if (/^(Tab|Arrow)/.test(e.code)) this.el.classList.add('keys'); // from now on one sees where the keys are
    const el = document.activeElement as HTMLElement | null, typing = el instanceof HTMLInputElement, c = e.code;
    if (c === 'KeyP' && !typing) { if (!e.repeat) this.shut(); return true; }
    if (c === 'Escape') { if (!e.repeat) { if (this.app === 'camera') this.go(null); else this.shut(); } return true; }
    if (c === 'Backspace' && this.app) { this.go(null); return true; }
    if (this.app === 'camera') return this.camKey(c, el);
    if (this.view && this.app === 'map' && !typing) { if (c === 'Equal' || c === 'NumpadAdd') { this.view.zoom(1.4); return true; } if (c === 'Minus' || c === 'NumpadSubtract') { this.view.zoom(1 / 1.4); return true; } const d = { KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] }[c]; if (d) { this.view.pan(d[0], d[1]); return true; } }
    if (/^Arrow/.test(c) && !this.app) { // the apps stand in a grid
      const all = [...this.body.querySelectorAll<HTMLElement>('.ph-apps button')], i = all.indexOf(el!), wide = all.filter(b => b.offsetTop === all[0].offsetTop).length, to = i < 0 ? 0 : i + ({ ArrowRight: 1, ArrowLeft: -1, ArrowDown: wide, ArrowUp: -wide }[c] ?? 0); all[Math.min(all.length - 1, Math.max(0, to))]?.focus(); return true;
    }
    return false;
  }

  // ---- words for places and ways
  private where(p: { x: number; z: number }): string { const room = this.api.indoors(), id = placeAt(p.x, p.z); return room ? homeOf(room)![this.lang] : id ? this.t.places[id][0] : 'Thị trấn Pollan'; }
  private house(i: number): string { return houseName(i, this.t, this.lang); }
  private name = (s: MapSpot): string => spotName(s, this.t, this.lang);
  private far(d: number): string { return d < 995 ? this.w.m(num(this.lang, Math.max(1, d < 100 ? Math.round(d) : Math.round(d / 10) * 10))) : this.w.km(num(this.lang, Math.round(d / 100) / 10)); }
  private dist(p: { x: number; z: number }): number { const a = this.api.link.at(); return Math.hypot(a.x - p.x, a.z - p.z); }
  private goal(t: Target): string { return targetName(t, this.api.state, this.t, this.lang); }
  private aim(t: Target | null): void { const now = this.api.target(); this.api.aim(t && now && now.id === t.id && now.x === t.x && now.z === t.z ? null : t); }
  /** Where the line leads now, with a button to clear it. */
  private going(): HTMLElement | null {
    const t = this.api.target(); if (!t) return null; return h('div', { class: 'ph-going' }, svg(I.way), h('span', {}, h('small', {}, this.w.map.going), h('b', {}, this.goal(t))), h('em', { class: 'k-num' }, this.far(t.left)), h('button', { type: 'button', 'data-id': 'stop', 'aria-label': this.w.map.stop, onclick: () => this.api.aim(null) }, svg(ICON.close)));
  }
  private sign(): string { const t = this.api.target(); return t ? `${t.id}|${t.x}|${t.z}|${this.far(t.left)}` : ''; }

  // ---- the first screen
  private homePage(): Page {
    const time = h('b', { class: 'ph-time k-num' }), day = h('p', { class: 'ph-date' }), way = h('div'), dots = new Map<App, HTMLElement>(); let was = ' ', min = -1;
    const apps = h('div', { class: 'ph-apps' }, ...APPS.filter(a => a !== 'friends' || this.api.company).map((a, i) => { const d = h('i', { class: 'ph-dot', hidden: true }); dots.set(a, d); return h('button', { type: 'button', 'data-app': a, 'data-first': i === 0, onclick: () => (a === 'friends' ? this.api.company?.open() : this.go(a)) }, h('span', { class: `ph-ico a-${a}`, html: APP_ICON[a] }, d), h('span', {}, this.w.app[a])); }));
    return { body: [h('div', { class: 'ph-paperbox', html: WALLPAPER }), h('div', { class: 'ph-lock' }, time, day, way), apps], tick: () => {
      const d = new Date(), m = d.getHours() * 60 + d.getMinutes(); if (m !== min) { min = m; time.textContent = d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false }); const s = d.toLocaleDateString(this.lang === 'en' ? 'en-GB' : 'vi-VN', { weekday: 'long', day: 'numeric', month: 'long' }); day.textContent = s[0].toUpperCase() + s.slice(1); }
      const n = waiting(this.api.state).length, b = dots.get('book')!, s = `${this.sign()}|${n}`; if (s === was) return; was = s; b.hidden = !n; b.textContent = String(n); way.replaceChildren(...[this.going()].filter(e => !!e));
    } };
  }

  // ---- the map
  private view: MapView | null = null; private kind: SpotKind | null = null;
  private map(): Page {
    const m = this.w.map, view = this.view = new MapView(this.api, this.name, (at, s) => this.aim({ ...at, by: s ? (s.kind === 'vehicle' ? 'vehicle' : 'place') : 'map', ...(s && { id: s.id }) })); view.filter = this.kind; view.cv.setAttribute('role', 'img'); view.cv.setAttribute('aria-label', m.plan);
    const say = h('div', { class: 'pmap-say', role: 'status' }), list = h('ul', { class: 'pmap-list' }), chips = h('div', { class: 'pmap-chips', role: 'group', 'aria-label': m.near }, ...[null, ...KINDS].map(k => h('button', { type: 'button', 'aria-pressed': String(this.kind === k), 'data-k': k ?? '', onclick: e => { this.kind = view.filter = k; for (const b of chips.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); was = ''; } }, k ? m.kinds[k] : m.all)));
    const tool = (label: string, icon: string, f: () => void) => h('button', { type: 'button', 'aria-label': label, onclick: f }, svg(icon)); let was = '', seen = '';
    const rows = () => {
      const t = this.api.target(), all = spotsOf(this.api.state).filter(s => !s.bare && (!this.kind || s.kind === this.kind)).map(s => ({ s, d: this.dist(s) })).filter(o => o.s.id !== 'isle:town' || o.d > 250).sort((a, b) => Number(b.s.kind === 'vehicle') - Number(a.s.kind === 'vehicle') || a.d - b.d), now = `${this.kind}|${t?.id}|${all.map(o => o.s.id + this.far(o.d)).join()}`; if (now === was) return; was = now;
      const a = document.activeElement as HTMLElement | null, id = list.contains(a) ? a!.dataset.id : null; list.replaceChildren(...all.map(({ s, d }) => h('li', {}, h('button', { type: 'button', 'data-id': s.id, 'aria-pressed': String(t?.id === s.id), onclick: () => { this.aim({ x: s.x, z: s.z, by: s.kind === 'vehicle' ? 'vehicle' : 'place', id: s.id }); view.frame(s); } }, h('i', { style: `background:${TINT[s.kind]}` }), h('span', {}, h('b', {}, this.name(s)), h('small', {}, m.kinds[s.kind])), h('em', { class: 'k-num' }, this.far(d)))))); if (id) list.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)?.focus({ preventScroll: true });
    };
    return { body: [h('div', { class: 'pmap' }, h('div', { class: 'pmap-view' }, view.cv, h('div', { class: 'pmap-tools' }, tool(m.plus, I.plus, () => view.zoom(1.5)), tool(m.minus, I.minus, () => view.zoom(1 / 1.5)), tool(m.centre, I.centre, () => view.centre()))), h('div', { class: 'pmap-side' }, say, chips, list))], tick: () => {
      view.draw(); const s = this.sign(); if (s !== seen || !say.firstChild) { seen = s; say.replaceChildren(this.going() ?? h('p', {}, m.none)); } rows();
    } };
  }

  // ---- the bank
  private bank(): Page {
    const b = this.w.bank, day = (t: number) => { const d = new Date(t), n = new Date(); const k = Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime() - new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()) / 864e5); return k <= 0 ? b.today : k === 1 ? b.yesterday : d.toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric' }); };
    const what = (e: Entry): string | null => { const r = e.ref; if (!r) return null; if (e.why === 'parcel' || e.why === 'fare') return BUILDINGS[+r] ? this.house(+r) : null; if (e.why === 'fish') return FISH.some(f => f.id === r) ? this.t.fish[r as keyof Strings['fish']] : null; if (isVehicle(r)) return VEHICLES[r].name; if (e.why === 'gear') return isGear(r) ? gearName(r, this.lang) : null; if (e.why === 'home') return homeOf(r)?.[this.lang] ?? null; if (e.why === 'clothes') { const [slot, id] = r.split(':'); return itemOf(slot as Parameters<typeof itemOf>[0], id)?.[this.lang] ?? null; } return null; };
    return this.live(() => { const s = this.api.state; return `${s.money}|${s.bank.list[0]?.t}|${s.bank.list.length}|${s.police.owed.length}`; }, () => {
      const s = this.api.state, d = bankToday(s.bank); return [
        h('div', { class: 'pb-card' }, h('small', {}, b.have), h('b', { class: 'k-num' }, vnd(this.lang, Math.floor(s.money))), h('span', { class: 'pb-rule' }), h('div', {}, h('span', {}, h('small', {}, b.in), h('em', { class: 'k-num ph-plus' }, `+${vndShort(this.lang, d.in)}`)), h('span', {}, h('small', {}, b.out), h('em', { class: 'k-num' }, d.out ? `−${vndShort(this.lang, d.out)}` : vnd(this.lang, 0))))),
        ...this.tickets(), h('h3', {}, b.last), s.bank.list.length ? h('ul', { class: 'ph-rows' }, ...s.bank.list.map(e => { const q = what(e), at = new Date(e.t); return h('li', {}, h('span', {}, h('b', {}, b.why[e.why]), h('small', {}, [q, `${day(e.t)} ${at.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false })}`].filter(Boolean).join(' · '))), h('em', { class: `k-num${e.n > 0 ? ' ph-plus' : ''}` }, `${e.n > 0 ? '+' : '−'}${vnd(this.lang, Math.abs(e.n))}`)); })) : h('p', { class: 'ph-none' }, b.none)];
    });
  }

  /** What a camera or a lost chase left behind (src/police). */
  private tickets() {
    const s = this.api.state, w = POLICE[this.lang]; return !s.police.owed.length ? [] : [h('h3', {}, w.owed), h('ul', { class: 'ph-rows' }, ...s.police.owed.map((t, i) => h('li', {}, h('span', {}, h('b', {}, w.what[t.what]), h('small', {}, `${w.on[t.on]} · ${new Date(t.at).toLocaleString('vi-VN', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })}`)), h('button', { type: 'button', class: 'ph-fine', onclick: () => this.api.police?.settle(i) }, `${w.pay} ${vnd(this.lang, due(t, s.money).sum)}`))))];
  }

  // ---- jobs
  private jobs(): Page {
    const j = this.w.jobs, { lang } = this, row = (id: string, icon: string, name: string, sub: string, pay: string, to: Target | null, on = false) => { const t = this.api.target(), mine = !!t && !!to && Math.hypot(t.x - to.x, t.z - to.z) < 3; return h('li', { class: on ? 'on' : '' }, h('button', { type: 'button', 'data-id': id, 'aria-pressed': String(mine), 'aria-disabled': String(!to), onclick: () => { if (to) this.aim(to); } }, svg(icon, 'ico pj-ico'), h('span', {}, h('b', {}, name), h('small', {}, sub), h('em', { class: 'k-num ph-plus' }, pay)), to && h('span', { class: 'pj-go' }, svg(I.way), h('i', { class: 'k-num' }, this.far(mine ? t!.left : this.dist(to)))))); };
    return this.live(() => { const v = this.api.town(), s = this.api.state, a = this.api.link.at(); return `${this.sign()}|${s.gear.own}|${s.gear.bait > 0}|${v?.carry?.to}|${v?.carry?.tip}|${v?.fare?.to}|${v?.fare?.tip}|${v?.stars}|${s.garage.out?.id}|${Math.round(a.x / 3)},${Math.round(a.z / 3)}`; }, () => {
      const v = this.api.town(), s = this.api.state, w = s.town, lv = (k: 'parcel' | 'taxi' | 'fish') => jobLevel(w, k), near = STARS.map((q, i) => ({ i, x: q[0], z: q[1] })).filter(q => !w.stars.includes(q.i)).sort((a, b) => this.dist(a) - this.dist(b))[0], now = v?.carry ?? v?.fare, at = this.api.target();
      const [p0, p1] = payOf('parcel', lv('parcel'), !lacks(s.gear, 'far')), [f0, f1] = payOf('taxi', lv('taxi')), bike = s.garage.owned.some(o => isVehicle(o.id) && groupOf(o.id) === 'bike'), o = s.garage.out, ride: Target | null = !bike ? null : o && groupOf(o.id) === 'bike' ? { x: o.x, z: o.z, by: 'vehicle', id: `vehicle:${o.id}` } : { ...SHOWROOM.garage, by: 'place', id: 'garage' };
      const here = this.api.link.at(), nf = lacks(s.gear, 'fish'), nt = bike ? lacks(s.gear, 'taxi') : null, shop = (g: GearId) => sellerOf(g, here.x, here.z), sold = (g: GearId) => `${GEAR_WORDS[lang].need(GEAR_WORDS[lang].it[g][0])}: ${gearAt(g, shop(g).id, lang)}`, buy = (g: GearId): Target => ({ x: shop(g).x, z: shop(g).z, by: 'place', id: shop(g).id });
      const money = (a: number, b: number) => j.from(vnd(lang, a), vnd(lang, b)), P = { x: POST.x - 0.9, z: POST.z + 1.5 };
      return [now ? h('h3', {}, j.now) : h('p', { class: 'ph-tip' }, j.pick), now ? h('ul', { class: 'pj' }, row('now', v!.carry ? ICON.parcel : ICON.bike, v!.carry ? j.carry(this.house(now.to)) : j.fare(this.house(now.to)), j.tip(vnd(lang, now.tip)), vnd(lang, now.pay), at?.by === 'job' ? at : this.api.link.job(), true)) : null, now ? h('h3', {}, j.more) : null,
        h('ul', { class: 'pj' },
          ...(v?.carry ? [] : [row('parcel', ICON.parcel, `${j.parcel} · ${j.level(lv('parcel'))}`, j.parcelSub, money(p0, p1), { ...P, by: 'place', id: 'post' })]),
          row('fish', ICON.fish, `${j.fish} · ${j.level(lv('fish'))}`, nf ? sold(nf) : j.fishSub, j.up(vnd(lang, payOf('fish', lv('fish'))[0])), nf ? buy(nf) : { x: 34, z: -203.2, by: 'place', id: 'fish' }),
          ...(v?.fare ? [] : [row('taxi', ICON.bike, `${j.taxi} · ${j.level(lv('taxi'))}`, nt ? sold(nt) : bike ? j.taxiSub : j.taxiNeed, money(f0, f1), nt ? buy(nt) : ride)]),
          row('stars', ICON.star, j.stars, near ? j.starsSub(w.stars.length, STARS.length) : j.starsAll, j.each(vnd(lang, STAR_PAY)), near ? { x: near.x, z: near.z, by: 'place', id: 'stars' } : null))].filter(e => !!e);
    });
  }

  // ---- the notebook, in short
  private book(): Page {
    const b = this.t.book, x = this.w.book, one = (m: Mission, key: string, week: boolean) => { const g = goalOf(m, week), done = isDone(m, week), need = gearFor(this.api.state, m.id), gift = giftOf(this.api.state, key), money = (v: number) => (m.id === 'tips' ? vndShort(this.lang, v) : num(this.lang, Math.floor(v))); return h('li', { class: done ? 'done' : '' }, h('span', {}, h('b', {}, b.task[m.id](goalText(this.lang, m.id, g))), need && !done ? h('small', {}, `${GEAR_WORDS[this.lang].need(GEAR_WORDS[this.lang].it[need][0])}: ${gearAt(need, sellerOf(need, this.api.link.at().x, this.api.link.at().z).id, this.lang)}`) : null, h('span', { class: 'ph-line' }, h('i', { style: `transform:scaleX(${Math.min(1, m.n / g).toFixed(3)})` })), h('small', { class: 'k-num' }, m.got ? b.got : `${money(Math.min(m.n, g))} / ${money(g)}`)), gift && h('button', { class: 'ph-take', type: 'button', 'data-id': key, onclick: () => { const q = this.api.claim(key); if (q) this.told = q.coins ? b.taken(vnd(this.lang, q.coins), q.stamps) : b.takenStamps(q.stamps); } }, b.take)); };
    return this.live(() => { const m = this.api.state.book.missions; return `${this.told}|${waiting(this.api.state).join()}|${m.day.map(q => `${q.id}${Math.floor(q.n)}${q.got}`).join()}|${m.week?.id}${Math.floor(m.week?.n ?? 0)}${m.week?.got}`; }, () => {
      const m = this.api.state.book.missions, n = waiting(this.api.state).length; return [h('p', { class: `ph-tip${this.told ? ' good' : ''}`, role: 'status' }, this.told || x.waits(n)), h('h3', {}, b.day), h('ul', { class: 'ph-rows pk' }, ...(m.day.length ? m.day.map((q, i) => one(q, `day:${i}`, false)) : [h('li', {}, h('small', {}, b.rest))])), h('h3', {}, b.week), h('ul', { class: 'ph-rows pk' }, m.week ? one(m.week, 'week', true) : h('li', {}, h('small', {}, b.restWeek))),
        h('button', { class: 'ph-main', type: 'button', 'data-first': true, 'data-id': 'whole', onclick: () => this.api.openBook() }, x.whole)];
    });
  }

  // ---- vehicles
  private garage(): Page {
    const g = this.w.garage; for (const o of this.api.state.garage.owned) if (isVehicle(o.id)) this.api.plateOf(o.id); // bought before there were numbers: it gets its own now
    return this.live(() => { const s = this.api.state.garage, a = this.api.link.at(); return `${s.owned.map(o => o.id + o.paint + o.plate).join()}|${s.out?.id}|${s.out?.x}|${s.out?.z}|${this.sign()}|${Math.round(a.x / 3)},${Math.round(a.z / 3)}|${this.api.link.riding()}`; }, () => {
      const s = this.api.state.garage, out = s.out, t = this.api.target(), all = s.owned.filter(o => isVehicle(o.id)).sort((a, b) => Number(b.id === out?.id) - Number(a.id === out?.id)); if (!all.length) return [h('p', { class: 'ph-none' }, g.none)];
      return [h('ul', { class: 'pg' }, ...all.map(o => { const here = out?.id === o.id, on = here && this.api.link.riding(), to: Target = here ? { x: out!.x, z: out!.z, by: 'vehicle', id: `vehicle:${o.id}` } : { ...SHOWROOM.garage, by: 'place', id: 'garage' }, p = paintOf(o.id, o.paint), c = p ? `#${p.body.toString(16).padStart(6, '0')}` : '#cfd6d1', mine = !!t && t.id === to.id;
        return h('li', { class: here ? 'on' : '' }, h('span', { class: 'pg-pic', style: `color:${c}`, html: SIDE_VIEW[groupOf(o.id)] }), h('span', {}, h('b', {}, VEHICLES[o.id].name), h('small', {}, [p?.[this.lang], on ? g.on : here ? g.out(this.where(out!)) : g.in].filter(Boolean).join(' · ')), !!o.plate && h('span', { class: 'pg-plate k-num', role: 'img', 'aria-label': `${g.plate} ${o.plate}` }, o.plate)), !on && h('button', { class: 'pj-go', type: 'button', 'data-id': o.id, 'aria-pressed': String(mine), 'aria-label': here ? g.to : g.shop, onclick: () => this.aim(to) }, svg(I.way), h('i', { class: 'k-num' }, this.far(mine ? t!.left : this.dist(to))))); }))];
    });
  }

  // ---- music
  private music(): Page {
    const m = this.w.music, { api } = this, page = this.live(() => `${api.link.station}`, () => {
      const on = api.link.station, last = (on ?? this.heard) as Station, step = (d: number) => { api.link.station = this.heard = STATIONS[(STATIONS.indexOf(last) + d + STATIONS.length) % STATIONS.length]; }; this.heard = last;
      return [h('div', { class: `ps-now s-${last}${on ? ' on' : ''}` }, h('div', { class: 'ps-art', 'aria-hidden': 'true' }, ...Array.from({ length: 5 }, () => h('i'))), h('small', { role: 'status' }, on ? m.on : m.quiet), h('b', {}, m.name[last][0]), h('p', {}, m.name[last][1]), h('div', { class: 'ps-keys' }, h('button', { type: 'button', 'data-id': 'prev', 'aria-label': m.prev, onclick: () => step(-1) }, svg(I.prev)), h('button', { class: 'big', type: 'button', 'data-id': 'play', 'data-first': true, 'aria-label': on ? m.pause : m.play, onclick: () => { api.link.station = on ? null : last; } }, svg(on ? I.stop : I.play)), h('button', { type: 'button', 'data-id': 'next', 'aria-label': m.next, onclick: () => step(1) }, svg(I.next)))),
        h('ul', { class: 'ps-list', 'aria-label': m.stations }, ...STATIONS.map(s => h('li', {}, h('button', { type: 'button', 'data-id': s, 'aria-pressed': String(on === s), onclick: () => { api.link.station = s; } }, h('span', {}, h('b', {}, m.name[s][0]), h('small', {}, m.name[s][1]))))))];
    });
    return { body: [...page.body, this.slider('music', m.volume)], tick: page.tick };
  }
  private heard: Station = 'bay';
  private slider(key: 'volume' | 'music' | 'voice' | 'sensitivity' | 'fov', label: string, min = 0, max = 1, step = 0.05, say = (v: number) => `${Math.round(v * 100)}%`): HTMLElement {
    const v = this.api.settings[key], out = h('output', { class: 'k-num' }, say(v)), i = h('input', { type: 'range', min, max, step, value: v, 'data-id': key }), paint = () => { i.style.setProperty('--v', `${((+i.value - min) / (max - min)) * 100}%`); i.setAttribute('aria-valuetext', say(+i.value)); };
    i.addEventListener('input', () => { this.api.setSetting(key, +i.value); out.textContent = say(+i.value); paint(); }); paint(); return h('label', { class: 'ph-slide' }, h('span', {}, label), out, i);
  }

  // ---- gestures and settings
  private moves(): Page { return { body: [h('p', { class: 'ph-tip' }, this.w.moves), h('ul', { class: 'pj pv' }, ...MOVES.map((m, i) => h('li', {}, h('button', { type: 'button', 'data-first': i === 0, onclick: () => { this.shut(); this.api.emote(m); } }, h('span', {}, h('b', {}, this.t.emotes[m])), h('kbd', { class: 'k-key' }, String(i + 1))))))] }; }
  private settings(): Page {
    const { api, t, w } = this, s = api.settings, pick = <K extends keyof Settings>(key: K, label: string, list: readonly (readonly [Settings[K], string])[], set = (v: Settings[K]) => api.setSetting(key, v)) => { const box = h('div', { class: 'ph-pick', role: 'group', 'aria-label': label }, ...list.map(([v, n]) => h('button', { type: 'button', 'aria-pressed': String(s[key] === v), 'data-id': `${key}-${v}`, onclick: e => { const b = e.currentTarget as HTMLElement; set(v); for (const o of box.children) o.setAttribute('aria-pressed', String(o === b)); } }, n))); return h('div', { class: 'ph-set' }, h('span', {}, label), box); };
    return { body: [h('h3', {}, w.set.sound), this.slider('volume', t.volume), this.slider('music', w.music.volume), this.slider('voice', t.voice), pick('subs', t.subs, [[true, t.on], [false, t.off]]), h('h3', {}, w.set.view), pick('view', t.viewMode, [['third', t.viewModes.third], ['first', t.viewModes.first]]), this.slider('sensitivity', t.sensitivity, 0.2, 3, 0.1, v => `${num(this.lang, Math.round(v * 10) / 10)} x`), this.slider('fov', t.fov, 55, 95, 1, v => `${v}°`), pick('invertY', t.invertY, [[false, t.off], [true, t.on]]),
      h('h3', {}, w.set.screen), pick('quality', t.quality, (['auto', 'low', 'medium', 'high', 'ultra'] as const).map(q => [q, t.q[q]] as const)), pick('lang', t.language, [['vi', 'Tiếng Việt'], ['en', 'English']], v => this.setLang(v))] };
  }

  // ---- the camera takes the whole screen
  private shotUrl = ''; private self = false; private mag = 1; private poseRow: HTMLElement | null = null; private zoomBar: HTMLInputElement | null = null; private flipBtn: HTMLElement | null = null; private busy = false;
  private camera(on: boolean): void {
    if (on === !!this.cam) return; this.el.classList.toggle('shooting', on); document.documentElement.classList.toggle('ph-shooting', on); this.api.link.photo(on); if (!on) { this.cam!.remove(); this.cam = null; return; }
    const c = this.w.camera, L = this.api.link; this.self = false; this.mag = 1; let drag: { id: number; x: number; y: number } | null = null; const last = h('button', { class: 'pc-last', type: 'button', 'aria-label': c.last, hidden: !this.shotUrl, onclick: () => this.show() });
    this.zoomBar = h('input', { type: 'range', min: 1, max: 4, step: 0.1, value: 1, 'aria-label': c.zoom }); this.zoomBar.addEventListener('input', () => this.zoom(+this.zoomBar!.value));
    this.poseRow = h('div', { class: 'pc-poses', role: 'group', 'aria-label': c.pose, hidden: true }, ...[null, ...MOVES].map(m => h('button', { type: 'button', 'aria-pressed': String(!m), onclick: e => { L.pose(m as Emote | null); for (const b of this.poseRow!.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); } }, m ? this.t.emotes[m] : c.none)));
    const pad = h('div', { class: 'pc-pad' }); pad.addEventListener('pointerdown', e => { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { pad.setPointerCapture(e.pointerId); } catch { /* already gone */ } });
    pad.addEventListener('pointermove', e => { if (!drag || drag.id !== e.pointerId) return; const k = 0.0042 / this.mag; L.aim((e.clientX - drag.x) * -k, (e.clientY - drag.y) * -k); drag.x = e.clientX; drag.y = e.clientY; }); for (const n of ['pointerup', 'pointercancel'] as const) pad.addEventListener(n, () => { drag = null; }); pad.addEventListener('wheel', e => { e.preventDefault(); this.zoom(this.mag * Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
    if (this.shotUrl) last.style.backgroundImage = `url(${this.shotUrl})`;
    this.cam = h('div', { class: 'pc' }, pad, h('div', { class: 'pc-grid', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i')), h('button', { class: 'pc-x', type: 'button', 'aria-label': c.leave, onclick: () => this.go(null) }, svg(ICON.close)), h('p', { class: 'pc-tip' }, c.drag), this.poseRow,
      h('div', { class: 'pc-low' }, h('label', { class: 'pc-zoom' }, svg(I.minus), this.zoomBar, svg(I.plus)), h('div', { class: 'pc-keys' }, last, h('button', { class: 'pc-shoot', type: 'button', 'data-first': true, 'aria-label': c.shoot, onclick: () => void this.shoot() }), this.flipBtn = h('button', { class: 'pc-flip', type: 'button', 'aria-label': c.flip, onclick: () => this.flip() }, svg(I.flip)))), h('div', { class: 'pc-flash' })); this.el.append(this.cam);
  }
  private zoom(v: number): void { this.mag = Math.min(4, Math.max(1, v)); this.api.link.zoom(this.mag); if (this.zoomBar) { this.zoomBar.value = String(this.mag); this.zoomBar.style.setProperty('--v', `${((this.mag - 1) / 3) * 100}%`); } }
  private flip(): void { this.self = !this.self; this.zoom(1); this.api.link.selfie(this.self); this.poseRow!.hidden = !this.self; this.poseRow!.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(!i))); this.flipBtn!.setAttribute('aria-label', this.self ? this.w.camera.back : this.w.camera.flip); }
  private async shoot(): Promise<void> {
    if (this.busy || this.cam?.querySelector('.pc-show')) return; this.busy = true; const b = await this.api.link.shoot(); this.busy = false; if (!this.cam) return; const tip = this.cam.querySelector('.pc-tip')!; if (!b) { tip.textContent = this.w.camera.fail; return; }
    if (this.shotUrl) URL.revokeObjectURL(this.shotUrl); this.shotUrl = URL.createObjectURL(b); replay(this.cam.querySelector('.pc-flash')!, 'go'); const l = this.cam.querySelector<HTMLElement>('.pc-last')!; l.hidden = false; l.style.backgroundImage = `url(${this.shotUrl})`; this.show();
  }
  /** The picture as it came out. Pictures stay on this device. */
  private show(): void {
    if (!this.cam || !this.shotUrl) return; const c = this.w.camera, d = new Date(), two = (n: number) => String(n).padStart(2, '0'), said = h('p', { role: 'status' }), more = h('button', { class: 'k-go', type: 'button', onclick: () => { box.remove(); this.cam?.querySelector<HTMLElement>('.pc-shoot')?.focus(); } }, c.more);
    const box = h('div', { class: 'pc-show' }, h('img', { src: this.shotUrl, alt: c.alt }), h('div', {}, h('a', { class: 'k-go', href: this.shotUrl, download: `pollan-world-${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}-${two(d.getHours())}${two(d.getMinutes())}.jpg`, onclick: () => { said.textContent = c.saved; } }, svg(I.save), c.save), more, said)); this.cam.append(box); more.focus({ preventScroll: true });
  }
  private camKey(c: string, el: HTMLElement | null): boolean {
    if (this.cam?.querySelector('.pc-show')) return false; const L = this.api.link, d = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[c];
    if (d && !(el instanceof HTMLInputElement)) { L.aim(d[0] * 0.05 / this.mag, d[1] * 0.04 / this.mag); return true; } if (c === 'Equal' || c === 'NumpadAdd') { this.zoom(this.mag * 1.25); return true; } if (c === 'Minus' || c === 'NumpadSubtract') { this.zoom(this.mag / 1.25); return true; } if (c === 'KeyF') { this.flip(); return true; } return false;
  }
}
