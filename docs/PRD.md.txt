# PRODUCT REQUIREMENTS DOCUMENT (PRD)
## DayForge — Universal Activity & Streak Tracker

**Version:** 1.0  
**Status:** Initial product specification  
**Product type:** Web application  
**Working tagline:** Small actions. Lasting progress.

---

## 1. Product Overview

### 1.1 Product vision

DayForge is a customizable activity-tracking website that enables users to create, manage, and track any activity they choose. Users can mark activities as completed, view their daily history, maintain streaks, monitor progress, and personalize their experience.

Unlike traditional productivity applications that primarily focus on tasks, work, and self-improvement, DayForge supports activities from every part of life.

Examples include:
- Exercise and studying.
- Reading books and watching movies.
- Playing games and listening to music.
- Cooking, travelling, and exploring new places.
- Personal projects, social activities, and everyday tasks.
- Any custom activity entered by the user.

**Core principle:** The user decides what to track. The application must not restrict activities to predefined categories or judge whether an activity is productive.

### 1.2 Problem statement

Users often rely on separate applications, calendars, notebooks, and checklists to track different aspects of their lives. Many habit trackers emphasize predefined habits, productivity, or wellness, which may not accommodate every user's interests.

DayForge addresses this problem through one flexible system for tracking any activity, with an emphasis on ease of use, reliable history, streaks, visual feedback, and personal engagement.

### 1.3 Product goals

1. Allow users to create and manage unlimited types of custom activities, subject to reasonable technical limits.
2. Make daily activity tracking fast and intuitive.
3. Calculate streaks accurately according to each activity's schedule.
4. Preserve completion history and provide useful progress statistics.
5. Make the interface visually engaging through animations and gamification.
6. Support desktop, tablet, and mobile devices.
7. Provide a foundation for future features such as reminders, achievements, and a virtual progress garden.

---

## 2. Target Audience

The product should support a broad audience without requiring users to belong to a specific demographic or interest group.

### Primary user groups

**Students:** Track studying, assignments, reading, hobbies, and entertainment.

**Working professionals:** Track work activities, personal projects, recreation, and routines.

**Fitness enthusiasts:** Track workouts, repetitions, training sessions, and recovery activities.

**Hobbyists and entertainment enthusiasts:** Track movies watched, games played, books read, music practice, and creative projects.

**General users:** Organize any combination of personal activities in one place.

### User personas

- A student wants to track daily coding practice and occasional movie nights.
- A fitness enthusiast wants to track workout frequency and individual exercises.
- A movie enthusiast wants to record movies watched and maintain a weekly watching streak.
- A casual user wants a simple list of personal activities without targets, categories, or complicated settings.

The product must accommodate all these users within the same flexible system.

---

## 3. Product Scope

### 3.1 Minimum viable product (MVP)

The initial release must include:

- Activity creation, editing, archiving, and deletion.
- Completely custom activity names.
- Optional categories, icons, descriptions, and targets.
- Daily, selected-day, and one-time schedules.
- A date-aware dashboard.
- Completion and undo functionality.
- Per-activity streak calculations.
- Daily completion history.
- Calendar-based history navigation.
- Basic progress statistics.
- Completion animations and streak feedback.
- Persistent data storage.
- Responsive layouts.
- User authentication and account-specific data.

### 3.2 Post-MVP features

The following features may be added after the core functionality is stable:

- Experience points (XP), levels, and achievements.
- A virtual Progress Garden.
- Shareable monthly activity summaries.
- Custom themes and advanced personalization.
- Optional notifications and reminders.
- Advanced analytics and activity insights.
- Data export and account backup tools.
- Optional social features, if validated by user demand.

### 3.3 Out of scope for the initial release

- Mandatory social networking or public profiles.
- Complex AI-generated coaching.
- Payments and subscription management.
- Real-time collaboration.
- Native iOS and Android applications.
- Automatic verification of whether an activity actually occurred.

---

## 4. Functional Requirements

### FR-01: User registration and authentication

The application must allow users to:

- Create an account and log in.
- Log out securely.
- Recover account access through an appropriate authentication flow.
- Access their own activities and completion history.
- Retain their data between sessions and devices.

The application must prevent one user from accessing or modifying another user's private data.

### FR-02: Custom activity creation

Users must be able to create any activity without selecting from a mandatory predefined list.

Each activity should support these fields:

| Field | Requirement |
|---|---|
| Activity name | Required; entered freely by the user |
| Description | Optional |
| Category | Optional and customizable |
| Icon or emoji | Optional |
| Color | Optional |
| Schedule | Daily, selected weekdays, or one-time |
| Target type | None, duration, quantity, or custom |
| Target value | Optional |
| Target unit | Optional; examples include minutes, pages, and repetitions |
| Start date | Required or automatically assigned |
| Reminder | Optional, future enhancement |

