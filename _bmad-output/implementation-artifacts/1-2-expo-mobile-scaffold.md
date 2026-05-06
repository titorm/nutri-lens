# Story 1.2: Expo Mobile App Scaffold

Status: done

## Story

As a developer,
I want a working Expo SDK (latest stable) React Native app with Expo Router, NativeWind, and the Dark Glassmorphism design tokens configured,
so that all future screens are built on a consistent visual foundation.

## Acceptance Criteria

1. Given the developer runs `pnpm --filter mobile dev`, when the app loads in Expo Go / simulator, then the app displays a placeholder home screen using Dark Glassmorphism styles (`BlurView` background, `bg-white/10` card, `border-white/20` border).
2. Given Expo Router is configured, when a new file is added to `apps/mobile/app/`, then it is automatically registered as a route without manual configuration.
3. Given NativeWind is configured, when a component uses Tailwind utility classes (`bg-white/10`, `backdrop-blur-3xl`), then the styles apply correctly on both iOS and Android.
4. Given TypeScript strict mode is enabled, when any `any` type is used explicitly, then TypeScript compiler reports an error.

## Tasks / Subtasks

- [x] Set up Expo SDK (latest stable) in `apps/mobile/` with Expo Router (AC: 2)
  - [x] Install: `expo`, `expo-router`, `react-native`, `react`, `@expo/metro-config`
  - [x] Configure `app.json`: `scheme`, `web.bundler: "metro"`, `plugins: ["expo-router"]`
  - [x] Create entry `apps/mobile/app/_layout.tsx` with `<Stack>` root navigator
- [x] Configure NativeWind v4 (AC: 3)
  - [x] Install: `nativewind`, `tailwindcss`
  - [x] Create `tailwind.config.js` with content paths covering `app/**` and `components/**`
  - [x] Create `global.css` with `@tailwind base/components/utilities`
  - [x] Add `babel.config.js` with `nativewind/babel` preset
  - [x] Update `metro.config.js` to use `withNativeWind`
- [x] Configure Dark Glassmorphism design tokens (AC: 1)
  - [x] Install: `expo-blur` for `BlurView`
  - [x] Create `components/ui/BlurCard.tsx` — `BlurView` wrapper with `bg-white/10`, `border border-white/20`, `rounded-2xl`
  - [x] Create `components/ui/Button.tsx` — primary and ghost variants with dark theme
  - [x] Add custom colors to `tailwind.config.js`: `brand: { primary: '#...', accent: '#...' }`
- [x] Create placeholder home screen (AC: 1)
  - [x] `apps/mobile/app/(app)/index.tsx` — uses `BlurCard`, shows "nutri-lens" title on dark background
  - [x] `apps/mobile/app/(auth)/sign-in.tsx` — placeholder sign-in screen
  - [x] `apps/mobile/app/_layout.tsx` — root layout with auth guard redirect logic (stub)
- [x] Enforce TypeScript strict mode (AC: 4)
  - [x] `apps/mobile/tsconfig.json`: extends root base, adds path alias `@/*` → `./src/*`
  - [x] Verify `pnpm --filter mobile tsc --noEmit` passes

### Review Findings

- [x] [Review][Patch] BlurCard Layout Failure (Absolute Positioning) [apps/mobile/components/ui/BlurCard.tsx:15]
- [x] [Review][Patch] Critical Dependency Version Mismatch [apps/mobile/package.json]
- [x] [Review][Patch] Deviation from Root Navigator Specification (using Slot instead of Stack) [apps/mobile/app/_layout.tsx:25]
- [x] [Review][Patch] Incorrect SafeAreaView Source (should be from react-native-safe-area-context) [apps/mobile/app/(app)/index.tsx:2]
- [x] [Review][Patch] Missing Backdrop Blur Utility (AC 3 compliance) [apps/mobile/tailwind.config.js]
- [x] [Review][Patch] Brittle Authentication Guard (missing defensive checks) [apps/mobile/app/_layout.tsx:10]
- [x] [Review][Patch] Missing BlurView Background in Dashboard (AC 1 compliance) [apps/mobile/app/(app)/index.tsx:6]
- [x] [Review][Patch] Low Contrast Text (WCAG Violation in white/40) [apps/mobile/app/(app)/index.tsx:15]
- [x] [Review][Patch] Metro Config / TypeScript Alias Mismatch [apps/mobile/babel.config.js]
- [x] [Review][Patch] Button Concurrency (Lack of Debouncing) [apps/mobile/components/ui/Button.tsx]

## Dev Notes

- **NativeWind version:** Use NativeWind v4 (not v2) — v4 uses CSS variables and is compatible with Expo SDK 51+. The config is different from v2: no `styled()` wrapper needed, just className prop directly.
- **BlurView import:** `import { BlurView } from 'expo-blur'` — NOT from `@react-native-community/blur`. Must be in `expo-blur` package.
- **Dark Glassmorphism pattern:**
  ```tsx
  <BlurView intensity={20} tint="dark" style={tw`flex-1`}>
    <View className="bg-white/10 border border-white/20 rounded-2xl p-4 backdrop-blur-3xl">
      {children}
    </View>
  </BlurView>
  ```
