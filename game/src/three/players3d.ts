/* Les adversaires en 3D, assis derrière la table : ils respirent, clignent des yeux, réfléchissent,
   lèvent le domino, le claquent sur la table, frappent pour dire « je passe », parlent et fêtent.
   Un canvas transparent couvre l'écran de jeu, au-dessus de la table et sous l'interface.
   Un « cache » invisible a la forme de la table : le bas du corps disparaît derrière le bord,
   et seules les mains qui avancent au-dessus du tapis passent devant. */
import {
  ACESFilmicToneMapping,
  CanvasTexture,
  CapsuleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  LatheGeometry,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  OrthographicCamera,
  RepeatWrapping,
  Scene,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { LOOKS, defaultLook, type Look } from './looks';
import { PERSOS, clothUV, decode, decodeHy, splitCloth, torsoWeights, type HyGeo, type Perso } from './persos';
import { joints } from './bodies';
import { eyeSpots, smileCurve } from './heads';
import type { V3 } from './sculpt';
import { MOTIONS, MOTION_FIELDS } from './motions';
import type { Shared } from './table3d';
import { Bone, CatmullRomCurve3, Skeleton, SkinnedMesh, Texture, TextureLoader, TubeGeometry } from 'three';

type SculptGeo = Record<string, BufferGeometry & { userData: { mat: Uint8Array } }>;
interface Kit {
  keep?: (m: Material) => void;
  M: (
    color: string,
    o?: Partial<{ r: number; m: number; map: string; rep: number; side: boolean }>,
  ) => MeshStandardMaterial;
  G: <T extends BufferGeometry>(g: T) => T;
  mesh: (
    g: BufferGeometry,
    m: Material,
    p?: [number, number, number],
    s?: [number, number, number],
    r?: [number, number, number],
  ) => Mesh;
  white: Material;
  dark: Material;
  gold: Material;
  skin: Material;
  patterned: (col: string) => MeshStandardMaterial;
}

/* Le perso sculpté : un buste d'un seul tenant avec peau sur os (épaules, coudes),
   une tête et deux mains précises, montées sur des os. L'unité est le rayon de tête,
   ramenée à l'échelle des anciens persos (le rig est réduit de moitié). */
/** le domino tenu en main, caché tant qu'on ne joue pas */
function heldTile(K: Kit) {
  const tile = K.mesh(
    K.G(new RoundedBoxGeometry(0.4, 0.76, 0.12, 2, 0.04)),
    K.M('#ffffff', { map: 'tile', rep: 1, r: 0.35 }),
    [0.05, -0.75, 0.35],
    [1, 1, 1],
    [0.25, 0, 0],
  );
  tile.visible = false;
  return tile;
}

function buildSculpt(sc: SculptGeo, look: Look, P: Perso, K: Kit) {
  const { M, G, mesh, dark } = K;
  const J = joints(P.build);
  const root = new Group();
  const spine = new Group();
  spine.position.y = -1.2;
  root.add(spine);
  const rig = new Group();
  rig.scale.setScalar(0.5);
  rig.position.y = 2.49;
  spine.add(rig);
  const at = (b: Object3D, p: V3, parent: Object3D, pp: V3) => {
    b.position.set(p[0] - pp[0], p[1] - pp[1], p[2] - pp[2]);
    parent.add(b);
    return b;
  };
  const O: V3 = [0, 0, 0];
  const hips = at(new Bone(), J.hips, rig, O);
  const chest = at(new Bone(), J.spine, hips, J.hips);
  const neckB = at(new Bone(), J.neck, chest, J.spine);
  const headB = at(new Bone(), [0, -0.85, 0], neckB, J.neck);
  const arm = (x: 'L' | 'R') => {
    const sh = at(new Bone(), J['shoulder.' + x], chest, J.spine);
    const el = at(new Bone(), J['elbow.' + x], sh, J['shoulder.' + x]);
    const hand = at(new Bone(), J['wrist.' + x], el, J['elbow.' + x]);
    return { sh, el, hand };
  };
  const aL = arm('L'),
    aR = arm('R');
  rig.updateMatrixWorld(true);

  // buste : peau sur os
  const tg = sc.torso;
  torsoWeights(tg, P.build);
  const plain = look.pattern === 'plain';
  if (!plain) clothUV(tg, look.pattern === 'floral' ? 2 : 4);
  splitCloth(tg);
  const skinMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.55 });
  const clothMat = plain ? new MeshStandardMaterial({ vertexColors: true, roughness: 0.78 }) : K.patterned(look.topCol);
  const torso = new SkinnedMesh(tg, [skinMat, clothMat]);
  rig.add(torso);
  torso.bind(
    new Skeleton([
      hips as Bone,
      chest as Bone,
      neckB as Bone,
      aL.sh as Bone,
      aL.el as Bone,
      aR.sh as Bone,
      aR.el as Bone,
    ]),
  );
  torso.frustumCulled = false;
  // mains et tête : rigides, portées par leur os
  const handMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.5 });
  for (const [x, a] of [
    ['L', aL],
    ['R', aR],
  ] as const) {
    const h = new Mesh(sc['hand.' + x], handMat);
    const w = J['wrist.' + x];
    h.position.set(-w[0], -w[1], -w[2]);
    a.hand.add(h);
  }
  const head = new Group();
  head.position.set(0, 0.85, 0);
  headB.add(head);
  head.add(new Mesh(sc.head, new MeshStandardMaterial({ vertexColors: true, roughness: 0.52 })));
  // yeux : globe, iris, pupille, reflet, paupières
  const eyes: Object3D[] = [];
  for (const p of eyeSpots()) {
    const e = new Group();
    e.position.set(...p);
    e.add(mesh(G(new SphereGeometry(0.17, 24, 16)), M('#f7f4ee', { r: 0.15 })));
    e.add(mesh(G(new SphereGeometry(0.1, 16, 12)), M('#3b2114', { r: 0.1 }), [0, 0, 0.13], [1, 1, 0.45]));
    e.add(mesh(G(new SphereGeometry(0.05, 12, 8)), dark, [0, 0, 0.165], [1, 1, 0.4]));
    e.add(mesh(G(new SphereGeometry(0.022, 8, 6)), new MeshBasicMaterial({ color: '#ffffff' }), [0.035, 0.04, 0.175]));
    const skinL = M(look.skin, { r: 0.55 });
    e.add(
      mesh(
        G(new SphereGeometry(0.178, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.4)),
        skinL,
        [0, 0, 0],
        [1, 1, 1],
        [-0.2, 0, 0],
      ),
    );
    e.add(
      mesh(
        G(new SphereGeometry(0.176, 24, 12, 0, Math.PI * 2, Math.PI * 0.68, Math.PI * 0.32)),
        skinL,
        [0, 0, 0],
        [1, 1, 1],
        [0.25, 0, 0],
      ),
    );
    head.add(e);
    eyes.push(e);
  }
  // bouche
  const open = new Group();
  if (P.face.grin) {
    const tube = (w: number, y: number, l: number, z: number, r: number, m: Material) =>
      mesh(
        G(new TubeGeometry(new CatmullRomCurve3(smileCurve(w, y, l, z).map((p) => new Vector3(...p))), 20, r, 10)),
        m,
      );
    open.add(tube(0.3, -0.55, 0.14, 0.82, 0.1, M('#3a0d10', { r: 0.7 })));
    open.add(tube(0.28, -0.47, 0.13, 0.88, 0.05, M('#f6f2ea', { r: 0.25 })));
  } else {
    open.add(mesh(G(new SphereGeometry(0.16, 16, 10)), M('#3a0d10', { r: 0.7 }), [0, -0.5, 0.9], [1.4, 1, 0.4]));
    open.scale.y = 0.001;
  }
  head.add(open);
  // accessoires du cou
  if (look.scarf) {
    const sm = M('#ffffff', { map: 'madras', rep: 3 });
    chest.add(
      mesh(
        G(new TorusGeometry(0.5, 0.13, 12, 36)),
        sm,
        [0, -1.5 - J.spine[1], 0.1],
        [1.05, 1, 0.9],
        [Math.PI / 2 - 0.3, 0, 0],
      ),
    );
    const sm2 = M('#ffffff', { map: 'madras', rep: 1.5 });
    chest.add(mesh(G(new SphereGeometry(0.18, 16, 12)), sm2, [0.05, -1.72 - J.spine[1], 0.62], [1.2, 0.9, 0.8]));
    for (const [dx, rz] of [
      [-0.12, 0.35],
      [0.2, -0.3],
    ])
      chest.add(
        mesh(
          G(new CylinderGeometry(0.0, 0.2, 0.55, 16, 1, true)),
          sm2,
          [dx, -2.08 - J.spine[1], 0.66],
          [1, 1, 0.35],
          [0.25, 0, rz],
        ),
      );
  }
  if (look.chain)
    chest.add(
      mesh(
        G(new TorusGeometry(0.5 * P.build.w, 0.035, 6, 36)),
        K.gold,
        [0, -1.72 - J.spine[1], 0.25],
        [1, 1, 1],
        [1.2, 0, 0],
      ),
    );
  if (look.bowtie) {
    const bm = M('#a3672a', { r: 0.5 });
    for (const s of [-1, 1])
      chest.add(
        mesh(
          G(new CylinderGeometry(0.0, 0.14, 0.26, 4)),
          bm,
          [s * 0.12, -1.7 - J.spine[1], 0.55],
          [1, 1, 0.5],
          [0, 0, (s * Math.PI) / 2],
        ),
      );
  }
  // le domino tenu en main (main « R » du jeu = côté +x)
  const tile = heldTile(K);
  aL.hand.add(tile);
  const R: Arm = { sh: aL.sh as unknown as Group, el: aL.el as unknown as Group, hand: aL.hand, tile, side: 1 };
  const L: Arm = { sh: aR.sh as unknown as Group, el: aR.el as unknown as Group, hand: aR.hand, tile: null, side: -1 };
  return { root, spine, neck: neckB as unknown as Group, head, eyes, grin: null as Object3D | null, open, R, L, Rh: 1 };
}

