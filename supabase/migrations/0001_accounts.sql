-- myzaffah, step 2: accounts and admins.
-- Run once in the Supabase dashboard: SQL Editor > New query > paste > Run.
-- Every table has row level security on, so the public (publishable) key in the app
-- can only read or change what the rules below allow.

-- People who signed in: couples and vendors. One row per account, created by the app after sign-in.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  kind text not null check (kind in ('couple', 'vendor')),
  display_name text not null default '',
  email text,
  phone text,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

-- The admin list. Only these emails can open the admin area; the owner adds and removes admins.
create table if not exists public.admins (
  email text primary key check (email = lower(email)),
  name text not null,
  role text not null default 'admin' check (role in ('owner', 'admin')),
  added_at timestamptz not null default now()
);
alter table public.admins enable row level security;

-- Checks run as the signed-in person, using the email Supabase verified for them.
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where email = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where email = lower(coalesce(auth.jwt() ->> 'email', '')) and role = 'owner');
$$;

-- profiles: each person sees and edits only their own row; admins can see everyone's.
drop policy if exists "own profile: read" on public.profiles;
create policy "own profile: read" on public.profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists "own profile: create" on public.profiles;
create policy "own profile: create" on public.profiles for insert with check (id = auth.uid());
drop policy if exists "own profile: update" on public.profiles;
create policy "own profile: update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

-- admins: admins can see the list; only the owner adds or removes admins, and the owner row stays.
drop policy if exists "admins: read" on public.admins;
create policy "admins: read" on public.admins for select using (public.is_admin());
drop policy if exists "admins: owner adds" on public.admins;
create policy "admins: owner adds" on public.admins for insert with check (public.is_owner() and role = 'admin');
drop policy if exists "admins: owner removes" on public.admins;
create policy "admins: owner removes" on public.admins for delete using (public.is_owner() and role <> 'owner');

-- After signing in, the app asks the server whether this person is an admin.
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_owner() to authenticated;

-- The project does not give new tables to the API automatically, so say exactly what the app may do.
-- Row level security above still decides which rows each person reaches.
grant usage on schema public to anon, authenticated;
grant select, insert, update on table public.profiles to authenticated;
grant select, insert, delete on table public.admins to authenticated;
revoke all on table public.profiles from anon;
revoke all on table public.admins from anon;
