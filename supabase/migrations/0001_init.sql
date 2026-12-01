-- Wrapsody 초기 스키마: 테이블, RLS, RPC, Storage
-- Supabase 대시보드 SQL Editor에 그대로 붙여 넣어 실행해도 된다.

create extension if not exists pgcrypto;

-- ---------- 테이블 ----------
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 12),
  created_at timestamptz default now()
);

create table groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 20),
  invite_code text not null unique check (invite_code ~ '^[A-Z0-9]{6}$'),
  created_by uuid references profiles(id),
  created_at timestamptz default now()
);

create table group_members (
  group_id uuid references groups(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  joined_at timestamptz default now(),
  primary key (group_id, user_id)
);
create index on group_members (user_id);

create table posts (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references groups(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  image_path text not null,
  caption text check (char_length(caption) <= 60),
  theme_date date not null,
  created_at timestamptz default now()
);
create index on posts (group_id, created_at desc);

create table reactions (
  post_id uuid references posts(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  emoji text not null check (emoji in ('gift','love','clap','ribbon')),
  created_at timestamptz default now(),
  primary key (post_id, user_id, emoji)
);

-- ---------- 헬퍼 (RLS 재귀 방지용 security definer) ----------
create or replace function is_member(gid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from group_members where group_id = gid and user_id = auth.uid());
$$;

create or replace function shares_group(other uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from group_members a join group_members b on a.group_id = b.group_id
    where a.user_id = auth.uid() and b.user_id = other
  );
$$;

-- ---------- RLS ----------
alter table profiles enable row level security;
alter table groups enable row level security;
alter table group_members enable row level security;
alter table posts enable row level security;
alter table reactions enable row level security;

create policy "profiles: self or groupmates read" on profiles for select
  using (id = auth.uid() or shares_group(id));
create policy "profiles: self insert" on profiles for insert with check (id = auth.uid());
create policy "profiles: self update" on profiles for update using (id = auth.uid()) with check (id = auth.uid());

-- 그룹 생성/참여는 RPC로만 한다 (insert 정책 없음)
create policy "groups: members read" on groups for select using (is_member(id));

create policy "members: groupmates read" on group_members for select using (is_member(group_id));
create policy "members: leave self" on group_members for delete using (user_id = auth.uid());

create policy "posts: members read" on posts for select using (is_member(group_id));
create policy "posts: members write own" on posts for insert
  with check (user_id = auth.uid() and is_member(group_id));
create policy "posts: delete own" on posts for delete using (user_id = auth.uid());

create policy "reactions: members read" on reactions for select
  using (is_member((select group_id from posts where id = post_id)));
create policy "reactions: add own" on reactions for insert
  with check (user_id = auth.uid() and is_member((select group_id from posts where id = post_id)));
create policy "reactions: remove own" on reactions for delete using (user_id = auth.uid());

-- ---------- RPC ----------
create or replace function create_group(group_name text)
returns groups language plpgsql security definer set search_path = public as $$
declare
  g groups;
  code text;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  loop
    -- 헷갈리는 0/O, 1/I 제외
    select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', (floor(random() * 32) + 1)::int, 1), '')
      into code from generate_series(1, 6);
    exit when not exists (select 1 from groups where invite_code = code);
  end loop;
  insert into groups (name, invite_code, created_by) values (trim(group_name), code, auth.uid()) returning * into g;
  insert into group_members (group_id, user_id) values (g.id, auth.uid());
  return g;
end;
$$;

create or replace function join_group(code text)
returns uuid language plpgsql security definer set search_path = public as $$
declare gid uuid;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select id into gid from groups where invite_code = upper(trim(code));
  if gid is null then raise exception 'invalid invite code'; end if;
  insert into group_members (group_id, user_id) values (gid, auth.uid()) on conflict do nothing;
  return gid;
end;
$$;

-- 초대 링크 미리보기: 코드가 맞으면 그룹 이름만 돌려준다
create or replace function group_preview(code text)
returns text language sql stable security definer set search_path = public as $$
  select name from groups where invite_code = upper(trim(code));
$$;

revoke execute on function create_group(text), join_group(text), group_preview(text) from public, anon;
grant execute on function create_group(text), join_group(text), group_preview(text) to authenticated;

-- ---------- Storage: wraps 버킷 (비공개) ----------
-- 경로 규칙: {group_id}/{user_id}/{uuid}.jpg
insert into storage.buckets (id, name, public) values ('wraps', 'wraps', false)
  on conflict (id) do nothing;

create policy "wraps: members read" on storage.objects for select
  using (bucket_id = 'wraps' and is_member(((storage.foldername(name))[1])::uuid));
create policy "wraps: write own folder" on storage.objects for insert
  with check (
    bucket_id = 'wraps'
    and (storage.foldername(name))[2] = auth.uid()::text
    and is_member(((storage.foldername(name))[1])::uuid)
  );
create policy "wraps: delete own" on storage.objects for delete
  using (bucket_id = 'wraps' and (storage.foldername(name))[2] = auth.uid()::text);
