import type { GameApi } from '../core/types.ts';
import { KINDS, PIECES, ROOM_MAX, countOf, furnishing, homeOf, pieceOf, stored, suited, type Kind, type Piece } from '../home/home.ts';
import './look.css';
import './room.css';
import { h, replay, svg } from './dom.ts';
import { ICON } from './icons.ts';
import { num, vnd, vndShort } from './strings.ts';
import type { Lang, Strings } from './strings.ts';

/** Furnishing a home: the list of furniture at the side, and the room itself in the free part of the window, where pieces are dragged. */
export class Decorate {
  readonly el: HTMLElement; readonly stage: HTMLElement;
  private api: GameApi; private t: Strings; private lang: Lang; private kind: Kind = 'living'; private id = PIECES[0].id; private key = ''; private told = ''; private fresh = -1e4; private late: string[] = [];
  private tabs = {} as Record<Kind, HTMLInputElement>; private cards: Record<string, { label: HTMLElement; input: HTMLInputElement; note: HTMLElement; art: HTMLElement }> = {};
  private list = h('div', { class: 'decor-items', role: 'radiogroup' }); private purse = h('b'); private note = h('p', { class: 'lot-note', role: 'status' }); private main: HTMLButtonElement; private body: HTMLElement;
  private bar: HTMLElement; private hint = h('span', { class: 'decor-hint' }); private held = h('b'); private spin: HTMLButtonElement[];

