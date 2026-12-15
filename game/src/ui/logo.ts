/** Logo Domino Péyi : un double-six claqué de biais sur un ruban madras, et le nom en relief bois et or. */
/** Palette du logo (art de marque) : chaque couleur n'est écrite qu'ici. Charte : lank, wouj, jon, vet, lanme, krem. */
const P = {
  blanc: '#fff',
  ivoire1: '#fffdf4',
  ivoire2: '#fbf0d6',
  ivoire3: '#e9d6ad',
  pip1: '#5a3216',
  ombre: '#1e0f05',
  or1: '#ffe680',
  jon: '#f5b71c',
  or3: '#d98a0b',
  bois1: '#8a4a22',
  bois2: '#4a250f',
  wouj: '#c62e26',
  vet: '#2e9e45',
  lanme: '#148fa6',
  tranche: '#c9b184',
  lank: '#3a1f0e',
  woujBord: '#7e1a14',
  relief: '#2b1407',
  krem: '#fff3dc',
  noir: '#000',
} as const;

const pips = (cx: number, cy: number, r = 6.4): string =>
  [
    [-1, -1],
    [1, -1],
    [-1, 0],
    [1, 0],
    [-1, 1],
    [1, 1],
  ]
    .map(
      ([x, y]) =>
        `<circle cx="${cx + x * 15}" cy="${cy + y * 15}" r="${r}" fill="url(#dpPip)"/>` +
        `<circle cx="${cx + x * 15 - 1.6}" cy="${cy + y * 15 - 1.8}" r="${r * 0.32}" fill="${P.blanc}" opacity=".35"/>`,
    )
    .join('');

/** Dégradés et motifs partagés (un seul jeu par document). */
const defs = (madrasScale = 1): string => `
<defs>
  <linearGradient id="dpIvory" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${P.ivoire1}"/><stop offset=".55" stop-color="${P.ivoire2}"/><stop offset="1" stop-color="${P.ivoire3}"/>
  </linearGradient>
  <radialGradient id="dpPip" cx=".4" cy=".35" r=".7">
    <stop offset="0" stop-color="${P.pip1}"/><stop offset="1" stop-color="${P.ombre}"/>
  </radialGradient>
  <linearGradient id="dpGold" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${P.or1}"/><stop offset=".45" stop-color="${P.jon}"/><stop offset="1" stop-color="${P.or3}"/>
  </linearGradient>
  <linearGradient id="dpWood" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${P.bois1}"/><stop offset="1" stop-color="${P.bois2}"/>
  </linearGradient>
  <pattern id="dpMadras" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="scale(${madrasScale})">
    <rect width="28" height="28" fill="${P.wouj}"/>
    <rect x="0" y="9" width="28" height="6" fill="${P.jon}" opacity=".85"/>
    <rect x="9" y="0" width="6" height="28" fill="${P.jon}" opacity=".55"/>
    <rect x="0" y="20" width="28" height="2" fill="${P.vet}"/>
    <rect x="20" y="0" width="2" height="28" fill="${P.lanme}" opacity=".8"/>
    <rect x="0" y="3" width="28" height="1.2" fill="${P.blanc}" opacity=".35"/>
  </pattern>
</defs>`;

/** Double-six seul, de biais, avec biseau et reflet. Coordonnées pour un cadre 140×180. */
export const tileMark = (): string => `
<g transform="rotate(-12 70 90)">
  <rect x="34" y="20" width="72" height="140" rx="15" fill="${P.ombre}" opacity=".4" transform="translate(7 9)"/>
  <rect x="34" y="20" width="72" height="140" rx="15" fill="${P.tranche}" stroke="${P.lank}" stroke-width="5"/>
  <rect x="34" y="20" width="72" height="134" rx="15" fill="url(#dpIvory)"/>
  <rect x="34" y="20" width="72" height="140" rx="15" fill="none" stroke="${P.lank}" stroke-width="5"/>
  <path d="M44 30 q0 -4 6 -4 h30" stroke="${P.blanc}" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/>
  <line x1="42" y1="88" x2="98" y2="88" stroke="${P.lank}" stroke-width="4" stroke-linecap="round"/>
  <circle cx="70" cy="88" r="4.5" fill="url(#dpGold)" stroke="${P.lank}" stroke-width="1.5"/>
  ${pips(70, 54)}${pips(70, 122)}
</g>`;

