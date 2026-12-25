import type { AreaId } from './layout.ts';

export type UpgradeId = 'speed' | 'width' | 'storage' | 'efficiency';
export type ToolId = 'trimmer' | 'mower' | 'pro';

export const MAX_LEVEL = 30;
export const UPGRADE_IDS: UpgradeId[] = ['speed', 'width', 'storage', 'efficiency'];

/** Value at each level, 0..MAX_LEVEL. */
export const STATS = {
  /** Height fraction removed per second under the blade. Thick grass slows the player until this is upgraded. */
  speed: [1.0, 1.07, 1.15, 1.23, 1.32, 1.41, 1.52, 1.62, 1.74, 1.87, 2.0, 2.14, 2.3, 2.46, 2.64, 2.83, 3.03, 3.25, 3.48, 3.73, 4.0, 4.29, 4.59, 4.92, 5.28, 5.66, 6.06, 6.5, 6.96, 7.46, 8.0],
  /** Full cutting width in metres. */
  width: [0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 1.0, 1.05, 1.1, 1.15, 1.2, 1.25, 1.3, 1.35, 1.4, 1.45, 1.5, 1.55, 1.6, 1.65, 1.75, 1.85, 1.95, 2.05, 2.15, 2.3, 2.4],
  /** Bag size in units. */
  storage: [70, 79, 88, 99, 110, 120, 140, 160, 180, 200, 220, 250, 280, 310, 350, 390, 440, 490, 550, 620, 700, 780, 880, 980, 1100, 1200, 1400, 1600, 1700, 2000, 2200],
  /** Money multiplier: cleaner clippings sell for more. */
  efficiency: [1.0, 1.04, 1.08, 1.12, 1.16, 1.2, 1.25, 1.29, 1.34, 1.39, 1.44, 1.5, 1.55, 1.61, 1.67, 1.73, 1.8, 1.86, 1.93, 2.01, 2.08, 2.16, 2.24, 2.32, 2.41, 2.5, 2.59, 2.69, 2.79, 2.89, 3.0],
} as const satisfies Record<UpgradeId, readonly number[]>;

/** Price of going from level i to i+1. */
export const PRICES: Record<UpgradeId, number[]> = {
  speed: [50, 160, 270, 610, 870, 1200, 1800, 2700, 5000, 7700, 12000, 18000, 26000, 37000, 38001, 55000, 68000, 81000, 97000, 120000, 140000, 160000, 190000, 220000, 250000, 290000, 340000, 400000, 450000, 530000],
  width: [120, 260, 420, 930, 1300, 1900, 2700, 4000, 7500, 12000, 17000, 26000, 39000, 53000, 60000, 80000, 98000, 120000, 140000, 170000, 200000, 230000, 270000, 300000, 360000, 410000, 480000, 560000, 630000, 740000],
  storage: [80, 150, 360, 520, 720, 1100, 1500, 3100, 4800, 6800, 10000, 15000, 22000, 23001, 35000, 43000, 52000, 62000, 77000, 90000, 110000, 120000, 140000, 160000, 190000, 220000, 260000, 300000, 340000, 400000],
  efficiency: [180, 330, 750, 1100, 1400, 2300, 3100, 6300, 9500, 14000, 21000, 31000, 46000, 48001, 70000, 86000, 100000, 120000, 150000, 180000, 210000, 240000, 280000, 320000, 370000, 440000, 510000, 570000, 680000, 770000],
};

/** Each time a finished area is grown back its grass comes up lusher and is worth more, up to this many times. */
export const LUSH_MAX = 9;
export const lushValue = (rounds: number) => 1 + 0.15 * Math.min(LUSH_MAX, rounds);

/** The machine in the player's hands follows the width upgrade. */
export function toolForWidth(level: number): ToolId { return level < 9 ? 'trimmer' : level < 19 ? 'mower' : 'pro'; }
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
