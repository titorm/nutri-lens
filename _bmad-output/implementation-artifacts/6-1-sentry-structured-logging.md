# Story 6.1: Sentry & Structured Logging

Status: ready-for-dev

## Story

As a system operator,
I want all errors captured in Sentry and all ingestion operations logged as structured JSON in GCP Cloud Run,
so that I can diagnose issues quickly without manual log parsing.

## Acceptance Criteria

1. Given any unhandled exception occurs in the NestJS API, when Sentry is configured, then the error appears in the Sentry dashboard with full context (user ID, job ID, stack trace).
2. Given an NFC-e, OCR, or OpenFoodFacts operation runs, when it logs output, then all logs are structured JSON including: operation type, job ID, user ID (anonymized), duration, success/failure, error code if applicable (FR71).
3. Given the developer opens GCP Cloud Run logs, when they filter by operation type, then they can trace a specific job end-to-end from enqueue to completion.

## Tasks / Subtasks

- [ ] Configure Sentry in NestJS (AC: 1)
  - [ ] Install: `@sentry/nestjs`, `@sentry/profiling-node`
  - [ ] `apps/api/src/instrument.ts` — Sentry init (import BEFORE NestJS bootstrap):
    ```typescript
    import * as Sentry from '@sentry/nestjs';
    Sentry.init({
      dsn: process.env.SENTRY_DSN,
      environment: process.env.NODE_ENV,
      tracesSampleRate: 0.1, // 10% in production
      profilesSampleRate: 0.1,
      integrations: [Sentry.nestIntegration()],
    });
    ```
  - [ ] Import `instrument.ts` at the TOP of `main.ts` (before any other imports)
  - [ ] `SentryModule.forRoot()` in `AppModule`
  - [ ] Env vars: `SENTRY_DSN`, `NODE_ENV`
- [ ] Enhance global exception filter to report to Sentry (AC: 1)
  - [ ] `apps/api/src/common/filters/all-exceptions.filter.ts` — update from Story 1.3
  - [ ] In `catch()`: call `Sentry.captureException(exception, { extra: { userId, jobId, path } })`
  - [ ] Set Sentry user context: `Sentry.setUser({ id: request.user?.id?.substring(0, 8) })` (anonymized)
  - [ ] Set Sentry tags: `Sentry.setTag('jobId', jobId)` when available
- [ ] Implement `StructuredLogger` service (AC: 2, 3)
  - [ ] `apps/api/src/common/logger/structured-logger.service.ts`
  - [ ] Wraps NestJS `Logger` to output JSON to stdout
  - [ ] `logIngestionOperation(params: IngestionLogParams): void`:
    ```typescript
    interface IngestionLogParams {
      operationType: 'nfce' | 'ocr' | 'openfoodfacts';
      jobId: string;
      userId: string;       // anonymized: userId.substring(0, 8)
      durationMs: number;
      success: boolean;
      errorCode?: string;
      extra?: Record<string, unknown>;
    }
    ```
  - [ ] Output format (JSON to stdout, picked up by GCP Cloud Run):
    ```json
    { "severity": "INFO", "message": "ingestion_operation", "operationType": "nfce", "jobId": "...", "userId": "abc12345", "durationMs": 1240, "success": true, "timestamp": "..." }
    ```
- [ ] Add structured logging to all ingestion processors (AC: 2, 3)
  - [ ] `ReceiptProcessor` (Story 2.2): log start/end of each job with `operationType: 'nfce'`
  - [ ] `OcrProcessor` (Story 2.3): log start/end with `operationType: 'ocr'`
  - [ ] `OpenFoodFactsService` (Story 2.4): log each EAN lookup with `operationType: 'openfoodfacts'`
  - [ ] Pattern: record `startTime = Date.now()` before operation, `durationMs = Date.now() - startTime` after
- [ ] Configure Sentry in Expo mobile (bonus — not in AC but good practice)
  - [ ] Install: `@sentry/react-native`
  - [ ] Init in `apps/mobile/app/_layout.tsx` with separate mobile DSN
  - [ ] Capture unhandled JS errors + native crashes
- [ ] Add correlation ID header (AC: 3)
  - [ ] `apps/api/src/common/interceptors/correlation-id.interceptor.ts`
  - [ ] Generates `X-Correlation-ID` per request (UUID), passes to all log entries and Sentry scope
  - [ ] Allows tracing a request end-to-end across BullMQ jobs

## Dev Notes

- **Sentry init order — CRITICAL:** `instrument.ts` MUST be imported before `@nestjs/core` and before any other module. In `main.ts`:
  ```typescript
  // main.ts — THIS MUST BE FIRST
  import './instrument';
  import { NestFactory } from '@nestjs/core';
  // ... rest of imports
  ```

- **User ID anonymization:** Never log full UUIDs in production logs (PII risk). Use first 8 characters: `userId.substring(0, 8)`. This is sufficient for correlation without exposing the full ID.

- **GCP Cloud Run structured logs:** GCP Cloud Run automatically parses JSON from stdout as structured log entries. Use `severity` field with values: `DEBUG`, `INFO`, `WARNING`, `ERROR`, `CRITICAL`. GCP maps these to Cloud Logging severity levels.

- **`@sentry/nestjs` integration:** The `nestIntegration()` automatically instruments NestJS guards, pipes, interceptors, and exception filters. It adds breadcrumbs for each NestJS lifecycle event.

- **BullMQ job failure capture:** In `OcrProcessor` and `ReceiptProcessor`, add:
  ```typescript
  @OnQueueFailed()
  async onFailed(job: Job, error: Error) {
    Sentry.captureException(error, { extra: { jobId: job.id, data: job.data } });
    this.logger.logIngestionOperation({ ..., success: false, errorCode: error.name });
  }
  ```

- **Correlation ID for job tracing (AC: 3):** When a BullMQ job is enqueued, include a `correlationId` in the job data. The processor logs this same ID. This allows tracing: `POST /receipts (correlationId: abc) → BullMQ job enqueued (correlationId: abc) → ReceiptProcessor started (correlationId: abc) → completed`.

- **Sentry DSN:** Two separate DSNs — one for API (NestJS), one for mobile (Expo). Both from the same Sentry project or different projects depending on preference. Store in `.env.example`.

- **Dependencies:** Story 1.3 (global exception filter to enhance), Stories 2.2, 2.3, 2.4 (processors to add logging to).

### Project Structure Notes

```
apps/api/src/
├── instrument.ts                    # Sentry init — imported first in main.ts
├── common/
│   ├── logger/
│   │   └── structured-logger.service.ts
│   ├── interceptors/
│   │   └── correlation-id.interceptor.ts
│   └── filters/
│       └── all-exceptions.filter.ts  # Updated: + Sentry.captureException
├── receipts/
│   └── receipt.processor.ts          # Updated: + StructuredLogger calls
├── ocr/
│   └── ocr.processor.ts              # Updated: + StructuredLogger calls
└── products/
    └── openfoodfacts.service.ts      # Updated: + StructuredLogger calls
```

### References

- [Source: epics.md#story-61-sentry-structured-logging] — AC (FR71)
- [Source: architecture.md#14-non-functional-requirements] — Observability: Sentry + GCP Cloud Run logs
- [Source: epics.md#system-operations] — FR71: structured logs for all ingestion operations

## Dev Agent Record

### Agent Model Used

_to be filled by dev agent_

### Debug Log References

### Completion Notes List

### File List
