import type { Seat } from '../vehicles/types.ts';
/** What a person looks like. Every field can be saved and changed in the wardrobe later. Colours are 0xrrggbb. */
export interface Look { build: 'a' | 'b'; skin: number; hair: 'short' | 'bob' | 'long' | 'bun' | 'curly'; hairColor: number; top: 'tee' | 'shirt' | 'hoodie'; topColor: number; bottom: 'jeans' | 'shorts' | 'skirt'; bottomColor: number; shoes: 'sneakers' | 'sandals'; shoeColor: number }
export interface Motion {
  /** Ground speed in m/s, forward positive, and sideways to the right. */ speed: number; side: number;
  /** Off the ground: vertical speed in m/s, else null. */ air: number | null;
  /** Sitting in or on something: how far (0 beside it, 1 seated), and what. The root is then placed at the vehicle's origin. */
  seat: { kind: 'bike' | 'car'; seat: Seat; t: number; /** turn of the bar in radians about its own axis */ steer: number; axisAt: [number, number, number]; axis: [number, number, number]; /** speed of the vehicle, m/s */ speed: number } | null;
  helmet: boolean;
  /** Carried: a box of 0.36 x 0.26 x 0.3 m in both arms, or a fishing rod in the right hand. Hang the meshes on `Human.parcelAt` and `Human.rodAt`. */
  hold: 'parcel' | 'rod' | null;
}
