# Story 10.1: Patient Consent & Data Sharing

Status: ready-for-dev

## Story

As a patient,
I want to explicitly consent to share my consumption data with a specific nutritionist,
So that I stay in full control of who can access my health information.

## Acceptance Criteria

1. **Given** a nutritionist shares an invite link with a patient, **When** the patient opens it in the app, **Then** they see a clear consent screen explaining exactly what data will be shared and for how long (FR56)
2. **Given** the patient grants consent, **When** the nutritionist next logs in, **Then** they can see the patient's consumption data on their dashboard
3. **Given** the patient has not granted consent, **When** the nutritionist attempts to access their data, **Then** they receive no data and a `{ status: 'awaiting_consent' }` response
4. **Given** the consent screen is shown, **When** the patient reads it, **Then** it explicitly lists: consumption logs, nutritional goals, and states that data is encrypted and the nutritionist sees only their data

## Tasks / Subtasks

- [ ] Task 1: Invite link generation (AC: 1)
  - [ ] `POST /api/v1/nutritionist/invite` — generates a signed invite token (JWT, 7-day expiry) for a patient email
  - [ ] Invite deep link: `nutrilens://consent?token={jwt}`
  - [ ] `GET /api/v1/consent/preview?token={jwt}` — decodes token, returns `{ nutritionistName, nutritionistCrn, dataScope, expiresAt }`

- [ ] Task 2: Consent record and table (AC: 2, 3)
  - [ ] Migration: `patient_nutritionist_consents(id uuid PK, patient_id uuid FK users, nutritionist_id uuid FK users, granted_at timestamptz, revoked_at timestamptz, token_used text UNIQUE, created_at timestamptz)`
  - [ ] `POST /api/v1/consent/grant` — requires valid invite token; creates consent record
  - [ ] RLS: nutritionists can SELECT where `nutritionist_id = auth.uid() AND revoked_at IS NULL`

- [ ] Task 3: Data access guard for nutritionists (AC: 2, 3)
  - [ ] `ConsentGuard`: checks `patient_nutritionist_consents` before allowing nutritionist to access patient data
  - [ ] If no active consent: return `{ status: 'awaiting_consent', patientEmail }` (200, not 403 — nutritionist knows patient exists)
  - [ ] Apply to all `GET /patients/:patientId/*` endpoints

- [ ] Task 4: Mobile consent screen (AC: 1, 4)
  - [ ] `ConsentScreen` — deep link handler for `nutrilens://consent?token=...`
  - [ ] Display: nutritionist name + CRN, data types shared, duration, E2EE notice
  - [ ] Two CTAs: "Grant Access" and "Decline" (both record the decision)
  - [ ] On grant: call `POST /consent/grant`, show success confirmation

## Dev Notes

### Invite Token

```typescript
// JWT payload: { nutritionistId, patientEmail, exp: 7 days }
const token = this.jwtService.sign(
  { nutritionistId, patientEmail },
  { expiresIn: '7d' },
);
const deepLink = `nutrilens://consent?token=${token}`;
```

### Consent Table RLS

```sql
-- Nutritionist sees patients who consented to them
CREATE POLICY "Nutritionist reads consents"
  ON patient_nutritionist_consents FOR SELECT
  USING (nutritionist_id = auth.uid() AND revoked_at IS NULL);

-- Patient reads and manages their own consents
CREATE POLICY "Patient manages own consents"
  ON patient_nutritionist_consents FOR ALL
  USING (patient_id = auth.uid());
```

### Deep Link Handling (Mobile)

```typescript
// app/(app)/consent.tsx — Expo Router dynamic route
export default function ConsentScreen() {
  const { token } = useLocalSearchParams<{ token: string }>();
  const { data: preview } = useQuery({
    queryKey: ['consent-preview', token],
    queryFn: () => api.get(`/consent/preview?token=${token}`),
  });
  // Render consent details + grant/decline CTAs
}
```

### Source Tree

- `apps/api/src/nutritionist/consent.controller.ts` — NEW
- `apps/api/src/nutritionist/consent.service.ts` — NEW
- `apps/api/src/common/guards/consent.guard.ts` — NEW
- `apps/mobile/src/app/(app)/consent.tsx` — NEW (Expo Router deep link handler)
- `supabase/migrations/XXX_patient_nutritionist_consents.sql` — NEW

### References

- [Source: epics.md#Epic10-Story10.1] FR56
- [Source: stories/9-1-nutritionist-account-creation-cfn-validation.md] NutritionistGuard, role model
- [Source: stories/1-8-lgpd-consent-privacy.md] Consent pattern, LGPD Art. 7

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

### Completion Notes List

### File List
