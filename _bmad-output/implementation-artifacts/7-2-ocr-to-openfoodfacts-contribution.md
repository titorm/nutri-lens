# Story 7.2: OCR to OpenFoodFacts Contribution

Status: ready-for-dev

## Story

As the system,
I want to automatically contribute verified OCR nutritional data back to OpenFoodFacts,
So that the global collaborative library improves over time from nutri-lens usage.

## Acceptance Criteria

1. **Given** an OCR-captured product reaches the concordance threshold (3+ concordant verified sources within 10% variance), **When** the contribution job runs, **Then** the structured nutritional data is submitted to the OpenFoodFacts contribution API (NFR-I3)
2. **Given** the OpenFoodFacts contribution API is unavailable, **When** the contribution job fails, **Then** it retries with exponential backoff and does NOT block the user flow
3. **Given** a contribution is successfully submitted, **When** the operator checks logs, **Then** a structured log entry records: product EAN, contribution timestamp, fields submitted, API response
4. **Given** a product has already been contributed to OpenFoodFacts, **When** the contribution job runs again, **Then** it skips the product (idempotent — no duplicate contributions)
5. **Given** the product has no EAN barcode, **When** the contribution check runs, **Then** it is skipped (EAN required for OpenFoodFacts product identification)

## Tasks / Subtasks

- [ ] Task 1: `OFFContributionProcessor` BullMQ job (AC: 1, 2, 4)
  - [ ] Create queue `off-contribution` in `BullMQModule` (Story 2.1)
  - [ ] `OFFContributionProcessor` — processes `{ productId, ean, nutritionalData }` payload
  - [ ] Retry policy: `{ attempts: 5, backoff: { type: 'exponential', delay: 3000 } }` (more lenient than OCR — non-blocking)
  - [ ] Check `off_contribution_status` on product before contributing — skip if `'contributed'`
  - [ ] On success: update `biblioteca_produtos.off_contribution_status = 'contributed'`, log structured entry
  - [ ] On failure after all attempts: update status to `'failed'`, log error (no operator alert — non-critical)

- [ ] Task 2: Contribution trigger in concordance check (AC: 1, 5)
  - [ ] Extend `OcrService.checkConcordance()` (Story 2.3): when threshold is reached AND product has EAN → enqueue `off-contribution` job
  - [ ] Guard: skip enqueue if `off_contribution_status` is already `'contributed'` or `'pending'`
  - [ ] Set `off_contribution_status = 'pending'` immediately on enqueue to prevent double-enqueue

- [ ] Task 3: `OpenFoodFactsContributionService` (AC: 1, 2, 3)
  - [ ] `POST https://world.openfoodfacts.org/cgi/product_jqm2.pl` with form-encoded body
  - [ ] Required fields: `code` (EAN), `product_name`, `nutriments` object, `user_id`, `password` (OpeNFoodFacts contributor credentials from env)
  - [ ] Map internal `nutritional_snapshot` fields → OpenFoodFacts `nutriments` naming convention (e.g., `protein_g` → `proteins_100g`)
  - [ ] 10-second timeout; throw on non-2xx
  - [ ] Structured log on success: `{ ean, contributedAt, fieldsSubmitted, offResponse }`

- [ ] Task 4: Database migration (AC: 4)
  - [ ] Add `off_contribution_status text CHECK (off_contribution_status IN ('none', 'pending', 'contributed', 'failed')) DEFAULT 'none'` to `biblioteca_produtos`
  - [ ] Migration file

## Dev Notes

### OpenFoodFacts Contribution API

```typescript
// apps/api/src/products/off-contribution.service.ts
async contribute(product: ProductContributionPayload): Promise<void> {
  const formData = new URLSearchParams({
    code: product.ean,
    product_name: product.name,
    user_id: this.config.offUsername,
    password: this.config.offPassword,
    'nutriments.energy-kcal_100g': String(product.calories_per_100g),
    'nutriments.proteins_100g': String(product.protein_g),
    'nutriments.carbohydrates_100g': String(product.carbs_g),
    'nutriments.fat_100g': String(product.fat_g),
    'nutriments.sodium_mg': String(product.sodium_mg ?? ''),
    'nutriments.fiber_g': String(product.fiber_g ?? ''),
    comment: 'Contributed by nutri-lens — verified via concordance threshold',
  });

  const response = await fetch(
    'https://world.openfoodfacts.org/cgi/product_jqm2.pl',
    { method: 'POST', body: formData, signal: AbortSignal.timeout(10_000) },
  );

  if (!response.ok) {
    throw new Error(`OFF contribution failed: ${response.status}`);
  }
}
```

### Queue Integration

```typescript
// Enqueue from OcrService after concordance threshold reached
if (concordanceReached && product.ean && product.offContributionStatus === 'none') {
  await this.offContributionQueue.add('contribute', {
    productId: product.id,
    ean: product.ean,
    nutritionalData: product.nutritionalSnapshot,
  }, {
    attempts: 5,
    backoff: { type: 'exponential', delay: 3000 },
    removeOnComplete: true,
    removeOnFail: false,
  });
  await this.productsRepository.updateContributionStatus(product.id, 'pending');
}
```

### OpenFoodFacts Credentials

```
# apps/api/.env
OFF_USERNAME=nutri-lens-bot
OFF_PASSWORD=...
```

Register as a contributor account on world.openfoodfacts.org — do NOT use user credentials.

### Structured Log Entry (FR71 / Story 6.1)

```typescript
this.logger.log('off_contribution_success', {
  ean: product.ean,
  productId: product.id,
  contributedAt: new Date().toISOString(),
  fieldsSubmitted: ['calories', 'protein', 'carbs', 'fat', 'sodium', 'fiber'],
  offResponseStatus: response.status,
});
```

### Source Tree

- `apps/api/src/products/off-contribution.service.ts` — NEW
- `apps/api/src/products/off-contribution.processor.ts` — NEW (BullMQ processor)
- `apps/api/src/products/products.module.ts` — UPDATE (register OFFContributionProcessor)
- `apps/api/src/ocr/ocr.service.ts` — UPDATE (enqueue after concordance threshold)
- `supabase/migrations/XXX_off_contribution_status.sql` — NEW

### Project Structure Notes

- Depends on Epic 2 fully complete: Story 2.1 (BullMQ), Story 2.3 (OCR concordance), Story 2.4 (OpenFoodFacts client)
- `off-contribution` queue must be registered in the same `BullMQModule` as `receipt-processing` and `ocr-processing`
- This is a V1.5 story — runs as background enhancement, never blocks user flows

### References

- [Source: epics.md#Epic7-Story7.2] FR73, NFR-I3
- [Source: stories/2-1-bullmq-job-infrastructure.md] BullMQ queue registration pattern
- [Source: stories/2-3-product-label-ocr.md] OcrService.checkConcordance(), concordance threshold logic
- [Source: stories/2-4-openfoodfacts-ean-lookup.md] OpenFoodFacts HTTP client pattern

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

### Completion Notes List

### File List
