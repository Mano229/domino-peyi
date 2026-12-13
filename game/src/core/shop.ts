/**
 * Boutique : données des lieux et calcul des prix (sorti de legacy/07g_shop.js, testé dans shop.test.ts).
 * L'affichage reste pour l'instant dans 07g_shop.js.
 */
import type { Item } from './economy';

export interface Place {
  id: string;
  n: string;
  p: number;
  img?: string;
  soon?: 1;
  d: string;
}

/** Lieux (« lyé ») : le décor derrière la table. Les illustrations sont originales, faites pour le jeu. */
export const PLACES: Place[] = [
  {
    id: 'lakou',
    n: 'Lakou Grann',
    p: 0,
    img: 'bg/lakou.jpg',
    d: "La cour de grand-mère, à l'ombre du pied à pain, les poules autour.",
  },
  {
    id: 'plaj',
    n: 'Ans lanmè',
    p: 400,
    img: 'bg/plaj.jpg',
    d: 'Le sable blanc, les yoles tirées sur la plage et le carbet en paille.',
  },
  {
    id: 'mache',
    n: 'Gran mache',
    p: 700,
    img: 'bg/mache.jpg',
    d: 'Le marché couvert : épices, fruits, punchs maison et parasols madras.',
  },
  {
    id: 'distilri',
    n: 'Distilri',
    p: 900,
    soon: 1,
    d: 'La cour de la vieille distillerie, entre les fûts et la canne coupée.',
  },
  {
    id: 'veranda',
    n: 'Lavéranda lannuit',
    p: 900,
    soon: 1,
    d: 'La véranda éclairée, les lucioles et la lune sur les cocotiers.',
  },
  {
    id: 'kanaval',
    n: 'Vidé kanaval',
    p: 1200,
    soon: 1,
    d: 'La rue en fête, les masques, les tambours et les confettis.',
  },
  { id: 'ponton', n: 'Ponton pèchè', p: 1200, soon: 1, d: 'Le ponton au lever du soleil, les gommiers amarrés.' },
  { id: 'mon', n: 'Mòn an nyaj', p: 1500, soon: 1, d: 'La forêt tropicale au pied du volcan, dans la brume.' },
  { id: 'vila', n: 'Vila lò', p: 2500, soon: 1, d: 'La terrasse de la villa et sa piscine face au coucher de soleil.' },
];

/** Graine du jour, identique pour tout le monde le même jour (heure locale). */
export const daySeed = (d: Date): number => d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate();

/** Offre du jour : un objet pas encore possédé, −30 %, arrondi à la dizaine. */
export function dailyOffer<T extends Item>(pool: T[], d: Date): { x: T; p: number } | null {
  if (!pool.length) return null;
  const x = pool[daySeed(d) % pool.length];
  return { x, p: Math.round((x.p * 0.7) / 10) * 10 };
}

/** Prix payé : le plus bas entre le prix normal, l'offre du jour et la vitrine de la semaine. */
export const bestPrice = (base: number, daily: number | null, weekly: number | null): number =>
  Math.min(base, daily ?? base, weekly ?? base);
