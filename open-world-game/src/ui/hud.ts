/** What is on screen while playing. The rule: nothing that does not matter right now. The round map stays; the task, the money, the level, the place and the keys come when they change and go again. Writes to the page only when a value changes. */
import { sellerOf } from '../core/gear.ts';
import { GEAR_WORDS, gearAt } from './gear.ts';
import './look.css';
import './hud.css';
import { ISLAND } from '../core/config.ts';
import { STARS } from '../core/jobs.ts';
import { playerLevel } from '../core/levels.ts';
import { BUILDINGS } from '../core/town.ts';
import type { DriveHud, GameApi, TownCard } from '../core/types.ts';
import { homeOf } from '../home/home.ts';
import { FIRST, VEHICLES } from '../vehicles/garage.ts';
import { titleNow } from '../core/feats.ts';
import { h, reducedMotion, replay, svg } from './dom.ts';
import { RoundMap, SEAT, type Mark } from './hudmap.ts';
import { ICON } from './icons.ts';
import { toNext, Tracker } from './objective.ts';
import { vnd, vndShort } from './strings.ts';
import type { Lang, Strings } from './strings.ts';
import { ISLAND_MAP } from './islandmap.ts';
import { whereAt } from '../island/underfoot.ts';
import { targetName } from './phone/names.ts';
import { WORDS } from './phone/words.ts';
import { TOWN_MAP } from './townmap.ts';

type WalkKey = 'move' | 'look' | 'cut' | 'sprint' | 'jump' | 'view' | 'stop' | 'emote' | 'closet' | 'book' | 'phone' | 'map';
type RideKey = 'gas' | 'steer' | 'brake' | 'hand' | 'horn';
export type HintId = WalkKey | RideKey | 'track' | 'keys' | 'out';
const HINT_KEY = 'bennang-hints';
/** Shown to new players in this order, two at a time. */
const WALK: readonly HintId[] = ['move', 'look', 'sprint', 'jump', 'phone', 'map', 'emote', 'book', 'closet', 'view', 'stop'], RIDE: readonly HintId[] = ['gas', 'steer', 'brake', 'hand', 'horn', 'view'];
/** Seconds a hint may stand there unused before it steps aside for the next one. */
const PATIENCE = 20;

/** Keys the player has used at least once, or has seen for long enough. Kept in the browser. */
export class Hints {
  private done: Set<HintId>; private shown = new Map<HintId, number>();
  constructor() { let l: unknown = []; try { l = JSON.parse(localStorage.getItem(HINT_KEY) ?? '[]'); } catch { /* first visit */ } this.done = new Set(Array.isArray(l) ? l as HintId[] : []); }
  has(id: HintId) { return this.done.has(id); }
  use(id: HintId) { if (!this.done.has(id)) { this.done.add(id); this.save(); } }
  see(id: HintId, dt: number, most = PATIENCE) { const t = (this.shown.get(id) ?? 0) + dt; this.shown.set(id, t); if (t > most) this.use(id); }
  clear() { this.done.clear(); this.shown.clear(); this.save(); }
  private save() { try { localStorage.setItem(HINT_KEY, JSON.stringify([...this.done])); } catch { /* storage blocked */ } }
}

const ME = '<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="M0-9 6.500 7.500Q0 3.500-6.500 7.500Z"/></svg>';
/** Three quarters of a circle: a hairline for the whole speed, a brighter one for the speed now. */
const ARC = '<svg viewBox="0 0 100 100" aria-hidden="true"><path class="d-rail" d="M15.350 84.650A49 49 0 1 1 84.650 84.650"/><path class="d-now" pathLength="100" d="M15.350 84.650A49 49 0 1 1 84.650 84.650"/></svg>';

const CHEAPEST = Object.values(VEHICLES).filter(v => v.id !== FIRST.id).reduce((a, b) => (b.price < a.price ? b : a));

