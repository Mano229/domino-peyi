import { describe, expect, it } from 'vitest';
import { CATALOG, LOCALES, localeInfo, normalizeLocale, tr } from './locales';

describe('locales créoles', () => {
  it('conserve français comme repli garanti', () => {
    expect(normalizeLocale('xx')).toBe('fr');
    expect(normalizeLocale(undefined)).toBe('fr');
  });

  it('sépare les quatre variantes de langue', () => {
    expect(LOCALES.map((locale) => locale.id)).toEqual(['fr', 'mq', 'gp', 'gf', 'en']);
  });

  it('marque les trois créoles comme brouillons', () => {
    expect(localeInfo('mq').draft).toBe(true);
    expect(localeInfo('gp').draft).toBe(true);
    expect(localeInfo('gf').draft).toBe(true);
  });

  it('fournit les libellés principaux sans changer les règles', () => {
    expect(tr('fr', 'play')).toBe('Jouer');
    expect(tr('mq', 'play')).toBe('Jwé');
    expect(tr('gp', 'play')).toBe('Jwé');
    expect(tr('gf', 'play')).toBe('Jwé');
    expect(tr('en', 'play')).toBe('Play');
  });

  it('a toutes les clés dans chaque langue', () => {
    const keys = Object.keys(CATALOG.fr).sort();
    for (const l of LOCALES) expect(Object.keys(CATALOG[l.id]).sort()).toEqual(keys);
  });
});
