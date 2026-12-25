import test from 'node:test';
import assert from 'node:assert/strict';
import { Book, canStamp, claim, giftOf, have, MARKS, newBook, parseBook, SHELVES, stamp, STAMPS_IN_ALL, waiting } from '../src/core/book.ts';
import { newState, parseSave } from '../src/core/economy.ts';
import { FISH, hooked, newTown, oneIn, STARS, type FishId } from '../src/core/jobs.ts';
import { rng } from '../src/core/noise.ts';
import * as M from '../src/core/missions.ts';
import { LIMITED_COLOURS, colourKey } from '../src/people/limited.ts';
import { coloursFor, itemOf, parseWardrobe, RACKS, tryOn, wear } from '../src/people/wardrobe.ts';
import { LIMITED_PAINTS } from '../src/vehicles/limited.ts';
import * as G from '../src/vehicles/garage.ts';

const D0 = M.dayOf(new Date(2026, 11, 28)), ALL: M.Able = { bike: true, wheels: true, town: newTown() }, NONE: M.Able = { bike: false, wheels: false, town: newTown() };
/** A state with a notebook on a calendar of its own. */
const play = (day = D0) => { const s = newState(), clock = { day }, b = new Book(() => s, () => clock.day), done: string[] = []; b.onDone = (m, week) => { done.push((week ? 'week:' : '') + m.id); }; b.open(); return { s, clock, b, done, q: s.book.missions }; };
const finish = (b: Book, l: readonly M.Mission[]) => { for (const m of l) b.add(m.id, M.goalOf(m)); };
const save = (s: object) => parseSave(JSON.stringify({ v: 1, mask: '', pos: [0, 0, 0], s }))!.s;

