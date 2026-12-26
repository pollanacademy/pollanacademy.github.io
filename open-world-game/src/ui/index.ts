import { choices } from '../core/quality.ts';
import type { Paid } from '../core/fares.ts';
import { waiting } from '../core/book.ts';
import type { Feat } from '../core/feats.ts';
import { goalOf, type Mission } from '../core/missions.ts';
import type { Job } from '../core/levels.ts';
import type { Emote, Signal } from '../people/types.ts';
import { FISH, STARS, type Catch } from '../core/jobs.ts';
import './styles.css';
import './gear.css';
import { GARDEN, UPGRADE_IDS } from '../core/config.ts';
import { AREAS } from '../core/layout.ts';
import type { AreaId } from '../core/layout.ts';
import { VEHICLES } from '../vehicles/garage.ts';
import { homeOf } from '../home/home.ts';
import { UPGRADES as FITTINGS } from '../home/shop.ts';
import type { DriveHud, GameApi, LoadStep, Prompt, Settings, TalkSound, UiModule, UiScreen } from '../core/types.ts';
import { LINES } from '../audio/lines.ts';
import { focusables, h, reducedMotion, replay, svg } from './dom.ts';
import { ICON, SACK } from './icons.ts';
import { Loading } from './loading/index.ts';
import type { App } from '../core/link.ts';
import { BookScreen } from './book.ts';
import { Phone } from './phone/index.ts';
import { WORDS } from './phone/words.ts';
import { Closet } from './closet.ts';
import { Decorate } from './decor.ts';
import { controls, Hints, Hud, type HintId } from './hud.ts';
import { Lot } from './lot.ts';
import { Shop } from './shop.ts';
import type { CounterId, GearId } from '../core/gear.ts';
import type { ShellId } from '../core/swim.ts';
import { GEAR_WORDS, GearShop, counterName, gearAt, gearName } from './gear.ts';
import { STRINGS, num, vnd, goalText, saveSiteLang, siteLang } from './strings.ts';
import type { Lang, Strings } from './strings.ts';
import { accountLine, companyLine, paintAccount, titleScreen } from './title.ts';

type Modal = 'title' | 'pause' | 'shop' | 'settings' | 'dealer' | 'garage' | 'closet' | 'decor' | 'book' | 'phone' | 'gear';
type Gesture = Exclude<Emote, Signal | 'pet' | 'exercise' | 'sip' | 'move' | 'sort' | 'wipe' | 'call'>;
const EMOTES: Gesture[] = ['wave', 'bow', 'cheer', 'dance', 'think', 'phone'];
/** A panel at the side with something live beside it. */
const isLot = (s: UiScreen): s is 'dealer' | 'garage' | 'closet' | 'decor' => s === 'dealer' || s === 'garage' || s === 'closet' || s === 'decor';
interface Banner { kind: 'unlock' | 'clear' | 'full' | 'info' | 'catch'; title: string; sub: string; coins?: number; /** says that something waits in the notebook */ book?: boolean }
const QUALITIES: Settings['quality'][] = ['auto', ...choices(matchMedia('(pointer: coarse)').matches)];

/** The Pollan home page. The one-file copy lives elsewhere, so it needs the full address. */
const HOME: string = import.meta.env.VITE_HOME ?? '../';

export class Ui implements UiModule {
  private cur: UiScreen = 'loading';
  private from: 'title' | 'pause' = 'title';
  private t!: Strings;
  private lang!: Lang;
  private shop!: Shop; private gear!: GearShop; private counter: CounterId = 'tackle'; private book!: BookScreen; private phone!: Phone; private app: App | null = null;
  private lots!: { dealer: Lot; garage: Lot; closet: Closet; decor: Decorate };
  private play!: Hud; private hints = new Hints();
  private el!: ReturnType<Ui['hud']>;
  private modals = {} as Record<Modal, HTMLElement>;
  private last = new Map<string, unknown>();
  private shownAt = 0;
  private loading = new Loading();
  private banners: Banner[] = [];
  /** In real time, not game time: a slow phone runs few, shortened frames, and the news would stay up for ages. */
  private bannerAt = 0; private bannerTill = 0;
  private fullQuiet = 0;
  private doneLeft = 0;
  private guiding = false;
  private dead = false;

  private root: HTMLElement;
  private api: GameApi;
  constructor(root: HTMLElement, api: GameApi) {
    this.root = root; this.api = api;
    root.classList.add('cc');
    const want = siteLang();
    if (want && want !== api.settings.lang) api.setSetting('lang', want);
    this.build();
    this.show('loading');
    addEventListener('keydown', e => this.onKey(e), true);
    addEventListener('mousemove', e => { if (this.cur === 'play' && Math.abs(e.movementX) > 2) this.hints.use('look'); });
    addEventListener('pointerdown', e => { if (this.cur === 'play' && e.button === 0 && e.pointerType === 'mouse') this.hints.use('cut'); });
    // a thumb that has walked or looked round once needs no words about it any more
    const from = new Map<number, [number, number]>(), up = (e: PointerEvent) => from.delete(e.pointerId);
    addEventListener('pointerdown', e => { if (this.cur === 'play' && e.pointerType !== 'mouse' && !(e.target as Element).closest?.('button')) from.set(e.pointerId, [e.clientX, e.clientY]); }, true);
    addEventListener('pointermove', e => { const a = from.get(e.pointerId); if (a && Math.hypot(e.clientX - a[0], e.clientY - a[1]) > 24) { from.delete(e.pointerId); this.hints.use(a[0] < innerWidth * 0.46 ? 'move' : 'look'); } }, true);
    addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
  }
  get screen(): UiScreen { return this.cur; }

