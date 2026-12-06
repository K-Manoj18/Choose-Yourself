# Choose Yourself — Your life. Your choices.

Universal activity & streak tracker. Track **anything you choose** — exercise, reading, movies, games, study, cooking, travel, hobbies, one-time tasks. No mandatory categories.

Stack: Nuxt 3 + Vue 3 + TypeScript + Tailwind CSS + Supabase (Auth + PostgreSQL) + Vitest + Playwright.

## Prerequisites

- Node.js ≥ 18 (tested with Node 24)
- npm ≥ 9
- A Supabase project (for auth + persistence; landing page works without it)

## Quick start

```bash
npm install
cp .env.example .env
# fill in Supabase values (see below)
npm run dev
# → http://localhost:3000
```

## Environment variables

| Name | Where | Required |
|---|---|---|
| `NUXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API | Yes for auth/data |
| `NUXT_SUPABASE_PUBLIC_KEY` | Same (publishable key, `sb_publishable_...`) | Yes for auth/data. Never use a secret key here. |
| `SUPABASE_SERVICE_ROLE_KEY` | Same (secret key, `sb_secret_...`) | Yes for server routes. **Server-only, never expose to browser.** |

The legacy name `NUXT_PUBLIC_SUPABASE_ANON_KEY` is still accepted for the publishable key, but `NUXT_SUPABASE_PUBLIC_KEY` is preferred because it is not auto-injected by Nuxt.

Without these, the app runs in limited mode: landing/auth UI render, but dashboard shows a "Supabase not configured" notice and no mock data is presented as real.

## Supabase setup

1. Create a project at https://supabase.com.
2. Enable Email auth (Auth → Providers → Email).
3. Apply migrations (Supabase CLI or SQL editor in order):
   - `supabase/migrations/20261014000000_init.sql` — tables, indexes, constraints, triggers
   - `supabase/migrations/20261014000001_rls.sql` — Row Level Security policies
4. CLI alternative:
   ```bash
   npx supabase link --project-ref <ref>
   npx supabase db push
   ```
5. Verify RLS: create two users; confirm user A cannot `select` user B's activities (policies use `auth.uid()`; child tables verify ownership via parent activity).

Tables: `profiles`, `activities`, `activity_schedule_versions`, `activity_completions` (`UNIQUE(activity_id, completion_date)`), `activity_events`.

## Scripts

```bash
npm run dev        # local dev
npm run build      # production build (.output)
npm run preview    # preview production build
npm run typecheck  # vue-tsc --noEmit
npm run test       # vitest run (unit)
npm run test:e2e   # playwright (needs dev server or PLAYWRIGHT_BASE_URL)
```

## Architecture notes

- `utils/streak.ts` — dedicated streak engine (history + schedule = truth; no counter). `utils/scheduling.ts`, `utils/dates.ts`, `utils/validation.ts` shared by client + server.
- `server/api/v1/*` — authenticated CRUD, idempotent `PUT completions/:date` (upsert; `23505` → deduped success), dashboard/calendar/statistics queries, server-side ownership checks.
- `composables/` — `useAuth` (Supabase only, no fake auth), `useActivities`, `useTracking`, `usePreferences` (theme/timezone/motion).
- `components/` — layout, activities, tracking, gamification. Animations run **only after** successful persistence; `prefers-reduced-motion` respected.
- Schedule changes close the old `activity_schedule_versions` row and open a new one — history keeps its original meaning.

## Known limitations

- No real credentials are bundled; remote auth/persistence unverified until you configure `.env`.
- Calendar endpoint does per-activity queries (fine for MVP scale; add RPC/caching if you exceed hundreds of activities).
- XP / Progress Garden: milestone celebration only (7/30/100). Full garden is post-MVP per PRD.
- Password recovery uses Supabase email flow; configure SMTP/redirect URLs in Supabase dashboard.
"# Choose-Yourself" 
