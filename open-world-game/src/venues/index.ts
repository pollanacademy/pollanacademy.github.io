/** Airport, stadium and race track of Penguin Island: each on its level ground of plan.ts. */
import { ISLAND } from '../core/config.ts';
import { claim, mouth } from '../island/squares.ts';
import { ROADS } from '../island/plan.ts';
import { lampsAt } from '../env/lights.ts';
import { AIRPORT } from './airport.ts';
import { AIRPORT_MODELS } from './airportpieces.ts';
import { TRACK, WAY } from './circuit.ts';
import { CIRCUIT_MODELS } from './circuitpieces.ts';
import { STADIUM } from './stadium.ts';
import { STADIUM_MODELS } from './stadiumpieces.ts';

if (ISLAND.on) {
  const end = (id: string, half: number) => { const r = ROADS.find(o => o.id === id)!; mouth(r.x[r.n - 1], r.z[r.n - 1], half); };
  AIRPORT.open(AIRPORT_MODELS); end('airport', 16); STADIUM.open(STADIUM_MODELS); end('stadium', 9);
  // the race track lies 18 m beside Stadium Road: a way of its own leads over
  TRACK.open(CIRCUIT_MODELS, 6, 20); const way = TRACK.at(163, WAY.v); claim({ x: way.x, z: way.z, hx: 9, hz: 11 }); mouth(822, way.z, 5.5, [-1, 0]);
  for (const s of [AIRPORT, STADIUM, TRACK]) lampsAt('venue ' + s.l.id, 'pole', s.spots.filter(o => o.id === 'cột'));
}
