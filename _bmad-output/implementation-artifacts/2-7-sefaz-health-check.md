# Story 2.7: SEFAZ Health Check & Monitoring

Status: ready-for-dev

## Story

As a system operator,
I want the SEFAZ extractor health checked daily with automated alerts,
so that parsing failures are detected before users are affected.

## Acceptance Criteria

1. Given the daily health check job runs at 6am, when it tests 3 rotating known-good NFC-e receipts, then it records the success/failure rate for each (FR63).
2. Given the success rate drops below 90%, when the threshold check runs, then an operator alert fires within 5 minutes (FR66, NFR-R4).
3. Given all 3 test receipts fail, when the job completes, then the alert includes: "SEFAZ extractor: 0% — 3/3 test receipts failed" with enough context for diagnosis.

## Tasks / Subtasks

- [ ] Implement SEFAZ health check cron job (AC: 1)
  - [ ] Install: `@nestjs/schedule`
  - [ ] `apps/api/src/receipts/sefaz-health-check.service.ts`
  - [ ] `@Cron('0 6 * * *')` — runs at 6am daily (UTC)
  - [ ] Load 3 test receipt URLs from env: `SEFAZ_TEST_URL_1`, `SEFAZ_TEST_URL_2`, `SEFAZ_TEST_URL_3`
  - [ ] For each URL: call `SefazHtmlExtractor.extract(url)` and record pass/fail
  - [ ] Compute success rate: `(passed / 3) * 100`
- [ ] Implement alert logic (AC: 2, 3)
  - [ ] If `successRate < 90`: call `AlertService.sendOperatorEmail(subject, body)`
  - [ ] Subject: `"[nutri-lens] SEFAZ health check FAILED — {successRate}%"`
  - [ ] Body includes: timestamp, success rate, which URLs failed, error messages per URL
  - [ ] Alert fires within 5 minutes of job completion (job runs at 6am → alert sent by 6:05am at latest)
- [ ] Store health check results (AC: 1)
  - [ ] New table: `sefaz_health_checks (id uuid PK, checked_at timestamptz, success_rate numeric, results jsonb, alerted boolean)`
  - [ ] Migration: `007_sefaz_health_check.sql`
  - [ ] Insert result row after each run — provides audit trail
- [ ] Add `GET /api/v1/admin/sefaz-health` endpoint (AC: 1)
  - [ ] Returns last 7 days of health check results
  - [ ] Protected by `X-Admin-Key` header (same as Story 2.1 admin endpoints)
- [ ] Configure test receipt rotation (AC: 1)
  - [ ] 3 URLs are configured in env vars — operator rotates them periodically (when old receipts expire)
  - [ ] Document in `.env.example`: `SEFAZ_TEST_URL_1`, `SEFAZ_TEST_URL_2`, `SEFAZ_TEST_URL_3`
  - [ ] NFC-e public URLs typically valid for 180 days — document rotation schedule

## Dev Notes

- **`@nestjs/schedule` cron:** Register `ScheduleModule.forRoot()` in `AppModule`. The cron decorator uses standard cron syntax.
  ```typescript
  @Cron('0 6 * * *', { timeZone: 'America/Sao_Paulo' })
  async runSefazHealthCheck() { ... }
  ```
  Use `timeZone: 'America/Sao_Paulo'` — 6am Brasília time, not UTC.

- **Test receipt URLs:** Real NFC-e public URLs for SC that the team knows contain valid product data. Store in env vars — NOT hardcoded in source. The SEFAZ-SC public NFC-e URL format: `https://nfce.set.sc.gov.br/consultarNFCe/...`. Operator must keep these updated as receipts expire (NFC-e public links valid ~180 days).

- **Success criteria per receipt:** A receipt passes if `SefazHtmlExtractor.extract(url)` returns `ExtractedProduct[]` with length > 0 without throwing an error. A receipt fails if the extractor throws or returns an empty array.

- **`AlertService` reuse:** `AlertService` from Story 2.1 (DLQ alerts) should be shared — same service, different callers. Register it in `CommonModule` and import into `receipts.module.ts`.

- **GCP Cloud Run + @nestjs/schedule:** On Cloud Run, multiple pod instances may run simultaneously. Use a distributed lock (Redis `SET NX EX`) to ensure only one pod runs the health check:
  ```typescript
  const lock = await redis.set('sefaz:health-check:lock', '1', 'NX', 'EX', 300);
  if (!lock) return; // Another instance is running
  ```

- **Dependency:** Story 2.2 (SefazHtmlExtractor — must be implemented), Story 2.1 (AlertService, Redis).

### Project Structure Notes

```
apps/api/src/receipts/
└── sefaz-health-check.service.ts   # @Cron daily health check

apps/api/src/common/
└── alert/
    └── alert.service.ts            # Shared email alert service (from Story 2.1)

supabase/migrations/
└── 007_sefaz_health_check.sql
```

### References

- [Source: architecture.md#14-non-functional-requirements] — NFR-R4: SEFAZ daily health check
- [Source: epics.md#story-27-sefaz-health-check] — AC (FR63, FR66)
- [Source: epics.md#system-operations] — FR63, FR66: health check specifics

## Dev Agent Record

### Agent Model Used

_to be filled by dev agent_

### Debug Log References

### Completion Notes List

### File List
