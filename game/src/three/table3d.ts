/* Table en vraie 3D (three.js) : les dominos posés, la lumière, les ombres et les chutes.
   Deux façons de dessiner :
   - à plat (portrait, ou vue assise coupée) : le tapis et le cadre restent en HTML, ce module dessine
     seulement les dominos par-dessus le tapis, dans un canvas transparent ;
   - vue assise (« scène ») : le canvas couvre tout l'écran de jeu et dessine aussi la table elle-même
     (tapis, cadre en bois) vue depuis ta chaise ; les personnages se posent sur le bord du fond.
   Dans les deux cas, une image n'est calculée que quand quelque chose bouge. */
import {
  ACESFilmicToneMapping,
  BoxGeometry,
  CanvasTexture,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PMREMGenerator,
  PCFShadowMap,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  PointLight,
  Raycaster,
  RepeatWrapping,
  Scene,
  ShadowMaterial,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/** Vue assise : ce que la table partage avec les personnages pour qu'ils vivent dans la même scène. */
export interface Shared {
  scene: Scene;
  cam: PerspectiveCamera;
  cv: HTMLCanvasElement;
  /** redessine à la prochaine image */
  invalidate(): void;
  /** tapis (unités), largeur et hauteur du cadre */
  frame(): { fw: number; fh: number; rim: number; rimh: number };
}

/** Un domino posé, en pixels du tapis (même repère que la mise en page HTML). */
export interface Tile3D {
  id: number;
  a: number;
  b: number;
  x: number;
  y: number;
  w: number;
  h: number;
}
/** Couleurs du skin : [fond (couleur ou dégradé CSS), points, trait]. */
export type Skin = [string, string, string];

export interface Table3D {
  set(tiles: Tile3D[], skin: Skin): void;
  drop(id: number, from: { x: number; y: number } | null, dur: number, big: boolean): void;
  bump(id: number, lvl: number): void;
  /** brassage : les dominos face cachée tournent au milieu, puis glissent vers chaque joueur.
   *  dirs = directions des joueurs à l'écran (0 = bas, 1 = droite, 2 = haut, 3 = gauche) */
  shuffle(dur: number, dirs: number[]): void;
  /** cache un domino déjà placé (le perso l'a encore en main) ; drop le fait réapparaître */
  hide(id: number): void;
  /** caméra vivante : la table « encaisse » la pose (0 à 1) */
  nudge(strength: number): void;
  /** fin de manche : ralenti, la caméra s'approche du dernier domino puis revient */
  celebrate(id: number): void;
  screenOf(id: number): { x: number; y: number } | null;
  /** vue assise : coins du bord de la table à l'écran (fond gauche, fond droit, devant droit, devant gauche),
   *  en pixels de l'écran de jeu ; null à plat */
  rim(): { x: number; y: number }[] | null;
  /** appelé après chaque recadrage (rotation, taille) */
  onfit: (() => void) | null;
  readonly stage: boolean;
  /** vue assise : la scène à partager avec les personnages */
  share(): Shared | null;
  sweep(): void;
  dispose(): void;
}

const K = 0.01; // 1 px du tapis = 0,01 unité
const TILT = (26 * Math.PI) / 180;
const PIP: Record<number, number[]> = {
  0: [],
  1: [4],
  2: [2, 6],
  3: [2, 4, 6],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 1, 2, 6, 7, 8],
  7: [0, 1, 2, 4, 6, 7, 8],
  8: [0, 1, 2, 3, 5, 6, 7, 8],
  9: [0, 1, 2, 3, 4, 5, 6, 7, 8],
};

interface Piece {
  g: Group;
  body: Mesh;
  face: Mesh;
  base: Vector3; // échelle de repos
  pos: Vector3; // position cible
  rotY: number;
  busy: boolean;
}
interface Anim {
  t0: number;
  dur: number;
  step: (k: number) => void;
  done?: () => void;
}

