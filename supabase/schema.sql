-- Meridian launch outreach: run once in the Supabase SQL editor.

create extension if not exists pgcrypto;

create table if not exists public.targets (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  stage text not null default 'Not started' check (stage in
    ('Not started','Researching','Contacted','Meeting set','Proposal sent','Negotiating','Won','Lost','On hold')),
  next_step text,
  next_step_due date,
  contact text,
  category text check (category in
    ('CVB','Planner network','Corporate sponsor','Hotel / travel','Media','Philanthropy','Data licensee')),
  offer text,
  value_low numeric(12,2),
  value_high numeric(12,2),
  last_contact date,
  owner text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  target_id uuid not null references public.targets(id) on delete cascade,
  occurred_on date not null default current_date,
  type text not null check (type in ('Email','Call','LinkedIn','Meeting','Event')),
  who text,
  summary text not null,
  outcome text,
  created_at timestamptz not null default now()
);

create index if not exists activities_target_idx on public.activities(target_id, occurred_on desc);

-- Keep updated_at current.
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

drop trigger if exists targets_touch on public.targets;
create trigger targets_touch before update on public.targets
for each row execute function public.touch_updated_at();

-- Logging an activity moves the target's "last contact" forward.
create or replace function public.bump_last_contact() returns trigger
language plpgsql as $$
begin
  update public.targets
     set last_contact = greatest(coalesce(last_contact, new.occurred_on), new.occurred_on)
   where id = new.target_id;
  return new;
end; $$;

drop trigger if exists activities_bump on public.activities;
create trigger activities_bump after insert on public.activities
for each row execute function public.bump_last_contact();

-- Access rules (public read, sign in to write) live in their own file so existing
-- projects can run them too. Run it next:  supabase/public-read-auth-write.sql