/** Ruban madras légèrement ondulé, avec ourlets. */
const ribbon = (y: number, w: number): string => `
<g>
  <path d="M8 ${y + 4} Q ${w / 2} ${y - 6} ${w - 8} ${y + 4} L ${w - 8} ${y + 26} Q ${w / 2} ${y + 16} 8 ${y + 26} Z" fill="${P.woujBord}" transform="translate(0 5)"/>
  <path d="M8 ${y + 4} Q ${w / 2} ${y - 6} ${w - 8} ${y + 4} L ${w - 8} ${y + 26} Q ${w / 2} ${y + 16} 8 ${y + 26} Z" fill="url(#dpMadras)" stroke="${P.lank}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M14 ${y + 7} Q ${w / 2} ${y - 2} ${w - 14} ${y + 7}" stroke="${P.blanc}" stroke-width="2" stroke-dasharray="6 5" fill="none" opacity=".6"/>
  <path d="M14 ${y + 22} Q ${w / 2} ${y + 13} ${w - 14} ${y + 22}" stroke="${P.blanc}" stroke-width="2" stroke-dasharray="6 5" fill="none" opacity=".6"/>
</g>`;

/** Nom en trois couches : relief bois, contour, remplissage or avec reflet. */
const word = (x: number, y: number, size: number): string => {
  const t = (extra: string) =>
    `<text x="${x}" y="${y}" font-family="Lilita One" font-size="${size}" letter-spacing="1" ${extra}>Domino Péyi</text>`;
  return `
  ${t(`fill="${P.relief}" stroke="${P.relief}" stroke-width="16" stroke-linejoin="round" transform="translate(0 9)"`)}
  ${t(`fill="url(#dpWood)" stroke="url(#dpWood)" stroke-width="16" stroke-linejoin="round" transform="translate(0 5)"`)}
  ${t(`fill="${P.lank}" stroke="${P.lank}" stroke-width="16" stroke-linejoin="round"`)}
  ${t(`fill="url(#dpGold)" stroke="${P.krem}" stroke-width="3" paint-order="stroke"`)}
  <g clip-path="url(#dpHi)">${t(`fill="${P.blanc}" opacity=".28"`)}</g>`;
};

/** Logo complet (horizontal), pour l'écran de démarrage et l'accueil. */
export const logoSvg = (): string => `
<svg class="logo" viewBox="0 0 660 200" role="img" aria-label="Domino Péyi" xmlns="http://www.w3.org/2000/svg">
  ${defs()}
  <clipPath id="dpHi"><rect x="0" y="0" width="660" height="78"/></clipPath>
  ${ribbon(140, 660)}
  ${tileMark()}
  ${word(132, 118, 88)}
</svg>`;

/** Icône d'application carrée (512), sans texte : double-six sur madras. */
export const iconSvg = (maskable = false, square = false): string => {
  const s = maskable ? 0.72 : 0.92;
  const r = maskable || square ? '' : 'rx="112"';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  ${defs(4.2)}
  <radialGradient id="dpVig" cx=".5" cy=".45" r=".7"><stop offset=".55" stop-color="${P.noir}" stop-opacity="0"/><stop offset="1" stop-color="${P.ombre}" stop-opacity=".55"/></radialGradient>
  <rect width="512" height="512" ${r} fill="url(#dpMadras)"/>
  <rect width="512" height="512" ${r} fill="url(#dpVig)"/>
  <g transform="translate(256 262) scale(${(s * 2.55).toFixed(3)}) translate(-70 -90)">${tileMark()}</g>
</svg>`;
};
