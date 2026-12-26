import { GARDEN, ISLAND } from '../core/config.ts';
import { COTTAGE, PROPS, STATIONS } from '../core/layout.ts';
import type { Collider } from '../core/collide.ts';
import { shadeColliders } from '../town/shade.ts';
import { squareColliders } from '../town/square.ts';

export type { Collider };
/** Buildings, stations and solid props. Tree trunks, fences, gates and the pond belong to core. */
/** On the island the ground of the hidden garden is bare: its things are not drawn, so nobody may bump into them. */
const BARE = ISLAND.on && !GARDEN;
export const COLLIDERS: Collider[] = BARE ? [...shadeColliders(), ...squareColliders()] : [
  { t: 'b', x: COTTAGE.x, z: COTTAGE.z, hx: COTTAGE.w / 2, hz: COTTAGE.d / 2, rot: 0 },
  // reaches back to the fence: the strip behind the stall was just wide enough to get wedged in
  { t: 'b', x: STATIONS.sell.x, z: STATIONS.sell.z + 0.4, hx: STATIONS.sell.w / 2, hz: STATIONS.sell.d / 2 + 0.4, rot: 0 },
  ...shadeColliders(), ...squareColliders(),
  { t: 'b', x: STATIONS.shop.x, z: STATIONS.shop.z, hx: STATIONS.shop.w / 2 - 0.05, hz: STATIONS.shop.d / 2, rot: 0 },
];
if (!BARE) for (const p of PROPS) {
  if (p.r <= 0) continue;
  if (p.kind === 'bench') COLLIDERS.push({ t: 'b', x: p.x, z: p.z, hx: 0.78, hz: 0.32, rot: p.rot });
  else if (p.kind === 'log') COLLIDERS.push({ t: 'b', x: p.x, z: p.z, hx: 1.08, hz: 0.26, rot: p.rot });
  else if (p.kind === 'rowboat') COLLIDERS.push({ t: 'b', x: p.x, z: p.z, hx: 0.58, hz: 1.4, rot: p.rot });
  else if (p.kind === 'gazebo') COLLIDERS.push({ t: 'c', x: p.x, z: p.z, r: 2.6 });
  else COLLIDERS.push({ t: 'c', x: p.x, z: p.z, r: p.r * 0.92 });
}
