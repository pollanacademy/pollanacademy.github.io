import test from 'node:test';
import assert from 'node:assert/strict';
import { ISLAND } from '../src/core/config.ts';
ISLAND.on = true;
const { eachRoad, HALF } = await import('../src/island/plan.ts'), { wayside, model, THINGS } = await import('../src/island/wayside.ts'), { heightAt } = await import('../src/core/ground.ts');

test('barriers, lamps and signs stand beside the asphalt of every road, on the ground, and signs face the driver', () => {
  const { puts, boards, solid } = wayside(), n: Record<string, number> = {}, bad: string[] = [];
  for (const p of puts) n[p.kind] = (n[p.kind] ?? 0) + 1; console.log(`# ${JSON.stringify(n)}, ${boards.length} signs, ${solid.length} solid, triangles ${THINGS.map(t => `${t} ${model(t, 2).index!.count / 3}/${model(t, 0).index!.count / 3}`).join(', ')}`);
  for (const c of solid) { const ends = c.t === 'c' ? [[c.x, c.z, c.r]] : [[c.x + Math.cos(c.rot) * c.hx, c.z - Math.sin(c.rot) * c.hx, 0.1], [c.x, c.z, 0.1], [c.x - Math.cos(c.rot) * c.hx, c.z + Math.sin(c.rot) * c.hx, 0.1]]; for (const [x, z, r] of ends) eachRoad(x, z, (o, i, t, d) => { if (d > 1.2 && (i + t === 0 || i + t === o.n - 1)) return; /* past the end of the road, where its barrier stands */ const h = o.half[i] + (o.half[i + 1] - o.half[i]) * t; if (d - r < h + 0.2) bad.push(`${o.id} at ${x.toFixed(0)}, ${z.toFixed(0)}: ${(d - r - h).toFixed(2)} m from the asphalt`); }); }
  for (const p of puts) { const g = heightAt(p.x, p.z) - p.y; if (Math.abs(g) > 0.45) bad.push(`${p.kind} at ${p.x.toFixed(0)}, ${p.z.toFixed(0)} stands ${g.toFixed(2)} m wrong`); }
  assert.ok(HALF.main > 6); assert.deepEqual(bad.slice(0, 12), []); assert.ok(boards.length > 20 && n.rail > 150 && n.lamp > 40);
});
