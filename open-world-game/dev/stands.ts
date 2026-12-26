// Writes src/life/stands.ts from the old quarter, the school street and the farms: node dev/stands.ts
import { writeFileSync } from 'node:fs';
import { squeeze } from '../src/city/squeeze.ts';
import { farmBike } from '../src/island/country/farm.ts';
import { farms } from '../src/island/country/place.ts';
import { schoolBikes } from '../src/town/academy.ts';
import { quarterBikes } from '../src/town/oldquarter.ts';

export const stands = () => squeeze([...schoolBikes().map(b => ({ ...b, pedal: true })), ...quarterBikes, ...farms.map(farmBike)].map(b => [b.x, b.z, b.rot, b.pedal ? 2 : 0]));
if (process.argv[1]?.endsWith('stands.ts')) writeFileSync(new URL('../src/life/stands.ts', import.meta.url), `/** Written by dev/stands.ts, do not change by hand. Bikes left at the school, in the old quarter and on the farms: x, z, turn, 2 for a bicycle. */\nexport const STANDS = '${stands()}';\n`);
