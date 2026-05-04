# Story 9.2: Periodic CRN Re-validation

Status: ready-for-dev

## Story

As the system,
I want to periodically re-validate active professional CRN numbers via the CFN API,
So that accounts of nutritionists who have lost their professional license are automatically restricted.

## Acceptance Criteria

1. **Given** a professional account exists with `validation_status: 'validated'`, **When** the periodic re-validation job runs (30-day interval), **Then** the CRN status is queried again via CFN API (FR54)
2. **Given** the CRN is no longer active on re-validation, **When** the job processes the result, **Then** the professional account is suspended (`validation_status: 'invalid'`, `role` downgraded to `'user'`) and the nutritionist receives an email notification
3. **Given** the CFN API circuit breaker is active (3 consecutive failures), **When** re-validation is attempted, **Then** the account remains in its current status and the operator is alerted
4. **Given** a re-validation succeeds, **When** the CRN is still active, **Then** the Redis cache TTL is refreshed and `crn_last_validated_at` is updated
5. **Given** a nutritionist's account is suspended, **When** their patients' app loads, **Then** nutritionist-configured goals revert to the patient's self-configured goals

## Tasks / Subtasks

- [ ] Task 1: BullMQ re-validation scheduler (AC: 1, 3)
  - [ ] Create `crn-revalidation` BullMQ queue in `BullMQModule`
  - [ ] Cron job: `@Cron('0 2 * * *', { timeZone: 'America/Sao_Paulo' })` — runs nightly at 2am
  - [ ] Query all `users WHERE role = 'nutritionist' AND validation_status = 'validated' AND crn_last_validated_at < NOW() - INTERVAL '30 days'`
  - [ ] Enqueue one `crn-revalidation` job per nutritionist
  - [ ] Distributed Redis lock `crn:revalidation:lock` (same pattern as Story 2.7)

- [ ] Task 2: `CrnRevalidationProcessor` (AC: 1, 2, 3, 4)
  - [ ] Process each job: call `CfnApiService.validateCrn(crn)` (reuse from Story 9.1)
  - [ ] On valid: update `crn_last_validated_at = NOW()`, refresh Redis cache TTL
  - [ ] On invalid: update `role = 'user'`, `validation_status = 'invalid'`, send suspension email
  - [ ] On circuit open: skip job, log warning, send operator alert via `AlertService`
  - [ ] Retry policy: `{ attempts: 2, backoff: { type: 'exponential', delay: 5000 } }` (gentle — non-critical)

- [ ] Task 3: Patient goal fallback on suspension (AC: 5)
  - [ ] When `NutritionistService.suspendAccount(userId)` runs: set all `nutritionist_patient_goals.active = false` for that nutritionist
  - [ ] `GET /dashboard/summary` already checks for active nutritionist goals — suspended nutritionist's goals become inactive automatically

- [ ] Task 4: Email notification on suspension (AC: 2)
  - [ ] Use `AlertService.sendOperatorAlert()` adapted for user email: `sendUserEmail(email, subject, body)`
  - [ ] Subject: "Your nutri-lens professional account requires attention"
  - [ ] Body: explain CRN could not be re-validated, link to cfn.org.br, instructions to contact support if incorrect

- [ ] Task 5: Database migration (AC: 4)
  - [ ] Add `crn_last_validated_at timestamptz` to `users` table
  - [ ] Migration file

## Dev Notes

### Re-validation Scheduler

```typescript
// apps/api/src/nutritionist/crn-revalidation.scheduler.ts
@Cron('0 2 * * *', { timeZone: 'America/Sao_Paulo' })
async scheduleRevalidations(): Promise<void> {
  const lockAcquired = await this.redis.set('crn:revalidation:lock', '1', 'EX', 3600, 'NX');
  if (!lockAcquired) return;

  try {
    const nutritionists = await this.supabase
      .from('users')
      .select('id, crn_number, email')
      .eq('role', 'nutritionist')
      .eq('validation_status', 'validated')
      .lt('crn_last_validated_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

    for (const nutritionist of nutritionists.data ?? []) {
      await this.crnRevalidationQueue.add('revalidate', nutritionist);
    }
  } finally {
    await this.redis.del('crn:revalidation:lock');
  }
}
```

### Processor

```typescript
// apps/api/src/nutritionist/crn-revalidation.processor.ts
@Processor('crn-revalidation')
export class CrnRevalidationProcessor {
  @Process('revalidate')
  async handle(job: Job<{ id: string; crn_number: string; email: string }>): Promise<void> {
    const result = await this.cfnApiService.validateCrn(job.data.crn_number);

    if (result.status === 'pending') {
      // Circuit open — skip, alert operator
      await this.alertService.sendOperatorAlert('CFN circuit open during re-validation', `Job ${job.id} skipped`);
      return;
    }

    if (!result.valid) {
      await this.nutritionistService.suspendAccount(job.data.id);
      await this.mailerService.sendSuspensionEmail(job.data.email);
    } else {
      await this.nutritionistService.refreshValidation(job.data.id);
    }
  }
}
```

### Patient Goal Fallback

The `nutritionist_patient_goals` table (created in Story 10.2) has `active boolean`. When a nutritionist is suspended:

```typescript
async suspendAccount(nutritionistId: string): Promise<void> {
  await this.supabase.from('users').update({
    role: 'user',
    validation_status: 'invalid',
  }).eq('id', nutritionistId);

  // Deactivate all patient goal overrides
  await this.supabase.from('nutritionist_patient_goals')
    .update({ active: false })
    .eq('nutritionist_id', nutritionistId);
}
```

### Source Tree

- `apps/api/src/nutritionist/crn-revalidation.scheduler.ts` — NEW
- `apps/api/src/nutritionist/crn-revalidation.processor.ts` — NEW
- `apps/api/src/nutritionist/nutritionist.service.ts` — UPDATE (`suspendAccount`, `refreshValidation`)
- `apps/api/src/nutritionist/nutritionist.module.ts` — UPDATE (register processor and queue)
- `supabase/migrations/XXX_users_crn_last_validated.sql` — NEW

### References

- [Source: epics.md#Epic9-Story9.2] FR54, NFR-I2
- [Source: stories/9-1-nutritionist-account-creation-cfn-validation.md] CfnApiService, circuit breaker, NutritionistService
- [Source: stories/2-7-sefaz-health-check.md] Distributed Redis lock cron pattern
- [Source: stories/6-2-storage-monitoring-alerts.md] AlertService

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

### Completion Notes List

### File List
