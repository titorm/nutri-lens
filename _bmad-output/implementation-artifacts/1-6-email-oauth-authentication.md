# Story 1.6: Email & OAuth Authentication

Status: ready-for-dev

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

- [ ] Implement auth screens in `apps/mobile/app/(auth)/` (AC: 1, 2, 3)
  - [ ] `sign-in.tsx` — email/password form + "Sign in with Google" button + "Create account" link
  - [ ] `sign-up.tsx` — email/password form with inline validation + "Sign in with Google" button
  - [ ] Both screens use Dark Glassmorphism: `BlurCard` wrapper, dark background
- [ ] Implement client-side validation (AC: 3)
  - [ ] Email: validate format with Zod `z.string().email()` on blur/submit
  - [ ] Password: minimum 8 characters, show inline error `"Password must be at least 8 characters"`
  - [ ] NO API call until validation passes
- [ ] Implement Supabase email/password auth (AC: 1)
  - [ ] `apps/mobile/lib/supabase/auth.ts` — `signUpWithEmail(email, password)`, `signInWithEmail(email, password)`
  - [ ] On sign-up success: create `user_profiles` row via NestJS API (`POST /api/v1/auth/profile/init`) — stub for now, full implementation in Story 1.7
  - [ ] Redirect to `/(app)/onboarding` on new account, `/(app)/` on returning user
- [ ] Implement Google OAuth (AC: 2)
  - [ ] Install: `expo-web-browser`, `expo-auth-session`
  - [ ] Configure Google OAuth provider in Supabase dashboard (redirect URL: `nutri-lens://auth/callback`)
  - [ ] `signInWithGoogle()` — opens browser-based OAuth flow via `WebBrowser.openAuthSessionAsync`
  - [ ] Handle OAuth callback in `app/(auth)/callback.tsx` (Expo Router deep link)
  - [ ] Detect new vs returning user: check if `user_profiles` row exists for `auth.uid()`
- [ ] Implement auth state management (AC: 4)
  - [ ] `apps/mobile/lib/supabase/auth-context.tsx` — React Context wrapping `supabase.auth.onAuthStateChange`
  - [ ] `apps/mobile/app/_layout.tsx` — root layout listens to auth state, redirects to `(auth)` or `(app)` automatically
  - [ ] Session persisted via `expo-secure-store` (configured in Story 1.4)
- [ ] Implement NestJS AuthGuard (AC: 4)
  - [ ] `apps/api/src/common/guards/auth.guard.ts` — extracts Bearer token, verifies against Supabase JWKS endpoint
  - [ ] JWKS endpoint: `https://<project-ref>.supabase.co/auth/v1/.well-known/jwks.json`
  - [ ] Use `jsonwebtoken` + `jwks-rsa` packages
  - [ ] On valid JWT: injects `user_id` (sub claim) into `request.user`
  - [ ] On invalid/expired JWT: throws `UnauthorizedException`
- [ ] Add error handling for auth failures
  - [ ] "Email already in use" → inline error on sign-up
  - [ ] "Invalid credentials" → inline error on sign-in (do not specify which field is wrong — security)
  - [ ] Network error → toast notification "Check your connection and try again"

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

_to be filled by dev agent_

### Debug Log References

### Completion Notes List

### File List
