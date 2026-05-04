# Story 3.4: Dashboard Summary

Status: ready-for-dev

## Story

As a user,
I want to see a consolidated daily macro progress view,
so that I know at a glance how I'm tracking against my goals.

## Acceptance Criteria

1. Given the user opens the dashboard, when `GET /dashboard/summary` is called, then it returns all daily consumption totals vs. goals in a single response within 2 seconds (FR37, NFR-P1).
2. Given the user has configured visible macros (Story 1.10), when the dashboard renders, then only the user's configured macros are shown as primary progress bars.
3. Given the user reaches 80% of any tracked macro, when the threshold is crossed, then an empathetic in-app alert fires: "You're close to your [macro] limit today" (FR38).
4. Given the day ends with a macro deficit or excess, when the user views the daily summary, then a recovery message is shown — empathetic and constructive, never punitive (FR39).

## Tasks / Subtasks

- [ ] Implement `GET /api/v1/dashboard/summary` endpoint (AC: 1)
  - [ ] Single aggregation query — NO multiple round trips (NFR-SC4):
    ```sql
    SELECT
      COALESCE(SUM((nutritional_snapshot->>'calories')::numeric), 0) AS total_calories,
      COALESCE(SUM((nutritional_snapshot->>'protein_g')::numeric), 0) AS total_protein_g,
      COALESCE(SUM((nutritional_snapshot->>'carbs_g')::numeric), 0) AS total_carbs_g,
      COALESCE(SUM((nutritional_snapshot->>'fat_g')::numeric), 0) AS total_fat_g,
      COALESCE(SUM((nutritional_snapshot->>'sodium_mg')::numeric), 0) AS total_sodium_mg,
      COALESCE(SUM((nutritional_snapshot->>'fiber_g')::numeric), 0) AS total_fiber_g,
      COUNT(*) AS log_count
    FROM consumption_logs
    WHERE user_id = $1 AND DATE(logged_at AT TIME ZONE 'America/Sao_Paulo') = $2
    ```
  - [ ] Response: `{ date, totals: MacroTotals, goals: UserGoals, macroVisibility: MacroVisibility, logCount: number, percentages: MacroPercentages }`
  - [ ] `MacroPercentages`: `{ calories: 85, protein: 62, ... }` — pre-computed on server, not client
  - [ ] Must respond in < 2s for users with up to 1 year of history — add index: `CREATE INDEX idx_consumption_logs_user_date ON consumption_logs (user_id, DATE(logged_at))`
- [ ] Implement 80% macro alert logic (AC: 3)
  - [ ] `ConsumptionService.checkMacroAlerts(totals, goals): MacroAlert[]`
  - [ ] For each visible macro: if `total / goal >= 0.80` → add alert
  - [ ] Alert format: `{ macro: 'protein', percentage: 82, message: "You're close to your protein limit today 💪" }`
  - [ ] Return alerts in dashboard summary response
  - [ ] Mobile: show as in-app banner/toast (non-blocking) when alert fires after each log
  - [ ] Push notification for 80% alert: handled in Epic 5 (FR45); mobile in-app alert here
- [ ] Implement day-end recovery message (AC: 4)
  - [ ] `ConsumptionService.generateRecoveryMessage(totals, goals, userProfile): string`
  - [ ] Compute deficit/excess per macro
  - [ ] Empathetic messages (NEVER punitive — UX-DR5):
    - Deficit: "Today you had a bit less than planned — that's completely fine. Small adjustments happen naturally."
    - Excess: "You went a little over today. It's just one day — your body handles it well. Back on track tomorrow!"
    - On target: "Great tracking today! You hit your targets closely."
  - [ ] Returned as `{ deficitExcess: { calories: -200, protein: +5, ... }, message: string }` in dashboard response
- [ ] Build dashboard UI (AC: 1, 2, 3, 4)
  - [ ] `apps/mobile/app/(app)/index.tsx` — main dashboard screen
  - [ ] Fetch: `useQuery({ queryKey: ['dashboard', 'summary', today], queryFn: fetchDashboardSummary, staleTime: 30_000 })`
  - [ ] Render macro progress bars based on `macroVisibility` (Story 1.10)
  - [ ] Progress bar: `filled/total` with percentage label — uses NativeWind + custom `ProgressBar` component
  - [ ] Show `MacroAlert` banners when alerts are present (dismissible)
  - [ ] Show recovery message at bottom when `logCount > 0` and time is after 8pm (heuristic)
  - [ ] Loading state: skeleton UI (not spinner)

