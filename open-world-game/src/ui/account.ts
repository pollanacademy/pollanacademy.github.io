import './look.css';
import './account.css';
import { parseSave } from '../core/economy.ts';
import { playerLevel } from '../core/levels.ts';
import { enabled } from '../net/account.ts';
import { keep, type Side } from '../net/keep.ts';
import { tidyName } from '../net/sync.ts';
import { focusables, h } from './dom.ts';
import { STRINGS, vnd, type Lang } from './strings.ts';

type View = 'tab' | 'login' | 'name' | 'me' | 'ask' | 'hold' | 'waiting' | 'reset';
const HOME: string = import.meta.env.VITE_HOME ?? '../';
let one: Account | null = null;
/** Opens the panel over whatever is on the screen: the login, or the account of who is logged in. */
export const openAccount = (what?: 'reset') => one?.open(what);
/** The words of its line in the menus. */
export const accountText = () => one?.line() ?? '';

/** The school account inside the game: log in, name the character, choose between two games. It lies over the menus and shares nothing with them but the look. */
export class Account {
  private root = h('div', { class: 'cc acc', hidden: true });
  private sign = h('p', { class: 'acc-sign', role: 'status', hidden: true });
  private view: View | null = null; private want: View | null = null;
  private busy = false; private staff = false; private before: HTMLElement | null = null;
  /** what has opened by itself already */ private shown = new Set<View>();
  private status: HTMLElement | null = null;

  /** Make it before Ui, so that its keys come first. */
  static make(): Account { return (one ??= new Account()); }
  private constructor() {
    try { this.staff = localStorage.getItem('pollan-who') === 'staff'; } catch { /* storage blocked */ }
    document.body.append(this.root, this.sign);
    for (const e of ['keydown', 'keyup', 'keypress'] as const) addEventListener(e, k => this.onKey(k), true);
    for (const e of ['resize', 'scroll'] as const) visualViewport?.addEventListener(e, () => this.fit());
    keep.onChange = () => this.changed(); setInterval(() => this.paintSign(), 15000);
  }
  private get lang(): Lang { return document.documentElement.lang === 'en' ? 'en' : 'vi'; }
  private get t() { return STRINGS[this.lang].account; }
  private get screen() { return document.getElementById('ui')?.dataset.screen ?? ''; }

  line(): string {
    const { t } = this, s = keep.status;
    return s === 'guest' ? t.login : s === 'ended' ? t.again : s === 'ask' ? t.askLine : s === 'waiting' ? t.waitLine : s === 'newer' || s === 'broken' ? t.problem : s === 'name' ? t.noName : keep.note.name ? t.as(keep.note.name) : s === 'wait' ? t.opening : t.title;
  }
  /** Only who is logged in plays. Where there is no login at all (another address than the school's site) the game is open. */
  locked(): boolean { const s = keep.status; return s === 'guest' || s === 'ended'; }
  open(what?: 'reset'): void {
    if (!this.view) this.before = document.activeElement as HTMLElement | null;
    this.want = what ?? null; this.render(this.want ?? this.fitting());
  }
  private fitting(): View {
    const s = keep.status;
    return s === 'tab' ? s : s === 'guest' || s === 'ended' ? 'login' : s === 'name' || s === 'ask' || s === 'waiting' ? s : s === 'newer' || s === 'broken' ? 'hold' : 'me';
  }
  private close(): void {
    if (!this.view || this.busy || this.view === 'tab') return;
    if (this.view === 'name') keep.didAsk();
    const v = this.view; this.view = this.want = null; this.root.hidden = true; this.root.replaceChildren(); this.behind(false);
    if (v === 'ask') keep.later();
    (this.before?.isConnected ? this.before : document.querySelector<HTMLElement>('.screen:not([hidden]) [data-first]'))?.focus({ preventScroll: true }); this.before = null;
    this.changed();
  }
  private behind(on: boolean) { const ui = document.getElementById('ui'); if (ui) ui.inert = on; document.body.classList.toggle('with-account', on); }