/** Every control in words, for the pause menu: keys at a desk, fingers on a phone (one of the two is hidden by title.css). */
export function controls(t: Strings): HTMLElement {
  const x = t.hud, k = (s: string) => h('kbd', {}, s), row = (keys: Node[], name: string) => h('li', {}, h('span', { class: 'ks' }, ...keys), h('span', {}, name)), g = t.hint, r = t.driveHint;
  const block = (title: string, ...rows: HTMLElement[]) => h('section', {}, h('h3', {}, title), h('ul', {}, ...rows)), walk = ['W', 'A', 'S', 'D'];
  return h('div', { class: 'controls' },
    h('div', { class: 'by-keys' },
      block(x.walk, row(walk.map(k), g.move), row([h('span', { class: 'kw' }, t.keys.mouse)], g.look), row([k('Shift')], g.sprint), row([k('Space')], g.jump), row([k('E')], x.use), row([k('T')], x.other), row([k('P')], g.phone), row([k('M')], g.map), row([k('G')], g.emote), row([k('C')], g.closet), row([k('B')], g.book), row([k('V')], g.view), row([k('Tab')], x.keys)),
      block(x.ride, row([k('W')], r.gas), row([k('S')], r.brake), row([k('A'), k('D')], r.steer), row([k('Space')], r.hand), row([k('H')], r.horn), row([k('E')], x.out))),
    h('div', { class: 'by-touch' }, block(x.controls, ...x.fingers.map(([a, b]) => h('li', {}, h('b', {}, a), h('span', {}, b))))));
}

export class Hud {
  readonly el: HTMLElement;
  readonly purse: HTMLElement; readonly prompt: HTMLButtonElement; readonly pTitle = h('strong'); readonly pSub = h('span', { class: 'p-sub' }); readonly pPrice = h('span', { class: 'p-price' });
  readonly emotes: HTMLElement; readonly book: HTMLButtonElement; readonly bookN = h('i', { class: 'book-dot' });
  private api: GameApi; private t: Strings; private lang: Lang; private hints: Hints;
  private last = new Map<string, unknown>();
  private map = new RoundMap(ISLAND.on ? ISLAND_MAP : TOWN_MAP); private track = new Tracker();
  private mini: HTMLElement; private me: HTMLElement; private lv = h('b'); private lvBar = h('i'); private you: HTMLElement;
  private area: HTMLElement; private areaName = h('strong'); private areaSub = h('span', { class: 'area-sub' }); private rank = h('p', { class: 'todo-rank', hidden: true });
  private todo: HTMLElement; private goName = h('h2'); private goFar = h('b', { class: 'k-num' }); private goSub = h('p', { class: 'go-sub' }); private goJob = h('p', { class: 'go-job', hidden: true }); private pick: HTMLElement; private aim: HTMLElement; private aimName = h('span'); private aimSum = h('b', { class: 'k-num' });
  private money = h('span', { class: 'n', 'aria-hidden': 'true' }); private delta = h('div', { class: 'delta', 'aria-hidden': 'true' });
  private drive: HTMLElement; private face = h('div', { class: 'face', html: ARC }); private kph = h('b'); private gear = h('span', { class: 'gear' }); private who = h('div', { class: 'who' }); private leaveTxt = h('span');
  private now = this.face.querySelector<SVGElement>('.d-now')!; private outTip: HTMLElement;
  private tips: HTMLElement; private tip = new Map<HintId, HTMLElement>(); private keys: HTMLElement; private look: HTMLElement; private thumbs: HTMLElement[];
  private shown = -1; private truth = -1; private begun = false; private sum = 0; private sumFor = 0;
  private mapIn = 0; private mapEye = { x: 1e9, z: 0, yaw: 0, key: '' }; private mapWhole = false; private wayOf: unknown = null; private wayN = 0; private reach = 46; private slow = 0;
  private placeNow = ''; private placeSaid = ''; private placeFor = 0; private placeLeft = 0; private keysLeft = 0; private card: TownCard | null = null;
  /** Seconds each part still stays. */
  private moneyFor = 5; private goalOpen = 0; private goalFor = 0; private youFor = 0; private allFor = 0; private spotAt = { x: -1, y: -1, side: 0 };
  driving = false;

