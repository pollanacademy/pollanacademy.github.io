/** Small things to do: three a day and a bigger one a week, picked by the player's own date. Rules only, no drawing. */
import { STARS, type TownSave } from './jobs.ts';
import { bonus, JOBS, playerLevel } from './levels.ts';
import { rng } from './noise.ts';

/** Everything the game can count. big: fish of a kilo and more; smiles: stars from passengers; walk and ride in metres, rest in seconds. */
export type Count = 'parcel' | 'quick' | 'tips' | 'fare' | 'smiles' | 'fish' | 'kilo' | 'big' | 'scad' | 'sardine' | 'mullet' | 'crab' | 'squid' | 'walk' | 'ride' | 'greet' | 'rest' | 'star';
type Kind = 'work' | 'sea' | 'town';
/** `day`: three sizes, from about two to eight minutes. `week`: for the big one, some two or three hours of that job. `needs`: a motorbike, or anything to ride. */
interface Task { kind: Kind; day: readonly [number, number, number]; week?: number; needs?: 'bike' | 'wheels' }
export const TASKS: Record<Count, Task> = {
  parcel: { kind: 'work', day: [4, 6, 8], week: 45 }, quick: { kind: 'work', day: [3, 4, 5], week: 25 }, tips: { kind: 'work', day: [80, 120, 160] },
  fare: { kind: 'work', day: [3, 4, 5], week: 25, needs: 'bike' }, smiles: { kind: 'work', day: [12, 16, 20], week: 110, needs: 'bike' },
  fish: { kind: 'sea', day: [10, 14, 18], week: 120 }, kilo: { kind: 'sea', day: [6, 8, 10], week: 70 }, big: { kind: 'sea', day: [2, 3, 4], week: 20 },
  scad: { kind: 'sea', day: [4, 5, 6] }, sardine: { kind: 'sea', day: [4, 5, 6] }, mullet: { kind: 'sea', day: [2, 3, 4] }, crab: { kind: 'sea', day: [1, 2, 3] }, squid: { kind: 'sea', day: [1, 2, 3] },
  walk: { kind: 'town', day: [600, 800, 1000] }, ride: { kind: 'town', day: [1500, 2500, 3500], week: 15000, needs: 'wheels' }, greet: { kind: 'town', day: [5, 8, 10], week: 60 }, rest: { kind: 'town', day: [45, 60, 90] }, star: { kind: 'town', day: [1, 1, 2] },
};
export const COUNTS = Object.keys(TASKS) as Count[];
export interface Mission { id: Count; /** 0 to 2 */ size: number; /** done so far */ n: number; /** reward collected */ got: boolean }
/** What was opened last, and every one ever opened: none is opened twice. */
export interface Dates { at: number; used: number[] }
export interface Gift { coins: number; stamps: number }
export interface MissionSave { days: Dates; weeks: Dates; day: Mission[]; week: Mission | null; /** 0 to CALM */ streak: number; /** the streak is reckoned up to this day */ upTo: number; /** finished but not collected before a new day came */ due: Gift }

/** Days in a row that count, and what each adds to the pay of the daily ones. A day off takes one step back, never all of them. */
export const CALM = 7, STEP = 0.05;
export const DAY_PAY = [110, 130, 150] as const, WEEK_PAY = 1400, DAY_STAMPS = 1, WEEK_STAMPS = 5;
const KEEP = 400;

/** Days since 1970 on the player's own calendar, and weeks beginning on Monday. */
export const dayOf = (d: Date) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
export const weekOf = (day: number) => Math.floor((day + 3) / 7);
export const newMissions = (): MissionSave => ({ days: { at: 0, used: [] }, weeks: { at: 0, used: [] }, day: [], week: null, streak: 0, upTo: 0, due: { coins: 0, stamps: 0 } });

/** What the player can do. */
export interface Able { bike: boolean; wheels: boolean; town: TownSave; /** left out: has it */ rod?: boolean; helmet?: boolean }
export const goalOf = (m: Mission, week = false): number => (week ? TASKS[m.id].week : TASKS[m.id].day[m.size]) ?? 1;
export const isDone = (m: Mission, week = false) => m.n >= goalOf(m, week);
/** Pay keeps step with the jobs: as much more as they pay on average. */
const worth = (t: TownSave, coins: number) => Math.round((coins * bonus(1 + (playerLevel(t) - 1) / JOBS.length)) / 5) * 5;
export const dayGift = (s: MissionSave, t: TownSave, m: Mission): Gift => ({ coins: worth(t, DAY_PAY[m.size] * (1 + STEP * s.streak)), stamps: DAY_STAMPS });
export const weekGift = (t: TownSave): Gift => ({ coins: worth(t, WEEK_PAY), stamps: WEEK_STAMPS });

/**
 * `new`: a date not seen before. `rest`: nothing opens, because the clock was turned back or this date has had its turn; the next new date is an ordinary one.
 * One step back is somebody travelling west, or a clock put right: what is open stays open.
 */
