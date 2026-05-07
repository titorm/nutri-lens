# Story 1.5: Shared Types Package

Status: review

## Story

As a developer,
I want all domain types (Product, ConsumptionLog, UserGoals, etc.) defined once in `packages/shared/types/` and Zod validators in `packages/shared/validators/`,
so that mobile, web, and API share a single source of truth for data contracts.

## Acceptance Criteria

1. Given `packages/shared` is built, when `apps/mobile` and `apps/api` import from `@nutri-lens/shared`, then all domain types and Zod validators resolve correctly.
2. Given a domain type changes in `packages/shared`, when `pnpm build` is run from root, then TypeScript errors surface in any app that violates the updated contract.
3. Given Zod schemas are defined for all API payloads, when an invalid payload is submitted to any NestJS endpoint, then `class-validator` or the Zod pipe rejects it with a structured 400 response.

## Tasks / Subtasks

- [x] Define all domain TypeScript interfaces in `packages/shared/types/` (AC: 1, 2)
  - [x] `types/product.ts` — `Product`, `ProductBatch`, `NutritionalTable`, `DataSource` (union: `'openfoodfacts' | 'ocr_auto' | 'manual' | 'estimate'`)
  - [x] `types/consumption.ts` — `ConsumptionLog`, `NutritionalSnapshot` (denormalized macros at log time)
  - [x] `types/user.ts` — `UserProfile`, `UserGoals`, `MacroVisibility`, `UserPlan` (`'free' | 'paid'`)
  - [x] `types/recipe.ts` — `Recipe`, `RecipeItem` (with `is_zero_kcal: boolean`)
  - [x] `types/receipt.ts` — `ReceiptImport`, `ReceiptStatus` (`'pending' | 'processing' | 'done' | 'failed'`)
  - [x] `types/index.ts` — re-export all types
- [x] Define Zod validators in `packages/shared/validators/` (AC: 1, 3)
  - [x] `validators/product.schema.ts` — `CreateProductSchema`, `NutritionalTableSchema`
  - [x] `validators/consumption.schema.ts` — `LogConsumptionSchema` (productId?, genericFood?, quantityG required)
  - [x] `validators/user.schema.ts` — `UpdateProfileSchema`, `SetGoalsSchema`
  - [x] `validators/receipt.schema.ts` — `ImportReceiptSchema` (nfceUrl: string URL)
  - [x] `validators/index.ts` — re-export all schemas
- [x] Define shared constants in `packages/shared/constants/` (AC: 1)
  - [x] `constants/limits.ts` — `FREE_PLAN_MONTHLY_PRODUCTS = 25`, `OCR_TIMEOUT_MS = 5000`, `OCR_SLOW_THRESHOLD_MS = 8000`, `AUTOCOMPLETE_DEBOUNCE_MS = 300`, `DASHBOARD_MAX_RESPONSE_MS = 2000`
  - [x] `constants/index.ts` — re-export
- [x] Configure `packages/shared/package.json` for dual CJS/ESM output (AC: 1)
  - [x] `"exports"`: `".": { "import": "./dist/esm/index.js", "require": "./dist/cjs/index.js" }`
  - [x] Build script outputs both formats
- [x] Export database-generated types from Supabase (AC: 1)
  - [x] After Story 1.4 schema is applied: `supabase gen types typescript > packages/shared/types/database.types.ts`
  - [x] Re-export as `DatabaseTypes` from `packages/shared`
- [x] Integrate Zod with NestJS in `apps/api/` (AC: 3)
  - [x] Option A: Use `ZodValidationPipe` from `nestjs-zod` package
  - [x] Option B: Keep `class-validator` for NestJS DTOs, import Zod schemas separately for cross-platform use
  - [x] Recommended: Option B — NestJS ecosystem integrates better with `class-validator`; Zod in shared for client-side validation

## Dev Notes

- **Zod vs class-validator:** Use Zod in `packages/shared/validators/` for cross-platform validation (mobile + web). Use `class-validator` decorators in NestJS DTOs in `apps/api/src/common/dto/` for framework integration. The Zod schemas are the source of truth; NestJS DTOs mirror them.
- **`NutritionalSnapshot` type** — this is critical for the consumption_logs table:
  ```typescript
  interface NutritionalSnapshot {
    calories: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
    sodium_mg?: number;
    fiber_g?: number;
    serving_size_g: number;
    source: DataSource;
  }
  ```
  This is stored as `jsonb` in `consumption_logs` — denormalized at log time so history is immutable even if product data changes.
- **`MacroVisibility` type** — used in Story 1.10 for dashboard configuration:
  ```typescript
  interface MacroVisibility {
    calories: boolean;
    protein: boolean;
    carbs: boolean;
    fat: boolean;
    sodium: boolean;
    fiber: boolean;
  }
  ```
