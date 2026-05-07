# Story 1.4: Supabase Schema & RLS Policies

Status: done

## Story

As a developer,
I want all database tables created with correct schema and Row-Level Security policies,
so that user data is isolated and the API can perform all required operations safely.

## Acceptance Criteria

1. Given the migration is applied to Supabase, when all tables are inspected, then the following tables exist with correct columns: `user_profiles`, `user_goals`, `products`, `product_batches`, `nutritional_tables`, `consumption_logs`, `recipes`, `recipe_items`, `receipt_imports`.
2. Given RLS is enabled on `user_profiles`, `user_goals`, `consumption_logs`, `recipes`, `recipe_items`, `receipt_imports`, when an authenticated user queries any of these tables, then they can only read/write rows where `user_id = auth.uid()`.
3. Given RLS is configured on `products`, `product_batches`, `nutritional_tables`, when any authenticated user queries these tables, then they can read all rows (public read), but write operations are restricted to service role (API).
4. Given the Supabase client is configured in `apps/mobile/lib/supabase/` and `apps/api/`, when each app makes a request, then it uses the correct Supabase URL and anon/service key from environment variables.

## Tasks / Subtasks

- [x] Create Supabase migration file `supabase/migrations/001_initial_schema.sql` (AC: 1)
  - [x] `user_profiles` table
  - [x] `user_goals` table
  - [x] `products` table (with `ean` UNIQUE constraint)
  - [x] `product_batches` table
  - [x] `nutritional_tables` table (with `source` CHECK constraint: `'openfoodfacts' | 'ocr_auto' | 'manual'`)
  - [x] `consumption_logs` table (with `nutritional_snapshot jsonb`)
  - [x] `recipes` table
  - [x] `recipe_items` table
  - [x] `receipt_imports` table (with `status` CHECK constraint: `'pending' | 'processing' | 'done' | 'failed'`)
- [x] Enable RLS and create policies (AC: 2, 3)
  - [x] User-scoped tables: `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` + `CREATE POLICY ... USING (user_id = auth.uid())`
  - [x] Public read tables: `CREATE POLICY "public_read" ON products FOR SELECT TO authenticated USING (true)`
  - [x] Service-role write tables: products/batches/nutritional_tables INSERT/UPDATE require `auth.role() = 'service_role'`
- [x] Configure Supabase client in `apps/mobile/lib/supabase/client.ts` (AC: 4)
  - [x] Install: `@supabase/supabase-js`, `expo-secure-store`
  - [x] Use `createClient(SUPABASE_URL, SUPABASE_ANON_KEY)` with `AsyncStorage` adapter for session persistence
  - [x] Export typed client with database type inference (use `supabase gen types typescript`)
- [x] Configure Supabase client in `apps/api/` (AC: 4)
  - [x] `src/common/supabase/supabase.service.ts` — NestJS injectable service wrapping `createClient` with `SUPABASE_SERVICE_KEY` (service role)
  - [x] Register as provider in `AppModule`
- [x] Add `supabase/config.toml` for local development with Supabase CLI
- [x] Document migration run steps in `supabase/README.md`

### Review Findings

- [x] [Review][Patch] FK de `user_goals` aponta para `user_profiles` [supabase/migrations/001_initial_schema.sql:101]
- [x] [Review][Patch] Falta de guardas em DELETE para tabelas públicas [supabase/migrations/001_initial_schema.sql:110-142]
- [x] [Review][Patch] Política de `recipe_items` usa subquery [supabase/migrations/001_initial_schema.sql:103]
- [x] [Review][Patch] Falta de validação em `nutritional_snapshot` [supabase/migrations/001_initial_schema.sql:56]
- [x] [Review][Patch] Falta de check de envs no Mobile [apps/mobile/lib/supabase/client.ts:5-6]
- [x] [Review][Patch] Falta de check de envs no NestJS [apps/api/src/common/supabase/supabase.service.ts:11-12]
- [x] [Review][Patch] Falta de política de Update para contribuidores [supabase/migrations/001_initial_schema.sql:133]

## Dev Notes

