create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  role text not null default 'pengurus'
    check (role in ('admin', 'pengurus', 'osis', 'asatidzah')),
  created_at timestamptz not null default now()
);

create table if not exists public.requests (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default (
    'PGJ-' || to_char(now(), 'YYYY') || '-' ||
    upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))
  ),
  name text not null,
  category text not null,
  location text not null,
  submitted_by text not null,
  created_by uuid not null references public.profiles (id),
  condition text not null default 'Menunggu'
    check (condition in ('Menunggu', 'Diverifikasi', 'Diproses', 'Disetujui', 'Ditolak', 'Revisi')),
  value text not null,
  updated_at timestamptz not null default now(),
  rejection_reason text,
  icon text not null default 'box',
  color text not null default 'mint'
);

create table if not exists public.inventory (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique,
  location text not null,
  condition text not null,
  owner text not null,
  note text not null default '',
  photo text not null default '',
  created_by uuid not null references public.profiles (id),
  created_at timestamptz not null default now()
);

create table if not exists public.login_activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null check (role in ('admin', 'pengurus', 'osis', 'asatidzah')),
  logged_in_at timestamptz not null default now(),
  logged_out_at timestamptz
);

create or replace function public.current_app_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

revoke all on function public.current_app_role() from public;
grant execute on function public.current_app_role() to authenticated;

create or replace function public.create_profile_for_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists create_profile_after_signup on auth.users;
create trigger create_profile_after_signup
  after insert on auth.users
  for each row execute procedure public.create_profile_for_auth_user();

insert into public.profiles (id, full_name)
select id, coalesce(nullif(raw_user_meta_data ->> 'full_name', ''), split_part(email, '@', 1))
from auth.users
on conflict (id) do nothing;

alter table public.profiles enable row level security;
alter table public.requests enable row level security;
alter table public.inventory enable row level security;
alter table public.login_activity enable row level security;

drop policy if exists "profiles_read_own_or_admin" on public.profiles;
create policy "profiles_read_own_or_admin" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.current_app_role() = 'admin');

drop policy if exists "requests_read_authenticated" on public.requests;
create policy "requests_read_authenticated" on public.requests
  for select to authenticated using (true);

drop policy if exists "requests_insert_pengurus" on public.requests;
create policy "requests_insert_pengurus" on public.requests
  for insert to authenticated
  with check (
    public.current_app_role() = 'pengurus'
    and created_by = auth.uid()
    and condition = 'Menunggu'
    and rejection_reason is null
  );

drop policy if exists "requests_update_approvers" on public.requests;
create policy "requests_update_approvers" on public.requests
  for update to authenticated
  using (public.current_app_role() in ('admin', 'asatidzah'))
  with check (
    public.current_app_role() in ('admin', 'asatidzah')
    and condition in ('Disetujui', 'Ditolak')
  );

drop policy if exists "inventory_read_authenticated" on public.inventory;
create policy "inventory_read_authenticated" on public.inventory
  for select to authenticated using (true);

drop policy if exists "inventory_insert_managers" on public.inventory;
create policy "inventory_insert_managers" on public.inventory
  for insert to authenticated
  with check (
    public.current_app_role() in ('admin', 'pengurus')
    and created_by = auth.uid()
  );

drop policy if exists "login_activity_read_own_or_admin" on public.login_activity;
create policy "login_activity_read_own_or_admin" on public.login_activity
  for select to authenticated
  using (user_id = auth.uid() or public.current_app_role() = 'admin');

drop policy if exists "login_activity_insert_own" on public.login_activity;
create policy "login_activity_insert_own" on public.login_activity
  for insert to authenticated
  with check (user_id = auth.uid() and role = public.current_app_role());

drop policy if exists "login_activity_update_own" on public.login_activity;
create policy "login_activity_update_own" on public.login_activity
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

revoke all on public.profiles, public.requests, public.inventory, public.login_activity from anon, authenticated;
grant select on public.profiles to authenticated;
grant select, insert on public.requests to authenticated;
grant update (condition, rejection_reason, updated_at) on public.requests to authenticated;
grant select, insert on public.inventory to authenticated;
grant select, insert on public.login_activity to authenticated;
grant update (logged_out_at) on public.login_activity to authenticated;