test('days and weeks follow the local calendar', () => {
  assert.equal(M.dayOf(new Date(2026, 11, 28, 0, 1)), M.dayOf(new Date(2026, 11, 28, 23, 59))); assert.equal(M.dayOf(new Date(2026, 11, 29)), D0 + 1); assert.equal(M.dayOf(new Date(2027, 0, 1)), D0 + 4);
  for (let i = 0; i < 800; i++) { const d = new Date(2026, 0, 1 + i, 12), n = M.dayOf(d); assert.equal(n, M.dayOf(new Date(2026, 0, i + 1))); assert.equal(M.weekOf(n) !== M.weekOf(n - 1), d.getDay() === 1, 'a week begins on Monday'); }
});
test('three missions a day, one of each kind, the same for the same date, and all of them come up', () => {
  const seen = new Set<string>(), weeks = new Set<string>(); let before: M.Mission[] = [], w: M.Mission | null = null;
  for (let d = D0; d < D0 + 400; d++) { const l = M.daily(d, ALL, before); assert.deepEqual(l, M.daily(d, ALL, before)); assert.deepEqual(l.map(m => M.TASKS[m.id].kind), ['work', 'sea', 'town']); assert.ok(l.every(m => !before.some(x => x.id === m.id))); l.forEach(m => seen.add(`${m.id}${m.size}`)); before = l; }
  assert.equal(seen.size, M.COUNTS.length * 3); for (let k = 0; k < 200; k++) { const n = M.weekly(k, ALL, w); assert.notEqual(n.id, w?.id); weeks.add(n.id); w = n; } assert.equal(weeks.size, M.COUNTS.filter(id => M.TASKS[id].week).length);
  for (let d = 0; d < 300; d++) for (const m of [...M.daily(d, NONE), M.weekly(d, NONE)]) assert.ok(!M.TASKS[m.id].needs, 'nothing that takes a vehicle the player does not have');
  const found: M.Able = { ...ALL, town: { ...newTown(), stars: STARS.map((_, i) => i).slice(1) } }; for (let d = 0; d < 300; d++) assert.ok(!M.daily(d, found).some(m => m.id === 'star')); for (const id of M.COUNTS) { const g = M.TASKS[id].day; assert.ok(g[0] <= g[1] && g[1] <= g[2]); }
});
test('a mission is counted, told once, and pays once', () => {
  const { s, b, done, q } = play(), m = q.day[1]; b.add(m.id, M.goalOf(m) - 0.5); assert.equal(done.length, 0); assert.equal(claim(s, 'day:1'), null); b.add(m.id, 5); b.add(m.id, 5); assert.deepEqual(done.filter(x => x === m.id), [m.id]); assert.equal(m.n, M.goalOf(m));
  const g = giftOf(s, 'day:1')!; assert.ok(g.coins >= M.DAY_PAY[0]); assert.deepEqual(waiting(s), ['day:1']); assert.deepEqual(claim(s, 'day:1'), g); assert.equal(s.money, g.coins); assert.equal(s.book.stamps, 1); assert.equal(claim(s, 'day:1'), null); for (const bad of ['day:7', 'day:x', 'toString', 'fish:4', '', 'due']) assert.equal(claim(s, bad), null); assert.equal(s.money, g.coins);
  const w = q.week!; b.add(w.id, 1e6); assert.ok(done.includes(`week:${w.id}`)); assert.equal(claim(s, 'week')!.stamps, M.WEEK_STAMPS); assert.equal(claim(s, 'week'), null);
});
test('what happens in town reaches the right missions', () => {
  const { s, b } = play(), q = s.book.missions, set = (...ids: M.Count[]) => { q.day = ids.map(id => ({ id, size: 2, n: 0, got: false })); }; q.week = null; const n = () => q.day.map(m => m.n);
  set('parcel', 'quick', 'tips'); b.parcel({ pay: 160, tip: 60 }); b.parcel({ pay: 110, tip: 10 }); assert.deepEqual(n(), [2, 1, 70]); set('fare', 'smiles', 'tips'); b.fare({ tip: 9, stars: 4 }); assert.deepEqual(n(), [1, 4, 9]);
  set('fish', 'kilo', 'big'); b.caught({ id: 'crab', kg: 0.5, pay: 9, first: false }); b.caught({ id: 'snapper', kg: 2, pay: 9, first: false }); b.caught({ id: 'sandal', kg: 0.3, pay: 1, first: false }); assert.deepEqual(n(), [2, 2.5, 1]); set('crab', 'scad', 'star'); b.caught({ id: 'crab', kg: 0.5, pay: 9, first: false }); b.starfish(); assert.deepEqual(n(), [1, 0, 1]);
  set('walk', 'ride', 'rest'); for (let i = 0; i < 100; i++) b.tick(0.1, 0.5, 0.8, 0.1); assert.deepEqual(n().map(v => Math.round(v)), [50, 80, 10]); set('greet'); b.greet([1, 2, 3]); b.greet([3, 2, 4]); assert.deepEqual(n(), [4]); b.tick(95, 0, 0, 0); b.greet([1]); assert.deepEqual(n(), [5]);
  const c = { id: 'crab' as FishId, kg: 0.5, pay: 1, first: true }; b.weigh(c); assert.ok(!('record' in c && c.record)); const c2 = { ...c, kg: 0.7 }; b.weigh(c2); assert.equal((c2 as { record?: boolean }).record, true); b.weigh({ ...c, kg: 0.6 }); assert.equal(s.book.best.crab, 0.7);
});
test('a new day never takes away what was earned', () => {
  const { s, clock, b, q } = play(); finish(b, q.day); b.add(q.week!.id, 1e6); claim(s, 'day:0'); const owed = [giftOf(s, 'day:1')!, giftOf(s, 'day:2')!, giftOf(s, 'week')!], coins = owed.reduce((a, g) => a + g.coins, 0);
  clock.day += 9; b.open(); assert.deepEqual(q.due, { coins, stamps: 7 }); const m = s.money; assert.equal(claim(s, 'due')!.coins, coins); assert.equal(s.money, m + coins); assert.equal(claim(s, 'due'), null); assert.ok(q.day.every(x => x.n === 0));
});
test('the streak: one step up a day, one step down for a day off, never all at once', () => {
  const { s, clock, b, q } = play(), day = (n: number, work: boolean) => { clock.day += n; b.open(); if (work) finish(b, q.day.slice(0, 1)); return q.streak; };
  assert.equal(day(0, true), 1); assert.equal(day(0, true), 1); for (let i = 2; i <= 12; i++) assert.equal(day(1, true), Math.min(M.CALM, i)); assert.equal(day(2, false), M.CALM - 1, 'one day off'); assert.equal(day(0, true), M.CALM); assert.equal(day(1, false), M.CALM, 'looking in without finishing anything'); assert.equal(day(1, false), M.CALM - 1); assert.equal(day(1, false), M.CALM - 2); assert.equal(day(30, false), 0);
  const base = M.dayGift({ ...q, streak: 0 }, s.town, q.day[0]).coins, best = M.dayGift({ ...q, streak: 99 > M.CALM ? M.CALM : 0 }, s.town, q.day[0]).coins; assert.ok(best / base > 1.3 && best / base < 1.4);
});
test('a clock that is moved about never pays the same day or week twice', () => {
  const { s, clock, b, q } = play(), paid = new Map<string, number>(), r = rng(5); let real = D0;
  const all = () => { finish(b, q.day.filter(m => !m.got)); for (const i of [0, 1, 2]) if (claim(s, `day:${i}`)) { const k = `${q.days.at}/${i}`; paid.set(k, (paid.get(k) ?? 0) + 1); } if (q.week && !q.week.got) b.add(q.week.id, 1e6); if (claim(s, 'week')) { const k = `w${q.weeks.at}`; paid.set(k, (paid.get(k) ?? 0) + 1); } };
  all(); const before = s.money; clock.day--; b.open(); all(); assert.equal(s.money, before, 'one day back: the same missions'); clock.day -= 5; b.open(); all(); assert.equal(s.money, before, 'further back: nothing opens'); assert.equal(q.day.length, 0); clock.day = D0; b.open(); all(); assert.equal(s.money, before, 'and forward again to a day that had its turn'); clock.day++; b.open(); assert.equal(q.day.length, 3, 'the next new day is an ordinary one');
  for (let i = 0; i < 6000; i++) { const u = r(); real += u < 0.3 ? 1 : 0; clock.day = u > 0.6 ? real + Math.floor((r() - 0.5) * 60) : real; b.open(); all(); if (r() < 0.05) { const back = save(s).book; Object.assign(s.book, back); Object.assign(q, back.missions); s.book.missions = q; } }
  assert.ok(paid.size > 1000); for (const [k, n] of paid) assert.equal(n, 1, k);
  const wrong = play(M.dayOf(new Date(2099, 0, 1))); wrong.clock.day = D0; wrong.b.open(); assert.equal(wrong.q.day.length, 0); wrong.clock.day++; wrong.b.open(); assert.equal(wrong.q.day.length, 3, 'a clock put right only costs one day');
});

