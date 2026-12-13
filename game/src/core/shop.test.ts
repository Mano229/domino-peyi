import { describe, expect, it } from 'vitest';
import { bestPrice, dailyOffer, PLACES } from './shop';

describe('boutique', () => {
  it("l'offre du jour est la même toute la journée et coûte 30 % de moins", () => {
    const pool = [
      { c: 'tb', id: 'a', p: 400 },
      { c: 'tb', id: 'b', p: 250 },
      { c: 'sk', id: 'c', p: 1200 },
    ];
    const m = dailyOffer(pool, new Date(2026, 11, 13, 8));
    const s = dailyOffer(pool, new Date(2026, 11, 13, 22));
    expect(m).toEqual(s);
    expect(m!.p).toBe(Math.round((m!.x.p * 0.7) / 10) * 10);
    expect(dailyOffer([], new Date())).toBeNull();
  });

  it('le prix payé est le plus bas des offres', () => {
    expect(bestPrice(400, 280, 320)).toBe(280);
    expect(bestPrice(400, null, 320)).toBe(320);
    expect(bestPrice(400, null, null)).toBe(400);
  });

  it('chaque lieu a un nom, une description et un prix', () => {
    expect(new Set(PLACES.map((x) => x.id)).size).toBe(PLACES.length);
    PLACES.forEach((x) => expect(x.n && x.d && x.p >= 0).toBeTruthy());
    expect(PLACES[0].p).toBe(0);
  });
});
