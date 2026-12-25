import assert from 'node:assert/strict';
import test from 'node:test';
import { Collision } from '../src/core/collide.ts';
import { Player } from '../src/core/player.ts';
import { newState } from '../src/core/economy.ts';

const DT = 1 / 60;
/** Speed after three seconds, how long it takes to stop, and the steps per second. */
const go = (push: number, sprint: boolean) => {
  const p = new Player(new Collision([])), s = newState(); p.place(0, -118, Math.PI / 2); p.free = true; let steps = 0; p.onStep = () => steps++;
  for (let i = 0; i < 180; i++) { p.move(DT, 0, push, sprint, false, 0, s); p.turnBody(DT, false); } const v = p.speed; steps = 0; for (let i = 0; i < 180; i++) p.move(DT, 0, push, sprint, false, 0, s); const beat = steps / 3; let stop = 0; while (p.speed > 0.1 && stop < 5) { p.move(DT, 0, 0, false, false, 0, s); stop += DT; } return { v, beat, stop };
};
test('on foot in town: a walk is a walk, a run is a run, and one stops where one means to', () => {
  const walk = go(1, false), slow = go(0.4, false), run = go(1, true); console.log(walk, slow, run);
  assert.ok(walk.v > 1.7 && walk.v < 2.2); assert.ok(slow.v > 0.4 && slow.v < 1.5); assert.ok(run.v > 4.8 && run.v < 5.5);
  assert.ok(walk.beat > 1.8 && walk.beat < 2.7, `${walk.beat} steps a second`); assert.ok(run.beat > 2.4 && run.beat < 3.6, `${run.beat}`); assert.ok(walk.stop < 0.45 && run.stop < 0.9);
});
