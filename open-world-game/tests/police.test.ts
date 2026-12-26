import test from 'node:test';
import assert from 'node:assert/strict';
import { Case, classOf, due, Judge, LAW, newRecord, parseRecord, type Class, type News, type Place, type PoliceSave, type Sight, type Ticket } from '../src/police/rules.ts';

const DT = 1 / 30, NOON = new Date(2026, 11, 26, 12).getTime();
const sight = (o: Partial<Sight> = {}): Sight => ({ on: 'bike', v: 8, offence: null, camera: false, seen: true, near: 99, foot: 99, safe: false, money: 1e6, now: NOON, ...o });
const start = (r: PoliceSave = { ...newRecord(), played: 1e4 }) => { const c = new Case(() => r); return { c, r, run(secs: number, o: Partial<Sight> = {}) { const l: News[] = []; for (let t = 0; t < secs; t += DT) l.push(...c.step(sight(o), DT)); return l; }, hit(o: Partial<Sight> = {}) { return [...c.step(sight({ offence: 'red', ...o }), DT)]; } }; };
const flee = (g: ReturnType<typeof start>) => { assert.deepEqual(g.hit(), ['whistle']); assert.deepEqual(g.run(LAW.stop + 0.1), ['chase']); };
const paper = (o: Partial<Ticket> = {}): Ticket => ({ what: 'red', on: 'bike', at: NOON, again: false, times: 1, ...o });

