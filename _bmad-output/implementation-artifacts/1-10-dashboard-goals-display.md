# Story 1.10: Dashboard Goals Display Configuration

Status: ready-for-dev

## Story

As a user,
I want to choose which macros appear on my dashboard,
so that I can focus on what matters most to me (e.g., carbohydrates only, for diabetics).

## Acceptance Criteria

1. Given the user is in profile settings, when they configure visible macros, then they can select one or more of: calories, protein, carbs, fat, sodium (optional), fiber (optional).
2. Given the user selects "simple mode" (single macro visible), when they view the dashboard, then only the selected macro is shown as the primary progress indicator.
3. Given the user has configured visible macros, when the widget is updated, then the widget also reflects the user's configured macro visibility preferences.

## Tasks / Subtasks

- [ ] Add `macro_visibility` column to `user_profiles` migration (AC: 1)
  - [ ] `macro_visibility jsonb DEFAULT '{"calories":true,"protein":true,"carbs":true,"fat":true,"sodium":false,"fiber":false}'`
  - [ ] Migration: `ALTER TABLE user_profiles ADD COLUMN macro_visibility jsonb NOT NULL DEFAULT ...`
- [ ] Create macro visibility settings screen (AC: 1, 2)
  - [ ] `apps/mobile/app/(app)/settings/macro-display.tsx`
  - [ ] Toggle switches for: Calories, Protein, Carbs, Fat, Sodium (optional), Fiber (optional)
  - [ ] "Simple mode" section: radio button to select a single macro — disables all others
  - [ ] Validation: at least one macro must be enabled
  - [ ] Save button: `PATCH /api/v1/users/profile` with `{ macroVisibility: MacroVisibility }`
- [ ] Update `MacroVisibility` type in `packages/shared/types/user.ts` (AC: 1)
  ```typescript
  export interface MacroVisibility {
    calories: boolean;
    protein: boolean;
    carbs: boolean;
    fat: boolean;
    sodium: boolean;
    fiber: boolean;
  }
  ```
- [ ] Integrate macro visibility into dashboard (AC: 2)
  - [ ] `apps/mobile/app/(app)/dashboard/index.tsx` — read `macroVisibility` from user profile
  - [ ] Render only enabled macros as progress bars
  - [ ] Simple mode: single macro fills entire progress area prominently
  - [ ] Fetch user profile via React Query (cached, offline-capable)
- [ ] Implement `PATCH /api/v1/users/profile` endpoint (AC: 1)
  - [ ] DTO: `UpdateProfileDto` with optional `macroVisibility?: MacroVisibility`
  - [ ] Service: `UPDATE user_profiles SET macro_visibility = $1 WHERE id = auth.uid()`
  - [ ] Also handles other profile updates (weight, height) — not just macro visibility
- [ ] Prepare for widget integration (AC: 3)
  - [ ] Widget is implemented in Epic 8 (V1.5) — `macro_visibility` is the data contract
  - [ ] Ensure `GET /api/v1/users/profile` returns `macroVisibility` in response
  - [ ] Document: widget reads `macro_visibility` from the same user profile endpoint

## Dev Notes

- **`MacroVisibility` default:** All 4 primary macros (calories, protein, carbs, fat) enabled by default. Sodium and fiber are optional/disabled by default. Matches `user_goals` where sodium/fiber are optional fields.
- **Simple mode implementation:** Simple mode is just `MacroVisibility` with only 1 macro set to `true`. No separate "mode" flag needed — the dashboard reads the visibility config and renders accordingly. "Simple mode" is a UI concept, not a backend concept.
- **Dashboard placeholder:** In this story, create the dashboard route stub `apps/mobile/app/(app)/dashboard/index.tsx` (or `app/(app)/index.tsx`) that:
  - Shows macro progress bars based on `macroVisibility`
  - Fetches via `GET /api/v1/dashboard/summary` (implemented in Story 3.4)
  - For now, shows empty/zero progress bars with correct structure
- **Optimistic UI (UX-DR11):** When the user toggles a macro in settings, update the UI immediately before the `PATCH` completes. If the request fails, revert.
- **React Query caching:** User profile cached with key `['user', 'profile']`. Invalidated after `PATCH` succeeds.
- **Widget data contract (AC3):** The home screen widget (Epic 8) will read `macro_visibility` from the user profile to know which macros to display. By storing it on the profile, both app and widget automatically stay in sync.
- **Dependency on Story 1.4:** `user_profiles` table must exist. Dependency on Story 1.7: `user_profiles` row must be created during onboarding.

### Simple mode UX example

```
Standard mode (3 macros visible):
┌─────────────────────────────┐
│ Calorias     1200/2000 kcal │ ████████░░░░
│ Proteínas     80/140g       │ ██████░░░░░░
│ Carboidratos 180/250g       │ ███████░░░░░
└─────────────────────────────┘

Simple mode (carbs only — for diabetics):
┌─────────────────────────────┐
│                             │
│ CARBOIDRATOS                │
│      180 / 250g             │
│  ████████████░░░░░░░░░░░   │
│         72%                 │
└─────────────────────────────┘
```

### Project Structure Notes

```
apps/mobile/app/(app)/
├── index.tsx              # Dashboard (or dashboard/index.tsx)
└── settings/
    └── macro-display.tsx  # Macro visibility configuration

apps/api/src/users/
├── users.controller.ts    # + PATCH /api/v1/users/profile
└── users.service.ts       # + updateMacroVisibility()

packages/shared/types/
└── user.ts                # + MacroVisibility interface

supabase/migrations/
└── 004_macro_visibility.sql  # ALTER TABLE user_profiles ADD COLUMN macro_visibility jsonb
```

### References

- [Source: epics.md#story-110-dashboard-goals-display-configuration] — Acceptance criteria (FR11)
- [Source: epics.md#ux-design-requirements] — UX-DR6: simple mode (single macro for diabetic patients)
- [Source: epics.md#ux-design-requirements] — UX-DR9: widget reflects macro visibility
- [Source: architecture.md#6-consumption-tracking] — UserGoals: sodium/fiber optional
- [Source: epics.md#story-34-dashboard-summary] — Dashboard uses macro_visibility (implemented in Epic 3)

## Dev Agent Record

### Agent Model Used

_to be filled by dev agent_

### Debug Log References

### Completion Notes List

### File List
