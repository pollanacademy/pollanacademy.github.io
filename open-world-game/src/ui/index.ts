import { choices } from '../core/quality.ts';
import type { Paid } from '../core/fares.ts';
import { waiting } from '../core/book.ts';
import { titleNow, type Feat } from '../core/feats.ts';
import { goalOf, type Mission } from '../core/missions.ts';
import type { Job } from '../core/levels.ts';
import type { Emote } from '../people/types.ts';
import { FISH, STARS, type Catch } from '../core/jobs.ts';
import { BUILDINGS } from '../core/town.ts';
import './styles.css';
import { GARDEN, UPGRADE_IDS } from '../core/config.ts';
import { AREAS } from '../core/layout.ts';
import type { AreaId } from '../core/layout.ts';
import { VEHICLES } from '../vehicles/garage.ts';
import { homeOf } from '../home/home.ts';
import type { DriveHud, GameApi, LoadStep, Prompt, Settings, UiModule, UiScreen } from '../core/types.ts';
import { focusables, h, reducedMotion, replay, svg } from './dom.ts';
import { ICON, SACK } from './icons.ts';
import { Loading } from './loading/index.ts';
import { WAVE } from './loading/wave.ts';
import { BookScreen } from './book.ts';
import { Closet } from './closet.ts';
import { Decorate } from './decor.ts';
import { kmh, Lot } from './lot.ts';
import { Shop } from './shop.ts';
import { STRINGS, num, vnd, goalText, saveSiteLang, siteLang } from './strings.ts';
import type { Lang, Strings } from './strings.ts';

type Modal = 'title' | 'pause' | 'shop' | 'settings' | 'dealer' | 'garage' | 'closet' | 'decor' | 'book';
type Gesture = Exclude<Emote, 'pet' | 'exercise' | 'sip' | 'move'>;
const EMOTES: Gesture[] = ['wave', 'bow', 'cheer', 'dance', 'think', 'phone'];
/** A panel at the side with something live beside it. */
const isLot = (s: UiScreen): s is 'dealer' | 'garage' | 'closet' | 'decor' => s === 'dealer' || s === 'garage' || s === 'closet' || s === 'decor';
type HintId = 'move' | 'look' | 'cut' | 'sprint' | 'jump' | 'view' | 'stop' | 'emote' | 'closet' | 'book';
interface Banner { kind: 'unlock' | 'clear' | 'full' | 'info' | 'catch'; title: string; sub: string; coins?: number; /** says that something waits in the notebook */ book?: boolean }
const HINT_KEY = 'bennang-hints';
const QUALITIES: Settings['quality'][] = ['auto', ...choices(matchMedia('(pointer: coarse)').matches)];

/** The Pollan home page. The one-file copy lives elsewhere, so it needs the full address. */
const HOME: string = import.meta.env.VITE_HOME ?? '../';