  /** Something is different: the line in the menus, the sign, and the panel if it says something else now. */
  private changed(): void {
    for (const e of document.querySelectorAll('[data-account]')) if (e.lastElementChild) e.lastElementChild.textContent = this.line();
    this.paintSign(); if (!keep.ready) return;
    if (document.getElementById('load')) { setTimeout(() => this.changed(), 400); return; } // the opening picture is still melting away
    const v = this.fitting(); if (!enabled && v !== 'tab') return;
    if (this.view) { if (v !== this.view && (v === 'tab' || (!this.busy && !this.want))) this.render(v); else this.paintStatus(); return; }
    // these ask by themselves, once
    if (this.shown.has(v) || !(v === 'tab' || v === 'ask' || v === 'hold' || (v === 'name' && !keep.note.asked && this.screen === 'title'))) return;
    if (this.screen === 'play') dispatchEvent(new CustomEvent('catco:pause'));
    this.open();
  }
  private paintSign(): void { const on = !this.view && keep.late; if (this.sign.hidden === on) { this.sign.hidden = !on; this.sign.textContent = on ? this.t.sign : ''; } }
  private saying(): string {
    const { t } = this, s = keep.status, soon = keep.note.dirty || s === 'wait';
    if (s === 'offline' || s === 'fast' || keep.late) return t.late;
    return soon ? t.soon : keep.savedAt ? t.saved(this.time(keep.savedAt)) : t.savedAll;
  }
  private paintStatus(): void { if (this.status) { const s = this.saying(); if (this.status.textContent !== s) this.status.textContent = s; } }
  private time(at: number): string {
    const far = new Date(at).toDateString() !== new Date().toDateString();
    return new Intl.DateTimeFormat(this.lang === 'en' ? 'en-GB' : 'vi-VN', { hour: '2-digit', minute: '2-digit', ...(far && { day: 'numeric', month: 'numeric' }) }).format(at);
  }