Examples of valid activities include "Watch a movie," "Read 10 pages," "Play chess," "Go to the gym," and "Practice guitar."

The application must not reject an activity simply because its name or category is unfamiliar.

### FR-03: Activity management

Users must be able to:

- Edit an activity's name and configuration.
- Mark an activity as completed for an eligible date.
- Undo an accidental completion.
- View activity-specific history.
- Archive an activity without losing its historical records.
- Delete an activity after a confirmation step.

Deletion must explain whether associated history will also be permanently removed. Archiving should be the preferred option when the user wants to stop tracking an activity while retaining its history.

Changes to an activity's schedule must not silently rewrite its historical schedule or completion records.

### FR-04: Daily dashboard

The dashboard must display:

- The current local date and weekday.
- All activities scheduled for the selected date.
- Each activity's completion status.
- Current streak and relevant progress information.
- The number of completed and remaining activities.
- Overall daily completion percentage.
- A clear action for adding an activity.

Users must be able to navigate to previous dates and review their historical records.

The dashboard must distinguish among completed, pending, and missed activities. A pending activity must not be labeled as missed before its applicable day has ended.

### FR-05: Completion tracking

When a user completes an activity:

1. The application validates the requested completion date.
2. The completion is persisted to the database.
3. The dashboard updates to reflect the saved state.
4. The streak and statistics are recalculated.
5. A completion animation is shown after successful persistence.

Users must be able to undo a completion and correct historical records where permitted.

A completion must not be counted multiple times merely because the user clicks the completion button repeatedly.

For activities with measurable targets, the application should support recording actual values. For activities without targets, a simple completed/not-completed status must be sufficient.

### FR-06: Streak tracking

Each recurring activity must have an independent streak.

The system must calculate:

- Current streak.
- Longest streak.
- Total completed scheduled occurrences.
- Completion history.
- Missed scheduled occurrences.

The streak engine must use actual completion records and the activity's applicable schedule, rather than relying on a manually incremented counter.

Detailed streak rules are defined in Section 5.

### FR-07: Calendar and historical records

The application must provide a calendar or equivalent history interface showing:

- Completed activity dates.
- Missed scheduled dates.
- Pending dates where applicable.
- Daily completion summaries.
- The ability to open a date and review its activities.

Users must be able to distinguish a genuinely missed activity from a day on which the activity was not scheduled.

### FR-08: Analytics and statistics

The MVP should provide:

- Daily completion percentage.
- Weekly and monthly completion summaries.
- Current and longest streaks per activity.
- Total completions.
- Activity-specific history.

Future releases may include trend charts, category comparisons, personal records, and generated insights.

### FR-09: Personalization

Users should be able to personalize the interface through optional settings such as:

- Theme and accent color.
- Activity icons.
- Dashboard preferences.
- Time zone.
- Reduced-motion preference.

Personalization must never restrict which activities a user can create.

---

## 5. Streak Calculation Rules

Streak accuracy is a core product requirement.

### 5.1 Schedule-based streaks

A streak represents consecutive successful scheduled occurrences, not necessarily consecutive calendar dates.

**Daily activity:** An activity scheduled every day loses its current streak when a required day is missed.

**Selected-day activity:** An activity scheduled for Monday, Wednesday, and Friday does not lose its streak because Tuesday passes without a completion.

**One-time activity:** A one-time task has completion status and history but does not automatically receive a recurring streak.

### 5.2 Streak examples

| Date | Daily exercise | Friday movie activity |
|---|---|---|
| Monday | Completed | Not scheduled |
| Tuesday | Completed | Not scheduled |
| Wednesday | Missed | Not scheduled |
| Thursday | Pending/completed | Not scheduled |
| Friday | Completed | Completed |

For daily exercise, Wednesday breaks the previous streak. Completing Thursday would start a new streak of one day if Wednesday was missed.

For a Friday-only movie activity, its streak increases with each completed scheduled Friday. Other weekdays do not break it.

### 5.3 Additional rules

- A day cannot count more than once toward the same activity's streak.
- The current day must not be treated as missed before its local day has ended.
- A streak should be derived from the completion history and schedule.
- Editing a historical completion must trigger recalculation.
- Schedule changes must respect historical schedule versions.
- Archived activities retain their previous statistics.
- Deleted activities follow the user's confirmed deletion choice.
- Time-zone changes must not accidentally create duplicate completion dates or skip dates.
- The system must handle daylight-saving transitions where applicable.

### 5.4 Streak animations

Animations should reinforce progress rather than obscure it.

Examples:
- A small flame animation when a completion is saved.
- A milestone celebration after 7, 30, or 100 consecutive scheduled completions.
- A visual transition when a new streak begins after a missed day.
- A subtle progress indicator on activity cards.

