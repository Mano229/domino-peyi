/* Têtes sculptées (en unités de « rayon de tête » : 1 = rayon du crâne).
   Repère : x à droite du perso, y en haut, z vers l'avant (le visage regarde +z). */
import { capsule, clip, ellipsoid, sphere, torus, type Shape, type V3 } from './sculpt';

export const SKIN = 0, LIP = 1, BEARD = 2, HAIR = 3, DEEP = 4, BROW = 5;

/** chaîne de capsules le long d'une courbe (sourire, sourcils, lèvres) */
export function chain(pts: V3[], r: (t: number) => number, m: number, k = 0, sub = false): Shape[] {
  const out: Shape[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const t0 = i / (pts.length - 1), t1 = (i + 1) / (pts.length - 1);
    const c = capsule(pts[i], pts[i + 1], r(t0), r(t1), m, k);
    out.push(sub ? { ...c, sub: true } : c);
  }
  return out;
}
/** courbe de sourire : y monte aux coins ; z suit la courbure du visage */
export function smileCurve(w: number, y: number, lift: number, z: number, n = 9): V3[] {
  const pts: V3[] = [];
  for (let i = 0; i < n; i++) {
    const u = -1 + (2 * i) / (n - 1);
    pts.push([u * w, y + lift * u * u, z - 0.22 * u * u * w]);
  }
  return pts;
}

export interface Face {
  /** sourire ouvert (dents visibles) */
  grin: boolean;
  beard?: 'full' | 'goatee' | 'stubble' | null;
  mustache?: boolean;
  /** calotte de cheveux (sous un chapeau : seulement les côtés) */
  hair?: 'short' | 'sides' | null;
  /** largeur de la mâchoire, rondeur des joues */
  jaw?: number;
  cheeks?: number;
  /** nez plus large/plus fin */
  nose?: number;
  female?: boolean;
  age?: number;
}

