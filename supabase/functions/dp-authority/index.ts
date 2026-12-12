import { createClient } from 'npm:@supabase/supabase-js@2';
import { applyAuthoritativeAction } from '../../../game/src/core/authority.ts';
import { deal, newState, type Seat } from '../../../game/src/core/engine.ts';

const supabaseUrl = Deno.env.get('SUPABASE_URL');
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

if (!supabaseUrl || !serviceRoleKey) throw new Error('Missing Supabase authority configuration');

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

Deno.serve(async (request) => {
  if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'invalid_json' }, 400);
  }

  const roomId = typeof body.roomId === 'string' ? body.roomId : '';
  const playerId = typeof body.playerId === 'string' ? body.playerId : '';
  const secret = typeof body.secret === 'string' ? body.secret : '';
  if (!roomId || !playerId || !secret) return json({ error: 'missing_credentials' }, 400);

  const { data: room, error: roomError } = await supabase
    .from('dp_authority_rooms')
    .select('*')
    .eq('id', roomId)
    .single();
  if (roomError || !room) return json({ error: 'room_not_found' }, 404);

  const { data: player, error: playerError } = await supabase
    .from('dp_authority_players')
    .select('*')
    .eq('room_id', roomId)
    .eq('player_id', playerId)
    .single();
  if (playerError || !player) return json({ error: 'invalid_player' }, 403);

  if (body.operation === 'start') {
    const { error: startRpcError } = await supabase.rpc('dp_start_authority_room', {
      p_room_id: roomId,
      p_player_id: playerId,
      p_secret: secret,
    });
    if (startRpcError) return json({ error: 'invalid_host' }, 403);
    const { data: players, error: playersError } = await supabase
      .from('dp_authority_players')
      .select('name,avatar,seat')
      .eq('room_id', roomId)
      .order('seat');
    if (playersError || !players) return json({ error: 'players_unavailable' }, 409);
    const count = room.format === 'classic-3' ? 3 : 4;
    if (players.length !== count) return json({ error: 'players_incomplete' }, 409);
    const seats: Seat[] = players.map((entry) => ({
      n: entry.name,
      k: 'net',
      av: entry.avatar,
    }));
    const team = room.format === 'team-4';
    const state = newState(seats, 'classic', { team, fs: 'pts' });
    deal(state);
    const { error: startError } = await supabase
      .from('dp_authority_rooms')
      .update({ status: 'playing', state, revision: 0, updated_at: new Date().toISOString() })
      .eq('id', roomId);
    if (startError) return json({ error: 'start_failed' }, 409);
    return json({ roomId, revision: 0, state });
  }

  if (body.operation === 'action') {
    if (room.status !== 'playing') return json({ error: 'room_not_playing' }, 409);
    const revision = typeof body.revision === 'number' ? body.revision : -1;
    if (!Number.isSafeInteger(revision) || revision !== room.revision + 1) {
      return json({ error: 'invalid_revision' }, 409);
    }
    const action = body.action;
    if (!action || typeof action !== 'object') return json({ error: 'invalid_action' }, 400);
    const { error: enqueueError } = await supabase.rpc('dp_submit_authority_action', {
      p_room_id: roomId,
      p_player_id: playerId,
      p_secret: secret,
      p_revision: revision,
      p_payload: action,
    });
    if (enqueueError) return json({ error: 'invalid_action_request' }, 409);
    const state = room.state;
    if (!state || !Array.isArray(state.seats) || state.turn !== player.seat) {
      return json({ error: 'not_your_turn' }, 409);
    }
    const result = applyAuthoritativeAction(state, player.seat, room.revision, action as never);
    if (!result.accepted) return json({ error: 'illegal_action' }, 409);
    const now = new Date().toISOString();
    const { error: actionError } = await supabase
      .from('dp_authority_actions')
      .insert({
        room_id: roomId,
        revision,
        player_id: playerId,
        payload: action,
        accepted: true,
      });
    if (actionError) return json({ error: 'action_conflict' }, 409);
    const { error: stateError } = await supabase
      .from('dp_authority_rooms')
      .update({ state: result.state, revision: result.revision, updated_at: now })
      .eq('id', roomId)
      .eq('revision', room.revision);
    if (stateError) return json({ error: 'state_conflict' }, 409);
    return json({ roomId, revision: result.revision, state: result.state });
  }

  return json({ error: 'unknown_operation' }, 400);
});
