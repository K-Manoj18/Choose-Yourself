# DAYFORGE
## Technical Requirements Document (TRD)

**Document Version:** 1.0  
**Status:** Ready for implementation planning  
**Product:** Universal Activity & Streak Tracker  
**Document Type:** Technical Requirements Document  
**Target Platform:** Responsive web application  
**Working Tagline:** Small actions. Lasting progress.

---

# 1. Technical Overview

## 1.1 Purpose

This document defines the technical architecture and implementation requirements for DayForge. It translates the product requirements into a concrete design for frontend development, backend services, database storage, streak calculation, authentication, testing, and deployment.

The system must allow users to create, manage, and track any activity without requiring predefined activity types.

Examples include:
- Exercise and reading.
- Watching movies and playing games.
- Studying and coding.
- Cooking and travelling.
- One-time tasks and recurring activities.
- Any activity created using a custom name.

All these activities must be supported by a common data model and tracking engine.

## 1.2 Recommended technology stack

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend framework | Vue 3 + Nuxt | Pages, components, routing, application state |
| Language | TypeScript | Type safety and maintainability |
| UI components | Nuxt UI or custom Vue components | Responsive and accessible interface |
| Styling | Tailwind CSS | Layout, typography, themes, responsive design |
| Backend platform | Supabase | Database integration, authentication, server-side capabilities |
| Database | PostgreSQL | Activities, schedules, completions, history |
| Authentication | Supabase Auth | Registration, login, session management |
| Server-side logic | Nuxt server routes and/or PostgreSQL functions | Validation and sensitive operations |
| Animation | CSS transitions and Motion for Vue | Completion effects and streak animations |
| Testing | Vitest and Playwright | Unit, integration, and end-to-end tests |
| Deployment | Vercel or compatible Nuxt hosting | Production hosting |

The stack is a recommended implementation choice. Individual technologies can be substituted without changing the core data model or business rules.

## 1.3 Technical design principles

1. **Activity agnosticism:** No business logic may assume that an activity belongs to a predefined category.
2. **History as the source of truth:** Completion records determine streaks and statistics.
3. **Server-side validation:** Critical rules must not depend solely on frontend behavior.
4. **Schedule-aware tracking:** Only applicable scheduled occurrences affect recurring streaks.
5. **User data isolation:** Users may access only their own private records.
6. **Recoverable operations:** Historical corrections must trigger consistent recalculation.
7. **Responsive by default:** All primary workflows must work on mobile and desktop.
8. **Progressive enhancement:** The core tracking experience must work without elaborate animations or gamification.

---

# 2. System Architecture

## 2.1 High-level architecture

```text
                   USER
                    |
                    v
        +-------------------------+
        | Responsive Web Client   |
        | Nuxt + Vue + TypeScript |
        +-------------------------+
                    |
             HTTPS / REST
                    |
                    v
        +-------------------------+
        | Application Services    |
        | Authentication checks   |
        | Input validation        |
        | Activity operations     |
        | Completion operations   |
        | Streak calculations     |
        +-------------------------+
             |             |
             v             v
     +---------------+  +------------------+
     | Supabase Auth |  | PostgreSQL       |
     | User sessions |  | Activities       |
     | Access tokens |  | Schedules        |
     +---------------+  | Completions      |
                        | Achievements     |
                        +------------------+
                                 |
                                 v
                        +------------------+
                        | Derived Metrics  |
                        | Streaks          |
                        | Daily summaries  |
                        | Analytics        |
                        +------------------+
```

The browser communicates with the application using authenticated HTTPS requests. PostgreSQL stores persistent data, and the application calculates derived information from activity schedules and completion records.

The initial release does not require a separate microservice architecture. A modular Nuxt application and Supabase backend are sufficient.

## 2.2 Application modules

The codebase should be divided into the following modules:

| Module | Responsibilities |
|---|---|
| Authentication | Login, registration, session handling |
| Activities | Create, edit, archive, delete activities |
| Scheduling | Determine applicable dates and weekdays |
| Completions | Record, undo, and correct completions |
| Streak engine | Calculate current and longest streaks |
| Calendar | Date navigation and historical records |
| Analytics | Daily, weekly, and monthly summaries |
| Gamification | XP, levels, achievements, visual effects |
| Preferences | Theme, time zone, display settings |
| Security | Authorization, validation, ownership enforcement |

Each module should have a clear interface and should not duplicate business logic in multiple frontend components.

## 2.3 Data flow: completing an activity