  /** time of day, on the rim of the round map */ private hour: HTMLElement;
  constructor(api: GameApi, t: Strings, lang: Lang, hints: Hints, act: { tray(): void; emotes: HTMLElement[] }) {
    this.api = api; this.t = t; this.lang = lang; this.hints = hints;
    const k = (s: string) => h('kbd', {}, s), x = t.hud;

    this.me = h('span', { class: 'mini-me', html: ME }); this.hour = h('span', { class: 'mini-hour' });
    this.mini = h('div', { class: 'mini' }, this.map.canvas, h('i', { class: 'ring' }), this.me, this.hour, h('button', { class: 'mini-tap', type: 'button', tabindex: -1, 'aria-label': x.show, onclick: () => this.showAll() }));
    this.area = h('div', { class: 'area' }, this.areaName, this.areaSub);
    this.you = h('div', { class: 'you' }, this.lv, h('span', { class: 'lv-bar' }, this.lvBar), this.rank);

    this.pick = h('button', { class: 'pick', type: 'button', tabindex: -1, 'aria-label': x.other, onclick: () => this.other() }, k('T'), h('span', {}, x.other));
    this.todo = h('div', { class: 'todo', hidden: true }, h('div', { class: 'go-line' }, h('i', { class: 'go-dot', 'aria-hidden': 'true' }), this.goName, this.goFar), this.goJob, h('div', { class: 'go-more' }, this.goSub, this.pick, h('span', { class: 'tap', 'aria-hidden': 'true' }, x.tap)), this.aim = h('div', { class: 'aim', hidden: true }, this.aimName, this.aimSum, h('i')));

    this.purse = h('div', { class: 'purse', role: 'img' }, this.money);
    const round = (cls: string, label: string, icon: string, go: () => void, ...more: Node[]) => h('button', { class: `hud-btn ${cls}`, type: 'button', 'aria-label': label, onclick: go }, svg(icon), ...more);
    this.book = round('hud-book', WORDS[lang].open(0), ICON.phone, () => api.openPhone(), this.bookN, k('P'));
    const row = h('div', { class: 'hud-row' }, this.book, round('hud-pause', t.pause, ICON.pause, () => dispatchEvent(new CustomEvent('catco:pause'))));

    this.prompt = h('button', { class: 'prompt', type: 'button', hidden: true, tabindex: -1, onclick: () => api.interact() }, h('span', { class: 'p-key' }, k('E')), h('span', { class: 'p-txt' }, this.pTitle, this.pSub), this.pPrice);
    this.emotes = h('div', { class: 'emotes', role: 'group', 'aria-label': t.hint.emote, hidden: true }, ...act.emotes);

    this.outTip = h('button', { class: 'drive-exit', type: 'button', tabindex: -1, onclick: () => api.leaveVehicle() }, svg(ICON.exit), k('E'), this.leaveTxt);
    this.drive = h('div', { class: 'drive', hidden: true }, this.who, this.face, h('div', { class: 'kph', role: 'img' }, this.kph, h('small', {}, 'km/h')), this.gear, this.outTip);

    this.look = h('span', { class: 'kw' }, t.keys.mouse);
    const keysOf: Record<HintId, Node[]> = { move: ['W', 'A', 'S', 'D'].map(k), look: [this.look], cut: [k('F')], sprint: [k('Shift')], jump: [k('Space')], view: [k('V')], emote: [k('G')], closet: [k('C')], book: [k('B')], phone: [k('P')], map: [k('M')], stop: [k('Esc')], gas: [k('W')], steer: [k('A'), k('D')], brake: [k('S')], hand: [k('Space')], horn: [k('H')], track: [k('T')], keys: [k('Tab')], out: [k('E')] };
    const name = (id: HintId) => (id === 'keys' ? x.keys : id === 'track' ? x.other : id === 'out' ? x.out : id in t.hint ? t.hint[id as WalkKey] : t.driveHint[id as RideKey]);
    const line = (id: HintId) => h('li', {}, h('span', { class: 'ks' }, ...keysOf[id].map(n => n.cloneNode(true))), h('span', {}, name(id)));
    for (const id of [...new Set([...WALK, ...RIDE, 'keys' as const])]) this.tip.set(id, line(id));
    this.tips = h('ul', { class: 'hints' }, ...this.tip.values());
    const block = (title: string, ids: readonly HintId[]) => h('section', {}, h('h3', {}, title), h('ul', {}, ...ids.map(line)));
    this.keys = h('div', { class: 'keys', hidden: true }, block(x.walk, [...WALK, 'track']), block(x.ride, [...RIDE, 'out']));
    this.thumbs = [h('span', { class: 'th th-move' }, t.touchMove), h('span', { class: 'th th-look' }, t.touchLook)];

    this.el = h('div', { class: 'hud', hidden: true }, this.mini, h('div', { class: 'mini-side' }, this.area, this.you), this.todo, h('div', { class: 'hud-tr' }, row, this.purse, this.delta), this.drive, this.tips, ...this.thumbs, this.prompt, this.emotes, this.keys);
  }

