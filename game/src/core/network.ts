import type { Action, Side } from './engine';

export interface SequencedAction {
  t: 'play' | 'pass' | 'pow';
  n: number;
  id?: number;
  s?: Side;
  k?: 'p' | 'z' | 'c';
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const isPlayerId = (value: unknown): value is string =>
  typeof value === 'string' && /^[A-Za-z0-9_-]{8,80}$/.test(value);

export const isPublicKey = (value: unknown): value is string =>
  typeof value === 'string' && value.length <= 200 && /^[A-Za-z0-9+/=_-]+$/.test(value);

export const parseNetworkAction = (value: unknown): SequencedAction | null => {
  if (!isRecord(value)) return null;
  const n = value.n;
  if (!Number.isInteger(n) || (n as number) < 1 || (n as number) > 2_147_483_647) return null;
  if (value.t === 'pass') return { t: 'pass', n: n as number };
  if (value.t === 'play') {
    if (!Number.isInteger(value.id) || (value.id as number) < 0 || (value.id as number) > 27) return null;
    if (value.s !== 'L' && value.s !== 'R') return null;
    return { t: 'play', n: n as number, id: value.id as number, s: value.s };
  }
  if (value.t === 'pow') {
    if (value.k !== 'p' && value.k !== 'z' && value.k !== 'c') return null;
    if (value.k === 'c') {
      if (!Number.isInteger(value.id) || (value.id as number) < 0 || (value.id as number) > 27) return null;
      return { t: 'pow', n: n as number, k: value.k, id: value.id as number };
    }
    return { t: 'pow', n: n as number, k: value.k };
  }
  return null;
};

export const toEngineAction = (value: SequencedAction): Action =>
  value.t === 'play'
    ? { t: 'play', id: value.id as number, s: value.s as Side }
    : value.t === 'pass'
      ? { t: 'pass' }
      : value.k === 'c'
        ? { t: 'pow', k: 'c', id: value.id }
        : { t: 'pow', k: value.k as 'p' | 'z' };

export const acceptNetworkSequence = (last: number, incoming: number): boolean =>
  Number.isInteger(incoming) && incoming > last;

export const isJoinPayload = (
  value: unknown,
): value is {
  id: string;
  n: string;
  av: number;
  pk: string;
  t: string;
} => {
  if (!isRecord(value)) return false;
  return (
    isPlayerId(value.id) &&
    typeof value.n === 'string' &&
    value.n.length <= 14 &&
    Number.isInteger(value.av) &&
    (value.av as number) >= 0 &&
    (value.av as number) < 10 &&
    isPublicKey(value.pk) &&
    (typeof value.t === 'string' ? value.t.length <= 64 : true)
  );
};

export const isLobbyPayload = (value: unknown): value is Record<string, unknown> => {
  if (!isRecord(value)) return false;
  if (typeof value.code !== 'string' || !/^[A-Z]{4,6}$/.test(value.code)) return false;
  if (!Array.isArray(value.seats) || value.seats.length > 4) return false;
  if (
    !value.seats.every((seat) => {
      if (!isRecord(seat)) return false;
      return (
        typeof seat.n === 'string' &&
        seat.n.length <= 14 &&
        Number.isInteger(seat.av) &&
        (seat.av as number) >= 0 &&
        (seat.av as number) < 10 &&
        (seat.p == null || isPlayerId(seat.p))
      );
    })
  )
    return false;
  if (!isRecord(value.fmt) || !Number.isInteger(value.fmt.n) || (value.fmt.n !== 3 && value.fmt.n !== 4)) return false;
  if (value.hpk != null && (!isPublicKey(value.hpk) || value.hpk === '')) return false;
  return true;
};

export const isStatePayload = (value: unknown): value is Record<string, unknown> => {
  if (!isRecord(value) || !isRecord(value.S)) return false;
  const state = value.S;
  if (value.hpk != null && (!isPublicKey(value.hpk) || value.hpk === '')) return false;
  if (!Number.isInteger(state.turn) || (state.turn as number) < 0 || (state.turn as number) >= (state.n as number))
    return false;
  if (typeof state.phase !== 'string' || !['play', 'mancheEnd', 'partieEnd'].includes(state.phase)) return false;
  if (
    !Array.isArray(state.seats) ||
    !state.seats.every((seat) => {
      if (!isRecord(seat)) return false;
      return (
        typeof seat.n === 'string' &&
        seat.n.length <= 14 &&
        typeof seat.k === 'string' &&
        (seat.p == null || isPlayerId(seat.p))
      );
    })
  )
    return false;
  if (!Array.isArray(state.hands) || !Array.isArray(state.chain) || !Array.isArray(state.dead)) return false;
  if (
    !state.hands.every((hand: unknown) =>
      Array.isArray(hand)
        ? hand.every((id) => Number.isInteger(id) && (id as number) >= -1 && (id as number) < 28)
        : Number.isInteger(hand) && (hand as number) >= 0 && (hand as number) <= 7,
    )
  )
    return false;
  if (!state.chain.every((id: unknown) => Number.isInteger(id) && (id as number) >= 0 && (id as number) <= 66))
    return false;
  if (!state.dead.every((id: unknown) => Number.isInteger(id) && (id as number) >= -1 && (id as number) < 28))
    return false;
  return (
    typeof state.gid === 'string' &&
    typeof state.n === 'number' &&
    (state.n as number) >= 3 &&
    (state.n as number) <= 4 &&
    Array.isArray(state.seats) &&
    state.seats.length === state.n &&
    Array.isArray(state.hands) &&
    state.hands.length === state.n &&
    Array.isArray(state.chain) &&
    Array.isArray(state.dead)
  );
};