1. The user clicks the completion control.
2. The frontend sends a completion request containing the activity identifier and local activity date.
3. The server authenticates the user and verifies ownership.
4. The server checks that the activity exists, is eligible for completion, and has not already been completed for that date.
5. The database records the completion.
6. The server calculates or invalidates affected streak and summary data.
7. The frontend updates the displayed status.
8. A completion animation is triggered after the successful response.

If the database write fails, the frontend must display an error and must not permanently show the activity as completed.

---

# 3. Database Design

## 3.1 General conventions

- Use PostgreSQL UUIDs for primary identifiers.
- Use `TIMESTAMPTZ` for timestamps representing actual instants.
- Use PostgreSQL `DATE` for activity calendar dates.
- Use foreign keys to maintain relationships.
- Use database constraints to prevent duplicate daily completion records.
- Use Row Level Security (RLS) for user-owned data.
- Use database transactions for operations that modify multiple related records.

All activity names must be stored as user-provided text. Category and icon fields must be optional.

## 3.2 Table: `profiles`

Stores application-specific user preferences.

| Column | Type | Rules |
|---|---|---|
| `id` | UUID | Primary key; references authenticated user |
| `timezone` | TEXT | Required; valid IANA time-zone identifier |
| `theme` | TEXT | Default `system` |
| `created_at` | TIMESTAMPTZ | Required |
| `updated_at` | TIMESTAMPTZ | Required |

The authentication provider remains responsible for credentials and account sessions.

## 3.3 Table: `activities`

Stores every user-created activity, regardless of its subject.

| Column | Type | Rules |
|---|---|---|
| `id` | UUID | Primary key |
| `user_id` | UUID | Required; references profile/authenticated user |
| `name` | TEXT | Required; trimmed and non-empty |
| `description` | TEXT | Optional |
| `category` | TEXT | Optional |
| `icon` | TEXT | Optional emoji or icon identifier |
| `color` | TEXT | Optional validated color token |
| `schedule_type` | TEXT | `daily`, `selected_days`, `once` |
| `target_type` | TEXT | `none`, `duration`, `quantity` |
| `target_value` | NUMERIC | Optional positive target |
| `target_unit` | TEXT | Optional, e.g. `minutes`, `pages`, `reps` |
| `start_date` | DATE | Required |
| `end_date` | DATE | Optional; for a bounded tracking period |
| `archived_at` | TIMESTAMPTZ | Null when active |
| `deleted_at` | TIMESTAMPTZ | Null when not deleted, if soft deletion is used |
| `created_at` | TIMESTAMPTZ | Required |
| `updated_at` | TIMESTAMPTZ | Required |

Additional validation:
- `name` must not be empty after trimming whitespace.
- `target_value` must be positive when supplied.
- `target_type = none` means no numerical target is required.
- `schedule_type = selected_days` requires at least one valid weekday.
- `schedule_type = once` must represent one intended date.
- Target units and categories must not be restricted to fixed enums.

## 3.4 Table: `activity_schedule_versions`

Preserves historical scheduling rules.

| Column | Type | Rules |
|---|---|---|
| `id` | UUID | Primary key |
| `activity_id` | UUID | References activity |
| `schedule_type` | TEXT | `daily`, `selected_days`, `once` |
| `scheduled_days` | SMALLINT[] | Optional ISO weekdays, Monday = 1 through Sunday = 7 |
| `valid_from` | DATE | Required |
| `valid_to` | DATE | Optional, inclusive |
| `created_at` | TIMESTAMPTZ | Required |

When a schedule changes, the system must close the previous schedule version and create a new version rather than silently changing the historical meaning of past dates.

For a one-time activity, `valid_from` represents its intended date. The schema may additionally store an explicit occurrence date if that makes the implementation clearer.

## 3.5 Table: `activity_completions`

Stores successful completion records.

| Column | Type | Rules |
|---|---|---|
| `id` | UUID | Primary key |
| `activity_id` | UUID | References activity |
| `completion_date` | DATE | Required |
| `completed_at` | TIMESTAMPTZ | Required |
| `actual_value` | NUMERIC | Optional |
| `notes` | TEXT | Optional |
| `created_at` | TIMESTAMPTZ | Required |
| `updated_at` | TIMESTAMPTZ | Required |

Required database constraint:

```sql
UNIQUE (activity_id, completion_date)
```

This constraint ensures that an activity has at most one completion record per calendar date. It supports the MVP's once-per-day completion model.

For activities that later need multiple sessions per day, introduce a separate session model rather than removing duplicate protection without redesigning the business rules.

