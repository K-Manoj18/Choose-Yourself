# Choose Yourself — Development Rules & Guidelines

## Core Principle
Users must be able to create and track any activity they choose, including reading, exercise, movies, gaming, hobbies, and personal tasks. Do not restrict activities to predefined categories.

## Development Rules
1. Inspect existing files before modifying them.
2. Follow the PRD and TRD.
3. Implement features in small, testable phases.
4. Protect user data with server-side authorization and database security policies.
5. Calculate streaks from completion history and applicable schedules.
6. Run relevant tests and type checks.
7. Report changes and test results honestly.
8. Ask before making major architectural changes.

## PRD Reference
- §1-17: Full activity tracking requirements

## TRD Reference
- §1-14: Technical architecture and implementation rules

## Visual Redesign — Cyber Progression Theme
- Deep navy background (`#050B18`), secondary (`#0B1930`), panels (`#10213A`)
- Electric blue (`#087BFF`), cyan (`#00CFFF`), and ice (`#7ADFFF`) accents
- Text `#EAF5FF`, muted `#8FA9C7`
- Dark glass panels, restrained blue/cyan glow, subtle grid and ambient lighting
- Space Grotesk display, Inter body, JetBrains Mono micro-labels
- Centralized design tokens in `assets/css/tokens.css`; Tailwind `cyber-*` palette
- Tailwind JIT-safe (no `var()` inside `@apply`)
- Streak engine, validation, scheduling, and API behavior preserved
- XP, levels, ranks, and achievements are derived from real completion history

## Completed
- Full Nuxt 3 + Vue 3 + TypeScript implementation with all required pages
- All 14 server API routes (activities CRUD, completions, dashboard, calendar, statistics)
- Supabase database migrations (2 files: init schema + RLS policies)
- RLS policies on all user-owned tables (activities, profiles, completions, schedule versions, events)
- 24 unit tests (streak, scheduling, validation, dates, schedule labels) - all pass
- 8 e2e tests (journey.spec.ts) - all pass
- Production build succeeds (3.28 MB / 795 kB gzip)
- Typecheck (`nuxi typecheck`) clean
- Dev server available at http://localhost:3010/
- Universal activity management: free-form names, daily/selected-days/one-time schedules, optional targets
- Streak engine: current/longest streaks, schedule-aware, timezone-safe, pending-day-safe, undo recalculation
- Gamification: XP awarded after persistence only, no duplicates, milestone celebrations at 7/30/100
- Responsive design: desktop panels stack vertically on mobile; reduced-motion honored
- Premium dark cyberpunk-blue interface with restrained electric-blue/cyan glow
- Player status panel with level, rank, XP progress bar, streaks, and rank progression
- Quest cards for every custom activity with icons, completion status, streaks, XP rewards
- Weekly calendar, achievements showcase, recent activity, and per-quest telemetry
- Animated quest completion with glowing effects
- XP gain notification and level-up animation
- Streak milestone celebration at 7/30/100
- Smooth page transitions
- Achievements render as a responsive full-width showcase on the dashboard

## Active
- Development server running at http://localhost:3010/

## All Tests Pass
- 24 unit tests pass
- 8 e2e tests pass
- Build passes
- Typecheck passes