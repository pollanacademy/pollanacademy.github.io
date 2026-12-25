import { floorsAt } from './deck.ts';
import { plotAt } from './fields.ts';
import { amount } from './grid.ts';
import { heightAt } from '../core/ground.ts';
import { placeNear, roadAt } from './plan.ts';

/** What feet and wheels sound like out on the island. */
export function surfaceAt(x: number, z: number): 'stone' | 'sand' | 'grass' | 'gravel' {
  if (roadAt(x, z, 0.1) || floorsAt(x, z) > heightAt(x, z) - 0.02) return 'stone'; if (amount('sand', x, z) > 0.5) return 'sand';
  return amount('farm', x, z) > 0.55 && plotAt(x, z).track ? 'gravel' : 'grass';
}
/** The name of a spot outside the town, and under it the road one is on. */
export function whereAt(x: number, z: number, lang: 'vi' | 'en'): [string, string] {
  const p = placeNear(x, z), r = roadAt(x, z, 2)?.road; if (p && p.id !== 'town') return [p[lang], r && r[lang] !== p[lang] ? r[lang] : '']; return r ? [r[lang], ''] : [lang === 'vi' ? 'Đồng quê' : 'Open country', ''];
}
