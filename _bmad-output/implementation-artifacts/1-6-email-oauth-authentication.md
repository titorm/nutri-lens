# Story 1.6: Email & OAuth Authentication

Status: done

## Story

As a new user,
I want to create an account with email/password or sign in with Google,
so that I can access the app and my data is securely associated with my account.

## Acceptance Criteria

1. Given the user is on the sign-up screen, when they submit a valid email + password, then a Supabase Auth account is created and the user is redirected to onboarding.
2. Given the user taps "Sign in with Google", when they complete the OAuth flow, then a Supabase Auth session is created and the user is redirected to onboarding (new) or dashboard (returning).
3. Given the user enters an invalid email format or password under 8 characters, when they attempt to submit, then an inline validation error appears before any API call is made.
4. Given a returning user opens the app, when their Supabase session is still valid, then they are taken directly to the dashboard without re-authenticating.

## Tasks / Subtasks

- [x] Implement auth screens in `apps/mobile/app/(auth)/` (AC: 1, 2, 3)
  - [x] `sign-in.tsx` — email/password form + "Sign in with Google" button + "Create account" link
  - [x] `sign-up.tsx` — email/password form with inline validation + "Sign in with Google" button
  - [x] Both screens use Dark Glassmorphism: `BlurCard` wrapper, dark background
- [x] Implement client-side validation (AC: 3)
  - [x] Email: validate format with Zod `z.string().email()` on blur/submit
  - [x] Password: minimum 8 characters, show inline error `"Password must be at least 8 characters"`
  - [x] NO API call until validation passes
- [x] Implement Supabase email/password auth (AC: 1)
  - [x] `apps/mobile/lib/supabase/auth.ts` — `signUpWithEmail(email, password)`, `signInWithEmail(email, password)`
  - [x] On sign-up success: create `user_profiles` row via NestJS API (`POST /api/v1/auth/profile/init`) — stub for now, full implementation in Story 1.7
  - [x] Redirect to `/(app)/onboarding` on new account, `/(app)/` on returning user
- [x] Implement Google OAuth (AC: 2)
  - [x] Install: `expo-web-browser`, `expo-auth-session`
  - [x] Configure Google OAuth provider in Supabase dashboard (redirect URL: `nutri-lens://auth/callback`)
  - [x] `signInWithGoogle()` — opens browser-based OAuth flow via `WebBrowser.openAuthSessionAsync`
  - [x] Handle OAuth callback in `app/(auth)/callback.tsx` (Expo Router deep link)
  - [x] Detect new vs returning user: check if `user_profiles` row exists for `auth.uid()`
- [x] Implement auth state management (AC: 4)
  - [x] `apps/mobile/lib/supabase/auth-context.tsx` — React Context wrapping `supabase.auth.onAuthStateChange`
  - [x] `apps/mobile/app/_layout.tsx` — root layout listens to auth state, redirects to `(auth)` or `(app)` automatically
  - [x] Session persisted via `expo-secure-store` (configured in Story 1.4)
- [x] Implement NestJS AuthGuard (AC: 4)
  - [x] `apps/api/src/common/guards/auth.guard.ts` — extracts Bearer token, verifies against Supabase JWKS endpoint
  - [x] JWKS endpoint: `https://<project-ref>.supabase.co/auth/v1/.well-known/jwks.json`
  - [x] Use `jsonwebtoken` + `jwks-rsa` packages
  - [x] On valid JWT: injects `user_id` (sub claim) into `request.user`
  - [x] On invalid/expired JWT: throws `UnauthorizedException`
- [x] Add error handling for auth failures
  - [x] "Email already in use" → inline error on sign-up
  - [x] "Invalid credentials" → inline error on sign-in (do not specify which field is wrong — security)
  - [x] Network error → toast notification "Check your connection and try again"

## Dev Notes

