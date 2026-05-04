# Story 6.2: Storage Monitoring & Escalated Alerts

Status: ready-for-dev

## Story

As a system operator,
I want escalated alerts when Supabase storage approaches its plan limit,
So that I can act before the system becomes unavailable.

## Acceptance Criteria

1. **Given** a scheduled monitoring job runs, **When** Supabase storage usage reaches 60% of the plan limit, **Then** an email alert fires with current usage percentage and estimated time to limit (FR67, NFR-R6)
2. **Given** a scheduled monitoring job runs, **When** Supabase storage usage reaches 80% of the plan limit, **Then** an escalated email alert fires — same content plus "take action soon" urgency (FR67, NFR-R6)
3. **Given** the alert fires at 95%, **When** the operator receives it, **Then** it includes a direct link to Supabase billing/upgrade page and recommended immediate actions (FR67)
4. **Given** a threshold was already alerted, **When** the next monitoring run fires but usage is still below the next threshold, **Then** no duplicate alert is sent (deduplication via Redis)
5. **Given** the monitoring job runs, **When** it has 7+ days of historical data, **Then** it includes estimated days-to-limit based on the 7-day average daily growth rate in the alert body
6. **Given** the monitoring job runs on multiple Cloud Run instances simultaneously, **When** a distributed lock is acquired, **Then** only one instance executes the check (Redis lock, same pattern as Story 2.7)

## Tasks / Subtasks

- [ ] Task 1: `get_storage_usage()` Supabase RPC (AC: 1, 2, 3, 5)
  - [ ] Write Supabase RPC function `get_storage_usage()` returning `{ used_bytes bigint, plan_limit_bytes bigint, usage_percent numeric }`
  - [ ] Query `storage.objects` aggregate: `SELECT SUM(metadata->>'size')::bigint FROM storage.objects`
  - [ ] Add migration for the RPC function
  - [ ] Test RPC with service role client

- [ ] Task 2: `StorageMonitorService` with cron (AC: 1, 2, 3, 4, 5, 6)
  - [ ] Create `MonitoringModule` with `StorageMonitorService`
  - [ ] Schedule with `@Cron('0 */6 * * *')` (every 6 hours)
  - [ ] Acquire distributed Redis lock: `storage:monitor:lock` with 5-minute TTL before executing
  - [ ] Call `get_storage_usage()` RPC via Supabase service role client
  - [ ] Compare against thresholds: 60, 80, 95 (percentages from env var `STORAGE_ALERT_THRESHOLDS=60,80,95`)
  - [ ] Store 7-day usage history in Redis sorted set: `storage:usage:history` (score = timestamp, value = bytes)
  - [ ] Calculate growth rate: `(currentBytes - 7dAgoBytes) / 7` per day
  - [ ] Compute `estimatedDaysToLimit = (planLimitBytes - currentBytes) / dailyGrowthRate`

- [ ] Task 3: Deduplication logic (AC: 4)
  - [ ] Redis key per threshold: `storage:alert:sent:60`, `storage:alert:sent:80`, `storage:alert:sent:95`
  - [ ] Set flag with TTL = 23 hours when alert fires (prevents duplicate within same day)
  - [ ] Clear lower-threshold flags when usage drops below threshold (reset logic)

- [ ] Task 4: `AlertService` (reusable) (AC: 1, 2, 3)
  - [ ] Create `AlertService` in `MonitoringModule` (also consumed by Story 6.1 for DLQ/circuit-breaker alerts)
  - [ ] `AlertService.sendStorageAlert({ percent, usedBytes, planLimitBytes, estimatedDaysToLimit, threshold })`
  - [ ] Use `nodemailer` or `@nestjs-modules/mailer` for email dispatch
  - [ ] Configure env var `ALERT_EMAIL_TO` for operator email destination
  - [ ] Alert body for 95%: include Supabase billing URL and recommended actions (purge old OCR jobs, upgrade plan)
  - [ ] Alert subject format: `[nutri-lens] ⚠️ Storage {percent}% — action required` (escalating tone per threshold)

- [ ] Task 5: `storage_usage_history` table for persistence (AC: 5)
  - [ ] Migration: `storage_usage_history(id uuid PK, checked_at timestamptz NOT NULL, used_bytes bigint NOT NULL, plan_limit_bytes bigint NOT NULL, usage_percent numeric NOT NULL)`
  - [ ] Insert row on every monitoring run (not just alerts)
  - [ ] Query 7-day window for growth rate: `WHERE checked_at > now() - interval '7 days' ORDER BY checked_at`
  - [ ] Fall back to Redis sorted set if table query fails

- [ ] Task 6: Integration with existing monitoring (AC: 6)
  - [ ] Register `MonitoringModule` in `AppModule`
  - [ ] Reuse `AlertService` from Story 6.1 for DLQ and circuit-breaker alerts (if already created)
  - [ ] Add health endpoint `GET /api/v1/admin/storage-status` (admin key protected) returning current usage snapshot

## Dev Notes

### Distributed Lock (same pattern as Story 2.7 SEFAZ health check)

```typescript
// apps/api/src/monitoring/storage-monitor.service.ts
@Cron('0 */6 * * *', { timeZone: 'America/Sao_Paulo' })
async checkStorageUsage(): Promise<void> {
  const lockKey = 'storage:monitor:lock';
  const lockAcquired = await this.redis.set(lockKey, '1', 'EX', 300, 'NX');
  if (!lockAcquired) return; // Another instance is running

  try {
    await this.runStorageCheck();
  } finally {
    await this.redis.del(lockKey);
  }
}
```

### Supabase RPC: get_storage_usage

