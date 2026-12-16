/* Les 12 personnages sculptés : fiche (visage, carrure, vêtements, couleurs),
   précalcul des maillages (outil tools/bake-persos.mjs) et lecture dans le jeu.
   Unité : le rayon de la tête. La tête est centrée en (0,0,0), le visage regarde +z. */
import { BufferAttribute, BufferGeometry, Color } from 'three';
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js';
import { mesh, type Mesh, type V3 } from './sculpt';
import { browShapes, headShapes, BROW, type Face } from './heads';
import { handShapes, joints, torsoShapes, type Build } from './bodies';
import { LOOKS, type Look } from './looks';

export interface Perso {
  face: Face;
  build: Build;
  /** couleurs : peau, lèvres, barbe, cheveux, sourcils, tissu, détails du tissu */
  lip?: string;
  top2?: string;
}

export const PERSOS: Record<string, Perso> = {
  papalolo: { face: { grin: true, beard: 'full', mustache: true, hair: 'sides', age: 1 }, build: { w: 1, belly: 0.4, sleeve: 'short', collar: 'shirt' } },
  manginette: { face: { grin: false, female: true, hair: 'sides', age: 1, jaw: 0.92, cheeks: 1.05, nose: 0.95 }, build: { w: 0.92, belly: 0.3, sleeve: 'short', collar: 'none', ruffle: true, female: true } },
  tontongaby: { face: { grin: true, beard: 'goatee', mustache: true, hair: null, jaw: 1.18, cheeks: 1.25, nose: 1.15 }, build: { w: 1.28, belly: 1.0, sleeve: 'short', collar: 'shirt' } },
  lucette: { face: { grin: false, female: true, hair: 'short', jaw: 0.85, cheeks: 0.95, nose: 0.85 }, build: { w: 0.86, belly: 0, sleeve: 'none', off: true, female: true, collar: 'none' } },
  tijo: { face: { grin: true, beard: 'goatee', hair: 'short', jaw: 0.95, nose: 0.95 }, build: { w: 0.95, belly: 0, sleeve: 'none', collar: 'none', ruffle: true } },
  fanfan: { face: { grin: false, beard: 'stubble', mustache: true, hair: 'sides', age: 0.6, jaw: 1.02 }, build: { w: 1, belly: 0.2, sleeve: 'long', collar: 'shirt' } },
  dede: { face: { grin: false, mustache: true, hair: 'sides', jaw: 0.9, cheeks: 0.9, nose: 1.05 }, build: { w: 0.9, belly: 0, sleeve: 'short', collar: 'polo' } },
  rosette: { face: { grin: true, female: true, hair: 'short', cheeks: 1.15, jaw: 1.02 }, build: { w: 1.12, belly: 0.5, sleeve: 'none', off: true, female: true, collar: 'none' } },
  simeon: { face: { grin: false, mustache: true, hair: 'short', age: 1, jaw: 0.95 }, build: { w: 0.98, belly: 0.2, sleeve: 'long', collar: 'shirt' } },
  tipaul: { face: { grin: true, beard: 'goatee', hair: 'short', jaw: 0.95 }, build: { w: 0.95, belly: 0, sleeve: 'short', collar: 'shirt' }, top2: '#1f7a2c' },
  tatie: { face: { grin: false, female: true, hair: 'sides', cheeks: 1.15, jaw: 1.0 }, build: { w: 1.06, belly: 0.4, sleeve: 'short', collar: 'none', ruffle: true, female: true } },
  sonson: { face: { grin: true, beard: 'full', mustache: true, hair: 'sides', age: 1 }, build: { w: 1.02, belly: 0.3, sleeve: 'long', collar: 'shirt' } },
};

const shade = (h: string, k: number) => '#' + new Color(h).multiplyScalar(k).getHexString();

/** couleurs du visage : peau, lèvres, barbe, cheveux, profond, sourcils */
export function headPalette(L: Look, P: Perso): string[] {
  return [L.skin, P.lip || L.lips || shade(L.skin, 0.62), L.beardCol, L.hairCol, shade(L.skin, 0.4), L.brows];
}
/** couleurs du corps : peau, tissu, détails du tissu, peau */
export function bodyPalette(L: Look, P: Perso): string[] {
  const top = L.topCol.startsWith('#') ? L.topCol : '#d8261f';
  return [L.skin, top, P.top2 || shade(top, L.pattern === 'plain' && top !== '#f4f1ea' ? 0.82 : 0.9), L.skin];
}

