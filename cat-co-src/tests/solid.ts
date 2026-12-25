import type { Collider } from '../src/core/collide.ts';
import { COLLIDERS } from '../src/world/colliders.ts';
import { townColliders } from '../src/core/town.ts';
import { BUSH_COLLIDERS } from '../src/env/bushes.ts';
/** Everything the real game puts in the player's way. */
export const SOLID: Collider[] = [...COLLIDERS, ...BUSH_COLLIDERS.map(b => ({ t: 'c' as const, ...b })), ...townColliders()];
