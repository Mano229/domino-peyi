/**
 * Moteur de Domino Péyi : règles pures, sans écran, sans son, sans réseau.
 * 3 ou 4 joueurs, 2 contre 2, modes Klasik et Clash, fèmé compté ou nul.
 * Tout ce qui est ici est testé dans engine.test.ts.
 */
import { pick, rand, rhex, seeded, shuffle } from './random';
import { T, sum } from './tiles';

export type Side = 'L' | 'R';
export type Phase = 'play' | 'mancheEnd' | 'partieEnd';
export type PowerKey = 'p' | 'z' | 'c';

export interface Seat {
  n: string;
  k: string;
  p?: string;
  av?: number;
  c?: string;
  [extra: string]: unknown;
}

export interface Msg {
  n: number;
  s: number;
  t: string;
  k: string;
  v: string;
}

export interface Result {
  w: number | null;
  blocked: boolean;
  pts: number[];
  champ: number;
  auto: boolean;
}

export interface Move {
  id: number;
  s: Side;
}

export type Action = { t: 'play'; id: number; s: Side } | { t: 'pass' } | { t: 'pow'; k: PowerKey; id?: number };

export interface State {
  gid: string;
  mode: string;
  seats: Seat[];
  n: number;
  team: boolean;
  seed?: number;
  fs: boolean;
  w: number[];
  manche: number;
  starter: number;
  first: boolean;
  phase: Phase;
  mn: number;
  msgs: Msg[];
  clk: number;
  hands: number[][];
  dead: number[];
  chain: number[];
  hi: number;
  hb?: number;
  passes: number;
  seen: number[][];
  pz: number[];
  skip: number | null;
  rev: number[];
  tc: number;
  pu: number;
  pw: { p: number; z: number; c: number }[];
  forced: number | null;
  turn: number;
  res: Result | null;
  left: number | null;
  [extra: string]: unknown;
}

/** Bout gauche et bout droit du serpent. */
export const La = (S: State): number => Math.floor(S.chain[0] / 10);
export const Rb = (S: State): number => S.chain[S.chain.length - 1] % 10;
/** Équipes (2 contre 2) ou joueurs seuls. */
export const UNITS = (S: State): number[][] =>
  S.team
    ? [
        [0, 2],
        [1, 3],
      ]
    : S.seats.map((_, i) => [i]);
export const unitOf = (S: State, i: number): number[] => (S.team ? [i % 2, (i % 2) + 2] : [i]);
export const mates = (S: State, i: number, j: number): boolean => i !== j && S.team && i % 2 === j % 2;
export const RN = (n: number): number[] => [...Array(n).keys()];

export function say(S: State, s: number, t: string, k?: string, v?: string): void {
  S.mn = (S.mn || 0) + 1;
  S.msgs = (S.msgs || []).concat({ n: S.mn, s, t, k: k || 'bub', v: v || '' }).slice(-6);
}

export function newState(seats: Seat[], mode: string, ru?: { team?: boolean; fs?: string; seed?: number }): State {
  ru = ru || {};
  const n = seats.length;
  return {
    gid: rhex(4),
    mode,
    seats,
    n,
    team: !!(ru.team && n === 4),
    fs: ru.fs === 'nul',
    seed: ru.seed || 0,
    w: Array(n).fill(0),
    manche: 0,
    starter: 0,
    first: true,
    phase: 'play',
    mn: 0,
    msgs: [],
    clk: 0,
    hands: seats.map(() => []),
    dead: [],
    chain: [],
  } as unknown as State;
}

