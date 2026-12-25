/** Long-term progress: every job has its own level up to 50, and together they make the player's level. Rules only. */
import type { TownSave } from './jobs.ts';

export type Job = 'parcel' | 'taxi' | 'fish';
export const JOBS: readonly Job[] = ['parcel', 'taxi', 'fish'], TOP = 50;
/** Level n takes `pace * (n - 1)^2` jobs: the second comes at once, the fiftieth after some 50 to 120 hours of that job alone. */
const PACE: Record<Job, number> = { parcel: 3.6, taxi: 3, fish: 7.5 };
/** Jobs done until this level is reached. */
export const needFor = (job: Job, level: number) => Math.ceil(PACE[job] * (level - 1) ** 2);
export function levelFor(job: Job, done: number): number { let n = Math.min(TOP, 1 + Math.floor(Math.sqrt(Math.max(0, done) / PACE[job]))); while (n < TOP && done >= needFor(job, n + 1)) n++; while (n > 1 && done < needFor(job, n)) n--; return n; }
export const doneOf = (s: TownSave, job: Job): number => (job === 'parcel' ? s.runs : job === 'taxi' ? s.fares : Object.values(s.fish).reduce((a, b) => a + b, 0));
export const jobLevel = (s: TownSave, job: Job) => levelFor(job, doneOf(s, job));
/** Every step up pays 2 % more in that job. */
export const bonus = (level: number) => 1 + 0.02 * (level - 1);
/** 1 to begin with, 148 with every job at the top. Vehicles ask for it, so nobody gets everything from one job. */
export const playerLevel = (s: TownSave) => 1 + JOBS.reduce((a, j) => a + jobLevel(s, j) - 1, 0);
export const HIGHEST = 1 + JOBS.length * (TOP - 1);
