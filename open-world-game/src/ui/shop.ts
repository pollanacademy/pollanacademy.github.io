import { MAX_LEVEL, PRICES, STATS, UPGRADE_IDS, toolForWidth } from '../core/config.ts';
import type { UpgradeId } from '../core/config.ts';
import { AREAS, COTTAGE, POND, STATIONS, WORLD, YARD } from '../core/layout.ts';
import type { AreaId, Rect } from '../core/layout.ts';
import type { GameApi } from '../core/types.ts';
import { h, replay, svg } from './dom.ts';
import { ICON, UPGRADE_ART } from './icons.ts';
import { num } from './strings.ts';
import type { Lang, Strings } from './strings.ts';

const box = (r: Rect, pad = 0.6) => `x="${r.x0 + pad}" y="${r.z0 + pad}" width="${r.x1 - r.x0 - pad * 2}" height="${r.z1 - r.z0 - pad * 2}" rx="1.2"`;

export class Shop {
  readonly body: HTMLElement;
  private rows = {} as Record<UpgradeId, HTMLElement>;
  private areas = {} as Record<AreaId, { li: HTMLElement; note: HTMLElement; shape: Element; fill: Element }>;
  private key = '';
  private lastAsked: UpgradeId | null = null;
  private api: GameApi;
  private t: Strings;
  private lang: Lang;

  constructor(api: GameApi, t: Strings, lang: Lang) {
    this.api = api; this.t = t; this.lang = lang;
    const list = h('ul', { class: 'ups' });
    for (const id of UPGRADE_IDS) {
      const li = h('li', { class: 'up' });
      this.rows[id] = li;
      list.append(li);
      li.append(
        svg(UPGRADE_ART[id], 'up-art'),
        h('div', { class: 'up-main' },
          h('h3', {}, t.up[id].name),
          h('p', { class: 'up-desc' }, t.up[id].desc),
          h('div', { class: 'pips', role: 'img' }, ...Array.from({ length: MAX_LEVEL }, () => h('i')))),
        h('p', { class: 'up-val' }),
        h('button', { class: 'buy', type: 'button', id: `buy-${id}`, onclick: () => this.buy(id) }),
        h('p', { class: 'up-note' }),
      );
    }
    this.body = h('div', { class: 'shop-body' }, list, this.map());
  }

  private map(): HTMLElement {
    const { t } = this;
    const w = WORLD.x1 - WORLD.x0, d = WORLD.z1 - WORLD.z0;
    let shapes = '';
    for (const a of AREAS) {
      const cx = (a.rect.x0 + a.rect.x1) / 2, cz = (a.rect.z0 + a.rect.z1) / 2;
      const ty = a.id === 'pond' ? 15 : a.id === 'orchard' ? 7 : cz + 3;
      shapes += `<g data-area="${a.id}"><rect class="m-area" ${box(a.rect)}/><rect class="m-mown" ${box(a.rect)}/>`
        + (a.id === 'pond' ? `<ellipse class="m-water" cx="${POND.x}" cy="${POND.z}" rx="${POND.rx}" ry="${POND.rz}"/>` : '')
        + `<text x="${a.id === 'pond' ? -18 : cx}" y="${ty}">${AREAS.indexOf(a) + 1}</text>`
        + (a.gate ? `<path class="m-gate" d="${a.gate.axis === 'z' ? `M${a.gate.x} ${a.gate.z - 2}v4` : `M${a.gate.x - 2} ${a.gate.z}h4`}"/>` : '') + '</g>';
    }
    const st = (s: { x: number; z: number; w: number; d: number }, c: string) => `<rect class="${c}" x="${s.x - s.w / 2}" y="${s.z - s.d / 2}" width="${s.w}" height="${s.d}" rx=".5"/>`;
    const m = h('div', { class: 'map', role: 'img', 'aria-label': t.mapAlt, html:
      `<svg viewBox="${WORLD.x0 - 1} ${WORLD.z0 - 1} ${w + 2} ${d + 2}" focusable="false"><rect class="m-yard" ${box(YARD, 0)}/>${shapes}${st(COTTAGE, 'm-house')}${st(STATIONS.sell, 'm-hut')}${st(STATIONS.shop, 'm-hut')}</svg>` });
    const ul = h('ul', { class: 'areas' });
    AREAS.forEach((a, i) => {
      const note = h('span', { class: 'area-note' });
      const li = h('li', {}, h('b', {}, String(i + 1)), h('span', { class: 'area-name' }, t.areas[a.id]), note);
      ul.append(li);
      const g = m.querySelector(`[data-area="${a.id}"]`)!;
      this.areas[a.id] = { li, note, shape: g, fill: g.querySelector('.m-mown')! };
    });
    return h('section', { class: 'shop-map', 'aria-labelledby': 'map-title' }, h('h3', { id: 'map-title' }, t.shopAreas), m, ul);
  }

