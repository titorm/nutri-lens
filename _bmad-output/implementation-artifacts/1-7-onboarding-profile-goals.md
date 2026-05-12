# Story 1.7: Onboarding — Profile & Goals Setup

Status: done

## Story

As a new user,
I want to complete onboarding in under 2 minutes by setting my health profile and nutritional goals,
so that I can start using the app with personalized targets immediately.

## Acceptance Criteria

1. Given the user completes sign-up, when they reach the onboarding flow, then it presents: (1) health data consent, (2) profile (weight, height, sex, objective), (3) goals (auto-suggested), (4) entry path selection — in that exact order.
2. Given the user enters their weight, height, sex, and selects an objective, when they proceed to goals step, then the app auto-suggests daily targets (calories, protein, carbs, fat) based on the profile.
3. Given the auto-suggested goals are displayed, when the user wants to adjust them, then they can edit each macro value manually before confirming.
4. Given the user completes onboarding, when the total time from sign-up to first dashboard view is measured, then it must be achievable in under 2 minutes.
5. Given the user is under 18 (birth_year collected during onboarding), when they complete onboarding, then the suggestions/recommendations module is disabled server-side, but logging and tracking remain fully available.

## Tasks / Subtasks

- [x] Create onboarding screen group `apps/mobile/app/(app)/onboarding/` (AC: 1, 4)
  - [x] `_layout.tsx` — Stack navigator with progress indicator (step 1/4 → 4/4)
  - [x] `consent.tsx` — health data consent screen (full implementation in Story 1.8; stub here that just advances)
  - [x] `profile.tsx` — weight (kg), height (cm), biological sex (M/F picker), birth year, objective selector
  - [x] `goals.tsx` — displays auto-suggested goals with editable inputs per macro
  - [x] `entry-path.tsx` — two CTAs: "I have a receipt (NFC-e)" and "I want to log directly"
- [x] Implement auto-goal calculation (AC: 2)
  - [x] `apps/mobile/lib/nutrition/calculate-goals.ts` — pure function, no side effects:
    ```typescript
    function calculateGoals(profile: { weightKg: number; heightCm: number; biologicalSex: 'M' | 'F'; ageYears: number; objective: Objective }): UserGoals
    ```
  - [x] Use Mifflin-St Jeor for BMR: male = `10×w + 6.25×h - 5×a + 5`; female = `10×w + 6.25×h - 5×a - 161`
  - [x] Multiply by activity factor 1.55 (moderate activity) as default
  - [x] Protein: 1.8g/kg for muscle gain, 1.6g/kg for maintenance/loss
  - [x] Fat: 1.0g/kg
  - [x] Carbs: remaining after protein + fat calories
- [x] Implement NestJS profile initialization endpoint (AC: 1, 5)
  - [x] `POST /api/v1/users/profile` — creates `user_profiles` row + `user_goals` row
  - [x] DTO: `{ weightKg, heightCm, biologicalSex, birthYear, objective, goals: { dailyCalories, dailyProteinG, dailyCarbsG, dailyFatG } }`
  - [x] Service: inserts into `user_profiles` + `user_goals` (active_from = today)
  - [x] If `currentYear - birthYear < 18`: set `is_minor = true` on `user_profiles` — disables recommendations module server-side
- [x] Implement objective selector (AC: 2)
  - [x] Objectives: `'lose_weight' | 'maintain' | 'gain_muscle' | 'athletic_performance'`
  - [x] Add to `packages/shared/constants/nutrition.ts`
- [x] Implement editable goals screen (AC: 3)
  - [x] Pre-fill inputs with calculated values
  - [x] `TextInput` per macro (calories, protein, carbs, fat)
  - [x] Sodium and fiber: hidden by default, expandable "Add optional macros" section
  - [x] Validate: all required macros must be > 0
- [x] On onboarding complete: navigate to `/(app)/` (dashboard) (AC: 4)
  - [x] Mark onboarding complete on `user_profiles` (add `onboarding_completed_at timestamptz` column to migration)

## Dev Notes

