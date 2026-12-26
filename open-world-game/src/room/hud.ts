/** Over the running game: the button and the list of ready-made phrases, short news at the edge, and a word when the connection is weak. */
import { h } from '../ui/dom.ts';
import type { Lang } from '../ui/strings.ts';
import { PHRASES } from './proto.ts';
import { WORDS } from './words.ts';

const PAGE = 8, TALK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.500 4.500h13a2 2 0 0 1 2 2v7.600a2 2 0 0 1-2 2h-6.200L7.600 20v-3.900H5.500a2 2 0 0 1-2-2V6.500a2 2 0 0 1 2-2Z" fill="currentColor"/></svg>';
export class RoomHud {
  private news = h('ul', { class: 'rm-news', role: 'status' }); private weak = h('p', { class: 'rm-weak' }); private talk: HTMLButtonElement; private list = h('ol'); private pages = h('div', { class: 'rm-pages' }); private tray = h('div', { class: 'rm-say', hidden: true }, this.pages, this.list);
  private root: HTMLElement; private lang: Lang = 'vi'; private page = 0; private say: (i: number) => void; private made = ''; private touch: boolean; private hop: () => void; private rideText = '';
  private lift = h('button', { class: 'rm-lift', type: 'button', tabindex: -1, hidden: true, onclick: () => this.hop() }, h('span', { class: 'k-key' }, 'J'), h('span'));
  constructor(touch: boolean, say: (i: number) => void, hop: () => void) {
    this.hop = hop;
    this.say = say; this.touch = touch; this.talk = h('button', { class: 'rm-talk', type: 'button', tabindex: -1, html: `${TALK}<span class="k-key">Y</span>`, onclick: () => this.toggle() }); this.root = h('div', { class: `rm-hud${touch ? ' touch' : ''}`, hidden: true }, this.weak, this.news, this.talk, this.lift, this.tray); document.body.append(this.root); this.tray.addEventListener('pointerdown', e => { if (!(e.target as Element).closest('button')) this.toggle(false); });
  }
  get open() { return !this.tray.hidden; }
  toggle(on = !!this.tray.hidden) { if (on) { this.page = 0; this.fill(); if (document.pointerLockElement && this.touch) document.exitPointerLock(); } this.tray.hidden = !on; this.talk.hidden = on; document.body.classList.toggle('rm-saying', on); }
  private fill() {
    const t = WORDS[this.lang]; this.pages.replaceChildren(...t.pages.map((p, i) => h('button', { type: 'button', tabindex: -1, 'aria-pressed': String(i === this.page), onclick: () => { this.page = i; this.fill(); } }, p)));
    this.list.replaceChildren(...t.phrases.slice(this.page * PAGE, (this.page + 1) * PAGE).map((p, i) => h('li', {}, h('button', { type: 'button', tabindex: -1, onclick: () => this.pick(i) }, h('span', { class: 'k-key' }, String(i + 1)), h('span', {}, p)))));
  }
  private pick(i: number) { this.toggle(false); this.say(this.page * PAGE + i); }
  /** True when the key was for the phrases. */
  key(e: KeyboardEvent): boolean {
    if (this.root.hidden || e.ctrlKey || e.metaKey || e.altKey) return false; const c = e.code, d = /^(Digit|Numpad)([1-8])$/.exec(c);
    if (c === 'KeyY') { if (!e.repeat) { if (!this.open) this.toggle(true); else if (this.page < PHRASES / PAGE - 1) { this.page++; this.fill(); } else this.toggle(false); } return true; }
    if (c === 'KeyJ' && this.rideText) { if (!e.repeat) this.hop(); return true; }
    if (!this.open) return false; if (d) { if (!e.repeat) this.pick(+d[2] - 1); return true; } if (c === 'Escape') { this.toggle(false); return true; } return false;
  }
  /** The button for a friend's second seat: up, or down again. Empty: none near. */
  ride(text: string) { if (text === this.rideText) return; this.rideText = text; this.lift.hidden = !text; this.lift.lastElementChild!.textContent = text; }
  tell(text: string, secs = 5.2) { const e = h('li', {}, text); this.news.append(e); while (this.news.children.length > 3) this.news.firstChild!.remove(); setTimeout(() => e.classList.add('off'), secs * 1000); setTimeout(() => e.remove(), secs * 1000 + 500); }
  paint(show: boolean, mates: boolean, weak: string, lang: Lang) {
    if (this.root.hidden === show) { this.root.hidden = !show; if (!show) this.toggle(false); } if (this.lang !== lang || this.made !== lang) { this.lang = lang; this.made = lang; this.talk.setAttribute('aria-label', WORDS[lang].say); if (this.open) this.fill(); }
    const none = !mates || this.open; if (this.talk.hidden !== none) this.talk.hidden = none; if (this.weak.textContent !== weak) this.weak.textContent = weak;
  }
}
