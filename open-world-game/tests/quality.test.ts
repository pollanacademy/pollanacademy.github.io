import test from 'node:test';
import assert from 'node:assert/strict';
import { choices, safeQuality } from '../src/core/quality.ts';

test('a phone never gets the settings of a computer', () => {
  assert.deepEqual(choices(true), ['low', 'medium']); assert.equal(choices(false).length, 4);
  for (const q of ['high', 'ultra'] as const) { assert.equal(safeQuality(q, true, false), 'auto'); assert.equal(safeQuality(q, false, false), q); assert.equal(safeQuality(q, false, true), q); }
  for (const q of ['auto', 'low', 'medium'] as const) assert.equal(safeQuality(q, true, false), q);
});
test('after a crash a phone starts on low', () => { for (const q of ['auto', 'low', 'medium', 'high', 'ultra'] as const) assert.equal(safeQuality(q, true, true), 'low'); });