## 3.6 Table: `activity_events` (recommended)

Provides an audit trail for corrections and schedule changes.

| Column | Type | Purpose |
|---|---|---|
| `id` | UUID | Event identifier |
| `activity_id` | UUID | Associated activity |
| `user_id` | UUID | Owner |
| `event_type` | TEXT | Created, completed, undone, edited, archived |
| `event_date` | DATE | Relevant activity date |
| `metadata` | JSONB | Optional structured details |
| `created_at` | TIMESTAMPTZ | Event timestamp |

This table is useful for debugging and understanding historical corrections. It should not become an alternative source of truth for current completion state.

## 3.7 Derived data

Current streaks, longest streaks, and summary statistics may be computed dynamically or cached.

For the initial release, correctness should take priority over caching. If derived values are cached, the application must invalidate or recalculate them after relevant changes.

---

# 4. API Specification

The application may use Nuxt server routes or a comparable backend interface. All endpoints below are illustrative implementation contracts.

## 4.1 Standard conventions

- Base path: `/api/v1`
- Format: JSON
- Transport: HTTPS
- Authentication: Valid authenticated session or access token
- Date format: `YYYY-MM-DD`
- Timestamps: ISO 8601
- Pagination: Cursor-based or bounded offset pagination
- Errors: Consistent JSON error responses

Example error:

```json
{
  "error": {
    "code": "ACTIVITY_NOT_FOUND",
    "message": "The requested activity could not be found."
  }
}
```

The API must not reveal whether an identifier belongs to another user.

## 4.2 Activity endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/activities` | List active activities |
| `POST` | `/activities` | Create activity |
| `GET` | `/activities/:id` | Retrieve activity details |
| `PATCH` | `/activities/:id` | Edit activity |
| `POST` | `/activities/:id/archive` | Archive activity |
| `POST` | `/activities/:id/restore` | Restore archived activity |
| `DELETE` | `/activities/:id` | Permanently delete activity after confirmation |

Example creation request:

```json
{
  "name": "Watch a movie",
  "description": "Enjoy a movie in the evening",
  "category": "Entertainment",
  "icon": "clapperboard",
  "schedule_type": "selected_days",
  "scheduled_days": [5],
  "target_type": "none",
  "start_date": "2026-10-16"
}
```

The server must validate the schedule, create the activity, and create its initial schedule version in a transaction.

The example category is optional and must not imply a mandatory entertainment category.

## 4.3 Completion endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/activities/:id/completions` | Retrieve completion history |
| `PUT` | `/activities/:id/completions/:date` | Mark an eligible date completed |
| `DELETE` | `/activities/:id/completions/:date` | Undo completion |
| `GET` | `/activities/:id/stats` | Retrieve streaks and statistics |

Example completion request:

```http
PUT /api/v1/activities/ACTIVITY_ID/completions/2026-10-16
```

Example response:

```json
{
  "activity_id": "ACTIVITY_ID",
  "completion_date": "2026-10-16",
  "completed": true,
  "current_streak": 4,
  "longest_streak": 8
}
```

Identifiers and counts in this example are illustrative.

The server should implement completion as an idempotent operation: retrying the same request must not create a second record.

## 4.4 Dashboard endpoint

`GET /api/v1/dashboard?date=2026-10-16`

Returns the selected day's activities, completion states, and summary.

Example response:

```json
{
  "date": "2026-10-16",
  "timezone": "Asia/Kolkata",
  "summary": {
    "scheduled": 4,
    "completed": 2,
    "pending": 2,
    "missed": 0
  },
  "activities": [
    {
      "id": "ACTIVITY_ID",
      "name": "Watch a movie",
      "completed": false,
      "current_streak": 3,
      "schedule_type": "selected_days"
    }
  ]
}
```

The server must determine eligibility using the schedule version applicable to the requested date.

## 4.5 Calendar endpoint

`GET /api/v1/calendar?from=2026-10-01&to=2026-10-31`

Returns activity summaries for the requested date range.

The API must limit the maximum date range and response size to prevent excessive queries.

## 4.6 Statistics endpoint

`GET /api/v1/statistics?period=month`

Returns:
- Daily completion totals.
- Weekly and monthly completion rates.
- Per-activity current streaks.
- Per-activity longest streaks.
- Total completions.

Completion rates must use eligible scheduled occurrences as their denominator. Unscheduled days must not count as missed tasks.

---

# 5. Streak Calculation Engine

## 5.1 Source of truth

