/**
 * Économie de Domino Péyi : coffres, saison, vitrine de la semaine.
 * Tout est pur (le hasard vient de l'appelant) pour être testé et simulé (scripts/sim-economie.mjs).
 */

/** Raretés, de la plus courante à la plus rare. Le prix d'un objet donne sa rareté. */
export const RARITIES = ['Kouran', 'Ra', 'Ékstra', 'Lèjand'] as const;
export const rarityOf = (price: number): number => (price <= 150 ? 0 : price <= 350 ? 1 : price <= 900 ? 2 : 3);

export interface Item {
  c: string;
  id: string;
  p: number;
}

export interface ChestType {
  n: string;
  coins: [number, number];
  /** chance d'avoir un objet */
  item: number;
  /** répartition des raretés quand il y a un objet (somme = 1) */
  rar: [number, number, number, number];
}

export const CHESTS: ChestType[] = [
  { n: 'Ti kès', coins: [20, 45], item: 0.15, rar: [0.7, 0.25, 0.05, 0] },
  { n: 'Gwo kès', coins: [50, 100], item: 0.3, rar: [0.5, 0.35, 0.13, 0.02] },
  { n: 'Kès lò', coins: [110, 200], item: 0.6, rar: [0.3, 0.4, 0.24, 0.06] },
];

/** Tous les 10 coffres sans objet Ékstra ou mieux, le suivant en donne un (s'il en reste à gagner). */
export const PITY = 10;
/** Un doublon rapporte ce pourcentage du prix de l'objet. */
export const DUP_RATE = 0.25;

/** Chances affichées avant d'ouvrir : objet de chaque rareté, en pour cent arrondi au dixième. */
export function chestOdds(t: number): { rar: string; pct: number }[] {
  const K = CHESTS[t];
  return RARITIES.map((rar, k) => ({ rar, pct: Math.round(K.item * K.rar[k] * 1000) / 10 }));
}

export interface ChestResult {
  coins: number;
  item: Item | null;
  /** objet déjà possédé : converti en pièces */
  dup: Item | null;
  dupCoins: number;
  /** compteur de coffres depuis le dernier Ékstra ou mieux, après ouverture */
  pity: number;
  /** la garantie a joué */
  pityHit: boolean;
}

/**
 * Ouvre un coffre. owned(item) dit si le joueur a déjà l'objet.
 * On tire d'abord la rareté avec les chances affichées, puis un objet de cette rareté parmi tout le catalogue :
 * un objet déjà possédé devient des pièces, rien n'est caché.
 */
export function openChest(
  t: number,
  catalog: Item[],
  owned: (x: Item) => boolean,
  pity: number,
  r: () => number,
): ChestResult {
  const K = CHESTS[t];
  const coins = K.coins[0] + Math.floor(r() * (K.coins[1] - K.coins[0] + 1));
  const sellable = catalog.filter((x) => x.p > 0);
  const byRar = (k: number) => sellable.filter((x) => rarityOf(x.p) === k);
  let rar = -1;
  let pityHit = false;
  const highLeft = sellable.some((x) => rarityOf(x.p) >= 2 && !owned(x));
  if (pity + 1 >= PITY && highLeft) {
    pityHit = true;
    // garantie : un Ékstra (ou un Lèjand si le tirage normal l'aurait donné) pas encore possédé
    rar = r() < K.rar[3] / Math.max(1e-9, K.rar[2] + K.rar[3]) ? 3 : 2;
  } else if (r() < K.item) {
    let x = r();
    rar = 0;
    while (rar < 3 && x >= K.rar[rar]) x -= K.rar[rar++];
  }
  let item: Item | null = null;
  let dup: Item | null = null;
  let dupCoins = 0;
  if (rar >= 0) {
    let pool = byRar(rar);
    if (pityHit) {
      pool = pool.filter((x) => !owned(x));
      if (!pool.length) pool = sellable.filter((x) => rarityOf(x.p) >= 2 && !owned(x));
    }
    if (pool.length) {
      const x = pool[Math.floor(r() * pool.length)];
      if (owned(x)) {
        dup = x;
        dupCoins = Math.round((x.p * DUP_RATE) / 5) * 5;
      } else item = x;
    }
  }
  const gotHigh = (item && rarityOf(item.p) >= 2) || (dup && rarityOf(dup.p) >= 2);
  return { coins, item, dup, dupCoins, pity: gotHigh ? 0 : pity + 1, pityHit };
}

/* ---------- saisons : 6 semaines, 30 paliers ---------- */

export const SEASON_DAYS = 42;
export const TIERS = 30;
export const TIER_XP = 250;
/** lundi 5 janvier 2026, début de la saison 1 */
const SEASON0 = Date.UTC(2026, 0, 5);

export function seasonOf(now: number): { n: number; start: number; end: number; daysLeft: number } {
  const d = Math.floor((now - SEASON0) / 864e5);
  const n = Math.floor(d / SEASON_DAYS) + 1;
  const start = SEASON0 + (n - 1) * SEASON_DAYS * 864e5;
  const end = start + SEASON_DAYS * 864e5;
  return { n, start, end, daysLeft: Math.ceil((end - now) / 864e5) };
}

/** XP de saison gagnée pour une partie. */
export const xpFor = (o: { win: boolean; daily?: boolean; online?: boolean }): number =>
  (o.win ? 30 : 15) + (o.daily ? 25 : 0) + (o.online ? 10 : 0);

export interface TierReward {
  tier: number;
  coins: number;
  chest: number | null;
}

/** Récompense de chaque palier : des pièces, un coffre tous les 5 paliers, un Kès lò au 15e et au 30e. */
export function tierReward(tier: number): TierReward {
  if (tier % 15 === 0) return { tier, coins: 150, chest: 2 };
  if (tier % 5 === 0) return { tier, coins: 60, chest: 1 };
  return { tier, coins: 20 + Math.floor(tier / 3) * 5, chest: tier % 3 === 0 ? 0 : null };
}

export const tierOf = (xp: number): number => Math.min(TIERS, Math.floor(xp / TIER_XP));

/* ---------- vitrine de la semaine ---------- */

/** Semaine (lundi) d'une date, comptée depuis le 5 janvier 2026. */
export const weekOf = (now: number): number => Math.floor((now - SEASON0) / (7 * 864e5));

/** 6 objets payants tirés par la semaine, −20 %, les mêmes pour tout le monde. */
export function weeklyShop(catalog: Item[], week: number): { x: Item; price: number }[] {
  const pool = catalog.filter((x) => x.p > 0).sort((a, b) => (a.c + a.id < b.c + b.id ? -1 : 1));
  let s = (week * 2654435761) >>> 0;
  const next = () => {
    s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0;
    return s / 4294967296;
  };
  const out: { x: Item; price: number }[] = [];
  const left = pool.slice();
  while (out.length < 6 && left.length) {
    const x = left.splice(Math.floor(next() * left.length), 1)[0];
    out.push({ x, price: Math.round((x.p * 0.8) / 10) * 10 });
  }
  return out;
}