/** perso généré (Hunyuan3D) et riggé dans Blender : un seul maillage texturé, os placés aux repères mesurés */
type Hy = HyGeo & { tex: Texture };
function buildHy(hy: Hy, K: Kit) {
  const root = new Group();
  const spine = new Group();
  spine.position.y = -1.2;
  root.add(spine);
  const rig = new Group();
  rig.scale.setScalar(0.5);
  rig.position.y = 2.49;
  spine.add(rig);
  const J = hy.joints;
  const par: Record<string, string> = {
    chest: 'hips',
    neck: 'chest',
    head: 'neck',
    'sh.L': 'chest',
    'el.L': 'sh.L',
    'hand.L': 'el.L',
    'sh.R': 'chest',
    'el.R': 'sh.R',
    'hand.R': 'el.R',
  };
  const B: Record<string, Bone> = {};
  for (const n of hy.bones) {
    const b = new Bone();
    const p = J[n],
      pp = par[n] ? J[par[n]] : [0, 0, 0];
    b.position.set(p[0] - pp[0], p[1] - pp[1], p[2] - pp[2]);
    (par[n] ? B[par[n]] : rig).add(b);
    B[n] = b;
  }
  rig.updateMatrixWorld(true);
  const mat = hyMaterial(hy.tex, !!hy.geo.getAttribute('ao'));
  K.keep?.(mat);
  const body = new SkinnedMesh(hy.geo, mat);
  rig.add(body);
  body.bind(new Skeleton(hy.bones.map((n) => B[n])));
  body.frustumCulled = false;
  // le domino tenu en main (main « R » du jeu = côté +x)
  const tile = heldTile(K);
  B['hand.L'].add(tile);
  const R: Arm = {
    sh: B['sh.L'] as unknown as Group,
    el: B['el.L'] as unknown as Group,
    hand: B['hand.L'],
    tile,
    side: 1,
  };
  const L: Arm = {
    sh: B['sh.R'] as unknown as Group,
    el: B['el.R'] as unknown as Group,
    hand: B['hand.R'],
    tile: null,
    side: -1,
  };
  const open = new Group();
  return {
    root,
    spine,
    neck: B.neck as unknown as Group,
    head: B.head as unknown as Group,
    eyes: [] as Object3D[],
    grin: null as Object3D | null,
    open,
    R,
    L,
    Rh: 1,
  };
}

export type Slot = 'A' | 'B' | 'C';
export interface SeatInfo {
  slot: Slot;
  seat: number;
  id: string | null;
  color: string;
}
export interface Anchor {
  x: number;
  rim: number;
  top: number;
  size: number;
}
export interface Players3D {
  /** vit dans la scène de la table (vue assise) */
  readonly shared: boolean;
  /** qui est assis où (les places sans personnage disparaissent) */
  seats(list: SeatInfo[]): void;
  /** à qui le tour (les ordis réfléchissent visiblement) */
  turn(seat: number | null, thinking: boolean): void;
  /** lève le domino puis le claque ; renvoie le délai avant que le domino quitte la main (ms) */
  /** pose un domino ; target = point visé à l'écran (le bras va vers lui) */
  play(seat: number, dur: number, lvl: number, target?: { x: number; y: number } | null): number;
  /** position à l'écran de la main qui tient le domino */
  handAt(seat: number): { x: number; y: number } | null;
  knock(seat: number): void;
  /** les deux mains mélangent les dominos pendant dur ms */
  mix(seat: number, dur: number): void;
  /** nombre de dominos debout devant ce joueur (dos tourné vers nous) */
  rack(seat: number, n: number): void;
  talk(seat: number): void;
  cheer(seat: number): void;
  sulk(seat: number): void;
  anchor(slot: Slot): Anchor | null;
  relayout(): void;
  dispose(): void;
}

/** crème des dominos (faces et dos) */
const CREAM = '#fbf6e6';

/* ---------- textures dessinées (madras, fleurs, jean, paille, paillettes) ---------- */
const texCache = new Map<string, CanvasTexture>();
function tex(kind: string): CanvasTexture {
  const hit = texCache.get(kind);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d')!;
  const R = (a: number) => Math.random() * a;
  if (kind === 'madras' || kind === 'madrasJ') {
    const j = kind === 'madrasJ';
    x.fillStyle = j ? '#f2c21b' : '#d8261f';
    x.fillRect(0, 0, 128, 128);
    const bands: [string, number, number][] = j
      ? [
          ['#d8261f', 10, 14],
          ['#d8261f', 70, 14],
          ['#1c1c1c', 44, 3],
          ['#2e9e45', 100, 6],
        ]
      : [
          ['#f2c21b', 12, 16],
          ['#2e9e45', 52, 10],
          ['#f2c21b', 80, 14],
          ['#1c1c1c', 106, 3],
          ['#ffffff', 40, 2],
        ];
    x.globalAlpha = 0.78;
    for (const [col, p, w] of bands) {
      x.fillStyle = col;
      x.fillRect(p, 0, w, 128);
      x.fillRect(0, p, 128, w);
    }
    x.globalAlpha = 1;
  } else if (kind === 'floral') {
    x.fillStyle = '#1e9c8a';
    x.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 26; i++) {
      x.fillStyle = ['#2f8f3a', '#46b04a'][i % 2];
      x.beginPath();
      x.ellipse(R(128), R(128), 12, 5, R(3), 0, 7);
      x.fill();
    }
    for (let i = 0; i < 12; i++) {
      const cx = R(128),
        cy = R(128),
        col = ['#e8352d', '#f7c21b', '#f07a2a', '#e84f8a'][i % 4];
      x.fillStyle = col;
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        x.beginPath();
        x.ellipse(cx + Math.cos(a) * 6, cy + Math.sin(a) * 6, 6, 4, a, 0, 7);
        x.fill();
      }
      x.fillStyle = '#ffe28a';
      x.beginPath();
      x.arc(cx, cy, 3, 0, 7);
      x.fill();
    }
  } else if (kind === 'denim') {
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 900; i++) {
      x.fillStyle = `rgba(0,0,40,${0.05 + R(0.12)})`;
      x.fillRect(R(128), R(128), 1 + R(3), 1);
    }
  } else if (kind === 'straw') {
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, 128, 128);
    for (let yy = 0; yy < 128; yy += 8)
      for (let xx = 0; xx < 128; xx += 8) {
        x.fillStyle = (xx + yy) % 16 ? 'rgba(90,50,10,.22)' : 'rgba(255,240,200,.25)';
        x.fillRect(xx, yy, 8, 8);
      }
  } else if (kind === 'sequin') {
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, 128, 128);
    for (let yy = 0; yy < 128; yy += 6)
      for (let xx = (yy / 6) % 2 ? 3 : 0; xx < 128; xx += 6) {
        x.fillStyle = `rgba(255,255,255,${0.3 + R(0.7)})`;
        x.beginPath();
        x.arc(xx, yy, 2.4, 0, 7);
        x.fill();
        x.fillStyle = 'rgba(120,0,60,.25)';
        x.fillRect(xx - 1, yy + 1.5, 2, 1);
      }
  } else if (kind === 'tile') {
    x.fillStyle = CREAM;
    x.fillRect(0, 0, 128, 128);
    x.fillStyle = '#c9bda0';
    x.fillRect(4, 62, 120, 4);
    x.fillStyle = '#1a1a1a';
    for (const [px, py] of [
      [30, 20],
      [98, 44],
      [64, 32],
      [30, 84],
      [98, 108],
      [30, 108],
      [98, 84],
    ]) {
      x.beginPath();
      x.arc(px, py, 9, 0, 7);
      x.fill();
    }
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  texCache.set(kind, t);
  return t;
}

/* ---------- persos sculptés : chargés à la demande, gardés en mémoire ---------- */
const sculptCache = new Map<string, SculptGeo | 'loading' | 'none'>();
function sculpted(id: string, ready: () => void): SculptGeo | undefined {
  if (!PERSOS[id]) return undefined;
  const c = sculptCache.get(id);
  if (c && c !== 'loading' && c !== 'none') return c;
  if (!c) {
    sculptCache.set(id, 'loading');
    fetch(new URL('persos/' + id + '.bin', document.baseURI).href)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('http ' + r.status))))
      .then((ab) => {
        sculptCache.set(id, decode(ab));
        ready();
      })
      .catch(() => sculptCache.set(id, 'none'));
  }
  return undefined;
}

/* Les modèles générés n'ont pas tous la même tête : on rapproche leur gabarit (hauteur au-dessus des épaules),
   en douceur et dans des bornes, pour une tablée homogène. */
function hyFit(id: string | null) {
  const h = id ? hyCache.get(id) : undefined;
  if (!h || typeof h === 'string') return 1;
  const m = h.joints.top[1] - h.joints['sh.L'][1];
  return m > 0.5 ? Math.min(1.3, Math.max(0.85, Math.pow(3.3 / m, 0.7))) : 1;
}

/* Finition des persos 3D : ombre de contact (AO), côtés adoucis là où la texture de face s'étire,
   lumière de contour chaude et légère profondeur de couleur. */
