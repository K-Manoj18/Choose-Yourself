-- Choose Yourself — initial schema (TRD §3)
-- Tables: profiles, activities, activity_schedule_versions, activity_completions, activity_events
-- Conventions: UUID PKs, TIMESTAMPTZ instants, DATE calendar dates, RLS on, UNIQUE(activity_id, completion_date)

create extension if not exists "pgcrypto";

-- Profiles: app preferences keyed to auth.users.id
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  timezone text not null default 'UTC',
  theme text not null default 'system' check (theme in ('light','dark','system')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Activities: any user-defined activity (no catalog restriction)
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  description text,
  category text,
  icon text,
  color text,
  schedule_type text not null check (schedule_type in ('daily','selected_days','once')),
  scheduled_days smallint[],
  target_type text not null default 'none' check (target_type in ('none','duration','quantity')),
  target_value numeric check (target_value is null or target_value > 0),
  target_unit text,
  start_date date not null,
  end_date date,
  archived_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or end_date >= start_date)
);
create index if not exists activities_user_idx on public.activities(user_id);
create index if not exists activities_user_active_idx on public.activities(user_id) where deleted_at is null;

-- Schedule versions preserve historical meaning (TRD §3.4)
create table if not exists public.activity_schedule_versions (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references public.activities(id) on delete cascade,
  schedule_type text not null check (schedule_type in ('daily','selected_days','once')),
  scheduled_days smallint[],
  valid_from date not null,
  valid_to date,
  created_at timestamptz not null default now()
);
create index if not exists schedule_versions_activity_idx on public.activity_schedule_versions(activity_id, valid_from);

-- Completions: one record per activity per calendar date (MVP once-per-day)
create table if not exists public.activity_completions (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references public.activities(id) on delete cascade,
  completion_date date not null,
  completed_at timestamptz not null default now(),
  actual_value numeric,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (activity_id, completion_date)
);
create index if not exists completions_activity_date_idx on public.activity_completions(activity_id, completion_date desc);

-- Audit trail (recommended, not source of truth)
create table if not exists public.activity_events (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid references public.activities(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  event_type text not null check (event_type in ('created','completed','undone','edited','archived','restored','deleted')),
  event_date date,
  metadata jsonb default '{}',
  created_at timestamptz not null default now()
);
create index if not exists events_activity_idx on public.activity_events(activity_id, created_at desc);

-- Updated-at trigger
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists trg_profiles_touch on public.profiles;
create trigger trg_profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();
drop trigger if exists trg_activities_touch on public.activities;
create trigger trg_activities_touch before update on public.activities for each row execute function public.touch_updated_at();
drop trigger if exists trg_completions_touch on public.activity_completions;
create trigger trg_completions_touch before update on public.activity_completions for each row execute function public.touch_updated_at();