```sql
-- supabase/migrations/XXX_get_storage_usage.sql
CREATE OR REPLACE FUNCTION get_storage_usage()
RETURNS TABLE(
  used_bytes bigint,
  plan_limit_bytes bigint,
  usage_percent numeric
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_used_bytes bigint;
  v_plan_limit bigint := 1073741824; -- 1 GB (Supabase free tier); override via env if needed
BEGIN
  SELECT COALESCE(SUM((metadata->>'size')::bigint), 0)
  INTO v_used_bytes
  FROM storage.objects;

  RETURN QUERY SELECT
    v_used_bytes,
    v_plan_limit,
    ROUND((v_used_bytes::numeric / v_plan_limit::numeric) * 100, 2);
END;
$$;
```

**Note:** Override `v_plan_limit` via env var `SUPABASE_STORAGE_PLAN_LIMIT_BYTES` by passing it as a parameter or reading from a config table. Hardcoded 1 GB is for the free tier; Pro plan is 100 GB.

### Growth Rate Calculation

```typescript
async function calculateGrowthRate(redis: Redis): Promise<number | null> {
  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const entries = await redis.zrangebyscore(
    'storage:usage:history',
    sevenDaysAgo,
    '+inf',
    'WITHSCORES',
  );

  if (entries.length < 2) return null; // Not enough data

  const oldest = parseInt(entries[1]); // bytes at oldest timestamp
  const newest = parseInt(entries[entries.length - 2]); // bytes at newest
  const daysDiff = 7;
  return (newest - oldest) / daysDiff; // bytes per day
}
```

### Alert Email Templates

**60% threshold:**
```
Subject: [nutri-lens] Storage 60% — monitor recommended
Body:
  Current usage: {usedBytes} / {planLimitBytes} ({percent}%)
  Estimated days to limit: {estimatedDays} days (based on 7-day average)
  No immediate action needed. Monitor growth rate.
```

**80% threshold:**
```
Subject: [nutri-lens] ⚠️ Storage 80% — plan action soon
Body:
  Current usage: {usedBytes} / {planLimitBytes} ({percent}%)
  Estimated days to limit: {estimatedDays} days
  Recommended: review large OCR job outputs, consider archiving old data.
```

**95% threshold:**
```
Subject: [nutri-lens] 🚨 Storage 95% — IMMEDIATE ACTION REQUIRED
Body:
  Current usage: {usedBytes} / {planLimitBytes} ({percent}%)
  Estimated days to limit: {estimatedDays} days
  
  Immediate actions:
  1. Upgrade Supabase plan: https://supabase.com/dashboard/project/{PROJECT_REF}/settings/billing
  2. Purge old DLQ job artifacts from storage.objects
  3. Run: SELECT bucket_id, SUM((metadata->>'size')::bigint) FROM storage.objects GROUP BY bucket_id
```

### AlertService (shared with 6.1)

```typescript
// apps/api/src/monitoring/alert.service.ts
@Injectable()
export class AlertService {
  constructor(private readonly mailer: MailerService) {}

  async sendStorageAlert(payload: StorageAlertPayload): Promise<void> {
    const subject = this.buildSubject(payload.threshold, payload.percent);
    const body = this.buildBody(payload);
    await this.mailer.sendMail({
      to: this.config.alertEmailTo,
      subject,
      text: body,
    });
  }

  async sendOperatorAlert(subject: string, body: string): Promise<void> {
    await this.mailer.sendMail({
      to: this.config.alertEmailTo,
      subject: `[nutri-lens] ${subject}`,
      text: body,
    });
  }
}
```

### Deduplication

```typescript
async function shouldSendAlert(
  redis: Redis,
  threshold: number,
  currentPercent: number,
): Promise<boolean> {
  if (currentPercent < threshold) return false;
  const key = `storage:alert:sent:${threshold}`;
  const alreadySent = await redis.get(key);
  if (alreadySent) return false;
  await redis.set(key, '1', 'EX', 82800); // 23 hours TTL
  return true;
}
```

### Environment Variables

```
# apps/api/.env
SUPABASE_STORAGE_PLAN_LIMIT_BYTES=1073741824   # 1 GB free tier
STORAGE_ALERT_THRESHOLDS=60,80,95
ALERT_EMAIL_TO=ops@nutri-lens.app
```

### Source Tree

- `apps/api/src/monitoring/monitoring.module.ts` — UPDATE (add StorageMonitorService)
- `apps/api/src/monitoring/storage-monitor.service.ts` — NEW
- `apps/api/src/monitoring/alert.service.ts` — NEW (shared with 6.1)
- `apps/api/src/admin/admin.controller.ts` — UPDATE (add `/storage-status` endpoint)
- `supabase/migrations/XXX_get_storage_usage.sql` — NEW
- `supabase/migrations/XXX_storage_usage_history.sql` — NEW

### Project Structure Notes

- `MonitoringModule` is created by Story 6.1 — this story adds `StorageMonitorService` to it
- `AlertService` must be exported from `MonitoringModule` so Story 6.1 can also use it for DLQ/circuit-breaker alerts
- Distributed Redis lock pattern is identical to Story 2.7 (`sefaz-health-check`) — reuse same approach
- `@Cron` requires `@nestjs/schedule` (ScheduleModule registered in AppModule by Story 2.7)

### References

- [Source: architecture.md#Observability] GCP Cloud Run, Sentry, structured logs
- [Source: epics.md#Epic6-Story6.2] FR67, NFR-R6
- [Source: epics.md#NFR-R6] Supabase storage monitored with escalated alerts at 60%, 80%, 95%
- [Source: stories/2-7-sefaz-health-check.md] Distributed Redis lock pattern
- [Source: stories/6-1-sentry-structured-logging.md] MonitoringModule registration, AlertService dependency

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

### Completion Notes List

### File List
