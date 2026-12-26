import type { Target } from '../../core/route.ts';
import type { GameState } from '../../core/types.ts';
import { spotsOf, type MapSpot } from '../../core/link.ts';
import { BUILDINGS } from '../../core/town.ts';
import { homeOf } from '../../home/home.ts';
import { VEHICLES, isVehicle } from '../../vehicles/garage.ts';
import type { Lang, Strings } from '../strings.ts';
import { WORDS } from './words.ts';

/** A house by its sign, or by number when it is somebody's home. */
export function houseName(i: number, t: Strings, lang: Lang): string { const b = BUILDINGS[i]; return b.sign?.[0] ? b.sign[lang === 'en' ? 1 : 0] : t.homeNo(BUILDINGS.slice(0, i + 1).filter(x => !x.sign).length); }
export function spotName(s: MapSpot, t: Strings, lang: Lang): string {
  const m = WORDS[lang].map, [a, b] = s.id.split(':'); if (s.name) return s.name[lang === 'en' ? 1 : 0]; if (s.place) return t.places[s.place][0];
  return a === 'post' ? m.post : a === 'mine' || a === 'home' ? `${a === 'mine' ? m.mine : m.sale}: ${homeOf(b)![lang]}` : a === 'vehicle' && isVehicle(b) ? VEHICLES[b].name : m.point;
}
/** Where the line leads, in words. */
export function targetName(q: Target, s: GameState, t: Strings, lang: Lang): string {
  if (q.name) return q.name; const w = WORDS[lang], i = q.id?.startsWith('house:') ? Number(q.id.slice(6)) : -1; if (i >= 0) return houseName(i, t, lang);
  const p = q.id && spotsOf(s).find(o => o.id === q.id); return p ? spotName(p, t, lang) : q.id === 'stars' ? w.jobs.stars : q.id === 'fish' ? t.places.pier[0] : q.id === 'garage' ? t.lot.garage : q.by === 'job' ? w.map.job : w.map.point;
}