  private changed(k: string, v: unknown): boolean { if (this.last.get(k) === v) return false; this.last.set(k, v); return true; }
  /** The next thing to do from the list. */
  other(): void { if (this.card) { this.hints.use('track'); this.track.next(this.card.rows); const n = this.track.look(this.card.rows), r = n.list[n.at], to = !r ? null : r.id === 'parcel' || r.id === 'fish' || r.id === 'stars' ? { x: r.x, z: r.z, by: 'place' as const, id: r.id === 'parcel' ? 'post' : r.id } : this.api.link.job(); if (to) this.api.aim(to); this.goalOpen = 6; this.goalFor = 12; } }
  /** All keys at once, for a while. */
  allKeys(on = this.keys.hidden): void { this.keys.hidden = !on; this.keysLeft = on ? 15 : 0; if (on) this.hints.use('keys'); this.showAll(on ? 15 : 0); }
  /** Task, money and level once more, for somebody who wants to look. */
  showAll(s = 8): void { this.allFor = s; }

  update(dt: number, d: DriveHud | null, touch: boolean, playing: boolean): void {
    this.driving = !!d; this.slow -= dt; if (playing && this.allFor > 0) this.allFor -= dt;
    this.paintMoney(dt, touch, playing); this.paintPlace(dt, playing); this.paintGoal(); this.paintMap(dt, d); this.paintDrive(d, playing ? dt : 0); this.paintKeys(dt, d, touch, playing); if (playing) { this.paintSpot(touch); this.stay(dt); }
    if (this.slow <= 0) this.slow = 0.5;
  }