function hyMaterial(tex: Texture, ao: boolean) {
  const m = new MeshStandardMaterial({ map: tex, roughness: 0.58 });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vFace;\nvarying float vAo;' + (ao ? '\nattribute float ao;' : ''))
      .replace(
        '#include <beginnormal_vertex>',
        '#include <beginnormal_vertex>\nvFace = abs(normalize(objectNormal).z);\nvAo = ' + (ao ? 'ao' : '1.0') + ';',
      );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vFace;\nvarying float vAo;')
      .replace(
        '#include <map_fragment>',
        `{
          // la texture est projetée de face : sur les flancs elle s'étire, on l'y adoucit
          float side = 1.0 - smoothstep(0.1, 0.5, vFace);
          vec4 tc = texture2D(map, vMapUv, side * 2.5);
          diffuseColor *= tc;
          float l = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
          diffuseColor.rgb = mix(vec3(l), diffuseColor.rgb, 1.08);
          float occ = mix(0.5, 1.0, smoothstep(0.0, 0.9, vAo));
          diffuseColor.rgb *= occ;
        }`,
      )
      .replace(
        '#include <opaque_fragment>',
        `{
          vec3 vd = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);
          float fr = pow(1.0 - saturate(dot(normalize(normal), vd)), 3.0);
          // contour chaud teinté par la matière (effet peau / tissu éclairé par derrière), pas un liseré gris
          outgoingLight += diffuseColor.rgb * vec3(1.25, 0.95, 0.7) * fr * 0.55 * smoothstep(0.3, 1.0, vAo);
        }
        #include <opaque_fragment>`,
      );
  };
  m.customProgramCacheKey = () => 'hy' + (ao ? 1 : 0);
  return m;
}

/* ---------- persos générés en 3D (Hunyuan) : maillage + texture, chargés à la demande ---------- */
const HY_IDS = new Set(['dede', 'lucette', 'tijo', 'fanfan', 'rosette', 'tatie', 'tipaul', 'simeon', 'sonson', 'manginette', 'papalolo', 'tontongaby']);
const hyCache = new Map<string, Hy | 'loading' | 'none'>();
function hyModel(id: string, ready: () => void): Hy | undefined {
  if (!HY_IDS.has(id)) return undefined;
  const c = hyCache.get(id);
  if (c && c !== 'loading' && c !== 'none') return c;
  if (!c) {
    hyCache.set(id, 'loading');
    const base = new URL('persos/' + id + '.hy', document.baseURI).href;
    Promise.all([
      fetch(base + '.bin').then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('http ' + r.status)))),
      new TextureLoader().loadAsync(base + '.jpg'),
    ])
      .then(([ab, tex]) => {
        tex.colorSpace = SRGBColorSpace;
        tex.anisotropy = 4;
        hyCache.set(id, { ...decodeHy(ab), tex });
        ready();
      })
      .catch(() => hyCache.set(id, 'none'));
  }
  return undefined;
}

/* ---------- un personnage ---------- */
interface Arm {
  sh: Group;
  el: Group;
  hand: Object3D;
  tile: Mesh | null;
  side: 1 | -1;
}
interface Pose {
  lean: number;
  turnY: number;
  hX: number;
  hY: number;
  hZ: number;
  rX: number;
  rZ: number;
  rE: number;
  /** torsion du bras (autour de l'axe X du parent après la levée) */
  rY: number;
  lX: number;
  lZ: number;
  lE: number;
  lY: number;
  mouth: number;
  bounce: number;
}
const REST: Pose = {
  lean: 0.02,
  turnY: 0,
  hX: -0.22,
  hY: 0,
  hZ: 0,
  rX: -0.08,
  rZ: 0.08,
  rE: -0.25,
  rY: 0,
  lX: -0.08,
  lZ: 0.08,
  lE: -0.25,
  lY: 0,
  mouth: 0,
  bounce: 0,
};
/** geste HY-Motion : entrée douce depuis la pose courante, sortie vers le repos */
function motionKeys(name: string, lead = 300, tail = 600): Key[] {
  const rows = MOTIONS[name];
  if (!rows) return [[0, {}]];
  const keys: Key[] = [[0, {}]];
  for (const r of rows) {
    const p: Partial<Pose> = {};
    MOTION_FIELDS.forEach((f, i) => (p[f] = r[i + 1]));
    keys.push([r[0] + lead, p]);
  }
  keys.push([rows[rows.length - 1][0] + lead + tail, {}]);
  return keys;
}
const MUSE = ['gratte_tete', 'tapote', 'menton'];
type Key = [number, Partial<Pose>];
interface Act {
  t0: number;
  keys: Key[];
  end: number;
  fx?: (t: number) => Partial<Pose>;
  /** le domino reste dans la main jusqu'à ce moment (ms) */
  tileUntil?: number;
}
interface Char {
  seat: number;
  slot: Slot;
  id: string;
  root: Group;
  spine: Group;
  neck: Group;
  head: Group;
  eyes: Object3D[];
  grin: Object3D | null;
  open: Object3D;
  R: Arm;
  L: Arm;
  pose: Pose;
  act: Act | null;
  think: boolean;
  blinkAt: number;
  blink: number;
  phase: number;
  yaw: number;
  mats: Material[];
  geos: BufferGeometry[];
  rack: Group;
  rackN: number;
  /** prochain geste de réflexion (personnages à vrai squelette) */
  museAt?: number;
  /** vitesses du ressort de pose */
  vel?: Partial<Record<keyof Pose, number>>;
}

function buildChar(
  look: Look,
  seed: number,
  sc?: SculptGeo,
  sid?: string,
  hy?: Hy,
): Omit<
  Char,
  'seat' | 'slot' | 'id' | 'pose' | 'act' | 'think' | 'blinkAt' | 'blink' | 'phase' | 'yaw' | 'rack' | 'rackN'
