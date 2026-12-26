import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LINES, type Voice } from '../src/audio/lines.ts';
import { FULL, GONE, loudAt, shapeOf } from '../src/audio/talk.ts';
import { AGAIN, linesOn, NOBODY, PLAYER, RIDER, Talk, talkOf, voiceFor, type Facts, type Soul } from '../src/life/talk.ts';
import { rng } from '../src/core/noise.ts';
import { roleLook, townLook } from '../src/life/looks.ts';
import { EXTRAS } from '../src/life/scenes.ts';

const DT = 1 / 30, soul = (id: number, who: Voice, x: number, z: number, o: Partial<Soul> = {}): Soul => ({ id, who, x, y: 1.5, z, still: true, free: false, ...o });
const facts = (o: Partial<Facts> = {}): Facts => ({ x: 0, z: 0, speed: 0, on: null, v: 0, horn: false, hush: false, inside: false, build: 'a', ...o });
function stage(people: Soul[], seed = 5) {
  const did: string[] = [], log: { t: number; when: string; who: Voice; soul: number }[] = [], T = new Talk({ souls: (x, z, r) => people.filter(p => Math.hypot(p.x - x, p.z - z) < r), act: (id, what) => void did.push(`${id} ${what}`) }, () => true, rng(seed)); let t = 0, most = 0; const known = new Set<object>();
  const run = (secs: number, f: Facts, each?: (dt: number) => void) => { for (let k = 0; k < secs / DT; k++) { each?.(DT); T.update(DT, f); t += DT; most = Math.max(most, T.now.length); const ids = T.now.map(s => s.soul).filter(i => i !== NOBODY); assert.equal(new Set(ids).size, ids.length, 'nobody says two things at once'); for (const s of T.now) if (!known.has(s)) { known.add(s); log.push({ t, when: s.line.when, who: s.line.who, soul: s.soul }); } } };
  return { T, did, log, run, get most() { return most; } };
}
test('every line is in its pack, begins with a whole frame, and all of them together stay small', () => {
  let all = 0; for (const pack of ['street', 'tales', 'work'] as const) { const b = readFileSync(new URL(`../src/audio/talk/${pack}.mp3`, import.meta.url)), l = LINES.filter(l => l.pack === pack); all += b.length; assert.equal(l.reduce((n, l) => n + l.size, 0), b.length); for (const x of l) { assert.ok(b[x.at] === 0xff && (b[x.at + 1] & 0xe0) === 0xe0, `${x.who} ${x.when}`); assert.ok(Math.abs(x.size / 6000 - x.len) < 0.4, `${x.who} ${x.when} ${x.len}`); } }
  assert.ok(all < 3.5e6, String(all)); assert.ok(LINES.length > 100 && LINES.every((l, i) => l.id === i && l.vi && l.en));
});
test('only southern words, and nothing a child should not hear', () => {
  for (const l of LINES) { assert.ok(!/(^|[\s,.])(không ạ|nhé|vâng|thế à|thế|ạ|bố|mẹ|quả|bác ấy|đấy|chả)([\s,.!?]|$)/i.test(l.vi), l.vi); assert.ok(!/(?<!\p{L})(rượu|bia|thuốc lá|chết|ngu|khùng|đánh nhau|cá độ|mê tín)(?!\p{L})/iu.test(l.vi), l.vi); }
});
test('loudness: full within three metres, gone at eighteen, always falling', () => { assert.equal(loudAt(0), 1); assert.equal(loudAt(FULL), 1); assert.equal(loudAt(GONE), 0); let p = 1; for (let d = FULL; d <= GONE; d += 0.5) { const g = loudAt(d); assert.ok(g <= p); p = g; } assert.ok(loudAt(10) < 0.35 && loudAt(10) > 0.1); const s = shapeOf(Float32Array.from({ length: 32000 }, (_, i) => i > 16000 ? Math.sin(i * 0.05) * 0.5 : 0), 32000); assert.ok(s[2] === 0 && s[20] > 0.8); });
test('a voice fits years and build, and stays the same', () => {
  const men = new Set(['ong', 'chu', 'anh', 'trai', 'tu', 'be']), women = new Set(['ba', 'co', 'chi', 'teen', 'be']); for (let i = 0; i < 60; i++) { const l = townLook(i), v = voiceFor(l, i); assert.ok((l.build === 'a' ? men : women).has(v), `${i} ${v}`); assert.equal(v, voiceFor(townLook(i), i)); }
  EXTRAS.forEach((e, i) => { const l = roleLook(e.role, 30 + i), v = e.voice ?? voiceFor(l, i); assert.ok((l.build === 'a' ? men : women).has(v), `${e.does} ${i} ${l.build} ${v}`); });
});
test('ten minutes in a small crowd: pauses, no line twice, tales told to the end by two people', () => {
  const s = stage([soul(100, 'ong', -1, -4), soul(101, 'tu', 1, -4), soul(103, 'teen', -6, 3), soul(104, 'trai', -5, 3), soul(1, 'co', 4, 2), soul(2, 'ba', 5, 2, { free: true }), soul(3, 'chu', 3, 5), soul(4, 'anh', 2, 5, { free: true }), soul(5, 'chi', 6, -2, { sells: 'fruit' }), soul(6, 'be', -2, 4)]); s.run(AGAIN - 5, facts());
  const n = new Map<string, number>(); for (const l of s.log) { const k = l.who + l.when; n.set(k, (n.get(k) ?? 0) + 1); } const turns = s.log.filter(l => /\d$/.test(l.when)).map(l => l.when), names = [...new Set(turns.map(t => t.slice(0, -1)))]; for (const t of names) assert.deepEqual(turns.filter(x => x.startsWith(t)), LINES.filter(l => l.when.slice(0, -1) === t && /\d$/.test(l.when)).map(l => l.when), t);
  const talk = s.log.length, share = s.log.reduce((a, l) => a + LINES.find(x => x.who === l.who && x.when === l.when)!.len, 0) / AGAIN; console.log(talk, 'lines,', names.join(), `speaking ${(share * 100).toFixed(0)} % of the time`); assert.ok(names.includes('chess') && names.length >= 5); assert.ok(talk > 20 && share < 0.45, `${talk} ${share}`); assert.ok(s.log.every((l, i) => s.log.findIndex(m => m.who === l.who && m.when === l.when) === i || LINES.filter(x => x.who === l.who && x.when === l.when).length > 1));
});
test('nobody speaks over anybody else, whatever happens', () => { for (let seed = 1; seed < 6; seed++) { const s = stage([soul(1, 'co', 1, 1), soul(2, 'chu', 2, 1), soul(3, 'teen', -1, 1), soul(100, 'ong', -2, 3), soul(101, 'tu', -3, 3)], seed), f = facts(), r = rng(seed + 50); s.run(180, f, () => { if (r() < 0.01) s.T.event((['wave', 'dance', 'pet', 'wow'] as const)[Math.floor(r() * 4)]); }); assert.equal(s.most, 1); assert.ok(s.log.length > 8); } });
test('one greets, is greeted back, and says sorry only when the other has finished', () => { const s = stage([soul(1, 'chu', 1, 3)]); s.run(1, facts()); s.T.event('wave'); s.run(6, facts()); assert.deepEqual(s.log.slice(0, 2).map(l => l.when), ['me-hi', 'hi']); });
test('nothing is asked for before there is somebody to say it', () => { const asked = new Set<string>(), t = (people: Soul[]) => { asked.clear(); const T = new Talk({ souls: () => people, act() {} }, l => (asked.add(LINES[l].pack), false), rng(3)); for (let i = 0; i < 900; i++) T.update(DT, facts()); return [...asked].sort().join(); }; assert.equal(t([]), ''); assert.equal(t([soul(1, 'co', 1, 1)]), 'street'); assert.equal(t([soul(1, 'chi', 1, 1, { sells: 'fruit' })]), 'street,work'); assert.equal(t([soul(100, 'ong', 6, 6), soul(101, 'tu', 7, 6)]), 'tales'); });
test('running past, bumping, and a vehicle that comes too close', () => {
  let s = stage([soul(1, 'teen', 1.6, -10)]), f = facts({ speed: 5 }); s.run(4, f, dt => { f.z -= 5 * dt; }); assert.deepEqual(s.log.map(l => l.when), ['run'], 'somebody running past gets a friendly word, never a fright');
  s = stage([soul(1, 'trai', 0, -4)]); f = facts({ speed: 2 }); s.run(4, f, dt => { f.z = Math.max(-3.4, f.z - 2 * dt); }); assert.equal(s.log[0]?.when, 'bump'); assert.equal(s.log[1]?.when, 'me-sorry'); assert.equal(s.log[1]?.soul, PLAYER);
  s = stage([soul(1, 'teen', 1, -20)]); f = facts({ on: 'vario160', v: 10 }); s.run(3, f, dt => { f.z -= 10 * dt; }); assert.deepEqual(s.log.map(l => l.when), ['near']);
  s = stage([soul(1, 'teen', 6, -20)]); f = facts({ on: 'vario160', v: 10 }); s.run(3, f, dt => { f.z -= 10 * dt; }); assert.equal(s.log.filter(l => l.when === 'near').length, 0);
});
test('what is ridden is what they speak of', () => {
  for (const [id, when] of [['bicycle', 'bicycle'], ['vario160', 'scooter'], ['exciter155', 'sport'], ['huracan', 'supercar'], ['vios', 'car']] as const) { assert.equal(talkOf(id), when); const s = stage((['ong', 'co', 'teen', 'trai', 'be', 'tu', 'ba'] as const).map((w, i) => soul(i, w, 3 + i * 0.4, -30))), f = facts({ on: id, v: 8 }); s.run(3.6, f, dt => { f.z -= 8 * dt; }); f.v = 0; s.run(4, f); assert.ok(s.log.some(l => linesOn(when).some(x => x.when === l.when && x.who === l.who)), `${id}: ${s.log.map(l => l.when)}`); }
  const s = stage([soul(1, 'ong', 2, -30)]), f = facts({ on: 'tcr', v: 8 }); s.run(3.6, f, dt => { f.z -= 8 * dt; }); f.v = 0; s.run(4, f); assert.ok(!s.log.some(l => l.when === 'bicycle'), 'a racing bicycle is no Thống Nhất');
});
test('the taxi: calls, gets on, talks, minds the speed, says goodbye, always in one voice', () => {
  const s = stage([]), f = facts({ on: 'vario160' }), at = { x: 3, y: 1.5, z: -8 }; const go = (p: 'calls' | 'boards' | 'rides' | 'leaves', secs: number, v: number) => { f.v = v; s.run(secs, f, dt => s.T.taxi(dt, p, 'chi', at, v, false)); };
  go('calls', 5, 3); go('boards', 3, 0); go('rides', 20, 8); go('rides', 5, 15); go('leaves', 9, 0); assert.deepEqual(s.log.map(l => l.when), ['taxi-call', 'taxi-on', 'taxi-ride', 'taxi-fast', 'taxi-off', 'me-thanks']); assert.ok(s.log.slice(0, 5).every(l => l.who === 'chi' && l.soul === RIDER));
});
test('no recording yet, no word; and a screen open means no small talk', () => { const people = [soul(1, 'co', 1, 1)], T = new Talk({ souls: () => people, act() {} }, () => false); for (let i = 0; i < 3000; i++) T.update(DT, facts()); assert.equal(T.now.length, 0); const s = stage(people); s.run(60, facts({ hush: true })); assert.equal(s.log.length, 0); });
test('most people let one pass in peace', () => {
  let ran = 0, bumped = 0, hellos = 0; const N = 40; for (let seed = 1; seed <= N; seed++) {
    let s = stage([soul(1, 'teen', 1.6, -10)], seed), f = facts({ speed: 5 }); s.run(4, f, dt => { f.z -= 5 * dt; }); ran += +(s.log.length > 0);
    s = stage([soul(1, 'trai', 0, -4)], seed); f = facts({ speed: 2 }); s.run(3, f, dt => { f.z = Math.max(-3.4, f.z - 2 * dt); }); bumped += +(s.log[0]?.when === 'bump');
    s = stage(Array.from({ length: 12 }, (_, i) => soul(i, (['co', 'chu', 'ba', 'anh', 'chi', 'teen'] as const)[i % 6], i % 2 ? 1.5 : -1.5, -6 - i * 9)), seed); f = facts({ speed: 1.45 }); s.run(75, f, dt => { f.z -= 1.45 * dt; }); hellos += s.log.filter(l => l.when === 'hi').length;
  }
  console.log(`of ${N}: ${ran} call after a runner, ${bumped} speak when run into; past 12 people ${(hellos / N).toFixed(1)} greetings`); assert.ok(ran > N * 0.35 && ran < N * 0.85); assert.ok(bumped > N * 0.6 && bumped < N); assert.ok(hellos / N < 3 && hellos > 0);
});
test('talk hangs in the air at the market and the square, not on the pier', () => { const at = (x: number, z: number) => { const s = stage([]); s.run(0.1, facts({ x, z })); return s.T.crowd; }; assert.ok(at(41, -84) > 0.6); assert.ok(at(0, -90) > 0.4 && at(0, -90) < at(41, -84)); assert.equal(at(34, -203), 0); });
