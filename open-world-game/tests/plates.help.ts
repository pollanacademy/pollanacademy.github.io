export { givePlate, groupOf, newGarage, parseGarage } from '../src/vehicles/garage.ts';
import { VEHICLES } from '../src/vehicles/garage.ts';
import type { VehicleId } from '../src/vehicles/types.ts';
export const READY_IDS = Object.keys(VEHICLES) as VehicleId[];