The streak engine must use:
1. Activity start and end dates.
2. Historical schedule versions.
3. Completion records.
4. The user's local calendar date.
5. Any valid historical corrections.

The current streak must not be stored as an independently incremented value without a reliable recalculation mechanism.

## 5.2 Scheduled occurrence definition

A scheduled occurrence exists when:
- The activity is active for that date.
- The date is within its valid tracking period.
- Its applicable schedule includes that date.
- The date is not excluded by the activity's defined schedule rules.

For daily activities, each eligible calendar day is an occurrence.

For selected-day activities, only selected weekdays are occurrences.

For one-time activities, only the designated date is an occurrence. Such activities do not have recurring streaks by default.

## 5.3 Current streak algorithm

The following pseudocode describes the required behavior.

```text
function calculateCurrentStreak(activity, today):
    schedule = loadHistoricalSchedule(activity)
    completions = loadCompletionDates(activity)

    occurrences = getScheduledOccurrences(
        activity.start_date,
        today,
        schedule
    )

    streak = 0

    for occurrence in occurrences in reverse order:
        if occurrence.date > today:
            continue

        if occurrence.date == today:
            if completionExists(occurrence.date):
                streak += 1
                continue

            # Today is still in progress.
            if localDayHasNotEnded(today):
                continue

            return 0

        if completionExists(occurrence.date):
            streak += 1
        else:
            return 0

    return streak
```

This is illustrative pseudocode, not production-ready code. The implementation must explicitly define how an uncompleted current date interacts with a previously established streak.

**Required behavior:** If today is still in progress and has not been completed, today's pending status must not break a streak earned through previous scheduled occurrences. Once the day ends without completion, the previous streak is no longer current.

For production code, it is safer to calculate streaks using the most recent scheduled occurrence and explicit date comparisons rather than relying on a generic loop alone.

## 5.4 Longest streak algorithm

1. Retrieve the activity's scheduled occurrences in chronological order.
2. Mark each occurrence as completed or incomplete.
3. Increment a running count for completed occurrences.
4. Reset the running count at every missed occurrence.
5. Store the maximum running count.
6. Recalculate when a historical completion or schedule changes.

For a daily activity, consecutive calendar dates must be completed.

For a Monday/Wednesday/Friday activity, consecutive scheduled occurrences may be three separate weeks of successful Mondays, Wednesdays, and Fridays, provided no scheduled occurrence is missed.

## 5.5 Important edge cases

The implementation must explicitly test:

- A user completing the same activity twice on the same date.
- A user undoing a historical completion.
- A user changing from daily to selected-day scheduling.
- A user archiving and restoring an activity.
- A user travelling across time zones.
- A user completing an activity near midnight.
- A user skipping an unscheduled weekday.
- A user creating a new activity halfway through the day.
- A user entering a past completion.
- A user leaving a recurring activity incomplete until the day ends.

For date-sensitive behavior, use the profile's configured IANA time zone. Do not rely on the server's time zone or the browser's locale alone.

---

# 6. Frontend Requirements

## 6.1 Required pages

| Route | Page |
|---|---|
| `/` | Landing page or redirect to dashboard |
| `/login` | Login |
| `/signup` | Registration |
| `/dashboard` | Daily activity dashboard |
| `/activities` | Activity list and management |
| `/activities/:id` | Activity details and history |
| `/calendar` | Calendar view |
| `/statistics` | Analytics dashboard |
| `/settings` | Account and preferences |

Authentication rules must protect private pages.

## 6.2 Suggested component structure

```text
app/
├── components/
│   ├── layout/
│   │   ├── AppHeader.vue
│   │   ├── Sidebar.vue
│   │   └── MobileNavigation.vue
│   ├── activities/
│   │   ├── ActivityCard.vue
│   │   ├── ActivityForm.vue
│   │   ├── ActivityList.vue
│   │   └── ActivityActionsMenu.vue
│   ├── tracking/
│   │   ├── CompletionButton.vue
│   │   ├── StreakBadge.vue
│   │   ├── DailySummary.vue
│   │   └── CalendarHeatmap.vue
│   └── gamification/
│       ├── CompletionAnimation.vue
│       └── MilestoneCelebration.vue
├── pages/
├── composables/
├── services/
├── types/
└── utils/
```

The precise folder structure may be adjusted to the Nuxt version and project conventions.

## 6.3 Frontend state management

Use Vue's reactive state and composables for local UI state.

Recommended composables:
- `useActivities()`
- `useCompletions()`
- `useDashboard()`
- `useStreaks()`
- `useCalendar()`
- `usePreferences()`

