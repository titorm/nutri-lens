# Story 1.3: NestJS API Scaffold

Status: ready-for-dev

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

- [ ] Initialize NestJS app in `apps/api/` (AC: 1)
  - [ ] `nest new` scaffold or manual: `@nestjs/core`, `@nestjs/common`, `@nestjs/platform-fastify` (use Fastify, not Express — better performance on GCP Cloud Run)
  - [ ] `package.json`: `"name": "@nutri-lens/api"`
  - [ ] Configure `main.ts`: Fastify adapter, global prefix `/api/v1`, CORS enabled, listen on `PORT` env var (default 3000)
- [ ] Create `GET /health` endpoint (AC: 1)
  - [ ] `src/health/health.controller.ts` — returns `{ status: 'ok' }` with no auth guard
  - [ ] Register in `AppModule`
- [ ] Scaffold all feature modules as empty shells (AC: 2)
  - [ ] `auth/auth.module.ts` — imports AuthGuard
  - [ ] `receipts/receipts.module.ts` + `.controller.ts` + `.service.ts`
  - [ ] `ocr/ocr.module.ts` + `.controller.ts` + `.service.ts`
  - [ ] `products/products.module.ts` + `.controller.ts` + `.service.ts` + `.repository.ts`
  - [ ] `consumption/consumption.module.ts` + `.controller.ts` + `.service.ts` + `.repository.ts`
  - [ ] `recipes/recipes.module.ts` + `.controller.ts` + `.service.ts` + `.repository.ts`
  - [ ] `common/guards/auth.guard.ts` — stub (JWT verification implemented in Story 1.6)
  - [ ] `common/filters/all-exceptions.filter.ts` — global exception filter (AC: 3)
  - [ ] `common/interceptors/logging.interceptor.ts` — stub for structured logging
- [ ] Configure global exception filter (AC: 3)
  - [ ] Returns: `{ statusCode, message, timestamp, path }` — never exposes stack trace in production
  - [ ] Register globally in `main.ts` via `app.useGlobalFilters(new AllExceptionsFilter())`
- [ ] Configure class-validator globally (AC: 2)
  - [ ] `app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))`
- [ ] TypeScript strict mode (AC: 4)
  - [ ] `tsconfig.json`: `"strict": true`, `"noImplicitAny": true`, extends root base config
  - [ ] Verify `pnpm --filter api tsc --noEmit` passes
- [ ] Environment configuration
  - [ ] Install `@nestjs/config`, create `ConfigModule.forRoot({ isGlobal: true })`
  - [ ] `.env.example`: `PORT`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `SUPABASE_ANON_KEY`, `SUPABASE_JWT_SECRET`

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
│   └── health.controller.ts         # GET /health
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

_to be filled by dev agent_

### Debug Log References

### Completion Notes List

### File List