  // ---------- building ----------
  private build(): void {
    this.lang = this.api.settings.lang === 'en' ? 'en' : 'vi';
    this.t = STRINGS[this.lang];
    document.documentElement.lang = this.lang;
    document.title = this.t.docTitle;
    this.last.clear();
    this.shop = new Shop(this.api, this.t, this.lang); this.gear = new GearShop(this.api, this.t, this.lang); this.book = new BookScreen(this.api, this.t, this.lang);
    this.app = this.phone?.app ?? null; this.phone?.close(); this.phone = new Phone(this.api, this.t, this.lang, l => this.setLang(l));
    this.lots = { dealer: new Lot(this.api, this.t, this.lang, 'dealer'), garage: new Lot(this.api, this.t, this.lang, 'garage'), closet: new Closet(this.api, this.t, this.lang), decor: new Decorate(this.api, this.t, this.lang) };
    this.el = this.hud();
    this.modals = { dealer: this.lots.dealer.el, garage: this.lots.garage.el, closet: this.lots.closet.el, decor: this.lots.decor.el, book: this.book.el, phone: this.phone.el, title: this.title(), pause: this.pauseScreen(), shop: this.shopScreen(), gear: this.dialog('shop gear', 'gear-h', '', () => this.api.resume(), this.t.close, h('span', { class: 'shop-purse' }, h('b')), this.gear.body), settings: this.settingsScreen() };
    this.root.replaceChildren(this.el.hud, ...Object.values(this.modals), this.el.banner, this.el.subs, this.el.live);
    this.paintBanner();
  }

  private hud() {
    const { t } = this;
    const smiles = EMOTES.map((id, i) => h('button', { type: 'button', tabindex: -1, onclick: () => this.emote(id) }, h('kbd', {}, String(i + 1)), h('span', {}, t.emotes[id])));
    const p = this.play = new Hud(this.api, t, this.lang, this.hints, { tray: () => this.tray(), emotes: smiles });

    // the gardens only: first steps and the sack of grass
    const steps = [[t.step1, ''], [t.step2, t.step2How], [t.step3, t.step3How]].map(([a, b]) =>
      h('li', {}, h('span', { class: 'box', html: ICON.check }), h('div', {}, h('b', {}, a), h('small', {}, b))));
    const guide = h('div', { class: 'guide', hidden: true }, h('h2', {}, t.steps), h('ol', {}, ...steps), h('p', { class: 'guide-done' }, t.stepDone));
    const bagN = h('span', { class: 'bag-n' }), bagCap = h('span', { class: 'bag-cap' }), bagNote = h('span', { class: 'bag-note' });
    const bag = h('div', { class: 'patch bag', role: 'group', 'aria-label': t.bag }, svg(SACK, 'sack'),
      h('div', { class: 'bag-txt' }, h('div', { class: 'bag-line' }, bagN, bagCap), h('div', { class: 'bar' }, h('i')), bagNote));
    if (GARDEN) p.el.append(guide, bag);

    const banner = h('div', { class: 'banner', hidden: true });
    const subs = h('div', { class: 'subs', 'aria-hidden': 'true' });
    const live = h('div', { class: 'sr', role: 'status', 'aria-live': 'polite' });
    return { subs, hud: p.el, purse: p.purse, prompt: p.prompt, pTitle: p.pTitle, pSub: p.pSub, pPrice: p.pPrice, emotes: p.emotes, book: p.book, bookN: p.bookN, guide, steps, bag, bagN, bagCap, bagNote, banner, live };
  }