The backend remains the authoritative source for persisted completion state and streak results.

The frontend may use optimistic updates, but it must roll them back if the server rejects the request.

## 6.4 Form validation

Client-side and server-side validation must both be implemented.

Examples:
- Reject an empty activity name.
- Validate numerical targets.
- Require selected weekdays for selected-day schedules.
- Validate dates and date ranges.
- Prevent malformed icon/color identifiers.
- Limit description and name lengths.
- Show understandable error messages near invalid fields.

No predefined list of activity names should be enforced.

---

# 7. Gamification and Animation

## 7.1 Completion animation

Trigger the animation only after a successful completion response.

Possible effects:
- Checkmark transition.
- Short particle or sparkle effect.
- Flame pulse.
- Progress indicator update.

The animation must not interfere with repeated interaction or keyboard accessibility.

## 7.2 Experience points

XP is a future enhancement.

If XP is introduced:
- Define a documented reward formula.
- Record XP awards idempotently.
- Prevent duplicate rewards for retried requests.
- Avoid making activity names determine the reward.
- Do not erase earned XP when a streak resets.

## 7.3 Progress Garden

The garden should be a presentation layer derived from legitimate completion history and earned milestones.

Garden assets and decorations must be stored separately from completion records. Resetting a streak must not erase historical progress or previously earned decorations unless a specific, transparent game rule states otherwise.

---

# 8. Security and Privacy

## 8.1 Authentication

- Use the authentication provider's session mechanisms.
- Protect private routes.
- Validate the authenticated user on every server-side mutation.
- Avoid exposing service-role credentials in client-side bundles.

## 8.2 Row Level Security

Enable RLS for all user-owned tables.

Policies must ensure that a user can access only their own records. For child records such as completions, ownership must be verified through the associated activity rather than trusting a client-supplied identifier.

Illustrative policy for a user-owned activity:

```sql
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read their own activities"
ON activities
FOR SELECT
TO authenticated
USING (user_id = auth.uid());
```

Equivalent ownership protections are required for insert, update, and delete operations and for every related table.

Policies must be tested with multiple authenticated accounts. Hiding a button in the frontend is not an authorization control.

## 8.3 Input and request protection

- Validate all user-supplied fields.
- Use parameterized database operations.
- Apply reasonable request limits.
- Limit the number of records returned by list endpoints.
- Use CSRF protections where applicable to the chosen session architecture.
- Avoid exposing private activity data in logs.
- Implement a documented account and data deletion policy.

---

# 9. Error Handling and Reliability

The application must handle the following cases gracefully:

| Error | Expected behavior |
|---|---|
| Network failure | Show retry option and preserve unsaved input |
| Duplicate completion | Return the existing completed state or a consistent conflict response |
| Activity not found | Return a generic not-found response |
| Unauthorized request | Reject access without revealing another user's data |
| Invalid schedule | Return validation errors |
| Database failure | Do not show an unpersisted completion as confirmed |
| Streak recalculation failure | Preserve completion data and retry or recalculate on demand |
| Expired session | Request reauthentication |
| Invalid historical date | Reject or flag the request according to the correction policy |

Completion records should remain the authoritative data even if a derived statistics cache fails.

---

# 10. Testing Strategy

## 10.1 Unit tests

Test:
- Activity input validation.
- Schedule eligibility.
- Current streak calculation.
- Longest streak calculation.
- Date and time-zone handling.
- Daily completion percentages.
- Schedule-version transitions.

## 10.2 Integration tests

Test:
- Activity creation and persistence.
- Completion creation and undo.
- Duplicate prevention at the database level.
- Historical schedule changes.
- RLS ownership rules.
- Activity archiving and restoration.
- Deletion behavior.
- Dashboard queries and statistics.

## 10.3 End-to-end tests

Using Playwright, simulate a real user who:
1. Registers and logs in.
2. Creates "Exercise."
3. Creates "Watch a movie."
4. Completes exercise and verifies the saved status.
5. Refreshes the page and verifies persistence.
6. Navigates to previous dates.
7. Changes a schedule.
8. Undoes a completion.
9. Confirms the streak and history update.
10. Tests the application on a mobile viewport.

## 10.4 Required streak test scenarios

