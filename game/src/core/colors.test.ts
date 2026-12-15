import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Charte (docs/charte.md) : les couleurs vivent dans src/styles/tokens.css.
 * Ailleurs, le nombre de couleurs écrites en dur ne doit plus jamais augmenter.
 * Quand on en retire, baisser le plafond ici : il ne remonte pas.
 */
const CEILING = { html: 364, legacy: 438, ts: 10, art: 144, logo: 20 };
/** Les personnages 3D (looks.ts, players3d.ts) sont du contenu, comme une image : peau, tissus, madras.
 *  Leurs couleurs ne passent pas par la charte de l'interface, mais leur nombre a aussi un plafond. */
const ART = ['looks.ts', 'players3d.ts', 'persos.ts'];
const OWN = [...ART, 'logo.ts'];
/** Le logo et l'icône sont de l'art de marque : une palette unique en tête de src/ui/logo.ts. */

const root = resolve(__dirname, '../..');
const hex = (s: string) => (s.match(/#[0-9a-fA-F]{3,8}\b/g) || []).length;
const dir = (d: string, ext: string) =>
  readdirSync(resolve(root, d))
    .filter((f) => f.endsWith(ext) && !OWN.includes(f))
    .map((f) => readFileSync(resolve(root, d, f), 'utf8'))
    .join('\n');

describe('charte : pas de nouvelle couleur en dur', () => {
  it('index.html', () =>
    expect(hex(readFileSync(resolve(root, 'index.html'), 'utf8'))).toBeLessThanOrEqual(CEILING.html));
  it('code legacy', () => expect(hex(dir('src/legacy', '.js'))).toBeLessThanOrEqual(CEILING.legacy));
  it('personnages 3D', () =>
    expect(hex(ART.map((f) => readFileSync(resolve(root, 'src/three', f), 'utf8')).join('\n'))).toBeLessThanOrEqual(
      CEILING.art,
    ));
  it('logo (art de marque)', () =>
    expect(hex(readFileSync(resolve(root, 'src/ui/logo.ts'), 'utf8'))).toBeLessThanOrEqual(CEILING.logo));
  it('interface et 3D', () =>
    expect(hex(dir('src/ui', '.ts') + dir('src/three', '.ts'))).toBeLessThanOrEqual(CEILING.ts));
});
