create extension if not exists pgcrypto;

create type public.room_status as enum ('waiting', 'active', 'finished', 'closed');
create type public.room_end_reason as enum ('win', 'draw', 'timeout', 'disconnected');

create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  invite_code text unique not null default encode(extensions.gen_random_bytes(12), 'hex'),
  status public.room_status not null default 'waiting',
  board jsonb not null default '[null, null, null, null, null, null, null, null, null]'::jsonb,
  current_symbol char(1) not null default 'X' check (current_symbol in ('X', 'O')),
  scores jsonb not null default '{"X": 0, "O": 0}'::jsonb,
  x_player_id uuid,
  o_player_id uuid,
  x_name text check (char_length(x_name) between 1 and 20),
  o_name text check (char_length(o_name) between 1 and 20),
  winner_symbol char(1) check (winner_symbol is null or winner_symbol in ('X', 'O')),
  end_reason public.room_end_reason,
  turn_started_at timestamptz not null default now(),
  x_ready boolean not null default false,
  o_ready boolean not null default false,
  created_at timestamptz not null default now(),
  closed_at timestamptz,
  check (jsonb_array_length(board) = 9)
);

alter table public.rooms enable row level security;
alter table public.rooms replica identity full;

create policy "participants can read their rooms"
on public.rooms for select to authenticated
using (auth.uid() = x_player_id or auth.uid() = o_player_id);

create function public.is_room_player(p_room public.rooms, p_user_id uuid)
returns boolean language sql stable as $$
  select p_user_id = p_room.x_player_id or p_user_id = p_room.o_player_id;
$$;

create function public.room_symbol(p_room public.rooms, p_user_id uuid)
returns char(1) language plpgsql stable as $$
begin
  if p_room.x_player_id = p_user_id then return 'X'; end if;
  if p_room.o_player_id = p_user_id then return 'O'; end if;
  raise exception 'You are not a player in this room';
end;
$$;

create function public.has_winner(p_board jsonb, p_symbol char(1))
returns boolean language sql immutable as $$
  select exists (
    select 1 from (values
      (0, 1, 2), (3, 4, 5), (6, 7, 8), (0, 3, 6),
      (1, 4, 7), (2, 5, 8), (0, 4, 8), (2, 4, 6)
    ) as line(a, b, c)
    where p_board ->> line.a = p_symbol
      and p_board ->> line.b = p_symbol
      and p_board ->> line.c = p_symbol
  );
$$;

create function public.create_room(p_name text)
returns public.rooms language plpgsql security definer set search_path = public as $$
declare
  v_user_id uuid := auth.uid();
  v_creator_symbol char(1) := case when random() < 0.5 then 'X' else 'O' end;
  v_room public.rooms;
begin
  if v_user_id is null then raise exception 'Authentication is required'; end if;
  if char_length(trim(p_name)) not between 1 and 20 then raise exception 'Name must contain 1 to 20 characters'; end if;
  if exists (select 1 from rooms where status in ('waiting', 'active', 'finished') and (x_player_id = v_user_id or o_player_id = v_user_id)) then
    raise exception 'You already have an active room';
  end if;
  insert into rooms (x_player_id, o_player_id, x_name, o_name)
  values (
    case when v_creator_symbol = 'X' then v_user_id end,
    case when v_creator_symbol = 'O' then v_user_id end,
    case when v_creator_symbol = 'X' then trim(p_name) end,
    case when v_creator_symbol = 'O' then trim(p_name) end
  ) returning * into v_room;
  return v_room;
end;
$$;

create function public.join_room(p_invite_code text, p_name text)
returns public.rooms language plpgsql security definer set search_path = public as $$
declare
  v_user_id uuid := auth.uid();
  v_room public.rooms;
begin
  if v_user_id is null then raise exception 'Authentication is required'; end if;
  if char_length(trim(p_name)) not between 1 and 20 then raise exception 'Name must contain 1 to 20 characters'; end if;
  select * into v_room from rooms where invite_code = p_invite_code for update;
  if not found or v_room.status <> 'waiting' then raise exception 'This room is not available'; end if;
  if public.is_room_player(v_room, v_user_id) then return v_room; end if;
  if v_room.x_player_id is null then
    update rooms set x_player_id = v_user_id, x_name = trim(p_name), status = 'active', turn_started_at = now() where id = v_room.id returning * into v_room;
  elsif v_room.o_player_id is null then
    update rooms set o_player_id = v_user_id, o_name = trim(p_name), status = 'active', turn_started_at = now() where id = v_room.id returning * into v_room;
  else
    raise exception 'This room is full';
  end if;
  return v_room;
end;
$$;

create function public.play_move(p_room_id uuid, p_square integer)
returns public.rooms language plpgsql security definer set search_path = public as $$
declare
  v_user_id uuid := auth.uid();
  v_room public.rooms;
  v_symbol char(1);
  v_board jsonb;
