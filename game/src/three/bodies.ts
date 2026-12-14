/* Corps sculptés, en unités de « rayon de tête » (tête centrée en 0,0,0).
   Pose de repos : assis bien droit, bras le long du corps légèrement écartés (pose en A).
   Le buste et les bras sont un seul maillage ; les mains en ont un chacune, plus fin. */
import { capsule, clip, ellipsoid, sphere, torus, type Shape, type V3 } from './sculpt';
const torusY = (c: V3, R: number, r: number, m: number, k: number) => torus(c, R, r, m, k, [0.12, 0, 0]);

export const B_SKIN = 0, B_TOP = 1, B_TOP2 = 2, B_SKIN2 = 3;

export interface Build {
  w: number; // carrure
  belly: number; // ventre
  sleeve: 'short' | 'long' | 'none';
  /** décolleté (épaules nues) */
  off?: boolean;
  female?: boolean;
  /** col de chemise, polo, ou rien (blouse, débardeur) */
  collar?: 'shirt' | 'polo' | 'none';
  /** volant autour de l'encolure (blouse) */
  ruffle?: boolean;
}

/** articulations (pose de repos) : utiles au squelette et aux poids */
export function joints(b: Build) {
  const W = b.w;
  const J: Record<string, V3> = {
    hips: [0, -4.1, -0.05],
    spine: [0, -3.2, -0.05],
    chest: [0, -2.3, -0.05],
    neck: [0, -1.45, -0.06],
    head: [0, -0.7, 0],
  };
  for (const [s, x] of [[1, 'L'], [-1, 'R']] as const) {
    J['shoulder.' + x] = [s * 1.18 * W, -1.82, -0.05];
    J['elbow.' + x] = [s * 1.62 * W, -3.05, 0.05];
    J['wrist.' + x] = [s * 1.9 * W, -4.2, 0.3];
  }
  return J;
}

