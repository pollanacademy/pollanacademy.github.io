import test from 'node:test';
import assert from 'node:assert/strict';
import { ISLAND } from '../src/core/config.ts';
ISLAND.on = true;
const { floorAt, heightAt } = await import('../src/core/ground.ts'), { Collision } = await import('../src/core/collide.ts'), { Player } = await import('../src/core/player.ts'), S = await import('../src/core/swim.ts'), { INDOORS, SEA_Y, PIER } = await import('../src/core/town.ts');
const { newState, parseSave } = await import('../src/core/economy.ts');
const state = newState(), go = (p: InstanceType<typeof Player>, s: number, my = 1, fast = false, each?: () => void) => { for (let i = 0; i < s * 60; i++) { p.free = true; p.move(1 / 60, 0, my, fast, false, 0, state); p.turnBody(1 / 60, false); each?.(); } };
const swimmer = (x: number, z: number, yaw: number) => { const p = new Player(new Collision([])); p.swims = true; p.place(x, z, yaw); return p; };
const BEACHES: [string, number, number, number][] = [['town', 0, -162, 0], ['penguin', 1518, 200, -Math.PI / 2], ['hamlet', 20, 1552, Math.PI]];

test('one walks in, swims, never gets far out, and comes back on foot', () => {
  for (const [n, x, z, yaw] of BEACHES) {
    const p = swimmer(x, z, yaw); let in_ = 0, out = 0, jump = 0, y = p.pos.y; p.onWater = v => { if (v) in_++; else out++; }; const watch = () => { if (y < SEA_Y + 0.4) jump = Math.max(jump, Math.abs(p.pos.y - y)); y = p.pos.y; };
    go(p, 45, 1, false, watch); assert.ok(p.swim, n + ' swims'); assert.ok(Math.abs(p.pos.y - (SEA_Y - S.CHIN)) < 0.02, n); const d = S.depthAt(p.pos.x, p.pos.z), far = Math.hypot(p.pos.x - x, p.pos.z - z); assert.ok(d <= S.OUT + 0.1 && far < 60, `${n} ${d} ${far}`);
    p.yaw += Math.PI; for (let i = 0; i < 70 && floorAt(p.pos.x, p.pos.z) < SEA_Y + 0.5; i++) go(p, 1, 1, true, watch); assert.ok(!p.swim && floorAt(p.pos.x, p.pos.z) > SEA_Y, `${n} back on land`); assert.equal(in_, 1); assert.equal(out, 1); assert.ok(jump < 0.12, `${n} no leap ${jump}`);
  }
});
test('with hands full nobody goes in deeper than before', () => { const p = swimmer(0, -162, 0); p.swims = false; go(p, 20); assert.ok(!p.swim && S.depthAt(p.pos.x, p.pos.z) < 0.85); });
test('a dive goes to the floor and comes up again', () => {
  const p = swimmer(1518, 200, -Math.PI / 2); go(p, 32); p.dive = true; go(p, 5, 0); const under = p.pos.y; assert.ok(under < SEA_Y - S.CHIN - 0.5); assert.ok(under + 1.2 > heightAt(p.pos.x, p.pos.z) + 0.4, 'not in the sand'); assert.equal(S.swimming(p.pos.x, p.pos.y, p.pos.z), 'under'); p.dive = false; go(p, 5, 0); assert.ok(Math.abs(p.pos.y - (SEA_Y - S.CHIN)) < 0.05); assert.equal(S.swimming(p.pos.x, p.pos.y, p.pos.z), 'top'); assert.equal(S.swimming(1500, floorAt(1500, 200), 200), null);
});
test('nobody pops up onto the pier from below, and nobody is caught under it', () => { const p = swimmer(PIER.x - 8, -164, 0); go(p, 22); p.yaw = -Math.PI / 2; let top = -9; go(p, 25, 1, true, () => { top = Math.max(top, p.pos.y); }); assert.ok(top < SEA_Y - 1.0, `${top}`); assert.ok(p.pos.x > PIER.x + 3 || Math.abs(p.pos.x - PIER.x) > 1, `${p.pos.x}`); });
test('shells: enough of them on the reefs, rare ones rare, and none twice', () => {
  const b = new S.Beds(3); let n = 0; for (let x = 1530; x < 1560; x += 7) for (let z = 60; z < 330; z += 7) n += b.near(x, z, 3.5).length; assert.ok(n > 12, `${n}`);
  const count: Record<string, number> = {}; let all = 0; for (let r = 0; r < 60; r++) for (let j = 20; j < 45; j++) for (let i = 216; i < 224; i++) { const s = S.shellIn(i, j, r); if (s) { count[s.id] = (count[s.id] ?? 0) + 1; all++; } } assert.ok(count.pearl / all < 0.03 && count.pearl > 0 && count.cockle / all > 0.28, JSON.stringify(count)); const mean = S.SHELLS.reduce((a, s) => a + s.odds * s.pay, 0) / 1000; assert.ok(mean > 15 && mean < 32, `${mean}`); assert.equal(S.SHELLS.reduce((a, s) => a + s.odds, 0), 1000);
  const s = b.near(1540, 200, 25)[0]; assert.ok(b.take(s.x, s.z)); assert.ok(!b.near(s.x, s.z, 0.5).length); b.tick(S.Beds.AGAIN + 1); assert.equal(b.near(s.x, s.z, 0.5).length, 1);
});
test('what was picked up is kept, and nonsense is not', () => { const s = newState(); s.town.shells = { pearl: 2, cockle: 5, x: 9 } as never; const r = parseSave(JSON.stringify({ v: 1, s, mask: '', pos: [0, 0, 0] }))!; assert.deepEqual(r.s.town.shells, { cockle: 5, pearl: 2 }); assert.ok(INDOORS > 2000); });
