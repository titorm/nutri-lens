# Story 1.1: Turborepo Monorepo Initialization

Status: ready-for-dev

## Story

As a developer,
I want a properly configured Turborepo monorepo with `apps/mobile/`, `apps/api/`, and `packages/shared/`,
so that all future development follows a consistent structure with shared types and zero code duplication between apps.

## Acceptance Criteria

1. Given the developer runs `pnpm install` from the repo root, when the command completes, then all workspaces resolve correctly and `pnpm --filter mobile dev`, `pnpm --filter api dev` each start their respective apps without errors.
2. Given the `packages/shared/` package exists, when `apps/mobile` imports a type from `@nutri-lens/shared`, then TypeScript resolves it correctly with strict mode enabled (`"strict": true` in tsconfig).
3. Given Turborepo pipeline is configured, when `pnpm build` is run from root, then `packages/shared` builds before `apps/mobile` and `apps/api` (correct dependency order).

## Tasks / Subtasks

- [ ] Initialize Turborepo root with `pnpm-workspace.yaml` listing `apps/*` and `packages/*` (AC: 1)
  - [ ] Create root `package.json` with `"packageManager": "pnpm@..."` and `turbo` as devDependency
  - [ ] Create `turbo.json` with pipeline: `build` depends on `^build`; `dev` has `cache: false`
- [ ] Scaffold `apps/mobile/` as Expo SDK (latest stable) app (AC: 1)
  - [ ] `package.json` with `"name": "@nutri-lens/mobile"` and Expo dependencies
  - [ ] `tsconfig.json` extending root config with `"strict": true`
- [ ] Scaffold `apps/api/` as NestJS app (AC: 1)
  - [ ] `package.json` with `"name": "@nutri-lens/api"` and NestJS dependencies
  - [ ] `tsconfig.json` extending root config with `"strict": true`
- [ ] Scaffold `packages/shared/` as a publishable TS library (AC: 2, 3)
  - [ ] `package.json` with `"name": "@nutri-lens/shared"`, `"main": "dist/index.js"`, `"types": "dist/index.d.ts"`
  - [ ] `tsconfig.json` with `"composite": true` for project references
  - [ ] `src/index.ts` exporting placeholder types
  - [ ] Build script: `tsc --build`
- [ ] Configure root `tsconfig.json` with project references to all packages (AC: 2, 3)
- [ ] Add `.env.example` at root listing required env vars: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_KEY`
- [ ] Verify `pnpm build` builds `packages/shared` before apps (AC: 3)

## Dev Notes

- **Package manager:** pnpm ONLY — never npm or yarn. Use `pnpm-workspace.yaml` for workspace config.
- **Turborepo pipeline:** `build` task must declare `dependsOn: ["^build"]` so shared builds first.
- **TypeScript strict:** Root `tsconfig.base.json` sets `"strict": true`, `"noImplicitAny": true`, `"strictNullChecks": true`. All app tsconfigs extend it.
- **Workspace names:** Use `@nutri-lens/mobile`, `@nutri-lens/api`, `@nutri-lens/shared` — these are the import paths.
- **No git commit** — commit is managed externally.
- **Greenfield project** — no existing code to migrate. Start from scratch.

### Project Structure Notes

- Root-level `package.json` is the Turborepo orchestrator — no app code lives here
- `packages/shared/` uses TypeScript project references (`"composite": true`) for incremental builds
- `apps/mobile/app.json` must declare `expo.name: "nutri-lens"` and `expo.slug: "nutri-lens"`

### References

- [Source: architecture.md#2-technology-stack] — Turborepo monorepo, pnpm, TypeScript
- [Source: architecture.md#8-frontend-architecture] — Mobile project structure
- [Source: architecture.md#9-web-dashboard-architecture] — Full monorepo layout
- [Source: epics.md#story-11-turborepo-monorepo-initialization] — Acceptance criteria

## Dev Agent Record

### Agent Model Used

_to be filled by dev agent_

### Debug Log References

### Completion Notes List

### File List
