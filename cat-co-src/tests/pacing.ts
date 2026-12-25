/** Estimates how long the whole game takes: `node tests/pacing.ts`. Arithmetic only, so it runs at once. playthrough.ts checks the opening for real. */
import { CLEAR_BONUS, LUSH_MAX, STATS, TOOL_SHAPE, UPGRADE_IDS, lushValue, toolForWidth } from '../src/core/config.ts';
import * as eco from '../src/core/economy.ts';
import { AREAS } from '../src/core/layout.ts';

const M2: Record<string, number> = { garden: 430, orchard: 850, pond: 700, estate: 1950 }; // mowable ground
const UNITS: Record<string, number> = { garden: 2520, orchard: 5130, pond: 4800, estate: 11730 }; // 93% of each
const HUMAN = 0.62; // share of time a relaxed person really spends cutting fresh grass (overlap, turning, looking about)
const TRIP: Record<string, number> = { garden: 22, orchard: 34, pond: 34, estate: 36 }; // seconds per trip to the stall
const s = eco.newState(), left = { ...UNITS }, fmt = (t: number) => `${Math.floor(t / 3600)}h${String(Math.floor(t / 60) % 60).padStart(2, '0')}`;
let t = 0, clears = 0, last = 0, gap = 0;
const all = process.argv.includes('-v'), say = (m: string) => console.log(fmt(t).padStart(6), m.padEnd(30), 'lv', UPGRADE_IDS.map(i => s.levels[i]).join('/'), 'money', s.money, 'clears', clears);
while (t < 200 * 3600) {
  const open = AREAS.filter(a => s.unlocked[a.id]);
  let a = open.filter(a => left[a.id] > 0).sort((p, q) => q.value * lushValue(s.rounds[q.id]) - p.value * lushValue(s.rounds[p.id]))[0];
  if (!a) { a = open.slice().sort((p, q) => q.value * lushValue(s.rounds[q.id] + 1) * (s.rounds[q.id] < LUSH_MAX ? 1.2 : 1) - p.value * lushValue(s.rounds[p.id] + 1) * (s.rounds[p.id] < LUSH_MAX ? 1.2 : 1))[0]; eco.regrow(s, a.id); left[a.id] = UNITS[a.id]; t += 15; }
  const u = Math.min(s.capacity, left[a.id]), dens = UNITS[a.id] / M2[a.id], shape = TOOL_SHAPE[toolForWidth(s.levels.width)];
  const v = Math.min(shape.walk, (shape.depth * STATS.speed[s.levels.speed]) / (dens / 10 * 0.9));
  t += u / dens / (STATS.width[s.levels.width] * v * HUMAN) + TRIP[a.id];
  eco.collect(s, { [a.id]: u }); eco.sell(s); left[a.id] -= u;
  if (left[a.id] < 1) { left[a.id] = 0; clears++; const first = s.rounds[a.id] === 0; eco.clearBonus(s, a.id); if (first || all) say(`finished ${a.id} #${s.rounds[a.id] + 1}`); }
  const n = AREAS.find(x => !s.unlocked[x.id]);
  if (n && s.money >= n.price) { eco.unlock(s, n.id); say(`UNLOCK ${n.id}`); }
  for (;;) {
    const c = UPGRADE_IDS.filter(i => eco.priceOf(s, i) !== null).sort((p, q) => eco.priceOf(s, p)! - eco.priceOf(s, q)!)[0], p = c && eco.priceOf(s, c)!;
    if (!c || p! > s.money || (n && p! > n.price * 0.5)) break;
    eco.buy(s, c); gap = Math.max(gap, t - last); last = t; if (all) say(`buy ${c}`);
  }
  if (!n && UPGRADE_IDS.every(i => eco.priceOf(s, i) === null)) break;
}
say('EVERYTHING BOUGHT'); console.log(`longest wait between upgrades ${(gap / 60).toFixed(0)} min; bonus example ${CLEAR_BONUS.garden}`);