export function deal(S: State): void {
  const n = S.n;
  // donne semée (Défi jodi a) : même suite de donnes pour tout le monde, quoi que fassent les ordis
  const ids = shuffle([...Array(28).keys()], S.seed ? seeded(S.seed * 31 + S.manche) : undefined);
  S.hands = RN(n).map((i) => ids.slice(i * 7, i * 7 + 7).sort((x, y) => x - y));
  S.dead = ids.slice(n * 7);
  Object.assign(S, {
    chain: [],
    hi: -1,
    passes: 0,
    seen: RN(n).map(() => []),
    pz: Array(n).fill(0),
    skip: null,
    rev: Array(n).fill(-1),
    tc: 0,
    pu: -1,
    pw: RN(n).map(() => ({ p: 1, z: 1, c: n < 4 ? 1 : 0 })),
    forced: null,
    phase: 'play',
    res: null,
    left: null,
  });
  S.manche++;
  if (S.first) {
    // première manche : le plus gros double ouvre (sinon le plus gros domino)
    let best: { k: number; i: number; id: number } | null = null;
    S.hands.forEach((h, i) =>
      h.forEach((id) => {
        const t = T(id);
        const k = (t[0] === t[1] ? 100 : 0) + t[0] + t[1];
        if (!best || k > best.k) best = { k, i, id };
      }),
    );
    const b = best as unknown as { k: number; i: number; id: number };
    S.turn = b.i;
    S.forced = b.id;
    S.first = false;
  } else S.turn = S.starter;
  S.starter = S.turn;
}

/** Coups possibles du joueur i. */
export function opts(S: State, i: number): Move[] {
  const h = S.hands[i] || [];
  const o: Move[] = [];
  if (!S.chain.length) {
    h.forEach((id) => {
      if (id >= 0 && (S.forced == null || id === S.forced)) o.push({ id, s: 'R' });
    });
    return o;
  }
  const l = La(S);
  const r = Rb(S);
  h.forEach((id) => {
    if (id < 0) return;
    const t = T(id);
    const fl = t.includes(l);
    const fr = t.includes(r);
    if (fl) o.push({ id, s: 'L' });
    if (fr && !(fl && l === r)) o.push({ id, s: 'R' });
  });
  return o;
}

export function advance(S: State): void {
  S.tc++;
  S.left = null;
  let n = (S.turn + 1) % S.n;
  if (S.skip === n) {
    S.skip = null;
    say(S, n, 'Pasé… mwen ka rété la.', 'pass');
    n = (n + 1) % S.n;
  }
  S.turn = n;
}

export function place(S: State, i: number, o: Move): void {
  const t = T(o.id);
  S.hands[i] = S.hands[i].filter((x) => x !== o.id);
  if (!S.chain.length) {
    S.chain.push(t[0] * 10 + t[1]);
    S.hi = 0;
  } else if (o.s === 'L') {
    const l = La(S);
    S.chain.unshift(t[1] === l ? t[0] * 10 + t[1] : t[1] * 10 + t[0]);
    S.hi = 0;
  } else {
    const r = Rb(S);
    S.chain.push(t[0] === r ? t[0] * 10 + t[1] : t[1] * 10 + t[0]);
    S.hi = S.chain.length - 1;
  }
  S.forced = null;
  S.passes = 0;
  S.pz[i] = 0;
  S.clk++;
  S.hb = i;
  if (!S.hands[i].length) {
    say(S, i, 'Domino !', 'bub', 'domino');
    endManche(S, i, false);
    return;
  }
  advance(S);
}

export function pass(S: State, i: number): void {
  if (S.chain.length)
    [La(S), Rb(S)].forEach((v) => {
      if (!S.seen[i].includes(v)) S.seen[i].push(v);
    });
  S.passes++;
  S.pz[i] = 1;
  say(S, i, pick(['Mwen boudé…', 'Boudé !', 'Ou fèmé mwen !']), 'pass', rand() < 0.5 ? 'boude' : '');
  if (S.passes >= S.n) {
    say(S, i, S.fs ? 'Domino a fèmé : manche nulle' : 'Domino a fèmé !', 'info', 'feme');
    endManche(S, null, true);
    return;
  }
  advance(S);
}

