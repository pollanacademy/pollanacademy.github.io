import type { Seat } from '../vehicles/types.ts';
/** What a person looks like. Every field can be saved and changed in the wardrobe. Colours are 0xrrggbb. What is optional counts as not worn; look.ts reads saved ones. */
export interface Look {
  build: 'a' | 'b'; skin: number;
  /** curtain: parted in the middle, short at the sides; ponytail: low at the nape; braid: down the back */
  hair: 'short' | 'bob' | 'long' | 'bun' | 'curly' | 'curtain' | 'ponytail' | 'braid'; hairColor: number;
  /** linen: band collar, sleeves rolled up; jersey: for football, with a number */
  top: 'tee' | 'shirt' | 'hoodie' | 'polo' | 'linen' | 'jersey' | 'aodai'; topColor: number;
  /** second colour of polo, jersey and ao dai */ trim?: number;
  /** wide: loose linen trousers */
  bottom: 'jeans' | 'shorts' | 'skirt' | 'chinos' | 'wide'; bottomColor: number;
  shoes: 'sneakers' | 'sandals' | 'boots'; shoeColor: number;
  hat?: 'none' | 'nonla' | 'cap' | 'bucket'; hatColor?: number;
  glasses?: 'none' | 'round' | 'square' | 'sun'; glassesColor?: number;
  bag?: 'none' | 'backpack'; bagColor?: number;
}
export type Emote = 'wave' | 'cheer' | 'dance' | 'think' | 'bow' | 'phone';
export interface Motion {
  /** Ground speed in m/s, forward positive, and sideways to the right. */ speed: number; side: number;
  /** Off the ground: vertical speed in m/s, else null. */ air: number | null;
  /** Sitting in or on something: how far (0 beside it, 1 seated), and what. The root is then placed at the vehicle's origin; for a bench on the ground under the seat, turned the way one looks (seat: `BENCH`; the bar is not used). */
  seat: { kind: 'bike' | 'car' | 'bench'; seat: Seat; t: number; /** turn of the bar in radians about its own axis */ steer: number; axisAt: [number, number, number]; axis: [number, number, number]; /** speed of the vehicle, m/s */ speed: number } | null;
  helmet: boolean;
  /** Carried: a box of 0.36 x 0.26 x 0.3 m in both arms, or a fishing rod in the right hand. Hang the meshes on `Human.parcelAt` and `Human.rodAt`. */
  hold: 'parcel' | 'rod' | null;
  /** Plays while it is set, standing or on a bench. Walking, jumping or carrying something ends it, and it stays ended until this is null or another one: see `Human.emote`. */
  emote?: Emote | null;
}
