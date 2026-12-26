/** What the police show on the screen: the call to stop, the ticket, the caps of a chase, the station. Lies over the game and lets every touch through except on the ticket. */
import './card.css';
import { h } from '../ui/dom.ts';
import { vnd } from '../ui/strings.ts';
import { due, type Ticket } from './rules.ts';
import { DESK, OFFICERS, WORDS } from './words.ts';

/** A sand-coloured peaked cap with a wide red band and a plain round badge. */
const CAP = '<svg viewBox="0 0 40 32" aria-hidden="true"><path d="M4 13C6 5 14 2 20 2s14 3 16 11c.5 2-1 4-3 4H7c-2 0-3.500-2-3-4Z" fill="#ecc79a"/><path d="M8 15h24v7c-7-2-17-2-24 0Z" fill="#d8281f"/><path d="M7 22c8-3 18-3 26 0 1 3-4 7-13 7S6 25 7 22Z" fill="#16202c"/><circle cx="20" cy="13" r="4.300" fill="#f0bf4c"/><circle cx="20" cy="13" r="2.300" fill="#1d4fa8"/></svg>';
const svg = (on = true) => { const t = document.createElement('template'); t.innerHTML = CAP; const s = t.content.firstElementChild!; if (on) s.classList.add('on'); return s; };
export class Card {
  readonly root = h('div', { class: 'police', hidden: true }); private call = h('div', { class: 'pc-call', hidden: true, role: 'status' }); private caps = h('div', { class: 'pc-caps', hidden: true }); private paper: HTMLElement | null = null; private bar: HTMLElement | null = null; private till = 0; private level = 0; private lang: 'vi' | 'en' = 'vi'; private done: (() => void) | null = null;
  constructor(home: HTMLElement) {
    this.root.append(h('div', { class: 'pc-dim' }), this.call, this.caps); home.append(this.root);
    addEventListener('keydown', e => { if (!this.done || e.repeat || !['KeyE', 'Enter', 'Space'].includes(e.code)) return; e.preventDefault(); e.stopImmediatePropagation(); this.take(); }, true);
    addEventListener('pointerdown', () => { if (this.done && document.pointerLockElement) this.take(); }, true); // the mouse is held by the game: a click anywhere takes the ticket
  }
  private talks = [0, 1].map(k => ({ el: h('p', { class: k ? 'pc-talk two' : 'pc-talk', hidden: true }), x: 0, y: 0, z: 0, left: 0 }));
  /** Words over a head in the world: 0 the officer, 1 whoever is spoken to. */
  talk(k: 0 | 1, text: string, x: number, y: number, z: number, secs: number) { const t = this.talks[k]; if (!t.el.parentNode) this.root.append(t.el); t.el.textContent = text; Object.assign(t, { x, y, z, left: secs }); }
  /** Puts the words where the camera sees the head. */
  float(dt: number, eye: { project(x: number, y: number, z: number): { x: number; y: number; far: number } | null }) { for (const t of this.talks) { if (t.left <= 0) continue; t.left -= dt; const p = t.left > 0 ? eye.project(t.x, t.y, t.z) : null, on = !!p && p.far < 24; if (t.el.hidden === on) t.el.hidden = !on; if (on) t.el.style.transform = `translate(${p!.x.toFixed(1)}px, ${p!.y.toFixed(1)}px) translate(-50%, -100%)`; } }
  private take() { const f = this.done; this.done = null; f?.(); }
  get open() { return !!this.paper; }
  /** Only while playing. */ show(on: boolean, lang: 'vi' | 'en') { this.root.hidden = !on; this.lang = lang; }
  say(title: string, sub = '', secs = 4, big = false, bar = false) { this.bar = bar ? h('i') : null; this.call.replaceChildren(h('b', { class: big ? 'big' : '' }, title), ...(sub ? [h('span', {}, sub)] : []), ...(this.bar ? [this.bar] : [])); this.call.hidden = false; this.till = secs; }
  /** How much of the time to pull over is left. */ left(f: number) { this.bar?.style.setProperty('--left', f.toFixed(2)); }
  hush() { this.call.hidden = true; this.till = 0; }
  chase(level: number, seen: boolean) { this.caps.classList.toggle('seen', seen); if (level === this.level) return; this.level = level; this.caps.hidden = !level; this.caps.setAttribute('aria-label', `${WORDS[this.lang].cap} ${level}`); this.caps.replaceChildren(...[1, 2, 3].map(i => svg(i <= level))); }
  dim(on: boolean) { this.root.classList.toggle('dim', on); }
  update(dt: number) { if (this.till > 0 && (this.till -= dt) <= 0) this.call.hidden = true; }
  /** `take` once the one button is pressed. */
  ticket(t: Ticket, money: number, touch: boolean, who: number, take: () => void) {
    this.close(); const w = WORDS[this.lang], o = OFFICERS[t.times > 1 ? DESK : who], d = due(t, money), at = t.times > 1, V = (n: number) => vnd(this.lang, n), row = (a: string, b: string, c = '') => h('div', { class: c }, h('dt', {}, a), h('dd', {}, b)), button = h('button', { type: 'button', onclick: () => this.take() }, at ? w.back : w.pay, ...(touch ? [] : [h('small', {}, w.key)]));
    this.paper = h('section', { class: 'pc-card', role: 'dialog', 'aria-label': w.card }, h('header', {}, svg() as unknown as Node, h('div', {}, h('h2', {}, at ? w.station : w.card), h('small', {}, new Date(t.at).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' })))), h('p', {}, w.hi(o.name), ' ', at ? w.caught : ''),
      h('dl', {}, row(w.offence, w.what[t.what]), row(w.vehicle, w.on[t.on]), row(w.by, `${o.name} · ${o.no}`), ...(d.fee ? [row(w.price, V(d.fine)), row(w.fee, V(d.fee))] : []), row(d.fee ? w.total : w.price, V(d.sum), 'sum')), ...(at ? [h('p', { class: 'note' }, w.times(t.times), ...(t.again ? ['. ', w.again] : []))] : t.again ? [h('p', { class: 'note' }, w.again)] : []), button);
    this.root.append(this.paper); this.done = take; this.hush(); if (!document.pointerLockElement) button.focus({ preventScroll: true });
  }
  close() { this.paper?.remove(); this.paper = null; this.done = null; }
}
