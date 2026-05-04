# Story 4.2: Basic Analytics — Daily View

Status: ready-for-dev

## Story

As a user,
I want to see basic analytics of my consumption over time,
so that I can understand my nutritional patterns.

## Acceptance Criteria

1. Given the user opens the analytics screen, when the daily view is selected, then they see their macro totals per day with comparison to their goals for each day in the selected period.
2. Given the free plan user views analytics, when they try to access data beyond 30 days, then a paywall prompt appears (FR41).

## Tasks / Subtasks

- [ ] Implement `GET /api/v1/analytics/daily` endpoint (AC: 1, 2)
  - [ ] Query params: `from: YYYY-MM-DD`, `to: YYYY-MM-DD` (default: last 7 days)
  - [ ] Free plan check: if `to - from > 30 days` OR any date > 30 days ago → return `{ restricted: true }`
  - [ ] Query: aggregate `consumption_logs` per date, sum macros from `nutritional_snapshot`:
    ```sql
    SELECT
      DATE(logged_at AT TIME ZONE 'America/Sao_Paulo') AS log_date,
      SUM((nutritional_snapshot->>'calories')::numeric) AS calories,
      SUM((nutritional_snapshot->>'protein_g')::numeric) AS protein_g,
      SUM((nutritional_snapshot->>'carbs_g')::numeric) AS carbs_g,
      SUM((nutritional_snapshot->>'fat_g')::numeric) AS fat_g
    FROM consumption_logs
    WHERE user_id = $1 AND logged_at >= $2 AND logged_at <= $3
    GROUP BY log_date
    ORDER BY log_date ASC
    ```
  - [ ] Join with active `user_goals` for the period (goal may change over time via `active_from`)
  - [ ] Response: `DailyAnalytics[]` — `{ date, totals: MacroTotals, goals: UserGoals, goalMetPercent: number }`
  - [ ] `goalMetPercent`: percentage of days where calories were within ±10% of goal
- [ ] Implement analytics screen (AC: 1, 2)
  - [ ] `apps/mobile/app/(app)/analytics/index.tsx`
  - [ ] Period selector: "7 days" / "30 days" (free) / "90 days" / "1 year" (paid only)
  - [ ] Bar chart per day: stacked bars for protein/carbs/fat — goal line overlay
  - [ ] Use `react-native-gifted-charts` (lightweight, Expo-compatible) for bar chart
  - [ ] Summary stats: average daily calories, best day, streak of days on-goal
  - [ ] Free plan: "7 days" and "30 days" available; "90 days" and "1 year" show `PaywallPrompt` (from Story 3.5)
- [ ] Implement streak calculation (AC: 1)
  - [ ] `AnalyticsService.calculateStreak(dailyData): number`
  - [ ] Count consecutive days (from today backwards) where `calories` within ±15% of `goal_calories`
  - [ ] Return current streak count
- [ ] Mobile chart component (AC: 1)
  - [ ] `apps/mobile/components/features/DailyMacroChart.tsx`
  - [ ] Grouped bar chart: one group per day, bars = calories consumed vs goal
  - [ ] Tap a day bar → show that day's breakdown in a bottom sheet (calories, protein, carbs, fat vs goals)
  - [ ] Colors: on-goal = brand green, over = amber, under = gray

## Dev Notes

- **`react-native-gifted-charts`:** Use this library for charts — it's actively maintained and Expo SDK compatible without native modules. Install: `react-native-gifted-charts react-native-linear-gradient`. The `BarChart` component supports grouped bars and goal lines.

- **Goal for each day:** Users can change their goals over time (`user_goals.active_from`). To correctly compare each day's consumption to the goal that was active on that day:
  ```sql
  -- For each log_date, find the active goal:
  SELECT * FROM user_goals
  WHERE user_id = $1 AND active_from <= $log_date
  ORDER BY active_from DESC LIMIT 1
  ```
  For the analytics endpoint, either run this per-day (acceptable for 7–30 days) or use the current active goal as an approximation (simpler, acceptable for V1).

- **Free plan enforcement (AC: 2):** Same pattern as Story 3.5 paywall. API returns `{ restricted: true }` for date ranges exceeding 30 days for free plan users. Mobile shows the reusable `PaywallPrompt` component.

- **`goalMetPercent` definition:** Days where total calories are within ±10% of `daily_calories` goal count as "on-goal". `goalMetPercent = (onGoalDays / totalDays) × 100`. Shown as motivational stat: "You hit your calorie goal on 18 of 30 days."

- **Missing days:** If a user didn't log on a particular day, that date has no row in the aggregation. The analytics endpoint should fill in missing dates with `{ calories: 0, protein_g: 0, ... }` so the chart shows 0-bars (not gaps).

- **Dependencies:** Story 3.1 (consumption_logs data), Story 1.7 (user_goals), Story 3.5 (PaywallPrompt component for paywall AC2).

### Project Structure Notes

```
apps/api/src/analytics/         # New module
├── analytics.module.ts
├── analytics.controller.ts     # GET /analytics/daily
└── analytics.service.ts        # aggregation + streak + goalMetPercent

apps/mobile/
├── app/(app)/analytics/
│   └── index.tsx               # Period selector + chart + stats
└── components/features/
    └── DailyMacroChart.tsx     # Bar chart component
```

### References

- [Source: epics.md#story-42-basic-analytics-daily-view] — AC (FR42, FR41)
- [Source: architecture.md#7-freemium-model] — Free plan: 30-day limit
- [Source: architecture.md#12-data-model] — consumption_logs nutritional_snapshot

## Dev Agent Record

### Agent Model Used

_to be filled by dev agent_

### Debug Log References

### Completion Notes List

### File List
