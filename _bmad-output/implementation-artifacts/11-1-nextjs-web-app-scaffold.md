# Story 11.1: Next.js Web App Scaffold

Status: ready-for-dev

## Story

As a developer,
I want a working Next.js web app in the monorepo (`apps/web/`) with auth and the design system configured,
So that the nutritionist dashboard has a stable, consistent foundation.

## Acceptance Criteria

1. **Given** the developer runs `pnpm --filter web dev`, **When** the app loads, **Then** it displays a working login screen using the same Supabase Auth as the mobile app
2. **Given** the web app is authenticated, **When** a non-nutritionist user accesses it, **Then** they are redirected to a "Professional accounts only" page
3. **Given** the developer runs `pnpm --filter web build`, **When** the build completes, **Then** it produces a deployable Next.js app with no TypeScript errors (`strict: true`)

## Tasks / Subtasks

- [ ] Task 1: `apps/web` Next.js scaffold (AC: 1, 3)
  - [ ] `pnpm create next-app@latest apps/web --typescript --tailwind --app --no-src-dir --import-alias '@/*'`
  - [ ] Add `apps/web` to `pnpm-workspace.yaml` (already includes `apps/*`)
  - [ ] Add `"web": "pnpm --filter web"` scripts in root `package.json`
  - [ ] Add `apps/web` to `turbo.json` pipeline tasks

- [ ] Task 2: Supabase Auth integration (AC: 1)
  - [ ] Install `@supabase/supabase-js`, `@supabase/ssr`
  - [ ] Create `apps/web/src/lib/supabase/server.ts` (server-side client using `createServerClient`)
  - [ ] Create `apps/web/src/lib/supabase/client.ts` (browser client using `createBrowserClient`)
  - [ ] Implement `middleware.ts` at root of `apps/web` for session refresh
  - [ ] Login page: `app/login/page.tsx` — email/password + Google OAuth (same providers as mobile)

- [ ] Task 3: Role guard middleware (AC: 2)
  - [ ] In `middleware.ts`: after session check, verify `user.user_metadata.role === 'nutritionist'`
  - [ ] Redirect non-nutritionists to `/not-a-professional` page
  - [ ] Protect all routes under `app/(dashboard)/` with nutritionist role check

- [ ] Task 4: Design system setup (AC: 3)
  - [ ] Tailwind config: extend with Dark Glassmorphism tokens (dark background `#0D0D0D`, glass card `bg-white/10`, border `border-white/20`)
  - [ ] `globals.css`: set `background: #0D0D0D`, font stack matching mobile
  - [ ] `BlurCard` component: `backdrop-blur-3xl bg-white/10 border border-white/20 rounded-2xl`
  - [ ] `@nutri-lens/shared` available via workspace import: `import { UserProfile } from '@nutri-lens/shared'`

- [ ] Task 5: Shared types integration (AC: 3)
  - [ ] `apps/web/tsconfig.json`: extend `@nutri-lens/shared`'s tsconfig
  - [ ] Verify `@nutri-lens/shared` builds and is importable in `apps/web`

## Dev Notes

### Monorepo Integration

```json
// turbo.json — add web to pipeline (apps/web uses same build/dev/lint tasks)
{
  "pipeline": {
    "build": { "dependsOn": ["^build"], "outputs": [".next/**"] },
    "dev": { "cache": false, "persistent": true }
  }
}
```

```yaml
# pnpm-workspace.yaml — already covers apps/* — no change needed
packages:
  - "apps/*"
  - "packages/*"
```

### Supabase SSR Middleware

```typescript
// apps/web/middleware.ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  const response = NextResponse.next()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { /* cookie handlers */ } },
  )
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  const role = session.user.user_metadata?.role
  if (role !== 'nutritionist') {
    return NextResponse.redirect(new URL('/not-a-professional', request.url))
  }

  return response
}

export const config = { matcher: ['/(dashboard)/:path*'] }
```

### Environment Variables

```
# apps/web/.env.local
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
NEXT_PUBLIC_API_URL=https://api.nutri-lens.app/api/v1
```

### Source Tree

- `apps/web/` — NEW Next.js app
- `apps/web/src/app/login/page.tsx` — NEW
- `apps/web/src/app/(dashboard)/layout.tsx` — NEW (protected route group)
- `apps/web/src/app/not-a-professional/page.tsx` — NEW
- `apps/web/src/lib/supabase/server.ts` — NEW
- `apps/web/src/lib/supabase/client.ts` — NEW
- `apps/web/src/components/ui/BlurCard.tsx` — NEW
- `apps/web/middleware.ts` — NEW
- `apps/web/tailwind.config.ts` — NEW (dark glassmorphism tokens)
- `turbo.json` — UPDATE (add web app output)

### References

- [Source: epics.md#Epic11-Story11.1] V2 web dashboard
- [Source: stories/1-1-monorepo-initialization.md] pnpm workspace, turbo.json pipeline
- [Source: stories/1-6-email-oauth-authentication.md] Supabase Auth providers
- [Source: architecture.md#Frontend] Next.js in apps/web

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

### Completion Notes List

### File List
