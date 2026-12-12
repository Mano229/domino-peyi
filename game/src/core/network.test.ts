import { describe, expect, it } from 'vitest';
import {
  acceptNetworkSequence,
  isJoinPayload,
  isLobbyPayload,
  isStatePayload,
  parseNetworkAction,
  toEngineAction,
} from './network';

describe('protocole réseau Domino Péyi', () => {
  it('rejette les identifiants de joueur mal formés', () => {
    expect(isJoinPayload({ id: 'short', n: 'Test', av: 1, pk: 'abcd', t: '' })).toBe(false);
    expect(isJoinPayload({ id: 'player-ABC123', n: 'Test', av: 1, pk: 'abcd', t: '' })).toBe(true);
  });

  it('rejette un pseudo trop long ou un avatar invalide', () => {
    expect(isJoinPayload({ id: 'player-ABC123', n: 'x'.repeat(15), av: 1, pk: 'abcd', t: '' })).toBe(false);
    expect(isJoinPayload({ id: 'player-ABC123', n: 'Test', av: 10, pk: 'abcd', t: '' })).toBe(false);
  });

  it('valide les trois types d’action', () => {
    expect(parseNetworkAction({ t: 'pass', n: 1 })).toEqual({ t: 'pass', n: 1 });
    expect(parseNetworkAction({ t: 'play', n: 2, id: 27, s: 'L' })).toEqual({ t: 'play', n: 2, id: 27, s: 'L' });
    expect(parseNetworkAction({ t: 'pow', n: 3, k: 'c', id: 4 })).toEqual({ t: 'pow', n: 3, k: 'c', id: 4 });
  });

  it('rejette les actions hors protocole', () => {
    expect(parseNetworkAction({ t: 'play', n: 1, id: 28, s: 'R' })).toBeNull();
    expect(parseNetworkAction({ t: 'play', n: 1, id: 1, s: 'X' })).toBeNull();
    expect(parseNetworkAction({ t: 'pow', n: 1, k: 'bogus' })).toBeNull();
    expect(parseNetworkAction({ t: 'pow', n: 1, k: 'c', id: -1 })).toBeNull();
    expect(parseNetworkAction({ t: 'pass', n: 0 })).toBeNull();
  });

  it('accepte une séquence strictement croissante', () => {
    expect(acceptNetworkSequence(0, 1)).toBe(true);
    expect(acceptNetworkSequence(3, 3)).toBe(false);
    expect(acceptNetworkSequence(3, 2)).toBe(false);
    expect(acceptNetworkSequence(3, 4.5)).toBe(false);
  });

  it('convertit les actions réseau en actions du moteur', () => {
    expect(toEngineAction({ t: 'pass', n: 1 })).toEqual({ t: 'pass' });
    expect(toEngineAction({ t: 'play', n: 2, id: 6, s: 'R' })).toEqual({ t: 'play', id: 6, s: 'R' });
    expect(toEngineAction({ t: 'pow', n: 3, k: 'z' })).toEqual({ t: 'pow', k: 'z' });
  });

  it('valide les enveloppes de lobby', () => {
    expect(isLobbyPayload({ code: 'ABCDE', seats: [], fmt: { n: 3 }, hpk: 'abcd' })).toBe(true);
    expect(isLobbyPayload({ code: 'ABCDE', seats: 'none', fmt: { n: 3 } })).toBe(false);
    expect(isLobbyPayload({ code: 'ABCDE', seats: [{ n: 'Test', av: 11 }], fmt: { n: 3 } })).toBe(false);
    expect(isLobbyPayload(null)).toBe(false);
  });

  it('rejette les états incomplets ou hors format', () => {
    expect(isStatePayload({ S: null })).toBe(false);
    expect(
      isStatePayload({
        S: {
          gid: 'ABC1',
          n: 3,
          seats: [
            { n: 'J1', k: 'me', p: 'player-ABC123' },
            { n: 'J2', k: 'ai' },
            { n: 'J3', k: 'ai' },
          ],
          hands: [[], [], []],
          chain: [],
          dead: [],
          turn: 0,
          phase: 'play',
        },
      }),
    ).toBe(true);
    expect(
      isStatePayload({
        S: { gid: 'ABC1', n: 2, seats: [], hands: [], chain: [], dead: [] },
      }),
    ).toBe(false);
  });
});
