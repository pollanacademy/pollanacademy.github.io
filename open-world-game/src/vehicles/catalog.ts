import { BICYCLE, bicycle } from './bicycle.ts';
import { PHUONGHOANG, phuonghoang } from './phuonghoang.ts';
import { CORELINE, coreline } from './coreline.ts';
import { TREK520, trek520 } from './trek520.ts';
import { BROMPTON, brompton } from './brompton.ts';
import { MARLIN, marlin } from './marlin.ts';
import { HARO, haro } from './haro.ts';
import { TCR, tcr } from './tcr.ts';
import { M133, m133 } from './m133.ts';
import { AIRBLADE, airblade } from './airblade.ts';
import { WEDGE, wedge } from './car.ts';
import { GT3, gt3 } from './gt3.ts';
import { FERRARI, ferrari } from './ferrari.ts';
import { JESKO, jesko } from './jesko.ts';
import { EXCITER, exciter } from './exciter.ts';
import { VARIO, vario } from './scooter.ts';
import { SIRIUS, sirius } from './sirius.ts';
import { JANUS, janus } from './janus.ts';
import { SH, sh } from './sh.ts';
import { VIOS, vios } from './vios.ts';
import { RANGER, ranger } from './ranger.ts';
import { FORTUNER, fortuner } from './fortuner.ts';
import { SCLASS, sclass } from './sclass.ts';
import { VISION, vision } from './vision.ts';
import { WAVE, wave } from './wave.ts';
import { WINNER, winner } from './winner.ts';
import { LEAD, lead } from './lead.ts';
import { VARIO125, vario125 } from './vario125.ts';
import { GRANDE, grande } from './grande.ts';
import type { Build, VehicleId } from './types.ts';
export const BUILD: Partial<Record<VehicleId, Build>> = {
  huracan: { make: wedge, wheels: WEDGE.wheels, radius: [WEDGE.radius[0], WEDGE.radius[1]], ratio: 5, seat: { hip: [-0.36, 0.36, 0.1], hands: [[-0.2, 0.68, -0.42], [-0.52, 0.68, -0.42]], feet: [[-0.28, 0.25, -0.92], [-0.45, 0.25, -0.92]], lean: -0.42, door: [-1.5, 0, 0] } },
  gt3: { make: gt3, wheels: GT3.wheels, radius: GT3.radius, ratio: 5, seat: { hip: [-0.36, 0.40, 0.14], hands: [[-0.2, 0.755, -0.285], [-0.52, 0.755, -0.285]], feet: [[-0.28, 0.25, -0.76], [-0.45, 0.25, -0.76]], lean: -0.36, door: [-1.45, 0, 0.1] } },
  ferrari488: { make: ferrari, wheels: FERRARI.wheels, radius: FERRARI.radius, ratio: 5, seat: { hip: [-0.36, 0.37, 0.02], hands: [[-0.2, 0.715, -0.48], [-0.52, 0.715, -0.48]], feet: [[-0.28, 0.25, -0.97], [-0.45, 0.25, -0.97]], lean: -0.4, door: [-1.5, 0, -0.05] } },
  jesko: { make: jesko, wheels: JESKO.wheels, radius: JESKO.radius, ratio: 5, seat: { hip: [-0.34, 0.34, 0.10], hands: [[-0.18, 0.68, -0.42], [-0.50, 0.68, -0.42]], feet: [[-0.26, 0.25, -0.90], [-0.43, 0.25, -0.90]], lean: -0.44, door: [-1.5, 0, 0.9] } },
  vios: { make: vios, wheels: VIOS.wheels, radius: VIOS.radius, ratio: 5, seat: { hip: [-0.36, 0.59, 0.1], hands: [[-0.2, 0.83, -0.39], [-0.52, 0.83, -0.39]], feet: [[-0.26, 0.29, -0.76], [-0.45, 0.29, -0.74]], lean: -0.28, door: [-1.4, 0, 0.05] } },
  sclass: { make: sclass, wheels: SCLASS.wheels, radius: SCLASS.radius, ratio: 5.2, seat: { hip: [-0.385, 0.60, 0.16], hands: [[-0.22, 0.855, -0.39], [-0.55, 0.855, -0.39]], feet: [[-0.28, 0.29, -0.70], [-0.47, 0.29, -0.68]], lean: -0.28, door: [-1.5, 0, 0.05] } },
  ranger: { make: ranger, wheels: RANGER.wheels, radius: RANGER.radius, ratio: 5.6, seat: { hip: [-0.4, 0.86, -0.08], hands: [[-0.24, 1.1, -0.525], [-0.56, 1.1, -0.525]], feet: [[-0.3, 0.57, -0.9], [-0.49, 0.57, -0.88]], lean: -0.2, door: [-1.55, 0, 0] } },
  fortuner: { make: fortuner, wheels: FORTUNER.wheels, radius: FORTUNER.radius, ratio: 5.4, seat: { hip: [-0.375, 0.83, 0.03], hands: [[-0.215, 1.06, -0.445], [-0.535, 1.06, -0.445]], feet: [[-0.28, 0.53, -0.8], [-0.46, 0.53, -0.78]], lean: -0.22, door: [-1.5, 0, 0] } },
  bicycle: { make: bicycle, ...BICYCLE },
  phuonghoang: { make: phuonghoang, ...PHUONGHOANG },
  coreline: { make: coreline, ...CORELINE },
  trek520: { make: trek520, ...TREK520 },
  brompton: { make: brompton, ...BROMPTON },
  marlin: { make: marlin, ...MARLIN },
  haro: { make: haro, ...HARO },
  tcr: { make: tcr, ...TCR },
  m133: { make: m133, ...M133 },
  wavealpha110: { make: wave, ...WAVE },
  sirius: { make: sirius, ...SIRIUS },
  janus: { make: janus, ...JANUS },
  vario160: { make: vario, ...VARIO },
  vision110: { make: vision, ...VISION },
  exciter155: { make: exciter, ...EXCITER },
  airblade160: { make: airblade, ...AIRBLADE },
  sh160i: { make: sh, ...SH },
  winnerr: { make: winner, ...WINNER },
  lead125: { make: lead, ...LEAD },
  vario125: { make: vario125, ...VARIO125 },
  grande: { make: grande, ...GRANDE },
};

/** Still being modelled: they load, but the shop does not have them yet. */
const DRAFT: readonly VehicleId[] = ['phuonghoang', 'coreline', 'trek520', 'brompton', 'marlin', 'haro', 'tcr', 'm133', 'sclass'];
/** What the shop has. */
export const READY: Partial<Record<VehicleId, Build>> = Object.fromEntries(Object.entries(BUILD).filter(([id]) => !DRAFT.includes(id as VehicleId)));