test('prices: by vehicle, twice for the second one of the day, never more than a fifth of what one has', () => {
  for (const [on, vnd] of [['pedal', 50e3], ['bike', 200e3], ['car', 500e3], ['super', 1e6]] as [Class, number][]) { assert.equal(due(paper({ on }), 1e7).sum * 500, vnd); assert.equal(due(paper({ on, again: true }), 1e7).sum * 500, vnd * 2); }
  assert.equal(classOf('bicycle'), 'pedal'); assert.equal(classOf('vario160'), 'bike'); assert.equal(classOf('vios'), 'car'); assert.equal(classOf('huracan'), 'super');
  for (const money of [0, 1, 7, 50, 499, 3000, 1e5]) for (const on of ['pedal', 'bike', 'car', 'super'] as Class[]) for (const times of [1, 2, 3, 4]) { const d = due(paper({ on, times, again: true }), money); assert.ok(Number.isInteger(d.sum) && d.fine >= 0 && d.fee >= 0 && d.sum <= money * 0.2, `${money} ${on} ${times}`); }
  assert.deepEqual(due(paper({ times: 3 }), 1e6), { fine: 1200, fee: 100, sum: 1300 }); assert.equal(due(paper(), 1e6).fee, 0);
});
test('offences: only what lasts, and each of them once', () => {
  const at = (o: Partial<Place> = {}): Place => ({ v: 8, limit: 11, lamp: null, against: 0, off: 0, pedal: false, ...o }), count = (o: Partial<Place>, secs = 10) => { const j = new Judge(); let n = 0; for (let t = 0; t < secs; t += DT) if (j.step(at(o), DT)) n++; return n; };
  assert.equal(count({}), 0); assert.equal(count({ v: 14 }), 0); assert.equal(count({ v: 14.5 }), 1); assert.equal(count({ v: 14.5 }, 1.9), 0); assert.equal(count({ against: 1 }), 1); assert.equal(count({ against: 1 }, 2.3), 0); assert.equal(count({ against: 0.4 }), 0); assert.equal(count({ off: 2 }), 1); assert.equal(count({ off: 2, v: 1.5 }), 0); assert.equal(count({ off: 2, v: 3.5, pedal: true }), 0);
  const j = new Judge(); assert.equal(j.step(at({ lamp: 'red' }), DT), 'red'); assert.equal(j.step(at({ lamp: 'yellow' }), DT), null); assert.equal(j.step(at({ lamp: 'red', v: 0.5 }), DT), null);
});
test('stopping: whistle, card, paid once, and then a long rest', () => {
  const g = start(); assert.deepEqual(g.hit({ seen: false }), []); assert.deepEqual(g.hit({ on: null }), []); assert.deepEqual(g.hit(), ['whistle']); assert.equal(g.c.phase, 'stop'); assert.deepEqual(g.run(2), []); assert.deepEqual(g.run(1, { v: 0 }), ['card']); assert.equal(g.c.phase, 'card'); assert.deepEqual(g.run(60, { v: 0 }), []); assert.equal(g.c.pay(1e6), 400); assert.equal(g.c.pay(1e6), 0); assert.equal(g.c.phase, 'calm');
  assert.deepEqual(g.run(LAW.quiet - 1, { offence: 'fast' }), []); assert.deepEqual(g.run(2), []); g.hit(); g.run(1, { v: 0 }); assert.equal(g.c.pay(1e6), 800); g.run(LAW.quiet + 1); g.hit(); g.run(1, { v: 0 }); assert.equal(g.c.pay(1e6), 800, 'never more than double');
  g.run(LAW.quiet + 1); g.hit({ now: NOON + 864e5 }); g.run(1, { v: 0 }); assert.equal(g.c.pay(1e6), 400, 'a new day');
});
test('the first ten minutes of a game bring explanations only', () => { const g = start(newRecord()); let n = 0; for (let t = 0; t < 590; t += DT) for (const e of g.c.step(sight({ offence: 'red' }), DT)) { assert.equal(e, 'explain'); n++; } assert.ok(n > 1 && n < 15, `${n}`); assert.equal(g.r.count, 0); assert.equal(g.r.owed.length, 0); g.run(60); assert.deepEqual(g.hit(), ['whistle']); });
test('a camera writes to the phone, only for the red light, and nobody follows', () => { const g = start(); assert.deepEqual(g.hit({ seen: false, camera: true, offence: 'fast' }), []); assert.deepEqual(g.hit({ seen: false, camera: true }), ['phone']); assert.equal(g.c.phase, 'calm'); assert.equal(g.r.owed.length, 1); assert.equal(g.c.settle(0, 1e6), 400); assert.equal(g.c.settle(0, 1e6), 0); assert.equal(g.r.owed.length, 0); });
test('fleeing: three levels by time, sooner with more offences, and an end after three minutes', () => {
  const g = start(); flee(g); assert.equal(g.c.level, 1); assert.deepEqual(g.run(29), []); assert.deepEqual(g.run(2), ['level']); assert.equal(g.c.level, 2); assert.deepEqual(g.run(43), []); assert.deepEqual(g.run(3), ['level']); assert.equal(g.c.level, 3); assert.deepEqual(g.run(LAW.longest), ['lost']); assert.equal(g.r.owed.length, 1); assert.equal(due(g.r.owed[0], 1e6).sum, 400, 'the plain price');
  const h = start(); flee(h); h.run(22, { offence: 'fast' }); assert.equal(h.c.level, 2);
});
test('getting away: long enough out of sight, or at home; seen again it starts anew', () => {
  const g = start(); flee(g); assert.deepEqual(g.run(19, { seen: false }), []); assert.ok(g.c.search > 0.9); g.run(0.1); assert.ok(g.c.search < 0.1); assert.deepEqual(g.run(21, { seen: false }), ['lost']); assert.equal(g.c.phase, 'calm'); assert.equal(g.r.run, undefined); assert.equal(g.r.owed.length, 1);
  const h = start(); flee(h); assert.deepEqual(h.run(21, { safe: true, near: 1, v: 0 }), ['lost'], 'nobody is arrested at home');
});
test('arrest: beside a standing vehicle for two seconds, or an officer on foot; dearer by level, never more than a fifth', () => {
  for (const [wait, times] of [[1, 2], [40, 3], [80, 4]]) { const g = start(); flee(g); g.run(wait); assert.deepEqual(g.run(5, { near: 2 }), [], 'not while one drives'); assert.deepEqual(g.run(1.8, { near: 2, v: 0.5 }), []); g.run(0.1); assert.deepEqual(g.run(2.2, { near: 2, v: 0.5 }), ['arrest']); assert.equal(g.c.phase, 'station'); assert.equal(g.c.ticket!.times, times); assert.equal(due(g.c.ticket!, 1e6).sum, 400 * times + 100); assert.equal(g.c.pay(1000), 200); assert.equal(g.r.owed.length, 0); assert.equal(g.c.phase, 'calm'); }
  const f = start(); flee(f); assert.deepEqual(f.run(3, { on: null, v: 0, near: 2, foot: 3 }), []); assert.deepEqual(f.run(1, { on: null, foot: 1 }), ['arrest']);
});
test('saved in the middle of a chase: the plain ticket waits on the phone, and odd saves do no harm', () => {
  const g = start(); flee(g); g.run(40); const back = parseRecord(JSON.parse(JSON.stringify(g.r))); assert.equal(back.run, undefined); assert.equal(back.owed.length, 1); assert.equal(due(back.owed[0], 1e6).sum, 400); assert.equal(back.count, 1); assert.ok(back.played > 1e4);
  assert.deepEqual(parseRecord(null), newRecord()); assert.deepEqual(parseRecord({ played: -4, count: 'x', owed: [null, { what: 'nothing', on: 'bike', at: 1 }, { what: 'red', on: 'toString', at: 1 }, { what: 'fast', on: 'car', at: NOON, times: 99 }] }), { played: 0, day: 0, count: 0, owed: [{ what: 'fast', on: 'car', at: NOON, again: false, times: 1 }] });
  const d = start(); flee(d); d.c.drop(); assert.equal(d.c.phase, 'calm'); assert.equal(d.r.owed.length, 1); assert.equal(d.r.run, undefined);
});
