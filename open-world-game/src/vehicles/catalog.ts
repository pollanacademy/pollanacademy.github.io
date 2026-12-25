import { WEDGE, wedge } from './car.ts';
import { GT3, gt3 } from './gt3.ts';
import { VARIO, vario } from './scooter.ts';
import { VISION, vision } from './vision.ts';
import { WAVE, wave } from './wave.ts';
import type { Build, VehicleId } from './types.ts';
export const BUILD: Partial<Record<VehicleId, Build>> = {
  huracan: { make: wedge, wheels: WEDGE.wheels, radius: [WEDGE.radius[0], WEDGE.radius[1]], ratio: 5, seat: { hip: [-0.36, 0.36, 0.1], hands: [[-0.2, 0.68, -0.42], [-0.52, 0.68, -0.42]], feet: [[-0.28, 0.25, -0.92], [-0.45, 0.25, -0.92]], lean: -0.42, door: [-1.5, 0, 0] } },
  gt3: { make: gt3, wheels: GT3.wheels, radius: GT3.radius, ratio: 5, seat: { hip: [-0.36, 0.40, 0.14], hands: [[-0.2, 0.755, -0.285], [-0.52, 0.755, -0.285]], feet: [[-0.28, 0.25, -0.76], [-0.45, 0.25, -0.76]], lean: -0.36, door: [-1.45, 0, 0.1] } },
  wavealpha110: { make: wave, ...WAVE },
  vario160: { make: vario, ...VARIO },
  vision110: { make: vision, ...VISION },
};
