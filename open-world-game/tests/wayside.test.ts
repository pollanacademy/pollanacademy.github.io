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
test('direction signs can be read from a moving bike, and no tree hides them', async () => {
  const { halves } = await import('../src/island/wayside.ts'), { growthAt } = await import('../src/island/woods.ts'); await import('../src/island/signplaces.ts'); let hidden = 0;
  for (const b of wayside().boards) {
    assert.ok(b.w >= 3.3 && b.h > 0.9); for (const l of b.lines) for (const t of halves(l.vi)) assert.ok(t.length < 16, t);
    const fx = Math.sin(b.ry), fz = Math.cos(b.ry); for (const m of [6, 14, 24]) { const x = b.x + fx * m - fz * m / 12, z = b.z + fz * m + fx * m / 12, f = growthAt(Math.floor(x / 64), Math.floor(z / 64)); for (let k = 0; k < f.length; k += 7) if (f[k + 5] < 9 && Math.hypot(f[k] - x, f[k + 2] - z) < 3) hidden++; }
  }
  assert.equal(hidden, 0);
});
