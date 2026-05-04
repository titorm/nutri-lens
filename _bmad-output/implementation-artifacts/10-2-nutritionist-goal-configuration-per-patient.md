# Story 10.2: Nutritionist Goal Configuration Per Patient

Status: ready-for-dev

## Story

As a nutritionist,
I want to configure personalized nutritional goals for each patient,
So that each patient receives targets tailored to their clinical needs.

## Acceptance Criteria

1. **Given** the nutritionist opens a patient profile in their dashboard, **When** they configure custom macros (calories, protein, carbs, fat; sodium and fiber optional), **Then** the patient's app reflects the nutritionist-defined goals (overriding self-configured goals) (FR55)
2. **Given** the patient opens their dashboard, **When** nutritionist-configured goals are active, **Then** they see a label: "Goals set by your nutritionist [Name]"
3. **Given** the nutritionist removes custom goals for a patient, **When** the patient next loads their dashboard, **Then** their self-configured goals are restored automatically
4. **Given** the nutritionist account is suspended (Story 9.2), **When** patient goals are loaded, **Then** the nutritionist-configured goals are no longer active and self-configured goals apply

## Tasks / Subtasks

- [ ] Task 1: `nutritionist_patient_goals` table (AC: 1, 3, 4)
  - [ ] Migration: `nutritionist_patient_goals(id uuid PK, nutritionist_id uuid FK users, patient_id uuid UNIQUE FK users, calories int, protein_g int, carbs_g int, fat_g int, sodium_mg int, fiber_g int, active boolean NOT NULL DEFAULT true, set_at timestamptz NOT NULL DEFAULT now())`
  - [ ] UNIQUE on `patient_id` — one nutritionist active per patient at a time

- [ ] Task 2: Nutritionist API endpoints (AC: 1, 3)
  - [ ] `PUT /api/v1/nutritionist/patients/:patientId/goals` — upsert nutritionist goals
  - [ ] `DELETE /api/v1/nutritionist/patients/:patientId/goals` — set `active = false`
  - [ ] Both endpoints require `NutritionistGuard` + `ConsentGuard`

- [ ] Task 3: Goal resolution in dashboard (AC: 1, 2, 3, 4)
  - [ ] Extend `GET /api/v1/dashboard/summary` (Story 3.4): join `nutritionist_patient_goals WHERE patient_id = userId AND active = true`
  - [ ] If nutritionist goals active: use them as goal targets, include `{ goalsSetBy: { nutritionistName, crnNumber } }` in response
  - [ ] If no active nutritionist goals: use `users.goals` (self-configured)

- [ ] Task 4: Mobile dashboard label (AC: 2, 3)
  - [ ] `DashboardSummary` type: add optional `goalsSetBy?: { nutritionistName: string }` field
  - [ ] Dashboard screen: show "Goals set by [Name]" subtitle when `goalsSetBy` is present
  - [ ] Tapping label opens "Manage Access" screen (Story 10.3)

## Dev Notes

### Goal Resolution Query (extends Story 3.4 CTE)

```sql
-- Add to dashboard summary CTE
WITH nutritionist_goals AS (
  SELECT calories, protein_g, carbs_g, fat_g, sodium_mg, fiber_g,
         u.name AS nutritionist_name, u.crn_number
  FROM nutritionist_patient_goals npg
  JOIN users u ON u.id = npg.nutritionist_id
  WHERE npg.patient_id = $userId AND npg.active = true
  LIMIT 1
),
effective_goals AS (
  SELECT COALESCE(ng.calories, up.calories) AS calories,
         COALESCE(ng.protein_g, up.protein_g) AS protein_g,
         -- ... other macros
         ng.nutritionist_name
  FROM user_profiles up
  LEFT JOIN nutritionist_goals ng ON true
  WHERE up.user_id = $userId
)
```

### UNIQUE Constraint Note

`nutritionist_patient_goals.patient_id` has a UNIQUE constraint — a patient can only have one active nutritionist goal set. The `PUT` endpoint uses `ON CONFLICT (patient_id) DO UPDATE`.

### Source Tree

- `apps/api/src/nutritionist/patient-goals.controller.ts` — NEW
- `apps/api/src/nutritionist/patient-goals.service.ts` — NEW
- `apps/api/src/dashboard/dashboard.service.ts` — UPDATE (join nutritionist goals)
- `packages/shared/src/types/dashboard.ts` — UPDATE (`goalsSetBy` field)
- `supabase/migrations/XXX_nutritionist_patient_goals.sql` — NEW

### References

- [Source: epics.md#Epic10-Story10.2] FR55
- [Source: stories/3-4-dashboard-summary.md] Dashboard CTE pattern, DashboardSummary type
- [Source: stories/10-1-patient-consent-and-data-sharing.md] ConsentGuard, consent record

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

### Completion Notes List

### File List
