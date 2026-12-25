import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { Game } from '../src/core/game.ts';

test('sounds come from the side they are on', () => {
  const camera = new THREE.PerspectiveCamera(), at = (Game.prototype as unknown as { toView(this: unknown, x: number, z: number): [number, number] }).toView;
  for (const yaw of [0, 0.7, -2.1, 3]) {
    camera.rotation.set(-0.2, yaw, 0, 'YXZ'); camera.updateMatrixWorld(true); const ahead = [-Math.sin(yaw) * 9, -Math.cos(yaw) * 9], right = [Math.cos(yaw) * 4, -Math.sin(yaw) * 4];
    const [dx, dz] = at.call({ ctx: { camera } }, ahead[0] + right[0], ahead[1] + right[1]); assert.ok(Math.abs(dx - 4) < 1e-6 && Math.abs(dz - 9) < 1e-6, `${dx} ${dz}`);
  }
});
