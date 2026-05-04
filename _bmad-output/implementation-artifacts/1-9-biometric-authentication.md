# Story 1.9: Biometric Authentication

Status: ready-for-dev

## Story

As a user,
I want to enable Face ID / Touch ID to unlock the app,
so that I don't need to enter my password on every session while keeping my data secure.

## Acceptance Criteria

1. Given the user is setting up their account, when they are prompted for biometric setup, then it is optional for consumer users (can skip with PIN/password fallback).
2. Given the user has enabled biometric authentication, when they open the app after it was backgrounded or closed, then `expo-local-authentication` prompts biometric verification before showing the dashboard.
3. Given biometric authentication fails 3 times, when the user is locked out, then they are offered a password fallback to regain access.
4. Given the user is on a new device, when they log in with email/password, then the key envelope is retrieved from Supabase and the key is re-derived, then stored in the new device's secure enclave via `expo-secure-store`.

## Tasks / Subtasks

- [ ] Implement biometric setup screen (AC: 1)
  - [ ] `apps/mobile/app/(app)/settings/biometric-setup.tsx` — "Enable Face ID/Touch ID" + "Skip for now"
  - [ ] Check device capability: `LocalAuthentication.hasHardwareAsync()` + `LocalAuthentication.isEnrolledAsync()`
  - [ ] If hardware not available or not enrolled: show message + skip
  - [ ] Store preference: `expo-secure-store` key `biometric_enabled = 'true' | 'false'`
- [ ] Implement app lock / unlock flow (AC: 2)
  - [ ] `apps/mobile/lib/auth/biometric.ts` — `promptBiometric()`, `isBiometricEnabled()`, `setBiometricEnabled()`
  - [ ] `apps/mobile/app/(app)/_layout.tsx` — on `AppState` change to `active` (from `background` or `inactive`): check `biometric_enabled` + elapsed time (> 5 min requires re-auth)
  - [ ] Show `BiometricLockScreen` overlay component when re-auth required — blocks dashboard behind blur
  - [ ] On biometric success: dismiss overlay
- [ ] Implement failure + fallback (AC: 3)
  - [ ] Track failure count in component state (reset on success)
  - [ ] After 3rd failure: show "Use password instead" button
  - [ ] Password fallback: open `/(auth)/sign-in` in modal sheet → on success, dismiss lock overlay
  - [ ] `expo-local-authentication` options: `{ cancelLabel: 'Use Password', fallbackLabel: 'Use Password' }`
- [ ] Implement E2EE key storage (AC: 4) — V1 stub (full E2EE in V2 Epic 10)
  - [ ] `apps/mobile/lib/crypto/key-store.ts` — wraps `expo-secure-store` for key envelope storage
  - [ ] `storeKeyEnvelope(userId: string, envelope: string)` — stores encrypted key envelope
  - [ ] `retrieveKeyEnvelope(userId: string): Promise<string | null>`
  - [ ] On new device login (email/password): `POST /api/v1/users/key-envelope` (stub — returns null in V1)
  - [ ] In V1: consumer users have no E2EE key (professional sharing is V2 only). `key-store.ts` is the scaffolding that Epic 10 will use.
- [ ] Update `user_profiles` schema for biometric preference
  - [ ] Add `biometric_enabled boolean DEFAULT false` to migration
  - [ ] `PATCH /api/v1/users/profile` — update `biometric_enabled`
- [ ] Add biometric setup prompt to onboarding (optional step)
  - [ ] After `entry-path.tsx` OR in Settings — NOT blocking onboarding flow

## Dev Notes

- **`expo-local-authentication` API:**
  ```typescript
  import * as LocalAuthentication from 'expo-local-authentication';

  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  const isEnrolled = await LocalAuthentication.isEnrolledAsync();
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Unlock nutri-lens',
    cancelLabel: 'Use Password',
    fallbackLabel: 'Use Password',
    disableDeviceFallback: false, // allow device PIN as fallback
  });
  // result.success: boolean
  ```
- **App lock timing:** Only re-prompt if app was in background for > 5 minutes (or was killed). Track `lastActiveAt` in `AsyncStorage`. On `AppState` → `active`: if `now - lastActiveAt > 5 * 60 * 1000` AND `biometric_enabled`, show lock screen.
- **`BiometricLockScreen` component:** Full-screen overlay with `BlurView intensity={100}` covering the entire app. Shows app logo + "Unlock" button. Renders on top of the navigation stack via `Portal` (from `react-native-portalize` or a custom solution).
- **Consumer vs professional biometric (important V1/V2 distinction):**
  - **V1 (consumer):** Biometric is purely for app lock/unlock convenience — NO data encryption involved. The session JWT already authenticates the user with Supabase.
  - **V2 (professional):** Biometric is the E2EE key decryption gate — without biometric, patient data is inaccessible even with an active session (NFR-S5). `key-store.ts` scaffolds this.
  - Do NOT conflate these two roles in V1 code.
- **Failure count:** Store failure count in component state only (not persisted). Reset on success. After 3 failures, show password fallback. `expo-local-authentication` already handles device-level lockout separately.
- **Key envelope pattern (stub for V2):**
  ```typescript
  // apps/mobile/lib/crypto/key-store.ts
  // V1: no-op stubs. V2: implements real PBKDF2/AES-GCM wrapping
  export async function storeKeyEnvelope(userId: string, envelope: string): Promise<void> {
    await SecureStore.setItemAsync(`key_envelope_${userId}`, envelope);
  }
  export async function retrieveKeyEnvelope(userId: string): Promise<string | null> {
    return SecureStore.getItemAsync(`key_envelope_${userId}`);
  }
  ```
- **Dependency:** Story 1.6 (auth — session + sign-in flow), Story 1.4 (expo-secure-store already configured).

### Project Structure Notes

```
apps/mobile/
├── app/(app)/
│   ├── _layout.tsx              # + AppState listener for biometric lock
│   └── settings/
│       └── biometric-setup.tsx  # Enable/disable biometric
├── components/
│   └── BiometricLockScreen.tsx  # Full-screen overlay
└── lib/
    ├── auth/
    │   └── biometric.ts         # promptBiometric, isBiometricEnabled, setBiometricEnabled
    └── crypto/
        └── key-store.ts         # V1 stub: expo-secure-store wrappers for key envelope
```

### References

- [Source: architecture.md#14-non-functional-requirements] — NFR-S4: key derivation + secure enclave
- [Source: epics.md#story-19-biometric-authentication] — Acceptance criteria (FR3, FR4)
- [Source: epics.md#non-functional-requirements] — NFR-S4, NFR-S5

## Dev Agent Record

### Agent Model Used

_to be filled by dev agent_

### Debug Log References

### Completion Notes List

### File List
