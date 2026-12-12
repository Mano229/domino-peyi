create table if not exists public.dp_authority_rooms (
  id text primary key,
  code text not null unique check (code ~ '^[A-Z]{4,6}$'),
  host_pid text not null,
  format text not null check (format in ('classic-3', 'classic-4', 'team-4')),
  status text not null default 'lobby' check (status in ('lobby', 'playing', 'finished')),
  state jsonb not null default '{}'::jsonb,
  revision bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.dp_authority_players (
  room_id text not null references public.dp_authority_rooms(id) on delete cascade,
  player_id text not null,
  secret_hash text not null,
  name text not null check (char_length(name) between 1 and 14),
  avatar integer not null check (avatar between 0 and 9),
  seat integer check (seat between 0 and 3),
  joined_at timestamptz not null default now(),
  primary key (room_id, player_id),
  unique (room_id, seat)
);

create table if not exists public.dp_authority_actions (
  room_id text not null references public.dp_authority_rooms(id) on delete cascade,
  revision bigint not null,
  player_id text not null,
  payload jsonb not null,
  accepted boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (room_id, revision)
);

alter table public.dp_authority_rooms enable row level security;
alter table public.dp_authority_players enable row level security;
alter table public.dp_authority_actions enable row level security;

create or replace function public.dp_create_authority_room(
  p_player_id text,
  p_secret text,
  p_name text,
  p_avatar integer,
  p_format text,
  p_code text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id text;
  v_room public.dp_authority_rooms;
begin
  if char_length(p_name) not between 1 and 14 or p_avatar not between 0 and 9 then
    raise exception 'invalid profile';
  end if;
  if p_format not in ('classic-3', 'classic-4', 'team-4') then
    raise exception 'invalid format';
  end if;
  if p_code !~ '^[A-Z]{4,6}$' then
    raise exception 'invalid code';
  end if;
  v_id := gen_random_uuid()::text;
  insert into public.dp_authority_rooms(id, code, host_pid, format)
  values (v_id, p_code, p_player_id, p_format)
  returning * into v_room;
  insert into public.dp_authority_players(room_id, player_id, secret_hash, name, avatar, seat)
  values (v_id, p_player_id, encode(extensions.digest(p_secret, 'sha256'), 'hex'), p_name, p_avatar, 0);
  return jsonb_build_object('id', v_room.id, 'code', v_room.code, 'revision', v_room.revision);
end;
$$;

create or replace function public.dp_join_authority_room(
  p_code text,
  p_player_id text,
  p_secret text,
  p_name text,
  p_avatar integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room public.dp_authority_rooms;
  v_seat integer;
begin
  if p_code !~ '^[A-Z]{4,6}$' or char_length(p_name) not between 1 and 14 or p_avatar not between 0 and 9 then
    raise exception 'invalid join';
  end if;
  select * into v_room from public.dp_authority_rooms where code = p_code for update;
  if v_room.id is null or v_room.status <> 'lobby' then
    raise exception 'room unavailable';
  end if;
  select coalesce(min(expected.seat), -1) into v_seat
  from generate_series(0, case v_room.format when 'classic-3' then 2 else 3 end) as expected(seat)
  where not exists (
    select 1 from public.dp_authority_players p
    where p.room_id = v_room.id and p.seat = expected.seat
  );
  if v_seat < 0 then
    raise exception 'room full';
  end if;
  insert into public.dp_authority_players(room_id, player_id, secret_hash, name, avatar, seat)
  values (v_room.id, p_player_id, encode(extensions.digest(p_secret, 'sha256'), 'hex'), p_name, p_avatar, v_seat)
  on conflict (room_id, player_id) do update
  set name = excluded.name, avatar = excluded.avatar;
  return jsonb_build_object('id', v_room.id, 'code', v_room.code, 'seat', v_seat);
end;
$$;

create or replace function public.dp_submit_authority_action(
  p_room_id text,
  p_player_id text,
  p_secret text,
  p_revision bigint,
  p_payload jsonb
)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room public.dp_authority_rooms;
  v_action_type text;
begin
  select * into v_room from public.dp_authority_rooms where id = p_room_id for update;
  if v_room.id is null or v_room.status <> 'playing' then
    raise exception 'room unavailable';
  end if;
  if not exists (
    select 1 from public.dp_authority_players
    where room_id = p_room_id
      and player_id = p_player_id
      and secret_hash = encode(extensions.digest(p_secret, 'sha256'), 'hex')
  ) then
    raise exception 'invalid player';
  end if;
  if p_revision <> v_room.revision + 1 then
    raise exception 'invalid revision';
  end if;
  if exists (
    select 1 from public.dp_authority_actions
    where room_id = p_room_id and revision = p_revision
  ) then
    raise exception 'duplicate revision';
  end if;
  v_action_type := p_payload->>'t';
  if v_action_type not in ('play', 'pass', 'pow') then
    raise exception 'invalid action';
  end if;
  insert into public.dp_authority_actions(room_id, revision, player_id, payload)
  values (p_room_id, p_revision, p_player_id, p_payload);
  return p_revision;
end;
$$;

create or replace function public.dp_start_authority_room(
  p_room_id text,
  p_player_id text,
  p_secret text
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room public.dp_authority_rooms;
begin
  select * into v_room from public.dp_authority_rooms where id = p_room_id for update;
  if v_room.id is null or v_room.status <> 'lobby' or v_room.host_pid <> p_player_id then
    raise exception 'invalid host';
  end if;
  if not exists (
    select 1 from public.dp_authority_players
    where room_id = p_room_id
      and player_id = p_player_id
      and secret_hash = encode(extensions.digest(p_secret, 'sha256'), 'hex')
  ) then
    raise exception 'invalid player';
  end if;
  update public.dp_authority_rooms
  set status = 'playing', revision = 0, updated_at = now()
  where id = p_room_id;
  return true;
end;
$$;

revoke all on function public.dp_create_authority_room(text,text,text,integer,text,text) from public;
revoke all on function public.dp_join_authority_room(text,text,text,text,integer) from public;
revoke all on function public.dp_submit_authority_action(text,text,text,bigint,jsonb) from public;
revoke all on function public.dp_start_authority_room(text,text,text) from public;
grant execute on function public.dp_create_authority_room(text,text,text,integer,text,text) to anon, authenticated;
grant execute on function public.dp_join_authority_room(text,text,text,text,integer) to anon, authenticated;
grant execute on function public.dp_submit_authority_action(text,text,text,bigint,jsonb) to anon, authenticated;
grant execute on function public.dp_start_authority_room(text,text,text) to anon, authenticated;
