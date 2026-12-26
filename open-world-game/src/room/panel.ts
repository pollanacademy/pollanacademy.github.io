/** The page for playing together: invite, type a code, who is there. It lies over the menus like the school account does and shares its look; the world behind goes on. */
import './panel.css';
import { focusables, h } from '../ui/dom.ts';
import type { Lang } from '../ui/strings.ts';
import { tidyCode } from './proto.ts';
import type { Mate, Room, World } from './room.ts';
import { WORDS } from './words.ts';

/** What the panel asks of the rest of the game. */
export interface Desk {
  room: Room; ready(): 'yes' | 'login' | 'name'; account(): void; /** close the menus and play */ play(): void; playing(): boolean;
  /** put the player beside this friend; false: no room there now */ visit(seat: number): boolean; aim(seat: number): void; aimed(): number; indoors(seat: number): boolean; cross(world: World, code: string): void;
}
export class Panel {
  private root = h('div', { class: 'cc acc rm', hidden: true }); private desk: Desk; private before: HTMLElement | null = null; private typed = ''; private bad = ''; private sure = 0; private stuck = 0; private sent = 0; private was = ''; shown = false;
  constructor(desk: Desk) {
    this.desk = desk; document.body.append(this.root); for (const e of ['keyup', 'keypress'] as const) addEventListener(e, k => { if (this.shown) k.stopImmediatePropagation(); }, true);
    for (const e of ['resize', 'scroll'] as const) visualViewport?.addEventListener(e, () => this.fit()); setInterval(() => { if (this.shown) this.refresh(); }, 1000);
  }
  private get lang(): Lang { return document.documentElement.lang === 'en' ? 'en' : 'vi'; }
  private get t() { return WORDS[this.lang]; }
  open(code = ''): void { if (this.shown) return; this.shown = true; this.typed = code; this.bad = ''; this.sure = this.stuck = 0; this.before = document.activeElement as HTMLElement | null; const ui = document.getElementById('ui'); if (ui) ui.inert = true; document.body.classList.add('with-account'); this.root.hidden = false; this.was = ''; this.refresh(); this.fit(); }
  close(): void { if (!this.shown) return; this.shown = false; this.root.hidden = true; this.root.replaceChildren(); const ui = document.getElementById('ui'); if (ui) ui.inert = false; document.body.classList.remove('with-account'); (this.before?.isConnected ? this.before : document.querySelector<HTMLElement>('.screen:not([hidden]) [data-first]'))?.focus({ preventScroll: true }); this.before = null; }

