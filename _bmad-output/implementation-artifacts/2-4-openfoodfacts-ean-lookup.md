# Story 2.4: OpenFoodFacts EAN Lookup

Status: ready-for-dev

## Story

As a user,
I want to search a product by barcode (EAN) and have its nutritional data retrieved from OpenFoodFacts automatically,
so that I can add verified products without manual OCR when a barcode is available.

## Acceptance Criteria

1. Given the user enters or scans an EAN barcode, when the lookup is triggered, then `GET /products/ean/:ean` queries OpenFoodFacts with a 5-second timeout.
2. Given OpenFoodFacts returns a match, when the result is displayed, then the product appears with source badge "OpenFoodFacts" and all available nutritional fields populated.
3. Given OpenFoodFacts is unavailable or times out, when the fallback triggers, then the user is prompted to take a label photo (OCR fallback — NFR-I1).
4. Given the product is found on OpenFoodFacts, when it's added to the library, then it's visible in the public collaborative library for all users immediately.

## Tasks / Subtasks

- [ ] Implement `GET /api/v1/products/ean/:ean` endpoint (AC: 1, 2, 3)
  - [ ] `ProductsController.lookupByEan()` — no auth required (public lookup)
  - [ ] `ProductsService.lookupByEan(ean)` flow:
    1. Check local DB first: `SELECT ... FROM products WHERE ean = $1`
    2. If found locally: return with cached data + source badge
    3. If not found: call `OpenFoodFactsService.fetchByEan(ean)` (5s timeout)
    4. If OpenFoodFacts returns match: save to DB, return product
    5. If timeout/failure: return `{ found: false, fallback: 'ocr' }` (AC: 3)
  - [ ] Response shape: `{ product: Product | null, source: DataSource, fallback?: 'ocr' }`
- [ ] Implement `OpenFoodFactsService` (AC: 1, 2)
  - [ ] `apps/api/src/products/openfoodfacts.service.ts`
  - [ ] `fetchByEan(ean: string): Promise<OFFProduct | null>`
  - [ ] HTTP GET `https://br.openfoodfacts.org/api/v2/product/{ean}.json` via axios
  - [ ] Timeout: 5000ms (from `NFR_I1_TIMEOUT_MS` constant in `@nutri-lens/shared`)
  - [ ] Map OFF response fields to internal `NutritionalTable`:
    ```typescript
    calories: nutriments['energy-kcal_100g'],
    protein_g: nutriments['proteins_100g'],
    carbs_g: nutriments['carbohydrates_100g'],
    fat_g: nutriments['fat_100g'],
    sodium_mg: (nutriments['sodium_100g'] ?? 0) * 1000, // OFF stores in g, we need mg
    fiber_g: nutriments['fiber_100g'],
    serving_size_g: parseServingSize(product.serving_size) // parse "30g" → 30
    ```
  - [ ] On 404 (product not found): return null
  - [ ] On timeout/5xx: throw `OpenFoodFactsUnavailableError`
- [ ] Implement barcode scanner on mobile (AC: 1)
  - [ ] `apps/mobile/app/(app)/scan/barcode.tsx` — uses `expo-barcode-scanner` or `expo-camera` with barcode scanning mode
  - [ ] On scan: call `GET /api/v1/products/ean/:ean`
  - [ ] Show source badge "OpenFoodFacts" on result (UX-DR4)
  - [ ] On `fallback: 'ocr'`: navigate to OCR scan screen with toast "Product not found — scan the label instead"
- [ ] Save product to DB after OpenFoodFacts hit (AC: 4)
  - [ ] `ProductsRepository.createFromOpenFoodFacts(offProduct)`:
    1. INSERT into `products` (ean, name, brand, category)
    2. INSERT into `product_batches` (product_id, lot_number: null for OFF products)
    3. INSERT into `nutritional_tables` (batch_id, source: 'openfoodfacts', all nutritional fields)
  - [ ] Use `INSERT ... ON CONFLICT (ean) DO NOTHING` to handle race conditions (multiple users scanning same EAN simultaneously)
  - [ ] Immediately publicly visible after insert (RLS: public read on products)
- [ ] Add `serving_size` parse utility to `packages/shared`
  - [ ] `packages/shared/utils/nutrition.ts` — `parseServingSize(raw: string): number`
  - [ ] Handles: "30g", "30 g", "30 ml", "30mL", "1 unidade (30g)" → 30

## Dev Notes

- **Local cache first:** Always check DB before calling OpenFoodFacts. If the EAN is already in `products` table, return immediately — never redundant OFF calls. Cache hit = `source: 'openfoodfacts'` already stored.

- **OpenFoodFacts nutriments units:** OFF returns per-100g values. `energy-kcal_100g` is already in kcal. `sodium_100g` is in **grams** — multiply by 1000 to get mg. The internal `NutritionalTable` uses mg for sodium.

- **Serving size parsing:** OFF's `serving_size` field is a free-text string (e.g., "30g", "1 biscoito (30g)", "30 ml"). The parse utility must extract the numeric gram/ml value. Use regex: `/(\d+(?:\.\d+)?)\s*(g|ml|mL)/i` — take first match.

- **Race condition on insert:** Two users scanning the same EAN simultaneously could both miss the local cache check. `INSERT ... ON CONFLICT (ean) DO NOTHING` prevents duplicate products. On conflict, re-fetch the existing row.

- **Barcode scanner:** Use `expo-camera` with `barCodeScannerSettings` prop (available in Expo SDK 50+) instead of the deprecated `expo-barcode-scanner` package. Example:
  ```typescript
  <CameraView
    onBarcodeScanned={({ data, type }) => { if (type === 'ean13' || type === 'ean8') handleEan(data); }}
    barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a'] }}
  />
  ```

- **`OpenFoodFactsUnavailableError`:** Custom NestJS exception. When thrown in service, the global exception filter returns `{ statusCode: 503, message: 'Product database unavailable. Please scan the product label instead.', fallback: 'ocr' }`.

- **Dependencies:** Story 1.4 (Supabase schema — products tables), Story 2.1 (OCR fallback flow via BullMQ), Story 2.3 (OCR scan screen to navigate to on fallback).

### Project Structure Notes

```
apps/api/src/products/
├── products.module.ts
├── products.controller.ts        # GET /products/ean/:ean, GET /products/search
├── products.service.ts           # lookupByEan(), checkConcordance()
├── products.repository.ts        # DB operations
└── openfoodfacts.service.ts      # External API client

apps/mobile/app/(app)/scan/
└── barcode.tsx                   # expo-camera barcode scanning

packages/shared/
└── utils/
    └── nutrition.ts              # parseServingSize()
```

### References

- [Source: architecture.md#4-data-ingestion-strategy] — OpenFoodFactsExtractor, EAN lookup fallback
- [Source: epics.md#story-24-openfoodfacts-ean-lookup] — AC (FR17, FR21)
- [Source: architecture.md#14-non-functional-requirements] — NFR-I1: 5s timeout + OCR fallback
- [Source: architecture.md#5-product-library-model] — Precision tiers, source badges

## Dev Agent Record

### Agent Model Used

_to be filled by dev agent_

### Debug Log References

### Completion Notes List

### File List
