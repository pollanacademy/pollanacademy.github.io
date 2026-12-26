import { SEA_Y } from '../core/town.ts';
import { floorAt, heightAt } from '../core/ground.ts';

/** How deep anybody goes into the sea, a lake or a river who does not swim: to the thighs. */
const DEEP = 0.75;
/** Turns whoever walks or drives into deep water back towards the land. */
export function ashore(p: { x: number; z: number }, deep = DEEP): boolean {
  const h = heightAt(p.x, p.z), low = SEA_Y - deep; if (h > low || floorAt(p.x, p.z) > low) return false;
  const e = 0.6; let gx = heightAt(p.x + e, p.z) - heightAt(p.x - e, p.z), gz = heightAt(p.x, p.z + e) - heightAt(p.x, p.z - e), l = Math.hypot(gx, gz) / (2 * e);
  if (l < 1e-3) { gx = -p.x; gz = -p.z; l = 1; } // flat sea floor: anywhere is land that way
  const step = Math.min(0.35, (low - h) / l + 0.02), g = Math.hypot(gx, gz) || 1;
  p.x += gx / g * step; p.z += gz / g * step; return true;
}