export function usePow(S: State, i: number, k: PowerKey, id?: number): void {
  const n = S.seats[i].n;
  S.pu = S.tc;
  if (k === 'p') {
    S.pw[i].p = 0;
    S.skip = (i + 1) % S.n;
    say(S, i, `${n} utilise Pasé : ${S.seats[(i + 1) % S.n].n} saute son tour`, 'info', 'pase');
  } else if (k === 'z') {
    S.pw[i].z = 0;
    S.rev[i] = S.tc + S.n - 1;
    say(S, i, `${n} utilise Zyé`, 'info', 'zye');
  } else if (k === 'c') {
    S.pw[i].c = 0;
    const j = (rand() * S.dead.length) | 0;
    const nt = S.dead[j];
    S.dead[j] = id as number;
    S.hands[i] = S.hands[i].map((x) => (x === id ? nt : x)).sort((a, b) => a - b);
    say(S, i, `${n} utilise Chanjé`, 'info', 'chanje');
  }
}

/**
 * Gagnant de la partie : siège du champion (3 points),
 * -2 = partie nulle (tous ont au moins 1 point, égalité en tête), -1 = la partie continue.
 */
export function champOf(S: State): number {
  const U = UNITS(S);
  const sc = U.map((u) => S.w[u[0]]);
  const k = sc.findIndex((x) => x >= 3);
  if (k >= 0) return U[k][0];
  if (!S.team && sc.every((x) => x >= 1)) {
    const m = Math.max(...sc);
    const top = RN(sc.length).filter((j) => sc[j] === m);
    return top.length === 1 ? U[top[0]][0] : -2;
  }
  return -1;
}

export function endManche(S: State, w: number | null, blocked: boolean): void {
  const pts = S.hands.map((h) => h.reduce((s, id) => s + sum(id), 0));
  if (blocked) {
    if (S.fs) w = null;
    else if (S.team) {
      const t0 = pts[0] + pts[2];
      const t1 = pts[1] + pts[3];
      w = t0 === t1 ? null : t0 < t1 ? (pts[0] <= pts[2] ? 0 : 2) : pts[1] <= pts[3] ? 1 : 3;
    } else {
      const m = Math.min(...pts);
      const ws = RN(S.n).filter((i) => pts[i] === m);
      w = ws.length === 1 ? ws[0] : null;
    }
  }
  if (w !== null) {
    unitOf(S, w).forEach((k) => S.w[k]++);
    S.starter = w;
  } else S.starter = (S.starter + 1) % S.n;
  const champ = champOf(S);
  const full = champ >= 0 && S.w[champ] >= 3;
  S.res = { w, blocked, pts, champ, auto: champ !== -1 && !full };
  S.phase = 'mancheEnd';
  S.left = null;
}

/** Joueurs (ou équipes) qui finissent la partie à 0 point. */
export function cochons(S: State): number[] {
  const c = S.res && S.res.champ;
  if (c == null || c < 0) return [];
  return UNITS(S)
    .filter((u) => !u.includes(c) && S.w[u[0]] === 0)
    .flat();
}