test('fish: the odds in the list are the odds in the water', () => {
  assert.equal(FISH.reduce((a, f) => a + f.odds, 0), 10000); assert.equal(oneIn('sailfish'), 1000); assert.equal(oneIn('oarfish'), 2000); const r = rng(77), N = 2_000_000, got: Record<string, number> = {}; for (let i = 0; i < N; i++) { const id = hooked(r).id; got[id] = (got[id] ?? 0) + 1; }
  for (const f of FISH) { const want = (N * f.odds) / 10000; assert.ok(Math.abs(got[f.id] - want) < 4.5 * Math.sqrt(want), `${f.id}: ${got[f.id]} of ${want}`); }
  for (const t of [1, 2, 3, 4]) assert.ok(Math.max(...FISH.filter(f => f.tier === t).map(f => f.odds)) <= Math.min(...FISH.filter(f => f.tier === t - 1 && f.id !== 'sandal').map(f => f.odds)), `tier ${t}`); for (let i = 0; i < 500; i++) assert.notEqual(hooked(r, true).id, 'sandal');
});
test('fish: the book takes weeks, its last pages months', () => {
  const r = rng(3), days: number[][] = MARKS.fish.map(() => []); // twenty minutes of an hour a day, as in the price test: 48 catches
  for (let p = 0; p < 400; p++) { const seen = new Set<string>(); let n = 0; for (const [i, k] of MARKS.fish.entries()) { while (seen.size < k.at) { seen.add(hooked(r, !n).id); n++; } days[i].push(n / 48); } }
  const mid = days.map(l => l.sort((a, b) => a - b)[200]), slow = days.map(l => l[360]); console.log('days to', MARKS.fish.map((k, i) => `${k.at} kinds: ${mid[i].toFixed(1)} (one in ten: ${slow[i].toFixed(0)}+)`).join(', ')); assert.ok(mid[0] < 2 && mid[2] > 3 && mid[3] > 14 && mid[4] > 40 && mid[4] < 100);
});
test('milestones: in order, within reach, once each', () => {
  for (const k of SHELVES) MARKS[k].forEach((x, i, l) => { assert.ok(!i || (x.at > l[i - 1].at && x.coins > l[i - 1].coins && x.stamps > l[i - 1].stamps)); }); assert.ok(MARKS.fish.at(-1)!.at === FISH.length); assert.ok(MARKS.clothes.at(-1)!.at <= RACKS.flatMap(x => x.items).filter(x => x.price).length); assert.ok(MARKS.vehicles.at(-1)!.at <= G.LADDER.length);
  const { s } = play(); s.town.fish = Object.fromEntries(FISH.slice(0, 12).map(f => [f.id, 2])); assert.equal(have(s, 'fish'), 12); assert.deepEqual(waiting(s), ['fish:8', 'fish:12']); assert.deepEqual(claim(s, 'fish:12'), { coins: 800, stamps: 10 }); assert.equal(claim(s, 'fish:12'), null); assert.equal(claim(s, 'fish:14'), null); s.garage.owned.push({ id: 'rocket' as never, paint: '' }); assert.equal(have(s, 'vehicles'), 0, 'only what this version knows');
});
test('stamps buy a colour for something one has, once, and it can be used where colours are chosen', () => {
  const { s } = play(), P = LIMITED_PAINTS.find(p => p.vehicle === 'vario160')!, key = `paint:vario160:${P.id}`; s.money = 5e4; assert.equal(stamp(s, key), 'first'); s.garage.owned.push({ id: 'vario160', paint: 'do' }); assert.equal(stamp(s, key), 'stamps'); s.book.stamps = P.stamps + 3; assert.equal(G.canRepaint(s, 'vario160', P.id), 'paint', 'the workshop does not sell it'); assert.equal(G.buyVehicle(s, 'vario160', P.id), 'paint');
  assert.equal(stamp(s, key), 'ok'); assert.equal(s.book.stamps, 3); assert.equal(s.money, 5e4); assert.equal(s.garage.owned[0].paint, P.id); assert.equal(stamp(s, key), 'owned'); assert.equal(G.paintsFor(s.garage, 'vario160').length, G.VEHICLES.vario160.paints.length + 1); assert.equal(G.repaint(s, 'vario160', 'do'), 'ok'); assert.equal(G.repaint(s, 'vario160', P.id), 'ok');
  const Q = LIMITED_COLOURS.find(c => c.item === 'hoodie')!, ck = `colour:${colourKey(Q)}`; s.book.stamps = 200; assert.equal(stamp(s, ck), 'first'); s.wardrobe.owned.push('top:hoodie'); assert.equal(tryOn(s.wardrobe.look, 'top', 'hoodie', Q.hex).topColor, Q.hex); assert.equal(wear(s.wardrobe, 'top', 'hoodie', Q.hex), 'colour'); assert.equal(stamp(s, ck), 'ok'); assert.equal(s.wardrobe.look.topColor, Q.hex); assert.equal(wear(s.wardrobe, 'top', 'hoodie'), 'same'); assert.ok(coloursFor(s.wardrobe, 'top', itemOf('top', 'hoodie')!).some(c => c.hex === Q.hex)); assert.equal(have(s, 'clothes'), 1, 'a colour is not another piece');
  for (const bad of ['', 'paint', 'paint:vario160:do', 'colour:top:tee', 'colour:x:y:z', 'paint:rocket:x']) assert.equal(canStamp(s, bad), 'missing'); const t = save(s); assert.deepEqual(t.garage, s.garage); assert.deepEqual(t.wardrobe, s.wardrobe); assert.deepEqual(t.book, s.book);
  for (const p of LIMITED_PAINTS) { assert.ok(G.VEHICLES[p.vehicle].paints.every(x => x.id !== p.id && x.body !== p.body)); assert.ok(p.stamps > 0 && p.vi && p.en); } for (const c of LIMITED_COLOURS) assert.ok(itemOf(c.slot, c.item)!.colours.every(x => x.hex !== c.hex), c.vi); console.log('stamps for everything:', STAMPS_IN_ALL);
  assert.deepEqual(parseWardrobe({ owned: ['top:hoodie:pink', 'top:hoodie:san', 'top:hoodie:san', 'a:b:c:d'] }).owned, ['top:hoodie:san']); assert.equal(G.parseGarage({ owned: [], paints: ['x', 5, null, 'vario160:do'] }, () => true).paints, undefined);
});
test('saves: old ones start an empty page and lose nothing, good ones come back whole, broken ones are repaired', () => {
  const old = { ...newState(), money: 77 } as Partial<ReturnType<typeof newState>>; old.town = { ...newTown(), fish: { crab: 3, tuna: 1 } }; delete old.book; const o = save(old); assert.deepEqual(o.book, newBook()); assert.equal(o.money, 77); assert.deepEqual(o.town.fish, { crab: 3, tuna: 1 });
  const { s, clock, b, q } = play(); finish(b, q.day.slice(1)); claim(s, 'day:1'); s.book.best = { tuna: 17.2 }; s.book.marks = ['fish:8']; clock.day++; b.open(); b.add(q.day[2].id, 0.5); assert.deepEqual(save(s).book, s.book);
  for (const bad of [null, 5, 'x', [], {}, { missions: 4, stamps: 'a', best: [], marks: {} }, { missions: { day: [null, 3, { id: 'toString', size: 1 }, { id: 'nope' }], week: { id: 'scad' }, days: 7, due: null }, stamps: -5, best: { tuna: 9000, crab: 'x' }, marks: ['fish:7', 'toString:1'] }]) assert.deepEqual(parseBook(bad), newBook(), JSON.stringify(bad));
  const odd = parseBook({ missions: { days: { at: D0, used: ['x', D0 - 1, 1.5, D0 - 1] }, day: [{ id: 'fish', size: 9, n: 1e9, got: 'yes' }, { id: 'fish', size: 1, n: 1, got: true }, { id: 'walk', size: 0, n: NaN, got: true }], streak: 99, due: { coins: 1e12, stamps: 3 } }, stamps: 12.7 }).missions; assert.deepEqual(odd.days, { at: D0, used: [D0 - 1, D0] }); assert.equal(odd.streak, M.CALM); assert.equal(odd.due.coins, 1e5); assert.deepEqual(odd.day, [{ id: 'fish', size: 2, n: 18, got: false }, { id: 'walk', size: 0, n: 0, got: false }]);
});
