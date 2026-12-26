import test from 'node:test';
import assert from 'node:assert/strict';
import { ISLAND } from '../src/core/config.ts';
import { Kit } from '../src/world/kit.ts';
import { Signs } from '../src/town/signs.ts';
import { Town } from '../src/town/index.ts';

const v = { value: 0 } as never, ctx = (id: string) => ({ quality: { id }, uniforms: { uTime: v, uWind: v, uPlayer: v } }) as never;
for (const on of [false, true]) test(`every sign of the town finds room, ${on ? 'with' : 'without'} the island`, () => {
  const was = ISLAND.on; ISLAND.on = on; try { for (const tier of [0, 1, 2]) { const p = new Town(ctx(['low', 'medium', 'high'][tier])).plan(tier); for (const j of p.jobs) j(); console.log(`tier ${tier}: ${p.sg.count} of ${p.sg.room} cells, ${p.sg.faces} faces`); assert.equal(p.sg.missed, 0); assert.ok(p.sg.count <= p.sg.room - 3, `${p.sg.count} cells`); } } finally { ISLAND.on = was; }
});
test('too many signs give plain boards, not an error', () => {
  const k = new Kit(() => 0, 1, 1); for (const pack of [false, true]) { const s = new Signs(1024, 1, pack); for (let i = 0; i < 90; i++) s.face(k, i % 2 ? 1 : 3, 0.4, 0, 0, 0, `n${i}`, '', { bg: '#fff', ink: '#000' }); assert.equal(s.faces, 90); assert.ok(s.missed > 0); assert.equal(s.count, 16); }
});
