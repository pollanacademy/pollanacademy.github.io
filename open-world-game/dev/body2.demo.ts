// Only for pictures: puts the new people into the running game. Built in by the scratch config, never part of the game.
import { Human2, TRY, type Look2 } from '../src/people/body2/human2.ts';
import { people } from '../src/people/body2/data.ts';
import { BENCH, Human } from '../src/people/human.ts';
import { DEFAULT_LOOK } from '../src/people/look.ts';
import { BUILD } from '../src/vehicles/catalog.ts';
import { Model, shape } from '../src/vehicles/model.ts';
import { folkLook } from '../src/people/folk.ts';
import file from '../src/people/body2/people.bin?url';
Object.assign(window, { __body2: {
  make: async (fig: 'a' | 'b', level: number, seed: number, look?: Partial<Look2>) => new Human2(await people(file), { ...TRY[fig], ...look }, level, seed),
  real: async (small: boolean) => { void small; await Human.town(); },
  old: (look: object, detail: number) => new Human({ ...DEFAULT_LOOK, ...look }, detail),
  folk: (area: 'town', id: string, seed: number, detail: number, more?: object) => new Human({ ...folkLook(area, id, seed), ...more }, detail),
  ride: (id: string) => { const b = (BUILD as unknown as Record<string, import('../src/vehicles/types.ts').Build>)[id], m = b.make(0.6), M = new Model(shape(m), b.wheels, b.radius, true); M.pose(0.0, 0, 0); return { root: M.root, seat: { kind: b.wheels.length > 2 ? 'car' : 'bike', seat: b.seat, t: 1, steer: 0, axisAt: m.steer?.at ?? [0, 0.9, -0.4], axis: m.steer?.axis ?? [0, 0.9, 0.35], speed: 0 } }; }, BENCH,
  bike: (id: string) => { const b = (BUILD as unknown as Record<string, import('../src/vehicles/types.ts').Build>)[id], m = b.make(0.6), M = new Model(shape(m), b.wheels, b.radius, true); M.pose(0.25, 0, 0); return M; }, ids: Object.keys(BUILD),
} });
