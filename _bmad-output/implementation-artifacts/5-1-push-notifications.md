# Story 5.1: Push Notifications

Status: ready-for-dev

## Story

As a user,
I want to receive relevant push notifications for receipt processing, pending photos, goal alerts, and re-engagement,
so that I stay informed and maintain my tracking habit.

## Acceptance Criteria

1. Given the first background process (NFC-e or OCR) completes, when the user hasn't yet been asked for push permission, then the system prompts for push notification permission contextually (not during onboarding — UX-DR10).
2. Given an NFC-e job completes successfully, when the user has push notifications enabled, then a notification fires: "Your receipt is ready — X products added" (FR43).
3. Given an NFC-e job completes with unresolved products, when the user has push notifications enabled, then a notification fires: "Y products need a photo to complete their data" (FR44).
4. Given the user hasn't logged any consumption in 3 days, when the re-engagement job runs, then a gentle notification fires: "Your goals are here whenever you're ready" (FR46).
5. Given the user configured a daily reminder time, when that time passes without a log entry, then the reminder notification fires: "Haven't heard from you today — everything ok?" (FR47).

## Tasks / Subtasks

- [ ] Implement push token registration (AC: 1)
  - [ ] `apps/mobile/lib/notifications/push-token.ts`
  - [ ] `registerPushToken()`: calls `Notifications.getExpoPushTokenAsync()`, sends to `POST /api/v1/notifications/register-token`
  - [ ] Store `hasPromptedForPush` flag in `AsyncStorage` — only prompt once
  - [ ] Contextual trigger: call `registerPushToken()` from receipt/OCR completion handler, NOT from onboarding
  - [ ] NestJS: `POST /api/v1/notifications/register-token` — upsert into `push_tokens` table
- [ ] Implement `NotificationsService` in NestJS (AC: 2, 3, 4, 5)
  - [ ] `apps/api/src/notifications/notifications.service.ts`
  - [ ] `sendPushNotification(userId, title, body, data?)` — looks up `push_tokens` for userId, sends via Expo push API
  - [ ] Expo push endpoint: `POST https://exp.host/--/api/v2/push/send`
    ```typescript
    { to: expoPushToken, title, body, data, sound: 'default', badge: 1 }
    ```
  - [ ] Handle `DeviceNotRegistered` error — delete stale token from DB
  - [ ] Batch notifications: use `sendPushNotificationsAsync` for multiple tokens (user may have multiple devices)
- [ ] Wire NFC-e completion notifications (AC: 2, 3)
  - [ ] `ReceiptProcessor` (Story 2.2) already stubs `NotificationsService.sendReceiptComplete()` — implement it here
  - [ ] On success: `sendPushNotification(userId, "Receipt processed 🎉", "X products added. Y need a photo.")`
  - [ ] If `products_missing > 0`: separate or combined notification mentioning pending photos
- [ ] Implement re-engagement cron job (AC: 4)
  - [ ] `apps/api/src/notifications/re-engagement.service.ts`
  - [ ] `@Cron('0 10 * * *')` — runs at 10am daily (America/Sao_Paulo)
  - [ ] Query: users who have NOT logged in the last 3 days (check `MAX(logged_at)` per user)
    ```sql
    SELECT DISTINCT u.id FROM user_profiles u
    WHERE NOT EXISTS (
      SELECT 1 FROM consumption_logs c
      WHERE c.user_id = u.id AND c.logged_at >= NOW() - INTERVAL '3 days'
    )
    AND u.onboarding_completed_at IS NOT NULL
    ```
  - [ ] Send: "Your goals are here whenever you're ready 💙" (FR46, UX-DR5)
  - [ ] Distributed lock: `redis.set('re-engagement:lock:YYYY-MM-DD', '1', 'NX', 'EX', 86400)` — prevent duplicate runs on Cloud Run
- [ ] Implement daily reminder (AC: 5)
  - [ ] Add `reminder_time text` (HH:MM format, e.g., "08:00") to `user_profiles`
  - [ ] `PATCH /api/v1/users/profile` — allows setting `reminderTime`
  - [ ] `@Cron('* * * * *')` — runs every minute (or every 5 minutes for cost control)
  - [ ] Query users whose `reminder_time` matches current time AND haven't logged today
  - [ ] Send: "Haven't heard from you today — everything ok? 😊" (FR47, UX-DR5)
  - [ ] **Alternative (simpler):** Use Expo scheduled local notifications on device — avoids server-side per-minute cron
