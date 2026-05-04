# Story 11.3: Patient Adherence Indicators

Status: ready-for-dev

## Story

As a nutritionist,
I want to see an adherence indicator for each patient,
So that I can understand their consistency with logging.

## Acceptance Criteria

1. **Given** the nutritionist views a patient profile, **When** the adherence indicator is rendered, **Then** it shows: days logged / total days since consent, as a percentage and a sparkline (FR60)
2. **Given** the patient has zero logged days, **When** the indicator renders, **Then** it shows 0% with an appropriate empty state (not an error)
3. **Given** the patient has been active for less than 7 days, **When** the sparkline renders, **Then** it shows only the days available (no zero-padding beyond consent date)

## Tasks / Subtasks

- [ ] Task 1: Adherence API endpoint (AC: 1, 2, 3)
  - [ ] `GET /api/v1/nutritionist/patients/:patientId/adherence` — returns `{ adherencePercent, daysLogged, totalDays, sparklineData: { date, hasLog }[] }`
  - [ ] Query: count distinct `logged_date` in `consumption_logs` since `consent.granted_at`; divide by `CURRENT_DATE - consent.granted_at`
  - [ ] Sparkline: last 30 days (or since consent if < 30 days), one boolean per day
  - [ ] Requires `NutritionistGuard` + `ConsentGuard`

- [ ] Task 2: Adherence SQL query (AC: 1, 3)
  ```sql
  WITH date_series AS (
    SELECT generate_series(
      GREATEST(pnc.granted_at::date, CURRENT_DATE - 29),
      CURRENT_DATE,
      '1 day'::interval
    )::date AS day
    FROM patient_nutritionist_consents pnc
    WHERE pnc.patient_id = $patientId AND pnc.nutritionist_id = $nutritionistId
  ),
  logged_days AS (
    SELECT DISTINCT logged_date FROM consumption_logs WHERE user_id = $patientId
  )
  SELECT
    ds.day,
    (ld.logged_date IS NOT NULL) AS has_log
  FROM date_series ds
  LEFT JOIN logged_days ld ON ld.logged_date = ds.day
  ORDER BY ds.day
  ```

- [ ] Task 3: Web adherence component (AC: 1, 2, 3)
  - [ ] `AdherenceIndicator` component: circular progress ring (percentage) + sparkline chart (30 dots, green/grey)
  - [ ] Use lightweight SVG sparkline — no heavy chart library needed for this component
  - [ ] Empty state: greyed-out ring with "No logs yet"
  - [ ] Render inside `PatientCard` (Story 11.2) and patient detail page

## Dev Notes

### Sparkline SVG (no external library)

```tsx
// apps/web/src/components/patients/AdherenceSparkline.tsx
export function AdherenceSparkline({ data }: { data: { date: string; hasLog: boolean }[] }) {
  return (
    <svg width={data.length * 6} height={16}>
      {data.map((day, i) => (
        <rect
          key={day.date}
          x={i * 6}
          y={day.hasLog ? 0 : 8}
          width={4}
          height={day.hasLog ? 16 : 8}
          fill={day.hasLog ? '#4ADE80' : '#374151'}
          rx={1}
        />
      ))}
    </svg>
  );
}
```

### Adherence Percent Calculation

```
adherencePercent = (daysLogged / totalDays) * 100
totalDays = CURRENT_DATE - consent.granted_at (in days, minimum 1)
```

### Source Tree

- `apps/api/src/nutritionist/adherence.controller.ts` — NEW
- `apps/api/src/nutritionist/adherence.service.ts` — NEW
- `apps/web/src/components/patients/AdherenceIndicator.tsx` — NEW
- `apps/web/src/components/patients/AdherenceSparkline.tsx` — NEW
- `packages/shared/src/types/nutritionist.ts` — UPDATE (`AdherenceData` type)

### References

- [Source: epics.md#Epic11-Story11.3] FR60
- [Source: stories/11-2-patient-list-and-attention-ranking.md] PatientCard, data fetch pattern
- [Source: stories/10-1-patient-consent-and-data-sharing.md] ConsentGuard, granted_at timestamp

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

### Completion Notes List

### File List