/** Note d'un coup pour l'ordi (lv 0 = FASIL, 1 = MWAYEN, 2 = FÒ). */
export function evalMove(
  S: State,
  i: number,
  o: Move,
  lv: number,
): { s: number; c: Record<string, number>; nv: number } {
  const t = T(o.id);
  let nv: number;
  let ov: number;
  if (!S.chain.length) {
    nv = t[0];
    ov = t[1];
  } else if (o.s === 'L') {
    nv = t[1] === La(S) ? t[0] : t[1];
    ov = Rb(S);
  } else {
    nv = t[0] === Rb(S) ? t[1] : t[0];
    ov = La(S);
  }
  const restIds = S.hands[i].filter((x) => x !== o.id);
  const rest = restIds.map(T);
  const N = S.n;
  const nx = (i + 1) % N;
  let block = 0;
  for (let k = 1; k < N; k++) {
    const j = (i + k) % N;
    if (!S.seen[j].includes(nv)) continue;
    block += mates(S, i, j) ? -5 : j === nx ? 10 : 4;
  }
  const c = {
    heavy: t[0] + t[1],
    double: t[0] === t[1] ? 4 : 0,
    block,
    control: rest.filter((x) => x.includes(nv)).length * 1.5,
  };
  const safe = rest.length && !rest.some((x) => x.includes(nv) || x.includes(ov)) ? -3 : 0;
  let s = c.heavy + c.double + c.block + c.control + safe;
  if (lv >= 2) {
    const inChain = (n: number) =>
      S.chain.filter((x) => Math.floor(x / 10) === n || x % 10 === n).length + (t.includes(n) ? 1 : 0);
    const hid = (n: number) => 7 - inChain(n) - rest.filter((x) => x.includes(n)).length;
    const hn = hid(nv);
    const ho = nv === ov ? hn : hid(ov);
    const mine = rest.some((x) => x.includes(nv) || x.includes(ov));
    if (rest.length && hn === 0 && ho === 0) {
      if (mine) s += 14;
      else {
        const my = rest.reduce((a, x) => a + x[0] + x[1], 0);
        let mn = 99;
        for (let k = 1; k < N; k++) {
          const j = (i + k) % N;
          if (!mates(S, i, j)) mn = Math.min(mn, S.hands[j].length);
        }
        s += S.fs ? -4 : my < mn * 4.5 ? 16 : -16;
      }
    } else if (hn === 0) s += 6;
    else if (hn <= 1) s += 3;
    if (S.rev[i] >= S.tc && S.hands[nx]) {
      const can = S.hands[nx].some((id) => {
        const u = T(id);
        return u.includes(nv) || u.includes(ov);
      });
      s += mates(S, i, nx) ? (can ? 3 : -3) : can ? -4 : 9;
    }
    {
      const nxH = S.hands[nx].length;
      if (nxH && !(S.rev[i] >= S.tc)) {
        // probabilité que le joueur suivant ne puisse pas jouer
        const pool: (readonly [number, number])[] = [];
        for (let id = 0; id < 28; id++) {
          if (restIds.includes(id) || id === o.id) continue;
          const u = T(id);
          if (
            S.chain.some(
              (x) =>
                (Math.floor(x / 10) === u[0] && x % 10 === u[1]) || (Math.floor(x / 10) === u[1] && x % 10 === u[0]),
            )
          )
            continue;
          if (S.seen[nx].some((z) => u.includes(z))) continue;
          pool.push(u);
        }
        const g = pool.filter((u) => u.includes(nv) || u.includes(ov)).length;
        const U = Math.max(pool.length, nxH);
        let pn = 1;
        for (let k = 0; k < nxH; k++) pn *= Math.max(0, U - g - k) / (U - k);
        s += (mates(S, i, nx) ? -8 : 10) * pn;
      }
      s += new Set(rest.flat()).size * 0.8;
    }
    const dbl = rest.filter((x) => x[0] === x[1]);
    dbl.forEach((x) => {
      if (hid(x[0]) <= 1 && x[0] !== nv && x[0] !== ov) s -= x[0] * 0.6;
    });
  }
  return { s, c, nv };
}

export function aiPick(S: State, i: number, lv: number): Move | null {
  const o = opts(S, i);
  if (!o.length) return null;
  if (lv === 0) return pick(o);
  const sc = o.map((x) => evalMove(S, i, x, lv).s + rand() * (lv === 1 ? 10 : 0.5));
  return o[sc.indexOf(Math.max(...sc))];
}

/** Applique une action si elle est légale. Renvoie false (et ne change rien) sinon. */
export function applyAct(S: State, i: number, a: Action | null | undefined): boolean {
  if (!a || S.phase !== 'play' || S.turn !== i) return false;
  if (a.t === 'play') {
    const o = opts(S, i).find((x) => x.id === a.id && x.s === a.s);
    if (!o) return false;
    place(S, i, o);
    return true;
  }
  if (a.t === 'pass') {
    if (opts(S, i).length) return false;
    pass(S, i);
    return true;
  }
  if (a.t === 'pow') {
    const k = a.k;
    if (S.mode !== 'clash' || !['p', 'z', 'c'].includes(k) || !S.pw[i][k] || S.pu === S.tc) return false;
    if (k === 'c' && (!S.hands[i].includes(a.id as number) || !S.dead.length || (!S.chain.length && S.forced === a.id)))
      return false;
    usePow(S, i, k, a.id);
    return true;
  }
  return false;
}
