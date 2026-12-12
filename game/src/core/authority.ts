import type { Action, State } from './engine';
import { applyAct } from './engine';

export interface AuthorityActionEnvelope {
  roomId: string;
  playerId: string;
  revision: number;
  action: Action;
}

export interface AuthorityResult {
  accepted: boolean;
  revision: number;
  state: State;
}

const isRevision = (value: number): boolean =>
  Number.isSafeInteger(value) && value >= 0;

export function applyAuthoritativeAction(
  state: State,
  seat: number,
  revision: number,
  action: Action,
): AuthorityResult {
  if (!isRevision(revision) || seat < 0 || seat >= state.n || state.turn !== seat) {
    return { accepted: false, revision, state };
  }
  const accepted = applyAct(state, seat, action);
  return { accepted, revision: accepted ? revision + 1 : revision, state };
}

export function validateAuthorityEnvelope(
  envelope: AuthorityActionEnvelope,
  expectedRevision: number,
  seatCount: number,
): boolean {
  if (!envelope.roomId || envelope.roomId.length > 80) return false;
  if (!envelope.playerId || !/^[A-Za-z0-9_-]{8,80}$/.test(envelope.playerId)) return false;
  if (envelope.revision !== expectedRevision + 1) return false;
  if (!Number.isInteger(seatCount) || seatCount < 3 || seatCount > 4) return false;
  return envelope.action.t === 'play' || envelope.action.t === 'pass' || envelope.action.t === 'pow';
}
