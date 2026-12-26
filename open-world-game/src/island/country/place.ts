/** What stands in the open country and where; worked out by lay.ts, kept in data.ts. */
import { FARMS, THINGS } from './data.ts';

/** Size of a farm: along the road, and back from it. */
export const YARD = { w: 25, d: 31 };
/** Grass bank round a yard: metres out, height. */
export const SKIRT: readonly (readonly [number, number])[] = [[0, 0.03], [0.5, -0.03], [1.2, -0.26], [2.2, -0.95], [2.9, -1.75]];
export type FarmKind = 'tile' | 'tin' | 'leaf' | 'tube' | 'shop';
/** `x`,`z` is the middle of the front line, which faces the road: (sin rot, cos rot). */
export interface Farm { x: number; y: number; z: number; rot: number; kind: FarmKind; seed: number; road: string }
export type ThingKind = 'bridge' | 'grazing' | 'standing' | 'stack' | 'sampan' | 'nipa' | 'ducks' | 'coconut' | 'mango' | 'pole' | 'lastPole' | 'slab';
export interface Thing { kind: ThingKind; x: number; y: number; z: number; rot: number; seed: number }
/** Spot in a yard, `u` to its right as seen from the house, `v` out towards the road. */
export const spot = (f: { x: number; z: number; rot: number }, u: number, v: number): [number, number] => { const s = Math.sin(f.rot), c = Math.cos(f.rot); return [f.x + u * c + v * s, f.z - u * s + v * c]; };
/** The other way round: metres to the right and out of a point. */
export const within = (f: { x: number; z: number; rot: number }, x: number, z: number): [number, number] => { const s = Math.sin(f.rot), c = Math.cos(f.rot), a = x - f.x, b = z - f.z; return [a * c - b * s, a * s + b * c]; };
export const middle = (f: Farm): [number, number] => spot(f, 0, -YARD.d / 2);

const KINDS: readonly FarmKind[] = ['tile', 'tin', 'leaf', 'tube', 'shop'], THING: readonly ThingKind[] = ['bridge', 'grazing', 'standing', 'stack', 'sampan', 'nipa', 'ducks', 'coconut', 'mango', 'pole', 'lastPole', 'slab'];
export const farms: readonly Farm[] = FARMS.map(([k, x, y, z, rot, seed]) => ({ kind: KINDS[k], x, y, z, rot, seed, road: '' }));
export const things: readonly Thing[] = THINGS.map(([k, x, y, z, rot, seed]) => ({ kind: THING[k], x, y, z, rot, seed }));
/** Rows as they stand in data.ts. */
export const rowOf = (o: Farm | Thing): number[] => [0, o.x, o.y, o.z, o.rot, o.seed].map((v, i) => (i === 0 ? ((KINDS as readonly string[]).includes(o.kind) ? KINDS.indexOf(o.kind as FarmKind) : THING.indexOf(o.kind as ThingKind)) : i === 5 ? v : +v.toFixed(i === 4 ? 3 : 2) + 0));
