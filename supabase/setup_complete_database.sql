-- =====================================================================
-- Choose Yourself — Complete Supabase Database Setup
-- Run this script in your Supabase Dashboard: SQL Editor -> New query -> Run
-- =====================================================================

-- Step 1: Extensions
create extension if not exists "pgcrypto";

-- Step 2: Profiles Table
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  timezone text not null default 'UTC',
  theme text not null default 'system' check (theme in ('light','dark','system')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Step 3: Activities Table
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

-- Step 4: Activity Schedule Versions Table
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

-- Step 5: Activity Completions Table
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

-- Step 6: Activity Events Table (Audit Log)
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

-- Step 7: Updated At Trigger Function
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists trg_profiles_touch on public.profiles;
create trigger trg_profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();

drop trigger if exists trg_activities_touch on public.activities;
create trigger trg_activities_touch before update on public.activities for each row execute function public.touch_updated_at();

drop trigger if exists trg_completions_touch on public.activity_completions;
create trigger trg_completions_touch before update on public.activity_completions for each row execute function public.touch_updated_at();

-- Step 8: Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.activities enable row level security;
alter table public.activity_schedule_versions enable row level security;
alter table public.activity_completions enable row level security;
alter table public.activity_events enable row level security;

-- Profiles Policies
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select to authenticated using (id = auth.uid());
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles for insert to authenticated with check (id = auth.uid());
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update to authenticated using (id = auth.uid());
drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own" on public.profiles for delete to authenticated using (id = auth.uid());

-- Activities Policies
drop policy if exists "activities_select_own" on public.activities;
create policy "activities_select_own" on public.activities for select to authenticated using (user_id = auth.uid());
drop policy if exists "activities_insert_own" on public.activities;
create policy "activities_insert_own" on public.activities for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "activities_update_own" on public.activities;
create policy "activities_update_own" on public.activities for update to authenticated using (user_id = auth.uid());
drop policy if exists "activities_delete_own" on public.activities;
create policy "activities_delete_own" on public.activities for delete to authenticated using (user_id = auth.uid());

-- Schedule Versions Policies
drop policy if exists "sched_select_own" on public.activity_schedule_versions;
create policy "sched_select_own" on public.activity_schedule_versions for select to authenticated
  using (exists (select 1 from public.activities a where a.id = activity_id and a.user_id = auth.uid()));
drop policy if exists "sched_insert_own" on public.activity_schedule_versions;
create policy "sched_insert_own" on public.activity_schedule_versions for insert to authenticated
  with check (exists (select 1 from public.activities a where a.id = activity_id and a.user_id = auth.uid()));
drop policy if exists "sched_update_own" on public.activity_schedule_versions;
create policy "sched_update_own" on public.activity_schedule_versions for update to authenticated
  using (exists (select 1 from public.activities a where a.id = activity_id and a.user_id = auth.uid()));
drop policy if exists "sched_delete_own" on public.activity_schedule_versions;
create policy "sched_delete_own" on public.activity_schedule_versions for delete to authenticated
  using (exists (select 1 from public.activities a where a.id = activity_id and a.user_id = auth.uid()));

-- Completions Policies
drop policy if exists "completions_select_own" on public.activity_completions;
create policy "completions_select_own" on public.activity_completions for select to authenticated
  using (exists (select 1 from public.activities a where a.id = activity_id and a.user_id = auth.uid()));
drop policy if exists "completions_insert_own" on public.activity_completions;
create policy "completions_insert_own" on public.activity_completions for insert to authenticated
  with check (exists (select 1 from public.activities a where a.id = activity_id and a.user_id = auth.uid()));
drop policy if exists "completions_update_own" on public.activity_completions;
create policy "completions_update_own" on public.activity_completions for update to authenticated
  using (exists (select 1 from public.activities a where a.id = activity_id and a.user_id = auth.uid()));
drop policy if exists "completions_delete_own" on public.activity_completions;
create policy "completions_delete_own" on public.activity_completions for delete to authenticated
  using (exists (select 1 from public.activities a where a.id = activity_id and a.user_id = auth.uid()));

-- Events Policies
drop policy if exists "events_select_own" on public.activity_events;
create policy "events_select_own" on public.activity_events for select to authenticated using (user_id = auth.uid());
drop policy if exists "events_insert_own" on public.activity_events;
create policy "events_insert_own" on public.activity_events for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "events_delete_own" on public.activity_events;
create policy "events_delete_own" on public.activity_events for delete to authenticated using (user_id = auth.uid());


-- Step 9: Grant API Permissions (Required for PostgREST / service_role & authenticated)
grant usage on schema public to postgres, anon, authenticated, service_role;
grant all privileges on all tables in schema public to postgres, anon, authenticated, service_role;
grant all privileges on all sequences in schema public to postgres, anon, authenticated, service_role;
grant all privileges on all routines in schema public to postgres, anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to postgres, anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to postgres, anon, authenticated, service_role;
alter default privileges in schema public grant all on routines to postgres, anon, authenticated, service_role;
