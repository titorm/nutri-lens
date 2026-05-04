# Story 1.2: Expo Mobile App Scaffold

Status: ready-for-dev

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

- [ ] Set up Expo SDK (latest stable) in `apps/mobile/` with Expo Router (AC: 2)
  - [ ] Install: `expo`, `expo-router`, `react-native`, `react`, `@expo/metro-config`
  - [ ] Configure `app.json`: `scheme`, `web.bundler: "metro"`, `plugins: ["expo-router"]`
  - [ ] Create entry `apps/mobile/app/_layout.tsx` with `<Stack>` root navigator
- [ ] Configure NativeWind v4 (AC: 3)
  - [ ] Install: `nativewind`, `tailwindcss`
  - [ ] Create `tailwind.config.js` with content paths covering `app/**` and `components/**`
  - [ ] Create `global.css` with `@tailwind base/components/utilities`
  - [ ] Add `babel.config.js` with `nativewind/babel` preset
  - [ ] Update `metro.config.js` to use `withNativeWind`
- [ ] Configure Dark Glassmorphism design tokens (AC: 1)
  - [ ] Install: `expo-blur` for `BlurView`
  - [ ] Create `components/ui/BlurCard.tsx` — `BlurView` wrapper with `bg-white/10`, `border border-white/20`, `rounded-2xl`
  - [ ] Create `components/ui/Button.tsx` — primary and ghost variants with dark theme
  - [ ] Add custom colors to `tailwind.config.js`: `brand: { primary: '#...', accent: '#...' }`
- [ ] Create placeholder home screen (AC: 1)
  - [ ] `apps/mobile/app/(app)/index.tsx` — uses `BlurCard`, shows "nutri-lens" title on dark background
  - [ ] `apps/mobile/app/(auth)/sign-in.tsx` — placeholder sign-in screen
  - [ ] `apps/mobile/app/_layout.tsx` — root layout with auth guard redirect logic (stub)
- [ ] Enforce TypeScript strict mode (AC: 4)
  - [ ] `apps/mobile/tsconfig.json`: extends root base, adds path alias `@/*` → `./src/*`
  - [ ] Verify `pnpm --filter mobile tsc --noEmit` passes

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

_to be filled by dev agent_

### Debug Log References

### Completion Notes List

### File List