/* ---------- précalcul ---------- */
export interface Part {
  n: string;
  m: Mesh;
}
/** allège un maillage (meshoptimizer) en gardant les formes, l'éclairage et les limites de couleur */
export async function simplify(m: Mesh, tris: number): Promise<Mesh> {
  await MeshoptSimplifier.ready;
  const nv = m.pos.length / 3;
  if (m.idx.length / 3 <= tris) return m;
  const attr = new Float32Array(nv * 7);
  for (let i = 0; i < nv; i++) {
    attr.set([m.nor[i * 3], m.nor[i * 3 + 1], m.nor[i * 3 + 2], m.col[i * 3], m.col[i * 3 + 1], m.col[i * 3 + 2], m.mat[i]], i * 7);
  }
  const [idx] = MeshoptSimplifier.simplifyWithAttributes(m.idx, m.pos, 3, attr, 7, [0.3, 0.3, 0.3, 2, 2, 2, 4], null, tris * 3, 0.05);
  const [remap, unique] = MeshoptSimplifier.compactMesh(idx);
  const pos = new Float32Array(unique * 3), nor = new Float32Array(unique * 3), col = new Float32Array(unique * 3), mat = new Uint8Array(unique);
  for (let i = 0; i < nv; i++) {
    const t = remap[i];
    if (t === 0xffffffff) continue;
    for (let k = 0; k < 3; k++) {
      pos[t * 3 + k] = m.pos[i * 3 + k];
      nor[t * 3 + k] = m.nor[i * 3 + k];
      col[t * 3 + k] = m.col[i * 3 + k];
    }
    mat[t] = m.mat[i];
  }
  return { pos, nor, col, mat, idx: new Uint32Array(idx) };
}

/** budget de triangles par pièce : léger pour les téléphones */
export const BUDGET: Record<string, number> = { head: 9000, torso: 5500, 'hand.L': 1400, 'hand.R': 1400 };

export async function bakeLight(id: string): Promise<Part[]> {
  const parts = bake(id);
  return Promise.all(parts.map(async (p) => ({ n: p.n, m: await simplify(p.m, BUDGET[p.n] || 4000) })));
}

export function bake(id: string, q = 1): Part[] {
  const L = LOOKS[id], P = PERSOS[id];
  const hp = headPalette(L, P), bp = bodyPalette(L, P);
  const head = mesh(headShapes(P.face).concat(browShapes(BROW, 0, L.age > 0.7 ? 1.35 : 1.1)), hp, [-1.3, -1.7, -1.2], [1.3, 1.35, 1.4], 0.034 * q);
  const torso = mesh(torsoShapes(P.build), bp, [-2.9, -5.0, -1.4], [2.9, -1.1, 1.8], 0.058 * q);
  const out: Part[] = [{ n: 'head', m: head }, { n: 'torso', m: torso }];
  for (const x of ['L', 'R'] as const) {
    const w = joints(P.build)['wrist.' + x];
    out.push({ n: 'hand.' + x, m: mesh(handShapes(P.build, x), bp, [w[0] - 0.7, w[1] - 1.4, w[2] - 0.8], [w[0] + 0.7, w[1] + 0.5, w[2] + 0.8], 0.03 * q) });
  }
  return out;
}

/* ---------- format binaire compact ---------- */
const QS = 4000;
export function encode(parts: Part[]): Uint8Array {
  const head: { n: string; nv: number; ni: number; big: boolean }[] = [];
  let size = 0;
  for (const p of parts) {
    const nv = p.m.pos.length / 3, ni = p.m.idx.length, big = nv > 65535;
    head.push({ n: p.n, nv, ni, big });
    size += nv * (6 + 3 + 3 + 1) + ni * (big ? 4 : 2);
    size += (4 - (size % 4)) % 4;
  }
  const json = new TextEncoder().encode(JSON.stringify(head));
  const pad = (4 - ((8 + json.length) % 4)) % 4;
  const buf = new Uint8Array(8 + json.length + pad + size + 64);
  const dv = new DataView(buf.buffer);
  dv.setUint32(0, 0x31505044, true); // « DPP1 »
  dv.setUint32(4, json.length, true);
  buf.set(json, 8);
  let o = 8 + json.length + pad;
  for (const p of parts) {
    const nv = p.m.pos.length / 3, big = nv > 65535;
    for (let i = 0; i < nv * 3; i++, o += 2) dv.setInt16(o, Math.round(p.m.pos[i] * QS), true);
    for (let i = 0; i < nv * 3; i++, o++) dv.setInt8(o, Math.round(p.m.nor[i] * 127));
    for (let i = 0; i < nv * 3; i++, o++) buf[o] = Math.round(Math.pow(Math.min(1, p.m.col[i]), 1 / 2.2) * 255);
    for (let i = 0; i < nv; i++, o++) buf[o] = p.m.mat[i];
    for (const ix of p.m.idx) {
      if (big) dv.setUint32(o, ix, true);
      else dv.setUint16(o, ix, true);
      o += big ? 4 : 2;
    }
    o += (4 - (o % 4)) % 4;
  }
  return buf.subarray(0, o);
}