  // ---------- money ----------
  private paintMoney(dt: number, touch: boolean, playing: boolean): void {
    const real = Math.floor(this.api.state.money);
    // what was saved is not a gain: counting starts with the first moment of play
    if (!this.begun) { this.truth = -1; this.shown = real; this.sum = this.sumFor = 0; this.begun = playing; }
    if (this.truth >= 0 && real !== this.truth) { this.sum = this.sumFor > 0 || !playing ? this.sum + real - this.truth : real - this.truth; this.sumFor = 3.2; this.moneyFor = 4.5; this.last.delete('delta'); }
    if (real !== this.truth) { this.truth = real; this.purse.setAttribute('aria-label', `${this.t.money}: ${vnd(this.lang, real)}`); }
    // behind a menu it waits, so that the player sees it go up or down afterwards
    if (playing) this.shown = reducedMotion() || Math.abs(real - this.shown) < 1 ? real : this.shown + (real - this.shown) * (1 - Math.exp(-dt * 6));
    const n = Math.round(this.shown), narrow = touch && n >= 2e6 && innerWidth < (innerWidth < innerHeight ? 360 : 640);
    if (this.changed('money', narrow ? -n : n)) this.figures(narrow ? vndShort(this.lang, n) : vnd(this.lang, n));
    if (playing && this.sumFor > 0) { this.sumFor -= dt; if (this.sumFor <= 0) this.sum = 0; }
    if (playing && this.changed('delta', this.sum)) {
      const s = this.sum; this.delta.classList.toggle('on', s !== 0); this.purse.dataset.way = s > 0 ? 'up' : s < 0 ? 'down' : '';
      if (s) { this.delta.dataset.way = s > 0 ? 'up' : 'down'; this.delta.textContent = `${s > 0 ? '+' : '−'}${vnd(this.lang, Math.abs(s))}`; replay(this.delta, 'in'); }
    }
  }
  /** What may be seen now. Money also shows while something costs money. */
  private stay(dt: number): void {
    const all = this.allFor > 0, s = this.api.state.town, busy = !!(this.card?.carry || this.card?.fare); this.moneyFor -= dt; this.goalOpen -= dt; this.goalFor -= dt; this.youFor -= dt;
    const pays = !this.prompt.hidden && !!this.pPrice.textContent && this.prompt.dataset.kind !== 'door', money = all || pays || this.moneyFor > 0;
    if (this.changed('sMoney', money)) this.purse.classList.toggle('on', money);
    // a job in hand keeps its line; an idea of what one could do goes after a while, but not before the first job is done
    const line = all || busy || !!this.own || this.goalFor > 0 || s.runs + (s.fares ?? 0) < (this.aiming ? 5 : 1), more = !this.own && (all || this.goalOpen > 0), you = all || this.youFor > 0;
    if (this.changed('sGoal', line)) this.todo.classList.toggle('on', line);
    if (this.changed('sMore', more)) this.todo.classList.toggle('open', more);
    if (this.changed('sYou', you)) this.you.classList.toggle('on', you);
  }
  /** The key and its words stand beside the thing they are about, on the side away from the player. */
  private paintSpot(touch: boolean): void {
    const o = this.spotAt;
    if (touch || this.prompt.hidden) { if (this.changed('spot', '')) this.prompt.style.translate = ''; o.x = -1; o.side = 0; return; }
    const q = this.api.spot(); let x = 0.5, y = 0.74, side = 0;
    if (q && q.x > 0.04 && q.x < 0.96) { side = q.x < (o.side < 0 ? 0.54 : o.side > 0 ? 0.46 : 0.5) ? -1 : 1; y = Math.min(0.72, Math.max(0.24, q.y)); x = side > 0 ? Math.min(0.8, Math.max(0.585, q.x)) : Math.max(0.2, Math.min(0.41, q.x)); }
    if (o.side === side && o.x >= 0) { x = o.x + (x - o.x) * 0.3; y = o.y + (y - o.y) * 0.3; }
    o.x = x; o.y = y; o.side = side; const px = Math.round(x * innerWidth), py = Math.round(y * innerHeight);
    if (this.changed('spot', `${px},${py},${side}`)) this.prompt.style.translate = `calc(${px}px - ${side > 0 ? 0 : side < 0 ? 100 : 50}%) calc(${py}px - 50%)`;
  }
  /** Every figure stands in a box of the same width, so the number does not tremble while it counts. */
  private figures(s: string): void {
    const box = this.money; while (box.childElementCount > s.length) box.lastElementChild!.remove(); while (box.childElementCount < s.length) box.append(h('i'));
    for (let i = 0; i < s.length; i++) { const e = box.children[i] as HTMLElement, c = s[i]; if (e.textContent !== c) { e.textContent = c; e.className = /\d/.test(c) ? 'd' : c === '₫' ? 'u' : ''; } }
  }

  // ---------- where one is ----------
  private paintPlace(dt: number, playing: boolean): void {
    const { api, t, lang } = this, place = api.place(), room = api.indoors(), mine = !!room && api.state.home.owned.includes(room), here = api.state.here, at = ISLAND.on && !room && !here && place === 'lane' ? api.at() : null, out = at && (at.in ? ['Pollan Academy', ''] : whereAt(at.x, at.z, lang)), key = out ? out.join('|') : room ? room + mine : here ?? place ?? '';
    if (this.changed('place', key)) {
      this.areaName.textContent = out ? out[0] : room ? homeOf(room)![lang] : here ? t.areas[here] : place ? t.places[place][0] : t.yard;
      this.areaSub.textContent = out ? out[1] : room ? (mine ? t.yourHome : t.forSale) : here ? '' : place ? t.places[place][1] : t.yardSub;
      for (const e of [this.el, document.body]) e.classList.toggle('in-town', !!(place || room)); this.placeNow = key; this.placeFor = 0;
    }
    if (!playing) return;
    // said once somebody has really arrived, not at every step over the line
    this.placeFor += dt; if (this.placeNow !== this.placeSaid && this.placeFor > 0.35) { this.placeSaid = this.placeNow; this.placeLeft = 4.6; replay(this.area, 'on'); }
    if (this.placeLeft > 0 && (this.placeLeft -= dt) <= 0) this.area.classList.remove('on');
  }

