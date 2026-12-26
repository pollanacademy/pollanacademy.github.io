/**
 * What time it is in town. One day takes 48 real minutes: 34 of them light (5 to 19 o'clock), 14 dark, so an hour of the
 * night goes by quicker than one of the day. Hours are plain numbers, 18.5 is half past six in the evening.
 */
export const LIGHT = 34 * 60, DARK = 14 * 60, DAY = LIGHT + DARK, DAWN = 5, DUSK = 19;
/** A new player comes in the morning. */
export const MORNING = 7.5;
const LONG = DUSK - DAWN, SHORT = 24 - LONG, mod = (v: number, n: number) => ((v % n) + n) % n;

/** Hour of the day, 0 up to 24, so many real seconds after five in the morning. */
export function hourAt(seconds: number): number {
  const t = mod(seconds, DAY); return t < LIGHT ? DAWN + (t / LIGHT) * LONG : mod(DUSK + ((t - LIGHT) / DARK) * SHORT, 24);
}
/** The other way round: real seconds since five, 0 up to DAY. */
export function secondsAt(hour: number): number {
  const h = mod(hour - DAWN, 24); return h < LONG ? (h / LONG) * LIGHT : LIGHT + ((h - LONG) / SHORT) * DARK;
}
/** The same for everybody everywhere: worked out from the real clock, in milliseconds since 1970. */
export const sharedSeconds = (now: number): number => mod(now / 1000, DAY);
/** An hour from a save or an address, or null. */
export const readHour = (v: unknown): number | null => (typeof v === 'number' && isFinite(v) && v >= 0 && v <= 24 ? v % 24 : null);
/** `?hour=19` holds the time still. */
export function heldHour(search: string): number | null { const v = new URLSearchParams(search).get('hour'); return v === null || v.trim() === '' ? null : readHour(Number(v)); }
/** As the small clock shows it, in steps of ten minutes: 18:40. */
export function clockText(hour: number): string { const m = Math.floor(mod(hour, 24) * 6 + 1e-6) % 144; return `${Math.floor(m / 6)}:${m % 6}0`; }

/** How much quicker the clock runs while it catches up with the time of friends: the longest way takes 12 seconds. */
const CATCH = DAY / 12;
export class Clock {
  /** Real seconds since five o'clock. */ private t: number; readonly held: number | null;
  constructor(hour = MORNING, held: number | null = null) { this.t = secondsAt(hour); this.held = held; }
  get hour(): number { return this.held ?? hourAt(this.t); }
  get dark(): boolean { const h = this.hour; return h < DAWN || h >= DUSK; }
  set(hour: number): void { this.t = secondsAt(hour); }
  /** `now`: the real time while friends are in the same room, else null. */
  step(dt: number, now: number | null = null): void {
    if (now === null) { this.t = mod(this.t + dt, DAY); return; }
    const to = sharedSeconds(now), off = mod(to - this.t + DAY / 2, DAY) - DAY / 2, most = CATCH * dt;
    this.t = Math.abs(off) <= most ? to : mod(this.t + Math.sign(off) * most, DAY);
  }
}
