# Story 2.5: Manual Product Entry

Status: ready-for-dev

## Story

As a user,
I want to manually enter a product's nutritional table as a last resort,
so that I can still log consumption even when no automated capture method works.

## Acceptance Criteria

1. Given the user taps "Enter manually", when they complete the nutritional table form, then the product is saved with source badge "manual" and is NOT included in public library averages.
2. Given a manual product is saved, when it appears in search results, then it is only visible to the user who created it (not shared to the collaborative library).

## Tasks / Subtasks

- [ ] Implement `POST /api/v1/products/manual` endpoint (AC: 1, 2)
  - [ ] `ProductsController.createManual()` — requires auth
  - [ ] DTO: `CreateManualProductDto` — `{ name: string, brand?: string, ean?: string, servingSizeG: number, calories: number, proteinG: number, carbsG: number, fatG: number, sodiumMg?: number, fiberG?: number }`
  - [ ] `ProductsService.createManual(userId, dto)`:
    1. INSERT into `products` (ean optional — null if not provided)
    2. INSERT into `product_batches`
    3. INSERT into `nutritional_tables` with `source: 'manual'`, `contributed_by: userId`
  - [ ] Manual products are inserted via service role but `contributed_by` is set to the user's ID
- [ ] Enforce manual product isolation (AC: 2)
  - [ ] `GET /api/v1/products/search` and library queries: filter `WHERE source != 'manual' OR contributed_by = auth.uid()`
  - [ ] Manual products do NOT appear in public search for other users
  - [ ] Manual products are NOT used in generic food averages (`ProductsService.computeGenericAverage` excludes `source = 'manual'`)
- [ ] Mobile manual entry form (AC: 1)
  - [ ] `apps/mobile/app/(app)/products/manual-entry.tsx`
  - [ ] Form fields: Product name (required), Brand (optional), EAN (optional), then nutritional table
  - [ ] Nutritional fields: Serving size (g), Calories (kcal), Protein (g), Carbs (g), Fat (g), Sodium (mg, optional), Fiber (g, optional)
  - [ ] Inline validation: all required fields > 0, calories must match approximate macro sum (warn if > 20% discrepancy)
  - [ ] Source badge "manual" shown after save
  - [ ] "This product is only visible to you" disclaimer shown

## Dev Notes

- **Manual product isolation — two-layer approach:**
  1. **DB level:** `contributed_by = userId` stored on `nutritional_tables`
  2. **Query level:** `ProductsRepository.search()` always filters: `(source != 'manual') OR (contributed_by = auth.uid())`
  This avoids needing a separate RLS policy for product visibility — RLS on `products` is public read, but the service layer enforces manual product isolation.

- **No public library contribution:** Manual products (source: 'manual') are excluded from:
  - `ProductsService.computeGenericAverage()` — only uses `source IN ('openfoodfacts', 'ocr_auto')`
  - `ProductsService.checkConcordance()` — only counts verified sources
  - Public search results for other users

- **Caloric validation formula:** Approximate check: `calories ≈ (protein_g × 4) + (carbs_g × 4) + (fat_g × 9)`. If user-entered calories differ by > 20% from this formula, show a warning (not a block): "The calorie value seems different from what we'd expect. Double-check the label."

- **EAN on manual products:** Optional. If provided, check if a public product already exists with that EAN. If yes, show: "This product exists in the shared library. Use it instead?" with a CTA to avoid duplicate entry.

- **Form UX:** Use a scrollable form with grouped sections: (1) Product Info, (2) Nutritional Table. Use numeric keyboards for all nutritional fields. Each field should have a placeholder showing the unit (e.g., "0 kcal", "0 g").

- **Dependencies:** Story 1.4 (Supabase schema), Story 2.4 (products table exists, EAN check).

### Project Structure Notes

```
apps/api/src/products/
├── products.controller.ts     # + POST /products/manual
└── products.service.ts        # + createManual(), isolation logic

apps/mobile/app/(app)/products/
└── manual-entry.tsx           # Manual product entry form
```

### References

- [Source: architecture.md#5-product-library-model] — Manual tier: not shared, not in averages
- [Source: epics.md#story-25-manual-product-entry] — AC (FR18)
- [Source: architecture.md#14-non-functional-requirements] — NFR-S7 (rate limiting applies)

## Dev Agent Record

### Agent Model Used

_to be filled by dev agent_

### Debug Log References

### Completion Notes List

### File List
