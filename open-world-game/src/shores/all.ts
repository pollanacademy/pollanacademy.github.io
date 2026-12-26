/** The places of this folder. No graphics start here, so that src/life/scenes.ts can ask who is there. */
import { P as HARBOUR, ROAD } from './harbour.ts';
import { LANE, P as DUNE } from './redDune.ts';
import { P as LIGHT, ROAD as BEND } from './light.ts';
import type { Group } from '../hamlets/lay.ts';
import type { Shore } from './lay.ts';

/** `mouths`: where a way of ours meets a road, u, v and half its width. */
export const ALL: readonly { plot: Shore; mouths: [number, number, number][] }[] = [{ plot: HARBOUR, mouths: [[ROAD[0], ROAD[1], 5]] }, { plot: DUNE, mouths: [[LANE.u, LANE.v, 4.5]] }, { plot: LIGHT, mouths: [[BEND[0], BEND[1], 2.6]] }];
export const SHORES: readonly Group[] = ALL.flatMap(p => p.plot.groups);
