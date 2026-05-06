# Story 1.3: NestJS API Scaffold

Status: review

## Story

As a developer,
I want a working NestJS API with proper module structure (auth, receipts, ocr, products, consumption, recipes, common), TypeScript strict mode, and global exception filter,
so that all future API features are built on a consistent, well-layered architecture.

## Acceptance Criteria

1. Given the developer runs `pnpm --filter api dev`, when the API starts, then `GET /health` returns `{ status: 'ok' }` with HTTP 200.
2. Given the module structure exists (`auth/`, `receipts/`, `ocr/`, `products/`, `consumption/`, `recipes/`, `common/`), when a new feature is added, then it follows the Controller → Service → Repository pattern with DTOs in `common/dto/`.
3. Given the global exception filter is configured, when an unhandled exception occurs, then the API returns a structured JSON error response (not a raw stack trace).
4. Given TypeScript strict mode is enabled (`"strict": true`), when any `any` type is used explicitly, then TypeScript compiler reports an error.

## Tasks / Subtasks

- [x] Initialize NestJS app in `apps/api/` (AC: 1)
  - [x] `nest new` scaffold or manual: `@nestjs/core`, `@nestjs/common`, `@nestjs/platform-fastify` (use Fastify, not Express — better performance on GCP Cloud Run)
  - [x] `package.json`: `"name": "@nutri-lens/api"`
  - [x] Configure `main.ts`: Fastify adapter, global prefix `/api/v1`, CORS enabled, listen on `PORT` env var (default 3000)
- [x] Create `GET /health` endpoint (AC: 1)
  - [x] `src/health/health.controller.ts` — returns `{ status: 'ok' }` with no auth guard
  - [x] Register in `AppModule`
- [x] Scaffold all feature modules as empty shells (AC: 2)
  - [x] `auth/auth.module.ts` — imports AuthGuard
  - [x] `receipts/receipts.module.ts` + `.controller.ts` + `.service.ts`
  - [x] `ocr/ocr.module.ts` + `.controller.ts` + `.service.ts`
  - [x] `products/products.module.ts` + `.controller.ts` + `.service.ts` + `.repository.ts`
  - [x] `consumption/consumption.module.ts` + `.controller.ts` + `.service.ts` + `.repository.ts`
  - [x] `recipes/recipes.module.ts` + `.controller.ts` + `.service.ts` + `.repository.ts`
  - [x] `common/guards/auth.guard.ts` — stub (JWT verification implemented in Story 1.6)
  - [x] `common/filters/all-exceptions.filter.ts` — global exception filter (AC: 3)
  - [x] `common/interceptors/logging.interceptor.ts` — stub for structured logging
- [x] Configure global exception filter (AC: 3)
  - [x] Returns: `{ statusCode, message, timestamp, path }` — never exposes stack trace in production
  - [x] Register globally in `main.ts` via `app.useGlobalFilters(new AllExceptionsFilter())`
- [x] Configure class-validator globally (AC: 2)
  - [x] `app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))`
- [x] TypeScript strict mode (AC: 4)
  - [x] `tsconfig.json`: `"strict": true`, `"noImplicitAny": true`, extends root base config
  - [x] Verify `pnpm --filter api tsc --noEmit` passes
- [x] Environment configuration
  - [x] Install `@nestjs/config`, create `ConfigModule.forRoot({ isGlobal: true })`
  - [x] `.env.example`: `PORT`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `SUPABASE_ANON_KEY`, `SUPABASE_JWT_SECRET`

## Dev Notes

- **Fastify, not Express:** Use `@nestjs/platform-fastify` — better performance on GCP Cloud Run stateless pods. Import `FastifyAdapter` from `@nestjs/platform-fastify`.
- **Global prefix:** All routes under `/api/v1` — e.g., `/api/v1/health`, `/api/v1/products`.
- **Layering rule (hard constraint):**
  - Controller: parse HTTP, validate DTO, call service, return response — NO business logic
  - Service: domain operations, business rules — NO direct DB calls
  - Repository: DB queries via Supabase client — NO business logic
  - DTOs live in `common/dto/` — use `class-validator` decorators
- **Exception filter response shape:**
  ```json
  { "statusCode": 404, "message": "Product not found", "timestamp": "2026-04-30T...", "path": "/api/v1/products/123" }
  ```
  Never expose `stack` in non-development environments. Check `process.env.NODE_ENV !== 'production'`.
- **Dependency on Story 1.1:** `apps/api/` workspace must exist (from Story 1.1).
- **Supabase client:** Not yet implemented (Story 1.4). Stub repositories return empty data.
- **No `any`:** All DTOs use typed class-validator decorators. `unknown` + type guards for external API responses.

### Project Structure Notes