  // ---------- what to do ----------
  private aiming = false;
  /** The first vehicle to save for, the cheapest there is besides the free bicycle. Gone for good once something is bought. */
  private paintAim(busy: boolean): void {
    const s = this.api.state; this.aiming = !s.garage.owned.some(o => o.id !== FIRST.id); if (this.changed('aim', this.aiming && !busy)) this.aim.hidden = !this.aiming || busy;
    if (!this.aiming || busy) return;
    const m = Math.floor(s.money); if (!this.changed('aimM', m)) return;
    const v = CHEAPEST, x = this.t.hud, enough = m >= v.price; this.aimName.textContent = enough ? x.canBuy(v.name) : x.saveFor(v.name); this.aimSum.textContent = enough ? '' : `${vndShort(this.lang, m)} / ${vndShort(this.lang, v.price)}`; this.aim.style.setProperty('--p', `${Math.min(100, (m / v.price) * 100).toFixed(1)}%`);
  }
  /** A house by its sign, or by number when it is somebody's home. */
  house(i: number): string { const b = BUILDINGS[i]; return b.sign ? b.sign[this.lang === 'en' ? 1 : 0] : this.t.homeNo(BUILDINGS.slice(0, i + 1).filter(x => !x.sign).length); }
  private metres(d: number): string { const m = d < 1000 ? Math.round(d) : Math.round(d / 100) * 100; return m < 0 ? '' : m < 1000 ? `${m} m` : `${(m / 1000).toLocaleString(this.lang)} km`; }
  /** The place the player chose; without one the top line is the job's. */ private own: ReturnType<GameApi['target']> = null;
  private paintGoal(): void {
    const v = this.card = this.api.town(), { t, lang } = this, now = v && this.track.look(v.rows), r = now?.list[now.at], q = this.api.target(), own = this.own = q && q.by !== 'job' && !this.api.indoors() && !(r && Math.hypot(r.x - q.x, r.z - q.z) < 3) ? q : null;
    if (this.changed('todo', !!r || !!own)) this.todo.hidden = !r && !own;
    if (this.changed('own', own ? `${own.id}|${own.x}|${own.z}` : '')) { if (own) { this.goName.textContent = WORDS[lang].map.to(targetName(own, this.api.state, t, lang)); replay(this.todo, 'new'); } for (const k of ['goal', 'goalD', 'ownD', 'ownJ']) this.last.delete(k); this.goJob.hidden = !own; }
    if (this.slow <= 0) this.paintAim(!!(v?.fare ?? v?.carry));
    if (this.slow <= 0) { const me = titleNow(this.api.state); if (this.changed('rank', me)) { this.rank.textContent = me ? t.book.titles[me] : ''; this.rank.hidden = !me; } }
    if (own) { const d = this.metres(own.left); if (this.changed('ownD', d)) this.goFar.textContent = d; }
    if (!v || !now || !r) { if (own && this.changed('ownJ', '')) this.goJob.textContent = ''; return; }
    const said = (name: string, d: number) => { if (this.changed('ownJ', `${name}  ${this.metres(d)}`)) this.goJob.textContent = this.last.get('ownJ') as string; };
    const job = v.fare ?? v.carry, to = job && now.at === 0 ? job.to : -1;
    const name = r.buy ? GEAR_WORDS[lang].go(GEAR_WORDS[lang].it[r.buy][0]) : to < 0 ? t.todoRow[r.id] : v.fare ? t.taxi.to(this.house(to)) : t.deliverTo(this.house(to)); if (own) { said(name, r.id === 'stars' && r.dist > 25 ? -1 : r.dist); return; }
    if (this.changed('goal', `${r.id}${to}${r.buy ?? ''}`)) {
      this.goName.textContent = name; this.goalOpen = 7; this.goalFor = 14; replay(this.todo, 'new');
    }
    const sub = r.buy ? gearAt(r.buy, sellerOf(r.buy, r.x, r.z).id, lang) : to >= 0 ? t.payTip(vnd(lang, job!.pay), vnd(lang, job!.tip)) : r.id === 'parcel' ? t.hud.post : r.id === 'stars' ? t.hud.stars(v.stars, STARS.length) : '';
    if (this.changed('goalS', sub)) this.goSub.textContent = sub;
    // the starfish are hidden: no distance until one is close
    const far = r.id === 'stars' && r.dist > 25 ? -1 : r.dist < 1000 ? Math.round(r.dist) : Math.round(r.dist / 100) * 100;
    if (this.changed('goalD', far)) this.goFar.textContent = far < 0 ? '' : far < 1000 ? `${far} m` : `${(far / 1000).toLocaleString(lang)} km`;
    if (this.changed('pick', now.list.length > 1)) this.pick.hidden = now.list.length < 2;
    if (this.changed('pickK', this.hints.has('track'))) this.pick.classList.toggle('known', this.hints.has('track'));
  }