- **Migration file location:** `supabase/migrations/001_initial_schema.sql` at repo root (Supabase CLI convention). Run with `supabase db push` or `supabase migration up`.
- **Supabase client — mobile vs API:**
  - Mobile: uses `SUPABASE_ANON_KEY` (anon role) — RLS enforces user isolation
  - API: uses `SUPABASE_SERVICE_KEY` (service role) — bypasses RLS for trusted server operations; NEVER expose service key to client
- **Session persistence on mobile:** Use `expo-secure-store` as the storage adapter for Supabase Auth session so tokens survive app restarts.
  ```typescript
  import * as SecureStore from 'expo-secure-store';
  const supabase = createClient(url, anonKey, {
    auth: {
      storage: { getItem: SecureStore.getItemAsync, setItem: SecureStore.setItemAsync, removeItem: SecureStore.deleteItemAsync },
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    }
  });
  ```
- **RLS policy for `consumption_logs`:**
  ```sql
  CREATE POLICY "user_isolation" ON consumption_logs
    FOR ALL TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());
  ```
- **`nutritional_snapshot` column:** This `jsonb` column on `consumption_logs` stores a denormalized copy of the nutritional data at log time. This is intentional — product data can change, but logged history must reflect what the user actually ate.
- **`biological_sex` field:** Stores `'M'` or `'F'` — used for automatic deficit/excess alerts in Story 1.7 and Epic 3 consumption service.
- **`user_goals.active_from`:** Allows goal history. The active goal for a user is the one with the latest `active_from <= today`. Query: `ORDER BY active_from DESC LIMIT 1`.
- **TypeScript types:** After creating schema, run `supabase gen types typescript --project-id <id> > packages/shared/types/database.types.ts` and export from `@nutri-lens/shared`.
- **Dependency on Story 1.1:** Monorepo must exist. Dependency on Story 1.3: NestJS app must exist for `SupabaseService`.

### Full Schema (reference)

```sql
-- Auth managed by Supabase Auth (auth.users)

CREATE TABLE user_profiles (
  id              uuid PRIMARY KEY REFERENCES auth.users,
  weight_kg       numeric,
  height_cm       numeric,
  biological_sex  text CHECK (biological_sex IN ('M', 'F')),
  birth_year      integer, -- for minor restriction (FR77)
  plan            text DEFAULT 'free' CHECK (plan IN ('free', 'paid')),
  created_at      timestamptz DEFAULT now()
);

CREATE TABLE user_goals (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid REFERENCES user_profiles(id) ON DELETE CASCADE,
  daily_calories  numeric NOT NULL,
  daily_protein_g numeric NOT NULL,
  daily_carbs_g   numeric NOT NULL,
  daily_fat_g     numeric NOT NULL,
  daily_sodium_mg numeric,
  daily_fiber_g   numeric,
  active_from     date NOT NULL DEFAULT current_date
);

CREATE TABLE products (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ean             text UNIQUE,
  name            text NOT NULL,
  brand           text,
  category        text,
  created_at      timestamptz DEFAULT now()
);

CREATE TABLE product_batches (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id      uuid REFERENCES products(id) ON DELETE CASCADE,
  lot_number      text,
  production_date date
);

CREATE TABLE nutritional_tables (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id        uuid REFERENCES product_batches(id) ON DELETE CASCADE,
  source          text NOT NULL CHECK (source IN ('openfoodfacts', 'ocr_auto', 'manual')),
  serving_size_g  numeric NOT NULL,
  calories        numeric NOT NULL,
  protein_g       numeric NOT NULL,
  carbs_g         numeric NOT NULL,
  fat_g           numeric NOT NULL,
  sodium_mg       numeric,
  fiber_g         numeric,
  contributed_by  uuid REFERENCES auth.users,
  created_at      timestamptz DEFAULT now()
);

CREATE TABLE consumption_logs (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id               uuid REFERENCES auth.users NOT NULL,
  logged_at             timestamptz NOT NULL DEFAULT now(),
  product_id            uuid REFERENCES products(id),
  generic_food          text,
  quantity_g            numeric NOT NULL,
  nutritional_snapshot  jsonb NOT NULL CHECK (jsonb_typeof(nutritional_snapshot) = 'object')
);

CREATE TABLE recipes (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid REFERENCES auth.users NOT NULL,
  name            text NOT NULL,
  servings        integer DEFAULT 1,
  created_at      timestamptz DEFAULT now()
);

CREATE TABLE recipe_items (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id       uuid REFERENCES recipes(id) ON DELETE CASCADE,
  product_id      uuid REFERENCES products(id),
  quantity_g      numeric NOT NULL,
  is_zero_kcal    boolean DEFAULT false  -- for seasonings/zero-kcal additions
);

CREATE TABLE receipt_imports (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          uuid REFERENCES auth.users NOT NULL,
  nfce_url         text NOT NULL,
  state            text NOT NULL DEFAULT 'SC',
  status           text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'done', 'failed')),
  products_found   integer DEFAULT 0,
  products_missing integer DEFAULT 0,
  created_at       timestamptz DEFAULT now()
);
```