export function decode(ab: ArrayBuffer): Record<string, BufferGeometry & { userData: { mat: Uint8Array } }> {
  const dv = new DataView(ab);
  if (dv.getUint32(0, true) !== 0x31505044) throw new Error('perso : format inconnu');
  const jl = dv.getUint32(4, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 8, jl))) as { n: string; nv: number; ni: number; big: boolean }[];
  let o = 8 + jl + ((4 - ((8 + jl) % 4)) % 4);
  const out: Record<string, BufferGeometry & { userData: { mat: Uint8Array } }> = {};
  for (const h of head) {
    const pos = new Float32Array(h.nv * 3), nor = new Float32Array(h.nv * 3), col = new Float32Array(h.nv * 3);
    for (let i = 0; i < h.nv * 3; i++, o += 2) pos[i] = dv.getInt16(o, true) / QS;
    for (let i = 0; i < h.nv * 3; i++, o++) nor[i] = dv.getInt8(o) / 127;
    for (let i = 0; i < h.nv * 3; i++, o++) col[i] = Math.pow(dv.getUint8(o) / 255, 2.2);
    const mat = new Uint8Array(ab.slice(o, o + h.nv));
    o += h.nv;
    const idx = h.big ? new Uint32Array(h.ni) : new Uint16Array(h.ni);
    for (let i = 0; i < h.ni; i++) {
      idx[i] = h.big ? dv.getUint32(o, true) : dv.getUint16(o, true);
      o += h.big ? 4 : 2;
    }
    o += (4 - (o % 4)) % 4;
    const g = new BufferGeometry() as BufferGeometry & { userData: { mat: Uint8Array } };
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('normal', new BufferAttribute(nor, 3));
    g.setAttribute('color', new BufferAttribute(col, 3));
    g.setIndex(new BufferAttribute(idx, 1));
    g.userData.mat = mat;
    out[h.n] = g;
  }
  return out;
}

/* ---------- poids de peau du buste : à quel os appartient chaque sommet ---------- */
function segDist(p: V3, a: V3, b: V3) {
  const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const ap = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
  const t = Math.max(0, Math.min(1, (ap[0] * ab[0] + ap[1] * ab[1] + ap[2] * ab[2]) / (ab[0] * ab[0] + ab[1] * ab[1] + ab[2] * ab[2])));
  return Math.hypot(ap[0] - ab[0] * t, ap[1] - ab[1] * t, ap[2] - ab[2] * t);
}
/** os : 0 hanches/dos, 1 poitrine, 2 cou, 3 bras G, 4 avant-bras G, 5 bras D, 6 avant-bras D */
export function torsoWeights(g: BufferGeometry, b: Build) {
  const J = joints(b);
  const pos = g.getAttribute('position');
  const n = pos.count;
  const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  const segs: [number, V3, V3, number][] = [
    [0, J.hips, J.spine, 1.05 * b.w],
    [1, J.spine, J.neck, 1.05 * b.w],
    [2, J.neck, [0, -0.9, -0.06], 0.45],
    [3, J['shoulder.L'], J['elbow.L'], 0.4],
    [4, J['elbow.L'], J['wrist.L'], 0.32],
    [5, J['shoulder.R'], J['elbow.R'], 0.4],
    [6, J['elbow.R'], J['wrist.R'], 0.32],
  ];
  for (let i = 0; i < n; i++) {
    const p: V3 = [pos.getX(i), pos.getY(i), pos.getZ(i)];
    const d = segs.map(([k, a, c, r]) => [k, segDist(p, a, c) - r] as [number, number]).sort((x, y) => x[1] - y[1]);
    // les deux os les plus proches, mélangés en douceur aux jointures
    const [a, c] = d;
    const wa = 1 / (1 + Math.exp((a[1] - c[1]) / 0.09));
    si[i * 4] = a[0];
    si[i * 4 + 1] = c[0];
    sw[i * 4] = wa;
    sw[i * 4 + 1] = 1 - wa;
  }
  g.setAttribute('skinIndex', new BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new BufferAttribute(sw, 4));
}

