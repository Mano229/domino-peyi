import { describe, expect, it } from 'vitest';
import { aiPick, applyAct, champOf, deal, newState, unitOf, type Seat, type State } from './engine';
import { seeded, setRng } from './random';

/** Une partie complète ; lv[i] = niveau de l'ordi assis en i. Renvoie le siège champion (-2 si nulle). */
function play(lv: number[], team: boolean): number {
  const seats: Seat[] = lv.map((_, i) => ({ n: `J${i}`, k: 'ai' }));
  const S: State = newState(seats, 'classic', { team });
  deal(S);
  for (let g = 0; g < 5000; g++) {
    if (S.phase === 'mancheEnd') {
      const c = champOf(S);
      if (c !== -1) return c;
      deal(S);
      continue;
    }
    const i = S.turn;
    const m = aiPick(S, i, lv[i]);
    if (!(m ? applyAct(S, i, { t: 'play', id: m.id, s: m.s }) : applyAct(S, i, { t: 'pass' })))
      throw new Error('coup refusé');
  }
  throw new Error('partie sans fin');
}

const GAMES = Number(process.env.MET_GAMES || 1000);

describe('niveau Mèt', () => {
  it(`gagne au moins 60 % de ${GAMES} parties en 2 contre 2 face au niveau Difficile`, () => {
    setRng(seeded(97531));
    let win = 0;
    let lost = 0;
    for (let g = 0; g < GAMES; g++) {
      // on alterne les places pour que l'ordre de jeu ne favorise personne
      const metEven = g % 2 === 0;
      const lv = [0, 1, 2, 3].map((i) => ((i % 2 === 0) === metEven ? 3 : 2));
      const c = play(lv, true);
      if (c < 0) continue;
      const metSeat = metEven ? 0 : 1;
      const S = { team: true } as State;
      if (unitOf(S, metSeat).includes(c)) win++;
      else lost++;
    }
    const rate = win / (win + lost);
    process.stderr.write(`\n`);
    console.warn(`Mèt : ${win} victoires, ${lost} défaites, ${(rate * 100).toFixed(1)} %`);
    expect(rate).toBeGreaterThanOrEqual(0.6);
  }, 600000);
});
