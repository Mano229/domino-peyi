/** Source de hasard du jeu. Les tests la remplacent par une suite fixe pour rejouer une partie à l'identique. */
let rng: () => number = Math.random;

export const setRng = (f: () => number): void => {
  rng = f;
};
export const rand = (): number => rng();

/** Générateur déterministe (mulberry32) pour les tests et le futur « Défi du jour ». */
export const seeded = (seed: number): (() => number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const pick = <T>(a: readonly T[]): T => a[(rand() * a.length) | 0];

export const shuffle = <T>(a: T[], r: () => number = rand): T[] => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = (r() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** Identifiant hexadécimal aléatoire (crypto quand il existe). */
export const rhex = (n: number): string => {
  const b = new Uint8Array(n);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(b);
  else for (let i = 0; i < n; i++) b[i] = (rand() * 256) | 0;
  return [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
};
