/** Works out upgrade and gate prices from how long each should take to earn, then writes them: `node tests/fit-prices.ts`.
 *  Same relaxed-player model as pacing.ts. Run pacing.ts afterwards to check. */
import { readFileSync, writeFileSync } from 'node:fs';
import { CLEAR_BONUS, LUSH_MAX, MAX_LEVEL, STATS, TOOL_SHAPE, UPGRADE_IDS, lushValue, toolForWidth } from '../src/core/config.ts';
import { AREAS } from '../src/core/layout.ts';

const M2: Record<string, number> = { garden: 430, orchard: 850, pond: 700, estate: 1950 };
const UNITS: Record<string, number> = { garden: 2520, orchard: 5130, pond: 4800, estate: 11730 };
const TRIP: Record<string, number> = { garden: 22, orchard: 34, pond: 34, estate: 36 };
const HUMAN = 0.62, total = MAX_LEVEL * 4;
const minutes = (k: number) => 0.9 + 19 * (k / total) ** 0.85; // wait before upgrade number k
const gateAt: Record<number, string> = { 10: 'orchard', 30: 'pond', 42: 'estate' };
const lv = { speed: 0, width: 0, storage: 0, efficiency: 0 }, open = ['garden'];
const rounds: Record<string, number> = { garden: 0, orchard: 0, pond: 0, estate: 0 };
let done = 0, cur = 'garden';
/** Money per minute with what the player has now, clear bonuses included. */
function rate(): number {
  const a = AREAS.find(x => x.id === cur)!, dens = UNITS[cur] / M2[cur], sh = TOOL_SHAPE[toolForWidth(lv.width)];
  const v = Math.min(sh.walk, (sh.depth * STATS.speed[lv.speed]) / (dens / 10 * 0.9)), bag = Math.min(STATS.storage[lv.storage], UNITS[cur]);
  const secs = bag / dens / (STATS.width[lv.width] * v * HUMAN) + TRIP[cur], lush = lushValue(rounds[cur]);
  return 60 / secs * (bag * a.value * STATS.efficiency[lv.efficiency] * lush + CLEAR_BONUS[a.id] * lush * bag / UNITS[cur]);
}
function play(min: number): number {
  let got = 0;
  for (let i = 0; i < 20; i++) {
    const r = rate(), dens = UNITS[cur] / M2[cur]; void dens;
    got += r * min / 20;
    done += r * min / 20 / (AREAS.find(x => x.id === cur)!.value * STATS.efficiency[lv.efficiency] * lushValue(rounds[cur])) / UNITS[cur];
    if (done >= 1) { done = 0; rounds[cur] = Math.min(LUSH_MAX, rounds[cur] + 1); cur = [...open].sort((p, q) => val(q) - val(p))[0]; }
  }
  return got;
}
const val = (id: string) => AREAS.find(a => a.id === id)!.value * lushValue(rounds[id]);
const nice = (x: number) => { const d = 10 ** Math.max(0, Math.floor(Math.log10(x)) - 1); return Math.round(x / d) * d; };
const prices: Record<string, number[]> = { speed: [], width: [], storage: [], efficiency: [] }, gates: Record<string, number> = {};
const share = { speed: 0.9, width: 1.25, storage: 0.65, efficiency: 1.2 };
for (let k = 0; k < total; k++) {
  if (gateAt[k]) { const id = gateAt[k]; gates[id] = nice(play(minutes(k) * 1.8)); open.push(id); cur = id; done = 0; }
  const id = UPGRADE_IDS[k % 4], l = prices[id];
  l.push(Math.max(nice(play(minutes(k)) * share[id]), l.length ? nice(l[l.length - 1] * 1.04) + 1 : 1)); if (k === 0) l[0] = 50; lv[id]++;
}
let c = readFileSync('src/core/config.ts', 'utf8');
const i = c.indexOf('export const PRICES');
let tail = c.slice(i);
for (const id of UPGRADE_IDS) tail = tail.replace(new RegExp(`  ${id}: \\[[^\\]]*\\],`), `  ${id}: [${prices[id].join(', ')}],`);
writeFileSync('src/core/config.ts', c.slice(0, i) + tail);
let y = readFileSync('src/core/layout.ts', 'utf8');
for (const [id, p] of Object.entries(gates)) y = y.replace(new RegExp(`(id: '${id}'.*?price: )\\d+`), `$1${p}`);
writeFileSync('src/core/layout.ts', y);
console.log(gates);
