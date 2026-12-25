import type { AreaId } from './layout.ts';

export type UpgradeId = 'speed' | 'width' | 'storage' | 'efficiency';
export type ToolId = 'trimmer' | 'mower' | 'pro';

export const MAX_LEVEL = 7;
export const UPGRADE_IDS: UpgradeId[] = ['speed', 'width', 'storage', 'efficiency'];

/** Value at each level, 0..MAX_LEVEL. */
export const STATS = {
  /** Height fraction removed per second under the blade. Low = tall grass needs a slow pass. */
  speed: [2.6, 3.5, 4.6, 6, 8, 10.5, 14, 20],
  /** Full cutting width in metres. */
  width: [0.75, 0.95, 1.15, 1.35, 1.6, 1.9, 2.25, 2.7],
  /** Bag size in units. */
  storage: [150, 230, 340, 500, 740, 1100, 1650, 2500],
  /** Money multiplier: cleaner clippings sell for more. */
  efficiency: [1, 1.15, 1.3, 1.5, 1.7, 1.95, 2.25, 2.6],
} as const satisfies Record<UpgradeId, readonly number[]>;

/** Price of going from level i to i+1. */
export const PRICES: Record<UpgradeId, number[]> = {
  speed: [60, 180, 500, 1400, 3800, 9000, 18000],
  width: [90, 280, 750, 2000, 5200, 12000, 24000],
  storage: [50, 160, 450, 1200, 3200, 7500, 15000],
  efficiency: [120, 380, 1000, 2700, 7000, 16000, 32000],
};

/** The machine in the player's hands follows the width upgrade. */
export function toolForWidth(level: number): ToolId { return level < 2 ? 'trimmer' : level < 5 ? 'mower' : 'pro'; }
/** Where the cutting bar sits: `reach` metres ahead of the player, far enough that the
 * cut is in view, and `depth` metres deep. */
export const TOOL_SHAPE: Record<ToolId, { reach: number; depth: number; walk: number }> = {
  trimmer: { reach: 1.85, depth: 0.55, walk: 3.0 },
  mower: { reach: 1.9, depth: 0.6, walk: 3.3 },
  pro: { reach: 2.05, depth: 0.75, walk: 3.7 },
};
/** An area counts as finished, and is shown as 100%, once this much is mown. Hunting the last tufts is no fun. */
export const CLEAR_AT = 0.93;
export const CLEAR_BONUS: Record<AreaId, number> = { garden: 150, orchard: 600, pond: 1800, estate: 5000 };
export const PLAYER = { eye: 1.66, radius: 0.32, walk: 3.6 };
