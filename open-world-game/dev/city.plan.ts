// Writes src/city/lots.ts from src/city/layout.ts: node dev/city.plan.ts
import { writeFileSync } from 'node:fs';
import { FOOT, type CityKind } from '../src/city/blocks.ts';
import { plan } from '../src/city/layout.ts';
import { furnish } from '../src/city/furnish.ts';
import { squeeze } from '../src/city/squeeze.ts';
const { lots, houses } = plan(), kinds = Object.keys(FOOT) as CityKind[];
writeFileSync(new URL('../src/city/lots.ts', import.meta.url), `/** Written by dev/city.plan.ts, do not change by hand. Big buildings: x, z, turn, kind; town houses: x, z, turn, width; parked motorbikes: x, z, turn, 1 with the box of the delivery service. */\nexport const KINDS = ${JSON.stringify(kinds)} as const;\nexport const BIG = '${squeeze(lots.map(l => [l.x, l.z, l.rot, kinds.indexOf(l.kind)]))}';\nexport const SMALL = '${squeeze(houses.map(h => [h.x, h.z, h.rot, h.w * 10]))}';\nexport const BIKES = '${squeeze(furnish(lots).bikes.map(b => [b.x, b.z, b.rot, b.box ? 1 : 0]))}';\n`);
console.log(lots.length, 'buildings,', houses.length, 'houses');
