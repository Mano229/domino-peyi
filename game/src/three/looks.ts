/* Apparence 3D de chaque personnage, tirée de son portrait.
   Tout est construit en code (formes simples, style jouet) : aucun modèle à télécharger. */

export type Hair = 'none' | 'short' | 'grey' | 'braids' | 'locs' | 'twists';
export type Hat = 'none' | 'straw' | 'flatcap' | 'bucket' | 'captain' | 'capback' | 'wrap' | 'feathers';
export type Beard = 'none' | 'full' | 'goatee' | 'stubble';
export type Top = 'shirt' | 'blouse' | 'off' | 'tank' | 'suit' | 'polo' | 'sequin';
export type Pattern = 'plain' | 'madras' | 'floral' | 'denim' | 'sequin';

export interface Look {
  skin: string;
  build: number; // largeur du buste (1 = normal)
  head: number; // taille de tête
  hair: Hair;
  hairCol: string;
  hat: Hat;
  hatCol: string;
  hatCol2?: string;
  beard: Beard;
  beardCol: string;
  mustache?: boolean;
  brows: string;
  top: Top;
  topCol: string;
  pattern: Pattern;
  sleeve: 'short' | 'long' | 'none';
  under?: string; // tee-shirt sous la chemise ouverte
  collar?: string; // col d'une autre couleur
  glasses?: boolean;
  hoops?: boolean;
  chain?: boolean;
  scarf?: boolean;
  bowtie?: boolean;
  pick?: boolean; // cure-dent
  lips?: string;
  smile: number; // 0 neutre, 1 grand sourire
  age: number; // 0 jeune, 1 âgé (rides, épaules)
}

const MADRAS = 'madras';

export const LOOKS: Record<string, Look> = {
  papalolo: {
    skin: '#6e4028', build: 1.02, head: 1, hair: 'grey', hairCol: '#e9e6df', hat: 'straw', hatCol: '#d2a35a',
    beard: 'full', beardCol: '#eeebe4', mustache: true, brows: '#eeeae2', top: 'shirt', topCol: '#f4f1ea',
    pattern: 'plain', sleeve: 'short', scarf: true, smile: 0.7, age: 1,
  },
  manginette: {
    skin: '#7a4830', build: 0.92, head: 1, hair: 'grey', hairCol: '#b9b4ab', hat: 'wrap', hatCol: MADRAS,
    beard: 'none', beardCol: '#000', brows: '#2a1a12', top: 'blouse', topCol: '#f6f1e8', pattern: 'plain',
    sleeve: 'short', glasses: true, hoops: true, lips: '#8a4a42', smile: 0.25, age: 1,
  },
  tontongaby: {
    skin: '#6a3c25', build: 1.3, head: 1.08, hair: 'none', hairCol: '#000', hat: 'none', hatCol: '#000',
    beard: 'goatee', beardCol: '#b9b2a8', mustache: true, brows: '#1e130d', top: 'shirt', topCol: '#f2b632',
    pattern: 'floral', sleeve: 'short', chain: true, smile: 1, age: 0.6,
  },
  lucette: {
    skin: '#8a5236', build: 0.88, head: 1, hair: 'braids', hairCol: '#2a1812', hat: 'none', hatCol: '#000',
    beard: 'none', beardCol: '#000', brows: '#1d120c', top: 'off', topCol: '#ef6a1f', pattern: 'plain',
    sleeve: 'none', hoops: true, lips: '#8c3b33', smile: 0.35, age: 0,
  },
  tijo: {
    skin: '#7b492d', build: 0.95, head: 1, hair: 'twists', hairCol: '#22140d', hat: 'capback', hatCol: '#1f8a45',
    beard: 'goatee', beardCol: '#1b100a', brows: '#1b100a', top: 'tank', topCol: '#1f8a45', pattern: 'plain',
    sleeve: 'none', collar: '#f3ecd9', smile: 1, age: 0,
  },
  fanfan: {
    skin: '#6c3e28', build: 1, head: 1, hair: 'short', hairCol: '#2a1c14', hat: 'bucket', hatCol: '#3f74b8',
    beard: 'stubble', beardCol: '#8d877e', mustache: true, brows: '#1e140e', top: 'shirt', topCol: '#3a6fc0',
    pattern: 'denim', sleeve: 'long', under: '#eeeae2', smile: 0.4, age: 0.6,
  },
  dede: {
    skin: '#7d4a30', build: 0.9, head: 0.98, hair: 'short', hairCol: '#1d120c', hat: 'flatcap', hatCol: '#5b4434',
    beard: 'none', beardCol: '#000', mustache: true, brows: '#1a100a', top: 'polo', topCol: '#ef7a2c',
    pattern: 'plain', sleeve: 'short', pick: true, smile: 0.6, age: 0.4,
  },
  rosette: {
    skin: '#7a4630', build: 1.15, head: 1, hair: 'short', hairCol: '#2a1812', hat: 'feathers', hatCol: '#ec3f93',
    hatCol2: '#ffb3d6', beard: 'none', beardCol: '#000', brows: '#1d120c', top: 'sequin', topCol: '#e3458f',
    pattern: 'sequin', sleeve: 'none', hoops: true, chain: true, lips: '#b0306a', smile: 1, age: 0.4,
  },
  simeon: {
    skin: '#6e4029', build: 0.98, head: 1, hair: 'grey', hairCol: '#c9c6c0', hat: 'none', hatCol: '#000',
    beard: 'none', beardCol: '#cfcac2', mustache: true, brows: '#d8d4cc', top: 'suit', topCol: '#d9bf92',
    pattern: 'plain', sleeve: 'long', under: '#f4efe2', glasses: true, bowtie: true, smile: 0.15, age: 1,
  },
  tipaul: {
    skin: '#6f3f26', build: 0.95, head: 1, hair: 'locs', hairCol: '#2b1a10', hat: 'none', hatCol: '#000',
    beard: 'goatee', beardCol: '#1b100a', brows: '#1b100a', top: 'shirt', topCol: '#2f9a3c', pattern: 'plain',
    sleeve: 'short', collar: MADRAS, smile: 1, age: 0,
  },
  tatie: {
    skin: '#7a4630', build: 1.08, head: 1.03, hair: 'short', hairCol: '#22140d', hat: 'wrap', hatCol: 'madrasJ',
    beard: 'none', beardCol: '#000', brows: '#22140d', top: 'blouse', topCol: '#f6f0e4', pattern: 'plain',
    sleeve: 'short', hoops: true, lips: '#8e463c', smile: 0.6, age: 0.5,
  },
  sonson: {
    skin: '#5f3826', build: 1.02, head: 1, hair: 'grey', hairCol: '#ecebe6', hat: 'captain', hatCol: '#2d3a5c',
    hatCol2: '#d6a24a', beard: 'full', beardCol: '#f1efea', mustache: true, brows: '#efede7', top: 'shirt',
    topCol: '#4a78b4', pattern: 'denim', sleeve: 'long', under: '#f1ede4', chain: true, smile: 1, age: 1,
  },
};

/** Apparence de secours pour un joueur sans personnage (couleur du joueur). */
export function defaultLook(color: string): Look {
  return {
    skin: '#7a4a30', build: 1, head: 1, hair: 'short', hairCol: '#22140d', hat: 'none', hatCol: '#000',
    beard: 'none', beardCol: '#000', brows: '#1d120c', top: 'polo', topCol: color || '#f5b71c', pattern: 'plain',
    sleeve: 'short', smile: 0.5, age: 0.3,
  };
}
