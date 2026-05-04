# Story 9.1: Nutritionist Account Creation & CFN Validation

Status: ready-for-dev

## Story

As a nutritionist,
I want to create a professional account validated by my CRN number via the CFN API,
So that my professional status is verified and patients can trust my credentials.

## Acceptance Criteria

1. **Given** a user selects "Create nutritionist account" during signup, **When** they enter their CRN number, **Then** the system queries the CFN API with a 30-day Redis cache and circuit breaker (NFR-I2)
2. **Given** the CFN API confirms the CRN as active, **When** validation completes, **Then** the account is created with `role: 'nutritionist'` and the user can access the professional dashboard
3. **Given** the CFN API is unavailable (circuit breaker open or timeout), **When** validation is attempted, **Then** the account is created with `validation_status: 'pending'` and the system schedules a retry
4. **Given** the CRN number is invalid or inactive, **When** validation fails definitively, **Then** the user sees: "This CRN could not be verified. Please check your registration number at cfn.org.br."
5. **Given** a CRN was already validated within the last 30 days, **When** the same CRN is queried, **Then** the cached result is used (no external API call) (NFR-I2)

## Tasks / Subtasks

- [ ] Task 1: `NutritionistModule` with CFN service (AC: 1, 2, 3, 4, 5)
  - [ ] Create `NutritionistModule` with `NutritionistService`, `NutritionistController`, `CfnApiService`
  - [ ] `CfnApiService.validateCrn(crn: string)`: check Redis cache first (`cfn:crn:{crn}` key, 30-day TTL)
  - [ ] On cache miss: call CFN API, parse result, cache response
  - [ ] CFN circuit breaker: track consecutive failures in Redis (`cfn:circuit:failures`); open after 3 failures; reactivation requires manual reset
  - [ ] Return `{ valid: boolean, name: string, status: 'active'|'inactive'|'pending' }`

- [ ] Task 2: Nutritionist registration flow (AC: 2, 3, 4)
  - [ ] `POST /api/v1/nutritionist/register` — accepts `{ crnNumber, userId }` (user already registered via Story 1.6)
  - [ ] On valid CRN: update `users.role = 'nutritionist'`, `users.validation_status = 'validated'`, store `crn_number`
  - [ ] On pending (API unavailable): update `users.validation_status = 'pending'`, schedule BullMQ retry job
  - [ ] On invalid CRN: return `400` with `{ code: 'CRN_INVALID', message: '...' }`

- [ ] Task 3: Database migration (AC: 2, 3)
  - [ ] Add to `users` table: `role text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'nutritionist'))`, `crn_number text`, `validation_status text DEFAULT 'none' CHECK (validation_status IN ('none', 'pending', 'validated', 'invalid'))`
  - [ ] Migration file

- [ ] Task 4: Mobile onboarding screen for nutritionists (AC: 1, 2, 3, 4)
  - [ ] Add "Are you a nutritionist?" toggle on signup screen (Story 1.6)
  - [ ] If yes: show `CrnInputScreen` — text input for CRN, submit triggers `POST /nutritionist/register`
  - [ ] Loading state during validation with "Verifying your credentials..."
  - [ ] Pending state: "We're verifying your CRN — this may take a few minutes. You'll be notified when complete."

- [ ] Task 5: `NutritionistRoleGuard` (AC: 2)
  - [ ] Guard that checks `user.role === 'nutritionist'` AND `validation_status === 'validated'`
  - [ ] Apply to all nutritionist dashboard endpoints (Epic 11)
  - [ ] Return `403` with `{ code: 'PROFESSIONAL_ROLE_REQUIRED' }` for non-nutritionists

## Dev Notes

### CFN API

The CFN (Conselho Federal de Nutricionistas) API endpoint is not publicly documented. The integration approach:
1. Use `https://consultacrm.cfn.org.br/` (web form) — may require scraping or use of an unofficial API
2. Fall back to `'pending'` status if the API is unavailable — do not block account creation

```typescript
// apps/api/src/nutritionist/cfn-api.service.ts
async validateCrn(crn: string): Promise<CfnValidationResult> {
  const cacheKey = `cfn:crn:${crn}`;
  const cached = await this.redis.get(cacheKey);
  if (cached) return JSON.parse(cached);

  if (await this.isCircuitOpen()) {
    return { valid: false, status: 'pending', reason: 'circuit_open' };
  }

  try {
    const result = await this.callCfnApi(crn);
    await this.redis.set(cacheKey, JSON.stringify(result), 'EX', 30 * 24 * 60 * 60);
    await this.resetCircuit();
    return result;
  } catch {
    await this.incrementCircuitFailures();
    return { valid: false, status: 'pending', reason: 'api_unavailable' };
  }
}
```

### Circuit Breaker (same pattern as OCR in Story 2.1)

```typescript
private async isCircuitOpen(): Promise<boolean> {
  const failures = await this.redis.get('cfn:circuit:failures');
  return parseInt(failures ?? '0') >= 3;
}

private async incrementCircuitFailures(): Promise<void> {
  await this.redis.incr('cfn:circuit:failures');
}

// Manual reset: DELETE cfn:circuit:failures from Redis
private async resetCircuit(): Promise<void> {
  await this.redis.del('cfn:circuit:failures');
}
```

### Role Guard

```typescript
// apps/api/src/common/guards/nutritionist.guard.ts
@Injectable()
export class NutritionistGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const user = context.switchToHttp().getRequest().user;
    if (user.role !== 'nutritionist' || user.validationStatus !== 'validated') {
      throw new ForbiddenException({ code: 'PROFESSIONAL_ROLE_REQUIRED' });
    }
    return true;
  }
}
```

### Source Tree

- `apps/api/src/nutritionist/nutritionist.module.ts` — NEW
- `apps/api/src/nutritionist/nutritionist.service.ts` — NEW
- `apps/api/src/nutritionist/nutritionist.controller.ts` — NEW
- `apps/api/src/nutritionist/cfn-api.service.ts` — NEW
- `apps/api/src/common/guards/nutritionist.guard.ts` — NEW
- `apps/mobile/src/features/auth/screens/CrnInputScreen.tsx` — NEW
- `packages/shared/src/types/user.ts` — UPDATE (`role`, `validationStatus` fields)
- `supabase/migrations/XXX_users_nutritionist_fields.sql` — NEW

### References

- [Source: epics.md#Epic9-Story9.1] FR53, NFR-I2
- [Source: stories/2-1-bullmq-job-infrastructure.md] Circuit breaker pattern (Redis)
- [Source: stories/1-6-email-oauth-authentication.md] Auth flow, Supabase user record
- [Source: architecture.md#Auth] JWT claims, role-based access

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

### Completion Notes List

### File List