const ease = {
  out: (k: number) => 1 - Math.pow(1 - k, 3),
  inn: (k: number) => k * k * k,
  io: (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

function webglOk(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export async function createTable3D(host: HTMLElement, stageEl?: HTMLElement): Promise<Table3D | null> {
  if (!webglOk()) return null;
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  // rendu « cinéma » : les hautes lumières s'arrondissent au lieu de brûler
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const cv = renderer.domElement;
  cv.className = stageEl ? 't3d stage' : 't3d';
  cv.setAttribute('aria-hidden', 'true');
  if (stageEl) stageEl.insertBefore(cv, stageEl.firstChild);
  else host.insertBefore(cv, host.querySelector('#chain'));

  const scene = new Scene();
  const cam = new PerspectiveCamera(30, 1, 0.1, 100);
  // reflets doux d'une pièce : le vernis des dominos accroche la lumière
  const pmrem = new PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  scene.environment = envTex;
  scene.environmentIntensity = 0.3;
  scene.add(new HemisphereLight(0xfff4e0, 0x5a3418, 1.15));
  const sun = new DirectionalLight(0xffe7c2, 1.9);
  sun.position.set(-3, 9, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 4;
  sun.shadow.bias = -0.0008;
  scene.add(sun, sun.target);
  const floor = new Mesh(new PlaneGeometry(40, 40), new ShadowMaterial({ opacity: 0.32 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  floor.visible = !stageEl;
  // vue assise : une ampoule chaude au-dessus de la table, comme au lakou le soir
  if (stageEl) {
    const bulb = new PointLight(0xffd29a, 38, 14, 2);
    bulb.position.set(0, 4.2, -0.6);
    scene.add(bulb);
    sun.intensity = 1.5;
    // le soleil passe derrière les joueurs : leurs ombres tombent sur la table, vers toi
    sun.position.set(-2.5, 9, -5);
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 30;
  }
  const tableG = new Group();
  scene.add(tableG);
  let FW = 1; // taille du tapis (px de la mise en page)
  let FH = 1;
  const RIM = 0.62; // largeur du cadre en bois (unités)
  const RIMH = 0.34; // hauteur du cadre au-dessus du tapis

  const unit = new RoundedBoxGeometry(2, 0.34, 1, 3, 0.09);
  const faceGeo = new PlaneGeometry(1.9, 0.9);
  const pieces = new Map<number, Piece>();
  const tex = new Map<string, CanvasTexture>();
  let bodyMat: MeshStandardMaterial = resin(0xfbf6e6);
  let skinKey = '';
  let skin: Skin = ['#fbf6e6', '#111', '#d8ccb0'];
  let W = 1;
  let H = 1;
  let sc = 1; // taille d'un domino (pixels « s » de la mise en page) en unités
  let anims: Anim[] = [];
  let raf = 0;
  let dirty = true;
  const now0 = () => (window as unknown as { __p3t?: number }).__p3t ?? performance.now();
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** résine vernie : couche brillante fine sur un corps légèrement satiné */
  function resin(color: number | string): MeshStandardMaterial {
    return new MeshPhysicalMaterial({ color, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  }
  /** face des dominos : même vernis, points gravés (la texture sert aussi de relief) */
  function faceMat(): MeshStandardMaterial {
    return new MeshPhysicalMaterial({
      roughness: 0.55,
      clearcoat: 0.35,
      clearcoatRoughness: 0.3,
      bumpScale: 2.2,
      envMapIntensity: 0.6,
    });
  }
  function hexes(s: string): string[] {
    return s.match(/#[0-9a-f]{3,8}\b/gi) || ['#fbf6e6'];
  }
  function faceTex(lo: number, hi: number): CanvasTexture {
    const k = skinKey + ':' + lo + hi;
    let t = tex.get(k);
    if (t) return t;
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const x = c.getContext('2d')!;
    const cols = hexes(skin[0]);
    if (cols.length > 1) {
      const gr = x.createLinearGradient(0, 0, 256, 128);
      cols.forEach((h, i) => gr.addColorStop(i / (cols.length - 1), h.slice(0, 7)));
      x.fillStyle = gr;
    } else x.fillStyle = cols[0];
    x.fillRect(0, 0, 256, 128);
    x.fillStyle = skin[2];
    x.fillRect(126, 14, 4, 100);
    const pip = (cx: number, cy: number) => {
      x.fillStyle = skin[1];
      x.beginPath();
      x.arc(cx, cy, 10, 0, Math.PI * 2);
      x.fill();
      x.fillStyle = '#00000040';
      x.beginPath();
      x.arc(cx - 1.5, cy - 1.5, 8.5, Math.PI, Math.PI * 1.5);
      x.lineTo(cx, cy);
      x.fill();
      x.fillStyle = '#ffffff30';
      x.beginPath();
      x.arc(cx + 2, cy + 3, 9, 0, Math.PI);
      x.fill();
    };
    [lo, hi].forEach((n, half) =>
      (PIP[n] || []).forEach((p) => pip(half * 128 + 30 + (p % 3) * 34, 30 + Math.floor(p / 3) * 34)),
    );
    t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 4;
    tex.set(k, t);
    return t;
  }

  /* ---------- la table elle-même (vue assise) ---------- */
  function noiseCanvas(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d') as CanvasRenderingContext2D);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
  /** feutre : le tapis choisi en boutique (image pré-rendue de son motif), avec fibres fines,
   *  bords plus sombres et usure au centre ; sans image, la couleur du tapis */
  function feltTex(col: string, img?: HTMLImageElement) {
    return noiseCanvas(1024, 512, (g) => {
      g.fillStyle = col;
      g.fillRect(0, 0, 1024, 512);
      if (img) g.drawImage(img, 0, 0, 1024, 512);
      for (let i = 0; i < 16000; i++) {
        const x = Math.random() * 1024;
        const y = Math.random() * 512;
        const a = Math.random() * Math.PI;
        const l = 2 + Math.random() * 4;
        g.strokeStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.07)';
        g.lineWidth = 0.7;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
        g.stroke();
      }
      g.save();
      g.scale(1, 0.5);
      const w = g.createRadialGradient(512, 512, 140, 512, 512, 800);
      w.addColorStop(0, 'rgba(255,240,210,.08)');
      w.addColorStop(0.55, 'rgba(0,0,0,0)');
      w.addColorStop(1, 'rgba(0,0,0,.4)');
      g.fillStyle = w;
      g.fillRect(0, 0, 1024, 1024);
      g.restore();
    });
  }
  const tapis = new Map<string, HTMLImageElement | null>();
  /** image du tapis (chargée une fois) ; rappelle buildTable quand elle arrive */
  function tapisImg(id: string) {
    if (tapis.has(id)) return tapis.get(id) || undefined;
    tapis.set(id, null);
    const im = new Image();
    im.onload = () => {
      tapis.set(id, im);
      if (host.dataset.tapi === id) {
        feltCol = '';
        buildTable();
        dirty = true;
        kick();
      }
    };
    im.src = 'tapis/' + id + '.jpg';
    return undefined;
  }
  /** bois verni : veines longues, nœuds, teinte miel */
  function woodTex() {
    return noiseCanvas(1024, 256, (g) => {
      // les bois de la charte : bwa-clair, bwa et lank
      const v = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
      const b = g.createLinearGradient(0, 0, 0, 256);
      b.addColorStop(0, v('--bwa-clair') || 'peru');
      b.addColorStop(0.55, v('--bwa') || 'sienna');
      b.addColorStop(1, v('--lank') || 'saddlebrown');
      g.fillStyle = b;
      g.fillRect(0, 0, 1024, 256);
      for (let i = 0; i < 90; i++) {
        const y0 = Math.random() * 256;
        const amp = 2 + Math.random() * 7;
        const f = 0.004 + Math.random() * 0.01;
        const ph = Math.random() * 9;
        g.strokeStyle = Math.random() < 0.6 ? 'rgba(40,16,4,.22)' : 'rgba(255,200,140,.10)';
        g.lineWidth = 0.6 + Math.random() * 1.8;
        g.beginPath();
        for (let x = 0; x <= 1024; x += 8)
          g.lineTo(x, y0 + Math.sin(x * f + ph) * amp + Math.sin(x * f * 3.1) * amp * 0.3);
        g.stroke();
      }
      for (let i = 0; i < 4; i++) {
        const x = Math.random() * 1024;
        const y = 40 + Math.random() * 176;
        const r = g.createRadialGradient(x, y, 1, x, y, 16);
        r.addColorStop(0, 'rgba(40,14,2,.55)');
        r.addColorStop(1, 'rgba(40,14,2,0)');
        g.fillStyle = r;
        g.fillRect(x - 20, y - 20, 40, 40);
      }
    });
  }
  let feltCol = '';
  const woodMap = stageEl ? woodTex() : null;
  if (woodMap) woodMap.wrapS = woodMap.wrapT = RepeatWrapping;
  function buildTable() {
    if (!stageEl) return;
    tableG.children.slice().forEach((o) => {
      tableG.remove(o);
      const m = o as Mesh;
      m.geometry?.dispose();
    });
    const fw = FW * K;
    const fh = FH * K;
    const css = getComputedStyle(document.documentElement);
    feltCol = (css.getPropertyValue('--felt') || css.getPropertyValue('--wouj') || 'firebrick').trim();
    const tid = host.dataset.tapi || '';
    const felt = new Mesh(
      new PlaneGeometry(fw, fh),
      new MeshStandardMaterial({ map: feltTex(feltCol, tid ? tapisImg(tid) : undefined), roughness: 0.96 }),
    );
    feltCol += '|' + tid;
    felt.rotation.x = -Math.PI / 2;
    felt.receiveShadow = true;
    tableG.add(felt);
    const wood = new MeshPhysicalMaterial({
      map: woodMap,
      color: 0xffffff,
      roughness: 0.42,
      clearcoat: 0.55,
      clearcoatRoughness: 0.25,
    });
    const side = (w: number, d: number, x: number, z: number, ry: number) => {
      const m = new Mesh(new RoundedBoxGeometry(w, RIMH + 0.5, d, 4, 0.14), wood);
      m.position.set(x, RIMH / 2 - 0.25, z);
      m.rotation.y = ry;
      m.castShadow = true;
      m.receiveShadow = true;
      tableG.add(m);
    };
    side(fw + RIM * 2, RIM, 0, -fh / 2 - RIM / 2, 0);
    side(fw + RIM * 2, RIM, 0, fh / 2 + RIM / 2, 0);
    side(fh, RIM, -fw / 2 - RIM / 2, 0, Math.PI / 2);
    side(fh, RIM, fw / 2 + RIM / 2, 0, Math.PI / 2);
    // le plateau sous le tapis et le tablier : la table a de l'épaisseur
    const apron = new Mesh(new BoxGeometry(fw + RIM * 2 - 0.1, 0.9, fh + RIM * 2 - 0.1), wood);
    apron.position.y = -0.62;
    apron.receiveShadow = true;
    tableG.add(apron);
    const sh = sun.shadow.camera;
    // le cône d'ombre couvre la table et les joueurs assis derrière
    const ext = Math.max(fw, fh) / 2 + RIM + 3;
    sh.left = -ext;
    sh.right = ext;
    sh.top = ext;
    sh.bottom = -ext;
    sh.updateProjectionMatrix();
  }
  const TILT_S = (36 * Math.PI) / 180;
  /* vue assise : la table entière en largeur, le bord avant juste au-dessus de ta main,
     et de la place au-dessus du bord du fond pour les personnages */
  function fitStage() {
    const sw = Math.max(1, (stageEl as HTMLElement).clientWidth);
    const sh2 = Math.max(1, (stageEl as HTMLElement).clientHeight);
    W = Math.max(1, host.clientWidth);
    H = Math.max(1, host.clientHeight);
    if (W !== FW || H !== FH) {
      FW = W;
      FH = H;
      buildTable();
    }
    renderer.setSize(sw, sh2, false);
    cam.aspect = sw / sh2;
    cam.fov = 36;
    cam.clearViewOffset();
    // on cadre le tapis (le bois peut déborder sur les côtés) : les dominos restent grands
    const hw = (W / 2) * K;
    const hh = (H / 2) * K;
    const pts = [new Vector3(-hw, 0, -hh), new Vector3(hw, 0, -hh), new Vector3(-hw, 0, hh), new Vector3(hw, 0, hh)];
    let lo = 1;
    let hi = 300;
    for (let it = 0; it < 32; it++) {
      const d = (lo + hi) / 2;
      cam.position.set(0, d * Math.cos(TILT_S), d * Math.sin(TILT_S));
      cam.lookAt(0, 0, 0);
      cam.updateProjectionMatrix();
      cam.updateMatrixWorld();
      const pr = pts.map((c) => c.clone().project(cam));
      const ys = pr.map((p) => p.y);
      const ok = pr.every((p) => Math.abs(p.x) <= 1.0) && Math.max(...ys) - Math.min(...ys) <= 1.12;
      if (ok) hi = d;
      else lo = d;
    }
    cam.position.set(0, hi * Math.cos(TILT_S), hi * Math.sin(TILT_S));
    cam.lookAt(0, 0, 0);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    // le bord avant du tapis juste au-dessus de ta main
    const near = new Vector3(0, 0, hh).project(cam).y;
    const want = -0.62;
    cam.setViewOffset(sw, sh2, 0, ((want - near) * sh2) / 2, sw, sh2);
    cam.updateProjectionMatrix();
    camBase.copy(cam.position);
    dirty = true;
    kick();
    api.onfit?.();
  }
  function rimPts() {
    if (!stageEl) return null;
    const hw = (W / 2) * K;
    const hh = (H / 2) * K;
    const r = cv.getBoundingClientRect();
    const g = (stageEl as HTMLElement).getBoundingClientRect();
    return [
      new Vector3(-hw - RIM * 0.5, RIMH, -hh - RIM * 0.5),
      new Vector3(hw + RIM * 0.5, RIMH, -hh - RIM * 0.5),
      new Vector3(hw + RIM, RIMH, hh + RIM),
      new Vector3(-hw - RIM, RIMH, hh + RIM),
    ].map((v) => {
      const p = v.project(cam);
      return { x: r.left - g.left + ((p.x + 1) / 2) * r.width, y: r.top - g.top + ((1 - p.y) / 2) * r.height };
    });
  }

  /* place la caméra pour que tout le tapis tienne dans l'image malgré l'inclinaison */
  function fit() {
    if (stageEl) return fitStage();
    W = Math.max(1, host.clientWidth);
    H = Math.max(1, host.clientHeight);
    renderer.setSize(W, H, false);
    cam.aspect = W / H;
    const hw = (W / 2) * K;
    const hh = (H / 2) * K;
    const corners = [
      new Vector3(-hw, 0, -hh),
      new Vector3(hw, 0, -hh),
      new Vector3(-hw, 0, hh),
      new Vector3(hw, 0, hh),
    ];
    let lo = 1;
    let hi = 200;
    for (let it = 0; it < 30; it++) {
      const d = (lo + hi) / 2;
      cam.position.set(0, d * Math.cos(TILT), d * Math.sin(TILT));
      cam.lookAt(0, 0, 0);
      cam.updateProjectionMatrix();
      cam.updateMatrixWorld();
      const ok = corners.every((c) => {
        const p = c.clone().project(cam);
        return Math.abs(p.x) <= 0.97 && Math.abs(p.y) <= 0.97;
      });
      if (ok) hi = d;
      else lo = d;
    }
    cam.position.set(0, hi * Math.cos(TILT), hi * Math.sin(TILT));
    cam.lookAt(0, 0, 0);
    cam.updateProjectionMatrix();
    camBase.copy(cam.position);
    const sh = sun.shadow.camera;
    sh.left = -hw - 1;
    sh.right = hw + 1;
    sh.top = hh + 1;
    sh.bottom = -hh - 1;
    sh.updateProjectionMatrix();
    dirty = true;
    kick();
  }

  const camBase = new Vector3();
  const look = new Vector3();
  let camBusy = 0;
  function camTo(pos: Vector3, at: Vector3) {
    cam.position.copy(pos);
    cam.lookAt(at);
    dirty = true;
  }

  function kick() {
    if (!raf) raf = requestAnimationFrame(loop);
  }
  function loop() {
    raf = 0;
    const now = now0();
    anims = anims.filter((a) => {
      const k = Math.min(1, Math.max(0, (now - a.t0) / a.dur));
      if (now < a.t0) return true;
      a.step(k);
      if (k >= 1) {
        a.done?.();
        return false;
      }
      return true;
    });
    if (anims.length || dirty) {
      renderer.render(scene, cam);
      dirty = false;
    }
    if (anims.length) kick();
  }
  function anim(dur: number, step: (k: number) => void, delay = 0, done?: () => void) {
    anims.push({ t0: now0() + delay, dur: Math.max(1, dur), step, done });
    kick();
  }

  function world(t: Tile3D): Vector3 {
    return new Vector3((t.x + t.w / 2 - W / 2) * K, 0.17 * sc, (t.y + t.h / 2 - H / 2) * K);
  }
  function make(id: number): Piece {
    const body = new Mesh(unit, bodyMat);
    body.castShadow = true;
    const face = new Mesh(faceGeo, faceMat());
    face.rotation.x = -Math.PI / 2;
    face.position.y = 0.171;
    const g = new Group();
    g.add(body, face);
    scene.add(g);
    const p: Piece = { g, body, face, base: new Vector3(1, 1, 1), pos: new Vector3(), rotY: 0, busy: false };
    pieces.set(id, p);
    return p;
  }

  const api: Table3D = {
    set(tiles, sk) {
      const key = sk.join('|');
      if (key !== skinKey) {
        skinKey = key;
        skin = sk;
        tex.forEach((t) => t.dispose());
        tex.clear();
        bodyMat.dispose();
        bodyMat = resin(hexes(sk[0])[0].slice(0, 7));
        pieces.forEach((p) => (p.body.material = bodyMat));
        pieces.forEach((p, id) => {
          const m = p.face.material as MeshStandardMaterial;
          m.map = faceTex(Math.min(Math.floor(id / 10), id % 10), Math.max(Math.floor(id / 10), id % 10));
          m.bumpMap = m.map;
          m.needsUpdate = true;
        });
      }
      if (tiles.length) sc = Math.min(...tiles.map((t) => Math.min(t.w, t.h))) * K;
      const seen = new Set<number>();
      for (const t of tiles) {
        seen.add(t.id);
        const fresh = !pieces.has(t.id);
        const p = pieces.get(t.id) || make(t.id);
        const lo = Math.min(t.a, t.b);
        const hi = Math.max(t.a, t.b);
        if (fresh) {
          const m = p.face.material as MeshStandardMaterial;
          m.map = faceTex(lo, hi);
          m.bumpMap = m.map;
          m.needsUpdate = true;
        }
        const vert = t.h > t.w;
        const s = Math.min(t.w, t.h) * K;
        p.base.set(s, s, s);
        p.rotY = (vert ? Math.PI / 2 : 0) + (t.a > t.b ? Math.PI : 0);
        const to = world(t);
        const from = p.g.position.clone();
        p.pos.copy(to);
        if (fresh || reduce()) {
          p.g.position.copy(to);
          p.g.rotation.set(0, p.rotY, 0);
          p.g.scale.copy(p.base);
        } else if (!p.busy && from.distanceTo(to) > 1e-4) {
          const s0 = p.g.scale.clone();
          anim(260, (k) => {
            const e = ease.io(k);
            p.g.position.lerpVectors(from, to, e);
            p.g.scale.lerpVectors(s0, p.base, e);
          });
          p.g.rotation.set(0, p.rotY, 0);
        } else if (!p.busy) p.g.scale.copy(p.base);
      }
      pieces.forEach((p, id) => {
        if (!seen.has(id)) {
          scene.remove(p.g);
          (p.face.material as MeshStandardMaterial).dispose();
          pieces.delete(id);
        }
      });
      dirty = true;
      kick();
    },

    drop(id, from, dur, big) {
      const p = pieces.get(id);
      if (!p || reduce()) return;
      const to = p.pos.clone();
      const lift = (big ? 1.6 : 1) * 0.9 * sc + 0.12;
      let start = to.clone().add(new Vector3(0, 2.2, 0.6));
      if (from) {
        const r = cv.getBoundingClientRect();
        const ray = new Raycaster();
        ray.setFromCamera(
          new Vector2(((from.x - r.left) / r.width) * 2 - 1, -((from.y - r.top) / r.height) * 2 + 1),
          cam,
        );
        const hit = new Vector3();
        if (ray.ray.intersectPlane(new Plane(new Vector3(0, 1, 0), -1.4), hit)) start = hit;
      }
      const spinY = (Math.random() < 0.5 ? -1 : 1) * (2.4 + Math.random() * 1.4);
      const spinX = (Math.random() - 0.5) * 1.2;
      const b = p.base;
      const S = big ? 1.3 : 1.16;
      p.busy = true;
      p.g.visible = true;
      p.g.position.copy(start);
      anim(
        dur,
        (k) => {
          const g = p.g;
          if (k < 0.52) {
            const e = ease.out(k / 0.52);
            g.position.lerpVectors(start, to, e);
            g.position.y = lerp(start.y, to.y + lift, e) + Math.sin(e * Math.PI) * 0.35;
            g.rotation.set(spinX * (1 - e), p.rotY + spinY * (1 - e), 0);
            g.scale.copy(b).multiplyScalar(lerp(1.35, S, e));
          } else if (k < 0.7) {
            const e = ease.io((k - 0.52) / 0.18);
            g.position.set(to.x, to.y + lift + 0.08 * sc * e, to.z);
            g.rotation.set(0, p.rotY, 0);
            g.scale.copy(b).multiplyScalar(S + 0.03 * e);
          } else if (k < 0.78) {
            const e = ease.inn((k - 0.7) / 0.08);
            g.position.set(to.x, to.y + (lift + 0.08 * sc) * (1 - e), to.z);
            g.scale.copy(b).multiplyScalar(lerp(S + 0.03, 1, e));
          } else if (k < 0.88) {
            g.position.copy(to);
            g.scale.set(b.x * 1.07, b.y * 0.62, b.z * 1.07);
          } else {
            const e = ease.out((k - 0.88) / 0.12);
            g.position.copy(to);
            g.scale.set(
              lerp(b.x * 1.07, b.x, e),
              lerp(b.y * 0.62, b.y, e) + Math.sin(e * Math.PI) * b.y * 0.12,
              lerp(b.z * 1.07, b.z, e),
            );
          }
        },
        0,
        () => {
          p.busy = false;
          p.g.position.copy(to);
          p.g.rotation.set(0, p.rotY, 0);
          p.g.scale.copy(b);
        },
      );
    },

    shuffle(dur, dirs) {
      if (reduce() || !dirs.length) return;
      const n = 28;
      const s = pieces.size ? sc : Math.max(0.14, Math.min(W, H) * K * 0.1);
      const R0 = Math.min(W, H) * K * 0.42;
      const tmp: { g: Group; a: number; r: number; sp: number; to: Vector3; d: number }[] = [];
      for (let i = 0; i < n; i++) {
        const body = new Mesh(unit, bodyMat);
        body.castShadow = true;
        const g = new Group();
        g.add(body);
        g.scale.setScalar(s);
        scene.add(g);
        const dir = dirs[i % dirs.length];
        const hw = (W / 2) * K * 0.92;
        const hh = (H / 2) * K * 0.88;
        const slot = Math.floor(i / dirs.length) - 3;
        const to =
          dir === 0
            ? new Vector3(slot * s * 1.1, 0.17 * s, hh)
            : dir === 2
              ? new Vector3(slot * s * 1.1, 0.17 * s, -hh)
              : dir === 1
                ? new Vector3(hw, 0.17 * s, slot * s * 1.1)
                : new Vector3(-hw, 0.17 * s, slot * s * 1.1);
        tmp.push({
          g,
          a: Math.random() * Math.PI * 2,
          r: R0 * (0.2 + Math.random() * 0.8),
          sp: (Math.random() < 0.5 ? -1 : 1) * (1.4 + Math.random() * 1.6),
          to,
          d: Math.random() * 0.12,
        });
      }
      const mix = 0.72;
      anim(
        dur,
        (k) => {
          for (const t of tmp) {
            if (k < mix) {
              // les mains mélangent : les dominos tournent, se croisent et se cognent
              const e = k / mix;
              const a = t.a + t.sp * e * Math.PI * 1.6 + Math.sin(e * 9 + t.a) * 0.3;
              const r = t.r * (0.7 + 0.3 * Math.sin(e * 7 + t.a * 3));
              t.g.position.set(
                Math.cos(a) * r * 1.7,
                0.17 * s + (tmp.indexOf(t) % 3) * 0.02 * s,
                Math.sin(a) * r * 0.85,
              );
              t.g.rotation.set(0, a * 1.7 + t.sp * e * 4, 0);
            } else {
              // chacun tire ses dominos vers lui
              const e = ease.io(Math.min(1, Math.max(0, (k - mix - t.d) / (1 - mix - 0.12))));
              if (!t.g.userData.from) t.g.userData.from = t.g.position.clone();
              t.g.position.lerpVectors(t.g.userData.from as Vector3, t.to, e);
              t.g.scale.setScalar(s * (1 - e * 0.6));
            }
          }
        },
        0,
        () => tmp.forEach((t) => scene.remove(t.g)),
      );
    },

    hide(id) {
      const p = pieces.get(id);
      if (!p) return;
      p.g.visible = false;
      dirty = true;
      kick();
      // sécurité : il réapparaît même si la pose n'arrive jamais
      setTimeout(() => {
        if (!p.g.visible) {
          p.g.visible = true;
          dirty = true;
          kick();
        }
      }, 1500);
    },

    bump(id, lvl) {
      const c = pieces.get(id);
      if (!c || reduce()) return;
      [...pieces.entries()]
        .filter(([k, p]) => k !== id && !p.busy)
        .map(([, p]) => [p, p.pos.distanceTo(c.pos)] as const)
        .sort((x, y) => x[1] - y[1])
        .slice(0, 2 + lvl * 2)
        .forEach(([p, d], i) => {
          const h = (0.25 + lvl * 0.14) * sc;
          const tilt = (Math.random() - 0.5) * 0.12 * lvl;
          anim(
            240,
            (k) => {
              const s = Math.sin(k * Math.PI);
              p.g.position.y = p.pos.y + h * s;
              p.g.rotation.set(tilt * s, p.rotY, -tilt * s);
            },
            i * 26 + Math.min(110, d * 60),
            () => {
              p.g.position.copy(p.pos);
              p.g.rotation.set(0, p.rotY, 0);
            },
          );
        });
    },

    nudge(strength) {
      if (reduce() || camBusy || strength <= 0) return;
      const amt = Math.min(1, strength) * 0.035;
      const side = (Math.random() - 0.5) * 0.02 * strength;
      anim(
        340,
        (k) => {
          const s = Math.sin(k * Math.PI) * (1 - k * 0.3);
          const p = camBase.clone().multiplyScalar(1 - amt * s);
          p.x += camBase.length() * side * s;
          camTo(p, look.set(0, 0, 0));
        },
        0,
        () => camTo(camBase, look.set(0, 0, 0)),
      );
    },

    celebrate(id) {
      const p = pieces.get(id);
      if (!p || reduce()) return;
      camBusy++;
      const target = p.pos.clone();
      const close = target.clone().add(camBase.clone().sub(target).multiplyScalar(0.55));
      const at = new Vector3();
      // approche lente (ralenti), pause, retour
      anim(
        2200,
        (k) => {
          const e = k < 0.45 ? ease.out(k / 0.45) : k < 0.7 ? 1 : 1 - ease.io((k - 0.7) / 0.3);
          const pos = camBase.clone().lerp(close, e);
          at.set(0, 0, 0).lerp(target, e * 0.8);
          camTo(pos, at);
          p.g.rotation.set(0, p.rotY + (k < 0.45 ? Math.sin(e * Math.PI) * 0.15 : 0), 0);
        },
        0,
        () => {
          camBusy = Math.max(0, camBusy - 1);
          p.g.rotation.set(0, p.rotY, 0);
          camTo(camBase, look.set(0, 0, 0));
        },
      );
    },

    onfit: null,
    get stage() {
      return !!stageEl;
    },
    rim: rimPts,
    share() {
      if (!stageEl) return null;
      return {
        scene,
        cam,
        cv,
        invalidate() {
          dirty = true;
          kick();
        },
        frame: () => ({ fw: W * K, fh: H * K, rim: RIM, rimh: RIMH }),
      };
    },

    screenOf(id) {
      const p = pieces.get(id);
      if (!p) return null;
      const r = cv.getBoundingClientRect();
      const v = p.pos.clone().project(cam);
      return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
    },

    sweep() {
      const all = [...pieces.values()];
      pieces.clear();
      if (!all.length) return;
      if (reduce()) {
        all.forEach((p) => scene.remove(p.g));
        dirty = true;
        kick();
        return;
      }
      all.forEach((p, i) => {
        const from = p.g.position.clone();
        const to = new Vector3(0, 0.4, 0);
        const s0 = p.g.scale.clone();
        const spin = (Math.random() - 0.5) * 5;
        anim(
          480,
          (k) => {
            const e = ease.inn(k);
            p.g.position.lerpVectors(from, to, e);
            p.g.rotation.set(0, p.rotY + spin * e, 0);
            p.g.scale.copy(s0).multiplyScalar(1 - e * 0.85);
          },
          i * 14,
          () => {
            scene.remove(p.g);
            (p.face.material as MeshStandardMaterial).dispose();
          },
        );
      });
    },

    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo?.disconnect();
      woodMap?.dispose();
      tex.forEach((t) => t.dispose());
      envTex.dispose();
      renderer.dispose();
      cv.remove();
    },
  };

  const ro = new ResizeObserver(() => fit());
  ro.observe(host);
  if (stageEl) ro.observe(stageEl);
  // le tapis change dans la boutique : on repeint le feutre
  const mo = stageEl
    ? new MutationObserver(() => {
        const c = (getComputedStyle(document.documentElement).getPropertyValue('--felt') || '').trim();
        if (c + '|' + (host.dataset.tapi || '') !== feltCol) {
          buildTable();
          dirty = true;
          kick();
        }
      })
    : null;
  mo?.observe(host, { attributes: true, attributeFilter: ['data-tapi'] });
  mo?.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class'] });
  cv.addEventListener('webglcontextlost', (e) => e.preventDefault());
  fit();
  return api;
}
