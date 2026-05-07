# Supabase — nutri-lens

## Prerequisites

- [Supabase CLI](https://supabase.com/docs/guides/cli) installed (`brew install supabase/tap/supabase`)
- Docker running (required for local stack)

## Local Development

```bash
# Start local Supabase stack (PostgreSQL + Auth + Studio)
supabase start

# Stop local stack
supabase stop

# Open Studio UI (runs on http://localhost:54323)
# Access automatically after `supabase start`
```

## Applying Migrations

### Local

```bash
supabase db reset          # drop + recreate + apply all migrations
supabase migration up       # apply pending migrations
```

### Remote (Production / Staging)

```bash
supabase db push --db-url "$DATABASE_URL"
```

## Generating TypeScript Types

After schema changes, regenerate types and commit them:

```bash
# Remote project
supabase gen types typescript --project-id <project-id> \
  > packages/shared/src/types/database.types.ts

# Local stack
supabase gen types typescript --local \
  > packages/shared/src/types/database.types.ts

# Then rebuild shared package
pnpm --filter @nutri-lens/shared build
```

## Environment Variables

| Variable | Used by | Description |
|---|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | mobile | Project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | mobile | Anon (public) key — RLS enforced |
| `SUPABASE_URL` | api | Project URL |
| `SUPABASE_SERVICE_KEY` | api | Service role key — bypasses RLS |

> **Security:** Never expose `SUPABASE_SERVICE_KEY` to the mobile client.

## Migrations

| File | Description |
|---|---|
| `001_initial_schema.sql` | All tables, constraints, RLS enable + policies |
