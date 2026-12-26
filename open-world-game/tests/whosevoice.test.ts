import test from 'node:test';
import assert from 'node:assert/strict';
import { LINES } from '../src/audio/lines.ts';
import { EXTRAS } from '../src/life/scenes.ts';
import { SELLERS } from '../src/life/sellers.ts';
import { roleLook, townLook } from '../src/life/looks.ts';
import { voiceFor } from '../src/life/talk.ts';
import { OFFICERS } from '../src/police/words.ts';

const MEN = new Set(['ong', 'chu', 'anh', 'trai', 'tu', 'bo', 'nam']), WOMEN = new Set(['ba', 'co', 'chi', 'teen', 'be', 'nu']);
test('nobody speaks with the voice of the other sex', () => {
  const bad: string[] = [], see = (n: string, l: { build: string; age?: string }, v: string) => { if (!(l.build === 'a' ? MEN : WOMEN).has(v) || (l.age === 'child') !== (v === 'be' || v === 'bo')) bad.push(`${n} ${l.build} ${l.age} ${v}`); };
  EXTRAS.forEach((e, i) => { const l = roleLook(e.role, 30 + i); see(`${e.role} at ${e.x},${e.z}`, l, e.voice ?? voiceFor(l, i)); });
  for (const s of SELLERS) { const l = roleLook(s.role, 30 + s.n); see(`seller ${s.n}`, l, s.voice ?? voiceFor(l, s.n)); }
  for (let i = 0; i < 60; i++) see(`town ${i}`, townLook(i), voiceFor(townLook(i), i)); see('vendor', roleLook('vendor', 0), 'chi'); assert.deepEqual(bad, []);
});
test('a boy has as much to say as a girl', () => { for (const w of ['hi', 'bump', 'run', 'pet']) for (const who of ['be', 'bo']) assert.ok(LINES.some(l => l.who === who && l.when === w), `${who} ${w}`); });
test('all officers are men, and so are their names', () => { for (const o of OFFICERS) assert.ok(!/Thị|Ngân|Lan|Mai|Hương|Trang/.test(o.name), o.name); });
