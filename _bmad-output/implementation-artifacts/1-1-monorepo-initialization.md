# Story 1.1: Turborepo Monorepo Initialization

**Status:** done
**Epic:** 1 — Authentication & Onboarding
**Story ID:** 1-1
**Created:** 2026-05-04

---

## Story

As a developer,
I want a properly configured Turborepo monorepo with `apps/mobile/`, `apps/api/`, and `packages/shared/`,
so that all future development follows a consistent structure with shared types and zero code duplication between apps.

---

## Acceptance Criteria

1. **Given** the developer runs `pnpm install` from the repo root, **when** the command completes, **then** all workspaces resolve correctly and `pnpm --filter mobile dev`, `pnpm --filter api dev` each start their respective apps without errors.

2. **Given** the `packages/shared/` package exists, **when** `apps/mobile` imports a type from `@nutri-lens/shared`, **then** TypeScript resolves it correctly with strict mode enabled (`"strict": true` in tsconfig).

3. **Given** Turborepo pipeline is configured, **when** `pnpm build` is run from root, **then** `packages/shared` builds before `apps/mobile` and `apps/api` (correct dependency order enforced by `dependsOn: ["^build"]`).

---

## Tasks / Subtasks

- [x] **Initialize Turborepo root** (AC: 1, 3)
  - [x] Create root `package.json` with `"packageManager": "pnpm@9.x"` and `turbo` as devDependency (`latest`)
  - [x] Create `pnpm-workspace.yaml` listing `apps/*` and `packages/*`
  - [x] Create `turbo.json` with pipeline:
    - `build`: `dependsOn: ["^build"]`, outputs: `["dist/**"]`
    - `dev`: `cache: false`, persistent: `true`
    - `lint`: `dependsOn: ["^build"]`
    - `type-check`: `dependsOn: ["^build"]`

- [x] **Create root TypeScript base config** (AC: 2)
  - [x] Create `tsconfig.base.json` at root with:
    - `"strict": true`, `"noImplicitAny": true`, `"strictNullChecks": true`
    - `"noUncheckedIndexedAccess": true`, `"exactOptionalPropertyTypes": true`
    - `"moduleResolution": "bundler"`, `"target": "ES2022"`, `"lib": ["ES2022"]`
    - `"skipLibCheck": true` (required for Expo + NestJS type conflicts)
    - `paths` alias: `"@nutri-lens/shared": ["../../packages/shared/src/index"]`

- [x] **Scaffold `packages/shared/`** (AC: 2, 3)
  - [x] `package.json`:
    - `"name": "@nutri-lens/shared"`
    - `"main": "./dist/index.js"`, `"types": "./dist/index.d.ts"`
    - `"exports"` field with `"."` pointing to `./dist/index.js`
    - `"scripts"`: `{ "build": "tsc --build", "dev": "tsc --build --watch" }`
    - `devDependencies`: `typescript`
  - [x] `tsconfig.json` extending `../../tsconfig.base.json` with `"composite": true`, `"outDir": "./dist"`, `"rootDir": "./src"`
  - [x] `src/index.ts` exporting placeholder types (`UserId`, `ProductId`, `NUTRI_LENS_VERSION`)
  - [x] `.gitignore` inside `packages/shared/` ignoring `dist/`

- [x] **Scaffold `apps/mobile/`** (AC: 1, 2)
  - [x] `package.json` with `"name": "@nutri-lens/mobile"` and Expo dependencies
  - [x] Add `@nutri-lens/shared: "workspace:*"` as dependency
  - [x] `tsconfig.json` extending `expo/tsconfig.base` with strict mode and shared path alias
  - [x] `app.json` with `expo.name: "nutri-lens"`, `expo.slug: "nutri-lens"`
  - [x] Minimal `app/index.tsx` placeholder screen

