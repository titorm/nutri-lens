# Story 2.3: Product Label OCR

Status: ready-for-dev

## Story

As a user,
I want to photograph a product label and have the nutritional table extracted automatically,
so that I can add precise nutritional data for products not found in the shared library.

## Acceptance Criteria

1. Given the user taps "Scan label" and captures a photo, when the image is sent to `POST /ocr/analyze`, then the OCR service calls the multimodal LLM API and returns structured nutritional data within 5 seconds.
2. Given OCR extraction takes longer than 8 seconds, when the user is waiting, then an empathetic progress message is displayed (e.g., "Analyzing your label... almost there!").
3. Given the OCR result is returned, when the user confirms the extracted data, then the product is saved to the library with source badge "OCR" and the concordance threshold check is applied (FR72).
4. Given the OCR result contains Portuguese ANVISA label field names, when `OcrService.normalize()` processes the response, then all fields are correctly mapped to internal domain model fields (calories, carbs_g, protein_g, fat_g, sodium_mg, fiber_g, serving_size_g).

## Tasks / Subtasks

- [ ] Implement `POST /api/v1/ocr/analyze` endpoint (AC: 1)
  - [ ] `OcrController.analyze()` — accepts `multipart/form-data` with `image` field (JPEG/PNG, max 5MB)
  - [ ] Upload image to Supabase Storage `ocr-uploads/` bucket (signed URL, auto-expire 1h)
  - [ ] Enqueue OCR job to `ocr-processing` queue: `{ imageUrl, userId, productHint? }`
  - [ ] Return `{ jobId }` with HTTP 202 — client polls `GET /ocr/jobs/:jobId` for result
  - [ ] Rate limit: max 20 OCR requests per user per day (NFR-S7)
- [ ] Implement `OcrProcessor` BullMQ processor (AC: 1, 4)
  - [ ] `apps/api/src/ocr/ocr.processor.ts` — `@Processor('ocr-processing')`
  - [ ] `process(job)` flow:
    1. Call `OcrService.extractNutritionalTable(imageUrl)`
    2. LLM prompt: send image URL + structured extraction prompt
    3. Parse LLM JSON response
    4. `OcrService.normalize(rawResult)` → `NutritionalTable`
    5. Store result in Redis with key `ocr:result:{jobId}` (TTL: 1 hour)
    6. Update circuit breaker counter on success/failure
- [ ] Implement `OcrService` (AC: 1, 4)
  - [ ] `apps/api/src/ocr/ocr.service.ts`
  - [ ] `extractNutritionalTable(imageUrl: string): Promise<RawOcrResult>` — calls multimodal LLM API
  - [ ] LLM prompt template (hardcoded, carefully crafted):
    ```
    Analyze this Brazilian nutritional label image. Extract the nutritional table following ANVISA RDC 429/2020 format.
    Return ONLY a JSON object with these exact fields (use null for missing values):
    { "serving_size_g": number, "calories": number, "protein_g": number, "carbs_g": number,
      "fat_g": number, "sodium_mg": number, "fiber_g": number, "product_name": string|null }
    Do not include any other text.
    ```
  - [ ] `normalize(raw: RawOcrResult): NutritionalTable` — maps Portuguese → internal fields (see ANVISA mapping table above)
  - [ ] Timeout: 8 seconds — throw `OcrTimeoutError` if exceeded (NFR-P3)
- [ ] Implement job status polling endpoint (AC: 1)
  - [ ] `GET /api/v1/ocr/jobs/:jobId` — returns `{ status: 'pending'|'done'|'failed', result?: NutritionalTable, error?: string }`
  - [ ] Reads from Redis key `ocr:result:{jobId}`
- [ ] Implement concordance threshold check (AC: 3)
  - [ ] `ProductsService.checkConcordance(ean: string, newData: NutritionalTable): Promise<boolean>`
  - [ ] Query existing verified `nutritional_tables` for same product EAN
  - [ ] If ≥ 3 concordant entries (within 10% variance on calories): mark `confidence_badge = true` on product
  - [ ] OCR result always saved regardless of concordance — concordance only affects `confidence_badge`
- [ ] Implement product save from OCR (AC: 3)
  - [ ] `POST /api/v1/products` — accepts confirmed OCR result + product metadata
  - [ ] Creates `products` + `product_batches` + `nutritional_tables` rows (source: `'ocr_auto'`)
  - [ ] Visible in public library immediately