export function torsoShapes(b: Build): Shape[] {
  const J = joints(b);
  const W = b.w, fem = b.female ? 1 : 0;
  const S: Shape[] = [];
  const top = b.off ? B_SKIN : B_TOP;
  // buste
  S.push(ellipsoid([0, -2.35, -0.05], [1.12 * W, 0.85, 0.72 * Math.max(1, W * 0.9)], top, 0));
  S.push(ellipsoid([0, -3.35, 0.0 + b.belly * 0.12], [1.02 * W + b.belly * 0.12, 1.0, 0.7 + b.belly * 0.22], B_TOP, 0.4));
  S.push(ellipsoid([0, -4.3, -0.05], [0.95 * W + b.belly * 0.08, 0.6, 0.68], B_TOP, 0.3));
  if (fem) for (const s of [-1, 1]) S.push(ellipsoid([s * 0.42, -2.55, 0.42], [0.36, 0.33, 0.3], top, 0.25));
  // épaules (trapèzes) et cou
  for (const s of [-1, 1]) S.push(capsule([s * 0.3, -1.55, -0.1], J[s > 0 ? 'shoulder.L' : 'shoulder.R'], 0.32, 0.34 * Math.sqrt(W), top, 0.3));
  S.push(capsule([0, -1.2, -0.08], [0, -1.9, -0.08], 0.4, 0.46, B_SKIN, 0.25));
  // décolleté : la peau du haut, puis le tissu en dessous
  if (b.off) S.push(clip(ellipsoid([0, -2.45, -0.05], [1.15 * W, 0.7, 0.76], B_TOP, 0.0), [0, 1, 0], -2.05, 0.02));
  const col = b.collar ?? (b.off || b.sleeve === 'none' ? 'none' : 'shirt');
  if (col !== 'none') {
    // col ouvert, boutons ; une poche sur la chemise
    for (const s of [-1, 1]) S.push(ellipsoid([s * 0.3, -1.72, 0.42], [0.3, 0.1, 0.2], B_TOP2, 0.02, [0.5, 0, s * 0.55]));
    const nb = col === 'polo' ? 2 : 4;
    for (let i = 0; i < nb; i++) S.push(sphere([0, -2.15 - i * 0.48, 0.74 + (i > 1 ? b.belly * 0.15 : 0)], 0.045, B_TOP2, 0.01));
    if (col === 'shirt') S.push(ellipsoid([0.5 * W, -2.25, 0.66], [0.22, 0.24, 0.05], B_TOP2, 0.01));
  }
  if (b.ruffle) S.push(torusY([0, -1.78, 0.02], 0.62 * W, 0.07, B_TOP2, 0.02));
  // bras
  for (const [s, x] of [[1, 'L'], [-1, 'R']] as const) {
    const sh = J['shoulder.' + x], el = J['elbow.' + x], wr = J['wrist.' + x];
    const armT = b.sleeve === 'none' ? B_SKIN : B_TOP;
    const r0 = 0.4 * Math.sqrt(W), r1 = 0.31 * Math.sqrt(W), r2 = 0.24;
    S.push(sphere(sh, r0 * 1.05, armT, 0.15));
    S.push(capsule(sh, el, r0, r1, B_SKIN, 0.12));
    S.push(capsule(el, wr, r1, r2, B_SKIN, 0.1));
    if (b.sleeve === 'short') {
      // manche courte : du haut du bras jusqu'à mi-bras, un peu plus large que le bras
      const mid: V3 = [sh[0] + (el[0] - sh[0]) * 0.5, sh[1] + (el[1] - sh[1]) * 0.5, sh[2] + (el[2] - sh[2]) * 0.5];
      S.push(capsule(sh, mid, r0 + 0.07, r0 * 0.9 + 0.07, B_TOP, 0.03));
      // revers roulé au bout de la manche
      const d: V3 = [el[0] - sh[0], el[1] - sh[1], el[2] - sh[2]];
      const L = Math.hypot(...d);
      const c: V3 = [mid[0] + (d[0] / L) * 0.02, mid[1] + (d[1] / L) * 0.02, mid[2] + (d[2] / L) * 0.02];
      S.push(capsule([c[0] - (d[0] / L) * 0.08, c[1] - (d[1] / L) * 0.08, c[2] - (d[2] / L) * 0.08], [c[0] + (d[0] / L) * 0.08, c[1] + (d[1] / L) * 0.08, c[2] + (d[2] / L) * 0.08], r0 * 0.9 + 0.12, r0 * 0.9 + 0.12, B_TOP2, 0.02));
    }
    if (b.sleeve === 'long') {
      S.push(capsule(sh, el, r0 + 0.06, r1 + 0.07, B_TOP, 0.03));
      S.push(capsule(el, [wr[0] - s * 0.04, wr[1] + 0.22, wr[2] - 0.03], r1 + 0.07, r2 + 0.06, B_TOP, 0.04));
    }
  }
  return S;
}

/** une main (droite si s = 1 côté +x), doigts légèrement fléchis, paume vers le corps */
export function handShapes(b: Build, x: 'L' | 'R'): Shape[] {
  const J = joints(b);
  const s = x === 'L' ? 1 : -1;
  const w = J['wrist.' + x];
  const S: Shape[] = [];
  const P = (dx: number, dy: number, dz: number): V3 => [w[0] + s * dx, w[1] + dy, w[2] + dz];
  S.push(capsule(P(0, 0.15, 0), P(0, -0.05, 0), 0.23, 0.24, B_SKIN, 0));
  S.push(ellipsoid(P(0.03, -0.34, 0.02), [0.16, 0.3, 0.28], B_SKIN, 0.1)); // paume (fine, de profil)
  // quatre doigts (de l'index à l'auriculaire, d'avant en arrière)
  const fz = [0.2, 0.07, -0.06, -0.18];
  const fl = [0.4, 0.45, 0.42, 0.33];
  fz.forEach((z, i) => {
    const r = i === 3 ? 0.06 : 0.072;
    const a = P(0.04, -0.52, z);
    const m = P(0.05, -0.52 - fl[i] * 0.55, z + 0.02);
    const t = P(0.0, -0.52 - fl[i], z + 0.05);
    S.push(capsule(a, m, r, r * 0.92, B_SKIN, 0.05));
    S.push(capsule(m, t, r * 0.92, r * 0.8, B_SKIN, 0.03));
  });
  // pouce, vers l'avant
  S.push(capsule(P(-0.02, -0.12, 0.15), P(-0.04, -0.3, 0.32), 0.075, 0.065, B_SKIN, 0.08));
  S.push(capsule(P(-0.04, -0.3, 0.32), P(-0.03, -0.46, 0.42), 0.065, 0.055, B_SKIN, 0.03));
  return S;
}
