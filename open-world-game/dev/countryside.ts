// node dev/countryside.ts: works out src/island/country/data.ts again after a change of the land, the roads or the rules in lay.ts
import { writeFileSync } from 'node:fs';
import { ISLAND } from '../src/core/config.ts';
import { layFarms, layThings } from '../src/island/country/lay.ts';
import { rowOf } from '../src/island/country/place.ts';

ISLAND.on = true; const f = layFarms(), t = layThings(f), text = (l: number[][]) => `[\n${l.map(r => `  [${r.join(', ')}],`).join('\n')}\n]`;
writeFileSync(new URL('../src/island/country/data.ts', import.meta.url), `/** Written by dev/countryside.ts: kind, x, y, z, rot, seed. */\nexport const FARMS: readonly (readonly number[])[] = ${text(f.map(rowOf))};\nexport const THINGS: readonly (readonly number[])[] = ${text(t.map(rowOf))};\n`);
const n: Record<string, number> = {}; for (const o of [...f, ...t]) n[o.kind] = (n[o.kind] ?? 0) + 1; console.log(n);
