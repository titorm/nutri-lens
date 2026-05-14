---
title: 'Fix Metro Unable to Resolve react-native-css-interop/jsx-runtime'
type: 'bugfix'
created: '2026-05-14'
status: 'done'
route: 'one-shot'
---

## Intent

**Problem:** After upgrading to Expo 55, the Metro bundler fails with `Unable to resolve "react-native-css-interop/jsx-runtime"`. The NativeWind v4 metro plugin calls `withCssInterop` from `react-native-css-interop/metro`, which injects runtime imports that Metro resolves from the app's own `node_modules` — but pnpm never hoisted `react-native-css-interop` to `apps/mobile/node_modules/` because it was only a transitive dependency.

**Approach:** Add `react-native-css-interop@0.2.3` as a direct dependency in `apps/mobile/package.json` so pnpm creates a symlink in `apps/mobile/node_modules/`, making the package and all its sub-paths (including `jsx-runtime`) resolvable by Metro.

## Suggested Review Order

- [`apps/mobile/package.json`](../../apps/mobile/package.json) — direct dep added (`react-native-css-interop: 0.2.3`)

## Design Notes

The root cause is pnpm's strict hoisting model: transitive deps are not symlinked into workspace packages unless declared directly. Metro resolves modules starting from the app directory, so it cannot follow the chain `nativewind → react-native-css-interop` without a direct symlink. Pinning to `0.2.3` (exact, no `^`) is intentional — this version must match what `nativewind@4.2.3` ships as its own dependency to avoid duplicate installs with conflicting peer resolutions.

## Spec Change Log
