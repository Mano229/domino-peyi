import { afterEach, describe, expect, it, vi } from 'vitest';
import { callAuthority, createAuthorityRoom, joinAuthorityRoom } from './authority-client';

afterEach(() => vi.restoreAllMocks());

describe('client Supabase autoritaire', () => {
  it('appelle l’Edge Function avec la clé publiée', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          roomId: 'room-1',
          revision: 2,
          state: { phase: 'play' },
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    ) as unknown as typeof fetch;
    const result = await callAuthority(
      'https://example.supabase.co',
      'public-key',
      {
        operation: 'action',
        roomId: 'room-1',
        playerId: 'player-11111111',
        secret: 'secret',
        revision: 2,
        action: { t: 'pass' },
      },
      fetchImpl,
    );
    expect(result.revision).toBe(2);
    expect(fetchImpl).toHaveBeenCalledWith(
      'https://example.supabase.co/functions/v1/dp-authority',
      expect.objectContaining({ method: 'POST', headers: expect.objectContaining({ apikey: 'public-key' }) }),
    );
  });

  it('transforme une réponse HTTP autoritaire en erreur', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: 'illegal_action' }), {
        status: 409,
        headers: { 'content-type': 'application/json' },
      }),
    ) as unknown as typeof fetch;
    await expect(
      callAuthority(
        'https://example.supabase.co',
        'public-key',
        {
          operation: 'action',
          roomId: 'room-1',
          playerId: 'player-11111111',
          secret: 'secret',
          revision: 1,
          action: { t: 'pass' },
        },
        fetchImpl,
      ),
    ).rejects.toThrow('illegal_action');
  });

  it('crée une salle via le RPC Supabase', async () => {
    const rpc = vi.fn().mockResolvedValue({
      data: { id: 'room-1', code: 'ABCD', revision: 0 },
      error: null,
    });
    await expect(
      createAuthorityRoom(
        { rpc },
        {
          playerId: 'player-11111111',
          secret: 'secret',
          name: 'J1',
          avatar: 1,
          format: 'classic-3',
          code: 'ABCD',
        },
      ),
    ).resolves.toEqual({ id: 'room-1', code: 'ABCD', revision: 0 });
  });

  it('rejette une réponse RPC incomplète', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: { id: 'room-1' }, error: null });
    await expect(
      createAuthorityRoom(
        { rpc },
        {
          playerId: 'player-11111111',
          secret: 'secret',
          name: 'J1',
          avatar: 1,
          format: 'classic-3',
          code: 'ABCD',
        },
      ),
    ).rejects.toThrow('authority_room_invalid_response');
  });

  it('rejoint une salle et récupère son siège', async () => {
    const rpc = vi.fn().mockResolvedValue({
      data: { id: 'room-1', code: 'ABCD', seat: 2 },
      error: null,
    });
    await expect(
      joinAuthorityRoom(
        { rpc },
        {
          code: 'ABCD',
          playerId: 'player-22222222',
          secret: 'secret',
          name: 'J2',
          avatar: 2,
        },
      ),
    ).resolves.toEqual({ id: 'room-1', code: 'ABCD', seat: 2 });
  });
});
