/* Sculpture par champs de distance (SDF) : des formes simples (boules, ellipsoïdes, capsules)
   fondues les unes dans les autres comme de l'argile, puis transformées en un maillage lisse
   d'un seul tenant (« surface nets »). Chaque forme porte une matière (couleur) ; la couleur d'un
   point vient des formes les plus proches, mélangées en douceur.
   Sert à fabriquer les personnages 3D sans aucun modèle externe. */
import { BufferAttribute, BufferGeometry, Color } from 'three';

export type V3 = [number, number, number];

export interface Shape {
  /** distance signée au point (négatif = dedans) */
  d(x: number, y: number, z: number): number;
  /** matière (indice de couleur) */
  m: number;
  /** douceur de la fusion avec ce qui précède (0 = arête vive) */
  k: number;
  /** soustraction (creuse) au lieu d'ajouter */
  sub?: boolean;
  /** cette forme ne compte pas pour la couleur */
  noColor?: boolean;
}

/* ---------- formes de base ---------- */
export function sphere(c: V3, r: number, m: number, k = 0): Shape {
  return { m, k, d: (x, y, z) => Math.hypot(x - c[0], y - c[1], z - c[2]) - r };
}
/** ellipsoïde (distance approchée, bonne près de la surface) */
export function ellipsoid(c: V3, r: V3, m: number, k = 0, rot?: V3): Shape {
  const R = rot ? rotMat(rot) : null;
  return {
    m,
    k,
    d: (x, y, z) => {
      let px = x - c[0], py = y - c[1], pz = z - c[2];
      if (R) [px, py, pz] = mul(R, px, py, pz);
      const k0 = Math.hypot(px / r[0], py / r[1], pz / r[2]);
      const k1 = Math.hypot(px / (r[0] * r[0]), py / (r[1] * r[1]), pz / (r[2] * r[2]));
      return k1 > 1e-9 ? (k0 * (k0 - 1)) / k1 : -Math.min(...r);
    },
  };
}
/** capsule à rayons variables (cône arrondi) de a à b */
export function capsule(a: V3, b: V3, ra: number, rb: number, m: number, k = 0): Shape {
  const ba: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const l2 = ba[0] * ba[0] + ba[1] * ba[1] + ba[2] * ba[2];
  return {
    m,
    k,
    d: (x, y, z) => {
      const pa: V3 = [x - a[0], y - a[1], z - a[2]];
      const h = Math.max(0, Math.min(1, (pa[0] * ba[0] + pa[1] * ba[1] + pa[2] * ba[2]) / l2));
      return Math.hypot(pa[0] - ba[0] * h, pa[1] - ba[1] * h, pa[2] - ba[2] * h) - (ra + (rb - ra) * h);
    },
  };
}
/** tore (anneau) couché dans le plan XZ, puis tourné */
export function torus(c: V3, R: number, r: number, m: number, k = 0, rot?: V3): Shape {
  const M = rot ? rotMat(rot) : null;
  return {
    m,
    k,
    d: (x, y, z) => {
      let px = x - c[0], py = y - c[1], pz = z - c[2];
      if (M) [px, py, pz] = mul(M, px, py, pz);
      return Math.hypot(Math.hypot(px, pz) - R, py) - r;
    },
  };
}
/** cylindre arrondi vertical (axe Y), puis tourné */
export function cylinder(c: V3, r: number, h: number, round: number, m: number, k = 0, rot?: V3): Shape {
  const M = rot ? rotMat(rot) : null;
  return {
    m,
    k,
    d: (x, y, z) => {
      let px = x - c[0], py = y - c[1], pz = z - c[2];
      if (M) [px, py, pz] = mul(M, px, py, pz);
      const dx = Math.hypot(px, pz) - r + round;
      const dy = Math.abs(py) - h / 2 + round;
      return Math.min(Math.max(dx, dy), 0) + Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) - round;
    },
  };
}
/** limite une forme à un demi-espace (n·p <= o) : pratique pour couper une barbe, une calotte */
export function clip(s: Shape, n: V3, o: number, soft = 0.01): Shape {
  const L = Math.hypot(...n);
  const nn: V3 = [n[0] / L, n[1] / L, n[2] / L];
  return { ...s, d: (x, y, z) => smax(s.d(x, y, z), nx(nn, x, y, z) - o, soft) };
}
const nx = (n: V3, x: number, y: number, z: number) => n[0] * x + n[1] * y + n[2] * z;
export function smin(a: number, b: number, k: number) {
  if (k <= 0) return Math.min(a, b);
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}
export function smax(a: number, b: number, k: number) {
  return -smin(-a, -b, k);
}
function rotMat([ax, ay, az]: V3): number[] {
  // inverse de Rz*Ry*Rx (on transforme le point dans le repère de la forme)
  const cx = Math.cos(-ax), sx = Math.sin(-ax), cy = Math.cos(-ay), sy = Math.sin(-ay), cz = Math.cos(-az), sz = Math.sin(-az);
  // Rx(-ax)*Ry(-ay)*Rz(-az)
  return [
    cy * cz, -cy * sz, sy,
    sx * sy * cz + cx * sz, -sx * sy * sz + cx * cz, -sx * cy,
    -cx * sy * cz + sx * sz, cx * sy * sz + sx * cz, cx * cy,
  ];
}
function mul(M: number[], x: number, y: number, z: number): V3 {
  return [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z];
}