## Dev Notes

- **Single aggregation query (NFR-P1, NFR-SC4):** The dashboard MUST use one DB query that returns everything. Do NOT:
  - Fetch consumption logs then compute in Node.js
  - Make separate queries for goals, totals, and profile
  Instead, use a CTE or JOIN to get goals + totals in one query:
  ```sql
  WITH daily_totals AS (
    SELECT SUM(...) FROM consumption_logs WHERE user_id = $1 AND DATE(logged_at) = $2
  ),
  active_goals AS (
    SELECT * FROM user_goals WHERE user_id = $1 ORDER BY active_from DESC LIMIT 1
  ),
  user_info AS (
    SELECT macro_visibility FROM user_profiles WHERE id = $1
  )
  SELECT dt.*, ag.daily_calories AS goal_calories, ... ui.macro_visibility
  FROM daily_totals dt, active_goals ag, user_info ui
  ```

- **Timezone handling:** Use `America/Sao_Paulo` timezone for "today". A log made at 11:30pm São Paulo = next day UTC. Query must use `AT TIME ZONE 'America/Sao_Paulo'` or accept a `date` parameter from the client (client sends today's local date as `YYYY-MM-DD`).

- **DB index for performance:** Without an index, the aggregation query on `consumption_logs` for 1 year of history (365 × avg 3 logs/day = ~1095 rows) would be slow. Add:
  ```sql
  CREATE INDEX idx_consumption_logs_user_date ON consumption_logs (user_id, logged_at DESC);
  ```
  New migration: `008_consumption_index.sql`.

- **80% alert — when to fire:** Alert is checked AFTER each log entry is saved (in `POST /consumption` response or on next `GET /dashboard/summary`). Do NOT check alerts on every dashboard load — that would show banners repeatedly. Check only when new log is added. Mobile: compare old totals (before mutation) with new totals (after optimistic update) in `useMutation.onSuccess`.

- **Recovery message timing:** Only show end-of-day recovery message when it's reasonable (e.g., after 8pm local time OR when user explicitly requests "day summary"). Don't show it at 9am after 1 log entry.

- **Skeleton UI:** While dashboard loads, show gray placeholder bars of the same dimensions as the macro progress bars. Avoid layout shift. Use `react-native-skeleton-placeholder` or custom animated `View` with `opacity` animation.

- **`macroVisibility` from server:** Dashboard summary response includes `macroVisibility` from `user_profiles`. Mobile reads this and renders only enabled macros. This avoids the mobile needing a separate profile fetch just for visibility config.

- **Dependencies:** Story 3.1 (`consumption_logs` data), Story 1.10 (`macro_visibility` on `user_profiles`), Story 1.7 (`user_goals` exist after onboarding).

### Empathetic messages reference (FR39)

```typescript
// consumption.service.ts — generateRecoveryMessage()
// Deficit messages:
"Today was lighter than planned — that's absolutely fine. Small variations are part of the journey."
"You ate a little less today. Your body adapts well. No need to compensate tomorrow — just keep going."

// Excess messages:
"You went a little over today. One day doesn't define your progress. Back to your rhythm tomorrow!"
"Today was a bit more indulgent. That's life! Your consistent effort is what truly matters."

// On target:
"Excellent tracking today! You stayed close to your goals. Keep it up! 💪"
```

### Project Structure Notes

```
apps/api/src/
├── dashboard/                  # New module
│   ├── dashboard.module.ts
│   ├── dashboard.controller.ts # GET /dashboard/summary
│   └── dashboard.service.ts    # Aggregation query + alerts + recovery message
└── consumption/
    └── consumption.service.ts  # + checkMacroAlerts()

apps/mobile/app/(app)/
└── index.tsx                   # Dashboard screen (replaces placeholder from Story 1.2)

supabase/migrations/
└── 008_consumption_index.sql
```

### References

- [Source: epics.md#story-34-dashboard-summary] — AC (FR37, FR38, FR39)
- [Source: architecture.md#14-non-functional-requirements] — NFR-P1: < 2s, NFR-SC4: single query
- [Source: architecture.md#6-3-alert-communication] — Empathetic alerts, never punitive
- [Source: epics.md#ux-design-requirements] — UX-DR5, UX-DR6 (macro visibility)

## Dev Agent Record

### Agent Model Used

_to be filled by dev agent_

### Debug Log References

### Completion Notes List

### File List
