# Story 8.1: iOS WidgetKit Home Screen Widget

Status: ready-for-dev

## Story

As an iOS user,
I want a home screen widget showing my daily macro progress,
So that I can check my progress at a glance without opening the app.

## Acceptance Criteria

1. **Given** the user installs the nutri-lens widget on their iOS home screen, **When** they log a new meal in the app, **Then** the widget updates within the same background sync cycle (FR40)
2. **Given** the widget is active, **When** it refreshes in the background, **Then** it refreshes at least every 30 minutes with the latest consumption data
3. **Given** the user has configured visible macros (Story 1.10 `macro_visibility`), **When** the widget renders, **Then** it shows only the configured macros as progress bars
4. **Given** the user is not logged in, **When** the widget renders, **Then** it shows "Open nutri-lens to get started" — not an error or blank state
5. **Given** the widget is in a small size slot, **When** it renders, **Then** it shows calories only; medium size shows all configured macros

## Tasks / Subtasks

- [ ] Task 1: Expo Config Plugin for WidgetKit extension (AC: 1, 2)
  - [ ] Install `@bacons/apple-targets` or use `expo-widget-kit` plugin (check latest stable as of implementation)
  - [ ] Create `targets/widget/` directory with Swift `WidgetExtension.swift`
  - [ ] Configure `app.json` with the plugin to include the widget extension target
  - [ ] Add `App Group` entitlement (`group.com.nutrilens.shared`) to both main app and widget targets for shared `UserDefaults`

- [ ] Task 2: Shared data via App Groups `UserDefaults` (AC: 1, 2, 3, 4)
  - [ ] On every successful `POST /consumption` response: write widget data to shared `UserDefaults`
  - [ ] Data shape: `{ calories: { current, goal }, protein: { current, goal }, carbs: { current, goal }, fat: { current, goal }, visibleMacros: string[], lastUpdated: ISO8601 }`
  - [ ] Write via `NativeModules.SharedUserDefaults.set(key, JSON.stringify(data))` or Expo Modules API
  - [ ] Trigger `WidgetCenter.reloadAllTimelines()` after write via native module call

- [ ] Task 3: WidgetKit Swift implementation (AC: 2, 3, 4, 5)
  - [ ] `TimelineProvider` with `nextReloadDate = Date().addingTimeInterval(30 * 60)`
  - [ ] Read from App Group `UserDefaults` in `getTimeline()`
  - [ ] Small widget: calories only, circular progress ring
  - [ ] Medium widget: all configured macros, horizontal progress bars
  - [ ] Unauthenticated state: `WidgetEmptyView` with "Open nutri-lens" text
  - [ ] Dark color scheme matching Dark Glassmorphism: `Color(hex: "0D0D0D")` background, `Color.white.opacity(0.85)` text

- [ ] Task 4: EAS build configuration (AC: 1)
  - [ ] Update `eas.json` to include widget extension in build profiles
  - [ ] Ensure `DEVELOPMENT_TEAM` and `BUNDLE_IDENTIFIER_WIDGET` env vars set in EAS secrets
  - [ ] Test on physical device (WidgetKit does not work in simulator reliably)

## Dev Notes

### App Group Setup

```json
// app.json (Expo)
{
  "expo": {
    "ios": {
      "entitlements": {
        "com.apple.security.application-groups": ["group.com.nutrilens.shared"]
      }
    }
  }
}
```

Both the main app and widget extension targets need the same App Group identifier. The widget reads from `UserDefaults(suiteName: "group.com.nutrilens.shared")`.

### WidgetKit Timeline Provider (Swift)

```swift
// targets/widget/NutriLensWidget.swift
struct Provider: TimelineProvider {
    func getTimeline(in context: Context, completion: @escaping (Timeline<Entry>) -> Void) {
        let sharedDefaults = UserDefaults(suiteName: "group.com.nutrilens.shared")
        let dataString = sharedDefaults?.string(forKey: "widget_data") ?? ""
        let entry = WidgetEntry(date: Date(), dataJson: dataString)
        let nextUpdate = Calendar.current.date(byAdding: .minute, value: 30, to: Date())!
        let timeline = Timeline(entries: [entry], policy: .after(nextUpdate))
        completion(timeline)
    }
}
```

### React Native → Widget Data Bridge

```typescript
// apps/mobile/src/lib/widget-bridge.ts
import { NativeModules } from 'react-native';

export async function updateWidgetData(summary: DashboardSummary, goals: UserGoals, visibleMacros: string[]): Promise<void> {
  const data = {
    calories: { current: summary.calories, goal: goals.calories },
    protein: { current: summary.protein_g, goal: goals.protein_g },
    carbs: { current: summary.carbs_g, goal: goals.carbs_g },
    fat: { current: summary.fat_g, goal: goals.fat_g },
    visibleMacros,
    lastUpdated: new Date().toISOString(),
  };
  // Requires custom native module or expo-modules-core bridging
  await NativeModules.WidgetBridge?.updateData(JSON.stringify(data));
}
```

Call `updateWidgetData()` inside the `onSuccess` callback of the consumption log mutation (Story 3.1).

### Widget Sizing

| Size | Content |
|------|---------|
| Small (2×2) | Calories only — circular progress |
| Medium (4×2) | All configured macros — horizontal bars |
| Large (4×4) | Reserved for future use |

### Dependency Notes

- Depends on Story 1.10: `macro_visibility` config must be available in shared `UserDefaults`
- Depends on Story 3.4: `DashboardSummary` type must exist in `@nutri-lens/shared`
- Widget refresh is triggered app-side — background refresh every 30 min is iOS system-managed fallback

### Source Tree

- `targets/widget/NutriLensWidget.swift` — NEW
- `targets/widget/WidgetEntry.swift` — NEW
- `targets/widget/WidgetViews.swift` — NEW
- `apps/mobile/src/lib/widget-bridge.ts` — NEW
- `apps/mobile/src/features/consumption/hooks/useLogConsumption.ts` — UPDATE (call updateWidgetData on success)
- `apps/mobile/app.json` — UPDATE (App Group entitlements + widget plugin)
- `eas.json` — UPDATE (widget extension build config)

### References

- [Source: epics.md#Epic8-Story8.1] FR40, UX-DR9
- [Source: stories/1-10-dashboard-goals-display.md] macro_visibility config
- [Source: stories/3-4-dashboard-summary.md] DashboardSummary type
- [Source: architecture.md#Mobile] Expo SDK, EAS build

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

### Completion Notes List

### File List