/** coordonnées de texture cylindriques (pour les tissus à motif) */
export function clothUV(g: BufferGeometry, rep = 3) {
  const pos = g.getAttribute('position');
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = ((Math.atan2(pos.getX(i), pos.getZ(i)) / (Math.PI * 2)) + 0.5) * rep * 2;
    uv[i * 2 + 1] = pos.getY(i) * rep * 0.35;
  }
  g.setAttribute('uv', new BufferAttribute(uv, 2));
}

/** sépare les triangles en deux groupes : peau (0) et tissu (1) */
export function splitCloth(g: BufferGeometry) {
  const mat = (g.userData as { mat: Uint8Array }).mat;
  const idx = g.getIndex()!;
  const a: number[] = [], c: number[] = [];
  for (let t = 0; t < idx.count; t += 3) {
    const v = [idx.getX(t), idx.getX(t + 1), idx.getX(t + 2)];
    const cloth = v.filter((x) => mat[x] === 1 || mat[x] === 2).length >= 2;
    (cloth ? c : a).push(...v);
  }
  const all = a.concat(c);
  g.setIndex(new BufferAttribute(idx.count > 65535 || all.some((x) => x > 65535) ? new Uint32Array(all) : new Uint16Array(all), 1));
  g.clearGroups();
  g.addGroup(0, a.length, 0);
  g.addGroup(a.length, c.length, 1);
}

/* ---------- persos « Hunyuan » : maillage 3D généré puis riggé dans Blender (format DPH1) ---------- */
export interface HyGeo {
  geo: BufferGeometry;
  bones: string[];
  joints: Record<string, [number, number, number]>;
}
/** DPH1 : en-tête JSON, positions f32, normales i8, uv u16, os u8×4, poids u8×4, indices */
export function decodeHy(ab: ArrayBuffer): HyGeo {
  const dv = new DataView(ab);
  if (dv.getUint32(0, true) !== 0x31485044) throw new Error('perso 3D : format inconnu');
  const jl = dv.getUint32(4, true);
  const h = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 8, jl))) as { nv: number; ni: number; bones: string[]; joints: HyGeo['joints']; ao?: number };
  let o = 8 + jl + ((4 - ((8 + jl) % 4)) % 4);
  const nv = h.nv;
  const pos = new Float32Array(ab.slice(o, o + nv * 12));
  o += nv * 12;
  const nor = new Float32Array(nv * 3);
  for (let i = 0; i < nv * 3; i++, o++) nor[i] = dv.getInt8(o) / 127;
  const uv = new Float32Array(nv * 2);
  for (let i = 0; i < nv * 2; i++, o += 2) uv[i] = dv.getUint16(o, true) / 65535;
  const si = new Uint16Array(nv * 4);
  for (let i = 0; i < nv * 4; i++, o++) si[i] = dv.getUint8(o);
  const sw = new Float32Array(nv * 4);
  for (let i = 0; i < nv * 4; i++, o++) sw[i] = dv.getUint8(o) / 255;
  const big = nv >= 65536;
  const idx = big ? new Uint32Array(h.ni) : new Uint16Array(h.ni);
  for (let i = 0; i < h.ni; i++, o += big ? 4 : 2) idx[i] = big ? dv.getUint32(o, true) : dv.getUint16(o, true);
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('normal', new BufferAttribute(nor, 3));
  g.setAttribute('uv', new BufferAttribute(uv, 2));
  g.setAttribute('skinIndex', new BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new BufferAttribute(sw, 4));
  g.setIndex(new BufferAttribute(idx, 1));
  // occlusion ambiante précalculée par sommet (creux sous le chapeau, le menton, les bras)
  if (h.ao && o + nv <= ab.byteLength) g.setAttribute('ao', new BufferAttribute(new Uint8Array(ab.slice(o, o + nv)), 1, true));
  return { geo: g, bones: h.bones, joints: h.joints };
}
