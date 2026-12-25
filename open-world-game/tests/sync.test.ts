import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as eco from '../src/core/economy.ts';
import { bodyOf, choose, EVERY, fits, isLate, isOurs, LONGEST, loginFor, mark, OLD, owned, pageOf, pause, readNote, reads, sendAt, SOON, tagged, tagOf, tidyName, type Note, type Online } from '../src/net/sync.ts';

const note = (n: Partial<Note> = {}): Note => ({ rev: 0, dirty: false, at: 0, ...n }), on = (rev: number, read: Online['read'] = 'ok', tag?: string): Online => ({ rev, read, tag });

test('nothing online: the save of the account here, else the guest, else a new game', () => {
  const none = on(0, 'none');
  assert.equal(choose(true, note({ dirty: true }), true, none), 'local');
  assert.equal(choose(true, note({ rev: 4 }), false, none), 'local');
  assert.equal(choose(false, note(), true, none), 'guest');
  assert.equal(choose(false, note(), false, none), 'new');
});
test('something online: never the guest, and only one of the two when it is clear', () => {
  assert.equal(choose(false, note(), true, on(3)), 'online');
  assert.equal(choose(true, note({ rev: 3 }), true, on(3)), 'local');
  assert.equal(choose(true, note({ rev: 3, dirty: true }), true, on(3)), 'local');
  assert.equal(choose(true, note({ rev: 2 }), false, on(3)), 'online');
  assert.equal(choose(true, note({ rev: 9 }), false, on(3)), 'online');
  assert.equal(choose(true, note({ rev: 2, dirty: true }), false, on(3)), 'ask');
  assert.equal(choose(true, note({ dirty: true }), false, on(1)), 'ask');
});
test('a save whose answer was lost is known again by its mark', () => {
  const n = note({ rev: 2, dirty: true, sent: 'abc' });
  assert.equal(choose(true, n, false, on(3, 'ok', 'abc.7')), 'local');
  assert.equal(choose(true, n, false, on(3, 'ok', 'xyz.7')), 'ask');
  assert.equal(isOurs(note({ rev: 2 }), on(3)), false);
  // another tab sent the very save this one began with
  assert.equal(choose(true, note({ rev: 2, dirty: true, base: 'q.4' }), false, on(3, 'ok', 'q.4')), 'local'); assert.equal(choose(true, note({ rev: 2, dirty: true, base: 'q.4' }), false, on(3, 'ok', 'q.5')), 'ask');
});
test('a save that cannot be opened is left alone, whatever is here', () => {
  for (const read of ['newer', 'broken'] as const) for (const local of [true, false]) for (const guest of [true, false]) for (const rev of [2, 3]) assert.equal(choose(local, note({ rev, dirty: true }), guest, on(3, read)), 'hold');
  const good = JSON.parse(JSON.stringify({ v: 1, s: eco.newState(), mask: '', pos: [] })), ok = (s: unknown) => !!eco.parseSave(JSON.stringify(s));
  assert.equal(reads(null, false), 'none'); assert.equal(reads(good, ok(good)), 'ok');
  assert.equal(reads({ ...good, v: 2 }, ok({ ...good, v: 2 })), 'newer'); assert.equal(reads({ v: 1, s: 5 }, ok({ v: 1, s: 5 })), 'broken'); assert.equal(reads({}, ok({})), 'broken');
});
test('when to send', () => {
  assert.equal(sendAt(1000, 0, false), 1000 + EVERY); assert.equal(sendAt(1000, 0, true), 1000 + SOON);
  assert.equal(sendAt(1000, 999_000, true), 999_000); assert.ok(EVERY >= 60_000);
  let was = 0; for (let n = 1; n < 40; n++) { const p = pause('offline', n); assert.ok(p >= was && p <= LONGEST); was = p; }
  assert.equal(was, LONGEST); assert.ok(pause('fast', 1) >= EVERY); assert.equal(pause('waiting', 1), LONGEST);
  assert.equal(isLate(0, 1e12), false); assert.equal(isLate(1000, 1000 + OLD), false); assert.equal(isLate(1000, 1001 + OLD), true);
});
test('the tag in front of a save', () => {
  const raw = JSON.stringify({ v: 1, s: eco.newState(), mask: '', pos: [] }), a = tagged(raw, 'ab1.2'), b = tagged(a, 'cd.13');
  assert.equal(tagOf(raw), ''); assert.equal(tagOf(null), ''); assert.equal(tagOf(''), ''); assert.equal(tagOf(a), 'ab1.2'); assert.equal(tagOf(b), 'cd.13'); assert.equal(pageOf('cd.13'), 'cd');
  assert.deepEqual(JSON.parse(b), { w: 'cd.13', ...JSON.parse(raw) }); assert.ok(eco.parseSave(b));
});
test('what is sent is the save as it is, with the number', () => {
  const s = eco.newState(); s.money = 7; const raw = tagged(JSON.stringify({ v: 1, s, mask: 'AA', pos: [1, 2, 3], carry: { to: 3, left: 40.5 } }), 'p1.1'), b = JSON.parse(bodyOf(raw, 4));
  assert.equal(b.seen, 4); assert.deepEqual(b.new_save, JSON.parse(raw)); assert.deepEqual(eco.parseSave(JSON.stringify(b.new_save))!.carry, { to: 3, left: 40.5 });
  assert.equal(eco.parseSave(JSON.stringify(b.new_save))!.s.money, 7);
  assert.equal(fits(raw), true); assert.equal(fits('ă'.repeat(31_000)), false); assert.ok(raw.length < 20_000);
});
test('one more vehicle or home is noticed', () => {
  const s = eco.newState(), n = owned(s); s.garage.owned.push({ id: 'vario160', paint: 'do' }); assert.equal(owned(s), n + 1); s.home.owned.push('x'); assert.equal(owned(s), n + 2); assert.equal(owned({}), 0);
});
test('the note beside the save survives nonsense', () => {
  assert.deepEqual(readNote(null), note()); assert.deepEqual(readNote('{oops'), note()); assert.deepEqual(readNote('null'), note()); assert.deepEqual(readNote('{"rev":-3,"dirty":1,"at":"x","name":5}'), note());
  const n = note({ rev: 3, dirty: true, at: 5, sent: 'a', name: 'Bống', asked: true }); assert.deepEqual(readNote(JSON.stringify(n)), n);
  assert.notEqual(mark('abc'), mark('abd')); assert.equal(mark('abc'), mark('abc'));
});
test('the login is read like on the school page', () => {
  for (const t of ['0912345678', '0912 345 678', '+84 912.345.678', '84912345678', '(091) 234-5678']) assert.equal(loginFor(t, false), '0912345678@phone.pollan.invalid', t);
  for (const t of ['', '091234567', 'co.lan', '19123456789']) assert.equal(loginFor(t, false), null, t);
  assert.equal(loginFor(' Co.Lan ', true), 'co.lan@staff.pollan.invalid'); assert.equal(loginFor('0912345678', true), '0912345678@phone.pollan.invalid'); assert.equal(loginFor('a b', true), null);
});
test('names', () => {
  assert.equal(tidyName('  An   Nhi '), 'An Nhi'); assert.equal(tidyName('Nguye\u0302\u0303n'), 'Nguy\u1ec5n');
  for (const n of ['', '   ', '...', '12345678901234567']) assert.equal(tidyName(n), null, n);
  assert.equal(tidyName('1234567890123456'), '1234567890123456');
});
test('money can never be more than what was earned', () => { const s = eco.newState(); s.money = 50; assert.equal(eco.parseSave(JSON.stringify({ v: 1, s, mask: '', pos: [] }))!.s.totalEarned, 50); });
