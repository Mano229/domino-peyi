import { describe, expect, it } from 'vitest';
import { deal, newState, opts, type Seat } from './engine';
import { applyAuthoritativeAction, validateAuthorityEnvelope } from './authority';

const seats: Seat[] = [
  { n: 'J1', k: 'net', p: 'player-11111111' },
  { n: 'J2', k: 'net', p: 'player-22222222' },
  { n: 'J3', k: 'net', p: 'player-33333333' },
];

describe('autorité multijoueur', () => {
  it('accepte seulement une révision strictement suivante', () => {
    expect(
      validateAuthorityEnvelope(
        {
          roomId: 'room-1',
          playerId: 'player-11111111',
          revision: 4,
          action: { t: 'pass' },
        },
        3,
        3,
      ),
    ).toBe(true);
    expect(
      validateAuthorityEnvelope(
        {
          roomId: 'room-1',
          playerId: 'player-11111111',
          revision: 3,
          action: { t: 'pass' },
        },
        3,
        3,
      ),
    ).toBe(false);
  });

  it('rejette un siège qui ne tient pas le tour', () => {
    const state = newState(seats, 'classic');
    deal(state);
    const seat = state.turn;
    const other = (seat + 1) % state.n;
    const move = state.hands[seat][0];
    const result = applyAuthoritativeAction(state, other, 1, { t: 'play', id: move, s: 'R' });
    expect(result.accepted).toBe(false);
    expect(result.revision).toBe(1);
  });

  it('avance la révision seulement après une action légale', () => {
    const state = newState(seats, 'classic');
    deal(state);
    const seat = state.turn;
    const move = opts(state, seat)[0];
    const result = applyAuthoritativeAction(state, seat, 8, {
      t: 'play',
      id: move.id,
      s: move.s,
    });
    expect(result.accepted).toBe(true);
    expect(result.revision).toBe(9);
  });

  it('un coup illégal ne modifie pas le tour ni la révision', () => {
    const state = newState(seats, 'classic');
    deal(state);
    const seat = state.turn;
    const before = JSON.stringify(state);
    const result = applyAuthoritativeAction(state, seat, 8, { t: 'pass' });
    expect(result.accepted).toBe(false);
    expect(result.revision).toBe(8);
    expect(JSON.stringify(state)).toBe(before);
  });
});
