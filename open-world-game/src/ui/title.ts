/** The first screen after the loading picture: the living town, the small name and a few plain lines. */
import './title.css';
import mark from './mark.svg?raw';
import { GARDEN } from '../core/config.ts';
import { playerLevel } from '../core/levels.ts';
import type { GameApi } from '../core/types.ts';
import { VEHICLES } from '../vehicles/garage.ts';
import { h, svg } from './dom.ts';
import { vnd } from './strings.ts';
import type { Lang, Strings } from './strings.ts';

/** One flower of the cement tiles, in front of the chosen line. */
const FLOWER = `<svg viewBox="0 0 40 40" aria-hidden="true">${[0, 90, 180, 270].map(a => `<path d="M20 20C8.500 17 2.500 8.500 .5 .5C8.500 2.500 17 8.500 20 20Z" transform="rotate(${a} 20 20)"/>`).join('')}</svg>`;

/** The line for playing with friends (src/room). Hidden while there is none of it. */
export function companyLine(api: GameApi, cls: string, before?: Node): HTMLElement { return h('button', { class: cls, type: 'button', 'data-company': '', hidden: true, onclick: () => api.company?.open() }, before ?? null, h('span')); }
/** The quiet line for the school account: 'Đăng nhập' or the player's name. Hidden while the game has no account panel. */
export function accountLine(api: GameApi, cls: string, before?: Node): HTMLElement { return h('button', { class: cls, type: 'button', 'data-account': '', hidden: true, onclick: () => api.account?.open() }, before ?? null, h('span')); }
export function paintAccount(api: GameApi, root: ParentNode): void { const a = api.account; for (const e of root.querySelectorAll<HTMLElement>('[data-account]')) { e.hidden = !a; e.lastElementChild!.textContent = a ? a.line() : ''; } const c = api.company; for (const e of root.querySelectorAll<HTMLElement>('[data-company]')) { e.hidden = !c; e.lastElementChild!.textContent = c ? c.line() : ''; } }

export function titleScreen(api: GameApi, t: Strings, lang: Lang, langs: HTMLElement, settings: () => void, home: string): HTMLElement {
  const x = t.hud, s = api.state, out = s.garage.out;
  // pointing at a line chooses it, so there is never more than one
  const line = (e: HTMLElement, cls = '') => { e.addEventListener('pointerenter', p => { if (p.pointerType === 'mouse') e.focus({ preventScroll: true }); }); return h('li', { class: cls }, e); };
  const item = (id: string, name: string, go: () => void, first = false) => h('button', { class: 'ti', type: 'button', id, 'data-first': first, onclick: go }, svg(FLOWER, 'fl'), h('span', {}, name));
  const about = api.hasSave
    ? [h('span', {}, x.level(playerLevel(s.town))), h('b', {}, vnd(lang, Math.floor(s.money))), out && h('span', {}, x.outside(VEHICLES[out.id].name))]
    : [h('span', {}, x.welcome)];
  return h('section', { class: 'screen title', hidden: true, 'aria-label': t.title },
    h('div', { class: 'title-shade', 'aria-hidden': 'true' }),
    h('h1', { class: 'ld-mark', html: mark }),
    h('div', { class: 'title-in' },
      h('ul', { class: 'title-menu' },
        line(item('go-town', api.hasSave ? x.go : x.play, () => api.enter('town'), true), 'main'),
        h('li', { class: 'title-about' }, ...about),
        GARDEN && line(item('go-garden', t.goGarden, () => api.enter('garden'))),
        line(companyLine(api, 'ti', svg(FLOWER, 'fl'))),
        line(accountLine(api, 'ti', svg(FLOWER, 'fl'))),
        line(item('title-settings', t.settings, settings)),
        h('li', { class: 'title-lang' }, h('span', {}, t.language), langs),
        line(h('a', { class: 'ti', href: home }, svg(FLOWER, 'fl'), h('span', {}, t.site))))),
    h('p', { class: 'title-keys', 'aria-hidden': 'true' }, h('kbd', {}, '↑'), h('kbd', {}, '↓'), h('span', {}, x.pick), h('kbd', {}, 'Enter'), h('span', {}, x.enter)));
}