export class Ui implements UiModule {
  private cur: UiScreen = 'loading';
  private from: 'title' | 'pause' = 'title';
  private t!: Strings;
  private lang!: Lang;
  private shop!: Shop; private book!: BookScreen;
  private lots!: { dealer: Lot; garage: Lot; closet: Closet; decor: Decorate };
  private el!: ReturnType<Ui['hud']>;
  private modals = {} as Record<Modal, HTMLElement>;
  private last = new Map<string, unknown>();
  private shownAt = 0;
  private loading = new Loading();
  private moneyShown = -1;
  private banners: Banner[] = [];
  /** In real time, not game time: a slow phone runs few, shortened frames, and the news would stay up for ages. */
  private bannerAt = 0; private bannerTill = 0;
  private fullQuiet = 0;
  private hintsUsed: Set<HintId>;
  private hintTime = 0;
  private wheelTime = 0;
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
    let used: HintId[] = [];
    try { used = JSON.parse(localStorage.getItem(HINT_KEY) ?? '[]') as HintId[]; } catch { /* first visit */ }
    this.hintsUsed = new Set(Array.isArray(used) ? used : []);
    this.build();
    this.show('loading');
    addEventListener('keydown', e => this.onKey(e), true);
    addEventListener('mousemove', e => { if (this.cur === 'play' && Math.abs(e.movementX) > 2) this.used('look'); });
    addEventListener('pointerdown', e => { if (this.cur === 'play' && e.button === 0 && e.pointerType === 'mouse') this.used('cut'); });
  }
  get screen(): UiScreen { return this.cur; }

  // ---------- building ----------
  private build(): void {
    this.lang = this.api.settings.lang === 'en' ? 'en' : 'vi';
    this.t = STRINGS[this.lang];
    document.documentElement.lang = this.lang;
    document.title = this.t.docTitle;
    this.last.clear();
    this.moneyShown = -1;
    this.shop = new Shop(this.api, this.t, this.lang); this.book = new BookScreen(this.api, this.t, this.lang);
    this.lots = { dealer: new Lot(this.api, this.t, this.lang, 'dealer'), garage: new Lot(this.api, this.t, this.lang, 'garage'), closet: new Closet(this.api, this.t, this.lang), decor: new Decorate(this.api, this.t, this.lang) };
    this.el = this.hud();
    this.modals = { dealer: this.lots.dealer.el, garage: this.lots.garage.el, closet: this.lots.closet.el, decor: this.lots.decor.el, book: this.book.el, title: this.titleScreen(), pause: this.pauseScreen(), shop: this.shopScreen(), settings: this.settingsScreen() };
    this.root.replaceChildren(this.el.hud, ...Object.values(this.modals), this.el.banner, this.el.live);
    this.paintBanner();
  }

  private hud() {
    const { t } = this;
    const areaName = h('strong'), areaPct = h('span', { class: 'pct' }), areaBar = h('i');
    const bar = h('div', { class: 'bar', role: 'progressbar', 'aria-label': t.mown, 'aria-valuemin': 0, 'aria-valuemax': 100 }, areaBar);
    const areaSub = h('span', { class: 'area-sub' });
    const area = h('div', { class: 'tag area' }, h('div', { class: 'area-top' }, areaName, areaPct), bar, areaSub);

    const steps = [[t.step1, ''], [t.step2, t.step2How], [t.step3, t.step3How]].map(([a, b]) =>
      h('li', {}, h('span', { class: 'box', html: ICON.check }), h('div', {}, h('b', {}, a), h('small', {}, b))));
    const guideDone = h('p', { class: 'guide-done' }, t.stepDone);
    const guide = h('div', { class: 'guide', hidden: true }, h('h2', {}, t.steps), h('ol', {}, ...steps), guideDone);

    const todoHead = h('h2', {}, t.todo), todoSub = h('p', { class: 'todo-sub' }), rank = h('p', { class: 'todo-rank', hidden: true });
    const todoRows = [0, 1, 2].map(() => { const go = h('span', { class: 'go-arrow', html: ICON.up }), label = h('b'), far = h('span', { class: 'far' }), li = h('li', {}, go, label, far); return { li, go, label, far }; });
    const todo = h('div', { class: 'guide todo', hidden: true }, todoHead, todoSub, rank, h('ul', {}, ...todoRows.map(r => r.li)));

    const money = h('span', { class: 'n' });
    const floats = h('div', { class: 'floats', 'aria-hidden': 'true' });
    const purse = h('div', { class: 'patch purse', role: 'group', 'aria-label': t.money }, money);
    const pause = h('button', { class: 'patch hud-pause', type: 'button', 'aria-label': t.pause, onclick: () => dispatchEvent(new CustomEvent('catco:pause')) }, svg(ICON.pause));

    const bagN = h('span', { class: 'bag-n' }), bagCap = h('span', { class: 'bag-cap' }), bagNote = h('span', { class: 'bag-note' });
    const sack = svg(SACK, 'sack');
    const bagBar = h('i');
    const bag = h('div', { class: 'patch bag', role: 'group', 'aria-label': t.bag }, sack,
      h('div', { class: 'bag-txt' }, h('div', { class: 'bag-line' }, bagN, bagCap), h('div', { class: 'bar' }, bagBar), bagNote));

    const key = h('kbd', {}, 'E'), tapIco = svg(ICON.hand, 'ico tap');
    const pTitle = h('strong'), pSub = h('span', { class: 'p-sub' }), pPrice = h('span', { class: 'p-price' });
    const prompt = h('button', { class: 'tag prompt', type: 'button', hidden: true, tabindex: -1, onclick: () => this.api.interact() },
      h('span', { class: 'p-key' }, key, tapIco), h('span', { class: 'p-txt' }, pTitle, pSub), pPrice);

    const hint = (id: HintId, keys: (Node | string)[], label: string) => h('li', { 'data-hint': id }, h('span', { class: 'ks' }, ...keys), h('span', {}, label));
    const k = (s: string) => h('kbd', {}, s), w = (s: string) => h('span', { class: 'kw' }, s);
    const look = w(t.keys.mouse);
    const hints = h('ul', { class: 'hints' },
      hint('move', [k('W'), k('A'), k('S'), k('D')], t.hint.move),
      hint('look', [look], t.hint.look),
      hint('cut', [w(t.keys.hold), w(t.keys.or), k('F')], t.hint.cut),
      hint('sprint', [k('Shift')], t.hint.sprint),
      hint('jump', [k('Space')], t.hint.jump),
      hint('view', [k('V')], t.hint.view),
      hint('emote', [k('G')], t.hint.emote),
      hint('closet', [k('C')], t.hint.closet),
      hint('book', [k('B')], t.hint.book),
      hint('stop', [k('Esc')], t.hint.stop));
    const emotes = h('div', { class: 'emotes', role: 'group', 'aria-label': t.hint.emote, hidden: true }, ...EMOTES.map((id, i) => h('button', { type: 'button', tabindex: -1, onclick: () => this.emote(id) }, h('kbd', {}, String(i + 1)), h('span', {}, t.emotes[id]))));
    const smile = h('button', { class: 'patch hud-pause hud-smile', type: 'button', 'aria-label': t.hint.emote, onclick: () => this.tray() }, svg(ICON.smile));
    const bookN = h('i', { class: 'book-dot' }), book = h('button', { class: 'patch hud-pause hud-book', type: 'button', 'aria-label': t.book.open(0), onclick: () => this.api.openBook() }, svg(ICON.book), h('kbd', {}, 'B'), bookN);
    const tMove = h('span', { class: 'th th-move', 'data-hint': 'move' }, t.touchMove), tLook = h('span', { class: 'th th-look', 'data-hint': 'look' }, t.touchLook);

    const kph = h('b'), gear = h('span', { class: 'gear' }), leaveTxt = h('span');
    const leave = h('button', { type: 'button', tabindex: -1, onclick: () => this.api.leaveVehicle() }, svg(ICON.exit), leaveTxt, h('kbd', {}, 'E'));
    const drive = h('div', { class: 'patch drive', hidden: true }, h('div', { class: 'kph', role: 'img' }, kph, h('small', {}, 'km/h'), gear), leave);

    const wheel = h('ul', { class: 'hints wheel' }, ...([[['W'], 'gas'], [['S'], 'brake'], [['A', 'D'], 'steer'], [['Space'], 'hand'], [['H'], 'horn'], [['V'], 'view']] as const).map(([ks, id]) => h('li', {}, h('span', { class: 'ks' }, ...ks.map(k)), h('span', {}, t.driveHint[id]))));
    const hud = h('div', { class: 'hud', hidden: true },
      h('div', { class: 'hud-tl' }, area, guide, todo),
      h('div', { class: 'hud-tr' }, h('div', { class: 'hud-row' }, purse, book, smile, pause), floats),
      bag, drive, h('span', { class: 'dot', 'aria-hidden': 'true' }), prompt, hints, wheel, tMove, tLook, emotes);

    const banner = h('div', { class: 'banner', hidden: true });
    const live = h('div', { class: 'sr', role: 'status', 'aria-live': 'polite' });
    return { hud, todo, todoHead, todoSub, rank, todoRows, area, areaName, areaPct, areaBar, areaSub, bar, guide, steps, guideDone, money, purse, floats, bag, bagN, bagCap, bagNote, bagBar, sack, prompt, pTitle, pSub, pPrice, hints, look, banner, live, drive, kph, gear, leaveTxt, wheel, emotes, book, bookN };
  }

  private wordmark(tag: 'h1' | 'div'): HTMLElement {
    return h('div', { class: 'ld-mark' }, h(tag, { class: 'ld-name' }, this.t.title), svg(`<svg viewBox="0 0 600 60" preserveAspectRatio="none" aria-hidden="true"><path d="${WAVE}"/></svg>`, 'wave'));
  }
  private titleScreen(): HTMLElement {
    const { t, api } = this;
    return h('section', { class: 'screen title', hidden: true, 'aria-label': t.title },
      h('div', { class: 'title-in' },
        this.wordmark('h1'),
        h('p', { class: 'tagline' }, t.tagline),
        h('div', { class: 'go' },
          h('button', { class: 'btn big', type: 'button', id: 'go-town', 'data-first': true, onclick: () => api.enter('town') }, t.goTown),
          GARDEN && h('button', { class: 'btn big quiet', type: 'button', id: 'go-garden', onclick: () => api.enter('garden') }, t.goGarden)),
        api.hasSave && h('p', { class: 'saved' }, t.saved(vnd(this.lang, Math.floor(api.state.money)), api.state.town.stars.length, STARS.length)),
        h('div', { class: 'title-links' },
          h('button', { class: 'link', type: 'button', id: 'title-settings', onclick: () => this.openSettings('title') }, t.settings),
          this.langSwitch('title'),
          h('a', { class: 'link', href: HOME }, svg(ICON.back), t.site))));
  }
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
        h('button', { class: 'btn quiet', type: 'button', onclick: () => this.openSettings('pause') }, t.settings),
        h('div', { class: 'travel', role: 'group', 'aria-label': t.travel }, h('span', { class: 'travel-h' }, t.travel), ...([...(GARDEN ? ['garden' as const] : []), 'town', 'showroom', 'beach', 'pier'] as const).map(id => h('button', { class: 'btn quiet', type: 'button', onclick: () => this.api.travel(id) }, t.travelTo[id]))),
        h('a', { class: 'btn quiet', href: HOME }, t.site),
        h('p', { class: 'fine' }, t.pauseNote)));
  }
  private shopScreen(): HTMLElement {
    const purse = h('span', { class: 'shop-purse' }, h('b'));
    return this.dialog('shop', 'shop-h', this.t.shop, () => this.api.resume(), this.t.close, purse, this.shop.body);
  }
  private settingsScreen(): HTMLElement {
    const { t, api } = this, s = api.settings;
    const row = (label: string, ctl: Node, sub?: string, forId?: string) =>
      h('div', { class: 'set' }, h(forId ? 'label' : 'span', forId ? { for: forId } : {}, label, sub ? h('small', {}, sub) : null), ctl);
    const slider = (key: 'volume' | 'music' | 'sensitivity' | 'fov', min: number, max: number, step: number, fmt: (v: number) => string) => {
      const out = h('output', { for: `set-${key}` }, fmt(s[key]));
      const input = h('input', { type: 'range', id: `set-${key}`, min, max, step, value: s[key], 'aria-valuetext': fmt(s[key]) });
      const paint = () => input.style.setProperty('--v', `${((+input.value - min) / (max - min)) * 100}%`);
      input.addEventListener('input', () => { const v = +input.value; api.setSetting(key, v); out.textContent = fmt(v); input.setAttribute('aria-valuetext', fmt(v)); paint(); });
      paint();
      return h('span', { class: 'range' }, input, out);
    };
    const toggle = (key: 'autoCut' | 'invertY') => {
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
        this.hintsUsed.clear(); this.hintTime = 0; this.guiding = false; this.saveHints();
        this.build(); this.show('title');
      } }, t.resetYes),
      h('button', { class: 'btn quiet', type: 'button', onclick: () => { ask.hidden = true; reset.hidden = false; reset.focus(); } }, t.resetNo));
    const reset = h('button', { class: 'link warn', type: 'button', hidden: !api.hasSave, onclick: () => { reset.hidden = true; ask.hidden = false; ask.querySelectorAll('button')[1].focus(); ask.scrollIntoView({ block: 'nearest' }); } }, t.reset);
    return this.dialog('settings', 'set-h', t.settings, () => this.closeSettings(), t.back, null,
      h('div', { class: 'set-body' },
        h('div', { class: 'set wide' }, h('span', {}, t.quality), quality),
        row(t.volume, slider('volume', 0, 1, 0.05, pct), undefined, 'set-volume'),
        row(t.music, slider('music', 0, 1, 0.05, pct), undefined, 'set-music'),
        row(t.sensitivity, slider('sensitivity', 0.2, 3, 0.1, v => `x${num(this.lang, v)}`), undefined, 'set-sensitivity'),
        row(t.fov, slider('fov', 55, 95, 1, v => `${v}°`), undefined, 'set-fov'),
        GARDEN && row(t.autoCut, toggle('autoCut'), t.autoCutSub, 'set-autoCut'),
        h('div', { class: 'set wide' }, h('span', {}, t.viewMode), h('div', { class: 'seg', role: 'radiogroup', 'aria-label': t.viewMode }, ...(['third', 'first'] as const).map(v => h('label', {}, h('input', { type: 'radio', name: 'view', value: v, checked: s.view === v, onchange: () => api.setSetting('view', v) }), h('span', {}, t.viewModes[v]))))),
        row(t.invertY, toggle('invertY'), undefined, 'set-invertY'),
        row(t.language, this.langSwitch('set')),
        h('div', { class: 'reset' }, reset, ask)));
  }

  // ---------- navigation ----------
  show(screen: UiScreen): void {
    if (this.dead) return;
    const was = this.cur;
    this.cur = screen; this.shownAt = performance.now();
    this.root.dataset.screen = screen;
    if (screen === 'title' && was !== 'settings') this.swap('title', this.titleScreen());
    if (was === 'loading' && screen !== 'loading') { this.modals.title.hidden = false; this.loading.leave(this.modals.title); }
    if (screen === 'settings') { if (was === 'title' || was === 'pause') this.from = was; this.swap('settings', this.settingsScreen()); }
    if (screen === 'shop') { this.shop.refresh(); this.paintPurse(); }
    if (isLot(was) && was !== screen) { if (was === 'closet') this.api.showLook(null, 0); else if (was === 'decor') this.lots.decor.close(); else this.api.showVehicle(null); }
    if (screen !== 'play') this.tray(false);
    if ((was === 'play') !== (screen === 'play') || screen === 'book') this.holdBanner(screen);
    for (const [k, m] of Object.entries(this.modals)) m.hidden = k !== screen;
    const hud = this.el.hud;
    hud.hidden = screen === 'loading' || screen === 'title' || isLot(screen) || (screen === 'settings' && this.from === 'title');
    hud.inert = screen !== 'play';
    if (screen === 'play') { (document.activeElement as HTMLElement | null)?.blur?.(); return; }
    if (screen === 'loading') return;
    if (isLot(screen)) this.lots[screen].open(); else if (screen === 'book') this.book.open();
    const m = this.modals[screen];
    const first = isLot(screen) ? this.lots[screen].first : screen === 'book' ? this.book.first : m.querySelector<HTMLElement>('[data-first]') ?? m.querySelector<HTMLElement>('.buy') ?? focusables(m)[0];
    first?.focus({ preventScroll: true });
    m.querySelectorAll('.sheet > div').forEach(d => { d.scrollTop = 0; });
  }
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
    if (this.cur === 'play') {
      if (/^(Key[WASD]|Arrow)/.test(e.code)) this.used('move');
      else if (e.code === 'KeyF') this.used('cut');
      else if (e.code === 'Space') this.used(this.api.state.here ? 'cut' : 'jump');
      else if (e.code === 'KeyV') this.used('view');
      else if (e.code.startsWith('Shift')) this.used('sprint');
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'KeyG') { this.used('emote'); this.tray(); } else if (e.code === 'KeyC') { this.used('closet'); this.api.openCloset(); } else if (e.code === 'KeyB') { this.used('book'); this.api.openBook(); }
      else if (/^(Digit|Numpad)[1-6]$/.test(e.code)) this.emote(EMOTES[+e.code.slice(-1) - 1]);
      return;
    }
    if (e.repeat || this.dead) return;
    // The key that opened this screen must not also close it.
    const fresh = performance.now() - this.shownAt < 250;
    if (e.code === 'Escape' || (e.code === 'KeyE' && (this.cur === 'shop' || this.cur === 'book' || isLot(this.cur))) || (e.code === 'KeyB' && this.cur === 'book') || (e.code === 'KeyC' && this.cur === 'closet')) {
      // This press belongs to the menu. Without this the game would see it too and pause or reopen the shop.
      e.preventDefault(); e.stopImmediatePropagation();
      if (fresh) return;
      if (this.cur === 'settings') this.closeSettings();
      else if (this.cur === 'pause' || this.cur === 'shop' || this.cur === 'book' || isLot(this.cur)) this.api.resume();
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
  private used(id: HintId): void {
    if (this.hintsUsed.has(id)) return;
    this.hintsUsed.add(id);
    this.saveHints();
  }
  private saveHints(): void { try { localStorage.setItem(HINT_KEY, JSON.stringify([...this.hintsUsed])); } catch { /* storage blocked */ } }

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
    if (this.cur === 'shop') { this.shop.refresh(); this.paintPurse(); }
    if (isLot(this.cur)) this.lots[this.cur].update(dt); else if (this.cur === 'book') this.book.update();
    if (el.hud.hidden) return;

    // money counts toward its real value
    const target = Math.floor(s.money);
    if (this.moneyShown < 0 || reducedMotion() || Math.abs(target - this.moneyShown) < 1) this.moneyShown = target;
    else this.moneyShown += (target - this.moneyShown) * (1 - Math.exp(-dt * 7));
    const shown = Math.round(this.moneyShown);
    if (this.changed('money', shown)) el.money.textContent = vnd(lang, shown);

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

    const place = this.api.place(), room = this.api.indoors(), mine = !!room && s.home.owned.includes(room);
    if (this.changed('place', room ? room + mine : place)) { el.hud.classList.toggle('in-town', !!(place || room)); document.body.classList.toggle('in-town', !!(place || room)); this.last.delete('here'); }
    const here = s.here, pct = here ? Math.min(100, Math.floor(s.progress[here] * 100)) : -1;
    if (this.changed('here', here)) {
      el.areaName.textContent = room ? homeOf(room)![lang] : here ? t.areas[here] : place ? t.places[place][0] : t.yard;
      el.areaSub.textContent = room ? (mine ? t.yourHome : t.forSale) : here ? '' : place ? t.places[place][1] : t.yardSub;
      el.area.classList.toggle('yard', !here);
      replay(el.area, 'swap');
    }
    if (this.changed('pct', pct) && here) {
      el.areaPct.textContent = `${pct}%`;
      el.areaBar.style.transform = `scaleX(${pct / 100})`;
      el.bar.setAttribute('aria-valuenow', String(pct));
    }
    if ((this.bookIn -= dt) <= 0) { this.bookIn = 0.4; const n = waiting(s).length; if (this.changed('book', n)) { el.bookN.textContent = n ? String(n) : ''; el.bookN.hidden = !n; el.book.classList.toggle('ready', n > 0); el.book.setAttribute('aria-label', t.book.open(n)); } }
    this.paintTown(); this.paintDrive(drive, dt);
    this.paintPrompt(prompt);
    this.paintHints(dt);
    this.paintGuide(dt);
  }

  private paintPurse(): void {
    const v = Math.floor(this.api.state.money);
    if (this.changed('purse', v)) this.modals.shop.querySelector('.shop-purse b')!.textContent = vnd(this.lang, v);
  }

  /** A house by its sign, or by number when it is somebody's home. */
  private house(i: number): string { const b = BUILDINGS[i]; return b.sign ? b.sign[this.lang === 'en' ? 1 : 0] : this.t.homeNo(BUILDINGS.slice(0, i + 1).filter(x => !x.sign).length); }
  private paintTown(): void {
    const v = this.api.town(), { el, t, lang } = this;
    if (this.changed('todo', !!v)) el.todo.hidden = !v;
    if (!v) return;
    if (this.changed('todoH', v.fare ? 1000 + v.fare.to : v.carry?.to ?? -1)) { el.todoHead.textContent = v.fare ? t.taxi.to(this.house(v.fare.to)) : v.carry ? t.deliverTo(this.house(v.carry.to)) : t.todo; replay(el.todo, 'swap'); }
    const w = v.fare ?? v.carry, sub = w ? t.payTip(vnd(lang, w.pay), vnd(lang, w.tip)) : t.levels.you(v.level);
    if (this.changed('todoS', sub)) { el.todoSub.textContent = sub; el.todoSub.hidden = !sub; }
    const me = w ? null : titleNow(this.api.state); if (this.changed('rank', me)) { el.rank.textContent = me ? t.book.titles[me] : ''; el.rank.hidden = !me; }
    el.todoRows.forEach((r, i) => {
      const w = v.rows[i], id = w?.id ?? '', near = !!w && (w.id !== 'stars' || w.dist < 25);
      if (this.changed(`tl${i}`, `${id}${v.stars}`)) { r.li.hidden = !w; if (w) r.label.textContent = t.todoRow[w.id] + (w.id === 'stars' ? ` ${v.stars}/${STARS.length}` : ''); r.li.classList.toggle('main', i === 0); }
      if (!w) return;
      if (this.changed(`tn${i}`, near)) r.li.classList.toggle('faint', !near);
      if (this.changed(`td${i}`, near ? Math.round(w.dist) : -1)) r.far.textContent = near ? `${Math.round(w.dist)} m` : '';
      const a = Math.round((w.turn * 180) / Math.PI / 4) * 4; if (this.changed(`ta${i}`, a)) r.go.style.rotate = `${a}deg`;
    });
  }

  private paintDrive(d: DriveHud | null, dt: number): void {
    const { el, t } = this;
    if (this.changed('drive', d?.id ?? '')) { el.drive.hidden = !d; el.hud.classList.toggle('driving', !!d); if (d) { el.leaveTxt.textContent = t.leave[VEHICLES[d.id].kind]; replay(el.drive, 'in'); } }
    // the keys are shown for the first half minute at the wheel
    if (d) this.wheelTime += dt; if (this.changed('wheel', !!d && this.wheelTime < 30)) el.wheel.classList.toggle('on', !!d && this.wheelTime < 30);
    if (!d) return;
    const v = kmh(d.speed); if (this.changed('kph', v)) { el.kph.textContent = String(v); el.drive.style.setProperty('--f', Math.min(1, d.speed / VEHICLES[d.id].drive.top).toFixed(2)); el.kph.parentElement!.setAttribute('aria-label', `${t.speedNow} ${v} km/h`); }
    if (this.changed('gear', d.reverse)) el.gear.textContent = d.reverse ? t.reverse : '';
  }

  private paintPrompt(p: Prompt): void {
    const s = this.api.state, { el, t, lang } = this;
    const bag = Math.floor(s.bag), worth = Math.floor(s.bagValue);
    const key = !p ? '' : p.kind === 'gate' ? `g${p.area}${p.price}${p.canAfford}${Math.floor(s.money)}` : p.kind === 'regrow' ? `r${p.area}` : p.kind === 'sell' ? `s${bag}/${worth}` : p.kind === 'fish' ? `f${p.phase}` : p.kind === 'door' ? `d${p.to}/${p.tip}` : p.kind === 'ride' ? `v${p.id}` : p.kind === 'home' ? `h${p.id}${p.owned}` : p.kind === 'buyHome' ? `b${p.id}${p.canAfford}${p.sure}${Math.floor(s.money)}` : p.kind;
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
    else if (p.kind === 'pet') { title = t.pet[p.who]; sub = t.pet.sub; }
    else if (p.kind === 'dealer') { title = t.openDealer; sub = t.openDealerSub; } else if (p.kind === 'garage') { title = t.openGarage; sub = t.openGarageSub; }
    else if (p.kind === 'shop') { title = t.openShop; sub = t.openShopSub; }
    else if (p.kind === 'home') { title = p.owned ? t.goHome : t.seeHome; sub = homeOf(p.id)![lang]; if (!p.owned) price = p.price; }
    else if (p.kind === 'leaveHome') { title = t.leaveHome; sub = t.leaveHomeSub; } else if (p.kind === 'closet') { title = t.closet.title; sub = t.closetSub; } else if (p.kind === 'decorate') { title = t.decorate; sub = t.decorateSub; }
    else if (p.kind === 'buyHome') { off = !p.canAfford; price = p.price; title = p.sure ? t.buyHomeSure : t.buyHome; sub = p.need ? t.levels.need(p.need, p.level) : off ? t.missing(vnd(lang, Math.max(1, Math.ceil(p.price - s.money)))) : p.sure ? t.buyHomeSureSub : homeOf(p.id)![lang]; }
    else if (p.kind === 'gate') {
      off = !p.canAfford; price = p.price;
      title = t.gate(t.areas[p.area]);
      sub = p.canAfford ? t.gateYes : t.missing(vnd(lang, Math.max(1, Math.ceil(p.price - s.money))));
    } else if (p.kind === 'parcel') { title = t.parcel; sub = t.parcelSub; }
    else if (p.kind === 'door') { title = t.handOver; sub = this.house(p.to); price = p.pay + p.tip; }
    else if (p.kind === 'fish') [title, sub] = p.phase === 'bite' ? [t.bite, t.biteSub] : p.phase === 'wait' ? [t.waiting, t.waitingSub] : [t.cast, t.castSub];
    else { title = t.regrow(t.areas[p.area]); sub = p.gain > 1.005 ? t.regrowMore(String(Math.round((p.gain - 1) * 100))) : t.regrowSub; }
    el.pTitle.textContent = title;
    el.pSub.textContent = sub;
    el.prompt.classList.toggle('off', off); el.prompt.classList.toggle('bite', p.kind === 'fish' && p.phase === 'bite'); el.prompt.classList.toggle('calm', p.kind === 'fish' && p.phase === 'wait');
    el.prompt.classList.toggle('nokey', p.kind === 'sell' && off);
    el.prompt.setAttribute('aria-disabled', String(off));
    if (price >= 0) el.pPrice.replaceChildren(p.kind === 'sell' || p.kind === 'door' ? '+' : '', vnd(lang, price));
    else el.pPrice.replaceChildren();
    if (was !== p.kind) { replay(el.prompt, 'in'); el.live.textContent = `${title}. ${sub}`; }
  }

  private paintHints(dt: number): void {
    if (this.cur !== 'play') return;
    const { el, t } = this, s = this.api.state;
    this.hintTime += dt;
    if (!GARDEN || this.api.settings.autoCut || (s.here && s.totalCut > 5)) this.used('cut');
    if (this.touch && s.totalCut > 0) { this.used('move'); this.used('look'); }
    // Sprint and pause are only shown for the first minute, then everything steps aside.
    if (this.hintTime > 60) for (const id of ['sprint', 'jump', 'view', 'emote', 'closet', 'book', 'stop', 'look', 'move'] as HintId[]) this.used(id);
    const drag = document.body.dataset.look === 'drag';
    if (this.changed('drag', drag)) el.look.textContent = drag ? t.keys.drag : t.keys.mouse;
    if (this.changed('hints', [...this.hintsUsed].join())) {
      for (const n of el.hud.querySelectorAll<HTMLElement>('[data-hint]')) n.classList.toggle('used', this.hintsUsed.has(n.dataset.hint as HintId));
      el.hints.classList.toggle('gone', this.hintsUsed.size >= 10);
    }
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
    this.el.live.textContent = `${b.title}. ${b.sub}${b.coins !== undefined ? ` ${num(this.lang, b.coins)} ${this.t.coins}` : ''}`;
  }
  private tickBanner(dt: number): void {
    this.fullQuiet = Math.max(0, this.fullQuiet - dt);
    if (!this.banners.length || this.el.banner.hidden) return;
    const left = this.bannerTill - performance.now(); if (left > 0) { this.el.banner.classList.toggle('out', left < 300); return; }
    this.banners.shift();
    this.paintBanner();
  }

  sold(units: number, money: number): void {
    const f = h('span', {}, '+', vnd(this.lang, Math.round(money)));
    this.el.floats.append(f);
    setTimeout(() => f.remove(), 1700);
    replay(this.el.purse, 'glint');
    if (this.banners[0]?.kind === 'full') this.bannerTill = 0;
    this.el.live.textContent = this.t.soldMsg(num(this.lang, Math.round(units)), vnd(this.lang, Math.round(money)));
  }
  private gain(n: number): void { const f = h('span', {}, '+', vnd(this.lang, n)); this.el.floats.append(f); setTimeout(() => f.remove(), 1700); replay(this.el.purse, 'glint'); }
  /** Town news replaces older town news at once: nobody wants a queue of fish. */
  private news(b: Banner): void { this.banners.length = 0; this.say(b); }
  delivered(to: number, pay: number, tip: number): void { this.gain(pay); this.news({ kind: 'catch', title: this.t.delivered(this.house(to)), sub: tip ? this.t.deliveredTip : this.t.deliveredSub, coins: pay }); }
  /** After the news of the job itself. */
  firstRide(where: 'square' | 'yard' | 'garage'): void { const x = this.t.first; this.say({ kind: 'unlock', title: x.title, sub: x[where] }); }
  levelUp(job: Job, to: number, level: number): void { const x = this.t.levels; this.say({ kind: 'unlock', title: x.up(x.jobs[job], to), sub: x.sub(level) }); }
  /** After the news of the job itself. */
  missionDone(m: Mission, week: boolean): void { const x = this.t.book; this.bookIn = 0; this.say({ kind: 'unlock', title: week ? x.doneWeek : x.done, sub: x.doneSub(x.task[m.id](goalText(this.lang, m.id, goalOf(m, week)))), book: true }); }
  featDone(q: Feat): void { const x = this.t.book; this.bookIn = 0; const n = q.of === 'walk' || q.of === 'ride' ? q.at / 1000 : q.of === 'rest' ? q.at / 60 : q.at; this.say({ kind: 'unlock', title: x.featDone, sub: x.doneSub(x.feat[q.of](num(this.lang, n))), book: true }); }
  taxi(e: 'calls' | 'lost' | (Paid & { by: number })): void {
    const x = this.t.taxi; if (typeof e === 'string') return this.news({ kind: 'info', title: x[e], sub: x[e === 'calls' ? 'callsSub' : 'lostSub'] }); this.gain(e.pay);
    this.news({ kind: 'catch', title: x.off(this.house(e.by)), sub: `${'★'.repeat(e.stars)}${'☆'.repeat(5 - e.stars)}  ${x.level(e.level)}`, coins: e.pay });
  }
  caught(c: Catch): void {
    const { t, lang } = this, seen = Object.keys(this.api.state.town.fish).length; this.gain(c.pay);
    this.news({ kind: 'catch', title: c.id === 'sandal' ? t.fish.sandal : t.caught(t.fish[c.id], num(lang, c.kg)), sub: c.id === 'sandal' ? t.junk : c.first ? t.newFish(seen, FISH.length) : FISH.some(f => f.id === c.id && f.tier === 4) ? t.legend : c.record ? t.record : t.again, coins: c.pay });
  }
  missed(why: 'soon' | 'late'): void { this.news({ kind: 'info', title: why === 'soon' ? this.t.soon : this.t.late, sub: why === 'soon' ? this.t.soonSub : this.t.lateSub }); }
  foundStar(n: number, pay: number): void { this.gain(pay); this.news({ kind: 'catch', title: this.t.star(n, STARS.length), sub: n === STARS.length ? this.t.starAll : this.t.starSub, coins: pay }); }
  unlockedArea(id: AreaId): void { this.say({ kind: 'unlock', title: this.t.unlocked(this.t.areas[id]), sub: this.t.unlockedSub }); }
  clearedArea(id: AreaId, bonus: number): void { this.say({ kind: 'clear', title: this.t.cleared(this.t.areas[id]), sub: this.t.clearedSub, coins: bonus }); }
  bagFull(): void {
    if (this.fullQuiet > 0) return;
    this.fullQuiet = 12;
    replay(this.el.bag, 'nudge');
    this.say({ kind: 'full', title: this.t.bagFullMsg, sub: this.t.bagFullSub });
  }
  denied(reason: 'money' | 'max'): void {
    const msg = reason === 'money' ? this.t.deniedMoney : this.t.deniedMax;
    if (this.cur === 'shop') this.shop.denied(); else if (isLot(this.cur)) this.lots[this.cur].denied();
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
