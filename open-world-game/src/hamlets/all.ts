/** The places of this folder that are finished. No graphics start here, so that src/life/scenes.ts can ask who is there. */
import { P as LANTERN, LANE } from './lantern.ts';
import { P as WORKS } from './factory.ts';
import { P as FARM } from './farm.ts';
import { P as SCOUTS } from './scouts.ts';
import { P as SNOW, STREET } from './snowflake.ts';
import type { Group, Plot } from './lay.ts';

/** `mouths`: where a way of ours meets a road, u, v and half its width. */
export const ALL: readonly { ids: string[]; plot: Plot; mouths: [number, number, number][] }[] = [
  { ids: ['lantern'], plot: LANTERN, mouths: [[-114, LANE.v, 5]] }, { ids: ['snowflake'], plot: SNOW, mouths: [[STREET.u, STREET.v0 - 1, 4]] },
  { ids: ['works', 'factory'], plot: WORKS, mouths: [[118.8, 0, 5.5]] },
  { ids: ['farm'], plot: FARM, mouths: [[0, -36, 4]] },
  { ids: ['scouts'], plot: SCOUTS, mouths: [[-3.4, 0, 3]] },
];
export const HAMLETS: readonly Group[] = ALL.flatMap(p => p.plot.groups);
