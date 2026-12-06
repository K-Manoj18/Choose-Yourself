-- =====================================================================
-- Choose Yourself — Fix Supabase Permissions (Error 42501)
-- Run this in Supabase Dashboard: SQL Editor -> New query -> Run
-- =====================================================================

-- 1. Grant schema usage to API roles
grant usage on schema public to postgres, anon, authenticated, service_role;

-- 2. Grant table, sequence, and function permissions to API roles
grant all privileges on all tables in schema public to postgres, anon, authenticated, service_role;
grant all privileges on all sequences in schema public to postgres, anon, authenticated, service_role;
grant all privileges on all routines in schema public to postgres, anon, authenticated, service_role;

-- 3. Ensure future tables also inherit these permissions automatically
alter default privileges in schema public grant all on tables to postgres, anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to postgres, anon, authenticated, service_role;
alter default privileges in schema public grant all on routines to postgres, anon, authenticated, service_role;
