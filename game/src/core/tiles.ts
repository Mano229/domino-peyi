/** Les 28 dominos du double-six, numérotés 0 à 27 : [0,0], [0,1] … [6,6]. */
export type Tile = readonly [number, number];

export const ALL: Tile[] = [];
for (let a = 0; a < 7; a++) for (let b = a; b < 7; b++) ALL.push([a, b]);

export const T = (id: number): Tile => ALL[id] || [0, 0];
export const tt = (id: number): string => `${T(id)[0]}-${T(id)[1]}`;
export const sum = (id: number): number => T(id)[0] + T(id)[1];

// Double-neuf (Cuba) : les 27 dominos qui ont un 7, un 8 ou un 9 viennent après les 28 du double-six,
// pour que les numéros du double-six ne changent pas (sauvegardes et parties en ligne).
for (let b = 7; b <= 9; b++) for (let a = 0; a <= b; a++) ALL.push([a, b]);

/** Nombre de dominos d'un jeu : 28 en double-six, 55 en double-neuf. */
export const setCount = (top: number): number => (top >= 9 ? 55 : 28);

/** Numéro d'un domino à partir de ses deux moitiés, dans l'ordre ci-dessus. */
export const idOf = (a: number, b: number): number => {
  const x = Math.min(a, b);
  const y = Math.max(a, b);
  if (y <= 6) return x * 7 - (x * (x - 1)) / 2 + (y - x);
  let id = 28;
  for (let k = 7; k < y; k++) id += k + 1;
  return id + x;
};
