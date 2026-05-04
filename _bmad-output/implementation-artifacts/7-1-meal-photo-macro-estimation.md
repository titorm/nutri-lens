# Story 7.1: Meal Photo Macro Estimation

Status: ready-for-dev

## Story

As a user,
I want to photograph a plated meal and receive a macro estimate,
So that I can log consumption even when I can't identify individual ingredients.

## Acceptance Criteria

1. **Given** the user taps "Estimate meal from photo" and captures a photo, **When** the image is sent for analysis, **Then** the multimodal LLM returns estimated calories, protein, carbs, and fat within 8 seconds (FR19)
2. **Given** the estimation result is displayed, **When** the user views it, **Then** it is always labeled "Estimate" with disclaimer: "This is an AI estimate — actual values may vary"
3. **Given** the user confirms the estimate, **When** it is saved to the log, **Then** the source badge shows `'estimate'` and it is never used in library averages or concordance calculations
4. **Given** the estimation takes longer than 5 seconds, **When** the user is waiting, **Then** an empathetic progress message is displayed: "Analyzing your meal..."
5. **Given** the estimation fails (API error or timeout), **When** the error occurs, **Then** the user sees "We couldn't estimate this meal — try a clearer photo or log manually" with a fallback to manual entry

## Tasks / Subtasks

- [ ] Task 1: `MealEstimationService` on API (AC: 1, 3, 4, 5)
  - [ ] Create `MealEstimationModule` with `MealEstimationService`, `MealEstimationController`
  - [ ] `POST /api/v1/meal-estimation` — accepts `multipart/form-data` with image file
  - [ ] Send image to Google Gemini Vision API (same client used in Story 2.3 `VisionOcrExtractor`)
  - [ ] Prompt: structured JSON extraction of `{ calories, protein_g, carbs_g, fat_g, confidence: 'low'|'medium'|'high', disclaimer }`
  - [ ] Enforce 8-second timeout; return 504 with empathetic message on exceed
  - [ ] Return `{ estimatedMacros, confidence, disclaimer, jobId }` — never store image permanently

- [ ] Task 2: Consume estimation in consumption log (AC: 2, 3)
  - [ ] Extend `DataSource` type in `@nutri-lens/shared`: add `'meal_estimate'`
  - [ ] `POST /api/v1/consumption` accepts `dataSource: 'meal_estimate'` with `nutritional_snapshot` from estimation
  - [ ] Set `is_estimate: true` flag in `consumption_logs` row
  - [ ] Ensure `biblioteca_produtos` aggregation queries exclude `is_estimate = true` rows

- [ ] Task 3: Mobile UI (AC: 1, 2, 4, 5)
  - [ ] Add "Estimate meal" FAB option on dashboard alongside Quick Log
  - [ ] Use `expo-camera` (already installed in Story 2.3) — capture photo, compress to max 1.5 MB before upload
  - [ ] Show animated progress indicator with "Analyzing your meal..." after 5 seconds
  - [ ] Display `EstimateResultCard` — macros + confidence badge + disclaimer text
  - [ ] Show `DataSource` badge as `"AI Estimate"` (not OCR, not OpenFoodFacts)
  - [ ] On confirm: call `POST /consumption` with `dataSource: 'meal_estimate'`
  - [ ] On error: show inline fallback with "Log manually" CTA

- [ ] Task 4: Database migration (AC: 3)
  - [ ] Add `is_estimate boolean NOT NULL DEFAULT false` to `consumption_logs` table
  - [ ] Add migration file

## Dev Notes

### Gemini Vision Prompt

```typescript
// apps/api/src/meal-estimation/meal-estimation.service.ts
const ESTIMATION_PROMPT = `
Analyze this meal photo and estimate nutritional content.
Return ONLY valid JSON with this exact structure:
{
  "calories": number,
  "protein_g": number,
  "carbs_g": number,
  "fat_g": number,
  "confidence": "low" | "medium" | "high",
  "disclaimer": "This is an AI estimate — actual values may vary"
}
Do not include any explanation outside the JSON object.
`;
```

Reuse `GeminiClient` from `VisionOcrExtractor` (Story 2.3) — inject as shared service.

### Image Upload Pattern

```typescript
// Multipart upload — Fastify handles via @fastify/multipart
@Post()
@UseInterceptors(FileInterceptor('image'))
async estimateMeal(
  @UploadedFile() file: Express.Multer.File,
  @User() user: AuthUser,
): Promise<MealEstimationResponseDto> {
  const base64 = file.buffer.toString('base64');
  return this.mealEstimationService.estimate(base64, file.mimetype);
}
```

### DataSource Extension

```typescript
// packages/shared/src/types/consumption.ts
export type DataSource =
  | 'openfoodfacts'
  | 'ocr'
  | 'manual'
  | 'generic_average'
  | 'recipe'
  | 'meal_estimate'; // NEW in Story 7.1
```

### Dependency: Story 2.3

`GeminiClient` (Gemini Vision API wrapper) was created in Story 2.3. This story reuses it — do NOT create a second Gemini client. Register `MealEstimationModule` with access to the shared `GeminiClient` provider.

### Source Tree

- `apps/api/src/meal-estimation/meal-estimation.module.ts` — NEW
- `apps/api/src/meal-estimation/meal-estimation.service.ts` — NEW
- `apps/api/src/meal-estimation/meal-estimation.controller.ts` — NEW
- `apps/api/src/meal-estimation/dto/meal-estimation-response.dto.ts` — NEW
- `apps/mobile/src/features/meal-estimation/screens/MealEstimationScreen.tsx` — NEW
- `apps/mobile/src/features/meal-estimation/components/EstimateResultCard.tsx` — NEW
- `packages/shared/src/types/consumption.ts` — UPDATE (add `'meal_estimate'` to DataSource)
- `supabase/migrations/XXX_consumption_logs_is_estimate.sql` — NEW

### Project Structure Notes

- Dependency on Epic 2 complete: `GeminiClient`, `expo-camera`, `DataSource` type must already exist
- `is_estimate` flag ensures estimate entries are excluded from concordance threshold calculations (Story 2.3) and library averages (Story 2.6)

### References

- [Source: epics.md#Epic7-Story7.1] FR19, NFR-I3
- [Source: stories/2-3-product-label-ocr.md] GeminiClient, VisionOcrExtractor, expo-camera
- [Source: project-context.md#Patterns] Strategy Pattern, DataSource type
- [Source: epics.md#UX-DR5] Empathetic messages, never punitive

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

### Completion Notes List

### File List
