import { SOLID } from './solid.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { STATS, TOOL_SHAPE } from '../src/core/config.ts';
import { Collision } from '../src/core/collide.ts';
import { CELL, CutMask, MASK_W } from '../src/core/cutmask.ts';
import { AREAS, WORLD } from '../src/core/layout.ts';

test('every area can be mown well past the finish line with the first tool', () => {
  const m = new CutMask(), col = new Collision(SOLID), { reach } = TOOL_SHAPE.trimmer, half = STATS.width[0] / 2;
  for (const a of AREAS) if (a.gate) col.openGate(a.id);
  let worst = 1;
  for (const a of AREAS) {
    const free: boolean[][] = [], r = a.rect, G = 0.25;
    for (let z = r.z0; z < r.z1; z += G) { const row: boolean[] = []; for (let x = r.x0; x < r.x1; x += G) { const p = { x, z }; col.resolve(p, 0.33); row.push(Math.hypot(p.x - x, p.z - z) < 0.01); } free.push(row); }
    let all = 0, ok = 0;
    for (let z = r.z0 + CELL / 2; z < r.z1; z += CELL * 2) for (let x = r.x0 + CELL / 2; x < r.x1; x += CELL * 2) {
      const k = Math.floor((z - WORLD.z0) / CELL) * MASK_W + Math.floor((x - WORLD.x0) / CELL), g = m.data[k * 2 + 1];
      if (!g) continue;
      all += g;
      hit: for (let i = 0; i < 48; i++) for (const d of [reach, reach + half * 0.7]) {
        const px = x + Math.cos((i / 48) * 6.2832) * d, pz = z + Math.sin((i / 48) * 6.2832) * d;
        if (free[Math.round((pz - r.z0) / G)]?.[Math.round((px - r.x0) / G)]) { ok += g; break hit; }
      }
    }
    console.log(a.id, 'reachable', (100 * ok / all).toFixed(1) + '%'); worst = Math.min(worst, ok / all);
  }
  assert.ok(worst > 0.98, String(worst));
});