- [ ] Mobile OCR flow (AC: 1, 2)
  - [ ] `apps/mobile/app/(app)/scan/ocr.tsx` — camera screen using `expo-camera`
  - [ ] Capture → upload → poll `GET /ocr/jobs/:jobId` every 2 seconds
  - [ ] After 8 seconds without result: show "Analyzing your label... almost there!" (UX-DR5, AC: 2)
  - [ ] On result: show confirmation form with pre-filled nutritional values (editable)
  - [ ] Show source badge "OCR" on confirmed product (UX-DR4)

## Dev Notes

- **LLM API selection (V1):** Architecture specifies "Multimodal LLM API" — use Google Gemini Vision API (gemini-1.5-flash or gemini-2.0-flash) as V1. Set `LLM_API_KEY` and `LLM_MODEL` env vars. Do NOT hardcode model name.
  ```typescript
  // ocr.service.ts
  const model = this.configService.get('LLM_MODEL', 'gemini-2.0-flash');
  ```

- **ANVISA field normalization — CRITICAL (AC: 4):**
  ```typescript
  // OcrService.normalize() must handle these PT variants:
  const FIELD_MAP: Record<string, keyof NutritionalTable> = {
    'valor energético': 'calories',
    'energia': 'calories',
    'carboidratos': 'carbs_g',
    'proteínas': 'protein_g',
    'proteinas': 'protein_g',
    'gorduras totais': 'fat_g',
    'gordura total': 'fat_g',
    'sódio': 'sodium_mg',
    'sodio': 'sodium_mg',
    'fibra alimentar': 'fiber_g',
    'fibras alimentares': 'fiber_g',
    'porção': 'serving_size_g',
    'porcao': 'serving_size_g',
  };
  // Normalize key: toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  ```

- **Circuit breaker integration (from Story 2.1):** `OcrProcessor` must call `OcrCircuitBreakerService` on each success/failure. If circuit is OPEN when job is dequeued, throw immediately with `CircuitBreakerOpenError` (job moves to DLQ).

- **Image storage:** Use Supabase Storage bucket `ocr-uploads` with public=false. Generate signed URL for LLM API access (1-hour expiry). Delete image after OCR job completes (cost control).

- **Polling vs WebSocket:** Use polling (GET /ocr/jobs/:jobId) for V1 simplicity. Supabase Realtime (WebSocket) is overkill for V1.

- **OCR result confidence:** If LLM returns null for required fields (calories, protein, carbs, fat), reject the result and return `{ status: 'failed', error: 'Could not extract nutritional data. Please try again or enter manually.' }`.

- **expo-camera:** Use `expo-camera` v14+ API. The camera screen should be `(app)/scan/ocr.tsx`. On capture, compress image to JPEG quality 0.8 before upload to reduce LLM costs.

- **Dependency:** Story 2.1 (BullMQ + OCR circuit breaker). Story 1.4 (Supabase Storage bucket must exist).

### ANVISA Label Extraction Prompt (exact template)

Store this in `apps/api/src/ocr/prompts/nutritional-label.prompt.ts`:
```typescript
export const NUTRITIONAL_LABEL_PROMPT = `
You are analyzing a Brazilian product nutritional label following ANVISA RDC 429/2020 format.
Extract the nutritional information per serving from the table.
Return ONLY valid JSON with this exact structure (use null for missing values):
{
  "product_name": string | null,
  "serving_size_g": number | null,
  "calories": number | null,
  "protein_g": number | null,
  "carbs_g": number | null,
  "fat_g": number | null,
  "sodium_mg": number | null,
  "fiber_g": number | null
}
Convert all units to the specified base unit (g, mg). Do not include units in values.
`;
```

### Project Structure Notes

```
apps/api/src/ocr/
├── ocr.module.ts
├── ocr.controller.ts               # POST /ocr/analyze, GET /ocr/jobs/:jobId
├── ocr.service.ts                  # extractNutritionalTable(), normalize()
├── ocr.processor.ts                # @Processor('ocr-processing')
├── ocr-circuit-breaker.service.ts  # (from Story 2.1)
└── prompts/
    └── nutritional-label.prompt.ts

apps/mobile/app/(app)/scan/
├── ocr.tsx                         # expo-camera + upload + poll
└── ocr-confirm.tsx                 # Editable confirmation form + source badge
```

### References

- [Source: architecture.md#9-3-ocr-service] — V1 multimodal LLM, V2 hybrid plan
- [Source: architecture.md#18-technical-notes] — ANVISA RDC 429/2020 field mapping
- [Source: epics.md#story-23-product-label-ocr] — AC (FR16, FR72, FR74)
- [Source: architecture.md#14-non-functional-requirements] — NFR-P3, NFR-R3, NFR-S7

## Dev Agent Record

### Agent Model Used

_to be filled by dev agent_

### Debug Log References

### Completion Notes List

### File List
