-- Public browsing, sign-in to write. Run once in the Supabase SQL editor.
-- Safe to run more than once.
--
--   Anyone (anon)              read targets and activity
--   Signed in (authenticated)  add targets, log activity (stamped with their user id)
--   Owner or admin             edit / delete a target; delete an activity entry
--
-- Seeded targets have no owner, so only admins can edit them. Make yourself an admin
-- after you sign up (bottom of this file).

-- 1. Who added each row.
alter table public.targets    add column if not exists created_by uuid references auth.users(id) on delete set null;
alter table public.activities add column if not exists created_by uuid references auth.users(id) on delete set null;

-- Projects that ran the first (sign-in) schema have activities.created_by as TEXT holding an
-- email. Convert it to a user id: old entries become unowned (admins can still delete them).
do $$
begin
  if (select data_type from information_schema.columns
       where table_schema = 'public' and table_name = 'activities' and column_name = 'created_by') <> 'uuid' then
    alter table public.activities alter column created_by drop default;
    alter table public.activities alter column created_by type uuid using null;
    alter table public.activities add constraint activities_created_by_fkey
      foreign key (created_by) references auth.users(id) on delete set null;
  end if;
end $$;

alter table public.targets    alter column created_by set default auth.uid();
alter table public.activities alter column created_by set default auth.uid();
create index if not exists targets_created_by_idx on public.targets(created_by);

-- 2. Admins: can edit anything. Not readable through the API; checked via is_admin().
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- 3. Logging activity bumps the target's last contact even when the target belongs to
--    someone else, so this trigger runs with the table owner's rights.
create or replace function public.bump_last_contact() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.targets
     set last_contact = greatest(coalesce(last_contact, new.occurred_on), new.occurred_on)
   where id = new.target_id;
  return new;
end; $$;

-- 4. Row level security policies.
alter table public.targets    enable row level security;
alter table public.activities enable row level security;

drop policy if exists "anyone reads targets"         on public.targets;
drop policy if exists "members add targets"          on public.targets;
drop policy if exists "owners and admins edit targets"   on public.targets;
drop policy if exists "owners and admins delete targets" on public.targets;
drop policy if exists "anyone reads activities"      on public.activities;
drop policy if exists "members log activities"       on public.activities;
drop policy if exists "authors and admins delete activities" on public.activities;

create policy "anyone reads targets" on public.targets
  for select to anon, authenticated using (true);
create policy "members add targets" on public.targets
  for insert to authenticated with check (created_by = auth.uid());
create policy "owners and admins edit targets" on public.targets
  for update to authenticated
  using (created_by = auth.uid() or public.is_admin())
  with check (created_by = auth.uid() or public.is_admin());
create policy "owners and admins delete targets" on public.targets
  for delete to authenticated using (created_by = auth.uid() or public.is_admin());

create policy "anyone reads activities" on public.activities
  for select to anon, authenticated using (true);
create policy "members log activities" on public.activities
  for insert to authenticated with check (created_by = auth.uid());
create policy "authors and admins delete activities" on public.activities
  for delete to authenticated using (created_by = auth.uid() or public.is_admin());

-- 5. Table access for each role (newer Supabase projects don't grant this automatically).
grant usage on schema public to anon, authenticated, service_role;
grant select on public.targets, public.activities to anon;
grant select, insert, update, delete on public.targets, public.activities to authenticated, service_role;

-- 6. After you sign up on the site, make yourself an admin (edit your email, then run):
-- insert into public.admins (user_id)
--   select id from auth.users where email = 'you@example.com'
--   on conflict do nothing;
