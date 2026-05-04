# Story 11.2: Patient List & Attention Ranking

Status: ready-for-dev

## Story

As a nutritionist,
I want to see all my patients ranked by who needs the most attention,
So that I can prioritize my check-ins efficiently.

## Acceptance Criteria

1. **Given** the nutritionist opens the web dashboard, **When** the patient list loads, **Then** patients are ranked by days off-goal in the current week (most days off-goal = top of list) (FR59)
2. **Given** a patient has not logged any consumption in the last 3 days, **When** they appear in the list, **Then** they are flagged with a visual "needs attention" indicator and appear near the top of the ranking
3. **Given** the nutritionist has no patients with active consent, **When** they load the dashboard, **Then** they see an empty state with instructions to share invite links

## Tasks / Subtasks

- [ ] Task 1: Patient list API endpoint (AC: 1, 2, 3)
  - [ ] `GET /api/v1/nutritionist/patients` — returns ranked patient list
  - [ ] Query: join `patient_nutritionist_consents` + `consumption_logs` to calculate: `days_off_goal` (last 7 days where logged macros < 80% of goal), `last_logged_at`, `days_since_last_log`
  - [ ] Sort: `days_off_goal DESC`, then `days_since_last_log DESC`
  - [ ] Flag `needs_attention: true` when `days_since_last_log >= 3`
  - [ ] Requires `NutritionistGuard`

- [ ] Task 2: Ranking query (AC: 1, 2)
  ```sql
  -- Per patient: count days in last 7 where NO log exists OR calories < 80% of goal
  SELECT
    u.id, u.name, u.avatar_url,
    COUNT(*) FILTER (
      WHERE cl.id IS NULL OR cl.total_calories < (npg.calories * 0.8)
    ) AS days_off_goal,
    MAX(cl.logged_date) AS last_logged_at,
    CURRENT_DATE - MAX(cl.logged_date) AS days_since_last_log
  FROM patient_nutritionist_consents pnc
  JOIN users u ON u.id = pnc.patient_id
  LEFT JOIN nutritionist_patient_goals npg ON npg.patient_id = u.id AND npg.active = true
  LEFT JOIN consumption_logs cl ON cl.user_id = u.id AND cl.logged_date >= CURRENT_DATE - 7
  WHERE pnc.nutritionist_id = $nutritionistId AND pnc.revoked_at IS NULL
  GROUP BY u.id, u.name, u.avatar_url, npg.calories
  ORDER BY days_off_goal DESC, days_since_last_log DESC NULLS LAST
  ```

- [ ] Task 3: Web patient list UI (AC: 1, 2, 3)
  - [ ] `app/(dashboard)/patients/page.tsx` — server component, fetches list via `fetch` with session cookie
  - [ ] `PatientCard` component: avatar, name, `days_off_goal` badge, "needs attention" flag (amber warning icon)
  - [ ] Empty state: "No patients yet — share your invite link to get started"
  - [ ] Loading skeleton: 3 ghost cards

## Dev Notes

### Data Access Pattern (Web)

The web app fetches patient data via the NestJS API — NOT directly via Supabase client. This ensures:
1. `ConsentGuard` and `NutritionistGuard` are always enforced
2. Ciphertext handling is consistent (Story 10.4)

```typescript
// apps/web/src/lib/api.ts
export async function fetchPatients(accessToken: string) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/nutritionist/patients`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: 'no-store', // Real-time data
  });
  return res.json();
}
```

### Source Tree

- `apps/api/src/nutritionist/patients.controller.ts` — NEW (`GET /patients` endpoint)
- `apps/api/src/nutritionist/patients.service.ts` — NEW (ranking query)
- `apps/web/src/app/(dashboard)/patients/page.tsx` — NEW
- `apps/web/src/components/patients/PatientCard.tsx` — NEW
- `packages/shared/src/types/nutritionist.ts` — NEW (`PatientListItem`, `AttentionFlag`)

### References

- [Source: epics.md#Epic11-Story11.2] FR59
- [Source: stories/11-1-nextjs-web-app-scaffold.md] Web app structure, auth middleware
- [Source: stories/10-1-patient-consent-and-data-sharing.md] ConsentGuard, consent table

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

### Completion Notes List

### File List
