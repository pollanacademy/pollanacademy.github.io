/** Which vehicle sounds like what. */
import { groupOf, VEHICLES } from '../vehicles/garage.ts';
import type { VehicleId } from '../vehicles/types.ts';
import type { MotorId } from './motor.ts';

export type Starter = /** the generator turns the crank, almost silent */ 'quiet' | /** small motor and gears */ 'geared' | 'car' | 'none';
export interface Voice {
  motor: MotorId;
  /** Level at the limiter, and what is left of it at idle and with the gas closed. */
  gain: number; idle: number; over: number;
  /** Intake closed and open. Exhaust tone in Hz closed and wide open, and how hard it is driven. */
  air: [number, number]; dull: number; bright: number; drive: number;
  /** Gears and chain: Hz per m/s, level. */ whine: [number, number];
  roll: number; wind: number; squeal: number; /** pitch of the squeal */ rubber: number; brake: number; crackle: number;
  starter: Starter; /** seconds the starter turns */ catch: number; flare: number;
  /** Hz and level of each horn, or a bicycle bell. */ horn: [number, number][] | 'bell';
  /** Level beside the road when somebody else drives it. */ pass: number;
  /** Motorbikes that change gear. */ gears?: number;
  /** Whistle in Hz at full pressure, and level. */ turbo?: [number, number];
}
const bike: Voice = { motor: 'single125', gain: 0.36, idle: 0.92, over: 0.72, air: [0.4, 0.66], dull: 2400, bright: 4600, drive: 0.55, whine: [31, 0.030], roll: 0.55, wind: 1.15, squeal: 0.55, rubber: 1.12, brake: 0.03, crackle: 0, starter: 'quiet', catch: 0.42, flare: 0.16, horn: [[455, 1]], pass: 0.62 };
const car: Voice = { motor: 'four', gain: 0.28, idle: 0.74, over: 0.6, air: [0.3, 0.5], dull: 2400, bright: 4200, drive: 0.6, whine: [12.5, 0.008], roll: 0.58, wind: 0.5, squeal: 0.9, rubber: 0.96, brake: 0.012, crackle: 0, starter: 'car', catch: 0.7, flare: 0.16, horn: [[400, 0.8], [495, 0.7]], pass: 0.7 };
const supercar: Voice = { ...car, motor: 'huracan', over: 0.55, air: [0.3, 0.55], dull: 3000, bright: 6000, drive: 0.95, whine: [12.5, 0.012], wind: 0.55, squeal: 1, rubber: 0.9, crackle: 1, catch: 0.78, flare: 0.3, horn: [[415, 0.8], [523, 0.7]] };
const scooter110: Voice = { ...bike, motor: 'single110', horn: [[480, 1]] }, chain: Voice = { ...bike, motor: 'underbone110', whine: [38, 0.018], starter: 'geared', catch: 0.5, gears: 4, horn: [[440, 1]] };
const sport: Voice = { ...bike, motor: 'sport155', over: 0.62, dull: 2800, bright: 5600, drive: 0.75, whine: [34, 0.016], starter: 'geared', catch: 0.5, flare: 0.2, gears: 6, horn: [[430, 1]] };
const diesel: Voice = { ...car, motor: 'diesel', over: 0.7, air: [0.5, 0.6], dull: 2800, bright: 4000, roll: 0.7, wind: 0.65, squeal: 0.8, rubber: 0.86, catch: 0.85, horn: [[370, 0.8], [460, 0.7]], turbo: [6200, 0.004] };

const pedals: Voice = { ...bike, motor: 'ratchet', gain: 0.10, air: [0, 0], whine: [0, 0], roll: 0.4, wind: 0.8, squeal: 0.25, rubber: 1.3, brake: 0.05, starter: 'none', catch: 0, flare: 0, horn: 'bell', pass: 0.8 };

/** Ids are plain text here, so a voice may be ready before its vehicle is. */
const VOICES: Record<string, Voice> = {
  vision110: scooter110, janus: { ...scooter110, horn: [[500, 1]] },
  wavealpha110: chain, sirius: { ...chain, horn: [[460, 1]] },
  lead125: bike, grande: { ...bike, dull: 2100, bright: 3900, horn: [[490, 1]] }, vario125: { ...bike, horn: [[466, 1]] },
  vario160: { ...bike, motor: 'vario160', horn: [[466, 1]] }, airblade160: { ...bike, motor: 'vario160', bright: 4900 }, sh160i: { ...bike, motor: 'vario160', dull: 1900, bright: 3300, drive: 0.42, air: [0.3, 0.5], horn: [[430, 1]], pass: 0.44 },
  exciter155: sport, winnerr: { ...sport, bright: 5200, drive: 0.7, horn: [[450, 1]] },
  huracan: supercar,
  gt3: { ...supercar, motor: 'flatsix', bright: 6400, drive: 0.85, crackle: 0.6, horn: [[405, 0.8], [510, 0.7]] },
  ferrari488: { ...supercar, motor: 'flatplane', dull: 2800, bright: 5200, crackle: 0.9, turbo: [7000, 0.006], horn: [[420, 0.8], [530, 0.7]] },
  jesko: { ...supercar, motor: 'flatplaneBig', bright: 5600, drive: 1.05, crackle: 1, turbo: [7600, 0.010], horn: [[400, 0.8], [500, 0.7]] },
  vios: car, fortuner: diesel, ranger: { ...diesel, horn: [[355, 0.8], [440, 0.7]] },
  sclass: { ...car, motor: 'six', gain: 0.24, dull: 1700, bright: 2900, drive: 0.4, air: [0.22, 0.4], whine: [12.5, 0.003], roll: 0.4, wind: 0.35, squeal: 0.7, flare: 0.12, horn: [[345, 0.8], [435, 0.7]], pass: 0.42 },
  bicycle: pedals, m133: { ...pedals, gain: 0.05, whine: [58, 0.011], horn: [[620, 0.7]] },
};
export const VOICED = Object.keys(VOICES);
/** Anything new sounds like an ordinary one of its kind until it gets a voice. */
export const voiceOf = (id: VehicleId): Voice => Object.hasOwn(VOICES, id) ? VOICES[id] : !VEHICLES[id] ? bike : groupOf(id) === 'bicycle' ? VOICES.bicycle : VEHICLES[id].kind === 'car' ? car : bike;
/** Clicks of the hub in a minute of cranks, for each m/s: 28 inch wheel, 18 teeth. */
export const HUB = 120 * 18 / 2.1;

/** Revs of a bike with gears, 0..1, from how fast it goes. `calm` riders change up early. */
export class Gearbox {
  gear = 1; private rpm = 0;
  step(dt: number, v: number, gas: number, top: number, gears: number, calm = 1): number {
    const lo = gears > 4 ? 0.25 : 0.34, at = (n: number) => top * lo * (1.04 / lo) ** ((n - 1) / (gears - 1));
    if (this.gear < gears && v > at(this.gear) * (0.60 + 0.34 * gas) * calm) this.gear++; else if (this.gear > 1 && v < at(this.gear - 1) * (0.38 + 0.26 * gas) * calm) this.gear--;
    return this.rpm += (clamp(Math.max(v / at(this.gear), v < 2 ? 0.24 * gas : 0)) - this.rpm) * (1 - Math.exp(-dt * 14));
  }
}
export const clamp = (x: number) => Math.min(1, Math.max(0, x)), lerp = (a: number, b: number, u: number) => a + (b - a) * u;