```
apps/api/src/
├── main.ts                          # Fastify bootstrap, global config
├── app.module.ts                    # Root module
├── health/
│   ├── health.controller.ts         # GET /health
│   └── health.module.ts
├── auth/
│   └── auth.module.ts
├── receipts/
│   ├── receipts.module.ts
│   ├── receipts.controller.ts
│   └── receipts.service.ts
├── ocr/
│   ├── ocr.module.ts
│   ├── ocr.controller.ts
│   └── ocr.service.ts
├── products/
│   ├── products.module.ts
│   ├── products.controller.ts
│   ├── products.service.ts
│   └── products.repository.ts
├── consumption/
│   ├── consumption.module.ts
│   ├── consumption.controller.ts
│   ├── consumption.service.ts
│   └── consumption.repository.ts
├── recipes/
│   ├── recipes.module.ts
│   ├── recipes.controller.ts
│   ├── recipes.service.ts
│   └── recipes.repository.ts
└── common/
    ├── guards/
    │   └── auth.guard.ts
    ├── interceptors/
    │   └── logging.interceptor.ts
    ├── filters/
    │   └── all-exceptions.filter.ts
    └── dto/                         # Shared DTOs (empty for now)
```

### References

- [Source: architecture.md#11-backend-architecture] — Module structure, layering rules, Fastify choice
- [Source: architecture.md#9-2-layering-rules] — Controller/Service/Repository contract
- [Source: epics.md#story-13-nestjs-api-scaffold] — Acceptance criteria
- [Source: architecture.md#14-non-functional-requirements] — Scalability: stateless GCP Cloud Run

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

- Fastify Adapter with `setGlobalPrefix` prefixes routes correctly — NestJS logs confirmed `/api/v1/health` mapped at startup.
- `tsconfig.json` at project root (`tsconfig.base.json`) already includes `strict: true`, `noImplicitAny: true` — API inherits via `tsconfig.base-node.json`.
- `app.controller.ts` (from Story 1.1 scaffold) removed — health endpoint moved to `health/health.controller.ts`.
- `common/common.module.ts` and `common/.gitkeep` removed as they were unused placeholders.

### Completion Notes List

- Implemented `GET /api/v1/health` endpoint returning `{ status: 'ok' }` — verified via live curl against built artifact.
- All 7 feature module directories scaffolded with Controller + Service (+ Repository for products, consumption, recipes).
- `AllExceptionsFilter` returns `{ statusCode, message, timestamp, path }` — never exposes stack trace.
- `ConfigModule.forRoot({ isGlobal: true })` added; `.env.example` created with all required env vars.
- `ValidationPipe` registered globally with `whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`.
- TypeScript strict mode confirmed: `pnpm --filter api type-check` passes clean.
- 4 unit tests added (HealthController + AllExceptionsFilter — 3 scenarios), all passing.

### File List

apps/api/src/main.ts
apps/api/src/app.module.ts
apps/api/src/health/health.controller.ts
apps/api/src/health/health.controller.spec.ts
apps/api/src/health/health.module.ts
apps/api/src/auth/auth.module.ts
apps/api/src/receipts/receipts.module.ts
apps/api/src/receipts/receipts.controller.ts
apps/api/src/receipts/receipts.service.ts
apps/api/src/ocr/ocr.module.ts
apps/api/src/ocr/ocr.controller.ts
apps/api/src/ocr/ocr.service.ts
apps/api/src/products/products.module.ts
apps/api/src/products/products.controller.ts
apps/api/src/products/products.service.ts
apps/api/src/products/products.repository.ts
apps/api/src/consumption/consumption.module.ts
apps/api/src/consumption/consumption.controller.ts
apps/api/src/consumption/consumption.service.ts
apps/api/src/consumption/consumption.repository.ts
apps/api/src/recipes/recipes.module.ts
apps/api/src/recipes/recipes.controller.ts
apps/api/src/recipes/recipes.service.ts
apps/api/src/recipes/recipes.repository.ts
apps/api/src/common/guards/auth.guard.ts
apps/api/src/common/filters/all-exceptions.filter.ts
apps/api/src/common/filters/all-exceptions.filter.spec.ts
apps/api/src/common/interceptors/logging.interceptor.ts
apps/api/.env.example
apps/api/jest.config.js
apps/api/package.json
Status: done

## Story
...
- [x] [Review][Decision] AuthGuard "Fail-Open" — O stub do AuthGuard retorna true por padrão. Para maior segurança, o ideal seria "fail-closed" (retornar false), mas como a implementação real é o próximo passo (Story 1.6), precisamos confirmar se mantemos o stub liberado para desenvolvimento inicial.
- [x] [Review][Decision] Diretório DTO Ausente — A especificação exige src/common/dto/, mas o diretório não foi criado no scaffold. Devemos criá-lo agora ou aguardar a primeira funcionalidade que o utilize?
- [x] [Review][Patch] Fragilidade no Filtro de Exceções [apps/api/src/common/filters/all-exceptions.filter.ts]
- [x] [Review][Patch] Lógica de Porta no Startup [apps/api/src/main.ts]
- [x] [Review][Patch] Injeção de Dependência no main.ts [apps/api/src/main.ts]
- [x] [Review][Patch] CORS Irrestrito [apps/api/src/main.ts]
- [x] [Review][Patch] Exposição de Stack Trace [apps/api/src/common/filters/all-exceptions.filter.ts]
- [x] [Review][Defer] Interceptor de Logging [apps/api/src/common/interceptors/logging.interceptor.ts] — deferred, pre-existing
## Change Log

- 2026-05-06: Initial implementation — NestJS API scaffold complete with Fastify adapter, global prefix `/api/v1`, AllExceptionsFilter, ValidationPipe, ConfigModule, all feature module stubs, health endpoint, TypeScript strict mode verified.
