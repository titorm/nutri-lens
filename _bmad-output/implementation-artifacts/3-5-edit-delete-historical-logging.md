# Story 3.5: Edit, Delete & Historical Logging

Status: ready-for-dev

## Story

As a user,
I want to edit or delete today's logs and add entries for past dates,
so that I can correct mistakes and maintain accurate history.

## Acceptance Criteria

1. Given the user views today's log, when they long-press a log entry, then edit and delete options appear.
2. Given the user selects a past date from the calendar, when they add a log entry, then it is saved with the correct date and reflected in analytics for that day (FR36).
3. Given the user on the free plan views history, when they navigate beyond 30 days, then they see a paywall prompt to upgrade to the paid plan (FR41).

## Tasks / Subtasks

- [ ] Implement `PATCH /api/v1/consumption/:id` (AC: 1)
  - [ ] DTO: `UpdateConsumptionDto` — `{ quantityG?: number }` (only quantity is editable — product/food cannot change)
  - [ ] `ConsumptionService.update(userId, logId, dto)`:
    1. Verify `consumption_logs.user_id = userId` (ownership check)
    2. Re-fetch product's current nutritional_table
    3. Recalculate `nutritional_snapshot` with new `quantity_g`
    4. UPDATE the row
  - [ ] RLS already enforces user ownership — but double-check in service layer
- [ ] Implement `DELETE /api/v1/consumption/:id` (AC: 1)
  - [ ] `ConsumptionService.delete(userId, logId)` — DELETE where `id = $1 AND user_id = $2`
  - [ ] Returns 204 No Content on success, 404 if not found
  - [ ] Mobile: optimistic delete — remove from local cache immediately, restore on error
- [ ] Implement `GET /api/v1/consumption?date=YYYY-MM-DD` (AC: 2)
  - [ ] Returns all logs for given date (defaults to today)
  - [ ] Used by: log list screen + historical day view
  - [ ] Apply free plan check: if requested date > 30 days ago AND `user_profiles.plan = 'free'` → return `{ restricted: true, upgradeRequired: true }`
- [ ] Mobile log list screen (AC: 1, 2)
  - [ ] `apps/mobile/app/(app)/consumption/history.tsx` — scrollable list of today's logs
  - [ ] Long-press: show action sheet with "Edit quantity" and "Delete" options
  - [ ] Edit: open bottom sheet with quantity slider pre-filled with current value
  - [ ] Delete: confirmation dialog "Delete this entry?" → on confirm, optimistic delete
- [ ] Mobile calendar / date picker (AC: 2)
  - [ ] `apps/mobile/app/(app)/consumption/calendar.tsx` — calendar view to navigate dates
  - [ ] Use `react-native-calendars` package
  - [ ] Days with logs: show dot indicator
  - [ ] Tap a date → navigate to `history.tsx?date=YYYY-MM-DD`
  - [ ] "Log for this date" button on historical date view → opens log flow with `loggedAt` pre-set
- [ ] Implement free plan paywall (AC: 3)
  - [ ] `apps/mobile/components/features/PaywallPrompt.tsx` — reusable component
  - [ ] Shows when `restricted: true` returned from API
  - [ ] Message: "Your history beyond 30 days is available on the paid plan. Upgrade to see everything."
  - [ ] CTA: "Upgrade now" → navigate to subscription screen (Epic 5)
  - [ ] "Maybe later" → dismiss

## Dev Notes

- **PATCH only allows quantity change:** The product/food associated with a log cannot be changed. If the user wants a different product, they should delete the entry and re-log. This keeps the data model simple.

- **Recalculate snapshot on PATCH:** When `quantity_g` changes, the `nutritional_snapshot` must be recalculated:
  ```typescript
  // Same formula as Story 3.1
  const factor = newQuantityG / originalServingSizeG;
  // But get original serving_size_g from the snapshot itself (not re-fetch product)
  const servingSizeG = currentLog.nutritional_snapshot.serving_size_g;
  ```
  Use `nutritional_snapshot.serving_size_g` stored at log time — do NOT re-fetch the product (its serving size might have changed).

- **Free plan date restriction (FR41):** Applied at the API level (not just UI). The API must return `restricted: true` for free plan users requesting data older than 30 days. Free plan users CAN still log for past dates (FR36) — they just can't VIEW history beyond 30 days. Logging and viewing history are separate permissions.

- **Optimistic delete pattern:**
  ```typescript
  const deleteMutation = useMutation({
    mutationFn: deleteLog,
    onMutate: async (logId) => {
      await queryClient.cancelQueries({ queryKey: ['consumption', date] });
      const prev = queryClient.getQueryData(['consumption', date]);
      queryClient.setQueryData(['consumption', date], (old) => old.filter(log => log.id !== logId));
      return { prev };
    },
    onError: (_, __, ctx) => { queryClient.setQueryData(['consumption', date], ctx?.prev); toast.error('Failed to delete'); },
    onSettled: () => { queryClient.invalidateQueries({ queryKey: ['dashboard', 'summary'] }); }
  });
  ```

- **`react-native-calendars` package:** Use this for the calendar view. It's a popular package with good Expo compatibility. Mark dates with logs using the `markedDates` prop.

- **Log list for today vs historical:** The same `history.tsx` screen works for both. When `date = today`, show "Edit/Delete" actions. For past dates, only show "Add entry for this date" (re-logging for past dates is allowed — editing past entries is allowed too, same PATCH endpoint with any date).

- **Dependencies:** Story 3.1 (consumption log endpoint), Story 3.4 (dashboard invalidation after delete), Story 5.2 (subscription screen — referenced by paywall CTA, stub navigation for now).

### Project Structure Notes

```
apps/api/src/consumption/
├── consumption.controller.ts   # PATCH /:id, DELETE /:id, GET ?date=...
└── consumption.service.ts      # update(), delete(), getByDate() with plan check

apps/mobile/
├── app/(app)/consumption/
│   ├── history.tsx             # Log list with long-press actions
│   └── calendar.tsx            # Date picker + dot markers
└── components/features/
    └── PaywallPrompt.tsx       # Reusable paywall component
```

### References

- [Source: epics.md#story-35-edit-delete-historical-logging] — AC (FR35, FR36, FR41)
- [Source: architecture.md#6-consumption-tracking] — Consumption modes
- [Source: architecture.md#7-freemium-model] — Free plan: 30-day history limit

## Dev Agent Record

### Agent Model Used

_to be filled by dev agent_

### Debug Log References

### Completion Notes List

### File List
