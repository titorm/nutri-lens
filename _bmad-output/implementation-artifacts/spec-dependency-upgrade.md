---
title: 'Dependency Upgrade — Expo 55 + All Stable Updates'
type: 'chore'
created: '2026-05-14'
status: 'done'
baseline_commit: '4df8937fafa31bf4e0e032dcdb9da5dac80651b6'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Project dependencies are behind their latest stable versions, with Expo 53 being the most significant gap (latest is 55). Running the project may yield compatibility warnings and missed bug fixes.

**Approach:** Upgrade all packages to their latest stable versions in a coordinated way: Expo SDK upgrade first (which drives react, react-native, and all @expo/* packages), then NestJS patch, supabase, and tooling. tailwindcss stays on 3.x (NativeWind 4 incompatible with v4). TypeScript stays on 5.x (v6 is beta). jest stays on 29.x.

## Boundaries & Constraints

**Always:**
- Keep tailwindcss at 3.x — NativeWind 4 does not support Tailwind v4
- Keep TypeScript at 5.x — TypeScript 6 is still in beta
- Keep jest at 29.x — jest 30 is major with breaking changes; test suite must pass
- After any package.json edit, run `pnpm install` before proceeding to next batch
- All existing tests must pass after upgrade

**Ask First:**
- If expo-router 5 introduces breaking changes to file-based routing that require screen file refactors beyond metadata/option changes

**Never:**
- Upgrade NativeWind beyond 4.x in this task
- Upgrade to Tailwind v4
- Upgrade to TypeScript 6
- Upgrade to jest 30
- Modify app business logic

</frozen-after-approval>

## Code Map

- `apps/mobile/package.json` -- mobile dependencies (expo, RN, react, all @expo/* packages, nativewind)
- `apps/api/package.json` -- API dependencies (@nestjs/*, supabase, fastify)
- `packages/shared/package.json` -- shared package (zod, typescript devDep)
- `package.json` (root) -- turbo devDep
- `apps/mobile/babel.config.js` -- uses babel-preset-expo + nativewind/babel; may need update for expo 55
- `apps/mobile/metro.config.js` -- uses withNativeWind; check for expo 55 API changes
- `apps/mobile/app.json` -- Expo config; newArchEnabled may affect upgrade path

## Tasks & Acceptance

**Execution:**

- [ ] `apps/mobile/package.json` -- Upgrade expo to `~55.0.24`, expo-router to `~5.1.11`, expo-auth-session to `~6.2.1`, expo-blur to `~14.1.5`, expo-constants to `~17.1.8`, expo-linking to `~7.1.7`, expo-local-authentication to `~16.0.5`, expo-secure-store to `~14.2.4`, expo-web-browser to `~14.2.0`, react to `19.0.0`, react-native to `0.79.6`, react-native-safe-area-context to `~5.4.0`, react-native-screens to `~4.11.1`, @types/react to `~19.0.10`, jest-expo to `~55.0.17` -- coordinate SDK55 versions per `pnpm exec expo install --check`
- [ ] `package.json` (root) -- Upgrade turbo to `^2.9.12` -- patch update
- [ ] `apps/api/package.json` -- Upgrade @nestjs/common, @nestjs/core, @nestjs/platform-fastify to `^11.1.21`; @nestjs/cli, @nestjs/schematics, @nestjs/testing to latest 11.x; @supabase/supabase-js to `^2.105.4` -- patch/minor updates
- [ ] `apps/mobile/babel.config.js` -- Verify no breaking changes for expo 55; update if expo 55 changes babel-preset-expo API -- keep nativewind/babel conditional on non-test env
- [ ] `apps/mobile/metro.config.js` -- Verify withNativeWind API unchanged for expo 55; update if needed
- [ ] `apps/mobile/app.json` -- Verify sdkVersion field if present; update to 55 if needed
- [ ] run `pnpm install` at repo root after all package.json edits -- sync lockfile
- [ ] run `pnpm exec expo install --check` in apps/mobile -- confirm no remaining version mismatches
- [ ] Fix any TypeScript or import errors introduced by expo-router 4→5 migration (e.g., renamed exports, router API changes) -- scan apps/mobile/app/ and apps/mobile/components/ for affected usages
- [ ] Fix any React 18→19 breaking changes (e.g., removed ReactDOM.render, changed types) -- scan for affected usages
- [ ] run `pnpm run build --filter=@nutri-lens/api` -- must succeed with zero errors
- [ ] run `pnpm run type-check --filter=@nutri-lens/mobile` -- must succeed with zero errors
- [ ] run `pnpm run test --filter=@nutri-lens/mobile` -- all tests must pass
- [ ] run `pnpm run test --filter=@nutri-lens/api` -- all tests must pass

**Acceptance Criteria:**
- Given all package.json files updated, when `pnpm install` runs, then no peer dependency errors
- Given expo 55 installed, when `pnpm exec expo install --check` runs in apps/mobile, then output shows no mismatches
- Given upgraded deps, when `pnpm run type-check` runs on mobile and API, then zero TypeScript errors
- Given upgraded deps, when `pnpm run test` runs on mobile and API, then all tests pass
- Given upgraded deps, when `pnpm run build --filter=@nutri-lens/api` runs, then build succeeds

## Verification

**Commands:**
- `cd apps/mobile && pnpm exec expo install --check` -- expected: "All packages are compatible"
- `pnpm run type-check --filter=@nutri-lens/mobile` -- expected: exit 0, no errors
- `pnpm run type-check --filter=@nutri-lens/api` -- expected: exit 0, no errors
- `pnpm run test --filter=@nutri-lens/mobile` -- expected: all tests pass
- `pnpm run test --filter=@nutri-lens/api` -- expected: all tests pass
- `pnpm run build --filter=@nutri-lens/api` -- expected: build succeeds