function turn(d: Dates, now: number): 'same' | 'new' | 'rest' {
  if (now === d.at || now === d.at - 1) return 'same'; const back = now < d.at, had = d.used.includes(now) || (d.used.length >= KEEP && now < d.used[0]);
  d.at = now; if (!had) d.used = [...d.used, now].sort((a, b) => a - b).slice(-KEEP); return back || had ? 'rest' : 'new';
}
const able = (id: Count, a: Able) => { const q = TASKS[id]; return !(q.needs === 'bike' && !a.bike) && !(q.needs === 'bike' && a.helmet === false) && !(q.kind === 'sea' && a.rod === false) && !(q.needs === 'wheels' && !a.wheels) && !(id === 'star' && STARS.length - a.town.stars.length < 2); };
const pick = <T>(l: readonly T[], r: () => number): T => l[Math.min(l.length - 1, Math.floor(r() * l.length))];
/** One of each kind, and nothing that was there the day before. Who has no rod gets something else in place of the fish. */
export function daily(day: number, a: Able, before: readonly Mission[] = []): Mission[] {
  const r = rng(day * 3 + 1); for (let i = 0; i < 3; i++) r();
  const got: Count[] = [];
  return (['work', a.rod === false ? 'town' : 'sea', 'town'] as const).map(k => { const all = COUNTS.filter(id => TASKS[id].kind === k && able(id, a) && !got.includes(id)), rest = all.filter(id => !before.some(m => m.id === id)); const q = { id: pick(rest.length ? rest : all, r), size: Math.min(2, Math.floor(r() * 3)), n: 0, got: false }; got.push(q.id); return q; });
}
export function weekly(week: number, a: Able, before: Mission | null = null): Mission { const r = rng(week * 3 + 2); for (let i = 0; i < 3; i++) r(); return { id: pick(COUNTS.filter(id => TASKS[id].week && able(id, a) && id !== before?.id), r), size: 0, n: 0, got: false }; }

/** Look at the calendar. Rewards nobody collected are put aside, so a new day never takes anything away. True if something changed. */
export function open(s: MissionSave, today: number, a: Able): boolean {
  const day = turn(s.days, today), week = turn(s.weeks, weekOf(today)), keep = (g: Gift) => { s.due.coins += g.coins; s.due.stamps += g.stamps; };
  if (day !== 'same') {
    for (const m of s.day) if (isDone(m) && !m.got) keep(dayGift(s, a.town, m));
    if (day === 'new') { s.streak = s.upTo ? Math.max(0, s.streak - Math.max(0, today - s.upTo - 1)) : 0; s.upTo = today - 1; s.day = daily(today, a, s.day); } else { s.upTo = today; s.day = []; }
  }
  if (week !== 'same') { if (s.week && isDone(s.week, true) && !s.week.got) keep(weekGift(a.town)); s.week = week === 'new' ? weekly(weekOf(today), a, s.week) : null; }
  return day !== 'same' || week !== 'same';
}
/** Something happened `n` times. Returns the missions it finished. */
export function count(s: MissionSave, id: Count, n = 1): { mission: Mission; week: boolean }[] {
  const out: { mission: Mission; week: boolean }[] = []; if (!(n > 0)) return out;
  for (const m of s.day) if (m.id === id && !isDone(m)) { m.n = Math.min(goalOf(m), m.n + n); if (isDone(m)) { out.push({ mission: m, week: false }); if (s.upTo < s.days.at) { s.upTo = s.days.at; s.streak = Math.min(CALM, s.streak + 1); } } }
  const w = s.week; if (w && w.id === id && !isDone(w, true)) { w.n = Math.min(goalOf(w, true), w.n + n); if (isDone(w, true)) out.push({ mission: w, week: true }); }
  return out;
}

const whole = (v: unknown, hi: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(0, Math.floor(v))) : 0);
/** Read saved missions defensively. A date that was opened stays opened, whatever else is damaged. */
export function parseMissions(v: unknown): MissionSave {
  const s = newMissions(); if (!v || typeof v !== 'object') return s; const o = v as Record<string, unknown>;
  const dates = (d: unknown): Dates => { const q = (d && typeof d === 'object' ? d : {}) as Record<string, unknown>, at = whole(q.at, 1e6), used = Array.isArray(q.used) ? (q.used as unknown[]).filter((n): n is number => Number.isInteger(n) && (n as number) > 0 && (n as number) <= 1e6) : []; return { at, used: [...new Set(at ? [...used, at] : used)].sort((a, b) => a - b).slice(-KEEP) }; };
  const mission = (m: unknown, week: boolean): Mission | null => { const q = m as Mission | null; if (!q || typeof q !== 'object' || typeof q.id !== 'string' || !Object.hasOwn(TASKS, q.id) || (week && !TASKS[q.id].week)) return null; const r: Mission = { id: q.id, size: week ? 0 : whole(q.size, 2), n: 0, got: false }, goal = goalOf(r, week); r.n = typeof q.n === 'number' && Number.isFinite(q.n) ? Math.min(goal, Math.max(0, q.n)) : 0; r.got = q.got === true && r.n >= goal; return r; };
  s.days = dates(o.days); s.weeks = dates(o.weeks);
  if (Array.isArray(o.day)) for (const m of o.day as unknown[]) { const q = mission(m, false); if (q && s.day.length < 3 && !s.day.some(x => x.id === q.id)) s.day.push(q); }
  s.week = mission(o.week, true); s.streak = whole(o.streak, CALM); s.upTo = whole(o.upTo, 1e6);
  const due = (o.due && typeof o.due === 'object' ? o.due : {}) as Record<string, unknown>; s.due = { coins: whole(due.coins, 1e5), stamps: whole(due.stamps, 1e3) }; return s;
}
