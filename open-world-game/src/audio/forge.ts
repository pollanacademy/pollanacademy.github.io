/** All sounds that are computed, by name. The page asks a second thread for them, so making one never holds up a picture; where there is none it makes them itself. */
import { ENGINES, engineLoop, feltNote, pinkLoop, pluckNote, room, shredLoop, step, waterLoop, wavesLoop, type Pcm } from './dsp.ts';
import { gritLoop, motorLoop, MOTORS, pop, squealLoop, type MotorId } from './motor.ts';
import type { ToolId } from '../core/config.ts';
import type { Surface } from '../core/types.ts';

const MAKE = {
  pink: () => pinkLoop(7, 3), room: () => room(), shred: () => shredLoop(), water: () => waterLoop(), waves: () => wavesLoop(), grit: () => gritLoop(), squeal: () => squealLoop(),
  engine: (t: ToolId, hard: boolean, seed: number) => engineLoop(ENGINES[t], hard, seed), step: (s: Surface, i: number) => step(s, i), felt: (m: number) => feltNote(m), pluck: (m: number) => pluckNote(m), pop: (i: number) => pop(i),
};
type Makers = typeof MAKE;
export type Order = { [K in keyof Makers]: [K, ...Parameters<Makers[K]>] }[keyof Makers] | ['motor', MotorId, number];
/** Yields where the page may take a breath. */
export function* forge(o: Order): Generator<void, Pcm> {
  if (o[0] === 'motor') return yield* motorLoop(MOTORS[o[1]], o[2], 31 + o[2]);
  const [name, ...a] = o; return (MAKE[name] as (...a: unknown[]) => Pcm)(...a);
}

// as the second thread: one order in, one sound out
if (typeof document === 'undefined' && typeof self !== 'undefined' && typeof postMessage === 'function') self.onmessage = (e: MessageEvent<{ k: string; o: Order }>) => {
  const g = forge(e.data.o); let r = g.next(); while (!r.done) r = g.next();
  (self as unknown as Worker).postMessage({ k: e.data.k, p: r.value }, [...new Set(r.value.ch.map(c => c.buffer as ArrayBuffer))]);
};
