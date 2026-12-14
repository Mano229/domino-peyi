import { afterEach, describe, expect, it } from 'vitest';
import { aiPick, applyAct, champOf, cochons, deal, newState, place, type Seat, type State } from './engine';
import { ISLANDS, islandOf } from './islands';
import { seeded, setRng } from './random';
import { idOf, setCount, T } from './tiles';

afterEach(() => setRng(Math.random));

const seats = (n: number): Seat[] => Array.from({ length: n }, (_, i) => ({ n: `J${i}`, k: 'ai' }));

/** Tous les dominos du jeu sont là, une seule fois, et le serpent est continu. */
function checkTiles(S: State) {
  const total = setCount(S.top || 6);
  const ids: number[] = [...S.hands.flat(), ...S.dead];
  for (const x of S.chain) ids.push(idOf(Math.floor(x / 10), x % 10));
  if (ids.length !== total || new Set(ids).size !== total) throw new Error('dominos perdus ou en double');
  for (let k = 1; k < S.chain.length; k++)
    if (S.chain[k - 1] % 10 !== Math.floor(S.chain[k] / 10)) throw new Error('serpent cassé');
}

function playGame(isl: string, lv: number): State {
  const I = islandOf(isl);
  const S = newState(seats(I.n), 'classic', { team: I.team, isl });
  deal(S);
  for (let g = 0; g < 20000; g++) {
    checkTiles(S);
    if (S.phase === 'mancheEnd') {
      if (champOf(S) !== -1) {
        S.phase = 'partieEnd';
        return S;
      }
      deal(S);
      continue;
    }
    const i = S.turn;
    const m = aiPick(S, i, lv);
    if (!(m ? applyAct(S, i, { t: 'play', id: m.id, s: m.s }) : applyAct(S, i, { t: 'pass' })))
      throw new Error('coup refusé');
  }
  throw new Error('partie sans fin');
}

describe('règles des îles', () => {
  it('le double-neuf a 55 dominos, numérotés sans trou', () => {
    expect(setCount(9)).toBe(55);
    for (let id = 0; id < 55; id++) expect(idOf(T(id)[0], T(id)[1])).toBe(id);
  });

  it('Cuba : 10 dominos chacun, 15 qui dorment, le 9-9 ouvre', () => {
    const S = newState(seats(4), 'classic', { team: true, isl: 'cu' });
    deal(S);
    expect(S.hands.every((h) => h.length === 10)).toBe(true);
    expect(S.dead.length).toBe(15);
    const t = T(S.forced as number);
    expect(t[0]).toBe(t[1]);
  });

  it('Porto Rico : capicú +100, mais pas en finissant sur un double', () => {
    const mk = (last: number) => {
      const S = newState(seats(4), 'classic', { team: true, isl: 'pr' });
      deal(S);
      S.chain = [13, 32];
      S.hands = [[last], [idOf(6, 6)], [idOf(5, 5)], [idOf(0, 0)]];
      S.turn = 0;
      S.w = [0, 0, 0, 0];
      return S;
    };
    const A = mk(idOf(1, 2));
    place(A, 0, { id: idOf(1, 2), s: 'R' });
    expect(A.w[0]).toBe(22 + 100);
    const B = mk(idOf(2, 2));
    B.chain = [23, 32]; // 2 aux deux bouts : le 2-2 va des deux côtés, mais c'est un double
    place(B, 0, { id: idOf(2, 2), s: 'R' });
    expect(B.w[0]).toBe(22);
  });

  it('Rép. dominicaine : le gagnant marque toutes les mains, +30 pour une capicúa', () => {
    const S = newState(seats(4), 'classic', { team: true, isl: 'do' });
    deal(S);
    // serpent 1…2, le joueur 0 n'a plus que le 1-2 : il va des deux côtés
    S.chain = [13, 32];
    S.hands = [[idOf(1, 2)], [idOf(6, 6)], [idOf(5, 5)], [idOf(0, 0)]];
    S.turn = 0;
    S.w = [0, 0, 0, 0];
    place(S, 0, { id: idOf(1, 2), s: 'R' });
    expect(S.res?.w).toBe(0);
    expect(S.w[0]).toBe(12 + 10 + 0 + 30); // 6-6, 5-5, 0-0 et la capicúa
    expect(S.w[2]).toBe(S.w[0]);
  });

  for (const I of ISLANDS) {
    it(`${I.name} : 1 000 parties complètes sans erreur de règle`, () => {
      setRng(seeded(I.id.charCodeAt(0) * 977 + I.id.charCodeAt(1)));
      for (let g = 0; g < 1000; g++) {
        const S = playGame(I.id, g % 3);
        const c = champOf(S);
        if (c >= 0) expect(S.w[c]).toBeGreaterThanOrEqual(I.allScore ? 1 : I.target);
        if (I.score === 'manches') expect(Math.max(...S.w)).toBeLessThanOrEqual(I.target);
        expect(cochons(S).every((k) => S.w[k] === 0)).toBe(true);
      }
    }, 300000);
  }
});
