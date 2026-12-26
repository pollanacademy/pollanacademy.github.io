/** Which places of the coast are finished. The others show only with ?island=beach and the like; until then the coast there is natural. No graphics. */
import { ISLAND } from '../core/config.ts';

export type Coast = 'beach' | 'fishing' | 'redDune' | 'airport';
const DONE: readonly Coast[] = [];
export const open = (id: Coast): boolean => DONE.includes(id) || ISLAND.parts.includes(id);
