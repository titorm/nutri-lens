# Story 11.4: In-App Patient Logging Reminder

Status: ready-for-dev

## Story

As a nutritionist,
I want to send a logging reminder to a specific patient directly through the dashboard,
So that I can re-engage patients who have stopped tracking.

## Acceptance Criteria

1. **Given** the nutritionist selects a patient and taps "Send reminder", **When** the reminder is sent, **Then** the patient receives a push notification: "Your nutritionist [Name] sent you a logging reminder" (FR61)
2. **Given** the nutritionist has already sent a reminder to the same patient in the last 24 hours, **When** they attempt to send another, **Then** the action is blocked with: "You can send one reminder per patient per day"
3. **Given** the patient does not have push notifications enabled, **When** the reminder is sent, **Then** the API returns success but the push silently fails (no error shown to nutritionist)

## Tasks / Subtasks

- [ ] Task 1: Reminder API endpoint (AC: 1, 2)
  - [ ] `POST /api/v1/nutritionist/patients/:patientId/reminder`
  - [ ] Requires `NutritionistGuard` + `ConsentGuard`
  - [ ] Rate limit check: Redis key `reminder:{nutritionistId}:{patientId}` with 24h TTL — if exists return `429` with `{ code: 'REMINDER_RATE_LIMITED', message: 'You can send one reminder per patient per day' }`
  - [ ] On send: set Redis key, call `NotificationsService.sendPushToUser(patientId, payload)`

- [ ] Task 2: Push notification dispatch (AC: 1, 3)
  - [ ] Reuse `NotificationsService` from Story 5.1 — `sendPushToUser(userId, { title, body, data })`
  - [ ] Title: "Time to log your meals"
  - [ ] Body: "Your nutritionist [nutritionistName] sent you a reminder"
  - [ ] Data: `{ type: 'nutritionist_reminder', nutritionistId }`
  - [ ] Silent fail if patient has no push token registered (log warning, return 200)

- [ ] Task 3: Web reminder UI (AC: 1, 2)
  - [ ] "Send Reminder" button on patient card and patient detail page
  - [ ] Loading state during request
  - [ ] On rate limit: show inline message "Already sent today — try again tomorrow"
  - [ ] On success: button becomes disabled with "Reminder sent today" label until next day

## Dev Notes

### Rate Limiting via Redis

```typescript
// apps/api/src/nutritionist/reminder.service.ts
async sendReminder(nutritionistId: string, patientId: string, nutritionistName: string): Promise<void> {
  const rateLimitKey = `reminder:${nutritionistId}:${patientId}`;
  const alreadySent = await this.redis.get(rateLimitKey);

  if (alreadySent) {
    throw new HttpException(
      { code: 'REMINDER_RATE_LIMITED', message: 'You can send one reminder per patient per day' },
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }

  await this.notificationsService.sendPushToUser(patientId, {
    title: 'Time to log your meals',
    body: `Your nutritionist ${nutritionistName} sent you a reminder`,
    data: { type: 'nutritionist_reminder' },
  });

  await this.redis.set(rateLimitKey, '1', 'EX', 86400); // 24h
}
```

### Source Tree

- `apps/api/src/nutritionist/reminder.controller.ts` — NEW
- `apps/api/src/nutritionist/reminder.service.ts` — NEW
- `apps/web/src/components/patients/ReminderButton.tsx` — NEW

### References

- [Source: epics.md#Epic11-Story11.4] FR61
- [Source: stories/5-1-push-notifications.md] NotificationsService.sendPushToUser
- [Source: stories/11-2-patient-list-and-attention-ranking.md] PatientCard, web data fetch

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

### Completion Notes List

### File List
