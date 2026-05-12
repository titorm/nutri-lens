# Story 1.8: LGPD Consent & Privacy

Status: done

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

- [x] Implement consent screen `apps/mobile/app/(app)/onboarding/consent.tsx` (AC: 1, 2)
  - [x] Display: what data is collected (weight, height, sex, consumption history), purpose (personalized nutritional tracking), and user rights (LGPD Art. 18)
  - [x] "I consent and want to continue" button → proceeds to profile step
  - [x] "No, I don't consent" button → shows modal with two options: "Exit app" or "Use without health data"
  - [x] "Privacy Policy" link → opens inline WebView (AC: 3)
- [x] Implement inline privacy policy viewer (AC: 3)
  - [x] `apps/mobile/app/privacy-policy.tsx` — screen accessible without auth (`/(auth)/` group or standalone)
  - [x] Use ScrollView with embedded static HTML content (no external network dependency)
  - [x] Route: accessible from `/(auth)/sign-in`, onboarding consent, and settings → no session required
- [x] Store consent record (AC: 1)
  - [x] Add `consent_granted_at timestamptz` and `consent_version text` to `user_profiles` migration
  - [x] `POST /api/v1/users/consent` — records consent with timestamp and version string (e.g., `"v1.0-2026"`)
  - [x] Consent version allows future LGPD re-consent if policy changes
- [x] Implement "limited mode" for non-consenting users (AC: 2)
  - [x] Users who don't consent can still use the product library browser (public read)
  - [x] Cannot log consumption (requires health data storage)
  - [x] Dashboard shows "Enable tracking" CTA that re-opens consent flow
- [x] Implement account deletion (AC: 4)
  - [x] `apps/mobile/app/(app)/settings/delete-account.tsx`
  - [x] Two-step confirmation: "Are you sure?" → "Type DELETE to confirm" → "Yes, delete everything"
  - [x] `DELETE /api/v1/users/account` — NestJS service:
    1. Delete `consumption_logs` WHERE `user_id = auth.uid()`
    2. Delete `recipes`, `recipe_items` WHERE `user_id = auth.uid()`
    3. Delete `receipt_imports` WHERE `user_id = auth.uid()`
    4. Delete `user_goals` WHERE `user_id = auth.uid()`
    5. Delete `user_profiles` WHERE `id = auth.uid()`
    6. Call `supabase.auth.admin.deleteUser(userId)` (service role) — removes auth.users row
  - [x] On success: sign out mobile client, navigate to `/(auth)/sign-in`
  - [x] Operation is irreversible — document this clearly in UI

### Review Findings (AI)

- [x] [Review][Decision] Partial deletion: RPC succeeds but `auth.admin.deleteUser` fails → retry-only strategy chosen — documented in service code comment `apps/api/src/users/users.service.ts:66`
- [x] [Review][Decision] Double-tap consent overwrites `consent_granted_at` — fixed: WHERE guard `.is('consent_granted_at', null)` ensures only first write persists `apps/api/src/users/users.service.ts:50`
- [x] [Review][Decision] No server-side record of consent refusal — fixed: added `consent_refused_at` column + `POST /consent/refusal` endpoint + best-effort call from mobile `supabase/migrations/004_consent_and_deletion.sql`
- [x] [Review][Patch] `recordConsent` silently succeeds when no `user_profiles` row exists — fixed: added row-count check + re-query to distinguish profile-not-found vs already-consented `apps/api/src/users/users.service.ts:50`
- [x] [Review][Patch] `delete_user_account` RPC SECURITY DEFINER missing `auth.uid()` check — fixed: added `IF auth.uid() IS DISTINCT FROM target_user_id THEN RAISE EXCEPTION` `supabase/migrations/004_consent_and_deletion.sql:9`
- [x] [Review][Patch] `SECURITY DEFINER` function missing `SET search_path = public` — fixed: added `SET search_path = public` to function definition `supabase/migrations/004_consent_and_deletion.sql:9`
- [x] [Review][Patch] `import type RecordConsentDto` in controller erases runtime class reference — fixed: changed to `import { RecordConsentDto }` `apps/api/src/users/users.controller.ts:5`
- [x] [Review][Patch] `RecordConsentDto` missing `@IsNotEmpty()` and version allowlist — fixed: added `@IsNotEmpty()` and `@IsIn(['v1.0-2026'])` `apps/api/src/users/dto/record-consent.dto.ts`
- [x] [Review][Patch] `consent_version DEFAULT 'v1.0-2026'` retroactively marks existing users as consented — fixed: removed DEFAULT, added conditional backfill UPDATE `supabase/migrations/004_consent_and_deletion.sql:6`
- [x] [Review][Patch] `session` null → `handleConsent` returns silently with no user feedback — fixed: sets "Sessão expirada. Faça login novamente." error state `apps/mobile/app/(app)/onboarding/consent.tsx:20`
- [x] [Review][Defer] `nutritional_tables.contributed_by` FK to `auth.users` not cleaned on account deletion — `ON DELETE SET NULL` missing on column `supabase/migrations/001_initial_schema.sql` — deferred, pre-existing schema design
- [x] [Review][Defer] `consentVersion` hardcoded in 3 places — no single source of truth across mobile/SQL/docs — deferred, acceptable for v1
- [x] [Review][Defer] Stale `session.access_token` on slow devices — generic error shown instead of re-auth prompt — deferred, low risk in practice

