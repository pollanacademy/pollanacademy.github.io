/** Rows of x, z (centimetres), turn (1/100 of a degree) and a small number, as text. */
export function squeeze(rows: number[][]): string { return rows.map(([x, z, r, k]) => [Math.round(x * 100), Math.round(z * 100), Math.round(r * 18000 / Math.PI), Math.round(k)].map(v => v.toString(36)).join(' ')).join(','); }
export function unfold(s: string): [number, number, number, number][] { return s.split(',').map(t => { const [x, z, r, k] = t.split(' ').map(v => parseInt(v, 36)); return [x / 100, z / 100, r * Math.PI / 18000, k]; }); }