  /** Made again only when something it shows is different; what is typed and where the focus is stay. */
  refresh(): void {
    if (!this.shown) return; const { room } = this.desk, now = JSON.stringify([this.lang, this.desk.ready(), room.told, room.why, room.more, room.busy, room.lost, room.dry, this.bad, this.sure, this.stuck, performance.now() < this.sent, this.desk.playing(), this.desk.aimed(), [...room.mates.values()].map(m => [this.state(m), m.muted])], (k, v) => (k === 'until' ? Math.ceil(v / 60) : k === 'gap' || k === 'wire' ? 0 : v)); if (now === this.was) return; this.was = now;
    const a = document.activeElement as HTMLElement | null, id = this.root.contains(a) ? a!.dataset.id : null, old = this.root.firstElementChild, y = old?.scrollTop ?? 0, { t } = this, body = room.told ? this.room() : this.start();
    const x = h('button', { class: 'acc-x', type: 'button', 'data-id': 'x', 'aria-label': t.close, html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>', onclick: () => this.close() });
    const page = h('section', { class: 'sheet acc-page', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'rm-h', 'data-view': room.told ? 'room' : 'start' }, h('header', {}, h('h2', { id: 'rm-h', class: 'k-title', tabindex: -1 }, t.title), x), ...body); this.root.replaceChildren(page); page.scrollTop = y;
    ((id && page.querySelector<HTMLElement>(`[data-id="${id}"]:not(:disabled)`)) || page.querySelector<HTMLElement>('[data-first]:not(:disabled)') || page.querySelector<HTMLElement>('h2'))?.focus({ preventScroll: true });
  }
  private go(id: string, label: string, onclick: () => void, first = false) { return h('button', { class: 'k-go', type: 'button', 'data-id': id, 'data-first': first, disabled: this.desk.room.busy, onclick }, label); }
  private link(id: string, label: string, onclick: () => void) { return h('button', { class: 'k-item acc-link', type: 'button', 'data-id': id, disabled: this.desk.room.busy, onclick }, label); }
  private sub(text: string, cls = '') { return h('p', { class: `acc-sub ${cls}` }, text); }

  private start(): (Node | null)[] {
    const { t, desk } = this, { room } = desk, ready = desk.ready(); if (ready !== 'yes') return [this.sub(ready === 'login' ? t.needLogin : t.needName), h('div', { class: 'acc-row' }, this.go('acc', ready === 'login' ? t.login : t.name, () => { this.close(); desk.account(); }, true))];
    const say = this.bad || (room.why ? (room.why === 'version' && !room.more.newer ? t.versionOther : t.why[room.why]) : ''), err = h('p', { class: 'acc-err', id: 'rm-e', role: 'alert' }, say);
    const input = h('input', { id: 'rm-code', 'data-id': 'code', class: 'rm-code', type: 'text', name: 'room', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', maxlength: 9, enterkeyhint: 'go', 'aria-describedby': 'rm-e', 'aria-invalid': String(!!say), value: this.typed, oninput: () => { this.typed = input.value; if (err.textContent) { err.textContent = ''; input.setAttribute('aria-invalid', 'false'); } } });
    const form = h('form', { novalidate: true, onsubmit: e => { e.preventDefault(); if (room.busy) return; const c = tidyCode(this.typed); this.bad = c ? '' : t.codeBad; if (!c) { room.why = null; return this.refresh(); } void room.join(c).then(ok => { if (ok) this.typed = ''; }); } },
      h('div', { class: 'acc-field' }, h('label', { for: 'rm-code' }, t.code), h('div', { class: 'acc-in' }, input, h('button', { class: 'k-item rm-join', type: 'submit', 'data-id': 'join', disabled: room.busy }, t.join)), err));
    const w = room.why, fix = w === 'world' && room.more.world ? this.go('cross', t.cross[room.more.world], () => desk.cross(room.more.world!, tidyCode(this.typed) ?? '')) : (w === 'version' && room.more.newer) || w === 'broken' ? this.go('reload', t.reload, () => location.reload()) : null;
    return [this.sub(t.start), h('div', { class: 'acc-row' }, this.go('open', room.busy ? t.opening : t.open, () => void room.open(), true)), form, fix && h('div', { class: 'acc-row rm-fix' }, fix), h('p', { class: 'acc-foot' }, t.foot)];
  }
  private room(): (Node | null)[] {
    const { t, desk } = this, { room } = desk, o = room.told!, all = [...room.mates.values()].sort((a, b) => a.row.seat - b.row.seat), host = o.members.find(m => m.host)?.name ?? '';
    const code = o.locked ? this.sub(t.shut) : !o.host ? this.sub(t.guest(host)) : o.code ? h('div', { class: 'rm-key' }, h('b', { class: 'k-num', 'aria-label': [...o.code].join(' ') }, o.code.slice(0, 3), h('i'), o.code.slice(3)), h('button', { class: 'rm-share', type: 'button', 'data-id': 'share', onclick: () => void this.share(o.code!) }, performance.now() < this.sent ? t.copied : t.share), this.sub(t.read(Math.max(1, Math.ceil((o.until ?? 0) / 60))))) : this.sub(t.old);
    const note = room.lost ? t.lost : room.rest ? t.rest[room.rest] : room.dry ? t.dry : this.stuck ? t.cannot : room.why ? t.why[room.why] : '';
    return [code, note ? h('p', { class: 'acc-sub rm-note', role: 'status' }, note) : null,
      h('div', { class: 'acc-row' }, this.go('play', desk.playing() ? t.go : t.play, () => { this.close(); desk.play(); }, true), ...(o.host ? [this.link('lock', o.locked ? t.unlock : t.lock, () => void room.lock(!o.locked)), this.link('recode', t.recode, () => void room.recode())] : [])),
      h('ul', { class: 'rm-list' }, h('li', {}, h('b', {}, room.me?.name ?? ''), h('small', {}, o.host ? `${t.you}, ${t.host}` : t.you)), ...all.map(m => this.mate(m, o.host))), all.length ? null : this.sub(t.wait), o.direct && !room.relay ? h('p', { class: 'acc-foot' }, t.near) : null,
      h('div', { class: 'acc-out' }, this.link('leave', t.leave, () => void room.leave()))];
  }
  /** The phone's own way of sending something, or a copy to paste. */
  private async share(code: string): Promise<void> {
    const text = this.t.invite(`${code.slice(0, 3)} ${code.slice(3)}`), url = location.origin + location.pathname;
    if (navigator.share) { try { await navigator.share({ text, url }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(`${text} ${url}`); this.sent = performance.now() + 3000; this.refresh(); } catch { const b = this.root.querySelector('.rm-key b'); if (b) getSelection()?.selectAllChildren(b); }
  }
  private state(m: Mate): string { const { t, desk } = this, { room } = desk, w = room.way(m), here = w === 'direct' || w === 'weak'; return m.cut ? t.cutOff : room.rest ? t.resting : w === 'other' && m.row.v === room.me?.v ? t.elsewhere[m.row.world] : here && m.track.empty ? t.arriving : here && desk.indoors(m.row.seat) ? t.indoor : w === 'weak' && room.relay ? t.state.direct : t.state[w]; }
  private mate(m: Mate, host: boolean): HTMLElement {
    const { t, desk } = this, { room } = desk, s = m.row.seat, way = room.way(m), there = !m.cut && !room.rest && (way === 'direct' || way === 'weak') && !m.track.empty, state = this.state(m);
    return h('li', { 'data-way': m.cut ? 'cut' : way, style: `--dot: var(--rm-${s})` }, h('b', {}, m.row.name), h('small', {}, m.row.host ? `${t.host}, ${state}` : state),
      h('div', { class: 'rm-do' }, there && desk.playing() ? this.link(`to${s}`, t.to, () => { if (desk.visit(s)) { this.close(); desk.play(); } else { this.stuck = s; this.refresh(); } }) : null, there ? this.link(`way${s}`, desk.aimed() === s ? t.noWay : t.way, () => { desk.aim(s); this.refresh(); }) : null, this.link(`mute${s}`, m.muted ? t.unmute : t.mute, () => room.mute(s, !m.muted)),
        host ? this.link(`out${s}`, this.sure === s ? t.outSure(m.row.name) : t.out, () => { if (this.sure !== s) { this.sure = s; return this.refresh(); } this.sure = 0; void room.remove(s); }) : null));
  }

  /** Every key goes to this page while it is open. */
  key(e: KeyboardEvent): void {
    e.stopImmediatePropagation(); if (e.isComposing) return; if (e.key === 'Escape') { e.preventDefault(); if (!e.repeat) this.close(); return; }
    const list = focusables(this.root), at = list.indexOf(document.activeElement as HTMLElement), n = list.length, step = e.key === 'Tab' ? (e.shiftKey ? -1 : 1) : e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (!step || !n) return; e.preventDefault(); list[at < 0 ? (step > 0 ? 0 : n - 1) : (at + step + n) % n].focus();
  }
  private fit(): void { const v = visualViewport; if (!this.shown || !v) return; this.root.style.setProperty('--h', `${Math.round(v.height)}px`); this.root.style.setProperty('--y', `${Math.round(v.offsetTop)}px`); if (v.height < innerHeight - 80) (document.activeElement as HTMLElement | null)?.closest('.acc-field')?.scrollIntoView({ block: 'nearest' }); }
}
