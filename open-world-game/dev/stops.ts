// node dev/stops.ts: works out src/island/stopdata.ts again after a change of the land, the roads, the farms or the rules in stopplan.ts
import { writeFileSync } from 'node:fs';
import { ISLAND } from '../src/core/config.ts';
import { layStops, rowOf } from '../src/island/stopplan.ts';

ISLAND.on = true; const l = layStops(); writeFileSync(new URL('../src/island/stopdata.ts', import.meta.url), `/** Written by dev/stops.ts: kind, x, y, z, rot. */\nexport const STOPS: readonly (readonly number[])[] = [\n${l.map(s => `  [${rowOf(s).join(', ')}],`).join('\n')}\n];\n`);
const n: Record<string, number> = {}; for (const s of l) n[s.kind] = (n[s.kind] ?? 0) + 1; console.log(n);
