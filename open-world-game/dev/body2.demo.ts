// Only for pictures: puts the new people into the running game. Built in by the scratch config, never part of the game.
import { Human2, TRY, type Look2 } from '../src/people/body2/human2.ts';
import { people } from '../src/people/body2/data.ts';
import { Human } from '../src/people/human.ts';
import { DEFAULT_LOOK } from '../src/people/look.ts';
import { BUILD } from '../src/vehicles/catalog.ts';
import { Model, shape } from '../src/vehicles/model.ts';
import file from '../src/people/body2/people.bin?url';
Object.assign(window, { __body2: {
  make: async (fig: 'a' | 'b', level: number, seed: number, look?: Partial<Look2>) => new Human2(await people(file), { ...TRY[fig], ...look }, level, seed),
  old: (look: object, detail: number) => new Human({ ...DEFAULT_LOOK, ...look }, detail),
  bike: (id: string) => { const b = (BUILD as unknown as Record<string, import('../src/vehicles/types.ts').Build>)[id], m = b.make(0.6), M = new Model(shape(m), b.wheels, b.radius, true); M.pose(0.25, 0, 0); return M; }, ids: Object.keys(BUILD),
} });
