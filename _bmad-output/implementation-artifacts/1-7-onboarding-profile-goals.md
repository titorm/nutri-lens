# Story 1.7: Onboarding — Profile & Goals Setup

Status: ready-for-dev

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

- [ ] Create onboarding screen group `apps/mobile/app/(app)/onboarding/` (AC: 1, 4)
  - [ ] `_layout.tsx` — Stack navigator with progress indicator (step 1/4 → 4/4)
  - [ ] `consent.tsx` — health data consent screen (full implementation in Story 1.8; stub here that just advances)
  - [ ] `profile.tsx` — weight (kg), height (cm), biological sex (M/F picker), birth year, objective selector
  - [ ] `goals.tsx` — displays auto-suggested goals with editable inputs per macro
  - [ ] `entry-path.tsx` — two CTAs: "I have a receipt (NFC-e)" and "I want to log directly"
- [ ] Implement auto-goal calculation (AC: 2)
  - [ ] `apps/mobile/lib/nutrition/calculate-goals.ts` — pure function, no side effects:
    ```typescript
    function calculateGoals(profile: { weightKg: number; heightCm: number; biologicalSex: 'M' | 'F'; ageYears: number; objective: Objective }): UserGoals
    ```
  - [ ] Use Mifflin-St Jeor for BMR: male = `10×w + 6.25×h - 5×a + 5`; female = `10×w + 6.25×h - 5×a - 161`
  - [ ] Multiply by activity factor 1.55 (moderate activity) as default
  - [ ] Protein: 1.8g/kg for muscle gain, 1.6g/kg for maintenance/loss
  - [ ] Fat: 1.0g/kg
  - [ ] Carbs: remaining after protein + fat calories
- [ ] Implement NestJS profile initialization endpoint (AC: 1, 5)
  - [ ] `POST /api/v1/users/profile` — creates `user_profiles` row + `user_goals` row
  - [ ] DTO: `{ weightKg, heightCm, biologicalSex, birthYear, objective, goals: { dailyCalories, dailyProteinG, dailyCarbsG, dailyFatG } }`
  - [ ] Service: inserts into `user_profiles` + `user_goals` (active_from = today)
  - [ ] If `currentYear - birthYear < 18`: set `is_minor = true` on `user_profiles` — disables recommendations module server-side
- [ ] Implement objective selector (AC: 2)
  - [ ] Objectives: `'lose_weight' | 'maintain' | 'gain_muscle' | 'athletic_performance'`
  - [ ] Add to `packages/shared/constants/nutrition.ts`
- [ ] Implement editable goals screen (AC: 3)
  - [ ] Pre-fill inputs with calculated values
  - [ ] `TextInput` per macro (calories, protein, carbs, fat)
  - [ ] Sodium and fiber: hidden by default, expandable "Add optional macros" section
  - [ ] Validate: all required macros must be > 0
- [ ] On onboarding complete: navigate to `/(app)/` (dashboard) (AC: 4)
  - [ ] Mark onboarding complete on `user_profiles` (add `onboarding_completed_at timestamptz` column to migration)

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

_to be filled by dev agent_

### Debug Log References

### Completion Notes List

### File List