  // ---------- map ----------
  private paintMap(dt: number, d: DriveHud | null): void {
    if (this.slow <= 0) { const c = this.api.clock?.(); if (c && this.changed('hour', c.text)) { this.hour.textContent = c.text; this.hour.classList.toggle('dark', c.dark); } }
    const p = this.api.at(), show = !!p && !p.in && !this.api.indoors(); if (this.changed('map', show)) this.mini.classList.toggle('off', !show);
    if (this.slow <= 0) {
      const s = this.api.state.town, l = playerLevel(s), f = Math.round(toNext(s) * 100), had = this.last.get('lv');
      if (this.changed('lv', l)) { this.lv.textContent = this.t.hud.level(l); if (had !== undefined) this.youFor = 7; }
      if (this.changed('lvF', f)) this.lvBar.style.scale = `${f / 100} 1`;
      if (this.changed('lvA', `${l}/${f}`)) this.lv.setAttribute('aria-label', this.t.hud.levelTo(l, f));
    }
    if (!p || !show) return;
    this.mapIn -= dt;
    const want = d ? 62 + Math.min(50, d.speed * 2) : 46; this.reach += (want - this.reach) * Math.min(1, dt * 1.5);
    const turn = p.yaw - this.mapEye.yaw, goal = this.card && this.track.look(this.card.rows), marks: Mark[] = [], way = this.api.route();
    if (this.mapIn <= 0) {
      for (const [i, r] of (goal?.list ?? []).entries()) { if (r.id === 'stars' && (r.dist > 25 || i !== goal!.at)) continue; const m: Mark = { x: r.x, z: r.z, kind: i === goal!.at ? 'goal' : 'job' }; if (m.kind === 'goal') marks.unshift(m); else marks.push(m); }
      { const to = this.api.target(); if (to) { for (const m of marks) if (m.kind === 'goal') m.kind = 'job'; marks.unshift({ x: to.x, z: to.z, kind: 'goal' }); } }
      if (p.car && !d) marks.push({ ...p.car, kind: 'mine' });
      for (const o of this.api.company?.dots() ?? []) marks.splice(marks[0]?.kind === 'goal' ? 1 : 0, 0, { x: o.x, z: o.z, kind: 'friend', colour: SEAT[o.seat] });
      { const q = this.api.police, s = q?.search; for (const o of q?.dots() ?? []) marks.push({ x: o.x, z: o.z, kind: 'police', colour: performance.now() % 700 < 350 ? '#3b82ff' : '#cfe0ff' }); if (s) marks.push({ x: s.x, z: s.z, r: s.r, kind: 'search' }); }
      if (this.wayOf !== way) { this.wayOf = way; this.wayN++; }
      const key = `${this.wayN} ${Math.round(this.reach)} ${marks.map(m => m.kind[0] + (m.colour ?? '') + Math.round(m.x) + ',' + Math.round(m.z)).join(' ')} ${innerWidth}x${innerHeight}`, e = this.mapEye;
      if (!this.mapWhole || key !== e.key || Math.hypot(p.x - e.x, p.z - e.z) > 0.12 || Math.abs(turn) > 0.004) {
        if (this.changed('mapPx', `${innerWidth}x${innerHeight}`)) this.last.set('mapSize', Math.max(80, Math.round(this.map.canvas.clientWidth * Math.min(2, devicePixelRatio))));
        this.mapWhole = this.map.draw(this.last.get('mapSize') as number, p, this.reach, marks, way); this.mapEye = { x: p.x, z: p.z, yaw: p.yaw, key }; this.mapIn = this.mapWhole ? 0.1 : 0.05;
      }
    }
    // between two drawings the finished picture is only turned, which costs nothing
    const a = Math.round(((p.yaw - this.mapEye.yaw) * 180) / Math.PI * 4) / 4; if (this.changed('mapA', a)) this.map.canvas.style.rotate = a ? `${a}deg` : '';
    const f = Math.round(((p.yaw - p.face) * 180) / Math.PI / 2) * 2; if (this.changed('mapF', f)) this.me.style.rotate = `${f}deg`;
  }