export function headShapes(F: Face): Shape[] {
  const J = F.jaw ?? 1, C = F.cheeks ?? 1, N = F.nose ?? 1, fem = F.female ? 1 : 0;
  const S: Shape[] = [];
  // crâne et visage
  S.push(ellipsoid([0, 0.1, -0.04], [0.9, 1.0, 0.96], SKIN));
  S.push(ellipsoid([0, -0.4, 0.14], [0.7 * J, 0.56, 0.74], SKIN, 0.32));
  S.push(sphere([0, -0.78 + fem * 0.04, 0.5], 0.25 - fem * 0.03, SKIN, 0.22)); // menton
  for (const s of [-1, 1]) {
    S.push(ellipsoid([s * 0.46, -0.1, 0.5], [0.3 * C, 0.24, 0.26], SKIN, 0.22)); // pommettes
    S.push(ellipsoid([s * 0.34, -0.44, 0.6], [0.22 * C, 0.2, 0.2], SKIN, 0.2)); // joues du sourire
    S.push(ellipsoid([s * 0.95, 0.0, -0.02], [0.1, 0.24, 0.17], SKIN, 0.06)); // oreilles
  }
  S.push(capsule([-0.5, 0.34, 0.6], [0.5, 0.34, 0.6], 0.13 - fem * 0.03, 0.13 - fem * 0.03, SKIN, 0.2)); // arcades
  // orbites
  for (const s of [-1, 1]) S.push({ ...ellipsoid([s * 0.33, 0.12, 0.84], [0.24, 0.17, 0.2], SKIN, 0.1), sub: true });
  // nez
  S.push(capsule([0, 0.16, 0.85], [0, -0.17, 1.02], 0.08 * N, 0.13 * N, SKIN, 0.1));
  S.push(sphere([0, -0.2, 1.01], 0.16 * N, SKIN, 0.08));
  for (const s of [-1, 1]) S.push(sphere([s * 0.15 * N, -0.25, 0.9], 0.11 * N, SKIN, 0.07));
  for (const s of [-1, 1]) S.push({ ...sphere([s * 0.09 * N, -0.33, 0.98], 0.035, DEEP, 0.02), sub: true }); // narines
  // bouche : un vrai sourire, coins relevés
  if (F.grin) {
    S.push(...chain(smileCurve(0.33, -0.53, 0.15, 0.95), (t) => 0.04 + 0.1 * Math.sin(Math.PI * t), SKIN, 0.04, true));
    S.push(...chain(smileCurve(0.31, -0.425, 0.13, 0.93, 7), () => 0.03, LIP, 0.035)); // lèvre du haut
    S.push(...chain(smileCurve(0.24, -0.66, 0.2, 0.88, 7), (t) => 0.02 + 0.03 * Math.sin(Math.PI * t), LIP, 0.04)); // lèvre du bas
  } else {
    S.push(...chain(smileCurve(0.24, -0.48, 0.07, 0.9, 7), (t) => 0.018 + 0.012 * Math.sin(Math.PI * t), SKIN, 0.03, true));
    S.push(...chain(smileCurve(0.23, -0.45, 0.06, 0.9, 7), (t) => 0.03 + 0.025 * Math.sin(Math.PI * t), LIP, 0.05));
    S.push(...chain(smileCurve(0.19, -0.53, 0.07, 0.87, 7), (t) => 0.03 + 0.035 * Math.sin(Math.PI * t), LIP, 0.05));
  }
  // cou
  S.push(capsule([0, -0.45, -0.06], [0, -1.6, -0.06], 0.42, 0.46, SKIN, 0.22));
  // barbe et moustache
  if (F.beard === 'full')
    S.push(clip(clip(ellipsoid([0, -0.66, 0.34], [0.66, 0.46, 0.56], BEARD, 0.05), [0, 1, 0.35], -0.44, 0.03), [0, 0, -1], 0.1, 0.04));
  if (F.beard === 'goatee') S.push(ellipsoid([0, -0.8, 0.62], [0.17, 0.16, 0.14], BEARD, 0.04));
  if (F.beard === 'stubble') S.push(clip(ellipsoid([0, -0.5, 0.2], [0.74, 0.58, 0.76], BEARD, 0.0), [0, 1, 0], -0.36, 0.03));
  if (F.mustache) {
    S.push(capsule([-0.3, -0.38, 0.9], [0, -0.33, 0.99], 0.06, 0.07, BEARD, 0.03));
    S.push(capsule([0.3, -0.38, 0.9], [0, -0.33, 0.99], 0.06, 0.07, BEARD, 0.03));
  }
  // cheveux
  if (F.hair === 'short') S.push(clip(ellipsoid([0, 0.13, -0.06], [0.95, 1.03, 1.0], HAIR, 0.02), [0, -1, 0.95], -0.12, 0.04)); // ligne des cheveux sur le front
  if (F.hair === 'sides') S.push(clip(clip(ellipsoid([0, 0.1, -0.06], [0.94, 1.0, 1.0], HAIR, 0.02), [0, 0.4, 1], 0.2, 0.03), [0, -1, 0], 0.12, 0.03));
  return S;
}

/** sourcils en arc, posés sur l'arcade (couleur : poils) */
export function browShapes(m: number, raise = 0, thick = 1): Shape[] {
  const out: Shape[] = [];
  for (const s of [-1, 1]) {
    const pts: V3[] = [];
    for (let i = 0; i < 6; i++) {
      const u = i / 5;
      pts.push([s * (0.14 + u * 0.36), 0.36 + raise + 0.07 * Math.sin(Math.PI * u) - 0.04 * u, 0.86 - 0.18 * u * u]);
    }
    out.push(...chain(pts, (t) => (0.05 - 0.025 * t) * thick, m, 0.02));
  }
  return out;
}

/** pièces séparées : yeux, sourcils, dents, intérieur de bouche (positions en rayon de tête) */
export function eyeSpots(): V3[] {
  return [
    [-0.32, 0.12, 0.7],
    [0.32, 0.12, 0.7],
  ];
}
export { torus };