  private title(): HTMLElement { return titleScreen(this.api, this.t, this.lang, this.langSwitch('title'), () => this.openSettings('title'), HOME); }
  private langSwitch(where: string): HTMLElement {
    const b = (l: Lang, name: string) => h('button', { type: 'button', id: `lang-${where}-${l}`, lang: l, 'aria-pressed': String(this.lang === l), onclick: () => this.setLang(l) }, name);
    return h('div', { class: 'langs', role: 'group', 'aria-label': this.t.language }, b('vi', 'Tiếng Việt'), b('en', 'English'));
  }
  private dialog(cls: string, id: string, title: string, close: (() => void) | null, closeLabel: string, extra: Node | null, ...kids: Node[]): HTMLElement {
    return h('section', { class: `screen veil ${cls}`, hidden: true },
      h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': id },
        h('header', {}, h('h2', { id }, title), extra, close && h('button', { class: 'x', type: 'button', 'aria-label': closeLabel, onclick: close }, svg(ICON.close))),
        ...kids));
  }
  private pauseScreen(): HTMLElement {
    const { t } = this;
    return this.dialog('pause', 'pause-h', t.pause, null, '', null,
      h('div', { class: 'pause-body' },
        h('button', { class: 'btn', type: 'button', 'data-first': true, onclick: () => this.api.resume() }, t.resume),
        h('button', { class: 'btn quiet', type: 'button', onclick: () => this.api.openCloset() }, t.closet.title),
        h('button', { class: 'btn quiet', type: 'button', onclick: () => this.api.openBook() }, t.book.title),
        companyLine(this.api, 'btn quiet'),
        accountLine(this.api, 'btn quiet'),
        h('button', { class: 'btn quiet', type: 'button', onclick: () => this.openSettings('pause') }, t.settings),
        h('a', { class: 'btn quiet', href: HOME }, t.site),
        controls(t), h('p', { class: 'fine' }, t.pauseNote)));
  }
  private shopScreen(): HTMLElement {
    const purse = h('span', { class: 'shop-purse' }, h('b'));
    return this.dialog('shop', 'shop-h', this.t.shop, () => this.api.resume(), this.t.close, purse, this.shop.body);
  }
  private settingsScreen(): HTMLElement {
    const { t, api } = this, s = api.settings;
    const row = (label: string, ctl: Node, sub?: string, forId?: string) =>
      h('div', { class: 'set' }, h(forId ? 'label' : 'span', forId ? { for: forId } : {}, label, sub ? h('small', {}, sub) : null), ctl);
    const slider = (key: 'volume' | 'music' | 'voice' | 'sensitivity' | 'fov', min: number, max: number, step: number, fmt: (v: number) => string) => {
      const out = h('output', { for: `set-${key}` }, fmt(s[key]));
      const input = h('input', { type: 'range', id: `set-${key}`, min, max, step, value: s[key], 'aria-valuetext': fmt(s[key]) });
      const paint = () => input.style.setProperty('--v', `${((+input.value - min) / (max - min)) * 100}%`);
      input.addEventListener('input', () => { const v = +input.value; api.setSetting(key, v); out.textContent = fmt(v); input.setAttribute('aria-valuetext', fmt(v)); paint(); });
      paint();
      return h('span', { class: 'range' }, input, out);
    };
    const toggle = (key: 'autoCut' | 'invertY' | 'subs') => {
      const b = h('button', { class: 'switch', type: 'button', role: 'switch', id: `set-${key}`, 'aria-checked': String(s[key]), onclick: () => {
        const v = b.getAttribute('aria-checked') !== 'true';
        api.setSetting(key, v); b.setAttribute('aria-checked', String(v));
      } }, h('i'));
      return b;
    };
    const quality = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': t.quality }, ...QUALITIES.map(q =>
      h('label', {}, h('input', { type: 'radio', name: 'quality', value: q, checked: s.quality === q, onchange: () => api.setSetting('quality', q) }), h('span', {}, t.q[q]))));
    const pct = (v: number) => `${Math.round(v * 100)}%`;
    const ask = h('div', { class: 'reset-ask', hidden: true, role: 'group', 'aria-label': t.reset }, h('p', {}, t.resetAsk),
      h('button', { class: 'btn danger', type: 'button', onclick: () => {
        api.resetSave();
        this.hints.clear(); this.guiding = false;
        this.build(); this.show('title');
      } }, t.resetYes),
      h('button', { class: 'btn quiet', type: 'button', onclick: () => { ask.hidden = true; reset.hidden = false; reset.focus(); } }, t.resetNo));
    const reset = h('button', { class: 'link warn', type: 'button', hidden: !api.hasSave, onclick: () => { reset.hidden = true; ask.hidden = false; ask.querySelectorAll('button')[1].focus(); ask.scrollIntoView({ block: 'nearest' }); } }, t.reset);
    return this.dialog('settings', 'set-h', t.settings, () => this.closeSettings(), t.back, null,
      h('div', { class: 'set-body' },
        h('div', { class: 'set wide' }, h('span', {}, t.quality), quality),
        row(t.volume, slider('volume', 0, 1, 0.05, pct), undefined, 'set-volume'),
        row(t.music, slider('music', 0, 1, 0.05, pct), undefined, 'set-music'),
        row(t.voice, slider('voice', 0, 1, 0.05, pct), undefined, 'set-voice'),
        row(t.subs, toggle('subs'), undefined, 'set-subs'),
        row(t.sensitivity, slider('sensitivity', 0.2, 3, 0.1, v => `x${num(this.lang, v)}`), undefined, 'set-sensitivity'),
        row(t.fov, slider('fov', 55, 95, 1, v => `${v}°`), undefined, 'set-fov'),
        GARDEN && row(t.autoCut, toggle('autoCut'), t.autoCutSub, 'set-autoCut'),
        h('div', { class: 'set wide' }, h('span', {}, t.viewMode), h('div', { class: 'seg', role: 'radiogroup', 'aria-label': t.viewMode }, ...(['third', 'first'] as const).map(v => h('label', {}, h('input', { type: 'radio', name: 'view', value: v, checked: s.view === v, onchange: () => api.setSetting('view', v) }), h('span', {}, t.viewModes[v]))))),
        row(t.invertY, toggle('invertY'), undefined, 'set-invertY'),
        row(t.language, this.langSwitch('set')),
        !this.touch && row(t.hud.again, h('button', { class: 'btn quiet', type: 'button', onclick: (e: Event) => { this.hints.clear(); (e.currentTarget as HTMLElement).setAttribute('aria-disabled', 'true'); } }, t.hud.againDo)),
        h('div', { class: 'reset' }, reset, ask, h('a', { class: 'link', href: 'licences.txt', target: '_blank', rel: 'noopener' }, this.lang === 'vi' ? 'Giấy phép' : 'Licences'))));
  }

  // ---------- navigation ----------
  show(screen: UiScreen): void {
    if (this.dead) return;
    const was = this.cur;
    this.cur = screen; this.shownAt = performance.now();
    this.root.dataset.screen = screen;
    if (screen === 'title' && was !== 'settings') this.swap('title', this.title());
    if (was === 'loading' && screen !== 'loading') { this.modals.title.hidden = false; this.loading.leave(this.modals.title); }
    if (screen === 'settings') { if (was === 'title' || was === 'pause') this.from = was; this.swap('settings', this.settingsScreen()); }
    if (screen === 'shop') { this.shop.refresh(); this.paintPurse(); }
    if (screen === 'gear') { this.gear.open(this.counter); this.modals.gear.querySelector('h2')!.textContent = this.gear.title; this.gearPurse(); }
    if (isLot(was) && was !== screen) { if (was === 'closet') this.api.showLook(null, 0); else if (was === 'decor') this.lots.decor.close(); else this.api.showVehicle(null); }
    if (screen !== 'play') this.tray(false);
    if (was === 'phone' && screen !== 'phone') this.phone.close();
    if (screen === 'title' || screen === 'pause') paintAccount(this.api, this.modals[screen]);
    if ((was === 'play') !== (screen === 'play') || screen === 'book') this.holdBanner(screen);
    for (const [k, m] of Object.entries(this.modals)) m.hidden = k !== screen;
    const hud = this.el.hud;
    hud.hidden = screen === 'loading' || screen === 'title' || isLot(screen) || (screen === 'settings' && this.from === 'title');
    hud.inert = screen !== 'play';
    if (screen === 'play') { (document.activeElement as HTMLElement | null)?.blur?.(); if (was === 'title') this.dip(); return; }
    if (screen === 'loading') return;
    if (isLot(screen)) this.lots[screen].open(); else if (screen === 'book') this.book.open(); else if (screen === 'phone') { this.phone.open(this.app); this.app = null; return; }
    const m = this.modals[screen];
    const first = isLot(screen) ? this.lots[screen].first : screen === 'book' ? this.book.first : m.querySelector<HTMLElement>('[data-first]') ?? m.querySelector<HTMLElement>('.buy') ?? focusables(m)[0];
    first?.focus({ preventScroll: true });
    m.querySelectorAll('.sheet > div').forEach(d => { d.scrollTop = 0; });
  }
  /** From the menu into the game: a short dip to dark. */
  private dip(): void { const d = h('div', { class: 'cut' }); this.root.append(d); setTimeout(() => d.remove(), 900); }
  private swap(k: Modal, el: HTMLElement): void { this.modals[k].replaceWith(el); this.modals[k] = el; }
  private openSettings(from: 'title' | 'pause'): void { this.from = from; this.show('settings'); }
  private closeSettings(): void {
    this.show(this.from);
    if (this.from === 'title') document.getElementById('title-settings')?.focus();
  }
  private setLang(l: Lang): void {
    if (l === this.lang) return;
    const focus = document.activeElement?.id;
    this.api.setSetting('lang', l);
    saveSiteLang(l);
    this.relang();
    if (focus) document.getElementById(focus)?.focus();
  }
  private relang(): void {
    this.build();
    const from = this.from;
    this.show(this.cur);
    this.from = from;
  }

  private onKey(e: KeyboardEvent): void {
    if (this.root.querySelector('.pm:not([hidden])')) return; // the plate machine has its own keys
    if (this.api.company?.key(e)) return;
    if (this.cur === 'play') {
      const ride = this.play.driving, u = (id: HintId) => this.hints.use(id);
      if (/^(Key[WASD]|Arrow)/.test(e.code)) u(!ride ? 'move' : /W|Up/.test(e.code) ? 'gas' : /S$|Down/.test(e.code) ? 'brake' : 'steer');
      else if (e.code === 'KeyF') u('cut');
      else if (e.code === 'Space') u(ride ? 'hand' : this.api.state.here ? 'cut' : 'jump');
      else if (e.code === 'KeyV') u('view');
      else if (e.code === 'KeyH' && ride) u('horn');
      else if (e.code === 'KeyE' && ride) u('out');
      else if (e.code.startsWith('Shift')) u('sprint');
      else if (e.code === 'Tab') { e.preventDefault(); if (!e.repeat) this.play.allKeys(); return; }
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'KeyG') { u('emote'); this.tray(); } else if (e.code === 'KeyC') { u('closet'); this.api.openCloset(); } else if (e.code === 'KeyB') { u('book'); this.api.openBook(); } else if (e.code === 'KeyT') this.play.other(); else if (e.code === 'KeyP') { u('phone'); this.api.openPhone(); } else if (e.code === 'KeyM') { u('map'); this.api.openPhone('map'); }
      else if (/^(Digit|Numpad)[1-6]$/.test(e.code)) this.emote(EMOTES[+e.code.slice(-1) - 1]);
      return;
    }
    if (this.cur === 'phone' && !this.dead && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const fresh = performance.now() - this.shownAt < 250 && /^(KeyP|KeyM|Escape)$/.test(e.code); // the key that opened it
      if (fresh || this.phone.key(e)) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    }
    if (e.repeat || this.dead) return;
    // The key that opened this screen must not also close it.
    const fresh = performance.now() - this.shownAt < 250;
    if (e.code === 'Escape' || (e.code === 'KeyE' && (this.cur === 'shop' || this.cur === 'gear' || this.cur === 'book' || isLot(this.cur))) || (e.code === 'KeyB' && this.cur === 'book') || (e.code === 'KeyC' && this.cur === 'closet')) {
      // This press belongs to the menu. Without this the game would see it too and pause or reopen the shop.
      e.preventDefault(); e.stopImmediatePropagation();
      if (fresh) return;
      if (this.cur === 'settings') this.closeSettings();
      else if (this.cur === 'pause' || this.cur === 'shop' || this.cur === 'gear' || this.cur === 'book' || isLot(this.cur)) this.api.resume();
      return;
    }
    if (this.cur === 'loading') return;
    const m = this.modals[this.cur], list = focusables(m), at = list.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'Tab' && list.length) {
      const n = list.length, to = at < 0 ? (e.shiftKey ? n - 1 : 0) : e.shiftKey && at === 0 ? n - 1 : !e.shiftKey && at === n - 1 ? 0 : -1;
      if (to >= 0) { e.preventDefault(); list[to].focus(); }
    } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !document.activeElement?.matches('.decor-stage') && !(document.activeElement instanceof HTMLInputElement && document.activeElement.type === 'radio')) {
      e.preventDefault();
      list[(at + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length]?.focus();
    }
  }
  /** The row of gestures. On a keyboard the numbers work at any time; the row only says which is which. */
  private tray(on = this.el.emotes.hidden): void { this.el.emotes.hidden = !on; this.trayLeft = on ? 9 : 0; }
  private trayLeft = 0; private bookIn = 0;
  private emote(id: Gesture): void { this.api.emote(id); this.tray(false); }

  // ---------- per frame ----------
  private changed(k: string, v: unknown): boolean {
    if (this.last.get(k) === v) return false;
    this.last.set(k, v);
    return true;
  }

  /** Input knows which device was used last. The api value is only the first guess. */
  private get touch(): boolean {
    const l = document.body.dataset.look;
    return l ? l === 'touch' : this.api.isTouch;
  }

  setLoading(p: number, step: LoadStep = 'town'): void { this.loading.set(p, step, this.lang); }

  /** The part of the window the vehicle screens leave free, in CSS pixels. */
  pictureArea() { if (!isLot(this.cur)) return null; const r = this.lots[this.cur].stage.getBoundingClientRect(); return r.width > 40 && r.height > 40 ? { x: r.left, y: r.top, w: r.width, h: r.height } : null; }

  update(dt: number, prompt: Prompt, drive: DriveHud | null = null): void {
    if (this.dead) return;
    if (this.api.settings.lang !== this.lang) this.relang();
    const s = this.api.state, { el, t, lang } = this;
    if (this.changed('touch', this.touch)) this.root.classList.toggle('is-touch', this.touch);
    this.tickBanner(dt); if (this.trayLeft > 0 && (this.trayLeft -= dt) <= 0) this.tray(false);
    if (this.cur === 'shop') { this.shop.refresh(); this.paintPurse(); } else if (this.cur === 'gear') { this.gear.refresh(); this.gearPurse(); }
    if (isLot(this.cur)) this.lots[this.cur].update(dt); else if (this.cur === 'book') this.book.update(); else if (this.cur === 'phone') this.phone.update();
    if (el.hud.hidden) return;

    const cap = s.capacity, bag = Math.min(cap, Math.floor(s.bag + 1e-6)), f = cap > 0 ? Math.min(1, s.bag / cap) : 0;
    const level = f >= 0.995 ? 'full' : f >= 0.85 ? 'near' : 'ok';
    if (this.changed('bag', bag)) el.bagN.textContent = num(lang, bag);
    if (this.changed('cap', cap)) el.bagCap.textContent = `/${num(lang, cap)}`;
    if (this.changed('bagf', Math.round(f * 200))) { el.bag.style.setProperty('--f', f.toFixed(3)); }
    if (this.changed('bagl', level)) { el.bag.dataset.level = level; if (level === 'full') replay(el.bag, 'nudge'); }
    const worth = Math.floor(s.bagValue);
    if (this.changed('bagnote', `${level}${worth}${this.touch}`)) {
      if (level === 'full') el.bagNote.replaceChildren(this.touch ? t.bagFullShort : t.bagFull);
      else if (level === 'near') el.bagNote.replaceChildren(t.bagNear);
      else el.bagNote.replaceChildren(`${t.bagWorth} ${num(lang, worth)} ${t.coins}`);
    }

    if ((this.bookIn -= dt) <= 0) { this.bookIn = 0.4; const n = waiting(s).length; if (this.changed('book', n)) { el.bookN.textContent = n ? String(n) : ''; el.bookN.hidden = !n; el.book.classList.toggle('ready', n > 0); el.book.setAttribute('aria-label', WORDS[lang].open(n)); } }
    this.play.update(dt, drive, this.touch, this.cur === 'play');
    this.paintPrompt(prompt);
    this.paintGuide(dt);
  }

  private paintPurse(): void {
    const v = Math.floor(this.api.state.money);
    if (this.changed('purse', v)) this.modals.shop.querySelector('.shop-purse b')!.textContent = vnd(this.lang, v);
  }

  private paintPrompt(p: Prompt): void {
    const s = this.api.state, { el, t, lang } = this;
    const bag = Math.floor(s.bag), worth = Math.floor(s.bagValue);
    const key = !p ? '' : p.kind === 'gate' ? `g${p.area}${p.price}${p.canAfford}${Math.floor(s.money)}` : p.kind === 'regrow' ? `r${p.area}` : p.kind === 'sell' ? `s${bag}/${worth}` : p.kind === 'fish' ? `f${p.phase}` : p.kind === 'need' ? `w${p.gear}${p.at}` : p.kind === 'counter' ? `q${p.id}` : p.kind === 'parcel' ? `p${!!p.light}` : p.kind === 'door' ? `d${p.to}/${p.tip}` : p.kind === 'ride' ? `v${p.id}` : p.kind === 'home' ? `h${p.id}${p.owned}` : p.kind === 'buyHome' ? `b${p.id}${p.canAfford}${p.sure}${Math.floor(s.money)}` : p.kind === 'fit' ? `u${p.id}${p.canAfford}${p.sure}${Math.floor(s.money)}` : p.kind === 'stairs' ? `t${p.to}` : p.kind === 'till' ? `c${p.sum}` : p.kind === 'stand' ? `n${p.n}${p.id}` : p.kind;
    if (!this.changed('prompt', key)) return;
    const was = el.prompt.dataset.kind ?? '';
    document.body.dataset.prompt = p ? (p.kind === 'sell' && bag <= 0 ? 'idle' : p.kind) : '';
    el.prompt.dataset.kind = p?.kind ?? '';
    el.prompt.hidden = !p;
    if (!p) return;
    let title = '', sub = '', price = -1, off = false;
    if (p.kind === 'sell') {
      off = bag <= 0;
      title = off ? t.sellEmpty : t.sell;
      sub = off ? t.sellEmptySub : t.sellSub(num(lang, bag));
      if (!off) price = worth;
    } else if (p.kind === 'ride') { title = t.ride[VEHICLES[p.id].kind]; sub = VEHICLES[p.id].name; }
    else if (p.kind === 'sit' || p.kind === 'rise') { title = t.bench[p.kind]; sub = t.bench[p.kind === 'rise' ? 'riseSub' : p.home ? 'sitHome' : 'sitSub']; }
    else if (p.kind === 'pet') { title = p.food ? t.pet.feed[p.who] : t.pet[p.who]; sub = p.food ? t.pet.meals(p.food) : t.pet.shop; }
    else if (p.kind === 'dealer') { title = t.openDealer; sub = t.openDealerSub; } else if (p.kind === 'garage') { title = t.openGarage; sub = t.openGarageSub; }
    else if (p.kind === 'shop') { title = t.openShop; sub = t.openShopSub; }
    else if (p.kind === 'school') { title = t.goSchool; sub = 'Anh ngữ Pollan Academy'; }
    else if (p.kind === 'home') { title = p.owned ? t.goHome : t.seeHome; sub = homeOf(p.id)![lang]; if (!p.owned) price = p.price; }
    else if (p.kind === 'leaveHome') { title = t.leaveHome; sub = t.leaveHomeSub; } else if (p.kind === 'closet') { title = t.closet.title; sub = t.closetSub; } else if (p.kind === 'decorate') { title = t.decorate; sub = t.decorateSub; }
    else if (p.kind === 'buyHome') { off = !p.canAfford; price = p.price; title = p.sure ? t.buyHomeSure : t.buyHome; sub = p.need ? t.levels.need(p.need, p.level) : off ? t.missing(vnd(lang, Math.max(1, Math.ceil(p.price - s.money)))) : p.sure ? t.buyHomeSureSub : homeOf(p.id)![lang]; }
    else if (p.kind === 'stairs') { title = homeOf(p.to)![lang]; sub = t.through; } else if (p.kind === 'till') { title = t.till; sub = t.tillSub; price = p.sum; } else if (p.kind === 'stand') { title = t.stand; sub = t.standSub(VEHICLES[p.id].name); }
    else if (p.kind === 'fit') { off = !p.canAfford; price = p.price; title = p.sure ? t.buyHomeSure : FITTINGS.find(u => u.id === p.id)![lang]; sub = off ? t.missing(vnd(lang, Math.max(1, Math.ceil(p.price - s.money)))) : t.buyHomeSureSub; if (!off && !p.sure) sub = t.fitSub; }
    else if (p.kind === 'gate') {
      off = !p.canAfford; price = p.price;
      title = t.gate(t.areas[p.area]);
      sub = p.canAfford ? t.gateYes : t.missing(vnd(lang, Math.max(1, Math.ceil(p.price - s.money))));
    } else if (p.kind === 'parcel') { title = t.parcel; sub = p.light ? GEAR_WORDS[lang].light : t.parcelSub; }
    else if (p.kind === 'need') { title = GEAR_WORDS[lang].need(GEAR_WORDS[lang].it[p.gear][0]); sub = gearAt(p.gear, p.at, lang); }
    else if (p.kind === 'dive') { title = p.under ? t.sea.up : t.sea.dive; sub = p.under ? t.sea.upSub : t.sea.diveSub; } else if (p.kind === 'shell') { title = `${t.sea.take}: ${t.sea.shells[p.id]}`; sub = t.sea.sold; price = p.pay; }
    else if (p.kind === 'counter') { title = GEAR_WORDS[lang].open; sub = counterName(p.id, lang); }
    else if (p.kind === 'door') { title = t.handOver; sub = this.play.house(p.to); price = p.pay + p.tip; }
    else if (p.kind === 'fish') [title, sub] = p.phase === 'bite' ? [t.bite, t.biteSub] : p.phase === 'wait' ? [t.waiting, t.waitingSub] : [t.cast, t.castSub];
    else { title = t.regrow(t.areas[p.area]); sub = p.gain > 1.005 ? t.regrowMore(String(Math.round((p.gain - 1) * 100))) : t.regrowSub; }
    el.pTitle.textContent = title;
    el.pSub.textContent = sub;
    el.prompt.classList.toggle('off', off); el.prompt.classList.toggle('bite', p.kind === 'fish' && p.phase === 'bite'); el.prompt.classList.toggle('calm', p.kind === 'fish' && p.phase === 'wait');
    el.prompt.classList.toggle('told', p.kind === 'need' || p.kind === 'counter' || (p.kind === 'parcel' && !!p.light)); el.prompt.classList.toggle('nokey', p.kind === 'sell' && off);
    el.prompt.setAttribute('aria-disabled', String(off));
    if (price >= 0) el.pPrice.replaceChildren(p.kind === 'sell' || p.kind === 'door' || p.kind === 'till' ? '+' : '', vnd(lang, price));
    else el.pPrice.replaceChildren();
    if (was !== p.kind) { replay(el.prompt, 'in'); el.live.textContent = `${title}. ${sub}`; }
  }

  /** First steps are read from the game state, so nothing extra has to be saved. */
  private paintGuide(dt: number): void {
    if (!GARDEN) return;
    const s = this.api.state, { el, t } = this;
    const upgraded = UPGRADE_IDS.some(id => s.levels[id] > 0);
    const mowed = s.totalCut >= 30 || s.totalEarned > 0 || upgraded, sold = s.totalEarned > 0 || upgraded;
    if (upgraded && this.guiding) { this.guiding = false; this.doneLeft = 5; }
    else if (!upgraded && !s.unlocked.orchard) this.guiding = true;
    this.doneLeft = Math.max(0, this.doneLeft - dt);
    const step = !this.guiding ? (this.doneLeft > 0 ? 4 : 0) : !mowed ? 1 : !sold ? 2 : 3;
    const how = this.api.settings.autoCut ? t.step1Auto : this.touch ? t.step1Touch : t.step1How;
    if (this.changed('step1', how)) el.steps[0].querySelector('small')!.textContent = how;
    if (!this.changed('step', step)) return;
    el.guide.hidden = step === 0;
    el.guide.classList.toggle('finished', step === 4);
    el.steps.forEach((li, i) => { li.classList.toggle('done', i + 1 < step); li.classList.toggle('now', i + 1 === step); });
  }

  // ---------- feedback ----------
  private say(b: Banner): void {
    if (this.banners.length && this.banners[this.banners.length - 1].title === b.title && this.banners[this.banners.length - 1].sub === b.sub) return;
    this.banners.push(b);
    if (this.banners.length === 1) this.paintBanner();
  }
  /** News belongs to the playing screen. A menu that opens takes down what is up; the rest, and what had no time to be read, waits until it closes. */
  private holdBanner(screen: UiScreen): void {
    if (!this.el.banner.hidden && performance.now() - this.bannerAt > 1000) this.banners.shift();
    if (screen === 'book') this.banners = this.banners.filter(b => !b.book);
    this.paintBanner();
  }
  private paintBanner(): void {
    const b = this.banners[0], el = this.el.banner;
    el.hidden = !b || this.cur !== 'play'; el.classList.remove('out');
    if (el.hidden) return;
    this.bannerAt = performance.now(); this.bannerTill = this.bannerAt + (b.kind === 'info' ? 1800 : b.kind === 'catch' ? 2600 : 3200);
    el.dataset.kind = b.kind;
    el.replaceChildren(h('strong', {}, b.title), h('span', {}, b.sub, b.coins !== undefined && h('b', {}, ' +', vnd(this.lang, b.coins))));
    replay(el, 'in');
    this.el.live.textContent = `${b.title}. ${b.sub}${b.coins !== undefined ? ` ${vnd(this.lang, b.coins)}` : ''}`;
  }
  private tickBanner(dt: number): void {
    this.fullQuiet = Math.max(0, this.fullQuiet - dt);
    if (!this.banners.length || this.el.banner.hidden) return;
    const left = this.bannerTill - performance.now(); if (left > 0) { this.el.banner.classList.toggle('out', left < 300); return; }
    this.banners.shift();
    this.paintBanner();
  }

  speech(said: readonly TalkSound[], plain: string | null = null): void {
    if (!this.changed('subs', said.map(s => s.line).join() + '|' + (plain ?? ''))) return;
    this.el.subs.replaceChildren(...[...said.map(s => LINES[s.line][this.lang]), ...(plain ? [plain] : [])].map(t => h('p', {}, h('span', {}, t))));
  }
  sold(units: number, money: number): void {
    if (this.banners[0]?.kind === 'full') this.bannerTill = 0;
    this.el.live.textContent = this.t.soldMsg(num(this.lang, Math.round(units)), vnd(this.lang, Math.round(money)));
  }
  /** Town news replaces older town news at once: nobody wants a queue of fish. */
  private news(b: Banner): void { this.banners.length = 0; this.say(b); }
  delivered(to: number, pay: number, tip: number): void { this.news({ kind: 'catch', title: this.t.delivered(this.play.house(to)), sub: tip ? this.t.deliveredTip : this.t.deliveredSub, coins: pay }); }
  /** After the news of the job itself. */
  firstRide(where: 'square' | 'yard' | 'garage'): void { const x = this.t.first; this.say({ kind: 'unlock', title: x.title, sub: x[where] }); }
  levelUp(job: Job, to: number, level: number): void { const x = this.t.levels; this.say({ kind: 'unlock', title: x.up(x.jobs[job], to), sub: x.sub(level) }); }
  /** After the news of the job itself. */
  missionDone(m: Mission, week: boolean): void { const x = this.t.book; this.bookIn = 0; this.say({ kind: 'unlock', title: week ? x.doneWeek : x.done, sub: x.doneSub(x.task[m.id](goalText(this.lang, m.id, goalOf(m, week)))), book: true }); }
  featDone(q: Feat): void { const x = this.t.book; this.bookIn = 0; const n = q.of === 'walk' || q.of === 'ride' ? q.at / 1000 : q.of === 'rest' ? q.at / 60 : q.at; this.say({ kind: 'unlock', title: x.featDone, sub: x.doneSub(x.feat[q.of](num(this.lang, n))), book: true }); }
  taxi(e: 'calls' | 'lost' | (Paid & { by: number })): void {
    const x = this.t.taxi; if (typeof e === 'string') return this.news({ kind: 'info', title: x[e], sub: x[e === 'calls' ? 'callsSub' : 'lostSub'] });
    this.news({ kind: 'catch', title: x.off(this.play.house(e.by)), sub: `${'★'.repeat(e.stars)}${'☆'.repeat(5 - e.stars)}  ${x.level(e.level)}`, coins: e.pay });
  }
  caught(c: Catch): void {
    const { t, lang } = this, seen = Object.keys(this.api.state.town.fish).length;
    this.news({ kind: 'catch', title: c.id === 'sandal' ? t.fish.sandal : t.caught(t.fish[c.id], num(lang, c.kg)), sub: c.id === 'sandal' ? t.junk : c.first ? t.newFish(seen, FISH.length) : FISH.some(f => f.id === c.id && f.tier === 4) ? t.legend : c.record ? t.record : t.again, coins: c.pay });
  }
  missed(why: 'soon' | 'late'): void { this.news({ kind: 'info', title: why === 'soon' ? this.t.soon : this.t.late, sub: why === 'soon' ? this.t.soonSub : this.t.lateSub }); }
  shell(id: ShellId, pay: number, n: number): void { const s = this.t.sea; this.news({ kind: 'catch', title: s.shells[id], sub: n === 1 ? s.first : s.again(n), coins: pay }); }
  surfaced(): void { this.news({ kind: 'info', title: this.t.sea.air, sub: this.t.sea.airSub }); }
  foundStar(n: number, pay: number): void { this.news({ kind: 'catch', title: this.t.star(n, STARS.length), sub: n === STARS.length ? this.t.starAll : this.t.starSub, coins: pay }); }
  unlockedArea(id: AreaId): void { this.say({ kind: 'unlock', title: this.t.unlocked(this.t.areas[id]), sub: this.t.unlockedSub }); }
  clearedArea(id: AreaId, bonus: number): void { this.say({ kind: 'clear', title: this.t.cleared(this.t.areas[id]), sub: this.t.clearedSub, coins: bonus }); }
  gearShop(id: CounterId): void { this.counter = id; }
  private gearPurse(): void { const b = this.modals.gear.querySelector('.shop-purse b')!, v = vnd(this.lang, Math.floor(this.api.state.money)); if (b.textContent !== v) b.textContent = v; }
  fed(who: 'cat' | 'dog', left: number): void { this.news({ kind: 'info', title: this.t.pet.fed[who], sub: left ? this.t.pet.meals(left) : this.t.pet.shop }); }
  lacking(g: GearId, at: CounterId): void { this.news({ kind: 'info', title: GEAR_WORDS[this.lang].need(GEAR_WORDS[this.lang].it[g][0]), sub: gearAt(g, at, this.lang) }); }
  phoneApp(app: App | null): void { this.app = app; }
  pocket(): void { const w = WORDS[this.lang]; if (!this.banners.some(b => b.title === w.pocket)) this.say({ kind: 'info', title: w.pocket, sub: w.pocketSub }); }
  bagFull(): void {
    if (this.fullQuiet > 0) return;
    this.fullQuiet = 12;
    replay(this.el.bag, 'nudge');
    this.say({ kind: 'full', title: this.t.bagFullMsg, sub: this.t.bagFullSub });
  }
  denied(reason: 'money' | 'max'): void {
    const msg = reason === 'money' ? this.t.deniedMoney : this.t.deniedMax;
    if (this.cur === 'shop') this.shop.denied(); else if (this.cur === 'gear') this.gear.denied(); else if (isLot(this.cur)) this.lots[this.cur].denied();
    else { replay(this.el.prompt, 'shake'); replay(this.el.purse, 'shake'); }
    this.el.live.textContent = msg;
  }

  fatal(message: string): void {
    const { t } = this, gl = /webgl/i.test(message);
    this.dead = true; this.loading.remove();
    document.exitPointerLock?.();
    const box = h('div', { class: 'fatal-in', role: 'alert' }, h('h1', {}, gl ? t.fatalGl : t.fatal),
      h('ul', {}, ...(gl ? t.fatalGlTips : t.fatalTips).map(x => h('li', {}, x))),
      h('div', { class: 'fatal-row' }, h('button', { class: 'btn', type: 'button', onclick: () => location.reload() }, t.reload), h('a', { class: 'link', href: HOME }, svg(ICON.back), t.site)),
      h('details', {}, h('summary', {}, t.detail), h('code', {}, message)));
    this.root.replaceChildren(h('section', { class: 'screen fatal' }, box));
    box.querySelector('button')!.focus();
  }
}