- [ ] Mobile: configure notification handlers (AC: 1, 2, 3, 4, 5)
  - [ ] `apps/mobile/lib/notifications/notification-handler.ts`
  - [ ] `Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowAlert: true, shouldPlaySound: true, shouldSetBadge: true }) })`
  - [ ] Deep link from notification: receipt complete → navigate to `/(app)/scan/pending-products`
  - [ ] `Notifications.addNotificationResponseReceivedListener` for tap handling
- [ ] Add `push_tokens` and `reminder_time` migration
  - [ ] `supabase/migrations/009_push_tokens.sql`

## Dev Notes

- **Expo Push Notifications vs APNs/FCM direct:** Use Expo's push notification service (EPS) — it abstracts APNs (iOS) and FCM (Android). Server sends to `exp.host/--/api/v2/push/send` with the Expo push token. No need to manage APNs certificates or FCM keys directly in V1.

- **Push token retrieval:**
  ```typescript
  import * as Notifications from 'expo-notifications';
  import Constants from 'expo-constants';

  const token = await Notifications.getExpoPushTokenAsync({
    projectId: Constants.expoConfig?.extra?.eas?.projectId,
  });
  // token.data = "ExponentPushToken[xxxx]"
  ```
  Requires `projectId` from EAS — configure in `app.json` under `extra.eas.projectId`.

- **Contextual permission prompt (UX-DR10 — CRITICAL):** Do NOT request push permission during onboarding. The flow is:
  1. User submits NFC-e URL or triggers OCR scan
  2. Job completes (202 → background processing → notification fires)
  3. FIRST TIME: before sending, check if permission was granted; if not, trigger `Notifications.requestPermissionsAsync()` on the mobile side
  4. Mobile triggers permission request after `POST /receipts` returns 202 — "To get notified when your receipt is ready, allow notifications"

- **Re-engagement vs daily reminder distinction:**
  - Re-engagement (FR46): server-side cron, fires after 3 days of inactivity — for users who've gone quiet
  - Daily reminder (FR47): user-configured time, fires daily if no log that day — habitual nudge
  - Both must be empathetic (UX-DR5). No "You missed X days!" punitive language.

- **Daily reminder implementation — server vs local:**
  - Server-side per-minute cron is expensive on Cloud Run (always-on). 
  - **Recommended for V1:** Use Expo's `scheduleNotificationAsync` with a daily repeat trigger on the device. Only needs server involvement when the user sets/changes their reminder time.
  - If server-side: run cron every 15 minutes, batch users by reminder_time window.

- **Notification deep linking:** When user taps a notification, the app should navigate to the relevant screen. Use Expo Router's deep link handling with notification data:
  ```typescript
  // In notification data:
  { screen: 'scan/pending-products', receiptImportId: '...' }
  // In handler:
  router.push(`/(app)/${data.screen}`);
  ```

- **Dependencies:** Story 2.2 (ReceiptProcessor notification stub), Story 2.1 (Redis for distributed lock), Story 1.6 (auth — user_id available).

### Project Structure Notes

```
apps/api/src/notifications/
├── notifications.module.ts
├── notifications.service.ts       # sendPushNotification(), register token
├── notifications.controller.ts    # POST /notifications/register-token
└── re-engagement.service.ts       # @Cron re-engagement + daily reminder

apps/mobile/lib/notifications/
├── push-token.ts                  # registerPushToken() — contextual
└── notification-handler.ts        # setNotificationHandler + deep link

supabase/migrations/
└── 009_push_tokens.sql
```

### References

- [Source: epics.md#story-51-push-notifications] — AC (FR43, FR44, FR46, FR47)
- [Source: epics.md#ux-design-requirements] — UX-DR10: contextual push permission
- [Source: architecture.md#14-non-functional-requirements] — NFR-P4: notification within 60s

## Dev Agent Record

### Agent Model Used

_to be filled by dev agent_

### Debug Log References

### Completion Notes List

### File List