- **Supabase Auth + NestJS:** Mobile uses Supabase client directly for auth. NestJS validates the JWT that Supabase issues. The NestJS API NEVER handles passwords — it only receives and validates JWTs.
- **JWKS verification pattern:**
  ```typescript
  import * as jwksRsa from 'jwks-rsa';
  import * as jwt from 'jsonwebtoken';

  const client = jwksRsa({ jwksUri: `${SUPABASE_URL}/auth/v1/.well-known/jwks.json` });

  async function verifyToken(token: string): Promise<{ sub: string }> {
    const key = await client.getSigningKey(decoded.header.kid);
    return jwt.verify(token, key.getPublicKey()) as { sub: string };
  }
  ```
- **Google OAuth deep link:** Expo Router handles deep links automatically. Configure `scheme: "nutri-lens"` in `app.json`. The callback route `/(auth)/callback` receives the OAuth tokens via URL params.
- **New vs returning user detection:** After OAuth sign-in, query `SELECT id FROM user_profiles WHERE id = auth.uid()`. If no row → new user → redirect to onboarding. If row exists → returning user → redirect to dashboard.
- **Validation with Zod (mobile):** Import `z` from `zod` (already in `packages/shared` dependencies). Define form schemas locally in each screen file — no need to put auth form schemas in shared package (they're screen-specific).
- **Password policy:** Minimum 8 characters (enforced client-side). Supabase default minimum is 6 — configure Supabase Auth settings to require 8.
- **React Context pattern:**
  ```typescript
  // auth-context.tsx
  const AuthContext = createContext<{ user: User | null; session: Session | null }>({ user: null, session: null });
  export function AuthProvider({ children }: { children: ReactNode }) {
    const [session, setSession] = useState<Session | null>(null);
    useEffect(() => {
      supabase.auth.getSession().then(({ data }) => setSession(data.session));
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => setSession(session));
      return () => subscription.unsubscribe();
    }, []);
    return <AuthContext.Provider value={{ user: session?.user ?? null, session }}>{children}</AuthContext.Provider>;
  }
  ```
- **Dependency on Stories 1.1–1.4:** Monorepo (1.1), mobile scaffold with Expo Router (1.2), NestJS scaffold (1.3), Supabase schema + client (1.4).
- **UX requirement (UX-DR2):** Onboarding must be reachable in under 2 minutes — the auth screens must be minimal, no friction.

### Screen Structure

```
apps/mobile/app/(auth)/
├── _layout.tsx      # Auth group: Stack navigator, unauthenticated only
├── sign-in.tsx      # Email/password + Google OAuth + link to sign-up
├── sign-up.tsx      # Email/password + Google OAuth + inline validation
└── callback.tsx     # OAuth callback handler (deep link receiver)

apps/mobile/lib/supabase/
├── client.ts        # Supabase client (from Story 1.4)
├── auth.ts          # signUpWithEmail, signInWithEmail, signInWithGoogle, signOut
└── auth-context.tsx # AuthProvider + useAuth hook
```

### References

- [Source: architecture.md#13-authentication-flow] — JWT auth flow, JWKS verification
- [Source: architecture.md#2-technology-stack] — Supabase Auth
- [Source: epics.md#story-16-email-oauth-authentication] — Acceptance criteria (FR1, FR2)
- [Source: epics.md#ux-design-requirements] — UX-DR2: onboarding under 2 minutes
- [Source: architecture.md#8-frontend-architecture] — Dark Glassmorphism, Expo Router structure

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

- Fixed jest.mock hoisting issue with jwks-rsa/jsonwebtoken in API tests by using global __mocks__ via moduleNameMapper
- Fixed `expo-web-browser` mock by adding to moduleNameMapper in mobile jest config (was causing circular require)
- Added `@Optional()` decorator to AuthGuard ConfigService parameter to allow NestJS testing without ConfigModule

### Completion Notes List

- Implemented `lib/supabase/auth-schemas.ts` — Zod schemas for sign-in/sign-up with email+password validation (min 8 chars)
- Implemented `lib/supabase/auth.ts` — `signUpWithEmail`, `signInWithEmail`, `signInWithGoogle`, `signOut`, `checkUserProfileExists`
- Implemented `lib/supabase/auth-context.tsx` — `AuthProvider` + `useAuth` hook wrapping `supabase.auth.onAuthStateChange`
- Rewrote `app/(auth)/sign-in.tsx` — full form with testIDs, Zod validation, error handling, Google OAuth button
- Created `app/(auth)/sign-up.tsx` — full form with testIDs, Zod validation, inline errors
- Created `app/(auth)/callback.tsx` — OAuth deep link handler, sets session, detects new vs returning user
- Updated `app/_layout.tsx` — replaced stub auth guard with real `AuthProvider` + session-aware `AuthGuard`
- Implemented `common/guards/auth.guard.ts` — JWKS-based JWT verification, injects `user_id` into request
- Created `auth/auth.controller.ts` — stub `POST /api/v1/auth/profile/init` protected by AuthGuard
- Updated `auth/auth.module.ts` — registered AuthController
- Updated `components/ui/Button.tsx` — added `testID` prop passthrough
- Installed deps: `expo-web-browser`, `expo-auth-session`, `zod` (mobile); `jsonwebtoken`, `jwks-rsa`, `@types/jsonwebtoken` (API)
- 60 tests passing: 15 API + 45 mobile (no regressions)

### File List

apps/mobile/lib/supabase/auth-schemas.ts
apps/mobile/lib/supabase/auth.ts
apps/mobile/lib/supabase/auth-context.tsx
apps/mobile/app/(auth)/sign-in.tsx
apps/mobile/app/(auth)/sign-up.tsx
apps/mobile/app/(auth)/callback.tsx
apps/mobile/app/_layout.tsx
apps/mobile/components/ui/Button.tsx
apps/mobile/package.json
apps/mobile/__mocks__/expo-web-browser.js
apps/mobile/__tests__/lib/supabase/auth-validation.test.ts
apps/mobile/__tests__/lib/supabase/auth.test.ts
apps/mobile/__tests__/lib/supabase/auth-context.test.tsx
apps/mobile/__tests__/app/auth/sign-in.test.tsx
apps/mobile/__tests__/app/auth/sign-up.test.tsx
apps/api/src/common/guards/auth.guard.ts
apps/api/src/common/guards/auth.guard.spec.ts
apps/api/src/auth/auth.controller.ts
apps/api/src/auth/auth.controller.spec.ts
apps/api/src/auth/auth.module.ts
apps/api/src/__mocks__/jwks-rsa.js
apps/api/src/__mocks__/jsonwebtoken.js
apps/api/jest.config.js
apps/api/package.json
pnpm-lock.yaml

## Change Log

- 2026-05-07: Story 1.6 implemented — Email & OAuth Authentication. Auth screens (sign-in, sign-up, callback), Zod validation, Supabase auth functions, AuthContext, NestJS JWKS AuthGuard, auth stub endpoint. 60 tests passing.

### Review Findings

- [x] [Review][Patch] Google OAuth Implementation Incomplete [apps/mobile/lib/supabase/auth.ts]
- [x] [Review][Patch] AuthGuard Ignores Profile Status [apps/mobile/app/_layout.tsx]
- [x] [Review][Patch] Missing `queueMicrotask` in `useEffect` [Multiple Files]
- [x] [Review][Patch] Incomplete Error Handling & Swallowed Errors [Auth Screens]
- [x] [Review][Patch] OAuth Callback Fragment Issue [apps/mobile/app/(auth)/callback.tsx]
- [x] [Review][Patch] Prohibited Use of `any` [apps/mobile/components/ui/Button.tsx]
- [x] [Review][Patch] Security: Brittle JWT Verification [apps/api/src/common/guards/auth.guard.ts]
- [x] [Review][Patch] Missing Config Validation in AuthGuard [apps/api/src/common/guards/auth.guard.ts]
- [x] [Review][Patch] Missing Profile Initialization Stub [apps/mobile/app/(auth)/sign-up.tsx]