  // ---------- speed ----------
  private paintDrive(d: DriveHud | null, dt: number): void {
    const { t } = this;
    if (this.changed('drive', d?.id ?? '')) {
      this.drive.hidden = !d; this.el.classList.toggle('driving', !!d);
      if (d) {
        const v = VEHICLES[d.id];
        this.who.textContent = v.name; this.leaveTxt.textContent = t.leave[v.kind]; replay(this.drive, 'in'); this.last.delete('kph'); this.last.delete('needle'); this.whoFor = 4; this.who.classList.add('on');
      }
    }
    if (!d) return;
    if (this.whoFor > 0 && (this.whoFor -= dt) <= 0) this.who.classList.remove('on');
    const v = Math.round(d.speed * 3.6), q = Math.round(Math.min(1, d.speed / VEHICLES[d.id].drive.top) * 200) / 2;
    if (this.changed('needle', q)) { this.now.style.visibility = q ? '' : 'hidden'; this.now.style.strokeDasharray = `${q} 200`; }
    if (this.changed('kph', v)) { this.kph.textContent = String(v); this.kph.parentElement!.setAttribute('aria-label', `${t.speedNow} ${v} km/h`); }
    if (this.changed('gear', d.reverse)) this.gear.textContent = d.reverse ? t.reverse : '';
    const out = v < 6 && !this.hints.has('out'); if (this.changed('stopped', out)) this.outTip.classList.toggle('on', out);
  }
  private whoFor = 0;

  // ---------- keys ----------
  private paintKeys(dt: number, d: DriveHud | null, touch: boolean, playing: boolean): void {
    if (!playing) return;
    if (this.keysLeft > 0 && (this.keysLeft -= dt) <= 0) this.allKeys(false);
    const drag = document.body.dataset.look === 'drag'; if (this.changed('drag', drag)) for (const e of this.el.querySelectorAll('.kw')) e.textContent = drag ? this.t.keys.drag : this.t.keys.mouse;
    const list = (d ? RIDE : WALK).filter(id => !this.hints.has(id)).slice(0, touch ? 0 : 2); if (!touch && !this.hints.has('keys') && list.length) list.push('keys');
    if (this.keys.hidden) for (const id of list) this.hints.see(id, id === 'keys' && list.length > 1 ? 0 : dt);
    if (this.changed('tips', this.keys.hidden ? list.join() : '')) for (const [id, e] of this.tip) e.classList.toggle('on', this.keys.hidden && list.includes(id));
    // the two thumbs of a phone
    if (touch) { if (this.api.state.town.runs > 0) { this.hints.use('move'); this.hints.use('look'); } for (const id of ['move', 'look'] as const) if (!this.hints.has(id)) this.hints.see(id, dt, 6); }
    for (const [i, id] of (['move', 'look'] as const).entries()) if (this.changed(`th${i}`, this.hints.has(id))) this.thumbs[i].classList.toggle('used', this.hints.has(id));
  }
}
