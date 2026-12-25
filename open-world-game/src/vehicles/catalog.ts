import { WEDGE, wedge } from './car.ts';
import { VARIO, vario } from './scooter.ts';
import type { Build, VehicleId } from './types.ts';
export const BUILD: Partial<Record<VehicleId, Build>> = {
  huracan: { make: wedge, wheels: WEDGE.wheels, radius: [WEDGE.radius[0], WEDGE.radius[1]], ratio: 5, seat: { hip: [-0.36, 0.36, 0.1], hands: [[-0.2, 0.68, -0.42], [-0.52, 0.68, -0.42]], feet: [[-0.28, 0.25, -0.92], [-0.45, 0.25, -0.92]], lean: -0.42, door: [-1.5, 0, 0] } },
  vario160: { make: vario, ...VARIO },
};