### Review Findings (Round 2)

- [x] [Review][Decision] F-4: `recordConsentRefusal` não limpa `consent_granted_at` — fixed: `recordConsentRefusal` agora nulifica `consent_granted_at` e `consent_version` ao registrar recusa `apps/api/src/users/users.service.ts`
- [x] [Review][Decision] F-7: `handleExitApp` navega para `/(auth)/sign-in` em vez de fechar o app — fixed: botão renomeado para "Cancelar e voltar ao início", comportamento documentado `apps/mobile/app/(app)/onboarding/consent.tsx`
- [x] [Review][Patch] F-1: `delete_user_account` RPC usa `auth.uid()` que retorna NULL quando chamada via service-role key — fixed: guarda `auth.uid()` removida da SQL; autorização delegada ao `AuthGuard` na camada API `supabase/migrations/004_consent_and_deletion.sql`
- [x] [Review][Patch] F-3: `recordConsentRefusal` silent no-op quando perfil não existe — fixed: adicionado `.select('id')` na chain; zero rows é tratado como best-effort aceitável com comentário explicativo `apps/api/src/users/users.service.ts`
- [x] [Review][Patch] F-5: `recordConsent` descarta `error` da segunda query — fixed: `existingError` agora destructurado e verificado; dispara `NotFoundException` em caso de erro ou dado ausente `apps/api/src/users/users.service.ts:68`
- [x] [Review][Patch] F-6: `limited-mode.tsx` botão "Talvez mais tarde" navega para consent screen — fixed: botão "Talvez mais tarde" agora é no-op (`onPress={() => {}}`), mantendo usuário na tela `apps/mobile/app/(app)/limited-mode.tsx`
- [x] [Review][Patch] F-8: `recordConsentRefusal` sem `.is('consent_refused_at', null)` — fixed: adicionado `.is('consent_refused_at', null)` para registrar apenas a primeira recusa `apps/api/src/users/users.service.ts`
- [x] [Review][Patch] F-9: `signOut()` dentro do `try` em `deleteAccount` — fixed: `signOut` e navegação movidos para fora do `try`, executam incondicionalmente após `res.ok` `apps/mobile/app/(app)/settings/delete-account.tsx`
- [x] [Review][Patch] F-11: Backfill da migration é no-op — fixed: comentário corrigido, UPDATE de backfill removido com explicação `supabase/migrations/004_consent_and_deletion.sql`
- [x] [Review][Patch] F-12: `recordConsent` lança `InternalServerErrorException` (HTTP 500) para condição de negócio — fixed: alterado para `NotFoundException` (404) `apps/api/src/users/users.service.ts`
- [x] [Review][Patch] F-14: `autoCapitalize="characters"` no campo DELETE enfraquece guard case-sensitive — fixed: alterado para `autoCapitalize="none"` `apps/mobile/app/(app)/settings/delete-account.tsx`
- [x] [Review][Defer] F-2: Zombie auth user quando `admin.deleteUser` falha após RPC bem-sucedido — estratégia retry-only documentada, risco baixo no v1, tratamento adequado exige dead-letter queue `apps/api/src/users/users.service.ts:66` — deferred, documentado, v1 aceitável
- [x] [Review][Defer] F-10: `consentVersion` sem fonte única mobile/API — quebra em versão futura sem deploy coordenado — deferred, já registrado como defer em Round 1
- [x] [Review][Defer] F-13: Privacy policy sem entry point para usuário não autenticado pré-cadastro (link no sign-in screen ausente) — deferred, escopo de UX para Story 1.9+
- [x] [Review][Defer] F-17: Double-tap `handleConsent` antes do `setLoading` flushar — race condition rara, impacto baixo, solução via ref-guard é melhoria futura — deferred, low risk v1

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

