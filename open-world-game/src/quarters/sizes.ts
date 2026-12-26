/** Sizes that both the drawing and what is solid need. */
const { PI } = Math;
export const MARKET = { w: 34, d: 19 } as const, POSTS: readonly (readonly [number, number])[] = [-16.4, -10.6, -6.4, -2.1, 2.1, 6.4, 10.6, 16.4].flatMap(x => [-9, 0, 9].map(z => [x, z] as const));
/** Low walls between the posts: x0, z0, x1, z1. */
export const RAILS: readonly (readonly [number, number, number, number])[] = [...[-9, 9].flatMap(z => [[-10.6, z, -2.1, z], [2.1, z, 10.6, z]] as const), ...[-16.4, 16.4].map(x => [x, -2.2, x, 2.2] as const)];
/** Where the stalls stand: x, z, turn, goods. */
export const STANDS = ([[5.9, PI], [1.9, 0], [-1.9, PI], [-5.9, 0]] as const).flatMap(([z, rot], i) => [-12.8, -8.5, -4.3, 4.3, 8.5, 12.8].map((x, j) => ({ x, z, rot, goods: ([[0, 0, 5, 5, 0, 0], [1, 1, 1, 1, 0, 1], [3, 3, 4, 1, 1, 3], [4, 3, 2, 2, 2, 2]] as const)[i][j] })));
/** The supermarket: 36 m wide and 19 m deep, its glass front at z = 0; the doors between x -2 and 2. */
export const MART = { w: 36, d: 19, h: 4.6 } as const, TILLS = [-11.5, -8, -4.5, 4.5, 8] as const;
export const SHELVES: readonly { id: 'kệ hàng' | 'tủ mát' | 'sạp siêu thị'; n: number; x: number; z: number; rot: number }[] = [
  ...[-14.6, -11.2, -7.8, -4.4, 4.4, 7.8, 11.2, 14.6].flatMap((x, i) => [-9, -12.6].map((z, j) => ({ id: 'kệ hàng' as const, n: (i + j * 3) % 4, x, z, rot: PI / 2 }))), ...[-14.4, -10.8, -7.2, -3.6, 0, 3.6, 7.2, 10.8, 14.4].map((x, i) => ({ id: 'tủ mát' as const, n: i % 2, x, z: -18.3, rot: 0 })), ...[-9.2, -12.4].map((z, i) => ({ id: 'sạp siêu thị' as const, n: i, x: 0, z, rot: 0 })),
];
/** A workshop: outer size, the gap of its roller door and where that lies. */
export const SHOP = { w: 10.4, d: 14, h: 5, door: { x: 1.5, w: 6, h: 3.7 } } as const, STORE = { w: 26, d: 28, h: 7.6 } as const, ROOMS = { w: 36, d: 5.5, h: 3.1, room: 4 } as const;
export const BOX = { l: 12.19, w: 2.44, h: 2.59 } as const, SLAB = { w: 16, d: 43 } as const, SHIP = { l: 84, w: 12.6, deck: 4.4 } as const;
