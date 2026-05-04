# Story 3.3: Quick Log

Status: ready-for-dev

## Story

As a user,
I want to log a meal in under 10 seconds from the main screen,
so that the habit of logging doesn't interrupt my daily flow.

## Acceptance Criteria

1. Given the user is on the main screen, when they tap the quick log button, then the product search is immediately focused and ready for input — no intermediate screens.
2. Given the user selects a recently used product, when they confirm without changing quantity, then the log entry is saved with the last-used quantity and the flow completes in under 10 seconds total.

## Tasks / Subtasks

- [ ] Implement recently used products endpoint (AC: 2)
  - [ ] `GET /api/v1/consumption/recent-products` — returns last 10 distinct products logged by user
  - [ ] Query: `SELECT DISTINCT product_id, MAX(logged_at) ... FROM consumption_logs WHERE user_id = $1 AND product_id IS NOT NULL GROUP BY product_id ORDER BY MAX(logged_at) DESC LIMIT 10`
  - [ ] Include last-used `quantity_g` per product
  - [ ] Response: `RecentProduct[]` with `{ product, lastUsedQuantityG, lastLoggedAt }`
- [ ] Implement quick log bottom sheet (AC: 1, 2)
  - [ ] `apps/mobile/components/features/QuickLogSheet.tsx` — bottom sheet modal (not a new screen)
  - [ ] Use `@gorhom/bottom-sheet` for the sheet component
  - [ ] On open: auto-focus search input immediately (no tap needed)
  - [ ] First section: "Recent" — shows last 5 used products with their last quantity
  - [ ] Tap a recent product → quantity pre-filled → "Log now" button (1 tap to confirm)
  - [ ] Search input: same `ProductSearch` component from Story 2.6 (reuse — don't rebuild)
  - [ ] On product selected from search: show quantity slider + "Log now" button
- [ ] Wire quick log button to main screen (AC: 1)
  - [ ] `apps/mobile/app/(app)/index.tsx` (dashboard) — floating action button (FAB) or prominent "+ Log" button
  - [ ] Tap opens `QuickLogSheet` without navigation (modal overlay)
  - [ ] `autoFocus` on the search TextInput inside the sheet
- [ ] Implement one-tap confirm for recent products (AC: 2)
  - [ ] Tapping a recent product: uses `lastUsedQuantityG` as default, shows compact preview
  - [ ] "Log now" button: single tap → log entry saved → sheet closes → dashboard updates optimistically
  - [ ] Total path: open sheet (0s) → tap recent product (2s) → tap "Log now" (1s) → done = 3–5 seconds

## Dev Notes

- **< 10 seconds definition (UX-DR8):** Measured from FAB tap to log confirmation. The 10-second target assumes:
  1. Sheet opens instantly (< 0.5s)
  2. Recent products loaded from cache (React Query `staleTime: 300_000` — 5 min)
  3. User sees their recent product, taps it (2–3s)
  4. Quantity pre-filled, taps "Log now" (1–2s)
  5. Optimistic UI updates immediately (0s perceived wait)

- **Bottom sheet library:** Use `@gorhom/bottom-sheet` v4. It requires `react-native-reanimated` and `react-native-gesture-handler` (both already in Expo SDK). Snap points: `['50%', '90%']` — 50% for recent-only view, 90% when keyboard is open for search.

- **`ProductSearch` component reuse:** The `ProductSearch` component from Story 2.6 must be designed as a reusable component that works both as a full-screen search and inside the quick log sheet. Pass `onSelect` callback prop.

- **Recent products caching:** `GET /consumption/recent-products` cached with `staleTime: 300_000` (5 min). After each log: `invalidateQueries(['consumption', 'recent-products'])` to refresh the list.

- **FAB placement:** Bottom-right floating action button on the dashboard. Icon: "+" or a fork icon. Must not cover the macro progress bars. Use `position: absolute, bottom: 24, right: 24` in the dashboard screen.

- **Auto-focus:** Bottom sheet uses `BottomSheetTextInput` from `@gorhom/bottom-sheet` for the search field — this handles keyboard interaction correctly inside sheets.

- **Dependencies:** Story 2.6 (`ProductSearch` component), Story 3.1 (`POST /consumption` endpoint and optimistic UI mutation).

### Project Structure Notes

```
apps/api/src/consumption/
└── consumption.controller.ts   # + GET /consumption/recent-products

apps/mobile/
├── app/(app)/index.tsx          # + FAB button that opens QuickLogSheet
└── components/features/
    └── QuickLogSheet.tsx        # Bottom sheet: recent + search + one-tap log
```

### References

- [Source: epics.md#story-33-quick-log] — AC (FR34)
- [Source: epics.md#ux-design-requirements] — UX-DR8: < 10 seconds quick log

## Dev Agent Record

### Agent Model Used

_to be filled by dev agent_

### Debug Log References

### Completion Notes List

### File List