> {
  const mats: Material[] = [];
  const geos: BufferGeometry[] = [];
  const M = (color: string, o: Partial<{ r: number; m: number; map: string; rep: number; side: boolean }> = {}) => {
    const mat = new MeshStandardMaterial({ color: new Color(color), roughness: o.r ?? 0.62, metalness: o.m ?? 0 });
    if (o.map) {
      const t = tex(o.map).clone();
      t.needsUpdate = true;
      t.repeat.set(o.rep ?? 2, o.rep ?? 2);
      mat.map = t;
    }
    if (o.side) mat.side = DoubleSide;
    mats.push(mat);
    return mat;
  };
  const G = <T extends BufferGeometry>(g: T) => {
    geos.push(g);
    return g;
  };
  const mesh = (
    g: BufferGeometry,
    m: Material,
    p?: [number, number, number],
    s?: [number, number, number],
    r?: [number, number, number],
  ) => {
    const o = new Mesh(g, m);
    if (p) o.position.set(...p);
    if (s) o.scale.set(...s);
    if (r) o.rotation.set(...r);
    return o;
  };
  const patterned = (col: string) =>
    col === 'madras' || col === 'madrasJ'
      ? M('#ffffff', { map: col, rep: 2 })
      : look.pattern === 'floral'
        ? M('#ffffff', { map: 'floral', rep: 2 })
        : look.pattern === 'denim'
          ? M(col, { map: 'denim', rep: 3, r: 0.85 })
          : look.pattern === 'sequin'
            ? M(col, { map: 'sequin', rep: 4, r: 0.35, m: 0.35 })
            : M(col, { r: 0.75 });

  const skin = M(look.skin, { r: 0.5 });
  const skinDk = M(new Color(look.skin).multiplyScalar(0.82).getStyle(), { r: 0.55 });
  const cloth = patterned(look.topCol);
  const gold = M('#e0a93a', { r: 0.28, m: 0.85 });
  const dark = M('#1a0f0a', { r: 0.4 });
  const white = M('#fbfaf6', { r: 0.3 });
  const hairM = M(look.hairCol, { r: 0.9 });
  const B = look.build;

  const built = hy
    ? buildHy(hy, { M, G, mesh, white, dark, gold, skin, patterned, keep: (m: Material) => void mats.push(m) })
    : sc
      ? sculptBody()
      : proceduralBody();
  const { root, spine, neck, head, eyes, grin, open, R, L, Rh } = built;
  // perso généré : tout est déjà dans le maillage (chapeau, cheveux, bijoux) — les accessoires vont dans un groupe hors scène
  const acc: Object3D = hy ? new Group() : head;
  function proceduralBody() {
    const root = new Group();
    const spine = new Group();
    spine.position.y = -1.2;
    root.add(spine);

    /* buste : un tour de potier, aplati d'avant en arrière */
    const prof = (pts: [number, number][]) =>
      G(
        new LatheGeometry(
          pts.map(([r, y]) => new Vector2(r, y)),
          22,
        ),
      );
    const bodyPts: [number, number][] = [
      [0, -0.6],
      [0.5, -0.6],
      [0.55, 0.3],
      [0.6, 1.05],
      [0.6, 1.42],
      [0.5, 1.66],
      [0.3, 1.8],
      [0.15, 1.84],
    ];
    const flat = (o: Object3D) => {
      o.scale.set(B, 1, 0.74);
      return o;
    };
    if (look.top === 'off' || look.top === 'sequin') {
      spine.add(
        flat(
          mesh(
            prof(
              bodyPts.slice(0, 4).concat([
                [0.61, 1.42],
                [0, 1.42],
              ] as [number, number][]),
            ),
            cloth,
          ),
        ),
      );
      spine.add(
        flat(
          mesh(
            prof([
              [0, 1.4],
              [0.61, 1.4],
              [0.5, 1.66],
              [0.3, 1.8],
              [0.15, 1.84],
            ]),
            skin,
          ),
        ),
      );
      // volant du haut
      const ruf = mesh(G(new TorusGeometry(0.6, 0.07, 6, 28)), cloth, [0, 1.42, 0], [B, 0.74, 1], [Math.PI / 2, 0, 0]);
      spine.add(ruf);
    } else {
      spine.add(flat(mesh(prof(bodyPts), cloth)));
    }
    // col, encolure, détails du haut
    if (look.top === 'blouse') {
      spine.add(
        mesh(G(new TorusGeometry(0.3, 0.06, 6, 22)), white, [0, 1.74, 0], [B, 0.8, 1], [Math.PI / 2 - 0.15, 0, 0]),
      );
    }
    if (look.under) {
      spine.add(
        mesh(
          G(new SphereGeometry(0.2, 14, 10)),
          M(look.under, { r: 0.8 }),
          [0, 1.56, 0.36 * 0.74 + 0.02],
          [1, 1.3, 0.35],
        ),
      );
    }
    if (look.top === 'shirt' || look.top === 'polo' || look.top === 'suit') {
      const colM = look.collar ? patterned(look.collar) : look.top === 'suit' ? M(look.under || '#ffffff') : cloth;
      for (const s of [-1, 1]) {
        const col = mesh(
          G(new RoundedBoxGeometry(0.28, 0.07, 0.2, 2, 0.03)),
          colM,
          [s * 0.17, 1.78, 0.16],
          [1, 1, 1],
          [0.5, s * 0.5, s * -0.55],
        );
        spine.add(col);
      }
    }
    if (look.top === 'suit') {
      for (const s of [-1, 1])
        spine.add(
          mesh(
            G(new RoundedBoxGeometry(0.14, 0.62, 0.05, 2, 0.02)),
            cloth,
            [s * 0.17, 1.4, 0.44],
            [1, 1, 1],
            [0.08, 0, s * 0.32],
          ),
        );
    }
    if (look.top === 'tank') {
      spine.add(
        mesh(
          G(new TorusGeometry(0.27, 0.04, 6, 22)),
          M(look.collar || '#ffffff'),
          [0, 1.74, 0.02],
          [B, 0.85, 1],
          [Math.PI / 2 - 0.2, 0, 0],
        ),
      );
      // les épaules nues
      for (const s of [-1, 1])
        spine.add(mesh(G(new SphereGeometry(0.2, 12, 10)), skin, [s * 0.5 * B, 1.55, 0], [1, 0.8, 0.9]));
    }
    if (look.chain)
      spine.add(mesh(G(new TorusGeometry(0.24, 0.018, 6, 30)), gold, [0, 1.66, 0.14], [B, 1, 1], [1.25, 0, 0]));
    if (look.scarf) {
      const sc = M('#ffffff', { map: 'madras', rep: 1.5 });
      spine.add(
        mesh(G(new TorusGeometry(0.2, 0.08, 8, 20)), sc, [0, 1.8, 0.02], [1, 1, 1], [Math.PI / 2 - 0.25, 0, 0]),
      );
      spine.add(mesh(G(new SphereGeometry(0.11, 10, 8)), sc, [0.06, 1.66, 0.25], [1.2, 1, 0.8]));
      spine.add(mesh(G(new CapsuleGeometry(0.06, 0.22, 4, 8)), sc, [0.02, 1.52, 0.28], [1, 1, 0.6], [0.2, 0, 0.35]));
    }
    if (look.bowtie) {
      const bm = M('#a3672a', { r: 0.5 });
      for (const s of [-1, 1])
        spine.add(
          mesh(
            G(new CylinderGeometry(0.0, 0.08, 0.14, 4)),
            bm,
            [s * 0.06, 1.74, 0.24],
            [1, 1, 0.5],
            [0, 0, (s * Math.PI) / 2],
          ),
        );
    }

    /* bras */
    const sleeveM = look.sleeve === 'none' ? skin : cloth;
    const foreM = look.sleeve === 'long' ? cloth : skin;
    const mkArm = (side: 1 | -1, holds: boolean): Arm => {
      const sh = new Group();
      sh.position.set(side * 0.56 * B, 1.5, 0);
      spine.add(sh);
      sh.add(mesh(G(new SphereGeometry(0.16 * Math.sqrt(B), 12, 10)), sleeveM, [0, -0.02, 0]));
      sh.add(mesh(G(new CapsuleGeometry(0.14 * Math.sqrt(B), 0.42, 4, 10)), sleeveM, [0, -0.3, 0]));
      if (look.sleeve === 'short') sh.add(mesh(G(new CapsuleGeometry(0.115, 0.12, 4, 10)), skin, [0, -0.5, 0]));
      const el = new Group();
      el.position.y = -0.6;
      sh.add(el);
      el.add(mesh(G(new CapsuleGeometry(0.12, 0.38, 4, 10)), foreM, [0, -0.24, 0]));
      if (look.sleeve === 'long') el.add(mesh(G(new CylinderGeometry(0.11, 0.11, 0.08, 10)), skin, [0, -0.47, 0]));
      const hand = new Group();
      hand.position.y = -0.56;
      el.add(hand);
      hand.add(mesh(G(new SphereGeometry(0.13, 12, 10)), skin, [0, 0, 0], [0.95, 1.1, 0.8]));
      hand.add(
        mesh(
          G(new CapsuleGeometry(0.045, 0.08, 4, 6)),
          skin,
          [side * -0.1, 0.02, 0.06],
          [1, 1, 1],
          [0.4, 0, side * 0.6],
        ),
      );
      let tile: Mesh | null = null;
      if (holds) {
        const tm = M('#ffffff', { map: 'tile', rep: 1, r: 0.35 });
        tile = mesh(G(new RoundedBoxGeometry(0.2, 0.38, 0.06, 2, 0.02)), tm, [0, -0.12, 0.1], [1, 1, 1], [0.25, 0, 0]);
        tile.visible = false;
        hand.add(tile);
      }
      return { sh, el, hand, tile, side };
    };
    const R = mkArm(1, true);
    const L = mkArm(-1, false);

    /* cou et tête */
    const neck = new Group();
    neck.position.y = 1.76;
    spine.add(neck);
    neck.add(mesh(G(new CylinderGeometry(0.15, 0.17, 0.3, 12)), skin, [0, 0.1, 0]));
    const head = new Group();
    const Rh = 0.52 * look.head;
    head.position.y = 0.24 + Rh * 0.95;
    neck.add(head);
    head.add(mesh(G(new SphereGeometry(Rh, 28, 20)), skin, [0, 0, 0], [0.94, 1.06, 0.95]));
    head.add(mesh(G(new SphereGeometry(Rh * 0.62, 18, 12)), skin, [0, -Rh * 0.42, Rh * 0.22], [1.1, 0.8, 1])); // mâchoire
    for (const s of [-1, 1])
      head.add(mesh(G(new SphereGeometry(Rh * 0.17, 10, 8)), skin, [s * Rh * 0.93, -Rh * 0.02, 0], [0.5, 1, 0.8]));
    head.add(mesh(G(new SphereGeometry(Rh * 0.16, 14, 10)), skinDk, [0, -Rh * 0.12, Rh * 0.97], [1.25, 0.9, 1])); // nez
    const eyes: Object3D[] = [];
    for (const s of [-1, 1]) {
      const e = new Group();
      e.position.set(s * Rh * 0.34, Rh * 0.12, Rh * 0.83);
      e.add(mesh(G(new SphereGeometry(Rh * 0.17, 14, 10)), white, [0, 0, 0], [1, 1.1, 0.6]));
      e.add(
        mesh(
          G(new SphereGeometry(Rh * 0.1, 12, 8)),
          M('#3a2014', { r: 0.25 }),
          [0, -Rh * 0.01, Rh * 0.08],
          [1, 1, 0.5],
        ),
      );
      e.add(mesh(G(new SphereGeometry(Rh * 0.05, 8, 6)), dark, [0, -Rh * 0.01, Rh * 0.12], [1, 1, 0.5]));
      e.add(mesh(G(new SphereGeometry(Rh * 0.02, 6, 4)), white, [Rh * 0.03, Rh * 0.03, Rh * 0.13]));
      head.add(e);
      eyes.push(e);
      const brow = mesh(
        G(new CapsuleGeometry(Rh * 0.045, Rh * 0.22, 4, 6)),
        M(look.brows, { r: 0.9 }),
        [s * Rh * 0.34, Rh * 0.37, Rh * 0.86],
        [1, 1, 1],
        [0, 0, Math.PI / 2 + s * (look.age > 0.7 ? 0.15 : 0.08)],
      );
      head.add(brow);
    }
    // bouche : sourire fermé, ou grand sourire ouvert (dents)
    let grin: Object3D | null = null;
    const lips = M(look.lips || new Color(look.skin).multiplyScalar(0.55).getStyle(), { r: 0.45 });
    if (look.smile < 0.8) {
      grin = mesh(
        G(new TorusGeometry(Rh * 0.2, Rh * 0.035, 6, 18, Math.PI * (0.5 + look.smile * 0.5))),
        lips,
        [0, -Rh * 0.42, Rh * 0.97],
        [1.1, 0.6 + look.smile * 0.5, 1],
        [0.2, 0, Math.PI + (Math.PI * (0.5 - look.smile * 0.5)) / 2],
      );
      head.add(grin);
    }
    const open = new Group();
    open.position.set(0, -Rh * 0.45, Rh * 0.93);
    open.add(
      mesh(
        G(new SphereGeometry(Rh * 0.3, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)),
        M('#5a1a1e', { r: 0.6 }),
        [0, Rh * 0.08, 0],
        [1.25, 0.95, 0.42],
      ),
    );
    open.add(
      mesh(
        G(new SphereGeometry(Rh * 0.12, 10, 6)),
        M('#d0565a', { r: 0.6 }),
        [0, -Rh * 0.12, Rh * 0.06],
        [1.6, 0.6, 0.4],
      ),
    );
    open.add(
      mesh(G(new RoundedBoxGeometry(Rh * 0.6, Rh * 0.1, Rh * 0.06, 2, Rh * 0.03)), white, [0, Rh * 0.03, Rh * 0.08]),
    );
    open.add(
      mesh(
        G(new TorusGeometry(Rh * 0.31, Rh * 0.035, 6, 20, Math.PI)),
        lips,
        [0, Rh * 0.08, Rh * 0.03],
        [1.18, 1, 1],
        [0, 0, Math.PI],
      ),
    );
    head.add(open);
    open.scale.y = look.smile >= 0.8 ? 1 : 0.001;
    return { root, spine, neck, head, eyes, grin, open, R, L, Rh };
  }
  function sculptBody() {
    return buildSculpt(sc!, look, PERSOS[sid!], { M, G, mesh, white, dark, gold, skin, patterned });
  }

  // pilosité (déjà sculptée dans la tête des persos sculptés)
  const beardM = M(look.beardCol, { r: 0.95 });
  if (!sc && (look.beard === 'full' || look.beard === 'stubble')) {
    const st = look.beard === 'stubble';
    const bm = st ? M(new Color(look.skin).lerp(new Color(look.beardCol), 0.45).getStyle(), { r: 0.95 }) : beardM;
    acc.add(
      mesh(
        G(new SphereGeometry(Rh * 0.98, 22, 14, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38)),
        bm,
        [0, Rh * (st ? 0.0 : -0.1), Rh * (st ? 0.01 : 0.04)],
        [st ? 0.97 : 1.0, st ? 1.03 : 1.2, st ? 0.97 : 0.9],
      ),
    );
  }
  if (!sc && look.beard === 'goatee')
    acc.add(mesh(G(new SphereGeometry(Rh * 0.16, 10, 8)), beardM, [0, -Rh * 0.8, Rh * 0.62], [1, 1.2, 0.8]));
  if (!sc && look.mustache)
    acc.add(
      mesh(
        G(new CapsuleGeometry(Rh * 0.06, Rh * 0.28, 4, 8)),
        beardM,
        [0, -Rh * 0.27, Rh * 0.96],
        [1, 1, 0.7],
        [0, 0, Math.PI / 2],
      ),
    );
  if (look.pick)
    acc.add(
      mesh(
        G(new CylinderGeometry(0.008, 0.008, Rh * 0.5, 4)),
        M('#d7b37a'),
        [Rh * 0.3, -Rh * 0.48, Rh * 0.98],
        [1, 1, 1],
        [0.2, 0, 1.2],
      ),
    );

  // cheveux
  const hatted = look.hat !== 'none' && look.hat !== 'feathers';
  const cap = (scale = 1.05, part = 0.42) =>
    mesh(
      G(new SphereGeometry(Rh * scale, 22, 12, 0, Math.PI * 2, 0, Math.PI * part)),
      hairM,
      [0, Rh * 0.02, -Rh * 0.06],
      [0.96, 1.05, 0.98],
      [-0.42, 0, 0],
    );
  if (sc) {
    /* cheveux courts déjà sculptés */
  } else if (hatted && look.hat !== 'capback') {
    if (look.hair !== 'none')
      for (const s of [-1, 1])
        acc.add(
          mesh(G(new SphereGeometry(Rh * 0.3, 10, 8)), hairM, [s * Rh * 0.8, Rh * 0.3, -Rh * 0.15], [0.45, 0.75, 1]),
        );
  } else {
    if (look.hair === 'short' || look.hair === 'grey') acc.add(cap(1.04, 0.42));
    if (look.hair === 'twists' || look.hair === 'locs' || look.hair === 'braids') acc.add(cap(1.05, 0.46));
  }
  if (look.hair === 'twists')
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2,
        b = 0.25 + (i % 3) * 0.22;
      acc.add(
        mesh(G(new SphereGeometry(Rh * 0.13, 8, 6)), hairM, [
          Math.cos(a) * Math.sin(b) * Rh,
          Math.cos(b) * Rh * 1.05,
          Math.sin(a) * Math.sin(b) * Rh,
        ]),
      );
    }
  if (look.hair === 'locs' || look.hair === 'braids') {
    const n = look.hair === 'locs' ? 22 : 30;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      if (look.hair === 'braids' && Math.sin(a) > 0.7) continue; // dégage le visage
      const locs = look.hair === 'locs';
      const len = locs ? Rh * (0.85 + ((i * 7) % 5) * 0.08) : Rh * 2.3;
      const g = new Group();
      // les locks partent du haut du crâne vers l'extérieur ; les tresses tombent sur les épaules
      const rad = locs ? Rh * 0.8 : Rh * 0.9;
      g.position.set(Math.cos(a) * rad, locs ? Rh * 0.55 : Rh * 0.15, Math.sin(a) * rad - Rh * 0.08);
      g.rotation.order = 'YZX';
      g.rotation.set(0, -a, locs ? 2.0 : 0.18);
      g.add(mesh(G(new CapsuleGeometry(Rh * (locs ? 0.1 : 0.085), len, 4, 6)), hairM, [0, -len / 2, 0]));
      acc.add(g);
    }
  }

  // chapeaux
  const hatM =
    look.hat === 'wrap'
      ? M('#ffffff', { map: look.hatCol, rep: 2 })
      : look.hat === 'straw'
        ? M(look.hatCol, { map: 'straw', rep: 6, r: 0.9 })
        : look.hat === 'bucket'
          ? M(look.hatCol, { map: 'denim', rep: 3, r: 0.9 })
          : M(look.hatCol, { r: 0.8 });
  const top = new Group();
  top.position.y = Rh * 0.55;
  acc.add(top);
  if (look.hat === 'straw') {
    top.add(mesh(G(new CylinderGeometry(Rh * 0.72, Rh * 0.86, Rh * 0.6, 22)), hatM, [0, Rh * 0.32, 0]));
    top.add(
      mesh(
        G(new CylinderGeometry(Rh * 1.6, Rh * 1.65, Rh * 0.07, 30)),
        hatM,
        [0, Rh * 0.04, 0],
        [1, 1, 1],
        [-0.12, 0, 0],
      ),
    );
    top.add(mesh(G(new CylinderGeometry(Rh * 0.87, Rh * 0.87, Rh * 0.12, 22)), M('#7a4a1c'), [0, Rh * 0.1, 0]));
  } else if (look.hat === 'flatcap') {
    top.add(mesh(G(new SphereGeometry(Rh * 1.02, 22, 12)), hatM, [0, Rh * 0.06, Rh * 0.08], [1.02, 0.42, 1.12]));
    top.add(
      mesh(
        G(new CylinderGeometry(Rh * 0.55, Rh * 0.55, Rh * 0.05, 18, 1, false, -Math.PI / 2, Math.PI)),
        hatM,
        [0, -Rh * 0.02, Rh * 0.78],
        [1, 1, 0.7],
        [0.25, 0, 0],
      ),
    );
  } else if (look.hat === 'bucket') {
    top.add(mesh(G(new CylinderGeometry(Rh * 0.78, Rh * 0.98, Rh * 0.6, 22)), hatM, [0, Rh * 0.22, 0]));
    top.add(mesh(G(new CylinderGeometry(Rh * 1.0, Rh * 1.42, Rh * 0.28, 26, 1, true)), hatM, [0, -Rh * 0.14, 0]));
  } else if (look.hat === 'captain') {
    top.add(mesh(G(new CylinderGeometry(Rh * 1.02, Rh * 0.94, Rh * 0.42, 24)), hatM, [0, Rh * 0.2, -Rh * 0.04]));
    top.add(
      mesh(
        G(new CylinderGeometry(Rh * 0.96, Rh * 0.96, Rh * 0.1, 24)),
        M(look.hatCol2 || '#d6a24a', { r: 0.4, m: 0.5 }),
        [0, Rh * 0.05, -Rh * 0.04],
      ),
    );
    top.add(
      mesh(
        G(new CylinderGeometry(Rh * 0.55, Rh * 0.55, Rh * 0.04, 18, 1, false, -Math.PI / 2, Math.PI)),
        dark,
        [0, Rh * 0.02, Rh * 0.72],
        [1, 1, 0.6],
        [-0.15, 0, 0],
      ),
    );
  } else if (look.hat === 'capback') {
    top.add(
      mesh(
        G(new SphereGeometry(Rh * 1.04, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2)),
        hatM,
        [0, -Rh * 0.1, 0],
        [1, 0.8, 1],
      ),
    );
    top.add(
      mesh(
        G(new CylinderGeometry(Rh * 0.6, Rh * 0.6, Rh * 0.05, 18, 1, false, Math.PI / 2, Math.PI)),
        hatM,
        [0, -Rh * 0.12, -Rh * 0.82],
        [1, 1, 0.8],
        [-0.2, 0, 0],
      ),
    );
  } else if (look.hat === 'wrap') {
    top.add(
      mesh(
        G(new SphereGeometry(Rh * 1.1, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52)),
        hatM,
        [0, -Rh * 0.3, -Rh * 0.08],
        [0.98, 1.1, 1],
      ),
    );
    for (const s of [-1, 1])
      top.add(
        mesh(
          G(new SphereGeometry(Rh * 0.36, 14, 10)),
          hatM,
          [s * Rh * 0.36, Rh * 0.6, Rh * 0.18],
          [1.1, 0.55, 0.32],
          [0.2, 0, s * 0.45],
        ),
      );
    top.add(mesh(G(new SphereGeometry(Rh * 0.16, 10, 8)), hatM, [0, Rh * 0.48, Rh * 0.3]));
  } else if (look.hat === 'feathers') {
    top.add(
      mesh(
        G(new TorusGeometry(Rh * 0.92, Rh * 0.12, 8, 26)),
        M(look.hatCol, { map: 'sequin', rep: 4, r: 0.3, m: 0.4 }),
        [0, -Rh * 0.18, 0],
        [1, 1, 1],
        [Math.PI / 2 - 0.15, 0, 0],
      ),
    );
    top.add(mesh(G(new SphereGeometry(Rh * 0.2, 10, 8)), M('#ff5db0', { r: 0.2, m: 0.5 }), [0, Rh * 0.02, Rh * 0.9]));
    const fm = [M(look.hatCol, { r: 0.9, side: true }), M(look.hatCol2 || '#ffb3d6', { r: 0.9, side: true })];
    for (let i = 0; i < 15; i++) {
      const a = -1.35 + (i / 14) * 2.7;
      const g = new Group();
      g.position.set(Math.sin(a) * Rh * 0.6, -Rh * 0.05, -Rh * 0.1);
      g.rotation.set(-0.25, 0, -a * 0.75);
      g.add(mesh(G(new SphereGeometry(Rh * 0.32, 10, 8)), fm[i % 2], [0, Rh * 0.65, 0], [0.55, 1.75, 0.25]));
      top.add(g);
    }
  }
  if (look.glasses) {
    const gm = M('#c99a3d', { r: 0.3, m: 0.85 });
    for (const s of [-1, 1])
      acc.add(mesh(G(new TorusGeometry(Rh * 0.2, Rh * 0.022, 6, 22)), gm, [s * Rh * 0.34, Rh * 0.12, Rh * 0.98]));
    acc.add(
      mesh(
        G(new CylinderGeometry(Rh * 0.018, Rh * 0.018, Rh * 0.24, 5)),
        gm,
        [0, Rh * 0.16, Rh * 1.0],
        [1, 1, 1],
        [0, 0, Math.PI / 2],
      ),
    );
  }
  if (look.hoops)
    for (const s of [-1, 1])
      acc.add(
        mesh(
          G(new TorusGeometry(Rh * 0.16, Rh * 0.025, 6, 18)),
          gold,
          [s * Rh * 0.95, -Rh * 0.3, Rh * 0.05],
          [1, 1, 1],
          [0, s * 1.2, 0],
        ),
      );

  // petites variations pour que deux persos ne bougent pas pareil
  root.userData.seed = seed;
  root.traverse((o) => {
    if ((o as Mesh).isMesh) (o as Mesh).frustumCulled = false;
  });
  return { root, spine, neck, head, eyes, grin, open, R, L, mats, geos };
}