The system must never display a successful completion animation when the save operation has failed.

---

## 6. User Experience and Navigation

### 6.1 Primary navigation

The recommended navigation structure is:

- **Dashboard:** Today's scheduled activities and progress.
- **My Activities:** All active and archived activities.
- **Calendar:** Historical completion records.
- **Statistics:** Streaks, completion rates, and trends.
- **Settings:** Account, time zone, theme, and preferences.

The mobile layout may use a compact bottom navigation bar.

### 6.2 Activity card

Each activity card should display:

- Activity icon or emoji.
- User-defined activity name.
- Optional target.
- Completion status.
- Current streak, if applicable.
- A prominent completion action.
- A secondary menu for edit, archive, and delete.

The layout must remain consistent regardless of the activity's subject.

For example, a card for "Watch a movie" should be as fully supported as a card for "Exercise."

### 6.3 Add activity flow

The activity creation flow should be simple:

1. Enter the activity name.
2. Optionally select an icon, category, and color.
3. Choose its schedule.
4. Optionally set a target.
5. Save the activity.

The application should provide sensible defaults and avoid requiring users to configure every optional field.

### 6.4 Empty states

When a user has no activities, the dashboard should explain how to get started and provide an obvious Add Activity action.

Optional examples may be displayed as suggestions, but they must never be treated as mandatory templates.

### 6.5 Accessibility

- Buttons must have descriptive accessible labels.
- Completion must be communicated through more than color alone.
- Text and interactive controls must have adequate contrast.
- Keyboard navigation must be supported.
- Animations must respect reduced-motion preferences.
- Responsive layouts must work on small screens.

---

## 7. Technical Architecture

### 7.1 Recommended stack

**Frontend:** Vue 3 with Nuxt.

**UI:** Nuxt UI or a consistent custom component system.

**Backend and database:** Supabase with PostgreSQL.

**Authentication:** Supabase Auth.

**Animations:** CSS transitions and a compatible animation library such as Motion for Vue or Lottie.

**Deployment:** Vercel or another Nuxt-compatible hosting platform.

This is the recommended implementation stack, not a restriction on future technology choices.

### 7.2 Core data model

#### Users

- `id`
- `email`
- `timezone`
- `created_at`

#### Activities

- `id`
- `user_id`
- `name`
- `description`
- `category`
- `icon`
- `color`
- `target_type`
- `target_value`
- `target_unit`
- `schedule_type`
- `scheduled_days`
- `start_date`
- `archived_at`
- `created_at`
- `updated_at`

#### Activity completions

- `id`
- `activity_id`
- `completion_date`
- `completed_at`
- `actual_value`
- `notes`
- `created_at`
- `updated_at`

A unique constraint on `(activity_id, completion_date)` should prevent duplicate daily completion records for a once-per-day activity.

#### Historical schedule configuration

The implementation should preserve the schedule applicable to historical dates, either through schedule-version records or an equivalent reliable data model.

This is necessary to calculate streaks correctly after a user changes an activity's schedule.

### 7.3 Data integrity and security

- Enforce user ownership on the server and database.
- Use PostgreSQL Row Level Security policies for private user data.
- Validate inputs on the server.
- Use database constraints to prevent invalid or duplicate records.
- Never expose privileged service keys in frontend code.
- Keep completion dates separate from raw timestamps.
- Store timestamps consistently and calculate local dates using the user's time zone.
- Define explicit behavior for account deletion and permanent activity deletion.

### 7.4 Suggested application modules

- Authentication module.
- Activity management module.
- Scheduling module.
- Completion tracking module.
- Streak calculation module.
- Calendar and history module.
- Analytics module.
- Animation and achievement module.
- User preferences module.

Streak calculations should be implemented in a testable service or backend function, not scattered throughout UI components.

---

## 8. Non-Functional Requirements

### Performance

- The dashboard should load quickly on a typical modern mobile connection.
- Activity completion should feel immediate while remaining consistent with the persisted database state.
- Historical queries should be indexed appropriately.
- Animations should not block user interactions.

### Reliability

- Refreshing the page must not lose saved activities.
- Duplicate requests must not create duplicate completions.
- Failed writes must show an understandable error.
- Streak calculations must remain consistent after edits and corrections.

### Security and privacy

- Users can only access their own private records.
- Sensitive credentials must not be stored in plaintext.
- Database permissions must be tested independently of frontend visibility.
- Shareable statistics must not expose private task names unless explicitly authorized.

### Compatibility

The website must support current major versions of desktop and mobile browsers, with layouts tested at common mobile, tablet, and desktop widths.

### Maintainability

The codebase should use reusable components, typed data models where practical, clear API boundaries, automated tests, and documented streak rules.

---

