-- Choose Yourself — Row Level Security (TRD §8.2)
-- Every private record belongs to an authenticated user. Child ownership via parent activity.
-- Frontend visibility is never authorization.

alter table public.profiles enable row level security;
alter table public.activities enable row level security;
alter table public.activity_schedule_versions enable row level security;
alter table public.activity_completions enable row level security;
alter table public.activity_events enable row level security;

-- profiles: owner only
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select to authenticated using (id = auth.uid());
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles for insert to authenticated with check (id = auth.uid());
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update to authenticated using (id = auth.uid());
drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own" on public.profiles for delete to authenticated using (id = auth.uid());

-- activities: owner only (all operations)
drop policy if exists "activities_select_own" on public.activities;
create policy "activities_select_own" on public.activities for select to authenticated using (user_id = auth.uid());
drop policy if exists "activities_insert_own" on public.activities;
create policy "activities_insert_own" on public.activities for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "activities_update_own" on public.activities;
create policy "activities_update_own" on public.activities for update to authenticated using (user_id = auth.uid());
drop policy if exists "activities_delete_own" on public.activities;
create policy "activities_delete_own" on public.activities for delete to authenticated using (user_id = auth.uid());

-- schedule versions: ownership through parent activity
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

-- completions: ownership through parent activity (never trust client-supplied user id)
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

-- events: owner only
drop policy if exists "events_select_own" on public.activity_events;
create policy "events_select_own" on public.activity_events for select to authenticated using (user_id = auth.uid());
drop policy if exists "events_insert_own" on public.activity_events;
create policy "events_insert_own" on public.activity_events for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "events_delete_own" on public.activity_events;
create policy "events_delete_own" on public.activity_events for delete to authenticated using (user_id = auth.uid());


-- Step 3: Grant API Permissions
grant usage on schema public to postgres, anon, authenticated, service_role;
grant all privileges on all tables in schema public to postgres, anon, authenticated, service_role;
grant all privileges on all sequences in schema public to postgres, anon, authenticated, service_role;
grant all privileges on all routines in schema public to postgres, anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to postgres, anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to postgres, anon, authenticated, service_role;
alter default privileges in schema public grant all on routines to postgres, anon, authenticated, service_role;