- **Onboarding guard:** In `apps/mobile/app/(app)/_layout.tsx`, check if `user_profiles.onboarding_completed_at IS NULL` after login — if so, redirect to `/(app)/onboarding/consent`. Only skip onboarding if profile row exists AND `onboarding_completed_at` is set.
- **Objective → profile dependency:** Birth year is collected as a full year (e.g., 2010), not a date, for simplicity. Age calculation: `currentYear - birthYear` (approximate, sufficient for minor check).
- **Minor restriction (FR12, FR77):** Server-side enforcement only. The mobile app should not show/hide features based on age — the API enforces it. When the recommendations endpoint is called for a minor, it returns `{ restricted: true }`.
- **`calculate-goals.ts` is client-side only** — pure function that runs in the app for instant feedback. The server receives the final goal values (which the user may have edited), NOT the profile — server just stores what the user confirmed.
- **UX-DR2:** Under 2 minutes total. Keep each step minimal: consent (1 screen), profile (1 screen, 4 fields), goals (1 screen, 4 editable values), entry path (1 screen, 2 buttons). No multi-sub-step flows.
- **Dark Glassmorphism:** Each onboarding screen uses a full-screen dark background with `BlurCard` for form inputs. Progress indicator at top (step dots or "Step 2 of 4" text).
- **`entry-path.tsx` navigation:**
  - "I have a receipt (NFC-e)" → navigate to `/(app)/scan/nfce` (Epic 2)
  - "I want to log directly" → navigate to `/(app)/` (dashboard)
  - Both paths complete onboarding — the `entry-path` screen is the final step.
- **Dependency:** Story 1.6 (auth) must be complete. Story 1.8 (LGPD consent) implements the consent screen fully — for now, a stub that presents the concept and advances.

### Schema addition needed

Add to `001_initial_schema.sql` (or new migration `002_onboarding.sql`):
```sql
ALTER TABLE user_profiles ADD COLUMN onboarding_completed_at timestamptz;
ALTER TABLE user_profiles ADD COLUMN is_minor boolean DEFAULT false;
ALTER TABLE user_profiles ADD COLUMN objective text CHECK (objective IN ('lose_weight', 'maintain', 'gain_muscle', 'athletic_performance'));
```

### Project Structure Notes

```
apps/mobile/app/(app)/onboarding/
├── _layout.tsx        # Stack with progress indicator
├── consent.tsx        # Step 1: health data consent (stub → Story 1.8)
├── profile.tsx        # Step 2: weight, height, sex, birth year, objective
├── goals.tsx          # Step 3: auto-suggested + editable goals
└── entry-path.tsx     # Step 4: NFC-e or direct log CTA

apps/mobile/lib/nutrition/
└── calculate-goals.ts # Pure function: profile → UserGoals

apps/api/src/users/    # New module (not in scaffold — add in this story)
├── users.module.ts
├── users.controller.ts   # POST /api/v1/users/profile
├── users.service.ts
└── users.repository.ts
```

### References

- [Source: architecture.md#6-consumption-tracking] — UserGoals interface
- [Source: epics.md#story-17-onboarding-profile-goals-setup] — Acceptance criteria (FR8, FR9, FR10, FR12, FR77)
- [Source: epics.md#ux-design-requirements] — UX-DR2: onboarding under 2 minutes
- [Source: architecture.md#12-data-model] — user_profiles, user_goals tables

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

- Auth test suite (auth.controller.spec.ts) failures are pre-existing and unrelated to this story (SUPABASE_URL env var issue in AuthGuard constructor, identified in S491)

### Completion Notes List

- Implemented full onboarding flow: consent stub → profile form → auto-suggested goals → entry-path
- `calculateGoals` uses Mifflin-St Jeor BMR × 1.55 activity factor; 1.8g/kg protein for gain_muscle/athletic_performance, 1.6g/kg otherwise; 1.0g/kg fat; carbs from remaining calories
- API endpoint `POST /api/v1/users/profile` creates user_profiles + user_goals rows atomically; sets `is_minor=true` and `onboarding_completed_at` server-side
- Onboarding guard in `(app)/_layout.tsx` queries `user_profiles.onboarding_completed_at` on session load; redirects to consent if null or row missing
- 58 mobile tests passing, 14 API users tests passing

### File List

- apps/mobile/app/(app)/_layout.tsx
- apps/mobile/app/(app)/onboarding/_layout.tsx
- apps/mobile/app/(app)/onboarding/index.tsx
- apps/mobile/app/(app)/onboarding/consent.tsx
- apps/mobile/app/(app)/onboarding/profile.tsx
- apps/mobile/app/(app)/onboarding/goals.tsx
- apps/mobile/app/(app)/onboarding/entry-path.tsx
- apps/mobile/lib/nutrition/calculate-goals.ts
- apps/mobile/lib/nutrition/__tests__/calculate-goals.test.ts
- apps/mobile/__tests__/app/app-layout.test.tsx
- apps/api/src/users/users.module.ts
- apps/api/src/users/users.controller.ts
- apps/api/src/users/users.service.ts
- apps/api/src/users/users.controller.spec.ts
- apps/api/src/users/users.service.spec.ts
- apps/api/src/users/dto/create-profile.dto.ts
- apps/api/src/app.module.ts
- packages/shared/src/constants/nutrition.ts
- packages/shared/src/constants/index.ts
- packages/shared/src/types/database.types.ts
- supabase/migrations/002_onboarding.sql