## 9. Acceptance Criteria

The following conditions must be met before the MVP is considered ready.

**AC-01 — Unrestricted activities:** A user can create activities named "Exercise," "Watch movies," "Play games," or any other valid custom name without being forced into a predefined category.

**AC-02 — Flexible targets:** A user can create a target-based activity or an activity that only requires a Done button.

**AC-03 — Scheduling:** Daily, selected-weekday, and one-time activities appear on the correct dates.

**AC-04 — Completion persistence:** Marking an activity complete and refreshing the page preserves the saved completion.

**AC-05 — Duplicate protection:** Repeated clicks cannot create multiple daily completions for the same activity.

**AC-06 — Correct streak reset:** Missing a required scheduled day breaks the previous streak for that activity.

**AC-07 — Schedule-aware streaks:** Unscheduled days do not break a streak.

**AC-08 — Independent streaks:** Missing an exercise session does not affect a movie-watching streak.

**AC-09 — Pending versus missed:** Today's incomplete activity remains pending until the applicable day has ended.

**AC-10 — Historical corrections:** Undoing or editing a past completion updates affected statistics and streaks.

**AC-11 — Archiving:** Archived activities disappear from the active dashboard but retain history.

**AC-12 — Deletion:** Permanent deletion follows an explicit confirmation flow and the stated retention policy.

**AC-13 — Account isolation:** A user cannot read or modify another user's activities by manipulating requests or identifiers.

**AC-14 — Responsive UI:** Core functionality works on mobile, tablet, and desktop.

**AC-15 — Animation integrity:** Completion and milestone animations occur only for the corresponding valid state changes.

**AC-16 — Accessibility:** Essential actions remain usable with keyboard navigation and reduced-motion settings.

---

## 10. Success Metrics

The product should be evaluated using a small number of measurable indicators.

| Metric | Definition |
|---|---|
| Activation rate | Percentage of new users who create their first activity and record a completion |
| Activity creation rate | Average number of activities created per active user |
| Completion engagement | Percentage of scheduled occurrences completed |
| Retention | Percentage of users who return after 7 and 30 days |
| Streak engagement | Percentage of active users who maintain recurring activity streaks |
| Tracking reliability | Percentage of completion operations saved without errors |
| User satisfaction | Feedback on ease of use, customization, and motivation |

These metrics should be measured without pressuring users to create unnecessary activities or complete activities that are inappropriate for them.

---

## 11. Risks and Mitigations

**Risk: Streaks reset incorrectly.**  
Mitigation: Use schedule-aware date calculations, preserve historical schedules, and automate tests for missed days, time zones, and schedule changes.

**Risk: Users feel pressured by streaks.**  
Mitigation: Keep feedback encouraging, allow users to archive activities, and avoid shaming language or punitive visual effects.

**Risk: The interface becomes complicated.**  
Mitigation: Make targets, categories, reminders, and customization optional. Keep the basic completion action prominent.

**Risk: Activity deletion destroys valuable history.**  
Mitigation: Offer archiving as a separate action and clearly explain permanent deletion.

**Risk: Users create activities with inconsistent meanings.**  
Mitigation: Allow free-form names while providing optional descriptions, targets, and units.

**Risk: Gamification distracts from the core product.**  
Mitigation: Ship reliable tracking first. Introduce XP, the virtual garden, and advanced animations incrementally.

---

## 12. Development Roadmap

### Phase 1 — Foundation

- Set up the frontend, database, and authentication.
- Implement the responsive dashboard.
- Build activity creation, editing, archiving, and deletion.
- Persist activity records.

### Phase 2 — Tracking engine

- Implement daily and selected-day schedules.
- Build completion records and undo functionality.
- Implement streak calculations.
- Add calendar history and basic statistics.
- Write automated tests for scheduling and streak behavior.

### Phase 3 — User experience

- Add completion animations.
- Improve empty states and mobile interactions.
- Add light and dark themes.
- Test accessibility and responsiveness.

### Phase 4 — Launch preparation

- Verify account isolation and database security.
- Test time-zone handling and historical corrections.
- Deploy the application.
- Collect user feedback and monitor errors.

### Phase 5 — Differentiation

- Add the Progress Garden.
- Introduce XP, levels, and milestone achievements.
- Add shareable activity summaries.
- Explore optional reminders and personalized insights.

---

## 13. Final Product Principle

DayForge must remain a universal activity tracker rather than becoming a productivity-only application.

The user defines the activity, decides how often to do it, and chooses whether to use a target. The system records what happened, calculates streaks fairly, and makes the user's progress visible.

The product's long-term differentiator is the combination of unrestricted activity creation, reliable tracking, attractive visual feedback, and personalized progression.

**Final product statement:** DayForge helps people track the activities they care about, in their own way, and see their journey over time.
