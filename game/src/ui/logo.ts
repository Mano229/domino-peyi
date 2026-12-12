/** Logo Domino Péyi : un double-six posé de biais sur un ruban madras, et le nom. */
const pips = (cx: number, cy: number): string =>
  [
    [-1, -1],
    [1, -1],
    [-1, 0],
    [1, 0],
    [-1, 1],
    [1, 1],
  ]
    .map(([x, y]) => `<circle cx="${cx + x * 15}" cy="${cy + y * 15}" r="6.2" fill="#3a1f0e"/>`)
    .join('');

export const tileMark = (): string => `
<g transform="rotate(-10 70 90)">
  <rect x="34" y="20" width="72" height="140" rx="14" fill="#2b170a" opacity=".35" transform="translate(5 7)"/>
  <rect x="34" y="20" width="72" height="140" rx="14" fill="#fff8e8" stroke="#3a1f0e" stroke-width="5"/>
  <line x1="42" y1="90" x2="98" y2="90" stroke="#3a1f0e" stroke-width="4" stroke-linecap="round"/>
  ${pips(70, 55)}${pips(70, 125)}
</g>`;

const madras = (y: number, w: number): string => `
<g>
  <rect x="0" y="${y}" width="${w}" height="16" rx="8" fill="#c62e26"/>
  <rect x="0" y="${y + 5}" width="${w}" height="3" fill="#f5b71c"/>
  <rect x="0" y="${y + 10}" width="${w}" height="2" fill="#2e9e45"/>
</g>`;

/** Logo complet (horizontal), pour l'écran de démarrage. */
export const logoSvg = (): string => `
<svg class="logo" viewBox="0 0 640 180" role="img" aria-label="Domino Péyi" xmlns="http://www.w3.org/2000/svg">
  ${madras(128, 640)}
  ${tileMark()}
  <text x="128" y="112" font-family="Lilita One" font-size="84" fill="#fff3dc" stroke="#3a1f0e" stroke-width="14" stroke-linejoin="round" paint-order="stroke">Domino Péyi</text>
</svg>`;