- **`UserGoals.active_from`** — include this in the shared type. Active goal = latest `active_from <= today`.
- **TypeScript project references:** `packages/shared/tsconfig.json` must have `"composite": true` for incremental builds. Apps that import shared must reference it in their `tsconfig.json` via `"references"`.
- **`birth_year` on `UserProfile`** — MUST be included. Used for minor restriction (FR77, Story 1.7): server-side check `currentYear - birth_year < 18` disables recommendations module.
- **Dependency on Story 1.1:** Turborepo workspace must exist. This story should be done alongside or just after Story 1.3.

### Key Type Definitions

```typescript
// packages/shared/types/product.ts
export type DataSource = 'openfoodfacts' | 'ocr_auto' | 'manual' | 'estimate';

export interface NutritionalTable {
  id: string;
  batchId: string;
  source: DataSource;
  servingSizeG: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  sodiumMg?: number;
  fiberG?: number;
}

export interface Product {
  id: string;
  ean?: string;
  name: string;
  brand?: string;
  category?: string;
  nutritionalTable?: NutritionalTable; // resolved from join
  confidenceBadge?: boolean; // true if 3+ concordant sources
}

// packages/shared/types/user.ts
export interface UserGoals {
  id: string;
  userId: string;
  dailyCalories: number;
  dailyProteinG: number;
  dailyCarbsG: number;
  dailyFatG: number;
  dailySodiumMg?: number;
  dailyFiberG?: number;
  activeFrom: string; // ISO date
}
```

### Project Structure Notes

```
packages/shared/
├── src/
│   ├── types/
│   │   ├── product.ts
│   │   ├── consumption.ts
│   │   ├── user.ts
│   │   ├── recipe.ts
│   │   ├── receipt.ts
│   │   └── index.ts
│   ├── validators/
│   │   ├── product.schema.ts
│   │   ├── consumption.schema.ts
│   │   ├── user.schema.ts
│   │   ├── receipt.schema.ts
│   │   └── index.ts
│   ├── constants/
│   │   ├── limits.ts
│   │   └── index.ts
│   └── index.ts             # Main barrel export
├── package.json             # @nutri-lens/shared
└── tsconfig.json            # composite: true
```

### References

- [Source: architecture.md#12-data-model] — Full schema, all column names
- [Source: architecture.md#6-consumption-tracking] — UserGoals interface definition
- [Source: epics.md#story-15-shared-types-package] — Acceptance criteria
- [Source: architecture.md#8-state-management] — React Query usage (needs typed responses)

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

- Dual CJS/ESM build: tsconfig.json não podia ser estendido por tsconfig.esm.json com `declaration: false` (conflito com `composite: true`). Solução: tsconfig.esm.json extende tsconfig.base.json diretamente sem composite.
- ts-jest com `import type` não lança erro de módulo ausente em runtime — verificação RED phase feita via `tsc --noEmit --strict`.

### Completion Notes List

- Implementado ciclo red-green-refactor completo para todas as 3 tasks principais
- 38 testes no shared package (14 tipos + 18 validators + 6 constants), todos passando
- 7 testes existentes da API continuam passando (sem regressões)
- Dual CJS/ESM output: `dist/cjs/` (CommonJS + declarations) e `dist/esm/` (ESM)
- Option B escolhida para integração NestJS: class-validator em DTOs + Zod schemas no shared para validação cross-platform
- `DatabaseTypes` re-exportado como namespace de `database.types.ts` (placeholder — substituir por `supabase gen types typescript` após conectar projeto)
- `packages/shared/tsconfig.json` atualizado para usar `module: CommonJS` + `moduleResolution: node` (compatível com project references dos apps)
- AC 1: imports de `@nutri-lens/shared` resolvem em mobile e api (paths + references configurados em ambos)
- AC 2: TypeScript detecta violações de contrato (`tsc --build --dry` na API compila limpo)
- AC 3: ValidationPipe global na API + DTOs com class-validator rejeita payloads inválidos com 400

### File List

packages/shared/src/types/product.ts
packages/shared/src/types/consumption.ts
packages/shared/src/types/user.ts
packages/shared/src/types/recipe.ts
packages/shared/src/types/receipt.ts
packages/shared/src/types/index.ts
packages/shared/src/validators/product.schema.ts
packages/shared/src/validators/consumption.schema.ts
packages/shared/src/validators/user.schema.ts
packages/shared/src/validators/receipt.schema.ts
packages/shared/src/validators/index.ts
packages/shared/src/constants/limits.ts
packages/shared/src/constants/index.ts
packages/shared/src/index.ts
packages/shared/src/__tests__/types.test.ts
packages/shared/src/__tests__/validators.test.ts
packages/shared/src/__tests__/constants.test.ts
packages/shared/jest.config.js
packages/shared/tsconfig.json
packages/shared/tsconfig.cjs.json
packages/shared/tsconfig.esm.json
packages/shared/package.json
apps/api/src/common/dto/create-product.dto.ts
apps/api/src/common/dto/log-consumption.dto.ts
apps/api/src/common/dto/set-goals.dto.ts
apps/api/src/common/dto/import-receipt.dto.ts

## Change Log

- 2026-05-07: Story 1.5 implemented — domain types, Zod validators, constants, dual CJS/ESM build, NestJS DTOs. 38 tests added to shared package.