  private stat(id: UpgradeId, lv: number, short = false): string {
    const v = STATS[id][lv];
    if (short && id === 'storage') return num(this.lang, v); // the unit follows after the next value
    // Speed is stored as height per second: people understand "seconds to cut a tall clump" better.
    return this.t.unit[id](num(this.lang, id === 'speed' ? Math.round(100 / v) / 100 : v));
  }

  private buy(id: UpgradeId): void {
    this.lastAsked = id;
    const lv = this.api.state.levels[id];
    const ok = this.api.buy(id);
    if (ok && this.api.state.levels[id] !== lv) {
      this.refresh();
      replay(this.rows[id], 'bought');
    } else this.denied();
  }
  denied(): void {
    if (this.lastAsked) replay(this.rows[this.lastAsked].querySelector<HTMLElement>('.buy')!, 'shake');
  }

  refresh(): void {
    const s = this.api.state, { t, lang } = this;
    const key = JSON.stringify([s.money, s.levels, s.unlocked, s.cleared, AREAS.map(a => Math.floor(s.progress[a.id] * 100))]);
    if (key === this.key) return;
    this.key = key;
    for (const id of UPGRADE_IDS) {
      const li = this.rows[id], lv = s.levels[id], max = lv >= MAX_LEVEL;
      const pips = li.querySelector('.pips')!;
      pips.setAttribute('aria-label', t.level(lv, MAX_LEVEL));
      [...pips.children].forEach((p, i) => p.classList.toggle('on', i < lv));
      const val = li.querySelector('.up-val')!;
      const now = h('span', { class: 'v-now' }, h('span', { class: 'sr' }, `${t.now}: `), this.stat(id, lv, !max));
      if (max) val.replaceChildren(now);
      else val.replaceChildren(now, svg(ICON.arrow, 'ico v-arrow'), h('span', { class: 'v-next' }, h('span', { class: 'sr' }, `${t.next}: `), this.stat(id, lv + 1)));
      const b = li.querySelector<HTMLButtonElement>('.buy')!;
      const price = max ? 0 : PRICES[id][lv], can = !max && s.money >= price;
      b.classList.toggle('can', can);
      b.classList.toggle('max', max);
      b.setAttribute('aria-disabled', String(!can));
      const lack = t.missing(num(lang, Math.ceil(price - s.money)));
      b.setAttribute('aria-label', max ? `${t.up[id].name}: ${t.max}` : `${t.buy(t.up[id].name, num(lang, price))}${can ? '' : `. ${lack}`}`);
      if (max) b.replaceChildren(svg(ICON.check), t.max);
      else b.replaceChildren(svg(ICON.coin), h('span', {}, num(lang, price)));
      const note = li.querySelector('.up-note')!;
      const brings = id === 'width' && !max && toolForWidth(lv + 1) !== toolForWidth(lv) ? t.newTool(t.tools[toolForWidth(lv + 1)]) : '';
      note.replaceChildren(...[brings && h('span', { class: 'n-tool' }, brings), !max && !can && h('span', { class: 'n-lack' }, lack)].filter(x => x !== '' && x !== false));
    }
    for (const a of AREAS) {
      const o = this.areas[a.id], open = s.unlocked[a.id], p = Math.min(1, s.progress[a.id]);
      o.li.classList.toggle('locked', !open);
      o.shape.classList.toggle('locked', !open);
      o.fill.setAttribute('style', `opacity:${open ? p.toFixed(2) : 0}`);
      if (!open) o.note.replaceChildren(svg(ICON.lock), svg(ICON.coin), num(lang, a.price));
      else if (s.cleared[a.id]) o.note.replaceChildren(svg(ICON.check), `${Math.floor(p * 100)}%`);
      else o.note.replaceChildren(`${Math.floor(p * 100)}%`);
      o.note.title = !open ? t.areaLocked : s.cleared[a.id] ? t.areaCleared : t.areaOpen;
    }
  }
}
