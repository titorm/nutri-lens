# Story 8.2: Android App Widget

Status: ready-for-dev

## Story

As an Android user,
I want a home screen widget showing my daily macro progress,
So that I can check my progress at a glance without opening the app.

## Acceptance Criteria

1. **Given** the user adds the nutri-lens widget to their Android home screen, **When** they log a new meal in the app, **Then** the widget updates within the next background sync cycle (FR40)
2. **Given** the widget is active, **When** it refreshes, **Then** it refreshes at least every 30 minutes with the latest consumption data
3. **Given** the user has configured visible macros (Story 1.10 `macro_visibility`), **When** the widget renders, **Then** it reflects the user's configured macro visibility preferences
4. **Given** the user is not logged in, **When** the widget renders, **Then** it shows "Open nutri-lens to get started" — not an error or blank state

## Tasks / Subtasks

- [ ] Task 1: Android widget provider setup (AC: 1, 2)
  - [ ] Create `android/app/src/main/java/.../NutriLensWidget.kt` — `AppWidgetProvider` subclass
  - [ ] Register widget in `AndroidManifest.xml` with `<receiver android:name=".NutriLensWidget">`
  - [ ] Create `res/xml/widget_info.xml` with `minResizeWidth`, `minResizeHeight`, `updatePeriodMillis: 1800000` (30 min)
  - [ ] Create `res/layout/widget_layout.xml` with `RemoteViews` layout (ProgressBar + TextViews per macro)

- [ ] Task 2: Shared data via `SharedPreferences` (AC: 1, 3, 4)
  - [ ] Write widget data from React Native side using `@react-native-async-storage/async-storage` is NOT sufficient — use `SharedPreferences` via native module or `react-native-shared-preferences`
  - [ ] Alternatively: write data to a local file in app's external storage directory (accessible to widget)
  - [ ] Data shape mirrors iOS: `{ calories, protein, carbs, fat, visibleMacros, lastUpdated }`
  - [ ] Trigger `AppWidgetManager.updateAppWidget()` via `sendBroadcast` after data write

- [ ] Task 3: Widget Kotlin implementation (AC: 2, 3, 4)
  - [ ] `NutriLensWidget.onUpdate()`: read `SharedPreferences`, build `RemoteViews`, call `appWidgetManager.updateAppWidget()`
  - [ ] Dynamic visibility: iterate `visibleMacros` array; hide rows for non-configured macros with `GONE`
  - [ ] Unauthenticated state: check for empty/null data → show empty state layout
  - [ ] Color scheme: dark background `#0D0D0D`, white text, accent colors per macro (matching iOS widget)

- [ ] Task 4: React Native bridge for Android (AC: 1)
  - [ ] Reuse/extend `widget-bridge.ts` from Story 8.1 — add Android-specific implementation
  - [ ] `NativeModules.WidgetBridge.updateData(jsonString)` routes to Android native module
  - [ ] Send `ACTION_APPWIDGET_UPDATE` broadcast to force immediate refresh after log

## Dev Notes

### Android Widget Manifest Registration

```xml
<!-- android/app/src/main/AndroidManifest.xml -->
<receiver android:name=".NutriLensWidget" android:exported="true">
  <intent-filter>
    <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
  </intent-filter>
  <meta-data
    android:name="android.appwidget.provider"
    android:resource="@xml/widget_info" />
</receiver>
```

### Widget Provider (Kotlin)

```kotlin
// NutriLensWidget.kt
class NutriLensWidget : AppWidgetProvider() {
    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        val prefs = context.getSharedPreferences("nutrilens_widget", Context.MODE_PRIVATE)
        val dataJson = prefs.getString("widget_data", null)

        for (id in appWidgetIds) {
            val views = if (dataJson != null) {
                buildRemoteViews(context, dataJson)
            } else {
                buildEmptyStateViews(context)
            }
            appWidgetManager.updateAppWidget(id, views)
        }
    }
}
```

### Force Update After Log (React Native)

```typescript
// apps/mobile/src/lib/widget-bridge.ts (Android branch)
if (Platform.OS === 'android') {
  await NativeModules.WidgetBridge?.updateData(JSON.stringify(data));
  // Triggers broadcast to force widget refresh immediately
}
```

### SharedPreferences from Native Module

```kotlin
// WidgetBridgeModule.kt
@ReactMethod
fun updateData(jsonData: String) {
    val prefs = reactApplicationContext.getSharedPreferences("nutrilens_widget", Context.MODE_PRIVATE)
    prefs.edit().putString("widget_data", jsonData).apply()

    // Trigger widget update broadcast
    val intent = Intent(AppWidgetManager.ACTION_APPWIDGET_UPDATE)
    reactApplicationContext.sendBroadcast(intent)
}
```

### Dependency Notes

- Depends on Story 8.1: `widget-bridge.ts` was created there — extend it rather than duplicate
- Depends on Story 1.10: `macro_visibility` data available from `UserProfile`
- `updatePeriodMillis` in `widget_info.xml` only fires when device is not in Doze mode — the forced update via bridge is essential for real-time accuracy
- Android widget styling is XML-based (`RemoteViews`) — cannot use React Native components directly

### Source Tree

- `android/app/src/main/java/.../NutriLensWidget.kt` — NEW
- `android/app/src/main/java/.../WidgetBridgeModule.kt` — NEW
- `android/app/src/main/java/.../WidgetBridgePackage.kt` — NEW
- `android/app/src/main/res/xml/widget_info.xml` — NEW
- `android/app/src/main/res/layout/widget_layout.xml` — NEW
- `android/app/src/main/AndroidManifest.xml` — UPDATE
- `apps/mobile/src/lib/widget-bridge.ts` — UPDATE (Android branch)

### References

- [Source: epics.md#Epic8-Story8.2] FR40, UX-DR9
- [Source: stories/8-1-ios-widgetkit-home-screen-widget.md] widget-bridge.ts, data shape, dependency chain
- [Source: stories/1-10-dashboard-goals-display.md] macro_visibility config

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

### Completion Notes List

### File List
