import type { Sfx } from '../core/types.ts';
import { h, reducedMotion, replay } from './dom.ts';
import type { Strings } from './strings.ts';
import './spin.css';

const LETTERS = 'BCDEFGHKLMNPRSTUVXYZ', DIGITS = '0123456789';
/** Seconds until the first reel stops, and between one and the next. The last one keeps everybody waiting. */
const FIRST = .7, STEP = .34, LAST = .9;

/**
 * The machine that gives a vehicle its number, as at the registration office: press the button, the signs roll and stop one after the other.
 * The number is already drawn and saved when this opens (vehicles/garage.ts), so it is free, comes once, and cannot be lost or tried again.
 */
export class PlateMachine {
  readonly el: HTMLElement;
  private t: Strings; private sound: (s: Sfx, strength?: number) => void; private reels: HTMLElement[]; private name = h('p', { class: 'pm-name' }); private say = h('p', { class: 'pm-say', role: 'status' }); private go: HTMLButtonElement; private plate: HTMLElement;
  private signs: string[] = []; private state: 'idle' | 'rolling' | 'done' = 'idle'; private at = 0; private stopped = 0; private raf = 0; private after = () => {};

  constructor(t: Strings, sound: (s: Sfx, strength?: number) => void) {
    this.t = t; this.sound = sound; const x = t.plates, reel = () => h('span', { class: 'pm-reel' }, h('b'), h('i')); this.reels = Array.from({ length: 7 }, reel); const [l, d, ...five] = this.reels;
    this.plate = h('div', { class: 'pm-plate', 'aria-hidden': 'true' }, h('div', { class: 'pm-row' }, h('span', {}, '64'), h('span', { class: 'pm-dash' }), l, d), h('div', { class: 'pm-row five' }, ...five));
    this.go = h('button', { class: 'pm-go', type: 'button', onclick: () => this.press() });
    this.el = h('div', { class: 'pm', hidden: true, role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pm-h', onkeydown: (e: Event) => { const k = e as KeyboardEvent; e.stopPropagation(); if (k.key === 'Tab') { e.preventDefault(); this.go.focus(); } if (k.key !== 'Escape') return; e.preventDefault(); if (this.state === 'done') this.close(); else this.finish(); } },
      h('div', { class: 'pm-box' }, h('h2', { id: 'pm-h' }, x.title), this.name, h('div', { class: 'pm-screen' }, this.plate), this.say, this.go));
    for (const n of ['pointerdown', 'pointermove', 'wheel'] as const) this.el.addEventListener(n, e => e.stopPropagation()); // the vehicle behind must not turn
  }
  get isOpen(): boolean { return !this.el.hidden; }
  open(vehicle: string, plate: string, after: () => void): void {
    this.signs = [...plate.replace(/^64-/, '').replace(' ', '')]; this.after = after; this.state = 'idle'; this.stopped = 0; this.name.textContent = vehicle; this.el.classList.remove('won'); this.el.hidden = false;
    for (const r of this.reels) { r.className = 'pm-reel wait'; r.firstElementChild!.textContent = ''; } this.say.textContent = this.t.plates.ask; this.go.textContent = this.t.plates.press; this.go.disabled = false; this.go.focus();
  }
  private press(): void {
    if (this.state === 'done') return this.close(); if (this.state === 'rolling') return this.finish();
    this.state = 'rolling'; this.sound('open'); this.say.textContent = this.t.plates.rolling; this.go.textContent = this.t.plates.stop; if (reducedMotion()) return this.finish();
    for (const r of this.reels) r.className = 'pm-reel roll'; this.at = performance.now(); let tick = 0;
    const turn = (now: number) => {
      if (this.state !== 'rolling') return; const t = (now - this.at) / 1000;
      if (now - tick > 55) { tick = now; for (let i = this.stopped; i < 7; i++) this.reels[i].firstElementChild!.textContent = this.any(i); }
      while (this.stopped < 7 && t > FIRST + this.stopped * STEP + (this.stopped === 6 ? LAST : 0)) this.halt();
      if (this.stopped === 7) this.finish(); else this.raf = requestAnimationFrame(turn);
    };
    this.raf = requestAnimationFrame(turn);
  }
  private any(i: number): string { const s = i ? DIGITS : LETTERS; return s[Math.floor(Math.random() * s.length)]; }
  private halt(): void { const r = this.reels[this.stopped]; r.className = 'pm-reel stop'; r.firstElementChild!.textContent = this.signs[this.stopped++]; this.sound('click'); }
  /** All of them at once: a second press, Escape, or no movement wanted. */
  private finish(): void {
    cancelAnimationFrame(this.raf); while (this.stopped < 7) { const r = this.reels[this.stopped]; r.className = 'pm-reel stop'; r.firstElementChild!.textContent = this.signs[this.stopped++]; }
    this.state = 'done'; this.el.classList.add('won'); replay(this.plate, 'flash'); this.sound('buy'); const s = this.signs; this.say.textContent = this.t.plates.yours(`64-${s[0]}${s[1]} ${s.slice(2).join('')}`); this.go.textContent = this.t.plates.fix;
  }
  close(): void { cancelAnimationFrame(this.raf); if (this.el.hidden) return; this.el.hidden = true; this.state = 'idle'; const f = this.after; this.after = () => {}; f(); }
}
