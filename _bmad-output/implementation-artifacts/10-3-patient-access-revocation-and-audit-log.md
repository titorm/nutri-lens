# Story 10.3: Patient Access Revocation & Audit Log

Status: ready-for-dev

## Story

As a patient,
I want to revoke a nutritionist's access to my data at any time and see a log of when they accessed it,
So that I maintain full sovereignty over my health information.

## Acceptance Criteria

1. **Given** the patient navigates to Settings → "Manage Access", **When** they revoke a nutritionist's access, **Then** the revocation takes immediate effect — nutritionist's next request returns no data (FR57)
2. **Given** the patient views the access log, **When** they open the audit screen, **Then** they see a timestamped list of all accesses by the nutritionist: date, action, data scope (FR58)
3. **Given** an access log entry exists, **When** the patient or any admin queries the log, **Then** log entries are immutable — cannot be modified or deleted (NFR-S8)
4. **Given** a nutritionist accesses patient data (any GET on patient endpoints), **When** the request is processed, **Then** an audit entry is written automatically

## Tasks / Subtasks

- [ ] Task 1: Revocation endpoint (AC: 1)
  - [ ] `DELETE /api/v1/consent/:nutritionistId` — sets `revoked_at = NOW()` on `patient_nutritionist_consents`
  - [ ] Also sets `nutritionist_patient_goals.active = false` for that nutritionist-patient pair
  - [ ] Patient-only endpoint: `AuthGuard` + check `patient_id = auth.uid()`
  - [ ] Immediate effect: `ConsentGuard` queries `revoked_at IS NULL` — revoked consent blocks access on next request

- [ ] Task 2: `nutritionist_access_logs` table (AC: 3, 4)
  - [ ] Migration: `nutritionist_access_logs(id uuid PK DEFAULT gen_random_uuid(), nutritionist_id uuid NOT NULL, patient_id uuid NOT NULL, accessed_at timestamptz NOT NULL DEFAULT now(), action text NOT NULL, data_scope text[] NOT NULL)`
  - [ ] NO foreign key `ON DELETE CASCADE` — rows must survive user deletion (immutability)
  - [ ] RLS: `SELECT` allowed for `patient_id = auth.uid()` only; `INSERT` by service role only; NO UPDATE or DELETE policy

- [ ] Task 3: Audit interceptor (AC: 4)
  - [ ] `AuditInterceptor` — NestJS `NestInterceptor` that fires after response for nutritionist→patient data requests
  - [ ] Detect nutritionist data access: check `request.user.role === 'nutritionist'` AND route contains `:patientId`
  - [ ] Write to `nutritionist_access_logs` via service role (bypasses RLS)
  - [ ] `data_scope`: derive from controller decorator or route metadata (e.g., `['consumption_logs']`)

- [ ] Task 4: Mobile audit screen (AC: 2)
  - [ ] `AccessLogScreen` — Settings → "Manage Access" → tap nutritionist → "View Access Log"
  - [ ] `GET /api/v1/consent/audit?nutritionistId={id}` — paginated, most recent first
  - [ ] Each row: date, action label (e.g., "Viewed your consumption log"), data scope tags

## Dev Notes

### Immutability via RLS

```sql
-- nutritionist_access_logs — immutable by design
ALTER TABLE nutritionist_access_logs ENABLE ROW LEVEL SECURITY;

-- Patient reads own audit log
CREATE POLICY "Patient reads own audit"
  ON nutritionist_access_logs FOR SELECT
  USING (patient_id = auth.uid());

-- NO UPDATE policy
-- NO DELETE policy
-- INSERT only via service role (bypasses RLS)
```

### Audit Interceptor

```typescript
// apps/api/src/common/interceptors/audit.interceptor.ts
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      tap(() => {
        const req = context.switchToHttp().getRequest();
        const user = req.user;
        if (user?.role !== 'nutritionist') return;

        const patientId = req.params?.patientId;
        if (!patientId) return;

        // Fire and forget — do not await
        this.auditService.log({
          nutritionistId: user.id,
          patientId,
          action: `${req.method} ${req.route?.path}`,
          dataScope: Reflect.getMetadata('data_scope', context.getHandler()) ?? ['unknown'],
        });
      }),
    );
  }
}
```

### Revocation API

```typescript
// DELETE /consent/:nutritionistId
async revokeConsent(patientId: string, nutritionistId: string): Promise<void> {
  await this.supabase
    .from('patient_nutritionist_consents')
    .update({ revoked_at: new Date().toISOString() })
    .eq('patient_id', patientId)
    .eq('nutritionist_id', nutritionistId)
    .is('revoked_at', null);

  await this.supabase
    .from('nutritionist_patient_goals')
    .update({ active: false })
    .eq('patient_id', patientId)
    .eq('nutritionist_id', nutritionistId);
}
```

### Source Tree

- `apps/api/src/nutritionist/consent.controller.ts` — UPDATE (add DELETE endpoint)
- `apps/api/src/nutritionist/audit.service.ts` — NEW
- `apps/api/src/common/interceptors/audit.interceptor.ts` — NEW
- `apps/mobile/src/features/settings/screens/AccessLogScreen.tsx` — NEW
- `supabase/migrations/XXX_nutritionist_access_logs.sql` — NEW

### References

- [Source: epics.md#Epic10-Story10.3] FR57, FR58, NFR-S8
- [Source: stories/10-1-patient-consent-and-data-sharing.md] ConsentGuard, consent table
- [Source: stories/10-2-nutritionist-goal-configuration-per-patient.md] nutritionist_patient_goals.active

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

### Completion Notes List

### File List
