export type AuthorityOperation = 'start' | 'action';

export interface AuthorityRequest {
  operation: AuthorityOperation;
  roomId: string;
  playerId: string;
  secret: string;
  revision?: number;
  action?: {
    t: 'play' | 'pass' | 'pow';
    id?: number;
    s?: 'L' | 'R';
    k?: 'p' | 'z' | 'c';
  };
}

export interface AuthorityResponse {
  roomId?: string;
  revision?: number;
  state?: unknown;
  error?: string;
}

export const callAuthority = async (
  url: string,
  publishableKey: string,
  request: AuthorityRequest,
  fetchImpl: typeof fetch = fetch,
): Promise<AuthorityResponse> => {
  if (!url || !publishableKey) throw new Error('Authority configuration missing');
  const response = await fetchImpl(`${url.replace(/\/$/, '')}/functions/v1/dp-authority`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', apikey: publishableKey },
    body: JSON.stringify(request),
  });
  const payload = await response.json().catch(() => ({ error: 'invalid_response' }));
  if (!response.ok) throw new Error(payload.error || `authority_http_${response.status}`);
  return payload;
};

export interface AuthorityRpcResult {
  data: unknown;
  error: unknown;
}

export interface AuthorityRpcClient {
  rpc(name: string, args: Record<string, unknown>): Promise<AuthorityRpcResult>;
}

export const createAuthorityRoom = async (
  client: AuthorityRpcClient,
  input: {
    playerId: string;
    secret: string;
    name: string;
    avatar: number;
    format: 'classic-3' | 'classic-4' | 'team-4';
    code: string;
  },
): Promise<{ id: string; code: string; revision: number }> => {
  const { data, error } = await client.rpc('dp_create_authority_room', {
    p_player_id: input.playerId,
    p_secret: input.secret,
    p_name: input.name,
    p_avatar: input.avatar,
    p_format: input.format,
    p_code: input.code,
  });
  if (error) throw new Error('authority_room_create_failed');
  if (!data || typeof data !== 'object') throw new Error('authority_room_invalid_response');
  const room = data as Record<string, unknown>;
  if (typeof room.id !== 'string' || typeof room.code !== 'string' || !Number.isSafeInteger(room.revision)) {
    throw new Error('authority_room_invalid_response');
  }
  return { id: room.id, code: room.code, revision: room.revision as number };
};

export const joinAuthorityRoom = async (
  client: AuthorityRpcClient,
  input: {
    code: string;
    playerId: string;
    secret: string;
    name: string;
    avatar: number;
  },
): Promise<{ id: string; code: string; seat: number }> => {
  const { data, error } = await client.rpc('dp_join_authority_room', {
    p_code: input.code,
    p_player_id: input.playerId,
    p_secret: input.secret,
    p_name: input.name,
    p_avatar: input.avatar,
  });
  if (error) throw new Error('authority_room_join_failed');
  if (!data || typeof data !== 'object') throw new Error('authority_room_invalid_response');
  const room = data as Record<string, unknown>;
  if (typeof room.id !== 'string' || typeof room.code !== 'string' || !Number.isInteger(room.seat)) {
    throw new Error('authority_room_invalid_response');
  }
  return { id: room.id, code: room.code, seat: room.seat as number };
};