apps/mobile/app/(app)/
└── limited-mode.tsx         # Limited mode for non-consenting users

apps/api/src/users/
├── users.controller.ts      # + POST /consent, DELETE /account
└── users.service.ts         # deleteAccount(), recordConsent()

supabase/migrations/
└── 004_consent_and_deletion.sql
```

### References

- [Source: epics.md#story-18-lgpd-consent-privacy] — Acceptance criteria (FR5, FR6, FR7)
- [Source: architecture.md#14-non-functional-requirements] — Security: no PII in logs
- [Source: epics.md#non-functional-requirements] — NFR-S2: sensitive health data encrypted at rest

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

- TypeScript errors for `consent_granted_at` and `delete_user_account` RPC: resolved by updating `packages/shared/src/types/database.types.ts` to include new fields and function.
- `react-native-webview` not installed: privacy policy implemented as ScrollView with static content instead, satisfying AC3 (inline, no external browser, no session required) without adding unapproved dependency.

### Completion Notes List

- Implemented LGPD-compliant consent screen with full disclosure: what data is collected, purpose, LGPD Art. 18 rights, opt-in buttons, and inline privacy policy link.
- No-consent modal offers two genuine alternatives (exit app or limited mode) — satisfies freely-given consent requirement.
- Privacy policy screen (`/privacy-policy.tsx`) is a root-level route accessible without auth session.
- Limited mode screen shows what features are available/blocked and CTA to grant consent.
- Account deletion uses two-step UX: warning step → type "DELETE" to confirm. Atomic deletion via `delete_user_account` RPC then `auth.admin.deleteUser`.
- Database types updated with `consent_granted_at`, `consent_version` (user_profiles) and `delete_user_account` RPC signature.
- API tests: 17 passing (users.controller + users.service). Mobile tests: 77 passing (12 suites, all green).
- Pre-existing auth/health API test failures (8 tests) unchanged — documented in obs. 504.

### File List

- `supabase/migrations/004_consent_and_deletion.sql` (new)
- `packages/shared/src/types/database.types.ts` (modified — consent fields + delete_user_account RPC)
- `apps/api/src/users/dto/record-consent.dto.ts` (new)
- `apps/api/src/users/users.service.ts` (modified — recordConsent, deleteAccount)
- `apps/api/src/users/users.controller.ts` (modified — POST /consent, DELETE /account)
- `apps/api/src/users/users.service.spec.ts` (modified — recordConsent + deleteAccount tests)
- `apps/api/src/users/users.controller.spec.ts` (modified — consent + delete endpoint tests)
- `apps/mobile/app/(app)/onboarding/consent.tsx` (modified — full LGPD implementation)
- `apps/mobile/app/privacy-policy.tsx` (new)
- `apps/mobile/app/(app)/limited-mode.tsx` (new)
- `apps/mobile/app/(app)/settings/delete-account.tsx` (new)
- `apps/mobile/__tests__/app/onboarding/consent.test.tsx` (new)
- `apps/mobile/__tests__/app/privacy-policy.test.tsx` (new)
- `apps/mobile/__tests__/app/settings/delete-account.test.tsx` (new)

## Change Log

- 2026-05-11: Story 1.8 implemented — LGPD consent screen, privacy policy viewer, limited mode, account deletion, API endpoints POST /consent and DELETE /account, migration 004, database types updated.
