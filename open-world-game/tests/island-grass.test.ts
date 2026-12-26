import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { ISLAND } from '../src/core/config.ts';
import type { Ctx } from '../src/core/types.ts';
import { Grass } from '../src/island/grass.ts';
import { claim } from '../src/island/squares.ts';

ISLAND.on = true;
test('the grass list has no gaps and every tuft stands in its own patch, wherever the player walks', () => {
  claim({ x: -600, z: 420, hx: 60, hz: 60 });
  const g = new Grass({ quality: { id: 'low' }, uniforms: {} } as unknown as Ctx), eye = new THREE.Vector3(-600, 6, 240), at = g.mesh.geometry.getAttribute('iAt') as THREE.InstancedBufferAttribute;
  const count = () => (g.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount; let most = 0;
  for (let s = 0; s < 90; s++) {
    eye.z += 2; for (let i = 0; i < 400 && !g.update(eye, 50); i++); const spots = new Set<string>(); let full = 0;
    for (let i = 0; i < count(); i++) { const [x, z, h] = [at.getX(i), at.getZ(i), at.getW(i)]; if (!h) continue; full++; spots.add(`${x},${z}`); assert.ok(Math.hypot(x - eye.x, z - eye.z) < 15 + 24, 'left behind'); }
    assert.equal(spots.size, full, 'a tuft twice'); most = Math.max(most, full); if (count()) assert.ok(full > count() * 0.55, 'too much air in the list');
  }
  assert.ok(most > 500); assert.equal(count(), 0, 'nothing on claimed ground'); assert.equal(g.mesh.visible, false); g.dispose();
});