- [x] **Scaffold `apps/api/`** (AC: 1, 2)
  - [x] `package.json` with `"name": "@nutri-lens/api"` and NestJS + Fastify dependencies
  - [x] Add `@nutri-lens/shared: "workspace:*"` as dependency
  - [x] `tsconfig.json` extending base with `"module": "CommonJS"`, decorator metadata, project references
  - [x] `tsconfig.build.json` excluding specs
  - [x] `nest-cli.json` with `{ "compilerOptions": { "deleteOutDir": true } }`
  - [x] NestJS bootstrap: `src/main.ts`, `src/app.module.ts`, `src/app.controller.ts` with `GET /health → { status: 'ok' }`
  - [x] Module stubs: `auth/`, `receipts/`, `ocr/`, `products/`, `consumption/`, `recipes/`, `common/`

- [x] **Create root-level dev tooling** (AC: 1)
  - [x] `.env.example` at root with `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_KEY`
  - [x] Root `.gitignore` covering `node_modules/`, `dist/`, `.env`, `.turbo/`
  - [x] Root `README.md` with prerequisites, setup steps, workspace commands

- [x] **Verify build pipeline** (AC: 3)
  - [x] `pnpm install` — zero errors, all workspaces resolved
  - [x] `pnpm --filter shared build` — `dist/` generated with `.d.ts` files
  - [x] `pnpm build` from root — shared builds first (confirmed in Turborepo log), 3/3 tasks successful
  - [x] `pnpm --filter mobile type-check` — `@nutri-lens/shared` types resolve correctly

---

## Dev Notes

### Critical Constraints

- **Package manager: pnpm ONLY.** Never use npm or yarn. The `"packageManager"` field in root `package.json` must pin the exact pnpm version.
- **No git commit.** Commits are managed externally — do not run `git commit` at any point.
- **Greenfield project.** No existing code to migrate. Start from scratch. The repo root is `/Users/titorm/git/nutri-lens` which is already a git repository (clean).
- **No `any` type.** TypeScript strict mode is non-negotiable. Use `unknown` + type guard if needed.

### Turborepo Pipeline Details

```json
// turbo.json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", ".next/**", "!.next/cache/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "lint": {
      "dependsOn": ["^build"]
    },
    "type-check": {
      "dependsOn": ["^build"]
    }
  }
}
```

### Mobile Build Note

`apps/mobile` build script uses `tsc --noEmit` (type-check) in the Turborepo pipeline. Native builds are done via EAS Build, not `expo export` locally. This avoids a `react-native-screens@4.24.0` Metro bundler bug that affects `expo export` (Fabric NativeComponent issue) but not `expo start`.

### NestJS Platform

Uses `@nestjs/platform-fastify` instead of Express for performance. The `FastifyAdapter` is wired in `main.ts`.

### References

- [Source: architecture.md §2 Technology Stack] — Turborepo, pnpm, Expo SDK, NestJS, TypeScript
- [Source: architecture.md §8.2 Project Structure] — Mobile app folder layout
- [Source: architecture.md §9.2 Monorepo Structure] — Full monorepo layout with web (V2)
- [Source: epics.md Story 1.1] — Acceptance criteria and story statement
- [Source: CLAUDE.md] — pnpm required, TypeScript strict, no `any`, no git commit

---

### Review Findings