/* ---------- la scène ---------- */
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const smooth = (k: number) => k * k * (3 - 2 * k);

function webglOk(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export async function createPlayers3D(
  game: HTMLElement,
  tbl: HTMLElement,
  /** vue assise : la table 3D donne elle-même ses coins à l'écran */
  rimSrc?: () => { x: number; y: number }[] | null,
  /** vue assise : les personnages vivent dans la scène de la table (même lumière, mêmes ombres) */
  host?: Shared | null,
): Promise<Players3D | null> {
  if (!host && !webglOk()) return null;
  let renderer: WebGLRenderer | null = null;
  let cv: HTMLCanvasElement | null = null;
  if (!host) {
    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      return null;
    }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setClearColor(0x000000, 0);
    if (rimSrc) {
      renderer.toneMapping = ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
    }
    cv = renderer.domElement;
    cv.className = 'p3d';
    cv.setAttribute('aria-hidden', 'true');
    game.appendChild(cv);
  }

  // repères aux 4 coins de la table, pour connaître sa forme réelle à l'écran (elle est inclinée en CSS)
  const marks = ['0% 0%', '100% 0%', '100% 100%', '0% 100%'].map((p) => {
    const i = document.createElement('i');
    const [l, t] = p.split(' ');
    i.className = 'p3k';
    i.style.cssText = `position:absolute;left:${l};top:${t};width:1px;height:1px;pointer-events:none`;
    tbl.appendChild(i);
    return i;
  });

  // à plat : une scène à part, vue de face en pixels ; assis : un groupe dans la scène de la table
  const own = new Scene();
  const scene = host ? new Group() : own;
  if (host) host.scene.add(scene);
  const cam = new OrthographicCamera(0, 1, 0, -1, -5000, 5000);
  cam.position.z = 1000;
  if (!host) {
    own.add(new HemisphereLight(0xfff4e4, 0x7a4a2c, 1.9));
    const key = new DirectionalLight(0xfff0d8, 2.4);
    key.position.set(-0.45, 0.55, 1);
    const rim = new DirectionalLight(0xffc48a, 1.6);
    rim.position.set(0.8, 0.6, -0.9);
    own.add(key, rim);
  } else {
    // contre-jour chaud : détache les silhouettes du décor
    const back = new DirectionalLight(0xffc48a, 1.2);
    back.position.set(3, 5, -9);
    const face = new DirectionalLight(0xfff0d8, 0.9);
    face.position.set(-1, 4, 8);
    scene.add(back, face);
  }
  const occM = new MeshBasicMaterial({ colorWrite: false });
  const rackGeo = new RoundedBoxGeometry(0.22, 0.4, 0.08, 2, 0.025);
  const rackMat = new MeshStandardMaterial({ color: new Color(CREAM), roughness: 0.4 });
  let occZ = 0;
  let occ: Mesh | null = null;

  const chars = new Map<number, Char>();
  let lastList: SeatInfo[] = [];
  let W = 1;
  let H = 1;
  let quad: { x: number; y: number }[] = [];
  let staged = false;
  let raf = 0;
  let last = 0;
  let turnSeat: number | null = null;
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const now = () => (window as unknown as { __p3t?: number }).__p3t ?? performance.now();
  const anchors: Partial<Record<Slot, Anchor>> = {};

  function measure() {
    W = Math.max(1, game.clientWidth);
    H = Math.max(1, game.clientHeight);
    renderer?.setSize(W, H, false);
    cam.left = 0;
    cam.right = W;
    cam.top = 0;
    cam.bottom = -H;
    cam.updateProjectionMatrix();
    const g = game.getBoundingClientRect();
    const sx = g.width / W || 1;
    const sy = g.height / H || 1;
    const rq = rimSrc?.();
    staged = !!(rq && rq.length === 4);
    quad =
      rq && rq.length === 4
        ? rq
        : marks.map((m) => {
            const r = m.getBoundingClientRect();
            // la caméra de table peut être en train de zoomer : on mesure dans le repère non zoomé
            return { x: (r.left - g.left) / sx, y: (r.top - g.top) / sy };
          });
  }
  function rimAt(u: number) {
    const [a, b] = quad;
    return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) };
  }
  /* vue assise : chaque perso assis derrière le bord du fond, en unités de la table */
  const seatW = { B: 0.5, C: -0.04, A: 1.04 } as Record<Slot, number>;
  function placeShared(h: Shared) {
    const f = h.frame();
    const tw = f.fw + f.rim * 2;
    let s = Math.min(1.7, tw * 0.1);
    const zBack = -f.fh / 2 - f.rim * 0.55;
    h.cam.updateMatrixWorld();
    // la tête doit rester dans l'écran : on rapetisse jusqu'à ce que le haut du chapeau tienne
    for (let i = 0; i < 14; i++) {
      const top = toPx(new Vector3(0, f.rimh + s * 0.3 + s * 1.75, zBack - s * 0.35)).y;
      if (top >= 6 + (H < 420 ? 0 : 10)) break;
      s *= 0.93;
    }
    const three = ![...chars.values()].some((c) => c.slot === 'C');
    chars.forEach((c) => {
      const sc = c.slot === 'B' ? s : s * 0.94;
      const x = ((three && c.slot === 'B' ? seatW.C : seatW[c.slot]) - 0.5) * (f.fw + f.rim);
      c.yaw = c.slot === 'A' ? -0.38 : c.slot === 'C' || (three && c.slot === 'B') ? 0.38 : 0;
      // assis : la table coupe le buste sous la poitrine, les avant-bras reposent sur le bord
      c.root.position.set(x, f.rimh + sc * 0.3, zBack - sc * 0.35);
      c.root.scale.setScalar(sc * hyFit(c.id));
      c.root.rotation.set(0.06, c.yaw, 0);
      c.root.traverse((o) => {
        if ((o as Mesh).isMesh) o.castShadow = true;
      });
      c.rack.position.set(x * 0.9, sc * 0.19, -f.fh / 2 + sc * 0.42);
      c.rack.scale.setScalar(sc * 0.95);
      c.rack.rotation.set(-0.05, c.yaw * 0.6, 0);
      const pr = toPx(new Vector3(x, f.rimh, -f.fh / 2 - f.rim * 0.5));
      const top = toPx(new Vector3(x, c.root.position.y + sc * 1.65, c.root.position.z));
      const side = toPx(new Vector3(x + sc, f.rimh, -f.fh / 2 - f.rim * 0.5));
      anchors[c.slot] = { x: pr.x, rim: pr.y, top: top.y, size: Math.abs(side.x - pr.x) };
    });
    h.invalidate();
  }
  /** point de la scène → pixels de l'écran de jeu */
  function toPx(v: Vector3) {
    if (!host) return { x: v.x, y: -v.y };
    const r = host.cv.getBoundingClientRect();
    const g = game.getBoundingClientRect();
    const p = v.clone().project(host.cam);
    return { x: r.left - g.left + ((p.x + 1) / 2) * r.width, y: r.top - g.top + ((1 - p.y) / 2) * r.height };
  }
  function place() {
    if (host) return placeShared(host);
    if (quad.length < 4) return;
    const tw = quad[1].x - quad[0].x;
    const top = Math.max(4, quad[0].y);
    // vue assise : on est plus près, les personnages sont plus grands et plus écartés
    const sz = staged
      ? Math.max(14, Math.min(170, (top - 4) / 1.45, tw * 0.13))
      : Math.max(14, Math.min(120, (top - 6) / 2.05, tw * 0.09));
    const u: Record<Slot, number> = staged ? { B: 0.5, C: 0.02, A: 0.98 } : { B: 0.5, C: 0.03, A: 0.97 };
    // à trois, les deux adversaires prennent chacun un coin du fond : bien écartés et symétriques
    if (![...chars.values()].some((c) => c.slot === 'C')) u.B = u.C;
    let maxS = sz;
    chars.forEach((c) => {
      const p = rimAt(u[c.slot]);
      const s = c.slot === 'B' ? sz : sz * 0.92;
      // écartés vers les coins, mais toujours entiers à l'écran (et pas sous le bouton menu en haut à droite)
      const sf = s * hyFit(c.id);
      p.x = Math.min(Math.max(p.x, sf * 0.85 + 8), W - sf * 0.85 - (p.y - s * 1.75 < 60 ? 60 : 8));
      // le buste reste derrière la table : pas de corps qui dépasse sur le côté
      p.x = Math.min(Math.max(p.x, quad[0].x + sf * 0.75), quad[1].x - sf * 0.75);
      maxS = Math.max(maxS, sf);
      // le bord de la table coupe le buste un peu sous la poitrine
      c.root.position.set(p.x, -(p.y - s * 0.12), 0);
      c.root.scale.setScalar(sf);
      c.yaw = c.slot === 'A' ? -0.55 : c.slot === 'C' || u.B < 0.5 ? 0.55 : 0;
      c.root.rotation.set(0.3, c.yaw, 0);
      anchors[c.slot] = { x: p.x, rim: p.y, top: p.y - s * 1.75, size: s };
    });
    occZ = maxS * 0.9;
    chars.forEach((c) => {
      const a = anchors[c.slot];
      if (!a) return;
      // les dominos debout sur le tapis, juste devant le joueur
      c.rack.position.set(a.x, -(a.rim + a.size * 0.22), occZ + a.size * 0.5);
      c.rack.scale.setScalar(a.size);
      c.rack.rotation.set(0.35, c.yaw * 0.6, 0);
    });
    // le cache : la table et tout ce qui est en dessous, juste devant les bustes
    if (occ) {
      scene.remove(occ);
      occ.geometry.dispose();
    }
    const sh = new Shape();
    const [a, b, c2, d] = quad;
    // un peu plus large que le tapis : le bras extérieur des joueurs des coins passe derrière le bord en bois
    const ex = maxS * 0.45;
    sh.moveTo(a.x - ex, -a.y);
    sh.lineTo(b.x + ex, -b.y);
    sh.lineTo(Math.max(b.x, c2.x) + ex, -H - 10);
    sh.lineTo(Math.min(a.x, d.x) - ex, -H - 10);
    sh.closePath();
    occ = new Mesh(new ShapeGeometry(sh), occM);
    occ.position.z = occZ;
    occ.renderOrder = -1;
    scene.add(occ);
  }

  function kick() {
    if (!raf) raf = requestAnimationFrame(loop);
  }
  function setArm(a: Arm, x: number, z: number, e: number, y = 0) {
    a.sh.rotation.set(x, a.side * y, a.side * z);
    a.el.rotation.set(e, 0, 0);
  }
  function sample(act: Act, t: number): Partial<Pose> {
    const k = act.keys;
    if (t <= k[0][0]) return k[0][1];
    for (let i = 1; i < k.length; i++) {
      if (t <= k[i][0]) {
        const [t0, p0] = k[i - 1];
        const [t1, p1] = k[i];
        const f = smooth((t - t0) / Math.max(1, t1 - t0));
        const out: Partial<Pose> = {};
        for (const key of new Set([...Object.keys(p0), ...Object.keys(p1)]) as Set<keyof Pose>) {
          const a = p0[key] ?? REST[key];
          const b = p1[key] ?? REST[key];
          out[key] = lerp(a, b, f);
        }
        return out;
      }
    }
    return k[k.length - 1][1];
  }
  function loop() {
    raf = 0;
    if (game.hidden || document.hidden) return;
    const t = now();
    const dt = Math.min(0.1, (t - (last || t)) / 1000);
    const busy = [...chars.values()].some((c) => c.act);
    // au repos : 30 images/s suffisent pour respirer et cligner des yeux
    if (!busy && t - last < 32) {
      kick();
      return;
    }
    last = t;
    chars.forEach((c) => {
      const still = reduce();
      let target: Pose = { ...REST };
      if (c.think && !still) {
        const w = Math.sin(t / 900 + c.phase);
        target = {
          ...target,
          lean: 0.02,
          hX: 0.1,
          hZ: 0.12 * w,
          hY: -0.1 * c.yaw - 0.15 * w,
          lX: -0.25,
          lZ: 0.45,
          lE: -2.35,
        };
        // les personnages à vrai squelette font de vrais gestes de réflexion
        if (HY_IDS.has(c.id) && !c.act && t > (c.museAt ?? Infinity)) {
          const names = MUSE.filter((n) => MOTIONS[n]);
          if (names.length) {
            const keys = motionKeys(names[Math.floor(Math.random() * names.length)]);
            c.act = { t0: t, keys, end: keys[keys.length - 1][0] };
            c.museAt = t + keys[keys.length - 1][0] + 2500 + Math.random() * 3000;
          }
        }
      }
      if (c.act) {
        const at = t - c.act.t0;
        Object.assign(target, sample(c.act, at), c.act.fx ? c.act.fx(at) : {});
        if (c.R.tile) c.R.tile.visible = at < (c.act.tileUntil ?? -1);
        if (at >= c.act.end) {
          c.act = null;
          if (c.R.tile) c.R.tile.visible = false;
        }
      }
      // ressort amorti : les bras ont du poids, ils dépassent un peu leur cible et reviennent
      const p = c.pose;
      const vel = (c.vel ??= {});
      const w = c.act ? 19 : 8;
      const z = 0.72;
      const h = Math.min(dt, 0.05) / 2;
      (Object.keys(target) as (keyof Pose)[]).forEach((key) => {
        let v = vel[key] ?? 0;
        for (let i = 0; i < 2; i++) {
          v += (w * w * (target[key] - p[key]) - 2 * z * w * v) * h;
          p[key] += v * h;
        }
        vel[key] = v;
      });
      // respiration, petit balancement, clignement
      const br = still ? 0 : Math.sin(t / 1100 + c.phase) * 0.012;
      c.spine.scale.set(1 + br * 0.5, 1 + br, 1 + br * 0.5);
      c.spine.rotation.set(p.lean, p.turnY, 0);
      c.spine.position.y = -1.2 + p.bounce;
      const sway = still ? 0 : Math.sin(t / 1700 + c.phase * 2) * 0.05;
      c.head.rotation.set(p.hX, p.hY + sway, p.hZ);
      setArm(c.R, p.rX, p.rZ, p.rE, p.rY);
      setArm(c.L, p.lX, p.lZ, p.lE, p.lY);
      if (!still && t > c.blinkAt) {
        c.blink = t;
        c.blinkAt = t + 2200 + Math.random() * 3200;
      }
      const bk = t - c.blink < 130 ? 0.08 : 1;
      c.eyes.forEach((e) => (e.scale.y = bk));
      const base = c.grin ? 0 : 1;
      const m = Math.max(base, p.mouth);
      c.open.scale.y = Math.max(0.001, m);
      if (c.grin) c.grin.visible = m < 0.3;
    });
    if (host) host.invalidate();
    else renderer?.render(own, cam);
    if (!reduce() || busy) kick();
  }

  function charOf(seat: number) {
    return chars.get(seat) || null;
  }
  function run(seat: number, keys: Key[], extra: Partial<Act> = {}) {
    const c = charOf(seat);
    if (!c) return null;
    c.act = { t0: now(), keys, end: keys[keys.length - 1][0], ...extra };
    kick();
    return c;
  }
  /** geste HY-Motion pour les personnages à vrai squelette ; false si non disponible */
  function hyMove(seat: number, name: string, fx?: (t: number) => Partial<Pose>) {
    const c = charOf(seat);
    if (!c || !HY_IDS.has(c.id) || !MOTIONS[name]) return false;
    run(seat, motionKeys(name, 200, 500), fx ? { fx } : {});
    return true;
  }
  function toScreen(o: Object3D) {
    const v = new Vector3();
    o.getWorldPosition(v);
    const g = game.getBoundingClientRect();
    const p = toPx(v);
    return { x: g.left + p.x, y: g.top + p.y };
  }

  const ro = new ResizeObserver(() => api.relayout());
  ro.observe(game);
  window.addEventListener('orientationchange', () => setTimeout(() => api.relayout(), 300));

  const api: Players3D = {
    shared: !!host,
    seats(list) {
      lastList = list;
      const keep = new Set<number>();
      let changed = false;
      for (const s of list) {
        const id = s.id && LOOKS[s.id] ? s.id : 'x:' + s.color;
        keep.add(s.seat);
        const old = chars.get(s.seat);
        if (old && old.id === id && old.slot === s.slot) continue;
        changed = true;
        if (old) {
          scene.remove(old.root, old.rack);
          old.mats.forEach((m) => m.dispose());
          old.geos.forEach((g) => g.dispose());
        }
        const look = s.id && LOOKS[s.id] ? LOOKS[s.id] : defaultLook(s.color);
        const sc = s.id
          ? sculpted(s.id, () => {
              // le perso sculpté est arrivé : on le remet à sa place
              const cur = chars.get(s.seat);
              if (cur && cur.id === id) {
                cur.id = 'reload';
                api.seats(lastList);
              }
            })
          : undefined;
        const hy = s.id
          ? hyModel(s.id, () => {
              const cur = chars.get(s.seat);
              if (cur && cur.id === id) {
                cur.id = 'reload';
                api.seats(lastList);
              }
            })
          : undefined;
        const b = buildChar(look, s.seat, hy ? undefined : sc, s.id || undefined, hy);
        const c: Char = {
          ...b,
          seat: s.seat,
          slot: s.slot,
          id,
          pose: { ...REST },
          act: null,
          think: false,
          blinkAt: now() + 1000 * Math.random(),
          blink: 0,
          phase: s.seat * 1.7,
          yaw: 0,
          rack: new Group(),
          rackN: -1,
        };
        scene.add(c.root, c.rack);
        chars.set(s.seat, c);
      }
      chars.forEach((c, k) => {
        if (!keep.has(k)) {
          changed = true;
          scene.remove(c.root, c.rack);
          c.mats.forEach((m) => m.dispose());
          c.geos.forEach((g) => g.dispose());
          chars.delete(k);
        }
      });
      if (changed) api.relayout();
    },
    turn(seat, thinking) {
      turnSeat = seat;
      chars.forEach((c) => {
        const was = c.think;
        c.think = thinking && c.seat === turnSeat;
        if (c.think && !was) c.museAt = now() + 1400 + Math.random() * 1600;
      });
      kick();
    },
    play(seat, dur, lvl, target) {
      if (reduce()) return 0;
      const LEAD = 360;
      const hard = lvl >= 3 ? 1 : lvl >= 2 ? 0.6 : 0.25;
      const land = LEAD + dur * 0.74;
      // où tombe le domino par rapport au joueur : le bras va vers lui, le buste suit
      let lat = 0;
      let far = 0.4;
      const ch = charOf(seat);
      const a = ch ? anchors[ch.slot] : null;
      if (a && target) {
        const g = game.getBoundingClientRect();
        const sx = g.width / W || 1;
        const tx = (target.x - g.left) / sx;
        const ty = (target.y - g.top) / sx;
        lat = Math.max(-1, Math.min(1, (tx - a.x) / (a.size * 2.4)));
        far = Math.max(0, Math.min(1, (ty - a.rim) / (a.size * 2.2)));
      }
      const turn = -lat * 0.32;
      // vers l'autre épaule, le bras croise devant le buste ; de son côté, il s'ouvre à peine (sinon il se lève)
      const rz = 0.05 + lat * (lat < 0 ? 0.55 : 0.12);
      const c = run(
        seat,
        [
          [0, {}],
          [LEAD * 0.9, { lean: 0.04, rX: -1.45, rZ: 0.3, rE: -1.9, hX: -0.12 }], // le domino montré devant soi
          [LEAD + 40, { lean: 0.05, rX: -1.5, rZ: 0.28, rE: -1.8, hX: -0.08 }],
          [
            land - 80,
            {
              lean: 0.08 + hard * 0.03,
              turnY: turn * 0.6,
              rX: -1.75 - hard * 0.15,
              rZ: rz * 0.5,
              rE: -1.6,
              hX: 0,
              hY: turn * 0.5,
            },
          ], // élan
          [
            land,
            {
              lean: 0.18 + hard * 0.06 + far * 0.1,
              turnY: turn,
              rX: -1.1 - far * 0.1,
              rZ: rz - 0.25,
              rE: -0.1,
              hX: 0.12 + hard * 0.08 + far * 0.08,
              hY: turn * 0.8,
              mouth: hard > 0.5 ? 0.8 : 0,
            },
          ], // claque, la main là où tombe le domino
          [
            land + 160 + hard * 120,
            {
              lean: 0.15 + far * 0.08,
              turnY: turn * 0.8,
              rX: -1.1 - far * 0.08,
              rZ: rz - 0.23,
              rE: -0.2,
              hX: 0.05,
              hY: turn * 0.5,
            },
          ],
          [land + 700, {}],
        ],
        { tileUntil: LEAD },
      );
      if (c && c.R.tile) c.R.tile.visible = true;
      return c ? LEAD : 0;
    },
    handAt(seat) {
      const c = charOf(seat);
      if (!c) return null;
      c.root.updateMatrixWorld(true);
      return toScreen(c.R.tile || c.R.hand);
    },
    knock(seat) {
      if (reduce()) return;
      run(seat, [
        [0, {}],
        [140, { rX: -1.25, rZ: -0.2, rE: -1.2, lean: 0.08, hX: 0.15 }],
        [230, { rX: -0.9, rZ: -0.2, rE: -0.35, lean: 0.1 }],
        [330, { rX: -1.2, rZ: -0.2, rE: -1.1 }],
        [420, { rX: -0.9, rZ: -0.2, rE: -0.35 }],
        [470, { rX: -0.95, rZ: -0.2, rE: -0.45 }],
        [560, { hY: 0.25, mouth: 0.3 }],
        [760, { hY: -0.25 }],
        [1050, {}],
      ]);
    },
    mix(seat, dur) {
      if (reduce()) return;
      const c = run(seat, [
        [0, {}],
        [dur, {}],
      ]);
      if (c && c.act)
        c.act.fx = (t) => {
          const on = t > 120 && t < dur - 150 ? 1 : 0;
          const w = t / 150;
          return {
            lean: 0.16 * on,
            hX: 0.25 * on,
            rX: on ? -1.15 + Math.sin(w) * 0.18 : REST.rX,
            rZ: on ? -0.35 + Math.cos(w) * 0.2 : REST.rZ,
            rE: on ? -0.25 + Math.cos(w) * 0.15 : REST.rE,
            lX: on ? -1.15 + Math.sin(w + Math.PI) * 0.18 : REST.lX,
            lZ: on ? -0.35 + Math.cos(w + Math.PI) * 0.2 : REST.lZ,
            lE: on ? -0.25 + Math.cos(w + Math.PI) * 0.15 : REST.lE,
          };
        };
    },
    rack(seat, n) {
      const c = charOf(seat);
      if (!c || c.rackN === n) return;
      c.rackN = n;
      c.rack.clear();
      const gap = 0.235;
      for (let i = 0; i < n; i++) {
        const m = new Mesh(rackGeo, rackMat);
        m.position.set((i - (n - 1) / 2) * gap, 0, 0);
        c.rack.add(m);
      }
      kick();
    },
    talk(seat) {
      if (reduce()) return;
      const c = run(seat, [
        [0, {}],
        [1500, {}],
      ]);
      if (c && c.act)
        c.act.fx = (t) => ({
          mouth: 0.25 + 0.55 * Math.abs(Math.sin(t / 95)) * (t < 1350 ? 1 : 0),
          hX: Math.sin(t / 260) * 0.05,
        });
    },
    cheer(seat) {
      if (reduce()) return;
      if (hyMove(seat, 'victoire', (t) => ({ mouth: t < 1700 ? 0.9 : 0 }))) return;
      const c = run(seat, [
        [0, {}],
        [260, { rX: -2.6, rZ: 0.5, rE: -0.4, lX: -2.6, lZ: 0.5, lE: -0.4, mouth: 1, hX: -0.15 }],
        [1500, { rX: -2.5, rZ: 0.55, rE: -0.5, lX: -2.5, lZ: 0.55, lE: -0.5, mouth: 1, hX: -0.1 }],
        [1900, {}],
      ]);
      if (c && c.act) c.act.fx = (t) => ({ bounce: t < 1600 ? Math.abs(Math.sin(t / 140)) * 0.12 : 0 });
    },
    sulk(seat) {
      if (reduce()) return;
      if (hyMove(seat, 'boude')) return;
      const c = run(seat, [
        [0, {}],
        [250, { lean: -0.05, hX: 0.2, lX: -0.9, lZ: -0.5, lE: -1.9, rX: -0.9, rZ: -0.5, rE: -1.9 }],
        [1500, { lean: -0.05, hX: 0.22, lX: -0.9, lZ: -0.5, lE: -1.9, rX: -0.9, rZ: -0.5, rE: -1.9 }],
        [1900, {}],
      ]);
      if (c && c.act) c.act.fx = (t) => ({ hY: t < 1300 ? Math.sin(t / 120) * 0.22 : 0 });
    },
    anchor(slot) {
      return anchors[slot] || null;
    },
    relayout() {
      measure();
      place();
      last = 0;
      kick();
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      chars.forEach((c) => {
        c.mats.forEach((m) => m.dispose());
        c.geos.forEach((g) => g.dispose());
      });
      chars.clear();
      marks.forEach((m) => m.remove());
      rackGeo.dispose();
      rackMat.dispose();
      if (host) {
        host.scene.remove(scene);
        host.invalidate();
      }
      renderer?.dispose();
      cv?.remove();
    },
  };
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      last = 0;
      kick();
    }
  });
  measure();
  return api;
}