begin
  if p_square not between 0 and 8 then raise exception 'Invalid square'; end if;
  select * into v_room from rooms where id = p_room_id for update;
  if not found then raise exception 'Room not found'; end if;
  v_symbol := public.room_symbol(v_room, v_user_id);
  if v_room.status <> 'active' then raise exception 'Game is not active'; end if;
  if v_symbol <> v_room.current_symbol then raise exception 'It is not your turn'; end if;
  if now() - v_room.turn_started_at > interval '15 seconds' then raise exception 'Turn has expired'; end if;
  if v_room.board ->> p_square is not null then raise exception 'Square is already filled'; end if;
  v_board := jsonb_set(v_room.board, array[p_square::text], to_jsonb(v_symbol), true);
  if public.has_winner(v_board, v_symbol) then
    update rooms set board = v_board, status = 'finished', winner_symbol = v_symbol, end_reason = 'win', scores = jsonb_set(scores, array[v_symbol], to_jsonb(coalesce((scores ->> v_symbol)::integer, 0) + 1)) where id = v_room.id returning * into v_room;
  elsif not exists (select 1 from jsonb_array_elements(v_board) as square where square = 'null'::jsonb) then
    update rooms set board = v_board, status = 'finished', winner_symbol = null, end_reason = 'draw' where id = v_room.id returning * into v_room;
  else
    update rooms set board = v_board, current_symbol = case when v_symbol = 'X' then 'O' else 'X' end, turn_started_at = now() where id = v_room.id returning * into v_room;
  end if;
  return v_room;
end;
$$;

create function public.expire_turn(p_room_id uuid)
returns public.rooms language plpgsql security definer set search_path = public as $$
declare
  v_room public.rooms;
  v_winner char(1);
begin
  select * into v_room from rooms where id = p_room_id for update;
  if not found or not public.is_room_player(v_room, auth.uid()) then raise exception 'Room not found'; end if;
  if v_room.status <> 'active' then return v_room; end if;
  if now() - v_room.turn_started_at < interval '15 seconds' then raise exception 'Turn has not expired'; end if;
  v_winner := case when v_room.current_symbol = 'X' then 'O' else 'X' end;
  update rooms set status = 'finished', winner_symbol = v_winner, end_reason = 'timeout', scores = jsonb_set(scores, array[v_winner], to_jsonb(coalesce((scores ->> v_winner)::integer, 0) + 1)) where id = v_room.id returning * into v_room;
  return v_room;
end;
$$;

create function public.confirm_new_round(p_room_id uuid)
returns public.rooms language plpgsql security definer set search_path = public as $$
declare
  v_room public.rooms;
  v_symbol char(1);
begin
  select * into v_room from rooms where id = p_room_id for update;
  if not found then raise exception 'Room not found'; end if;
  v_symbol := public.room_symbol(v_room, auth.uid());
  if v_room.status <> 'finished' then raise exception 'Round is not finished'; end if;
  if v_symbol = 'X' then v_room.x_ready := true; else v_room.o_ready := true; end if;
  if v_room.x_ready and v_room.o_ready then
    update rooms set board = '[null, null, null, null, null, null, null, null, null]'::jsonb, status = 'active', winner_symbol = null, end_reason = null, current_symbol = 'X', turn_started_at = now(), x_ready = false, o_ready = false where id = v_room.id returning * into v_room;
  else
    update rooms set x_ready = v_room.x_ready, o_ready = v_room.o_ready where id = v_room.id returning * into v_room;
  end if;
  return v_room;
end;
$$;

create function public.close_room(p_room_id uuid)
returns public.rooms language plpgsql security definer set search_path = public as $$
declare
  v_room public.rooms;
  v_symbol char(1);
  v_winner char(1);
begin
  select * into v_room from rooms where id = p_room_id for update;
  if not found then raise exception 'Room not found'; end if;
  v_symbol := public.room_symbol(v_room, auth.uid());
  if v_room.status = 'closed' then return v_room; end if;
  v_winner := case when v_symbol = 'X' then 'O' else 'X' end;
  update rooms set status = 'closed', winner_symbol = v_winner, end_reason = 'disconnected', closed_at = now(), scores = case when v_room.x_player_id is not null and v_room.o_player_id is not null then jsonb_set(scores, array[v_winner], to_jsonb(coalesce((scores ->> v_winner)::integer, 0) + 1)) else scores end where id = v_room.id returning * into v_room;
  return v_room;
end;
$$;

revoke all on public.rooms from anon, authenticated;
grant select on public.rooms to authenticated;
grant execute on function public.create_room(text), public.join_room(text, text), public.play_move(uuid, integer), public.expire_turn(uuid), public.confirm_new_round(uuid), public.close_room(uuid) to authenticated;

alter publication supabase_realtime add table public.rooms;
