/** Les 28 dominos du double-six, numérotés 0 à 27 : [0,0], [0,1] … [6,6]. */
export type Tile = readonly [number, number];

export const ALL: Tile[] = [];
for (let a = 0; a < 7; a++) for (let b = a; b < 7; b++) ALL.push([a, b]);

export const T = (id: number): Tile => ALL[id] || [0, 0];
export const tt = (id: number): string => `${T(id)[0]}-${T(id)[1]}`;
export const sum = (id: number): number => T(id)[0] + T(id)[1];