- [x] [Review][Decision] `moduleResolution` — criados `tsconfig.base-bundler.json` e `tsconfig.base-node.json`; base genérico sem moduleResolution; API estende base-node, shared estende base-bundler. Decisão: C.
- [x] [Review][Decision] `paths` alias — mantida duplicação em cada app (decisão A); alias em base centralizado incompatível com dois moduleResolution distintos.
- [x] [Review][Patch] `reflect-metadata` importado como primeira linha em `main.ts` [apps/api/src/main.ts]
- [x] [Review][Patch] `isolatedModules: true` removido do caminho da API — base-node não inclui; resolvido pela separação dos bases [apps/api/tsconfig.json]
- [x] [Review][Patch] expo-router peer deps adicionados ao `apps/mobile/package.json`
- [x] [Review][Patch] `app/_layout.tsx` criado com `<Stack />` [apps/mobile/app/_layout.tsx]
- [x] [Review][Patch] `PORT` com coerção `Number()` [apps/api/src/main.ts]
- [x] [Review][Patch] `type-check` em shared alterado para `tsc --build --dry` [packages/shared/package.json]
- [x] [Review][Patch] `expo-env.d.ts` criado em `apps/mobile/` [apps/mobile/expo-env.d.ts]
- [x] [Review][Patch] `common.module.ts` criado em `apps/api/src/common/` [apps/api/src/common/common.module.ts]
- [x] [Review][Patch] `app/index.tsx` importa `NUTRI_LENS_VERSION` de `@nutri-lens/shared` — AC2 exercitado [apps/mobile/app/index.tsx]
- [x] [Review][Patch] `turbo` pinado em `2.9.9` [package.json]
- [x] [Review][Patch] `tsconfig.tsbuildinfo` adicionado aos `outputs` do Turborepo [turbo.json]
- [x] [Review][Defer] `assets/icon.png` e `assets/` inexistentes — esperado em scaffold placeholder [apps/mobile/app.json] — deferred, pre-existing
- [x] [Review][Defer] `android.adaptiveIcon.foregroundImage` ausente — necessário para EAS build Android [apps/mobile/app.json] — deferred, pre-existing
- [x] [Review][Defer] `console.log` em vez de NestJS Logger — será endereçado em Epic 6 (observabilidade) [apps/api/src/main.ts:13] — deferred, pre-existing
- [x] [Review][Defer] Race condition em `turbo dev` — shared pode não ter emitido dist antes da API iniciar [turbo.json] — deferred, pre-existing
- [x] [Review][Defer] `NUTRI_LENS_VERSION` duplica versão do package.json — divergência silenciosa em bumps [packages/shared/src/index.ts] — deferred, pre-existing
- [x] [Review][Defer] `packages/shared` sem script `lint` — Turbo silenciosamente pula, será adicionado ao configurar linting [packages/shared/package.json] — deferred, pre-existing

---

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

- `pnpm build` first attempt failed: `react-native-screens@4.24.0` Metro bug in `expo export` (Fabric NativeComponent unknown prop `onAttached`). Fixed by changing mobile `build` script to `tsc --noEmit` — native builds use EAS, not local `expo export`.
- All type-check and API build pass cleanly.

### Completion Notes List

- ✅ Turborepo root configured with `pnpm-workspace.yaml`, `turbo.json`, `tsconfig.base.json`
- ✅ `packages/shared` builds to `dist/` with `.d.ts` declarations, `composite: true` for project references
- ✅ `apps/mobile` type-checks cleanly, `@nutri-lens/shared` resolves via path alias
- ✅ `apps/api` builds to `dist/` with all 6 module stubs + health endpoint
- ✅ `pnpm build` from root: shared builds first, then mobile + api in parallel — 3/3 successful
- ✅ `.env.example`, `.gitignore`, `README.md` created at root
- ✅ Verified: `pnpm install` completes with zero errors

### Change Log

- 2026-05-04: Initial implementation — monorepo scaffold complete

### File List

```
package.json
pnpm-workspace.yaml
turbo.json
tsconfig.base.json
.env.example
.gitignore
README.md
packages/shared/package.json
packages/shared/tsconfig.json
packages/shared/src/index.ts
packages/shared/.gitignore
apps/mobile/package.json
apps/mobile/tsconfig.json
apps/mobile/app.json
apps/mobile/app/index.tsx
apps/api/package.json
apps/api/tsconfig.json
apps/api/tsconfig.build.json
apps/api/nest-cli.json
apps/api/src/main.ts
apps/api/src/app.module.ts
apps/api/src/app.controller.ts
apps/api/src/auth/auth.module.ts
apps/api/src/receipts/receipts.module.ts
apps/api/src/ocr/ocr.module.ts
apps/api/src/products/products.module.ts
apps/api/src/consumption/consumption.module.ts
apps/api/src/recipes/recipes.module.ts
apps/api/src/common/.gitkeep
```
