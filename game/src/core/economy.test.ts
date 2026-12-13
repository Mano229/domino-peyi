import { describe, expect, it } from 'vitest';
import {
  CHESTS,
  chestOdds,
  openChest,
  PITY,
  rarityOf,
  seasonOf,
  tierOf,
  tierReward,
  weeklyShop,
  type Item,
} from './economy';
import { seeded } from './random';

const catalog: Item[] = [];
[60, 80, 120, 150, 200, 250, 300, 350, 400, 500, 600, 900, 1200, 1500].forEach((p, k) =>
  ['sk', 'tb'].forEach((c) => catalog.push({ c, id: `${c}${k}`, p })),
);

describe('coffres honnêtes', () => {
  it('les chances de chaque rareté font 100 % et celles affichées correspondent', () => {
    CHESTS.forEach((K, t) => {
      expect(K.rar.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9);
      const shown = chestOdds(t).reduce((a, x) => a + x.pct, 0);
      expect(shown).toBeCloseTo(K.item * 100, 0);
    });
  });

  it('jamais plus de 10 coffres de suite sans Ékstra ou mieux tant qu’il en reste à gagner', () => {
    const r = seeded(4242);
    const own = new Set<string>();
    let pity = 0;
    let gap = 0;
    let maxGap = 0;
    for (let n = 0; n < 5000; n++) {
      const left = catalog.some((x) => rarityOf(x.p) >= 2 && !own.has(x.id));
      const res = openChest(0, catalog, (x) => own.has(x.id), pity, r);
      if (res.item) own.add(res.item.id);
      pity = res.pity;
      const high = (res.item && rarityOf(res.item.p) >= 2) || (res.dup && rarityOf(res.dup.p) >= 2);
      if (!left) break;
      gap = high ? 0 : gap + 1;
      maxGap = Math.max(maxGap, gap);
    }
    expect(maxGap).toBeLessThan(PITY);
  });

  it('un doublon devient des pièces, jamais un objet en double', () => {
    const r = seeded(7);
    const own = new Set(catalog.map((x) => x.id));
    let dups = 0;
    for (let n = 0; n < 2000; n++) {
      const res = openChest(2, catalog, (x) => own.has(x.id), 0, r);
      expect(res.item).toBeNull();
      if (res.dup) {
        dups++;
        expect(res.dupCoins).toBeGreaterThan(0);
      }
    }
    expect(dups).toBeGreaterThan(900);
  });

  it('les fréquences observées suivent les chances affichées', () => {
    const r = seeded(99);
    const N = 40000;
    const cnt = [0, 0, 0, 0];
    for (let n = 0; n < N; n++) {
      // pity neutralisé (0) : on mesure le tirage normal
      const res = openChest(1, catalog, () => false, 0, r);
      if (res.item) cnt[rarityOf(res.item.p)]++;
    }
    chestOdds(1).forEach((o, k) => expect((cnt[k] / N) * 100).toBeCloseTo(o.pct, 0));
  });
});

describe('saisons et vitrine', () => {
  it('une saison dure 6 semaines et a 30 paliers', () => {
    const s1 = seasonOf(Date.UTC(2026, 0, 5, 12));
    expect(s1.n).toBe(1);
    expect(seasonOf(s1.end + 1000).n).toBe(2);
    expect((s1.end - s1.start) / 864e5).toBe(42);
    expect(tierOf(1e9)).toBe(30);
    expect(tierReward(30).chest).toBe(2);
  });

  it('la vitrine change chaque semaine mais reste la même pour tout le monde', () => {
    const a = weeklyShop(catalog, 50).map((x) => x.x.id);
    expect(weeklyShop(catalog, 50).map((x) => x.x.id)).toEqual(a);
    expect(new Set(a).size).toBe(6);
    expect(weeklyShop(catalog, 51).map((x) => x.x.id)).not.toEqual(a);
  });
});
