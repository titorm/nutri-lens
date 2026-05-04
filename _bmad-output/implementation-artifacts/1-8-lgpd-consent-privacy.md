# Story 1.8: LGPD Consent & Privacy

Status: ready-for-dev

## Story

As a user,
I want to explicitly consent to health data collection and be able to delete my account at any time,
so that I have full control over my sensitive data as required by LGPD.

## Acceptance Criteria

1. Given the user is in the onboarding consent step, when they view the consent screen, then it clearly explains what health data is collected and why (purpose limitation), with a link to the privacy policy.
2. Given the user does not grant consent, when they attempt to proceed, then the app does not collect any health data and offers to exit or use limited mode.
3. Given the privacy policy link is tapped anywhere in the app, when it opens, then it displays inline (not external browser) without requiring an active session.
4. Given the user navigates to account settings, when they tap "Delete account and all data", then after a confirmation step, all their data is deleted from Supabase irreversibly and they are signed out.

## Tasks / Subtasks

- [ ] Implement consent screen `apps/mobile/app/(app)/onboarding/consent.tsx` (AC: 1, 2)
  - [ ] Display: what data is collected (weight, height, sex, consumption history), purpose (personalized nutritional tracking), and user rights (LGPD Art. 18)
  - [ ] "I consent and want to continue" button → proceeds to profile step
  - [ ] "No, I don't consent" button → shows modal with two options: "Exit app" or "Use without health data"
  - [ ] "Privacy Policy" link → opens inline WebView (AC: 3)
- [ ] Implement inline privacy policy viewer (AC: 3)
  - [ ] `apps/mobile/app/privacy-policy.tsx` — screen accessible without auth (`/(auth)/` group or standalone)
  - [ ] Use `expo-web-view` to render HTML content OR embed static markdown
  - [ ] Route: accessible from `/(auth)/sign-in`, onboarding consent, and settings → no session required
- [ ] Store consent record (AC: 1)
  - [ ] Add `consent_granted_at timestamptz` and `consent_version text` to `user_profiles` migration
  - [ ] `POST /api/v1/users/consent` — records consent with timestamp and version string (e.g., `"v1.0-2026"`)
  - [ ] Consent version allows future LGPD re-consent if policy changes
- [ ] Implement "limited mode" for non-consenting users (AC: 2)
  - [ ] Users who don't consent can still use the product library browser (public read)
  - [ ] Cannot log consumption (requires health data storage)
  - [ ] Dashboard shows "Enable tracking" CTA that re-opens consent flow
- [ ] Implement account deletion (AC: 4)
  - [ ] `apps/mobile/app/(app)/settings/delete-account.tsx`
  - [ ] Two-step confirmation: "Are you sure?" → "Type DELETE to confirm" → "Yes, delete everything"
  - [ ] `DELETE /api/v1/users/account` — NestJS service:
    1. Delete `consumption_logs` WHERE `user_id = auth.uid()`
    2. Delete `recipes`, `recipe_items` WHERE `user_id = auth.uid()`
    3. Delete `receipt_imports` WHERE `user_id = auth.uid()`
    4. Delete `user_goals` WHERE `user_id = auth.uid()`
    5. Delete `user_profiles` WHERE `id = auth.uid()`
    6. Call `supabase.auth.admin.deleteUser(userId)` (service role) — removes auth.users row
  - [ ] On success: sign out mobile client, navigate to `/(auth)/sign-in`
  - [ ] Operation is irreversible — document this clearly in UI

## Dev Notes

- **LGPD compliance (Lei 13.709/2018):** The consent must be:
  - Freely given (genuine "No" option must exist — AC2)
  - Specific (list exactly what data is collected — not vague)
  - Informed (explain purpose — not just "we collect health data")
  - Unambiguous (opt-in checkbox or explicit button, never pre-checked)
- **Consent version:** Store `consent_version = "v1.0-2026"` at time of consent. When the privacy policy is updated, increment version and re-prompt users whose stored version doesn't match the current version.
- **Privacy policy display (AC3):** Use `expo-web-view` to render an HTML file bundled with the app (`assets/privacy-policy.html`). This avoids external network dependency and works without an active session.
  ```typescript
  import { WebView } from 'react-native-webview';
  <WebView source={require('../../assets/privacy-policy.html')} />
  ```
- **Account deletion cascade order matters:** Delete child rows before parent rows to avoid FK constraint violations:
  1. `recipe_items` (FK → recipes)
  2. `recipes`
  3. `consumption_logs`
  4. `receipt_imports`
  5. `user_goals` (FK → user_profiles)
  6. `user_profiles`
  7. `auth.users` (via Supabase admin API)
  - Wrap in a Supabase RPC function (`DELETE ACCOUNT` stored procedure) for atomicity
- **"Type DELETE to confirm" UX pattern:** Standard for irreversible destructive actions. Mobile keyboard shows, user must type "DELETE" exactly. Case-sensitive.
- **No soft delete:** LGPD requires complete data erasure on request. There is no `deleted_at` soft delete — data must be physically removed.
- **Limited mode:** User without consent can view the product library (public read, no personal data). If they try to log consumption, show a bottom sheet: "To log meals, we need your consent to store this data securely." CTA: "Grant consent" or "Maybe later".
- **Dependency:** Story 1.7 (onboarding flow) — the consent screen is step 1 of onboarding. Story 1.4 (Supabase schema) — needs migration for `consent_granted_at`.

### Schema additions

```sql
-- Add to user_profiles or new migration 003_consent.sql
ALTER TABLE user_profiles 
  ADD COLUMN consent_granted_at timestamptz,
  ADD COLUMN consent_version text DEFAULT 'v1.0-2026';
```

### Supabase RPC for atomic deletion

```sql
-- supabase/migrations/003_delete_account_rpc.sql
CREATE OR REPLACE FUNCTION delete_user_account(target_user_id uuid)
RETURNS void AS $$
BEGIN
  DELETE FROM recipe_items ri USING recipes r WHERE ri.recipe_id = r.id AND r.user_id = target_user_id;
  DELETE FROM recipes WHERE user_id = target_user_id;
  DELETE FROM consumption_logs WHERE user_id = target_user_id;
  DELETE FROM receipt_imports WHERE user_id = target_user_id;
  DELETE FROM user_goals WHERE user_id = target_user_id;
  DELETE FROM user_profiles WHERE id = target_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### Project Structure Notes

```
apps/mobile/app/(app)/onboarding/
└── consent.tsx              # Step 1 of onboarding (replaces stub from 1.7)

apps/mobile/app/
└── privacy-policy.tsx       # Accessible without auth

apps/mobile/app/(app)/settings/
└── delete-account.tsx       # Two-step confirmation + DELETE /api/v1/users/account

apps/mobile/assets/
└── privacy-policy.html      # Bundled HTML content

apps/api/src/users/
├── users.controller.ts      # + POST /consent, DELETE /account
└── users.service.ts         # deleteAccount(), recordConsent()

supabase/migrations/
└── 003_consent_and_deletion.sql
```

### References

- [Source: epics.md#story-18-lgpd-consent-privacy] — Acceptance criteria (FR5, FR6, FR7)
- [Source: architecture.md#14-non-functional-requirements] — Security: no PII in logs
- [Source: epics.md#non-functional-requirements] — NFR-S2: sensitive health data encrypted at rest

## Dev Agent Record

### Agent Model Used

_to be filled by dev agent_

### Debug Log References

### Completion Notes List

### File List