| Scenario | Expected result |
|---|---|
| Daily activity completed on three consecutive days | Streak = 3 |
| Daily activity misses an elapsed scheduled day | Previous streak breaks |
| Current day is incomplete but still in progress | Previous streak is retained until day end |
| Monday/Wednesday/Friday activity skips Tuesday | Streak unaffected |
| Friday activity misses its scheduled Friday | Streak breaks |
| Duplicate completion request | No duplicate record or XP |
| Historical completion undone | Affected streaks recalculate |
| Schedule changes effective in the future | Historical streaks retain their original schedule interpretation |
| Different activity missed | Other activity's streak remains unaffected |

All critical streak scenarios must pass before production release.

---

# 11. Deployment and Operations

## 11.1 Environments

Maintain separate environments for:
- Local development.
- Testing or staging.
- Production.

Use separate database projects or equivalent isolation for staging and production.

## 11.2 Environment configuration

Example environment variables:

```text
NUXT_PUBLIC_SUPABASE_URL=
NUXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

The service-role key must remain server-side only and must never be exposed through public runtime configuration or client bundles.

Use the environment variable names supported by the selected Supabase/Nuxt integration.

## 11.3 Database migrations

- Track schema changes in version-controlled migration files.
- Apply migrations to staging before production.
- Verify indexes, constraints, and RLS policies.
- Avoid manual production-only schema modifications.
- Maintain a documented recovery and backup strategy.

## 11.4 Monitoring

Monitor:
- API error rates.
- Database query latency.
- Failed completion operations.
- Authentication failures.
- Streak calculation errors.
- Deployment health.

Logs should contain enough technical context to diagnose failures without exposing sensitive user information.

---

# 12. Implementation Milestones

## Milestone 1: Project foundation

- Initialize Nuxt and TypeScript.
- Configure UI components and styling.
- Set up Supabase.
- Implement authentication.
- Configure development and staging environments.

**Exit criteria:** An authenticated user can access a protected dashboard.

## Milestone 2: Activity management

- Create the activities table and initial schedule model.
- Implement activity CRUD operations.
- Build the activity form and cards.
- Add archiving and deletion behavior.

**Exit criteria:** Users can create and manage arbitrary activities with persistence.

## Milestone 3: Tracking and streaks

- Implement completion records.
- Enforce duplicate protection.
- Implement schedule-aware streak calculations.
- Build historical schedule handling.
- Add calendar navigation and daily summaries.

**Exit criteria:** Completion history and streak calculations pass the required tests.

## Milestone 4: Visual polish

- Add completion animations.
- Improve responsive layouts.
- Add dashboard statistics.
- Implement accessible loading, error, and empty states.

**Exit criteria:** The core tracking experience is usable on mobile and desktop.

## Milestone 5: Production readiness

- Verify RLS policies.
- Complete integration and end-to-end tests.
- Configure monitoring and backups.
- Validate environment separation.
- Deploy the production application.

**Exit criteria:** Critical workflows, security checks, and streak tests pass.

## Milestone 6: Advanced features

- Introduce XP and achievements.
- Build the Progress Garden.
- Add shareable statistics.
- Add optional reminders and additional insights.

These features should not delay delivery of the reliable core tracking system.

---

# 13. Technical Acceptance Criteria

The technical implementation is accepted when:

1. Users can create arbitrary activity names without a predefined activity taxonomy.
2. Activity records and completion records persist across sessions.
3. Each recurring activity has independent schedule-aware streaks.
4. Historical schedules are preserved or equivalently represented.
5. Completion records cannot be duplicated for the same activity and date.
6. Historical corrections recalculate affected statistics.
7. The current day is not prematurely classified as missed.
8. User-owned data is protected through database authorization.
9. The application handles failures without falsely confirming completion.
10. The dashboard, calendar, and statistics use consistent completion data.
11. Essential workflows work across supported browsers and screen sizes.
12. Automated tests cover all critical streak, scheduling, and security scenarios.
13. The application can be deployed and updated through repeatable migrations.
14. Gamification and animations never replace the authoritative tracking state.

---

# 14. Final Technical Decision

DayForge will be implemented as a modular, responsive web application using Nuxt, Vue, TypeScript, Supabase, and PostgreSQL.

The database will store generic activities and their completion history. Schedule versions will preserve the meaning of historical dates, and a dedicated streak engine will derive current and longest streaks from the applicable schedule and saved completions.

The initial release will prioritize data integrity, user-defined activities, reliable streak calculations, accessibility, and security. Advanced gamification will be introduced only after the core tracking engine is stable.

**Technical success means that users can track anything they want, their history remains accurate, and their streaks behave predictably even when they edit schedules, correct past entries, or use the application across time zones.**
