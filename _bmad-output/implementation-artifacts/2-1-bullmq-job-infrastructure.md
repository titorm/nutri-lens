# Story 2.1: BullMQ Job Infrastructure & Reliability

Status: ready-for-dev

## Story

As a system operator,
I want NFC-e and OCR jobs processed reliably with automatic retry, dead letter queue, and circuit breaker,
so that transient failures are handled automatically and persistent failures are surfaced for manual investigation.

## Acceptance Criteria

1. Given a BullMQ job fails on the first attempt, when the retry policy is applied, then it retries up to 3 times with exponential backoff before moving to the DLQ.
2. Given a job is moved to the dead letter queue, when 5 minutes pass, then an email alert is sent to the operator (FR65, NFR-R2).
3. Given the OCR API returns 5 consecutive failures, when the circuit breaker threshold is reached, then the OCR queue is paused and an operator alert fires; reactivation requires manual operator action (NFR-R3).
4. Given the operator has fixed the root cause of DLQ failures, when they trigger reprocessing (FR69), then DLQ jobs are re-enqueued and processed normally.

## Tasks / Subtasks

- [ ] Install and configure BullMQ + Redis (AC: 1)
  - [ ] Install: `bullmq`, `ioredis`, `@nestjs/bullmq`
  - [ ] `apps/api/src/common/queue/queue.module.ts` — registers Redis connection via `BullModule.forRootAsync` using `ConfigService`
  - [ ] Env vars: `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD` (optional)
  - [ ] Register two queues: `receipt-processing` and `ocr-processing`
- [ ] Implement retry policy (AC: 1)
  - [ ] Default job options: `{ attempts: 3, backoff: { type: 'exponential', delay: 2000 } }`
  - [ ] On final failure (attempt 3): move to DLQ via `moveToFailed()` or use BullMQ's built-in `removeOnFail: false`
- [ ] Implement Dead Letter Queue + alert (AC: 2)
  - [ ] `apps/api/src/common/queue/dlq.processor.ts` — processes `failed` events on both queues
  - [ ] Use `QueueEvents` to listen for `failed` events after all retries exhausted
  - [ ] `AlertService.sendOperatorEmail(subject, body)` — sends email via nodemailer or Resend API
  - [ ] Alert includes: queue name, job ID, error message, job data (sanitized — no PII)
  - [ ] 5-minute debounce: don't spam — batch alerts if multiple jobs fail in same window
- [ ] Implement OCR circuit breaker (AC: 3)
  - [ ] `apps/api/src/ocr/ocr-circuit-breaker.service.ts`
  - [ ] Track consecutive failures in Redis key: `ocr:circuit:consecutive_failures`
  - [ ] On 5th consecutive failure: `await ocrQueue.pause()` + send operator alert
  - [ ] Alert: "OCR circuit breaker OPEN — queue paused. Manual reactivation required."
  - [ ] Reset counter on any success
- [ ] Implement DLQ reprocessing endpoint (AC: 4)
  - [ ] `POST /api/v1/admin/queues/:queueName/retry-failed` — requires `X-Admin-Key` header
  - [ ] Service: fetches all failed jobs, re-enqueues each via `job.retry()`
  - [ ] Returns: `{ requeued: number, jobIds: string[] }`
- [ ] Add Bull Board UI (optional, development aid)
  - [ ] Install `@bull-board/api`, `@bull-board/nestjs`
  - [ ] Mount at `/admin/queues` — protected by admin key in non-production

## Dev Notes

- **BullMQ vs Bull:** Use `bullmq` (not the older `bull` package). `@nestjs/bullmq` is the NestJS integration. They are different — do not mix.
- **Redis connection:** Use `ioredis` directly for circuit breaker state (not through BullMQ queue). Create a dedicated `RedisService` injectable.
  ```typescript
  // common/redis/redis.service.ts
  @Injectable()
  export class RedisService extends IORedis {
    constructor(configService: ConfigService) {
      super({ host: configService.get('REDIS_HOST'), port: configService.get('REDIS_PORT') });
    }
  }
  ```
- **Queue module pattern:**
  ```typescript
  // In receipts.module.ts:
  BullModule.registerQueue({ name: 'receipt-processing' })
  // In ocr.module.ts:
  BullModule.registerQueue({ name: 'ocr-processing' })
  ```
- **Circuit breaker state management:** Store state in Redis (not in-memory) so it survives pod restarts on GCP Cloud Run:
  ```typescript
  await redis.incr('ocr:circuit:consecutive_failures');
  const count = await redis.get('ocr:circuit:consecutive_failures');
  if (Number(count) >= 5) { await ocrQueue.pause(); }
  // On success:
  await redis.set('ocr:circuit:consecutive_failures', 0);
  ```
- **Alert email:** Use environment variables `ALERT_EMAIL_FROM`, `ALERT_EMAIL_TO`. For V1, use nodemailer with Gmail SMTP or Resend. Do NOT hardcode email addresses.
- **Admin endpoint security:** The `/admin/queues/*/retry-failed` endpoint is NOT protected by the regular Supabase JWT guard. Use a separate `X-Admin-Key` header matching `ADMIN_API_KEY` env var. This is an internal operator tool only.
- **Prerequisite for Stories 2.2 and 2.3:** This story MUST be completed first — it provides the queue infrastructure that NFC-e (2.2) and OCR (2.3) jobs will be enqueued into.

### Project Structure Notes

```
apps/api/src/
├── common/
│   ├── queue/
│   │   ├── queue.module.ts       # BullModule.forRootAsync (Redis connection)
│   │   └── dlq.processor.ts      # QueueEvents listener for failed jobs
│   └── redis/
│       └── redis.service.ts      # IORedis injectable
├── ocr/
│   └── ocr-circuit-breaker.service.ts
└── admin/
    ├── admin.module.ts
    └── admin.controller.ts       # POST /admin/queues/:name/retry-failed
```

### References

- [Source: architecture.md#4-data-ingestion-strategy] — BullMQ, retry, DLQ pattern
- [Source: epics.md#story-21-bullmq-job-infrastructure] — AC (FR64, FR65, FR68, FR69, NFR-R1–R3)
- [Source: architecture.md#14-non-functional-requirements] — NFR-R1, NFR-R2, NFR-R3

## Dev Agent Record

### Agent Model Used

_to be filled by dev agent_

### Debug Log References

### Completion Notes List

### File List