  constructor(api: GameApi, t: Strings, lang: Lang) {
    this.api = api; this.t = t; this.lang = lang; const x = t.decor, act = (label: string, icon: string, cls: string, run: () => void, text = false) => h('button', { class: `decor-act ${cls}`, type: 'button', 'aria-label': label, title: label, onclick: () => { run(); this.refresh(); } }, svg(icon), text ? h('span', {}, label) : null);
    this.spin = [act(x.left, ICON.turn, 'l', () => api.decor?.turn(1)), act(x.right, ICON.turn, 'r', () => api.decor?.turn(-1))];
    this.bar = h('div', { class: 'decor-bar', hidden: true }, this.held, this.spin[0], this.spin[1], act(x.store, ICON.store, 'store', () => { const s = api.decor?.selected; if (s) { this.told = x.stored(pieceOf(s.id)![lang]); api.decor!.putAway(); } }, true));
    this.stage = h('div', { class: 'lot-stage decor-stage', tabindex: 0, role: 'application', 'aria-label': x.stage }, this.hint, this.bar); this.pointers();
    this.stage.addEventListener('keydown', e => { const d = api.decor, s: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }; if (!d) return; if (s[e.key]) { if (d.selected) d.nudge(...s[e.key]); else d.orbit(s[e.key][0] * -28, s[e.key][1] * 18); } else if (e.code === 'KeyR') d.turn(e.shiftKey ? 1 : -1); else if (e.key === 'Delete' || e.key === 'Backspace') d.putAway(); else return; e.preventDefault(); e.stopPropagation(); this.refresh(); });
    const seg = h('div', { class: 'seg decor-tabs', role: 'radiogroup', 'aria-label': x.kinds }, ...KINDS.map(k => { const i = h('input', { type: 'radio', name: 'decor-tab', value: k, onchange: () => this.shelf(k) }); this.tabs[k] = i; return h('label', {}, i, h('span', {}, x.kind[k])); }));
    for (const p of PIECES) { const input = h('input', { type: 'radio', name: 'decor-item', value: p.id, onchange: () => { this.id = p.id; this.told = ''; this.refresh(); } }), note = h('span', { class: 'lot-tagline' }), art = h('span', { class: 'decor-art' }); this.cards[p.id] = { input, note, art, label: h('label', { class: 'lot-car' }, input, h('span', { class: 'lot-card' }, art, h('span', {}, h('b', {}, p[lang]), note))) }; }
    this.list.setAttribute('aria-label', x.title); this.main = h('button', { class: 'buy lot-main', type: 'button', onclick: () => this.act() }); this.body = h('div', { class: 'lot-body' }, seg, this.list);
    this.el = h('section', { class: 'screen lot decor', hidden: true }, this.stage, h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'decor-h' },
      h('header', {}, h('h2', { id: 'decor-h' }, x.title), h('span', { class: 'shop-purse' }, this.purse), h('button', { class: 'x', type: 'button', 'aria-label': t.close, onclick: () => api.resume() }, svg(ICON.close))),
      this.body, h('footer', {}, this.note, h('div', { class: 'lot-go' }, this.main))));
  }
  /** One finger moves a piece or turns the room, two bring it closer, and so does the wheel. */
  private pointers(): void {
    const s = this.stage, on = new Map<number, [number, number]>(), gap = () => { const [a, b] = [...on.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); }; let was = 0;
    s.addEventListener('pointerdown', e => { if ((e.target as Element).closest('button')) return; on.set(e.pointerId, [e.clientX, e.clientY]); s.setPointerCapture(e.pointerId); if (on.size === 1) this.api.decor?.down(e.clientX, e.clientY); else if (on.size === 2) { this.api.decor?.drop(true); was = gap(); } this.refresh(); });
    s.addEventListener('pointermove', e => { if (!on.has(e.pointerId)) return; on.set(e.pointerId, [e.clientX, e.clientY]); if (on.size === 1) this.api.decor?.moveTo(e.clientX, e.clientY); else if (on.size === 2) { const g = gap(); if (was > 0 && g > 0) this.api.decor?.scale(was / g); was = g; } });
    for (const n of ['pointerup', 'pointercancel'] as const) s.addEventListener(n, e => { if (!on.delete(e.pointerId)) return; if (!on.size) this.api.decor?.drop(n === 'pointercancel'); this.refresh(); });
    s.addEventListener('wheel', e => { e.preventDefault(); this.api.decor?.scale(Math.exp(e.deltaY * 0.0012)); }, { passive: false });
  }

  open(): void { this.api.arrange(true); this.key = this.told = ''; this.late = PIECES.map(p => p.id).filter(i => !this.cards[i].art.firstChild); this.shelf(this.kind); }
  close(): void { this.api.arrange(false); }
  get first(): HTMLElement { return this.tabs[this.kind]; }
  private shelf(k: Kind): void { this.kind = k; this.tabs[k].checked = true; const here = homeOf(this.api.indoors() ?? ''), l = PIECES.filter(p => p.kind === k && (!here || suited(here, p))); this.list.replaceChildren(...l.map(p => this.cards[p.id].label)); this.list.scrollTo(0, 0); if (!l.some(p => p.id === this.id)) this.id = l[0].id; this.cards[this.id].input.checked = true; this.told = ''; this.refresh(true); }
  private get piece(): Piece { return pieceOf(this.id)!; }

  refresh(force = false): void {
    const { api, t, lang } = this, x = t.decor, d = api.decor, s = api.state, sel = d?.selected ?? null, money = Math.floor(s.money), key = `${money}|${this.id}|${this.told}|${sel?.id}${sel?.x}${sel?.z}|${d?.fit}|${d?.turns}|${JSON.stringify(s.home.store)}${JSON.stringify(s.home.floors)}|${s.home.pieces.length}`; if (!force && key === this.key) return; this.key = key;
    this.purse.textContent = vnd(lang, money);
    for (const p of PIECES) if (p.kind === this.kind) { const c = this.cards[p.id], n = stored(s.home, p.id), all = countOf(s.home, p.id); c.note.classList.toggle('mine', n > 0); c.note.replaceChildren(...(n ? [p.on !== 'tile' ? x.inStore(n) : s.home.floors[api.indoors() ?? ''] === p.id ? x.laid : x.yours] : [vndShort(lang, p.price), all ? h('span', { class: 'decor-own' }, x.have(all)) : ''])); }
    this.hint.hidden = !!sel; this.hint.textContent = s.home.pieces.some(q => q.home === api.indoors()) ? x.hint : x.empty; this.bar.hidden = !sel; if (sel) { this.held.textContent = pieceOf(sel.id)![lang]; for (const b of this.spin) b.hidden = !d!.turns; }
    const p = this.piece, own = stored(s.home, p.id), can = own > 0 || s.money >= p.price; this.main.className = `buy lot-main${can ? ' can' : ''}`; this.main.setAttribute('aria-disabled', String(!can)); this.main.replaceChildren(...(own ? [p.on !== 'tile' ? x.put : s.home.floors[api.indoors() ?? ''] === p.id ? x.lift : x.lay] : [x.buy, h('span', { class: 'sum' }, vnd(lang, p.price))]));
    const bad = d && d.fit !== 'ok' ? x.no[d.fit] : ''; this.note.textContent = bad || this.told || (can ? x.about[p.on] : `${t.missing(vnd(lang, Math.max(1, Math.ceil(p.price - s.money))))}. ${t.lot.earn}`); this.note.classList.toggle('warn', !!bad || !can);
  }
  private act(): void {
    if (performance.now() - this.fresh < 450) return; const { api, lang } = this, x = this.t.decor, d = api.decor, p = this.piece, home = api.indoors(); if (!d || !home) return; const got = stored(api.state.home, p.id) > 0;
    if (!got && !d.buy(p.id)) return; this.fresh = performance.now(); const full = furnishing(api.state.home, homeOf(home)!.id).length >= ROOM_MAX;
    this.told = d.add(p.id) ? (p.on === 'tile' ? '' : got ? x.placed : x.bought(p[lang])) : full ? x.full : p.on === 'table' ? x.noTable : x.noRoom; if (!got) replay(this.cards[p.id].label, 'won'); this.refresh();
  }
  /** The pictures on the cards are taken one a frame, so that nothing stutters. */
  update(_dt: number): void { const i = this.late.shift(); if (i) { const c = this.api.picture(i); if (c) { const v = h('canvas', { width: c.width, height: c.height, 'aria-hidden': 'true' }); v.getContext('2d')!.drawImage(c, 0, 0); this.cards[i].art.replaceChildren(v); } } this.refresh(); }
  denied(): void { replay(this.main, 'shake'); replay(this.note, 'shake'); }
}
