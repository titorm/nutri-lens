# Story 3.1: Log Consumption from Library

Status: ready-for-dev

## Story

As a user,
I want to log a product from my library with quantity,
so that my daily macro totals update accurately in real time.

## Acceptance Criteria

1. Given the user searches for and selects a product, when they enter quantity (in grams or ml), then a pre-confirmation preview shows: "After this meal: X kcal of Y total, Z protein of W total" (FR33, UX-DR3).
2. Given the user confirms the log entry, when it's saved, then the dashboard macro totals update immediately (optimistic UI, UX-DR11).
3. Given the reference serving size is 100g but the user logs 200g, when the quantity is displayed, then it shows clearly: "Reference serving: 100g. You are logging: 200g (2 servings)".

## Tasks / Subtasks

- [ ] Implement `POST /api/v1/consumption` endpoint (AC: 2)
  - [ ] `ConsumptionController.log()` — requires auth
  - [ ] DTO: `LogConsumptionDto` — `{ productId?: string, genericFood?: string, recipeId?: string, quantityG: number, loggedAt?: string (ISO date, defaults to now) }`
  - [ ] `ConsumptionService.log(userId, dto)`:
    1. Fetch product's latest nutritional_table (if productId provided)
    2. Calculate `nutritional_snapshot` proportional to `quantity_g / serving_size_g`
    3. INSERT into `consumption_logs` with snapshot
    4. Return created log entry
  - [ ] Validation: `quantityG` must be > 0, max 5000g
- [ ] Implement pre-confirmation impact preview (AC: 1)
  - [ ] `GET /api/v1/consumption/preview` — query params: `productId, quantityG, date (default: today)`
  - [ ] Returns: `{ currentTotals: MacroTotals, addedMacros: MacroTotals, afterTotals: MacroTotals, goals: UserGoals }`
  - [ ] `MacroTotals`: `{ calories, protein_g, carbs_g, fat_g, sodium_mg?, fiber_g? }`
  - [ ] Mobile: show preview BEFORE confirmation button — update in real time as user drags quantity slider
- [ ] Implement quantity input with serving reference (AC: 3)
  - [ ] `apps/mobile/app/(app)/consumption/log.tsx` — log entry screen
  - [ ] Show: "Reference serving: {serving_size_g}g. You are logging: {quantity}g ({servings} servings)"
  - [ ] Slider: 0–500g range, step 5g (with manual text input override)
  - [ ] Real-time macro preview updates as slider moves (debounced 200ms, NOT the 300ms product search debounce)
- [ ] Implement optimistic UI (AC: 2)
  - [ ] React Query mutation: `useMutation` with `onMutate` optimistic update
  - [ ] Immediately add new log entry to dashboard cache before server confirms
  - [ ] On error: `onError` rolls back optimistic update + shows toast "Failed to save. Please try again."
- [ ] Implement serving sizes reference display (AC: 3)
  - [ ] `formatServings(quantityG: number, servingSizeG: number): string` utility in `packages/shared/utils/nutrition.ts`
  - [ ] Returns: `"2.0 servings"` or `"1.5 servings"` — always show 1 decimal

## Dev Notes

- **`nutritional_snapshot` calculation (CRITICAL — immutable at log time):**
  ```typescript
  const factor = dto.quantityG / nutritionalTable.serving_size_g;
  const snapshot: NutritionalSnapshot = {
    calories: Math.round(nutritionalTable.calories * factor * 10) / 10,
    protein_g: Math.round(nutritionalTable.protein_g * factor * 10) / 10,
    carbs_g: Math.round(nutritionalTable.carbs_g * factor * 10) / 10,
    fat_g: Math.round(nutritionalTable.fat_g * factor * 10) / 10,
    sodium_mg: nutritionalTable.sodium_mg != null ? Math.round(nutritionalTable.sodium_mg * factor) : undefined,
    fiber_g: nutritionalTable.fiber_g != null ? Math.round(nutritionalTable.fiber_g * factor * 10) / 10 : undefined,
    serving_size_g: nutritionalTable.serving_size_g,
    source: nutritionalTable.source as DataSource,
  };
  ```
  Round to 1 decimal place for macros, 0 decimals for sodium (mg).

- **Impact preview endpoint:** Must be FAST — called on every slider drag (debounced 200ms). It does a DB query for current daily totals + goal. Use a lightweight query:
  ```sql
  SELECT COALESCE(SUM((nutritional_snapshot->>'calories')::numeric), 0) AS total_calories
  FROM consumption_logs
  WHERE user_id = $1 AND DATE(logged_at) = $2
  ```
  No joins needed — all data is in `nutritional_snapshot` jsonb.

- **Optimistic UI pattern (UX-DR11):**
  ```typescript
  const mutation = useMutation({
    mutationFn: logConsumption,
    onMutate: async (newLog) => {
      await queryClient.cancelQueries({ queryKey: ['dashboard', 'summary'] });
      const prev = queryClient.getQueryData(['dashboard', 'summary']);
      queryClient.setQueryData(['dashboard', 'summary'], (old) => addToTotals(old, newLog));
      return { prev };
    },
    onError: (_, __, context) => { queryClient.setQueryData(['dashboard', 'summary'], context?.prev); },
    onSettled: () => { queryClient.invalidateQueries({ queryKey: ['dashboard', 'summary'] }); }
  });
  ```

- **Quantity slider range:** Default range 0–500g, step 5g. If user needs more: text input allows up to 5000g. Show serving calculation in real time.

- **`loggedAt` parameter (FR36):** Allows logging for past dates. Defaults to today if not provided. Used by Story 3.5 (historical logging). Validate: cannot log for future dates; max 1 year in the past (free plan sees 30 days, but can still log history).

- **Dependencies:** Story 1.4 (consumption_logs table, RLS), Story 2.6 (product search — user selects product before logging), Story 1.7 (user_goals exist after onboarding).

### Project Structure Notes

```
apps/api/src/consumption/
├── consumption.controller.ts   # POST /consumption, GET /consumption/preview
├── consumption.service.ts      # log(), getPreview()
└── consumption.repository.ts   # DB insertions + daily totals query

apps/mobile/app/(app)/consumption/
└── log.tsx                     # Product selection + quantity slider + preview

packages/shared/utils/
└── nutrition.ts                # + formatServings(), calculateSnapshot()
```

### References

- [Source: epics.md#story-31-log-consumption-from-library] — AC (FR30, FR33)
- [Source: architecture.md#6-consumption-tracking] — Consumption entry modes, UserGoals
- [Source: epics.md#ux-design-requirements] — UX-DR3, UX-DR11
- [Source: architecture.md#12-data-model] — consumption_logs schema, nutritional_snapshot

## Dev Agent Record

### Agent Model Used

_to be filled by dev agent_

### Debug Log References

### Completion Notes List

### File List