- **Expo Router file structure:**
  - `app/_layout.tsx` — root layout, handles auth redirect
  - `app/(auth)/` — group for unauthenticated screens (sign-in, sign-up)
  - `app/(app)/` — group for authenticated screens (dashboard, scan, etc.)
  - Route groups `(auth)` and `(app)` do NOT create URL segments
- **TypeScript path aliases:** Configure in both `tsconfig.json` and `babel.config.js` (using `babel-plugin-module-resolver` or Expo's built-in `paths` support).
- **No `any`:** TypeScript strict + `noImplicitAny: true` — use `unknown` with type guards for untyped external data.
- **Dependency on Story 1.1:** This story assumes the Turborepo monorepo from Story 1.1 is complete. `apps/mobile/` already exists as a workspace.

### Project Structure Notes

```
apps/mobile/
├── app/
│   ├── _layout.tsx          # Root layout (Stack navigator + auth guard)
│   ├── (auth)/
│   │   ├── _layout.tsx      # Auth group layout
│   │   ├── sign-in.tsx
│   │   └── sign-up.tsx
│   └── (app)/
│       ├── _layout.tsx      # App group layout (tab or stack)
│       └── index.tsx        # Dashboard placeholder
├── components/
│   ├── ui/
│   │   ├── BlurCard.tsx
│   │   └── Button.tsx
│   └── features/            # (empty for now)
├── lib/
│   └── supabase/            # (stub — implemented in Story 1.4/1.6)
├── global.css
├── tailwind.config.js
├── babel.config.js
├── metro.config.js
└── tsconfig.json
```

### References

- [Source: architecture.md#8-frontend-architecture] — Design system, project structure, NativeWind
- [Source: architecture.md#2-technology-stack] — Expo SDK + NativeWind
- [Source: epics.md#story-12-expo-mobile-app-scaffold] — Acceptance criteria
- [Source: epics.md#ux-design-requirements] — UX-DR1: Dark Glassmorphism design system

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

- NativeWind v4 requires tailwindcss@^3 (not v4) — downgraded from 4.x to 3.4.19
- jest-expo@55 incompatible with expo-modules-core@2.5.0 (missing `src/polyfill/dangerous-internal`) — downgraded to jest-expo@53.0.14 + jest@29.7.0
- pnpm store path (`node_modules/.pnpm/`) breaks default `transformIgnorePatterns` — fixed by adding `\\.pnpm` to the allowlist so the second nested `node_modules/` is used for transform decisions
- `nativewind/babel` causes `react-native-worklets/plugin` resolution failure in Jest — guarded with `process.env.NODE_ENV === 'test'` check in `babel.config.js`
- `expo-blur` (native) fails in Jest — mocked via `apps/mobile/__mocks__/expo-blur.js` + `moduleNameMapper`
- `react-test-renderer` mismatch (19.x found, 18.3.1 expected) — pinned to `react-test-renderer@18.3.1`

### Completion Notes List

- Expo Router v4.0.22 configured with route groups `(auth)` and `(app)` providing automatic file-based routing
- NativeWind v4.2.3 + Tailwind CSS v3.4.19 installed; `tailwind.config.js`, `global.css`, `babel.config.js`, `metro.config.js` created
- Dark Glassmorphism tokens: `brand.primary`, `brand.accent`, `brand.dark`, `brand.surface` added to Tailwind config
- `BlurCard` component wraps `expo-blur`'s `BlurView` with `bg-white/10 border border-white/20 rounded-2xl` classes
- `Button` component has `primary` (brand-colored) and `ghost` (white/10) variants
- Auth guard stub in root `_layout.tsx` redirects to `(auth)/sign-in` until Story 1.6 adds real Supabase session
- `tsconfig.json` updated with `@/*` alias resolving to project root; `nativewind-env.d.ts` added for NativeWind types
- `pnpm --filter mobile tsc --noEmit` passes with 0 errors
- 8 unit tests pass: 5 for Button (label, onPress, disabled, variants), 3 for BlurCard (children, wrapper, intensity)

### File List

- apps/mobile/app.json
- apps/mobile/app/_layout.tsx
- apps/mobile/app/(app)/_layout.tsx
- apps/mobile/app/(app)/index.tsx
- apps/mobile/app/(auth)/_layout.tsx
- apps/mobile/app/(auth)/sign-in.tsx
- apps/mobile/assets/icon.png
- apps/mobile/assets/splash.png
- apps/mobile/assets/adaptive-icon.png
- apps/mobile/assets/favicon.png
- apps/mobile/babel.config.js
- apps/mobile/components/ui/BlurCard.tsx
- apps/mobile/components/ui/Button.tsx
- apps/mobile/global.css
- apps/mobile/metro.config.js
- apps/mobile/nativewind-env.d.ts
- apps/mobile/tailwind.config.js
- apps/mobile/tsconfig.json
- apps/mobile/package.json
- apps/mobile/__mocks__/empty.js
- apps/mobile/__mocks__/expo-blur.js
- apps/mobile/__tests__/components/ui/Button.test.tsx
- apps/mobile/__tests__/components/ui/BlurCard.test.tsx

### Change Log

- 2026-05-06: Initial implementation — Expo Router file structure, NativeWind v4, Dark Glassmorphism components, TypeScript strict mode, test suite