  // ---------- pages ----------
  private render(v: View): void {
    this.view = v; this.shown.add(v); this.status = null; this.busy = false;
    const [title, sub, ...body] = this[v]();
    const x = h('button', { class: 'acc-x', type: 'button', 'aria-label': STRINGS[this.lang].close, html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>', onclick: () => this.close() });
    const page = h('section', { class: 'sheet acc-page', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'acc-h', ...(sub && { 'aria-describedby': 'acc-p' }), 'data-view': v }, h('header', {}, h('h2', { id: 'acc-h', class: 'k-title', tabindex: -1 }, title as string), v === 'tab' ? null : x), sub ? h('p', { id: 'acc-p', class: 'acc-sub' }, sub) : null, ...body);
    this.root.replaceChildren(page); this.root.hidden = false; this.behind(true); this.fit(); this.paintSign();
    (page.querySelector<HTMLElement>('[data-first]') ?? page.querySelector<HTMLElement>('h2'))?.focus({ preventScroll: true });
  }
  private field(id: string, label: string, props: Record<string, string | number | boolean>, extra: Node | null = null) {
    const input = h('input', { id, required: true, 'aria-describedby': `${id}-e`, spellcheck: 'false', ...props }), err = h('p', { class: 'acc-err', id: `${id}-e`, role: 'alert' });
    const say = (m: string) => { err.textContent = m; input.setAttribute('aria-invalid', String(!!m)); return !m; };
    input.addEventListener('input', () => { if (err.textContent) say(''); });
    return { input, say, el: h('div', { class: 'acc-field' }, h('label', { for: id }, label), h('div', { class: 'acc-in' }, input, extra), err) };
  }
  private go(label: string, props: Record<string, string | number | boolean | ((e: Event) => void)> = {}) { return h('button', { class: 'k-go', type: 'button', ...props }, label); }
  private link(label: string, onclick: () => void) { return h('button', { class: 'k-item acc-link', type: 'button', onclick }, label); }
  /** While the server is asked: no second press, and the button says what is happening. */
  private wait(b: HTMLButtonElement, label: string | null, busy = label !== null) {
    this.busy = busy; if (label !== null) b.dataset.was ??= b.textContent!; else if (b.dataset.was) { label = b.dataset.was; delete b.dataset.was; }
    if (label) b.textContent = label; for (const e of this.root.querySelectorAll('button')) e.disabled = this.busy;
  }

  private login(): [string, string, ...Node[]] {
    const { t, staff } = this;
    const who = this.field('acc-id', staff ? t.user : t.phone, { type: staff ? 'text' : 'tel', name: 'username', inputmode: staff ? 'text' : 'tel', autocomplete: 'username', autocapitalize: 'none', autocorrect: 'off', maxlength: 40, 'data-first': true });
    const eye = h('button', { class: 'acc-eye', type: 'button', 'aria-pressed': 'false', 'aria-label': t.showPass, onclick: () => { const on = pw.input.type === 'password'; pw.input.type = on ? 'text' : 'password'; eye.textContent = on ? t.hide : t.show; eye.setAttribute('aria-pressed', String(on)); } }, t.show);
    const pw = this.field('acc-pw', t.password, { type: 'password', name: 'password', autocomplete: 'current-password', autocapitalize: 'none', maxlength: 200 }, eye);
    const b = this.go(t.login, { type: 'submit' }), swap = this.link(staff ? t.family : t.staff, () => { this.staff = !staff; this.render('login'); });
    const form = h('form', { novalidate: true, onsubmit: e => {
      e.preventDefault(); if (this.busy) return;
      const okPw = pw.say(pw.input.value ? '' : t.errPassword), okId = who.say(who.input.value.trim() ? '' : staff ? t.errUser : t.errPhone);
      if (!okPw || !okId) return (okId ? pw : who).input.focus();
      this.wait(b, t.busy);
      void keep.login(who.input.value, pw.input.value, staff).then(r => {
        this.wait(b, null);
        if ('uid' in r) { pw.input.value = who.input.value = ''; const v = this.fitting(); if (keep.closed) return this.wait(b, t.opening); if (v === 'login') { pw.say(t.offline); return; } if (v === 'me' && keep.known) return this.close(); return this.render(v); }
        const f = r.why === 'who' ? who : pw; f.say(r.why === 'who' ? (staff ? t.errUser : t.errPhone) : r.why === 'bad' ? (staff ? t.badUser : t.bad) : t[r.why]); f.input.focus(); f.input.select();
      });
    } }, who.el, pw.el, h('div', { class: 'acc-row' }, b, swap));
    return [keep.status === 'ended' ? t.again : t.toPlay, keep.status === 'ended' ? t.ended : t.why, form, h('p', { class: 'acc-foot' }, t.none + ' ', h('a', { href: `${HOME}portal.html`, target: '_blank', rel: 'noopener' }, t.portal))];
  }
  private name(): [string, string, ...Node[]] {
    const { t } = this, had = keep.note.name;
    const f = this.field('acc-name', t.name, { type: 'text', name: 'nickname', autocomplete: 'off', maxlength: 16, enterkeyhint: 'done', 'data-first': true }); if (had) f.input.value = had;
    const b = this.go(t.nameSave, { type: 'submit' });
    const form = h('form', { novalidate: true, onsubmit: e => {
      e.preventDefault(); if (this.busy) return; if (!tidyName(f.input.value)) { f.say(t.nameBad); return f.input.focus(); }
      this.wait(b, t.nameSave);
      void keep.rename(f.input.value).then(r => { this.wait(b, null); if (r === 'ok') return had ? this.open() : this.close(); if (r === 'login' || r === 'waiting') return this.open(); f.say(r === 'name' ? t.nameBad : t.offline); f.input.focus(); });
    } }, f.el, h('div', { class: 'acc-row' }, b, this.link(had ? STRINGS[this.lang].back : t.later, () => (had ? this.open() : this.close()))));
    return [had ? t.renameTitle : t.nameTitle, t.nameSub, form];
  }
  private out(): HTMLElement {
    const { t } = this, b = this.link(t.logout, () => { this.wait(b, t.leaving); void keep.logout(); });
    return h('div', { class: 'acc-out' }, b, h('small', {}, t.logoutSub));
  }
  private me(): [string, string, ...Node[]] {
    const { t } = this; this.status = h('p', { class: 'acc-sub', role: 'status' }, this.saying());
    return [keep.note.name ?? t.title, '', this.status, h('div', { class: 'acc-row' }, this.go(STRINGS[this.lang].close, { 'data-first': true, onclick: () => this.close() }), ...(keep.known ? [this.link(t.rename, () => { this.want = 'name'; this.render('name'); })] : [])), this.out()];
  }
  private tab(): [string, string, ...Node[]] { const { t } = this; return [t.tabTitle, t.tab, h('div', { class: 'acc-row' }, this.go(t.playHere, { 'data-first': true, onclick: () => keep.playHere() }))]; }
  private waiting(): [string, string, ...Node[]] { const { t } = this; return [t.waitLine, t.waiting, h('div', { class: 'acc-row' }, this.go(STRINGS[this.lang].close, { 'data-first': true, onclick: () => this.close() })), this.out()]; }
  private ask(): [string, string, ...Node[]] {
    const { t, lang } = this, q = keep.question!;
    const side = (name: string, s: Side, which: 'here' | 'online') => {
      const d = parseSave(s.text)!.s;
      const b = h('button', { class: 'acc-side', type: 'button', onclick: () => { this.wait(b, null, true); this.shown.delete('ask'); void keep.pick(which).then(() => { if (!keep.closed) { this.busy = false; this.close(); } }); } }, h('small', {}, name), h('b', {}, t.level(playerLevel(d.town))), h('span', { class: 'k-num' }, vnd(lang, Math.floor(d.money))), h('small', {}, s.at ? t.playedAt(this.time(s.at)) : ''));
      return b;
    };
    return [t.askTitle, t.askSub, h('div', { class: 'acc-sides' }, side(t.here, q.here, 'here'), side(t.online, q.online, 'online'))];
  }
  private hold(): [string, string, ...Node[]] {
    const { t } = this;
    if (keep.status === 'newer') return [t.newerTitle, t.newer, h('div', { class: 'acc-row' }, this.go(STRINGS[this.lang].reload, { 'data-first': true, onclick: () => location.reload() }))];
    const b = this.link(t.replace, () => { if (b.textContent !== t.replaceSure) { b.textContent = t.replaceSure; return; } this.wait(b, t.replaceSure); void keep.replace().then(() => { this.wait(b, null); this.open(); }); });
    return [t.brokenTitle, t.broken, h('div', { class: 'acc-row' }, this.go(STRINGS[this.lang].close, { 'data-first': true, onclick: () => this.close() }), ...(keep.hasLocal ? [b] : []))];
  }
  private reset(): [string, string, ...Node[]] {
    const { t } = this, b = this.go(t.resetYes, { class: 'k-go acc-bad', onclick: () => { this.wait(b, t.resetting); void keep.reset(); } });
    return [t.resetTitle, t.resetSub, h('div', { class: 'acc-row' }, this.go(t.resetNo, { 'data-first': true, onclick: () => this.close() }), b)];
  }

  // ---------- keys and size ----------
  private onKey(e: KeyboardEvent): void {
    if (!this.view) return;
    e.stopImmediatePropagation(); // neither the menus nor the game hear what is typed here
    if (e.type !== 'keydown' || e.isComposing) return;
    if (e.key === 'Escape') { e.preventDefault(); if (!e.repeat) this.close(); return; }
    const list = focusables(this.root), at = list.indexOf(document.activeElement as HTMLElement), n = list.length, step = e.key === 'Tab' ? (e.shiftKey ? -1 : 1) : e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (!step || !n) return;
    e.preventDefault(); list[at < 0 ? (step > 0 ? 0 : n - 1) : (at + step + n) % n].focus();
  }
  /** Stay above the keyboard of a phone. */
  private fit(): void {
    const v = visualViewport; if (!this.view || !v) return;
    this.root.style.setProperty('--h', `${Math.round(v.height)}px`); this.root.style.setProperty('--y', `${Math.round(v.offsetTop)}px`);
    if (v.height < innerHeight - 80) (document.activeElement as HTMLElement | null)?.closest('.acc-field')?.scrollIntoView({ block: 'nearest' });
  }
}
