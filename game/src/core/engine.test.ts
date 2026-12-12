import { afterEach, describe, expect, it } from 'vitest';
import { aiPick, applyAct, champOf, cochons, deal, newState, opts, type Seat, type State } from './engine';
import { rand, seeded, setRng } from './random';
import { T } from './tiles';

const seats = (n: number): Seat[] => Array.from({ length: n }, (_, i) => ({ n: `J${i}`, k: 'ai' }));

/** Joue une partie complète entre ordis et vérifie les règles à chaque coup. */
function playGame(n: number, opt: { team?: boolean; fs?: string; mode?: string; lv?: number }): State {
  const S = newState(seats(n), opt.mode || 'classic', { team: opt.team, fs: opt.fs });
  let guard = 0;
  deal(S);
  while (guard++ < 5000) {
    checkTiles(S);
    if (S.phase === 'mancheEnd') {
      if (champOf(S) !== -1) {
        S.phase = 'partieEnd';
        break;
      }
      deal(S);
      continue;
    }
    const i = S.turn;
    if (S.mode === 'clash' && S.pw[i].p && S.pu !== S.tc && rand() < 0.05) {
      if (!applyAct(S, i, { t: 'pow', k: 'p' })) throw new Error('pouvoir refusé');
    }
    const m = aiPick(S, i, opt.lv ?? 1);
    const ok = m ? applyAct(S, i, { t: 'play', id: m.id, s: m.s }) : applyAct(S, i, { t: 'pass' });
    if (!ok) throw new Error("coup de l'ordi refusé");
  }
  expect(S.phase).toBe('partieEnd');
  return S;
}

/** Les 28 dominos sont toujours tous là, une seule fois. */
function checkTiles(S: State) {
  const ids: number[] = [...S.hands.flat(), ...S.dead];
  for (const x of S.chain) {
    const a = Math.floor(x / 10);
    const b = x % 10;
    ids.push(T_INDEX(Math.min(a, b), Math.max(a, b)));
  }
  if (ids.length !== 28 || new Set(ids).size !== 28) throw new Error('dominos perdus ou en double : ' + ids.join(','));
  // le serpent est continu : chaque bout touche le suivant
  for (let k = 1; k < S.chain.length; k++)
    if (S.chain[k - 1] % 10 !== Math.floor(S.chain[k] / 10)) throw new Error('serpent cassé : ' + S.chain.join(' '));
}
const IDX = new Map<number, number>();
for (let id = 0; id < 28; id++) IDX.set(T(id)[0] * 10 + T(id)[1], id);
const T_INDEX = (a: number, b: number) => IDX.get(a * 10 + b) ?? -1;

afterEach(() => setRng(Math.random));

describe('moteur Domino Péyi', () => {
  it('distribue 7 dominos par joueur et met le reste de côté', () => {
    for (const n of [3, 4]) {
      const S = newState(seats(n), 'classic');
      deal(S);
      expect(S.hands.every((h) => h.length === 7)).toBe(true);
      expect(S.dead.length).toBe(28 - 7 * n);
    }
  });

  it('la première manche est ouverte par le plus gros double, imposé', () => {
    setRng(seeded(42));
    const S = newState(seats(3), 'classic');
    deal(S);
    const o = opts(S, S.turn);
    expect(o).toHaveLength(1);
    expect(o[0].id).toBe(S.forced);
    expect(opts(S, (S.turn + 1) % 3)).toHaveLength(0);
  });

  it('refuse les coups illégaux sans rien changer', () => {
    setRng(seeded(7));
    const S = newState(seats(3), 'classic');
    deal(S);
    const before = JSON.stringify(S);
    const other = (S.turn + 1) % 3;
    expect(applyAct(S, other, { t: 'play', id: S.hands[other][0], s: 'R' })).toBe(false);
    expect(applyAct(S, S.turn, { t: 'pass' })).toBe(false); // il peut jouer, il ne peut pas bouder
    expect(applyAct(S, S.turn, { t: 'pow', k: 'p' })).toBe(false); // pas de pouvoir en Klasik
    expect(applyAct(S, S.turn, null)).toBe(false);
    expect(JSON.stringify(S)).toBe(before);
  });

  it('fin de partie : 3 points gagne, tous ≥ 1 point = le meilleur gagne, égalité = nulle', () => {
    const S = newState(seats(3), 'classic');
    S.w = [3, 0, 1];
    expect(champOf(S)).toBe(0);
    S.w = [1, 2, 1];
    expect(champOf(S)).toBe(1);
    S.w = [2, 2, 1];
    expect(champOf(S)).toBe(-2);
    S.w = [2, 0, 1];
    expect(champOf(S)).toBe(-1);
  });

  it('cochon = ceux qui finissent à 0 point quand un joueur gagne', () => {
    const S = newState(seats(3), 'classic');
    S.w = [3, 0, 1];
    S.res = { w: 0, blocked: false, pts: [0, 0, 0], champ: 0, auto: false };
    expect(cochons(S)).toEqual([1]);
  });

  it('en 2 contre 2, les partenaires marquent ensemble', () => {
    const S = newState(seats(4), 'classic', { team: true });
    S.w = [3, 0, 3, 0];
    expect(champOf(S)).toBe(0);
  });

  it('rejoue une simulation à l’identique avec la même graine', () => {
    const simulate = () => {
      setRng(seeded(20261212));
      const { w, phase, res, chain, hands, msgs } = playGame(3, { mode: 'clash', lv: 2 });
      return { w, phase, res, chain, hands, msgs };
    };

    expect(simulate()).toEqual(simulate());
  });

  const formats: [string, number, { team?: boolean; fs?: string; mode?: string }][] = [
    ['3 joueurs', 3, {}],
    ['4 joueurs', 4, {}],
    ['2 contre 2', 4, { team: true }],
    ['fèmé nul', 3, { fs: 'nul' }],
    ['Clash à 3', 3, { mode: 'clash' }],
  ];
  for (const [name, n, opt] of formats) {
    it(`${name} : 2 000 parties complètes sans erreur de règle`, () => {
      setRng(seeded(n * 1000 + name.length));
      for (let g = 0; g < 2000; g++) playGame(n, { ...opt, lv: g % 3 });
    }, 120000);
  }
});