/** champ total : les formes sont fusionnées dans l'ordre */
export function field(shapes: Shape[]) {
  return (x: number, y: number, z: number) => {
    let d = 1e9;
    for (const s of shapes) {
      const v = s.d(x, y, z);
      d = s.sub ? smax(d, -v, s.k) : smin(d, v, s.k);
    }
    return d;
  };
}

/* ---------- maillage : « surface nets » (un sommet par cellule traversée, des quads entre) ---------- */
export interface Mesh {
  pos: Float32Array;
  nor: Float32Array;
  col: Float32Array;
  idx: Uint32Array;
  mat: Uint8Array;
}

export function mesh(shapes: Shape[], palette: string[], min: V3, max: V3, cell: number): Mesh {
  const f = field(shapes);
  const nxC = Math.ceil((max[0] - min[0]) / cell) + 1;
  const nyC = Math.ceil((max[1] - min[1]) / cell) + 1;
  const nzC = Math.ceil((max[2] - min[2]) / cell) + 1;
  const N = nxC * nyC * nzC;
  const val = new Float32Array(N);
  const id = (i: number, j: number, k: number) => i + nxC * (j + nyC * k);
  for (let k = 0; k < nzC; k++)
    for (let j = 0; j < nyC; j++)
      for (let i = 0; i < nxC; i++) val[id(i, j, k)] = f(min[0] + i * cell, min[1] + j * cell, min[2] + k * cell);

  const vidx = new Int32Array(N).fill(-1);
  const P: number[] = [];
  const cube = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nzC - 1; k++)
    for (let j = 0; j < nyC - 1; j++)
      for (let i = 0; i < nxC - 1; i++) {
        let inside = 0;
        const v: number[] = [];
        for (let c = 0; c < 8; c++) {
          const w = val[id(i + cube[c][0], j + cube[c][1], k + cube[c][2])];
          v.push(w);
          if (w < 0) inside++;
        }
        if (inside === 0 || inside === 8) continue;
        // moyenne des points où la surface coupe les arêtes de la cellule
        let sx = 0, sy = 0, sz = 0, n = 0;
        for (const [a, b] of edges) {
          if (v[a] < 0 === v[b] < 0) continue;
          const t = v[a] / (v[a] - v[b]);
          sx += cube[a][0] + (cube[b][0] - cube[a][0]) * t;
          sy += cube[a][1] + (cube[b][1] - cube[a][1]) * t;
          sz += cube[a][2] + (cube[b][2] - cube[a][2]) * t;
          n++;
        }
        vidx[id(i, j, k)] = P.length / 3;
        P.push(min[0] + (i + sx / n) * cell, min[1] + (j + sy / n) * cell, min[2] + (k + sz / n) * cell);
      }
  // projection sur la surface (un pas de Newton) : plus net
  const g = (x: number, y: number, z: number): V3 => {
    const e = cell * 0.5;
    return [
      f(x + e, y, z) - f(x - e, y, z),
      f(x, y + e, z) - f(x, y - e, z),
      f(x, y, z + e) - f(x, y, z - e),
    ];
  };
  const nor = new Float32Array(P.length);
  for (let p = 0; p < P.length; p += 3) {
    for (let it = 0; it < 2; it++) {
      const d = f(P[p], P[p + 1], P[p + 2]);
      const gr = g(P[p], P[p + 1], P[p + 2]);
      const L = Math.hypot(...gr) || 1;
      const s = (d / L) * cell; // gr ≈ L, distance d en unités
      P[p] -= (gr[0] / L) * d;
      P[p + 1] -= (gr[1] / L) * d;
      P[p + 2] -= (gr[2] / L) * d;
      void s;
    }
    const gr = g(P[p], P[p + 1], P[p + 2]);
    const L = Math.hypot(...gr) || 1;
    nor[p] = gr[0] / L;
    nor[p + 1] = gr[1] / L;
    nor[p + 2] = gr[2] / L;
  }
  // faces : pour chaque arête de la grille qui traverse la surface, un quad entre les 4 cellules voisines
  const I: number[] = [];
  for (let k = 1; k < nzC - 1; k++)
    for (let j = 1; j < nyC - 1; j++)
      for (let i = 1; i < nxC - 1; i++) {
        const a = val[id(i, j, k)];
        for (let ax = 0; ax < 3; ax++) {
          const [di, dj, dk] = ax === 0 ? [1, 0, 0] : ax === 1 ? [0, 1, 0] : [0, 0, 1];
          if (i + di >= nxC || j + dj >= nyC || k + dk >= nzC) continue;
          const b = val[id(i + di, j + dj, k + dk)];
          if (a < 0 === b < 0) continue;
          // les 4 cellules qui partagent cette arête
          let q: number[];
          if (ax === 0) q = [id(i, j - 1, k - 1), id(i, j, k - 1), id(i, j, k), id(i, j - 1, k)];
          else if (ax === 1) q = [id(i - 1, j, k - 1), id(i, j, k - 1), id(i, j, k), id(i - 1, j, k)];
          else q = [id(i - 1, j - 1, k), id(i, j - 1, k), id(i, j, k), id(i - 1, j, k)];
          const vq = q.map((c) => vidx[c]);
          if (vq.some((x) => x < 0)) continue;
          const flip = (a < 0) !== (ax === 1);
          if (flip) I.push(vq[0], vq[1], vq[2], vq[0], vq[2], vq[3]);
          else I.push(vq[0], vq[2], vq[1], vq[0], vq[3], vq[2]);
        }
      }
  // couleur : mélange des matières des formes les plus proches
  const cols = palette.map((h) => new Color(h));
  const pos = new Float32Array(P);
  const col = new Float32Array(P.length);
  const mat = new Uint8Array(P.length / 3);
  const colored = shapes.filter((s) => !s.sub && !s.noColor);
  for (let p = 0, vi = 0; p < pos.length; p += 3, vi++) {
    let best = 1e9, bm = 0;
    const w = new Float32Array(cols.length);
    let ws = 0;
    for (const s of colored) {
      const d = Math.max(0, s.d(pos[p], pos[p + 1], pos[p + 2]));
      if (d < best) {
        best = d;
        bm = s.m;
      }
    }
    for (const s of colored) {
      const d = Math.max(0, s.d(pos[p], pos[p + 1], pos[p + 2]));
      const e = Math.exp(-(d - best) / (cell * 0.45));
      w[s.m] += e;
      ws += e;
    }
    let r = 0, gg = 0, bb = 0;
    for (let c = 0; c < cols.length; c++) {
      if (!w[c]) continue;
      r += cols[c].r * w[c];
      gg += cols[c].g * w[c];
      bb += cols[c].b * w[c];
    }
    col[p] = r / ws;
    col[p + 1] = gg / ws;
    col[p + 2] = bb / ws;
    mat[vi] = bm;
  }
  return { pos, nor, col, idx: new Uint32Array(I), mat };
}

export function toGeometry(m: Mesh): BufferGeometry {
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(m.pos, 3));
  g.setAttribute('normal', new BufferAttribute(m.nor, 3));
  g.setAttribute('color', new BufferAttribute(m.col, 3));
  g.setIndex(new BufferAttribute(m.idx, 1));
  return g;
}
