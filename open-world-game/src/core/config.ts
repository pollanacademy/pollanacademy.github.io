import type { AreaId } from './layout.ts';

/**
 * The mowing gardens south of the town. Hidden for now: the grass game lives on its own in ../grass-cutting-game.
 * Set to true to build them again, with the lane, the mowing machines and the tool shop.
 */
export const GARDEN: boolean = false;

/**
 * Penguin Island all round the town (src/island): the world of the game. `?island=0` brings the small town of before back, to compare;
 * `?island=city` also shows parts that are still being built. The pages in dev/ have it only when the address says so.
 * Read `ISLAND.on` when it is needed, not once at the top of a file.
 */
const asked = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('island'), workshop = typeof location !== 'undefined' && !!location.pathname?.includes('/dev/');
export const ISLAND = { on: asked === null ? !workshop : asked !== '0', /** places that are finished, and those the address asks for */ parts: ['city', 'beach', 'fishing', 'market', ...(asked ?? '').split(',')], /** The game sets this: land and woods are built when it calls begin(), not while the world is loaded. */ later: false };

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
  speed: [50, 160, 270, 610, 870, 1200, 1800, 2700, 5000, 7700, 12000, 14000, 20000, 27000, 38000, 52000, 73000, 99000, 120000, 150000, 180000, 210000, 240000, 270000, 320000, 370000, 430000, 500000, 560000, 670000],
  width: [120, 260, 420, 930, 1300, 1900, 2700, 4000, 7500, 12000, 17000, 20000, 29000, 40000, 55000, 79000, 110000, 140000, 170000, 220000, 250000, 290000, 340000, 380000, 450000, 520000, 600000, 700000, 790000, 930000],
  storage: [80, 150, 360, 520, 720, 1100, 1500, 3100, 4800, 6800, 8600, 11000, 15000, 22000, 32000, 42000, 59000, 79000, 98000, 110000, 130000, 150000, 180000, 210000, 240000, 280000, 330000, 380000, 430000, 500000],
  efficiency: [180, 330, 750, 1100, 1400, 2300, 3100, 6300, 9500, 14000, 17000, 25000, 33000, 48000, 64000, 91000, 120000, 160000, 190000, 230000, 260000, 310000, 350000, 410000, 470000, 550000, 640000, 720000, 850000, 960000],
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

/** Real names, logos and lettering on the vehicles. Set to false to take all of them off at once. */
export const BADGES: boolean = true;