### Project Structure Notes

- Migration files: `supabase/migrations/*.sql` — named with numeric prefix for order
- Supabase CLI config: `supabase/config.toml` — local development
- Mobile client: `apps/mobile/lib/supabase/client.ts` — single export, used everywhere in mobile
- API client: `apps/api/src/common/supabase/supabase.service.ts` — NestJS injectable

### References

- [Source: architecture.md#12-data-model] — Full PostgreSQL schema
- [Source: architecture.md#12-row-level-security] — RLS policies
- [Source: architecture.md#13-authentication-flow] — JWT flow, service role usage
- [Source: epics.md#story-14-supabase-schema-rls-policies] — Acceptance criteria
- [Source: epics.md#additional-requirements] — `birth_year` for FR77 minor restriction

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

- Pre-existing TS error in `apps/api/src/main.ts:22` (FastifyCorsOptions `exactOptionalPropertyTypes`) confirmed pre-existing from Story 1.3 — not introduced by this story.
- Added `@nutri-lens/shared/*` path alias to `apps/api/tsconfig.json` and `jest.config.js` to support subpath exports (`@nutri-lens/shared/types/database.types`).

### Completion Notes List

- Created `supabase/migrations/001_initial_schema.sql` with all 9 tables, CHECK constraints, UNIQUE on `products.ean`, and complete RLS setup (enable + policies).
- RLS: user-scoped tables use `user_id = auth.uid()` FOR ALL; `recipe_items` uses subquery on `recipes`; public tables use `public_read` SELECT + `service_role_write/update` policies.
- Created `packages/shared/src/types/database.types.ts` — typed placeholder matching the migration schema. Export will be replaced by `supabase gen types typescript` output in CI.
- Added `./types/database.types` subpath export to `@nutri-lens/shared` package.json.
- Created `apps/mobile/lib/supabase/client.ts` — typed `SupabaseClient<Database>` with `expo-secure-store` for session persistence.
- Created `apps/api/src/common/supabase/supabase.service.ts` — NestJS injectable using `SUPABASE_SERVICE_KEY` (service role, bypasses RLS).
- Registered `SupabaseService` in `AppModule` providers + exports.
- All 7 tests pass (4 pre-existing + 3 new for SupabaseService). Mobile TypeScript compiles clean.

### File List

- supabase/migrations/001_initial_schema.sql (new)
- supabase/config.toml (new)
- supabase/README.md (new)
- packages/shared/src/types/database.types.ts (new)
- packages/shared/package.json (modified — added subpath export)
- packages/shared/dist/types/database.types.d.ts (generated)
- packages/shared/dist/types/database.types.js (generated)
- apps/mobile/lib/supabase/client.ts (new)
- apps/mobile/package.json (modified — added @supabase/supabase-js, expo-secure-store)
- apps/api/src/common/supabase/supabase.service.ts (new)
- apps/api/src/common/supabase/supabase.service.spec.ts (new)
- apps/api/src/app.module.ts (modified — registered SupabaseService)
- apps/api/tsconfig.json (modified — added @nutri-lens/shared/* path alias)
- apps/api/jest.config.js (modified — added @nutri-lens/shared/* moduleNameMapper)
- apps/api/package.json (modified — added @supabase/supabase-js)
- .env.example (modified — updated with EXPO_PUBLIC_ vars, removed SUPABASE_ANON_KEY)
- pnpm-lock.yaml (modified)

## Change Log

- 2026-05-06: Story 1.4 implemented — Supabase schema (9 tables + RLS), typed Database interface in @nutri-lens/shared, SupabaseService in NestJS API, Supabase client in mobile app.
